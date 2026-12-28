import { generateKundali, vimshottariDasha, activeDashaChain, computeGrahas } from 'vedic-kundali';
import { dateToJD, computePanchanga } from 'vedic-panchanga';
import { analyzeKundali } from './kundali-doshas';

export type BirthDetails = {
  name: string; gender: 'male' | 'female' | 'other'; date: string; time: string;
  unknownTime: boolean; place: string; latitude: number; longitude: number;
  timezone: string; style: 'south' | 'north';
  pinCode?: string; district?: string; state?: string; locality?: string;
};

export const GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const;
export type Graha = typeof GRAHAS[number];

export function calculateKundali(input: BirthDetails, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || input.date < '1800-01-01' || input.date > '2050-12-31')
    throw new Error('Birth date must be between 1800 and 2050.');
  const dateCheck = new Date(input.date + 'T12:00:00Z');
  if (!Number.isFinite(dateCheck.getTime()) || dateCheck.toISOString().slice(0, 10) !== input.date)
    throw new Error('Enter a valid birth date.');
  const time = input.unknownTime ? '12:00' : input.time;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Enter a valid birth time.');
  if (!Number.isFinite(input.latitude) || Math.abs(input.latitude) > 89.9 ||
      !Number.isFinite(input.longitude) || Math.abs(input.longitude) > 180) throw new Error('Enter valid coordinates.');
  let localToday: string;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: input.timezone, year:'numeric', month:'2-digit', day:'2-digit' }).formatToParts(now);
    const part = (type: string) => parts.find(p => p.type === type)?.value;
    localToday = [part('year'),part('month'),part('day')].join('-');
  }
  catch { throw new Error('Enter a valid IANA timezone, such as Asia/Kolkata.'); }
  if (input.date > localToday) throw new Error('Birth date cannot be in the future.');
  const chart = generateKundali({ date: input.date, time, latitude: input.latitude, longitude: input.longitude,
    timezone: input.timezone, ayanamsa: 'lahiri' });
  if (!Number.isFinite(chart.birthInstant.getTime())) throw new Error('Unable to resolve the birth time.');
  const dasha = vimshottariDasha(chart, { levels: 3, years: 120 });
  const active = activeDashaChain(dasha.mahadashas, now);
  const transitSaturn = computeGrahas(dateToJD(now), 'lahiri').Saturn.rashi;
  const analysis = analyzeKundali(chart, transitSaturn);
  const panchanga = computePanchanga({ date: chart.birthInstant, time, latitude: input.latitude,
    longitude: input.longitude, timezone: input.timezone, ayanamsa: 'lahiri' });
  return { chart, dasha, active, analysis, panchanga, calculatedAt: now };
}
export type KundaliResult = ReturnType<typeof calculateKundali>;
