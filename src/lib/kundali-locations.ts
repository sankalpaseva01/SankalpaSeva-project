import cities from '../data/indian-cities.json';

export type LocationSource = 'indiapost' | 'osm' | 'offline';

export type KundaliLocation = {
  id: string;
  name: string;
  locality?: string;
  district: string;
  state: string;
  pinCode?: string;
  branchType?: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  source: LocationSource;
  approximate?: boolean;
};

type OfflineCity = (typeof cities)[number];

export const PLACE_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  mangalore: 'mangaluru',
  mysore: 'mysuru',
  bombay: 'mumbai',
  madras: 'chennai',
  calcutta: 'kolkata',
  belgaum: 'belagavi',
  hubli: 'hubballi',
  gulbarga: 'kalaburagi',
  bellary: 'ballari',
  bijapur: 'vijayapura',
  shimoga: 'shivamogga',
  tumkur: 'tumakuru',
  hospet: 'hosapete',
  poona: 'pune',
  trivandrum: 'thiruvananthapuram',
  cochin: 'kochi',
  calicut: 'kozhikode',
  baroda: 'vadodara',
  benaras: 'varanasi',
  banaras: 'varanasi',
  allahabad: 'prayagraj',
  gurgaon: 'gurugram',
  pondicherry: 'puducherry',
  orissa: 'odisha',
  uttaranchal: 'uttarakhand',
  simla: 'shimla',
  gauhati: 'guwahati',
  vizag: 'visakhapatnam',
  trichur: 'thrissur',
  quilon: 'kollam',
  alleppey: 'alappuzha',
  cawnpore: 'kanpur',
  dharwar: 'dharwad',
  chickmagalur: 'chikkamagaluru',
  chikmagalur: 'chikkamagaluru',
  udipi: 'udupi',
  manipala: 'manipal',
  karwar: 'karwara',
};

