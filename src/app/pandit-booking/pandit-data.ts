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
