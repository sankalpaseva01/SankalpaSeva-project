// Sample profiles. Replace this array with records from Supabase when ready.
export type Pandit = {
  id: string;
  name: { en: string; kn: string };
  village: { en: string; kn: string };
  taluk: { en: string; kn: string };
  experience: number;
  active?: boolean;
  sortOrder?: number;
};

export function panditsFromSettings(rows: Array<{ key: string; value: unknown }>): Pandit[] {
  const entry = rows.find((row) => row.key === 'pandit_catalogue');
  if (!entry || !Array.isArray(entry.value)) return pandits;
  return entry.value.filter((item): item is Pandit => Boolean(item && typeof item.id === 'string' && item.name?.en && item.village?.en && item.taluk?.en && Number.isFinite(item.experience)))
    .map((item) => ({ ...item, name: { ...item.name, kn: item.name.kn || item.name.en }, village: { ...item.village, kn: item.village.kn || item.village.en }, taluk: { ...item.taluk, kn: item.taluk.kn || item.taluk.en } }));
}

export const pandits: Pandit[] = [
  { id: 'shankar', name: { en: 'Pandit Shankar Bhat', kn: 'ಪಂಡಿತ ಶಂಕರ ಭಟ್' }, village: { en: 'Kaup', kn: 'ಕಾಪು' }, taluk: { en: 'Kaup', kn: 'ಕಾಪು' }, experience: 18 },
  { id: 'ramesh', name: { en: 'Pandit Ramesh Acharya', kn: 'ಪಂಡಿತ ರಮೇಶ್ ಆಚಾರ್ಯ' }, village: { en: 'Karkala', kn: 'ಕಾರ್ಕಳ' }, taluk: { en: 'Karkala', kn: 'ಕಾರ್ಕಳ' }, experience: 12 },
  { id: 'venkatesh', name: { en: 'Pandit Venkatesh Jois', kn: 'ಪಂಡಿತ ವೆಂಕಟೇಶ್ ಜೋಯಿಸ್' }, village: { en: 'Brahmavara', kn: 'ಬ್ರಹ್ಮಾವರ' }, taluk: { en: 'Brahmavara', kn: 'ಬ್ರಹ್ಮಾವರ' }, experience: 22 },
  { id: 'srinivas', name: { en: 'Pandit Srinivas Upadhya', kn: 'ಪಂಡಿತ ಶ್ರೀನಿವಾಸ್ ಉಪಾಧ್ಯಾಯ' }, village: { en: 'Moodbidri', kn: 'ಮೂಡುಬಿದಿರೆ' }, taluk: { en: 'Moodbidri', kn: 'ಮೂಡುಬಿದಿರೆ' }, experience: 15 },
  { id: 'ganesh', name: { en: 'Pandit Ganesh Bhat', kn: 'ಪಂಡಿತ ಗಣೇಶ್ ಭಟ್' }, village: { en: 'Belthangady', kn: 'ಬೆಳ್ತಂಗಡಿ' }, taluk: { en: 'Belthangady', kn: 'ಬೆಳ್ತಂಗಡಿ' }, experience: 10 },
  { id: 'madhav', name: { en: 'Pandit Madhav Acharya', kn: 'ಪಂಡಿತ ಮಾಧವ ಆಚಾರ್ಯ' }, village: { en: 'Puttur', kn: 'ಪುತ್ತೂರು' }, taluk: { en: 'Puttur', kn: 'ಪುತ್ತೂರು' }, experience: 16 },
];

/** Puja / ritual services that can be requested along with a pandit booking. */
export type PanditService = {
  id: string;
  name: { en: string; kn: string };
  description: { en: string; kn: string };
  price: number;
  active?: boolean;
  sortOrder?: number;
};

