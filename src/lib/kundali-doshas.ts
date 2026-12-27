import type { Kundali } from 'vedic-kundali';
import type { Graha } from './kundali-engine';

const classical = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as const;
const rulers: Graha[] = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const exalt: Partial<Record<Graha, number>> = { Sun:1, Moon:2, Mars:10, Mercury:6, Jupiter:4, Venus:12, Saturn:7 };
const friends: Partial<Record<Graha, Graha[]>> = {
 Sun:['Moon','Mars','Jupiter'], Moon:['Sun','Mercury'], Mars:['Sun','Moon','Jupiter'],
 Mercury:['Sun','Venus'], Jupiter:['Sun','Moon','Mars'], Venus:['Mercury','Saturn'], Saturn:['Mercury','Venus']
};
const enemies: Partial<Record<Graha, Graha[]>> = {
 Sun:['Venus','Saturn'], Moon:[], Mars:['Mercury'], Mercury:['Moon'], Jupiter:['Mercury','Venus'],
 Venus:['Sun','Moon'], Saturn:['Sun','Moon','Mars']
};
export function houseFrom(sign: number, reference: number) { return ((sign - reference + 12) % 12) + 1; }
export type Dignity = 'exalted' | 'debilitated' | 'own' | 'friendly' | 'enemy' | 'neutral' | 'unassigned';
export function dignity(planet: Graha, sign: number): Dignity {
  const high = exalt[planet];
  if (!high) return 'unassigned';
  if (sign === high) return 'exalted';
  if (sign === ((high + 5) % 12) + 1) return 'debilitated';
  const ruler = rulers[sign - 1];
  if (ruler === planet) return 'own';
  if (friends[planet]?.includes(ruler)) return 'friendly';
  if (enemies[planet]?.includes(ruler)) return 'enemy';
  return 'neutral';
}
export type YogaKey = 'gajakesari' | 'budhaditya' | 'ruchaka' | 'bhadra' | 'hamsa' | 'malavya' | 'shasha';
export function analyzeKundali(chart: Kundali, saturnSign: number) {
  const { grahas: g, ascendant: a } = chart;
  const marsLagna = houseFrom(g.Mars.rashi, a.rashi);
  const marsMoon = houseFrom(g.Mars.rashi, g.Moon.rashi);
  const mangalHouses = [1,2,4,7,8,12];
  const arcs = classical.map(p => ((g[p].longitude - g.Rahu.longitude) % 360 + 360) % 360);
  // Both nodes lie on the boundary of the two half-circles.
  const kalsarpa = arcs.every(x => x <= 180 + 1e-7 || x >= 360 - 1e-7) ||
    arcs.every(x => x >= 180 - 1e-7 || x <= 1e-7);
  const saturnOffset = (saturnSign - g.Moon.rashi + 12) % 12;
  const sadeSati = saturnOffset === 11 || saturnOffset === 0 || saturnOffset === 1;
  const kendra = (sign: number, ref: number) => [1,4,7,10].includes(houseFrom(sign, ref));
  const yogas: YogaKey[] = [];
  if (kendra(g.Jupiter.rashi, g.Moon.rashi)) yogas.push('gajakesari');
  if (g.Sun.rashi === g.Mercury.rashi) yogas.push('budhaditya');
  const pancha: Array<[Graha, YogaKey]> = [['Mars','ruchaka'],['Mercury','bhadra'],['Jupiter','hamsa'],['Venus','malavya'],['Saturn','shasha']];
  for (const [p, yoga] of pancha) {
    const sign = g[p].rashi;
    if (kendra(sign, a.rashi) && (rulers[sign - 1] === p || exalt[p] === sign)) yogas.push(yoga);
  }
  return { mangal: mangalHouses.includes(marsLagna) || mangalHouses.includes(marsMoon),
    marsLagna, marsMoon, kalsarpa, sadeSati, saturnSign, saturnOffset, yogas };
}
