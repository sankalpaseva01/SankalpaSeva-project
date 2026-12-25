import type { Language } from '../language-provider';

type Localized = Record<Language, string>;
export type OnlinePuja = {
  id: string;
  category?: 'online_puja' | 'other_service';
  featured?: boolean;
  name: Localized;
  price: number;
  // Sample weekly schedule in Indian Standard Time. Replace with confirmed slots in production.
  schedule: { weekday: number; hour: number; minute: number };
  description: Localized;
  benefits: Localized;
  process: Record<Language, string[]>;
  duration: Localized;
  digital: Localized;
  details?: Record<string, string>;
};

// Replace these sample records with Supabase results when the catalogue is connected.
export const onlinePujas: OnlinePuja[] = [
  {
    id: 'satyanarayana', name: { en: 'Satyanarayana Puja', kn: 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ' }, price: 500, schedule: { weekday: 6, hour: 10, minute: 0 },
    description: { en: 'Invoke blessings for peace, harmony, and family prosperity.', kn: 'ಶಾಂತಿ, ಸಾಮರಸ್ಯ ಮತ್ತು ಕುಟುಂಬದ ಸಮೃದ್ಧಿಗಾಗಿ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.' },
    benefits: { en: 'Traditionally offered for gratitude, family harmony and prosperity.', kn: 'ಕೃತಜ್ಞತೆ, ಕುಟುಂಬದ ಸಾಮರಸ್ಯ ಮತ್ತು ಸಮೃದ್ಧಿಗಾಗಿ ಮಾಡುವ ಪೂಜೆ.' },
    process: { en: ['The priest performs Sankalpa in your name and gotra.', 'Kalasha Sthapana is followed by worship and the Satyanarayana Katha.', 'Join the closing Aarti live by video call.'], kn: ['ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದಲ್ಲಿ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ಕಲಶ ಸ್ಥಾಪನೆ, ಪೂಜೆ ಮತ್ತು ಸತ್ಯನಾರಾಯಣ ಕಥೆ ನಡೆಯುತ್ತದೆ.', 'ವೀಡಿಯೊ ಕರೆ ಮೂಲಕ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '60–90 mins', kn: '60–90 ನಿಮಿಷಗಳು' },
    digital: { en: 'Video call details, confirmation, updates and digital receipt on WhatsApp.', kn: 'ವೀಡಿಯೊ ಕರೆ ವಿವರಗಳು, ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.' },
  },
  {
    id: 'ganapathi', name: { en: 'Ganapathi Homa', kn: 'ಗಣಪತಿ ಹೋಮ' }, price: 750, schedule: { weekday: 0, hour: 9, minute: 0 },
    description: { en: 'Remove obstacles and invite auspicious beginnings for new ventures.', kn: 'ವಿಘ್ನ ನಿವಾರಣೆ ಮತ್ತು ಹೊಸ ಕಾರ್ಯಗಳ ಶುಭಾರಂಭಕ್ಕಾಗಿ ಹೋಮ.' },
    benefits: { en: 'Traditionally performed before new ventures and important occasions.', kn: 'ಹೊಸ ಕಾರ್ಯಗಳು ಮತ್ತು ಪ್ರಮುಖ ಸಂದರ್ಭಗಳಿಗೆ ಮುನ್ನ ಮಾಡುವ ಹೋಮ.' },
    process: { en: ['The priest begins with Sankalpa and Ganesha worship.', 'Agni is invoked and offerings are made with Ganapathi mantras.', 'Join the live closing Aarti and blessings.'], kn: ['ಸಂಕಲ್ಪ ಮತ್ತು ಗಣಪತಿ ಪೂಜೆಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.', 'ಅಗ್ನಿ ಆವಾಹನೆ ಮಾಡಿ ಗಣಪತಿ ಮಂತ್ರಗಳೊಂದಿಗೆ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಲೈವ್ ಮಂಗಳಾರತಿ ಮತ್ತು ಆಶೀರ್ವಾದದಲ್ಲಿ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '60 mins', kn: '60 ನಿಮಿಷಗಳು' },
    digital: { en: 'WhatsApp booking confirmation, live link, updates and digital receipt.', kn: 'WhatsApp ಬುಕ್ಕಿಂಗ್ ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ.' },
  },
  {
    id: 'navagraha', name: { en: 'Navagraha Shanti Homa', kn: 'ನವಗ್ರಹ ಶಾಂತಿ ಹೋಮ' }, price: 1200, schedule: { weekday: 3, hour: 8, minute: 30 },
    description: { en: 'Harmonize planetary influences for stability, health, and career growth.', kn: 'ಸ್ಥಿರತೆ, ಆರೋಗ್ಯ ಮತ್ತು ವೃತ್ತಿ ಬೆಳವಣಿಗೆಗಾಗಿ ನವಗ್ರಹ ಶಾಂತಿ ಹೋಮ.' },
    benefits: { en: 'A traditional prayer for balance and well-being through worship of the nine grahas.', kn: 'ನವಗ್ರಹ ಆರಾಧನೆಯ ಮೂಲಕ ಸಮತೋಲನ ಮತ್ತು ಕ್ಷೇಮಕ್ಕಾಗಿ ಪ್ರಾರ್ಥನೆ.' },
    process: { en: ['Sankalpa is performed with your details.', 'The nine grahas are invoked with their respective mantras and offerings.', 'Join the live Aarti at the end of the homa.'], kn: ['ನಿಮ್ಮ ವಿವರಗಳೊಂದಿಗೆ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ನವಗ್ರಹಗಳನ್ನು ಸಂಬಂಧಿತ ಮಂತ್ರಗಳು ಮತ್ತು ಆಹುತಿಗಳೊಂದಿಗೆ ಆವಾಹಿಸಲಾಗುತ್ತದೆ.', 'ಕೊನೆಯಲ್ಲಿ ಲೈವ್ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '90 mins', kn: '90 ನಿಮಿಷಗಳು' },
    digital: { en: 'Live link, ritual updates and digital receipt shared on WhatsApp.', kn: 'ಲೈವ್ ಲಿಂಕ್, ಹೋಮದ ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.' },
  },
  {
    id: 'mrityunjaya', name: { en: 'Mrityunjaya Homa', kn: 'ಮೃತ್ಯುಂಜಯ ಹೋಮ' }, price: 1500, schedule: { weekday: 1, hour: 8, minute: 0 },
    description: { en: 'Seek protection, good health, longevity, and inner strength.', kn: 'ರಕ್ಷಣೆ, ಆರೋಗ್ಯ, ದೀರ್ಘಾಯುಷ್ಯ ಮತ್ತು ಆತ್ಮಬಲಕ್ಕಾಗಿ ಪ್ರಾರ್ಥನೆ.' },
    benefits: { en: 'Traditionally offered in prayer for protection and well-being.', kn: 'ರಕ್ಷಣೆ ಮತ್ತು ಕ್ಷೇಮಕ್ಕಾಗಿ ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರಾರ್ಥನೆ.' },
    process: { en: ['The priest performs Sankalpa and invokes Shiva.', 'Mahamrityunjaya mantra chanting accompanies the fire offerings.', 'Participate in the live closing prayers and Aarti.'], kn: ['ಸಂಕಲ್ಪ ಮಾಡಿ ಶಿವನನ್ನು ಆವಾಹಿಸಲಾಗುತ್ತದೆ.', 'ಮಹಾಮೃತ್ಯುಂಜಯ ಮಂತ್ರಗಳೊಂದಿಗೆ ಅಗ್ನಿ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಲೈವ್ ಪ್ರಾರ್ಥನೆ ಮತ್ತು ಆರತಿಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '90 mins', kn: '90 ನಿಮಿಷಗಳು' },
    digital: { en: 'Confirmation, live participation link, updates and digital receipt on WhatsApp.', kn: 'ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.' },
  },
  {
    id: 'sudarshana', name: { en: 'Sudarshana Homa', kn: 'ಸುದರ್ಶನ ಹೋಮ' }, price: 1800, schedule: { weekday: 4, hour: 9, minute: 30 },
    description: { en: 'Ward off negativity and bring clarity, courage, and peace of mind.', kn: 'ನಕಾರಾತ್ಮಕತೆ ನಿವಾರಣೆ, ಸ್ಪಷ್ಟತೆ, ಧೈರ್ಯ ಮತ್ತು ಮನಶ್ಶಾಂತಿಗಾಗಿ ಹೋಮ.' },
    benefits: { en: 'A traditional invocation of Sudarshana for protection and peace of mind.', kn: 'ರಕ್ಷಣೆ ಮತ್ತು ಮನಶ್ಶಾಂತಿಗಾಗಿ ಸುದರ್ಶನ ಆರಾಧನೆ.' },
    process: { en: ['The priest begins with Sankalpa and Sudarshana invocation.', 'Mantras are chanted as offerings are made to the sacred fire.', 'Join the concluding Aarti live.'], kn: ['ಸಂಕಲ್ಪ ಮತ್ತು ಸುದರ್ಶನ ಆವಾಹನೆಯಿಂದ ಆರಂಭವಾಗುತ್ತದೆ.', 'ಮಂತ್ರಗಳೊಂದಿಗೆ ಪವಿತ್ರ ಅಗ್ನಿಗೆ ಆಹುತಿ ನೀಡಲಾಗುತ್ತದೆ.', 'ಕೊನೆಯ ಮಂಗಳಾರತಿಯಲ್ಲಿ ಲೈವ್ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '90–120 mins', kn: '90–120 ನಿಮಿಷಗಳು' },
    digital: { en: 'WhatsApp confirmation, live link, progress updates and digital receipt.', kn: 'WhatsApp ದೃಢೀಕರಣ, ಲೈವ್ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ.' },
  },
  {
    id: 'lakshmi-kubera', name: { en: 'Lakshmi Kubera Puja', kn: 'ಲಕ್ಷ್ಮೀ ಕುಬೇರ ಪೂಜೆ' }, price: 900, schedule: { weekday: 5, hour: 10, minute: 0 },
    description: { en: 'Attract abundance, financial stability, and blessings for your home or business.', kn: 'ಮನೆ ಅಥವಾ ವ್ಯಾಪಾರದ ಸಮೃದ್ಧಿ ಮತ್ತು ಆರ್ಥಿಕ ಸ್ಥಿರತೆಗಾಗಿ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.' },
    benefits: { en: 'Traditionally performed to seek blessings of prosperity for home and business.', kn: 'ಮನೆ ಮತ್ತು ವ್ಯಾಪಾರದ ಸಮೃದ್ಧಿಗಾಗಿ ಮಾಡುವ ಸಾಂಪ್ರದಾಯಿಕ ಪೂಜೆ.' },
    process: { en: ['Sankalpa is performed with your name and gotra.', 'Lakshmi and Kubera are worshipped with mantras and offerings.', 'Join the live Aarti and closing prayers.'], kn: ['ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದೊಂದಿಗೆ ಸಂಕಲ್ಪ ಮಾಡಲಾಗುತ್ತದೆ.', 'ಲಕ್ಷ್ಮೀ ಮತ್ತು ಕುಬೇರರಿಗೆ ಮಂತ್ರಗಳು ಹಾಗೂ ಅರ್ಪಣೆಗಳೊಂದಿಗೆ ಪೂಜೆ ನಡೆಯುತ್ತದೆ.', 'ಲೈವ್ ಆರತಿ ಮತ್ತು ಕೊನೆಯ ಪ್ರಾರ್ಥನೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ.'] },
    duration: { en: '60–75 mins', kn: '60–75 ನಿಮಿಷಗಳು' },
    digital: { en: 'Booking confirmation, video call link, updates and digital receipt on WhatsApp.', kn: 'ಬುಕ್ಕಿಂಗ್ ದೃಢೀಕರಣ, ವೀಡಿಯೊ ಕರೆ ಲಿಂಕ್, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿ WhatsApp ಮೂಲಕ.' },
  },
];