export const defaultPanditServices: PanditService[] = [
  {
    id: 'naga-tambila', price: 2100, active: true, sortOrder: 1,
    name: { en: 'Naga Tambila', kn: 'ನಾಗ ತಂಬಿಲ' },
    description: { en: 'Traditional serpent worship for family well-being, done on the auspicious days of the year.', kn: 'ಕುಟುಂಬದ ಕ್ಷೇಮಕ್ಕಾಗಿ ಶುಭ ದಿನಗಳಂದು ಮಾಡುವ ಸಾಂಪ್ರದಾಯಿಕ ನಾಗ ತಂಬಿಲ ಸೇವೆ.' },
  },
  {
    id: 'gruhapravesha', price: 5100, active: true, sortOrder: 2,
    name: { en: 'Gruhapravesha (Housewarming)', kn: 'ಗೃಹಪ್ರವೇಶ' },
    description: { en: 'Vastu pooja, Ganapathi pooja and homa for entering a new home with blessings.', kn: 'ಹೊಸ ಮನೆ ಪ್ರವೇಶಿಸುವಾಗ ವಾಸ್ತು ಪೂಜೆ, ಗಣಪತಿ ಪೂಜೆ ಮತ್ತು ಹೋಮದೊಂದಿಗೆ ಮಾಡುವ ಆಚರಣೆ.' },
  },
  {
    id: 'satyanarayana-puja', price: 2500, active: true, sortOrder: 3,
    name: { en: 'Satyanarayana Puja', kn: 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ' },
    description: { en: 'Auspicious pooja for peace, prosperity and gratitude at home or a temple.', kn: 'ಶಾಂತಿ, ಸಮೃದ್ಧಿ ಮತ್ತು ಕೃತಜ್ಞತೆಗಾಗಿ ಮನೆಯಲ್ಲಿ ಅಥವಾ ದೇವಾಲಯದಲ್ಲಿ ಮಾಡುವ ಪೂಜೆ.' },
  },
  {
    id: 'ganapathi-homa', price: 3100, active: true, sortOrder: 4,
    name: { en: 'Ganapathi Homa', kn: 'ಗಣಪತಿ ಹೋಮ' },
    description: { en: 'Removes obstacles before new beginnings — weddings, travel, business or education.', kn: 'ಮದುವೆ, ಪ್ರಯಾಣ, ವ್ಯಾಪಾರ ಅಥವಾ ವಿದ್ಯಾಭ್ಯಾಸದ ಹೊಸ ಆರಂಭಕ್ಕೆ ಮುನ್ನ ವಿಘ್ನನಿವಾರಣೆಗಾಗಿ ಮಾಡುವ ಹೋಮ.' },
  },
  {
    id: 'rudrabhisheka', price: 3500, active: true, sortOrder: 5,
    name: { en: 'Rudrabhisheka', kn: 'ರುದ್ರಾಭಿಷೇಕ' },
    description: { en: 'Abhisheka to Lord Shiva with Rudram chanting for health and harmony.', kn: 'ಆರೋಗ್ಯ ಮತ್ತು ಸಾಮರಸ್ಯಕ್ಕಾಗಿ ರುದ್ರಂ ಪಾರಾಯಣದೊಂದಿಗೆ ಶಿವನಿಗೆ ಮಾಡುವ ಅಭಿಷೇಕ.' },
  },
  {
    id: 'shraddha-paksha', price: 4100, active: true, sortOrder: 6,
    name: { en: 'Shraddha / Pitru Karma', kn: 'ಶ್ರಾದ್ಧ / ಪಿತೃ ಕರ್ಮ' },
    description: { en: 'Respectful observance of ancestral rites with an experienced pandit.', kn: 'ಅನುಭವಿ ಪಂಡಿತರೊಂದಿಗೆ ಪೂರ್ವಜರ ಉದ್ದೇಶದಿಂದ ಮಾಡುವ ಶ್ರಾದ್ಧ ಕರ್ಮ.' },
  },
];

export function panditServicesFromSettings(rows: Array<{ key: string; value: unknown }>): PanditService[] {
  const entry = rows.find((row) => row.key === 'pandit_services');
  if (!entry || !Array.isArray(entry.value)) return defaultPanditServices;
  const valid = entry.value.filter((item): item is PanditService => Boolean(
    item && typeof item.id === 'string' && item.name?.en && Number.isFinite(Number(item.price)),
  )).map((item) => ({
    ...item,
    price: Number(item.price),
    name: { en: item.name.en, kn: item.name.kn || item.name.en },
    description: { en: item.description?.en || '', kn: item.description?.kn || item.description?.en || '' },
  }));
  return valid;
}
