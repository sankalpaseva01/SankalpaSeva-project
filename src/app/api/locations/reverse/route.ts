import { NextRequest, NextResponse } from 'next/server';
import { cleanPinCode, normalizeText } from '../../../../lib/kundali-locations';

const USER_AGENT = 'SankalpSeva-Kundali/1.0 (https://sankalpseva.in)';

type NominatimReverse = {
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  address?: {
    village?: string;
    town?: string;
    city?: string;
    suburb?: string;
    hamlet?: string;
    neighbourhood?: string;
    municipality?: string;
    county?: string;
    state_district?: string;
    city_district?: string;
    state?: string;
    postcode?: string;
    country_code?: string;
  };
};

export async function GET(request: NextRequest) {
  const lat = Number(request.nextUrl.searchParams.get('lat'));
  const lng = Number(request.nextUrl.searchParams.get('lng'));
  if (!Number.isFinite(lat) || Math.abs(lat) > 89.9 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
    return NextResponse.json({ error: 'Invalid latitude or longitude.' }, { status: 400 });
  }

  try {
    const params = new URLSearchParams({
      format: 'jsonv2',
      addressdetails: '1',
      zoom: '16',
      lat: String(lat),
      lon: String(lng),
    });
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw new Error(`Reverse HTTP ${response.status}`);
    const data = (await response.json()) as NominatimReverse;
    const addr = data.address || {};
    const name = (
      addr.village ||
      addr.town ||
      addr.suburb ||
      addr.hamlet ||
      addr.city ||
      addr.neighbourhood ||
      addr.municipality ||
      data.name ||
      addr.county ||
      addr.state_district ||
      addr.state ||
      `${lat.toFixed(4)}, ${lng.toFixed(4)}`
    ).trim();
    const district = (addr.state_district || addr.city_district || addr.county || addr.city || addr.town || '').trim();
    const state = (addr.state || '').trim();
    const pinCode = cleanPinCode(addr.postcode);

    return NextResponse.json({
      location: {
        id: `pin:${lat.toFixed(5)}:${lng.toFixed(5)}:${normalizeText(name)}`,
        name,
        district,
        state,
        pinCode,
        latitude: lat,
        longitude: lng,
        timezone: 'Asia/Kolkata',
        source: 'osm' as const,
        approximate: false,
      },
      degraded: false,
    });
  } catch {
    return NextResponse.json({
      location: {
        id: `pin:${lat.toFixed(5)}:${lng.toFixed(5)}`,
        name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        district: '',
        state: '',
        latitude: lat,
        longitude: lng,
        timezone: 'Asia/Kolkata',
        source: 'osm' as const,
        approximate: false,
      },
      degraded: true,
    });
  }
}
