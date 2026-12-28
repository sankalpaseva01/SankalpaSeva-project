import { NextRequest, NextResponse } from 'next/server';
import {
  applySpellingAlias,
  cleanPinCode,
  dedupeLocations,
  fallbackCoordsFromCities,
  isPartialPinCode,
  isValidPinCode,
  normalizeText,
  rankLocations,
  searchOfflineCities,
  type KundaliLocation,
} from '../../../../lib/kundali-locations';

type CacheEntry = { expiresAt: number; payload: unknown };
const cache = new Map<string, CacheEntry>();
const MAX_CACHE = 400;
const PIN_TTL_MS = 24 * 60 * 60 * 1000;
const PLACE_TTL_MS = 60 * 60 * 1000;
const USER_AGENT = 'SankalpSeva-Kundali/1.0 (https://sankalpseva.in)';

function readCache(key: string) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.payload;
}

function writeCache(key: string, payload: unknown, ttlMs: number) {
  if (cache.size >= MAX_CACHE) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { expiresAt: Date.now() + ttlMs, payload });
}

type IndiaPostOffice = {
  Name?: string;
  Block?: string;
  BranchType?: string;
  District?: string;
  State?: string;
  Pincode?: string;
};

type IndiaPostResponse = Array<{
  Status?: string;
  Message?: string;
  PostOffice?: IndiaPostOffice[] | null;
}>;

type NominatimItem = {
  place_id?: number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  addresstype?: string;
  address?: {
    village?: string;
    town?: string;
    city?: string;
    suburb?: string;
    hamlet?: string;
    municipality?: string;
    county?: string;
    state_district?: string;
    city_district?: string;
    state?: string;
    postcode?: string;
  };
};

async function fetchIndiaPost(url: string): Promise<IndiaPostOffice[]> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(6500),
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`India Post HTTP ${response.status}`);
  const data = (await response.json()) as IndiaPostResponse;
  const first = Array.isArray(data) ? data[0] : null;
  if (!first || first.Status !== 'Success' || !Array.isArray(first.PostOffice)) return [];
  return first.PostOffice;
}

async function fetchNominatim(query: string, limit = 10): Promise<NominatimItem[]> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    countrycodes: 'in',
    addressdetails: '1',
    limit: String(limit),
    q: query,
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(6500),
  });
  if (!response.ok) throw new Error(`Nominatim HTTP ${response.status}`);
  const data = await response.json();
  return Array.isArray(data) ? (data as NominatimItem[]) : [];
}

function mapIndiaPostOffice(office: IndiaPostOffice): KundaliLocation | null {
  const name = office.Name?.trim();
  const pinCode = cleanPinCode(office.Pincode);
  if (!name) return null;
  const district = office.District?.trim() || '';
  const state = office.State?.trim() || '';
  const locality = office.Block && office.Block !== 'NA' ? office.Block.trim() : undefined;
  return {
    id: `ip:${pinCode || 'na'}:${normalizeText(name)}:${normalizeText(district)}`,
    name,
    locality: locality && normalizeText(locality) !== normalizeText(name) ? locality : undefined,
    district,
    state,
    pinCode,
    branchType: office.BranchType?.trim() || undefined,
    timezone: 'Asia/Kolkata',
    source: 'indiapost',
  };
}

function mapNominatimItem(item: NominatimItem): KundaliLocation | null {
  const addr = item.address || {};
  const lat = Number(item.lat);
  const lng = Number(item.lon);
  const rawName =
    item.name?.trim() ||
    addr.village ||
    addr.town ||
    addr.city ||
    addr.suburb ||
    addr.hamlet ||
    addr.municipality ||
    addr.state_district ||
    addr.county ||
    addr.state ||
    '';
  const name = rawName.trim();
  if (!name) return null;
  const district = (addr.state_district || addr.city_district || addr.county || addr.city || addr.town || '').trim();
  const state = (addr.state || '').trim();
  const pinCode = cleanPinCode(addr.postcode);
  // Skip bare postcode records when we only want named places
  if (item.addresstype === 'postcode' && isValidPinCode(name)) {
    const placeName = (addr.village || addr.town || addr.city || addr.suburb || district || state).trim();
    if (!placeName) return null;
    return {
      id: `osm:${item.place_id || name}`,
      name: placeName,
      district,
      state,
      pinCode: cleanPinCode(name) || pinCode,
      latitude: Number.isFinite(lat) ? lat : undefined,
      longitude: Number.isFinite(lng) ? lng : undefined,
      timezone: 'Asia/Kolkata',
      source: 'osm',
      approximate: true,
    };
  }
  const isAdminBoundary = item.addresstype === 'county' || item.addresstype === 'state_district' || item.addresstype === 'state' || item.addresstype === 'administrative';
  return {
    id: `osm:${item.place_id || `${normalizeText(name)}:${pinCode || ''}`}`,
    name,
    district,
    state,
    pinCode,
    latitude: Number.isFinite(lat) ? lat : undefined,
    longitude: Number.isFinite(lng) ? lng : undefined,
    timezone: 'Asia/Kolkata',
    source: 'osm',
    approximate: isAdminBoundary,
  };
}