export function isValidPinCode(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

export function isPartialPinCode(value: string): boolean {
  return /^\d{1,5}$/.test(value.trim());
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function applySpellingAlias(value: string): string {
  const norm = normalizeText(value);
  if (!norm) return '';
  if (PLACE_ALIASES[norm]) return PLACE_ALIASES[norm];
  return norm
    .split(' ')
    .map((word) => PLACE_ALIASES[word] || word)
    .join(' ');
}

export function cleanPinCode(value?: string | null): string | undefined {
  if (!value) return undefined;
  const digits = String(value).replace(/\D/g, '');
  return digits.length === 6 ? digits : undefined;
}

export function formatLocationLabel(loc: Pick<KundaliLocation, 'name' | 'district' | 'state' | 'pinCode'>): string {
  const parts: string[] = [];
  const pushUnique = (value?: string) => {
    const trimmed = value?.trim();
    if (!trimmed) return;
    const norm = normalizeText(trimmed);
    if (!norm) return;
    if (!parts.some((existing) => normalizeText(existing) === norm)) {
      parts.push(trimmed);
    }
  };
  pushUnique(loc.name);
  pushUnique(loc.district);
  pushUnique(loc.state);
  const base = parts.join(', ');
  return loc.pinCode ? `${base} - ${loc.pinCode}` : base;
}

export function locationDedupKey(loc: Pick<KundaliLocation, 'name' | 'district' | 'state' | 'pinCode'>): string {
  return [
    normalizeText(loc.name),
    loc.pinCode || '',
    normalizeText(loc.district),
    normalizeText(loc.state),
  ].join('|');
}

/**
 * Removes exact duplicates while preserving distinct post offices that share the same PIN code,
 * and merges coordinates/branchType when two sources describe the same place.
 */
export function dedupeLocations(items: KundaliLocation[]): KundaliLocation[] {
  const map = new Map<string, KundaliLocation>();
  const sourcePriority: Record<LocationSource, number> = { indiapost: 3, osm: 2, offline: 1 };

  for (const item of items) {
    const name = item.name?.trim();
    if (!name) continue;
    const normalized: KundaliLocation = {
      ...item,
      name,
      district: item.district?.trim() || '',
      state: item.state?.trim() || '',
      pinCode: cleanPinCode(item.pinCode),
      timezone: item.timezone || 'Asia/Kolkata',
    };
    const key = locationDedupKey(normalized);
    const existing = map.get(key);
    if (!existing) {
      map.set(key, normalized);
      continue;
    }
    const keepNew = sourcePriority[normalized.source] > sourcePriority[existing.source];
    const primary = keepNew ? normalized : existing;
    const secondary = keepNew ? existing : normalized;
    map.set(key, {
      ...primary,
      locality: primary.locality || secondary.locality,
      branchType: primary.branchType || secondary.branchType,
      pinCode: primary.pinCode || secondary.pinCode,
      latitude: Number.isFinite(primary.latitude) ? primary.latitude : secondary.latitude,
      longitude: Number.isFinite(primary.longitude) ? primary.longitude : secondary.longitude,
      approximate: Number.isFinite(primary.latitude) ? primary.approximate : secondary.approximate,
    });
  }

  // Collapse pinless OSM/offline duplicates when an exact (name, district, state) entry with a PIN code exists.
  const values = Array.from(map.values());
  const byPlace = new Map<string, KundaliLocation[]>();
  for (const loc of values) {
    const placeKey = [normalizeText(loc.name), normalizeText(loc.district), normalizeText(loc.state)].join('|');
    const list = byPlace.get(placeKey);
    if (list) list.push(loc);
    else byPlace.set(placeKey, [loc]);
  }

  const collapsed: KundaliLocation[] = [];
  for (const group of byPlace.values()) {
    const withPin = group.filter((g) => Boolean(g.pinCode));
    const withoutPin = group.filter((g) => !g.pinCode);
    if (withPin.length > 0 && withoutPin.length > 0) {
      const donor = withoutPin.find((g) => Number.isFinite(g.latitude) && Number.isFinite(g.longitude) && !g.approximate)
        || withoutPin.find((g) => Number.isFinite(g.latitude) && Number.isFinite(g.longitude));
      if (donor && (!Number.isFinite(withPin[0].latitude) || !Number.isFinite(withPin[0].longitude))) {
        withPin[0] = {
          ...withPin[0],
          latitude: donor.latitude,
          longitude: donor.longitude,
          approximate: donor.approximate,
        };
      }
      collapsed.push(...withPin);
    } else {
      collapsed.push(...group);
    }
  }
  return collapsed;
}

export function rankLocations(items: KundaliLocation[], query: string): KundaliLocation[] {
  const trimmed = query.trim();
  const isPin = isValidPinCode(trimmed);
  const norm = normalizeText(trimmed);
  const alias = applySpellingAlias(trimmed);

  const score = (loc: KundaliLocation): number => {
    let s = 0;
    const nameNorm = normalizeText(loc.name);
    const distNorm = normalizeText(loc.district);
    const stateNorm = normalizeText(loc.state);
    const locNorm = normalizeText(loc.locality || '');

    if (isPin) {
      if (loc.pinCode === trimmed) s += 1000;
      if (loc.source === 'indiapost') s += 100;
      if (loc.branchType?.toLowerCase().includes('head')) s += 40;
      else if (loc.branchType?.toLowerCase().includes('sub')) s += 20;
      if (nameNorm === distNorm) s += 15;
      return s;
    }

    const terms = [norm, ...(alias && alias !== norm ? [alias] : [])].filter(Boolean);
    for (const term of terms) {
      if (nameNorm === term) s = Math.max(s, 500);
      else if (nameNorm.startsWith(term)) s = Math.max(s, 360);
      else if (nameNorm.includes(` ${term}`)) s = Math.max(s, 300);
      else if (nameNorm.includes(term)) s = Math.max(s, 230);
      if (distNorm === term) s = Math.max(s, 260);
      else if (distNorm.startsWith(term)) s = Math.max(s, 180);
      if (stateNorm === term) s = Math.max(s, 150);
      else if (stateNorm.startsWith(term)) s = Math.max(s, 120);
      if (locNorm && locNorm.includes(term)) s = Math.max(s, 160);
      if (loc.pinCode && loc.pinCode.startsWith(term)) s = Math.max(s, 280);
    }

    if (loc.pinCode) s += 25;
    if (Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) s += 10;
    if (loc.source === 'indiapost') s += 12;
    else if (loc.source === 'osm') s += 8;
    return s;
  };

  return [...items].sort((a, b) => {
    const diff = score(b) - score(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name);
  });
}

export function searchOfflineCities(query: string, limit = 12): KundaliLocation[] {
  const norm = normalizeText(query);
  if (norm.length < 2) return [];
  const alias = applySpellingAlias(query);
  const terms = [norm, ...(alias && alias !== norm ? [alias] : [])];

  const matches = (cities as OfflineCity[]).filter((city) => {
    const haystack = normalizeText(`${city.name} ${city.district} ${city.state}`);
    return terms.some((term) => haystack.includes(term));
  });

  const mapped: KundaliLocation[] = matches.map((city) => ({
    id: `offline:${normalizeText(city.name)}:${normalizeText(city.district)}:${normalizeText(city.state)}`,
    name: city.name,
    district: city.district,
    state: city.state,
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || 'Asia/Kolkata',
    source: 'offline',
    approximate: true,
  }));

  return rankLocations(dedupeLocations(mapped), query).slice(0, limit);
}

export function fallbackCoordsFromCities(loc: {
  name?: string;
  locality?: string;
  district?: string;
  state?: string;
}): { latitude: number; longitude: number; timezone: string } | null {
  const list = cities as OfflineCity[];
  const nameNorm = normalizeText(loc.name || '');
  const localityNorm = normalizeText(loc.locality || '');
  const distNorm = normalizeText(loc.district || '');
  const stateNorm = normalizeText(loc.state || '');

  const matchBy = (predicate: (c: OfflineCity) => boolean) => list.find(predicate);
  const hit =
    (nameNorm && matchBy((c) => normalizeText(c.name) === nameNorm && (!stateNorm || normalizeText(c.state) === stateNorm))) ||
    (localityNorm && matchBy((c) => normalizeText(c.name) === localityNorm && (!stateNorm || normalizeText(c.state) === stateNorm))) ||
    (distNorm && matchBy((c) => normalizeText(c.name) === distNorm && (!stateNorm || normalizeText(c.state) === stateNorm))) ||
    (distNorm && matchBy((c) => normalizeText(c.district) === distNorm && (!stateNorm || normalizeText(c.state) === stateNorm)));

  if (!hit) return null;
  return {
    latitude: hit.latitude,
    longitude: hit.longitude,
    timezone: hit.timezone || 'Asia/Kolkata',
  };
}

export function buildMatchParts(text: string, query: string): Array<{ text: string; match: boolean }> {
  const q = query.trim();
  if (!text || q.length < 2) return [{ text, match: false }];

  const candidates = [q];
  const alias = applySpellingAlias(q);
  if (alias && alias !== normalizeText(q)) candidates.push(alias);

  const lower = text.toLowerCase();
  let bestStart = -1;
  let bestLen = 0;
  for (const cand of candidates) {
    const idx = lower.indexOf(cand.toLowerCase());
    if (idx !== -1 && (bestStart === -1 || idx < bestStart)) {
      bestStart = idx;
      bestLen = cand.length;
    }
  }
  if (bestStart === -1) return [{ text, match: false }];

  const parts: Array<{ text: string; match: boolean }> = [];
  if (bestStart > 0) parts.push({ text: text.slice(0, bestStart), match: false });
  parts.push({ text: text.slice(bestStart, bestStart + bestLen), match: true });
  if (bestStart + bestLen < text.length) parts.push({ text: text.slice(bestStart + bestLen), match: false });
  return parts;
}
