import type { Language } from '../app/language-provider';
import type { Graha } from './kundali-engine';
import type { Dignity, YogaKey } from './kundali-doshas';

const signs = [
 ['Mesha','ಮೇಷ'],['Vrishabha','ವೃಷಭ'],['Mithuna','ಮಿಥುನ'],['Karka','ಕರ್ಕ'],
 ['Simha','ಸಿಂಹ'],['Kanya','ಕನ್ಯಾ'],['Tula','ತುಲಾ'],['Vrischika','ವೃಶ್ಚಿಕ'],
 ['Dhanu','ಧನು'],['Makara','ಮಕರ'],['Kumbha','ಕುಂಭ'],['Meena','ಮೀನ']
];
const stars = [
 ['Ashwini','ಅಶ್ವಿನಿ'],['Bharani','ಭರಣಿ'],['Krittika','ಕೃತ್ತಿಕಾ'],['Rohini','ರೋಹಿಣಿ'],
 ['Mrigashira','ಮೃಗಶಿರಾ'],['Ardra','ಆರ್ದ್ರಾ'],['Punarvasu','ಪುನರ್ವಸು'],['Pushya','ಪುಷ್ಯ'],
 ['Ashlesha','ಆಶ್ಲೇಷಾ'],['Magha','ಮಘಾ'],['Purva Phalguni','ಪೂರ್ವ ಫಲ್ಗುಣಿ'],['Uttara Phalguni','ಉತ್ತರ ಫಲ್ಗುಣಿ'],
 ['Hasta','ಹಸ್ತ'],['Chitra','ಚಿತ್ರಾ'],['Swati','ಸ್ವಾತಿ'],['Vishakha','ವಿಶಾಖಾ'],['Anuradha','ಅನುರಾಧಾ'],
 ['Jyeshtha','ಜ್ಯೇಷ್ಠಾ'],['Mula','ಮೂಲ'],['Purva Ashadha','ಪೂರ್ವಾಷಾಢಾ'],['Uttara Ashadha','ಉತ್ತರಾಷಾಢಾ'],
 ['Shravana','ಶ್ರವಣ'],['Dhanishtha','ಧನಿಷ್ಠಾ'],['Shatabhisha','ಶತಭಿಷಾ'],['Purva Bhadrapada','ಪೂರ್ವ ಭಾದ್ರಪದ'],
 ['Uttara Bhadrapada','ಉತ್ತರ ಭಾದ್ರಪದ'],['Revati','ರೇವತಿ']
];
const planets: Record<Graha, [string,string,string,string]> = {
 Sun:['Sun','ಸೂರ್ಯ','Su','ಸೂ'], Moon:['Moon','ಚಂದ್ರ','Mo','ಚಂ'], Mars:['Mars','ಕುಜ','Ma','ಕು'],
 Mercury:['Mercury','ಬುಧ','Me','ಬು'], Jupiter:['Jupiter','ಗುರು','Ju','ಗು'], Venus:['Venus','ಶುಕ್ರ','Ve','ಶು'],
 Saturn:['Saturn','ಶನಿ','Sa','ಶ'], Rahu:['Rahu','ರಾಹು','Ra','ರಾ'], Ketu:['Ketu','ಕೇತು','Ke','ಕೇ']
};
const dignities: Record<Dignity,[string,string]> = {
 exalted:['Exalted','ಉಚ್ಚ'], debilitated:['Debilitated','ನೀಚ'], own:['Own sign','ಸ್ವಕ್ಷೇತ್ರ'],
 friendly:['Friendly','ಮಿತ್ರ ಕ್ಷೇತ್ರ'], enemy:['Enemy','ಶತ್ರು ಕ್ಷೇತ್ರ'], neutral:['Neutral','ಸಮ ಕ್ಷೇತ್ರ'], unassigned:['Not assigned','ನಿಗದಿಪಡಿಸಿಲ್ಲ']
};
const yogaNames: Record<YogaKey,[string,string]> = {
 gajakesari:['Gajakesari','ಗಜಕೇಸರಿ'], budhaditya:['Budhaditya','ಬುಧಾದಿತ್ಯ'], ruchaka:['Ruchaka','ರುಚಕ'],
 bhadra:['Bhadra','ಭದ್ರ'], hamsa:['Hamsa','ಹಂಸ'], malavya:['Malavya','ಮಾಲವ್ಯ'], shasha:['Shasha','ಶಶ']
};
export const signName = (n: number, l: Language) => signs[n-1]?.[l === 'kn' ? 1 : 0] ?? '—';
export const starName = (n: number, l: Language) => stars[n-1]?.[l === 'kn' ? 1 : 0] ?? '—';
export const planetName = (p: Graha, l: Language, short = false) => planets[p][(short ? 2 : 0) + (l === 'kn' ? 1 : 0)];
export const dignityName = (d: Dignity, l: Language) => dignities[d][l === 'kn' ? 1 : 0];
export const yogaName = (y: YogaKey, l: Language) => yogaNames[y][l === 'kn' ? 1 : 0];
const yogaDescriptions: Record<YogaKey,[string,string]> = {
 gajakesari:['Jupiter is in a kendra from the Moon. Traditionally associated with wisdom and reputation.','ಚಂದ್ರನಿಂದ ಗುರು ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಸಂಪ್ರದಾಯದಲ್ಲಿ ಜ್ಞಾನ ಮತ್ತು ಕೀರ್ತಿಯೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 budhaditya:['Sun and Mercury share a sign. Traditionally associated with learning and communication.','ಸೂರ್ಯ ಮತ್ತು ಬುಧ ಒಂದೇ ರಾಶಿಯಲ್ಲಿದ್ದಾರೆ. ಕಲಿಕೆ ಮತ್ತು ಸಂವಹನದೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 ruchaka:['Mars is in a kendra in its own or exaltation sign. Traditionally associated with courage.','ಕುಜ ಸ್ವಕ್ಷೇತ್ರ ಅಥವಾ ಉಚ್ಚ ರಾಶಿಯಲ್ಲಿ ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಧೈರ್ಯದೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 bhadra:['Mercury is in a kendra in its own or exaltation sign. Traditionally associated with intellect.','ಬುಧ ಸ್ವಕ್ಷೇತ್ರ ಅಥವಾ ಉಚ್ಚ ರಾಶಿಯಲ್ಲಿ ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಬುದ್ಧಿಶಕ್ತಿಯೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 hamsa:['Jupiter is in a kendra in its own or exaltation sign. Traditionally associated with wisdom.','ಗುರು ಸ್ವಕ್ಷೇತ್ರ ಅಥವಾ ಉಚ್ಚ ರಾಶಿಯಲ್ಲಿ ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಜ್ಞಾನದೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 malavya:['Venus is in a kendra in its own or exaltation sign. Traditionally associated with harmony and art.','ಶುಕ್ರ ಸ್ವಕ್ಷೇತ್ರ ಅಥವಾ ಉಚ್ಚ ರಾಶಿಯಲ್ಲಿ ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಸಾಮರಸ್ಯ ಮತ್ತು ಕಲೆಯೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.'],
 shasha:['Saturn is in a kendra in its own or exaltation sign. Traditionally associated with discipline.','ಶನಿ ಸ್ವಕ್ಷೇತ್ರ ಅಥವಾ ಉಚ್ಚ ರಾಶಿಯಲ್ಲಿ ಕೇಂದ್ರದಲ್ಲಿದ್ದಾನೆ. ಶಿಸ್ತಿನೊಂದಿಗೆ ಸಂಬಂಧಿಸಿದೆ.']
};
export const yogaDescription = (y: YogaKey, l: Language) => yogaDescriptions[y][l === 'kn' ? 1 : 0];
export const remedySuggestion = (kind: 'mangal'|'kalsarpa'|'sade', l: Language) => ({
 mangal:['Traditional options include Hanuman Puja or Subrahmanya Archana.','ಸಾಂಪ್ರದಾಯಿಕ ಆಯ್ಕೆಗಳಲ್ಲಿ ಹನುಮಾನ್ ಪೂಜೆ ಅಥವಾ ಸುಬ್ರಹ್ಮಣ್ಯ ಅರ್ಚನೆ ಸೇರಿವೆ.'],
 kalsarpa:['Traditional options include Naga Puja or Naga Archana.','ಸಾಂಪ್ರದಾಯಿಕ ಆಯ್ಕೆಗಳಲ್ಲಿ ನಾಗ ಪೂಜೆ ಅಥವಾ ನಾಗ ಅರ್ಚನೆ ಸೇರಿವೆ.'],
 sade:['Traditional options include Shani Shanti or Shani Archana.','ಸಾಂಪ್ರದಾಯಿಕ ಆಯ್ಕೆಗಳಲ್ಲಿ ಶನಿ ಶಾಂತಿ ಅಥವಾ ಶನಿ ಅರ್ಚನೆ ಸೇರಿವೆ.']
})[kind][l === 'kn' ? 1 : 0];
export const doshaDescription = (kind: 'mangal'|'kalsarpa'|'sade', l: Language) => ({
 mangal:['A traditional indicator considered in some marriage-chart readings. Its interpretation depends on the rest of the chart.','ಕೆಲವು ವಿವಾಹ ಕುಂಡಲಿ ವಿಶ್ಲೇಷಣೆಗಳಲ್ಲಿ ಇದನ್ನು ಪರಿಗಣಿಸುತ್ತಾರೆ. ವಿವರಣೆ ಇತರ ಗ್ರಹ ಸ್ಥಿತಿಗಳನ್ನೂ ಅವಲಂಬಿಸಿದೆ.'],
 kalsarpa:['A pattern of planets around the lunar nodes. Traditions differ on how this pattern is interpreted.','ಛಾಯಾಗ್ರಹಗಳ ಅಕ್ಷದ ಒಂದು ಬದಿಯಲ್ಲಿ ಗ್ರಹಗಳಿರುವ ವಿನ್ಯಾಸ. ಇದರ ವಿವರಣೆ ಸಂಪ್ರದಾಯಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಬದಲಾಗುತ್ತದೆ.'],
 sade:['A traditional name for Saturn’s roughly seven-and-a-half-year passage around the natal Moon sign.','ಜನ್ಮ ಚಂದ್ರ ರಾಶಿಯ ಸುತ್ತ ಶನಿಯ ಸುಮಾರು ಏಳೂವರೆ ವರ್ಷದ ಗೋಚಾರಕ್ಕೆ ಈ ಹೆಸರು ಬಳಸಲಾಗುತ್ತದೆ.']
})[kind][l === 'kn' ? 1 : 0];

const labels = {
 title:['Janma Kundali','ಜನ್ಮ ಕುಂಡಲಿ'], intro:['Generate your Vedic birth chart using local calculations.','ಸ್ಥಳೀಯ ಗಣನೆಗಳಿಂದ ನಿಮ್ಮ ವೈದಿಕ ಜನ್ಮ ಕುಂಡಲಿಯನ್ನು ಪಡೆಯಿರಿ.'],
 details:['Birth details','ಜನ್ಮ ವಿವರಗಳು'], name:['Full name','ಪೂರ್ಣ ಹೆಸರು'], gender:['Gender','ಲಿಂಗ'],
 male:['Male','ಪುರುಷ'], female:['Female','ಮಹಿಳೆ'], other:['Other','ಇತರೆ'], date:['Date of birth','ಜನ್ಮ ದಿನಾಂಕ'],
 time:['Time of birth','ಜನ್ಮ ಸಮಯ'], unknown:['Exact time unknown','ನಿಖರ ಸಮಯ ತಿಳಿದಿಲ್ಲ'],
 unknownNote:['Noon is used as an estimate. Lagna, houses and timing may change with the actual birth time.','ಅಂದಾಜಿಗಾಗಿ ಮಧ್ಯಾಹ್ನ 12 ಗಂಟೆ ಬಳಸಲಾಗುತ್ತದೆ. ನಿಜವಾದ ಸಮಯದಿಂದ ಲಗ್ನ, ಭಾವ ಮತ್ತು ದಶೆ ಬದಲಾಗಬಹುದು.'],
 place:['Place of birth','ಜನ್ಮ ಸ್ಥಳ'], search:['Search city, village, district or PIN code','ನಗರ, ಗ್ರಾಮ, ಜಿಲ್ಲೆ ಅಥವಾ ಪಿನ್ ಕೋಡ್ ಹುಡುಕಿ'],
 searching:['Searching locations…','ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…'],
 clearLocation:['Clear location','ಸ್ಥಳ ತೆರವುಗೊಳಿಸಿ'],
 partialPinHint:['Enter all 6 digits of an Indian PIN code (e.g. 576101).','6 ಅಂಕಿಗಳ ಭಾರತೀಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ (ಉದಾ. 576101).'],
 offlineFallback:['Showing offline locations — postal lookup temporarily unavailable.','ಆಫ್‌ಲೈನ್ ಸ್ಥಳಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ — ಅಂಚೆ ಸೇವೆ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.'],
 noResultsHint:['Try another spelling, a 6-digit PIN code, or pick on the map.','ಬೇರೆ ಕಾಗುಣಿತ, 6 ಅಂಕಿಗಳ ಪಿನ್ ಕೋಡ್ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಿ.'],
 india:['India','ಭಾರತ'],
 pickOnMap:['Pick on Map','ನಕ್ಷೆಯಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಿ'],
 hideMap:['Hide Map','ನಕ್ಷೆ ಮುಚ್ಚಿ'],
 mapInstructions:['Click anywhere on the map or drag the pin to set the exact birthplace.','ನಿಖರ ಜನ್ಮಸ್ಥಳವನ್ನು ಗುರುತಿಸಲು ನಕ್ಷೆಯ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಎಳೆಯಿರಿ.'],
 mapAriaLabel:['Interactive map to pick birthplace pin','ಜನ್ಮಸ್ಥಳದ ಪಿನ್ ಆಯ್ಕೆ ಮಾಡಲು ಸಂವಾದಾತ್ಮಕ ನಕ್ಷೆ'],
 findingPlace:['Finding place details…','ಸ್ಥಳದ ವಿವರಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…'],
 resolvingCoords:['Resolving coordinates…','ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಪಡೆಯಲಾಗುತ್ತಿದೆ…'],
 approxShort:['Approx.','ಅಂದಾಜು'],
 coordsUnavailable:['Coordinates unavailable — pick on the map or enter manually.','ನಿರ್ದೇಶಾಂಕಗಳು ಲಭ್ಯವಿಲ್ಲ — ನಕ್ಷೆಯಲ್ಲಿ ಆಯ್ಕೆ ಮಾಡಿ ಅಥವಾ ಕೈಯಾರೆ ನಮೂದಿಸಿ.'],
 mapOfflineNote:['Address lookup unavailable — exact coordinates saved.','ವಿಳಾಸ ಹುಡುಕಾಟ ಲಭ್ಯವಿಲ್ಲ — ನಿಖರ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.'],
 manual:['Enter coordinates manually','ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ'], latitude:['Latitude','ಅಕ್ಷಾಂಶ'], longitude:['Longitude','ರೇಖಾಂಶ'],
 timezone:['Time zone (IANA)','ಸಮಯ ವಲಯ (IANA)'], approx:['Locations are approximate. Use the map pin or manual coordinates for a precise birthplace.','ಸ್ಥಳಗಳು ಅಂದಾಜು ಆಗಿವೆ. ನಿಖರ ಜನ್ಮಸ್ಥಳಕ್ಕೆ ನಕ್ಷೆಯ ಪಿನ್ ಅಥವಾ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಬಳಸಿ.'],
 noResults:['No matching location found.','ಹೊಂದುವ ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ.'],
 style:['Chart style','ಕುಂಡಲಿ ಶೈಲಿ'], south:['South Indian','ದಕ್ಷಿಣ ಭಾರತೀಯ'], north:['North Indian','ಉತ್ತರ ಭಾರತೀಯ'],
 generate:['Generate Kundali','ಕುಂಡಲಿ ಪಡೆಯಿರಿ'], overview:['Overview','ಅವಲೋಕನ'], charts:['Charts','ಕುಂಡಲಿಗಳು'],
 positions:['Planetary positions','ಗ್ರಹ ಸ್ಥಿತಿಗಳು'], dasha:['Vimshottari Dasha','ವಿಂಶೋತ್ತರಿ ದಶಾ'], doshas:['Doshas & Yogas','ದೋಷಗಳು ಮತ್ತು ಯೋಗಗಳು'],
 print:['Print / Save PDF','ಮುದ್ರಿಸಿ / PDF ಉಳಿಸಿ'], share:['WhatsApp Share','WhatsApp ಹಂಚಿಕೆ'], save:['Save Profile','ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ'],
 saved:['Saved on this device','ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ'], profiles:['Saved profiles','ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್‌ಗಳು'], load:['Load','ತೆರೆಯಿರಿ'], remove:['Remove','ತೆಗೆದುಹಾಕಿ'],
 lagna:['Lagna (Ascendant)','ಲಗ್ನ'], rashi:['Rashi (Moon sign)','ರಾಶಿ (ಚಂದ್ರ)'], nakshatra:['Nakshatra','ನಕ್ಷತ್ರ'],
 pada:['Pada','ಪಾದ'], starLord:['Nakshatra lord','ನಕ್ಷತ್ರ ಅಧಿಪತಿ'], signLord:['Rashi lord','ರಾಶಿ ಅಧಿಪತಿ'],
 sunSign:['Surya Rashi','ಸೂರ್ಯ ರಾಶಿ'], balance:['Dasha balance at birth','ಜನ್ಮ ದಶಾ ಶೇಷ'],
 book:['Book a Pooja or Seva for Your Nakshatra','ನಿಮ್ಮ ನಕ್ಷತ್ರಕ್ಕೆ ಪೂಜೆ ಅಥವಾ ಸೇವೆ ಬುಕ್ ಮಾಡಿ'],
 chart:['Chart','ಕುಂಡಲಿ'], d1:['D1 · Rashi','D1 · ರಾಶಿ'], d9:['D9 · Navamsha','D9 · ನವಾಂಶ'],
 moonChart:['Chandra Kundali','ಚಂದ್ರ ಕುಂಡಲಿ'], sunChart:['Surya Kundali','ಸೂರ್ಯ ಕುಂಡಲಿ'],
 planet:['Planet','ಗ್ರಹ'], sign:['Sign','ರಾಶಿ'], degree:['Degree','ಅಂಶ'], house:['House','ಭಾವ'],
 starPada:['Nakshatra / Pada','ನಕ್ಷತ್ರ / ಪಾದ'], dignity:['Dignity','ಬಲ'], retro:['Retrograde','ವಕ್ರ'],
 yes:['Yes','ಹೌದು'], no:['No','ಇಲ್ಲ'], running:['Currently running','ಪ್ರಸ್ತುತ ನಡೆಯುತ್ತಿದೆ'], maha:['Mahadasha','ಮಹಾದಶಾ'],
 antar:['Antardasha','ಅಂತರ್ದಶಾ'], praty:['Pratyantardasha','ಪ್ರತ್ಯಂತರದಶಾ'], timeline:['Expand a period to view its subperiods.','ಉಪದಶೆಗಳನ್ನು ನೋಡಲು ದಶೆಯನ್ನು ತೆರೆಯಿರಿ.'],
 present:['Present','ಇದೆ'], absent:['Absent','ಇಲ್ಲ'], mangal:['Mangal Dosha','ಮಂಗಳ ದೋಷ'], kalsarpa:['Kalsarpa Dosha','ಕಾಲಸರ್ಪ ದೋಷ'],
 sade:['Sade Sati','ಸಾಡೇ ಸಾತಿ'], yogas:['Key Yogas','ಮುಖ್ಯ ಯೋಗಗಳು'], none:['No listed yoga detected','ಪಟ್ಟಿಯ ಯೋಗಗಳು ಕಂಡುಬಂದಿಲ್ಲ'],
 mangalInfo:['Mars in houses 1, 2, 4, 7, 8 or 12 from Lagna or Moon.','ಲಗ್ನ ಅಥವಾ ಚಂದ್ರನಿಂದ 1, 2, 4, 7, 8 ಅಥವಾ 12ನೇ ಭಾವದಲ್ಲಿ ಕುಜ.'],
 kalsarpaInfo:['All seven classical planets lie on one side of the Rahu–Ketu axis.','ಸಪ್ತ ಗ್ರಹಗಳು ರಾಹು–ಕೇತು ಅಕ್ಷದ ಒಂದು ಬದಿಯಲ್ಲಿವೆ.'],
 sadeInfo:['Transiting Saturn is in the sign before, on, or after the natal Moon sign.','ಗೋಚಾರ ಶನಿ ಜನ್ಮ ಚಂದ್ರ ರಾಶಿಯ ಹಿಂದಿನ, ಅದೇ ಅಥವಾ ಮುಂದಿನ ರಾಶಿಯಲ್ಲಿದೆ.'],
 yogaInfo:['Basic sign-based rules are used. Strength and exceptions are not assessed.','ಸರಳ ರಾಶಿ ಆಧಾರಿತ ನಿಯಮಗಳನ್ನು ಬಳಸಲಾಗಿದೆ. ಬಲ ಮತ್ತು ಅಪವಾದಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.'],
 remedy:['Explore related temple sevas','ಸಂಬಂಧಿತ ದೇವಾಲಯ ಸೇವೆಗಳನ್ನು ನೋಡಿ'],
 note:['Traditional interpretations are informational. Calculations use Lahiri ayanamsha and whole-sign houses; results are approximate.','ಸಾಂಪ್ರದಾಯಿಕ ವಿವರಣೆಗಳು ಮಾಹಿತಿಗಾಗಿ ಮಾತ್ರ. ಲಹಿರಿ ಅಯನಾಂಶ ಮತ್ತು ಪೂರ್ಣ ರಾಶಿ ಭಾವಗಳನ್ನು ಬಳಸಲಾಗಿದೆ. ಫಲಿತಾಂಶಗಳು ಅಂದಾಜು.'],
 invalid:['Please check the birth details and try again.','ಜನ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'],
 selectPlace:['Select a place from the list, pick on the map, or enter coordinates.','ಪಟ್ಟಿಯಿಂದ ಸ್ಥಳ ಆಯ್ಕೆ ಮಾಡಿ, ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ ಅಥವಾ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ.'],
 shareNote:['Sharing opens WhatsApp with a summary of your chart.','ಹಂಚಿಕೊಳ್ಳುವಾಗ ಕುಂಡಲಿ ಸಾರಾಂಶದೊಂದಿಗೆ ವಾಟ್ಸಾಪ್ ತೆರೆಯುತ್ತದೆ.'],
 saveError:['Unable to save on this device.','ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.'],
 empty:['No saved profiles yet.','ಉಳಿಸಿದ ಪ್ರೊಫೈಲ್‌ಗಳಿಲ್ಲ.'], panchanga:['Birth Panchanga','ಜನ್ಮ ಪಂಚಾಂಗ'],
 tithi:['Tithi','ತಿಥಿ'], yoga:['Yoga','ಯೋಗ'], karana:['Karana','ಕರಣ'], weekday:['Weekday','ವಾರ']
} satisfies Record<string,[string,string]>;
export type KundaliLabel = keyof typeof labels;
export const kt = (key: KundaliLabel, l: Language) => labels[key][l === 'kn' ? 1 : 0];
