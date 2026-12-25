export type Pooja = {
  id: string;
  name: string;
  nameKn: string;
  price: number;
  description?: string;
  descriptionKn?: string;
  details?: Record<string, string>;
};

export const POOJA_PRICE = 10;

export type Temple = {
  slug: string;
  name: string;
  description: string;
  rating: number;
  location: string;
  category: string;
  availability: string;
  featuredPuja: string;
  image: string;
  gallery?: string[];
  details?: Record<string, string>;
  distanceKm: number;
  poojas: Pooja[];
  kannada: { name: string; description: string; location: string; category: string; availability: string; featuredPuja: string };
};

function makePoojas(featuredEn: string, featuredKn: string): Pooja[] {
  return [
    { id: 'kumkum-archane', name: 'Kumkum Archane', nameKn: 'ಕುಂಕುಮ ಅರ್ಚನೆ', price: POOJA_PRICE },
    { id: 'mangal-aarti', name: 'Mangal Aarti', nameKn: 'ಮಂಗಳ ಆರತಿ', price: POOJA_PRICE },
    { id: 'featured', name: featuredEn, nameKn: featuredKn, price: POOJA_PRICE },
    { id: 'pooja-a', name: 'Pooja A', nameKn: 'ಪೂಜೆ ಎ', price: POOJA_PRICE },
    { id: 'pooja-b', name: 'Pooja B', nameKn: 'ಪೂಜೆ ಬಿ', price: POOJA_PRICE },
    { id: 'pooja-c', name: 'Pooja C', nameKn: 'ಪೂಜೆ ಸಿ', price: POOJA_PRICE },
    { id: 'pooja-d', name: 'Pooja D', nameKn: 'ಪೂಜೆ ಡಿ', price: POOJA_PRICE },
  ];
}

