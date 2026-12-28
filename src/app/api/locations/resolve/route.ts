import { NextRequest, NextResponse } from 'next/server';
import { cleanPinCode, fallbackCoordsFromCities } from '../../../../lib/kundali-locations';

type CacheEntry = { expiresAt: number; payload: unknown };
const cache = new Map<string, CacheEntry>();
const TTL_MS = 24 * 60 * 60 * 1000;
const USER_AGENT = 'SankalpSeva-Kundali/1.0 (https://sankalpseva.in)';

async function geocodeOnce(query: string): Promise<{ latitude: number; longitude: number } | null> {
  const params = new URLSearchParams({
    format: 'jsonv2',
    countrycodes: 'in',
    limit: '1',
    q: query,
  });
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) return null;
  const data = (await response.json()) as Array<{ lat?: string; lon?: string }>;
  const hit = Array.isArray(data) ? data[0] : null;
  if (!hit) return null;
  const latitude = Number(hit.lat);
  const longitude = Number(hit.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude };
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const name = (sp.get('name') || '').trim().slice(0, 120);
  const locality = (sp.get('locality') || '').trim().slice(0, 120);
  const district = (sp.get('district') || '').trim().slice(0, 120);
  const state = (sp.get('state') || '').trim().slice(0, 120);
  const pinCode = cleanPinCode(sp.get('pincode'));

  const cacheKey = `${name}|${locality}|${district}|${state}|${pinCode || ''}`.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) {
    return NextResponse.json(cached.payload, { headers: { 'Cache-Control': 'public, max-age=3600' } });
  }

  const attempts: Array<{ query: string; approximate: boolean; resolvedBy: string }> = [];
  if (name && state && pinCode) attempts.push({ query: `${name}, ${district}, ${state}, ${pinCode}, India`, approximate: false, resolvedBy: 'place-pin' });
  if (name && district && state) attempts.push({ query: `${name}, ${district}, ${state}, India`, approximate: false, resolvedBy: 'place-district' });
  if (locality && state && pinCode) attempts.push({ query: `${locality}, ${district}, ${state}, ${pinCode}, India`, approximate: true, resolvedBy: 'locality-pin' });
  if (pinCode) attempts.push({ query: `${pinCode}, ${state || ''} India`.trim(), approximate: true, resolvedBy: 'pin' });
  if (district && state) attempts.push({ query: `${district}, ${state}, India`, approximate: true, resolvedBy: 'district' });

  for (const attempt of attempts) {
    try {
      const coords = await geocodeOnce(attempt.query);
      if (coords) {
        const payload = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          timezone: 'Asia/Kolkata',
          approximate: attempt.approximate,
          resolvedBy: attempt.resolvedBy,
        };
        if (cache.size > 400) {
          const oldest = cache.keys().next().value;
          if (oldest) cache.delete(oldest);
        }
        cache.set(cacheKey, { expiresAt: Date.now() + TTL_MS, payload });
        return NextResponse.json(payload, { headers: { 'Cache-Control': 'public, max-age=3600' } });
      }
    } catch {
      // Try next fallback query
    }
  }

  const fallback = fallbackCoordsFromCities({ name, locality, district, state });
  if (fallback) {
    return NextResponse.json({
      latitude: fallback.latitude,
      longitude: fallback.longitude,
      timezone: fallback.timezone,
      approximate: true,
      resolvedBy: 'offline-fallback',
    });
  }

  return NextResponse.json({ error: 'Coordinates could not be resolved for this location.' }, { status: 404 });
}
