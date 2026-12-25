export type HomeContent = {
  steps: Array<{ titleEn: string; titleKn: string; detailEn: string; detailKn: string }>;
  festivals: Array<{ day: string; monthEn: string; monthKn: string; nameEn: string; nameKn: string; noteEn: string; noteKn: string }>;
};

export const defaultHomeContent: HomeContent = {
  steps: [
    { titleEn: 'Choose Puja', titleKn: 'ಪೂಜೆ ಆಯ್ಕೆ', detailEn: 'Choose from sacred sevas', detailKn: 'ಪವಿತ್ರ ಸೇವೆಗಳಿಂದ ಆಯ್ಕೆ ಮಾಡಿ' },
    { titleEn: 'Date & Pandit', titleKn: 'ದಿನಾಂಕ ಮತ್ತು ಪಂಡಿತ', detailEn: 'Pick date and verified pandit', detailKn: 'ದಿನಾಂಕ ಮತ್ತು ಪರಿಶೀಲಿತ ಪಂಡಿತರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ' },
    { titleEn: 'Live & Prasadam', titleKn: 'ಲೈವ್ ಮತ್ತು ಪ್ರಸಾದ', detailEn: 'Live darshan & home prasadam', detailKn: 'ಲೈವ್ ದರ್ಶನ ಮತ್ತು ಮನೆಗೆ ಪ್ರಸಾದ' },
  ],
  festivals: [
    { day: '14', monthEn: 'Jan', monthKn: 'ಜನವರಿ', nameEn: 'Makar Sankranti', nameKn: 'ಮಕರ ಸಂಕ್ರಾಂತಿ', noteEn: 'Sankranti Special Puja', noteKn: 'ಸಂಕ್ರಾಂತಿ ವಿಶೇಷ ಪೂಜೆ' },
    { day: '06', monthEn: 'Mar', monthKn: 'ಮಾರ್ಚ್', nameEn: 'Maha Shivratri', nameKn: 'ಮಹಾ ಶಿವರಾತ್ರಿ', noteEn: 'Rudrabhishekam & Night Puja', noteKn: 'ರುದ್ರಾಭಿಷೇಕ ಮತ್ತು ರಾತ್ರಿ ಪೂಜೆ' },
    { day: '04', monthEn: 'Sep', monthKn: 'ಸೆಪ್ಟೆಂ', nameEn: 'Ganesh Chaturthi', nameKn: 'ಗಣೇಶ ಚತುರ್ಥಿ', noteEn: 'Ganesh Puja & Homa', noteKn: 'ಗಣೇಶ ಪೂಜೆ ಮತ್ತು ಹೋಮ' },
  ],
};

export function homeContentFromSettings(rows: Array<{ key: string; value: unknown }>): HomeContent {
  const value = rows.find((row) => row.key === 'home_content')?.value as Partial<HomeContent> | undefined;
  if (!value || !Array.isArray(value.steps) || !Array.isArray(value.festivals)) return defaultHomeContent;
  return { steps: value.steps, festivals: value.festivals };
}