export const temples: Temple[] = [
  { slug: 'udupi-sri-krishna-matha', name: 'Sri Krishna Matha', description: 'A cherished Krishna shrine known for its daily worship and the traditions of Udupi.', rating: 4.9, location: 'Udupi', category: 'Krishna Sevas', availability: 'Daily sevas', featuredPuja: 'Sri Krishna Pooja', image: '/images/temples/temple-1.webp', distanceKm: 55, poojas: makePoojas('Sri Krishna Pooja', 'ಶ್ರೀ ಕೃಷ್ಣ ಪೂಜೆ'), kannada: { name: 'ಶ್ರೀ ಕೃಷ್ಣ ಮಠ', description: 'ಉಡುಪಿಯ ಸಂಪ್ರದಾಯ ಮತ್ತು ನಿತ್ಯ ಪೂಜೆಗೆ ಪ್ರಸಿದ್ಧವಾದ ಶ್ರೀಕೃಷ್ಣನ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', location: 'ಉಡುಪಿ', category: 'ಕೃಷ್ಣ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ಶ್ರೀ ಕೃಷ್ಣ ಪೂಜೆ' } },
  { slug: 'mangaluru-kadri-manjunatha', name: 'Kadri Manjunatha Temple', description: 'An ancient hilltop temple dedicated to Lord Manjunatha in the heart of Mangaluru.', rating: 4.8, location: 'Mangaluru', category: 'Shiva Sevas', availability: 'Daily sevas', featuredPuja: 'Rudrabhisheka', image: '/images/temples/temple-2.webp', distanceKm: 0, poojas: makePoojas('Rudrabhisheka', 'ರುದ್ರಾಭಿಷೇಕ'), kannada: { name: 'ಕದ್ರಿ ಮಂಜುನಾಥ ದೇವಸ್ಥಾನ', description: 'ಮಂಗಳೂರಿನ ಹೃದಯಭಾಗದಲ್ಲಿರುವ ಮಂಜುನಾಥ ಸ್ವಾಮಿಗೆ ಸಮರ್ಪಿತವಾದ ಪುರಾತನ ಬೆಟ್ಟದ ದೇವಾಲಯ.', location: 'ಮಂಗಳೂರು', category: 'ಶಿವ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ರುದ್ರಾಭಿಷೇಕ' } },
  { slug: 'dharmasthala-manjunatha', name: 'Dharmasthala Manjunatha Temple', description: 'A sacred place of devotion and service nestled in the Western Ghats.', rating: 4.9, location: 'Dharmasthala', category: 'Shiva Sevas', availability: 'Daily sevas', featuredPuja: 'Manjunatha Pooja', image: '/images/temples/temple-3.webp', distanceKm: 75, poojas: makePoojas('Manjunatha Pooja', 'ಮಂಜುನಾಥ ಪೂಜೆ'), kannada: { name: 'ಧರ್ಮಸ್ಥಳ ಮಂಜುನಾಥ ದೇವಸ್ಥಾನ', description: 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಮಡಿಲಲ್ಲಿರುವ ಭಕ್ತಿ ಮತ್ತು ಸೇವೆಯ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', location: 'ಧರ್ಮಸ್ಥಳ', category: 'ಶಿವ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ಮಂಜುನಾಥ ಪೂಜೆ' } },
  { slug: 'sringeri-sharadamba', name: 'Sri Sharadamba Temple', description: 'A revered shrine of Goddess Sharadamba on the banks of the Tunga River.', rating: 4.9, location: 'Sringeri', category: 'Devi Sevas', availability: 'Daily sevas', featuredPuja: 'Sharada Archana', image: '/images/temples/temple-4.webp', distanceKm: 105, poojas: makePoojas('Sharada Archana', 'ಶಾರದಾ ಅರ್ಚನೆ'), kannada: { name: 'ಶ್ರೀ ಶಾರದಾಂಬ ದೇವಸ್ಥಾನ', description: 'ತುಂಗಾ ನದಿಯ ದಡದಲ್ಲಿರುವ ಶಾರದಾಂಬೆ ದೇವಿಯ ಪ್ರಸಿದ್ಧ ಪವಿತ್ರ ಕ್ಷೇತ್ರ.', location: 'ಶೃಂಗೇರಿ', category: 'ದೇವಿ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ಶಾರದಾ ಅರ್ಚನೆ' } },
  { slug: 'kukke-subramanya', name: 'Kukke Subramanya Temple', description: 'A celebrated temple surrounded by the green hills of the Western Ghats.', rating: 4.8, location: 'Kukke Subramanya', category: 'Subramanya Sevas', availability: 'Daily sevas', featuredPuja: 'Sarpa Samskara', image: '/images/temples/temple-5.webp', distanceKm: 105, poojas: makePoojas('Sarpa Samskara', 'ಸರ್ಪ ಸಂಸ್ಕಾರ'), kannada: { name: 'ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ ದೇವಸ್ಥಾನ', description: 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳ ಹಸಿರು ಬೆಟ್ಟಗಳಿಂದ ಸುತ್ತುವರಿದ ಪ್ರಸಿದ್ಧ ಸುಬ್ರಹ್ಮಣ್ಯ ಕ್ಷೇತ್ರ.', location: 'ಕುಕ್ಕೆ ಸುಬ್ರಹ್ಮಣ್ಯ', category: 'ಸುಬ್ರಹ್ಮಣ್ಯ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ಸರ್ಪ ಸಂಸ್ಕಾರ' } },
  { slug: 'kollur-mookambika', name: 'Kollur Mookambika Temple', description: 'A renowned Devi shrine set amid the peaceful landscape of the Kodachadri hills.', rating: 4.9, location: 'Kollur', category: 'Devi Sevas', availability: 'Daily sevas', featuredPuja: 'Chandika Homa', image: '/images/temples/temple-6.webp', distanceKm: 130, poojas: makePoojas('Chandika Homa', 'ಚಂಡಿಕಾ ಹೋಮ'), kannada: { name: 'ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ ದೇವಸ್ಥಾನ', description: 'ಕೊಡಚಾದ್ರಿ ಬೆಟ್ಟಗಳ ಶಾಂತ ಪರಿಸರದಲ್ಲಿರುವ ಪ್ರಸಿದ್ಧ ದೇವಿ ಕ್ಷೇತ್ರ.', location: 'ಕೊಲ್ಲೂರು', category: 'ದೇವಿ ಸೇವೆಗಳು', availability: 'ನಿತ್ಯ ಸೇವೆಗಳು', featuredPuja: 'ಚಂಡಿಕಾ ಹೋಮ' } },
];

export function getTempleName(temple: Temple, language: 'en' | 'kn') {
  return language === 'kn' ? temple.kannada.name : temple.name;
}

export function getPoojaName(pooja: Pooja, language: 'en' | 'kn') {
  return language === 'kn' ? pooja.nameKn : pooja.name;
}

export function getPoojaPrice(pooja: Pooja) {
  return typeof pooja.price === 'number' && Number.isFinite(pooja.price) ? pooja.price : POOJA_PRICE;
}