export async function GET(request: NextRequest) {
  const rawQuery = (request.nextUrl.searchParams.get('q') || '').trim().slice(0, 120);
  if (!rawQuery) {
    return NextResponse.json({ mode: 'empty', query: '', results: [], degraded: false });
  }

  if (isPartialPinCode(rawQuery)) {
    return NextResponse.json({
      mode: 'partial-pin',
      query: rawQuery,
      results: [],
      degraded: false,
    });
  }

  if (rawQuery.length < 2) {
    return NextResponse.json({ mode: 'too-short', query: rawQuery, results: [], degraded: false });
  }

  const cacheKey = isValidPinCode(rawQuery) ? `pin:${rawQuery}` : `place:${normalizeText(rawQuery)}`;
  const cached = readCache(cacheKey);
  if (cached) {
    return NextResponse.json(cached, { headers: { 'Cache-Control': 'public, max-age=300' } });
  }

  let degraded = false;

  if (isValidPinCode(rawQuery)) {
    const [ipResult, osmResult] = await Promise.allSettled([
      fetchIndiaPost(`https://api.postalpincode.in/pincode/${encodeURIComponent(rawQuery)}`),
      fetchNominatim(`${rawQuery}, India`, 3),
    ]);

    const ipOffices = ipResult.status === 'fulfilled' ? ipResult.value : [];
    const osmItems = osmResult.status === 'fulfilled' ? osmResult.value : [];
    if (ipResult.status === 'rejected') degraded = true;

    const firstOsm = osmItems.find((item) => Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lon)));
    const pinLat = firstOsm ? Number(firstOsm.lat) : undefined;
    const pinLng = firstOsm ? Number(firstOsm.lon) : undefined;

    let results: KundaliLocation[] = ipOffices
      .map(mapIndiaPostOffice)
      .filter((loc): loc is KundaliLocation => Boolean(loc))
      .map((loc) => {
        if (Number.isFinite(pinLat) && Number.isFinite(pinLng)) {
          return { ...loc, latitude: pinLat, longitude: pinLng, approximate: true };
        }
        const fb = fallbackCoordsFromCities(loc);
        return fb ? { ...loc, ...fb, approximate: true } : loc;
      });

    if (results.length === 0 && osmItems.length > 0) {
      results = osmItems
        .map(mapNominatimItem)
        .filter((loc): loc is KundaliLocation => Boolean(loc));
    }

    const finalResults = rankLocations(dedupeLocations(results), rawQuery);
    const payload = { mode: 'pincode', query: rawQuery, results: finalResults, degraded };
    if (!degraded || finalResults.length > 0) {
      writeCache(cacheKey, payload, PIN_TTL_MS);
    }
    return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, max-age=300' } });
  }

  // Place / village / town / city / district / state search
  const canonical = applySpellingAlias(rawQuery) || rawQuery;
  const offlineMatches = searchOfflineCities(rawQuery, 15);

  const [ipResult, osmResult] = await Promise.allSettled([
    fetchIndiaPost(`https://api.postalpincode.in/postoffice/${encodeURIComponent(canonical)}`),
    fetchNominatim(`${canonical}, India`, 10),
  ]);

  const ipItems = ipResult.status === 'fulfilled'
    ? ipResult.value.map(mapIndiaPostOffice).filter((loc): loc is KundaliLocation => Boolean(loc))
    : [];
  const osmItems = osmResult.status === 'fulfilled'
    ? osmResult.value.map(mapNominatimItem).filter((loc): loc is KundaliLocation => Boolean(loc))
    : [];

  if (ipResult.status === 'rejected' || osmResult.status === 'rejected') degraded = true;

  // Enrich India Post matches that lack coords with matching offline coords when available
  const enrichedIp = ipItems.map((loc) => {
    const fb = fallbackCoordsFromCities(loc);
    return fb ? { ...loc, ...fb, approximate: true } : loc;
  });

  // Cap large result sets cleanly while preserving variety across India Post, OSM, and offline fallback
  const merged = dedupeLocations([...enrichedIp, ...osmItems, ...offlineMatches]);
  const ranked = rankLocations(merged, rawQuery).slice(0, 25);

  const payload = { mode: 'place', query: rawQuery, results: ranked, degraded };
  if (!degraded) {
    writeCache(cacheKey, payload, PLACE_TTL_MS);
  }
  return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, max-age=180' } });
}
