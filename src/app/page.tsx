'use client';

import { SiteBrandLogo, SiteSocialLinks } from './site-brand';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Bell, CalendarDays, Check, Clock, Flame, Flower2, Home, Info, Landmark, Menu, MessageCircle, Mic, Phone, Search, ShoppingCart, Sparkles, Star, Users, Video, X } from 'lucide-react';
import { useCart } from './cart-provider';
import { LanguageSwitch, useLanguage, type Language } from './language-provider';
import OnlinePoojasSection from './online-poojas-section';
import HomeHero from './home-hero';
import MobileHomeBanner from './mobile-home-banner';
import { CustomHomeSections, SectionOrder } from './section-order';
import { useSiteData } from '../lib/site-data';
import { localized, withKundaliButton } from '../lib/site-defaults';

const copy = {
  en: { home: 'Home', temple: 'Temple Sevas', pandits: 'Pandits', about: 'About', login: 'Login', signup: 'Sign Up', mobileTitle: 'Ganesh Chaturthi Special Puja', mobileTag: 'GANESH CHATURTHI SPECIAL', search: 'Search', cart: 'Shopping cart', menu: 'Open menu', homeLabel: 'SankalpSeva home', hero: 'Diya and marigold flowers for a sacred puja', heroTitle: 'Book Pujas Online', heroSubtitle: 'Experience divine blessings at home', explore: 'Explore Pujas', sevaTitle: 'Temple Sevas', sevaDescription: 'Discover sacred temples and book traditional rituals.', sevaAction: 'Explore temples', closeMenu: 'Close menu', navigation: 'Mobile navigation', searchPlaceholder: 'Search pujas, sevas, temples...', voiceSearch: 'Voice search', notifications: 'Notifications', noUpdates: 'Upcoming auspicious days are listed below.', trust1: 'Verified Priests', trust2: '100% Authentic Rituals', trust3: 'Live Streaming Available', categories: [{ id: 'all', label: 'All Pujas' }, { id: 'temple', label: 'Temple Sevas' }, { id: 'homa', label: 'Homas & Havans' }, { id: 'special', label: 'Special Rituals' }], popularTitle: 'Most Booked Pujas', popularAction: 'View all', book: 'Book', noCategoryMatch: 'No featured pujas in this category right now.', browseAllSevas: 'Browse all sevas', aboutTitle: 'About SankalpSeva', aboutBody: 'SankalpSeva is an independent seva facilitation platform helping devotees arrange authentic temple sevas, live online pujas, and trusted pandit bookings with care and transparency—from anywhere in the world.', aboutPoints: ['Verified local priests & temple coordinators', 'Digital sankalpa confirmation & official receipts', 'Support in both English & Kannada'], popularPujas: [{ name: 'Satyanarayana Puja', duration: '2 hrs', price: '₹2,100', rating: '4.9', image: '/images/temples/temple-1.webp' }, { name: 'Griha Pravesh Puja', duration: '3 hrs', price: '₹5,100', rating: '4.8', image: '/images/temples/temple-2.webp' }, { name: 'Navagraha Shanti', duration: '2.5 hrs', price: '₹3,500', rating: '4.9', image: '/images/temples/temple-3.webp' }, { name: 'Rudrabhishekam', duration: '2 hrs', price: '₹2,900', rating: '4.8', image: '/images/temples/temple-4.webp' }], stepsTitle: 'Book in 3 Easy Steps', steps: [{ title: 'Choose Puja', detail: 'Choose from sacred sevas' }, { title: 'Date & Pandit', detail: 'Pick date and verified pandit' }, { title: 'Live & Prasadam', detail: 'Live darshan & home prasadam' }], auspiciousTitle: 'Upcoming Auspicious Days', auspiciousAction: 'Book Now', festivals: [{ day: '14', month: 'Jan', name: 'Makar Sankranti', note: 'Sankranti Special Puja' }, { day: '06', month: 'Mar', name: 'Maha Shivratri', note: 'Rudrabhishekam & Night Puja' }, { day: '04', month: 'Sep', name: 'Ganesh Chaturthi', note: 'Ganesh Puja & Homa' }], helpTitle: 'Need help choosing a Puja?', helpText: 'Talk to our puja experts for free guidance.', helpWhatsApp: 'WhatsApp', helpCall: 'Call Us', helpWhatsAppMessage: 'Namaste! I need help choosing a puja on SankalpSeva.', contact: 'Contact', footerTagline: 'Book Pujas Online', footerRights: '© 2026 SankalpSeva. All rights reserved.' },
  kn: { home: 'ಮುಖಪುಟ', temple: 'ದೇವಾಲಯ ಸೇವೆಗಳು', pandits: 'ಪಂಡಿತರು', about: 'ನಮ್ಮ ಬಗ್ಗೆ', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ', mobileTitle: 'ಗಣೇಶ ಚತುರ್ಥಿ ವಿಶೇಷ ಪೂಜೆ', mobileTag: 'ಗಣೇಶ ಚತುರ್ಥಿ ವಿಶೇಷ', search: 'ಹುಡುಕಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್', menu: 'ಮೆನು ತೆರೆಯಿರಿ', homeLabel: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ', hero: 'ಪವಿತ್ರ ಪೂಜೆಗಾಗಿ ದೀಪ ಮತ್ತು ಚೆಂಡು ಹೂವುಗಳು', heroTitle: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', heroSubtitle: 'ಮನೆಯಲ್ಲೇ ದೈವಿಕ ಆಶೀರ್ವಾದಗಳನ್ನು ಅನುಭವಿಸಿ', explore: 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ', sevaTitle: 'ದೇವಾಲಯ ಸೇವೆಗಳು', sevaDescription: 'ಪವಿತ್ರ ದೇವಾಲಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಆಚರಣೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ.', sevaAction: 'ದೇವಾಲಯಗಳನ್ನು ನೋಡಿ', closeMenu: 'ಮೆನು ಮುಚ್ಚಿ', navigation: 'ಮೊಬೈಲ್ ನ್ಯಾವಿಗೇಶನ್', searchPlaceholder: 'ಪೂಜೆಗಳು, ಸೇವೆಗಳು, ದೇವಾಲಯಗಳನ್ನು ಹುಡುಕಿ...', voiceSearch: 'ಧ್ವನಿ ಹುಡುಕಾಟ', notifications: 'ಅಧಿಸೂಚನೆಗಳು', noUpdates: 'ಮುಂಬರುವ ಶುಭ ದಿನಗಳನ್ನು ಕೆಳಗೆ ನೀಡಲಾಗಿದೆ.', trust1: 'ಪರಿಶೀಲಿತ ಅರ್ಚಕರು', trust2: '100% ಅಧಿಕೃತ ಆಚರಣೆಗಳು', trust3: 'ಲೈವ್ ಸ್ಟ್ರೀಮಿಂಗ್ ಲಭ್ಯವಿದೆ', categories: [{ id: 'all', label: 'ಎಲ್ಲಾ ಪೂಜೆಗಳು' }, { id: 'temple', label: 'ದೇವಾಲಯ ಸೇವೆಗಳು' }, { id: 'homa', label: 'ಹೋಮ ಮತ್ತು ಹವನಗಳು' }, { id: 'special', label: 'ವಿಶೇಷ ಆಚರಣೆಗಳು' }], popularTitle: 'ಹೆಚ್ಚು ಬುಕ್ ಆಗುವ ಪೂಜೆಗಳು', popularAction: 'ಎಲ್ಲಾ ನೋಡಿ', book: 'ಬುಕ್', noCategoryMatch: 'ಈ ವಿಭಾಗದಲ್ಲಿ ಪ್ರಸ್ತುತ ವಿಶೇಷ ಪೂಜೆಗಳಿಲ್ಲ.', browseAllSevas: 'ಎಲ್ಲಾ ಸೇವೆಗಳನ್ನು ನೋಡಿ', aboutTitle: 'ಸಂಕಲ್ಪಸೇವಾ ಬಗ್ಗೆ', aboutBody: 'ಸಂಕಲ್ಪಸೇವಾ ಒಂದು ಸ್ವತಂತ್ರ ಸೇವಾ ಸಹಾಯಕ ವೇದಿಕೆಯಾಗಿದೆ. ಜಗತ್ತಿನ ಎಲ್ಲಿಂದಲಾದರೂ ಅಧಿಕೃತ ದೇವಾಲಯ ಸೇವೆಗಳು, ಲೈವ್ ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ ಪಂಡಿತರನ್ನು ಕಾಳಜಿ ಹಾಗೂ ಪಾರದರ್ಶಕತೆಯಿಂದ ಬುಕ್ ಮಾಡಲು ನಾವು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.', aboutPoints: ['ಪರಿಶೀಲಿತ ಸ್ಥಳೀಯ ಅರ್ಚಕರು ಮತ್ತು ಸಂಯೋಜಕರು', 'ಡಿಜಿಟಲ್ ಸಂಕಲ್ಪ ದೃಢೀಕರಣ ಮತ್ತು ಅಧಿಕೃತ ರಸೀದಿ', 'ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ ಭಾಷೆಗಳಲ್ಲಿ ಸಹಾಯ'], popularPujas: [{ name: 'ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ', duration: '2 ಗಂಟೆ', price: '₹2,100', rating: '4.9', image: '/images/temples/temple-1.webp' }, { name: 'ಗೃಹಪ್ರವೇಶ ಪೂಜೆ', duration: '3 ಗಂಟೆ', price: '₹5,100', rating: '4.8', image: '/images/temples/temple-2.webp' }, { name: 'ನವಗ್ರಹ ಶಾಂತಿ', duration: '2.5 ಗಂಟೆ', price: '₹3,500', rating: '4.9', image: '/images/temples/temple-3.webp' }, { name: 'ರುದ್ರಾಭಿಷೇಕ', duration: '2 ಗಂಟೆ', price: '₹2,900', rating: '4.8', image: '/images/temples/temple-4.webp' }], stepsTitle: '3 ಸುಲಭ ಹಂತಗಳಲ್ಲಿ ಬುಕಿಂಗ್', steps: [{ title: 'ಪೂಜೆ ಆಯ್ಕೆ', detail: 'ಪವಿತ್ರ ಸೇವೆಗಳಿಂದ ಆಯ್ಕೆ ಮಾಡಿ' }, { title: 'ದಿನಾಂಕ ಮತ್ತು ಪಂಡಿತ', detail: 'ದಿನಾಂಕ ಮತ್ತು ಪರಿಶೀಲಿತ ಪಂಡಿತರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ' }, { title: 'ಲೈವ್ ಮತ್ತು ಪ್ರಸಾದ', detail: 'ಲೈವ್ ದರ್ಶನ ಮತ್ತು ಮನೆಗೆ ಪ್ರಸಾದ' }], auspiciousTitle: 'ಮುಂಬರುವ ಶುಭ ದಿನಗಳು', auspiciousAction: 'ಈಗ ಬುಕ್ ಮಾಡಿ', festivals: [{ day: '14', month: 'ಜನವರಿ', name: 'ಮಕರ ಸಂಕ್ರಾಂತಿ', note: 'ಸಂಕ್ರಾಂತಿ ವಿಶೇಷ ಪೂಜೆ' }, { day: '06', month: 'ಮಾರ್ಚ್', name: 'ಮಹಾ ಶಿವರಾತ್ರಿ', note: 'ರುದ್ರಾಭಿಷೇಕ ಮತ್ತು ರಾತ್ರಿ ಪೂಜೆ' }, { day: '04', month: 'ಸೆಪ್ಟೆಂ', name: 'ಗಣೇಶ ಚತುರ್ಥಿ', note: 'ಗಣೇಶ ಪೂಜೆ ಮತ್ತು ಹೋಮ' }], helpTitle: 'ಪೂಜೆ ಆಯ್ಕೆಗೆ ಸಹಾಯ ಬೇಕೇ?', helpText: 'ಉಚಿತ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನಮ್ಮ ಪೂಜಾ ತಜ್ಞರೊಂದಿಗೆ ಮಾತನಾಡಿ.', helpWhatsApp: 'ವಾಟ್ಸಾಪ್', helpCall: 'ಕರೆ ಮಾಡಿ', helpWhatsAppMessage: 'ನಮಸ್ಕಾರ! ಸಂಕಲ್ಪಸೇವಾದಲ್ಲಿ ಪೂಜೆ ಆಯ್ಕೆಗೆ ನನಗೆ ಸಹಾಯ ಬೇಕು.', contact: 'ಸಂಪರ್ಕ', footerTagline: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', footerRights: '© 2026 ಸಂಕಲ್ಪಸೇವಾ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.' },
};

const categoryIcons = { all: Sparkles, temple: Landmark, homa: Flame, special: Flower2 } as const;
const stepIcons = [Flame, CalendarDays, Video] as const;
const HELP_WHATSAPP_NUMBER = '918970904325';
const HELP_PHONE_NUMBER = '+918970904325';
const HELP_PHONE_DISPLAY = '+91 89709 04325';

function CornerFlourish({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 56 56" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
    <path d="M2 54V18C2 9.2 9.2 2 18 2h36" />
    <path d="M8 40c0-12 5-21 18-24" />
    <path d="M12 27c4-7 10-11 18-12" />
    <path d="M2 32c9 0 15-5 17-17" />
    <circle cx="18" cy="18" r="2.2" />
  </svg>;
}

function TempleIllustration({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 72 72" aria-hidden="true" className={className} fill="none">
    <path d="M36 4v6M31.5 7.5h9" stroke="#c9741a" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="36" cy="10.5" r="2.3" fill="#f6b04e" stroke="#c9741a" strokeWidth="1.2" />
    <path d="M30 15h12l2.5 7.5h-17z" fill="#fbd38d" stroke="#c9741a" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M26 22.5h20l3.5 8.5h-27z" fill="#f8c06a" stroke="#c9741a" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M21 31h30l4.5 9.5h-39z" fill="#f4a640" stroke="#c9741a" strokeWidth="1.3" strokeLinejoin="round" />
    <path d="M15 40.5h42l4 7.5H11z" fill="#ec8f22" stroke="#c9741a" strokeWidth="1.3" strokeLinejoin="round" />
    <rect x="7" y="48" width="58" height="8" rx="2" fill="#e6841a" stroke="#c9741a" strokeWidth="1.3" />
    <path d="M31.5 48v-8a4.5 4.5 0 019 0v8z" fill="#8a4a12" />
    <path d="M31.5 48v-8a4.5 4.5 0 019 0v8" stroke="#6d3810" strokeWidth="1.2" />
    <rect x="21" y="43" width="4" height="4" rx="0.8" fill="#8a4a12" />
    <rect x="47" y="43" width="4" height="4" rx="0.8" fill="#8a4a12" />
    <path d="M13 59h46M10 63h52" stroke="#c9741a" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}

export default function HomePage() {
  const router = useRouter();
  const { language } = useLanguage();
  const { count: cartCount, openCart } = useCart();
  const t = copy[language];
  const [menuOpen, setMenuOpen] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const { buttons, sections, settings, source, loading, onlinePujas, homeContent } = useSiteData();
  const homeSteps = homeContent.steps.map((step) => ({ title: localized(step.titleEn, step.titleKn, language), detail: localized(step.detailEn, step.detailKn, language) }));
  const homeFestivals = homeContent.festivals.map((festival) => ({ day: festival.day, month: localized(festival.monthEn, festival.monthKn, language), name: localized(festival.nameEn, festival.nameKn, language), note: localized(festival.noteEn, festival.noteKn, language) }));
  const homeNav = withKundaliButton(buttons, 'home_header').filter((button) => button.isActive && button.location === 'home_header').sort((a, b) => a.sortOrder - b.sortOrder);
  const mobileNav = withKundaliButton(buttons, 'home_mobile_menu').filter((button) => button.isActive && button.location === 'home_mobile_menu').sort((a, b) => a.sortOrder - b.sortOrder);
  const footerButtons = withKundaliButton(buttons, 'footer').filter((button) => button.isActive && button.location === 'footer').sort((a, b) => a.sortOrder - b.sortOrder);
  const navIcon = (name: string) => ({ home: Home, landmark: Landmark, flame: Flame, users: Users, info: Info, phone: Phone, sparkles: Sparkles } as Record<string, typeof Home>)[name] || Info;
  const homeFooterHref = (href: string) => (href.startsWith('/#') ? href.slice(1) : href);
  const cartEnabled = settings.enableCart !== false;
  const languageEnabled = settings.enableLanguageSwitcher !== false;
  const ctaLabel = localized(settings.headerCtaLabelEn, settings.headerCtaLabelKn, language).trim();
  const ctaHref = settings.headerCtaLink.trim();
  const showCta = Boolean(ctaLabel && ctaHref);
  const footerTagline = localized(settings.taglineEn, settings.taglineKn, language);
  const footerNote = localized(settings.footerNoteEn, settings.footerNoteKn, language);
  const siteName = localized(settings.siteNameEn, settings.siteNameKn, language);
  const allPopularPujas = source === 'supabase'
    ? onlinePujas.filter((puja) => puja.featured && puja.category !== 'other_service').slice(0, 4).map((puja) => ({
      name: puja.name[language], searchText: `${puja.name.en} ${puja.name.kn} ${puja.description.en}`.toLowerCase(),
      duration: puja.duration[language], price: `₹${puja.price.toLocaleString('en-IN')}`,
      rating: '', image: puja.details?.image_url || '/images/hero-banner.png', href: '/online-pujas',
    }))
    : t.popularPujas.map((puja) => ({ ...puja, searchText: puja.name.toLowerCase(), href: '/temple-sevas' }));
  const popularPujas = allPopularPujas;
  const mobileFilteredPujas = activeCategory === 'all'
    ? allPopularPujas
    : allPopularPujas.filter((puja) => {
      const s = puja.searchText;
      if (activeCategory === 'homa') return s.includes('homa') || s.includes('havan') || s.includes('shanti') || s.includes('ಹೋಮ');
      if (activeCategory === 'temple') return puja.href === '/temple-sevas' || s.includes('puja') || s.includes('pooja') || s.includes('rudra');
      if (activeCategory === 'special') return s.includes('special') || s.includes('shanti') || s.includes('navagraha') || s.includes('griha') || s.includes('mrityunjaya') || s.includes('sudarshana') || s.includes('ವಿಶೇಷ');
      return true;
    });
  const sectionData = (key: string) => sections.find((section) => section.page === 'home' && section.sectionKey === key);
  const canShowSection = (key: string) => { const section = sectionData(key); return section ? section.isVisible : source !== 'supabase'; };
  const sectionHeading = (key: string, fallback: string) => { const section = sectionData(key); return section ? localized(section.headingEn, section.headingKn, language) || fallback : fallback; };
  const sectionSub = (key: string, fallback: string) => { const section = sectionData(key); return section ? localized(section.subheadingEn, section.subheadingKn, language) || fallback : fallback; };
  const helpWhatsAppNumber = (settings.whatsappNumber || HELP_WHATSAPP_NUMBER).replace(/\D/g, '') || HELP_WHATSAPP_NUMBER;
  const helpPhoneNumber = settings.phoneNumber || HELP_PHONE_NUMBER;
  const helpPhoneDisplay = settings.phoneDisplay || HELP_PHONE_DISPLAY;
  const helpGreeting = localized(settings.whatsappMessageEn || t.helpWhatsAppMessage, settings.whatsappMessageKn || t.helpWhatsAppMessage, language);
  const helpWhatsAppUrl = `https://wa.me/${helpWhatsAppNumber}?text=${encodeURIComponent(helpGreeting)}`;

  useEffect(() => {
    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setVoiceSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    if (desktopSearchOpen) desktopSearchInputRef.current?.focus();
  }, [desktopSearchOpen]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchQuery.trim();
    setDesktopSearchOpen(false);
    router.push(q ? `/temple-sevas?q=${encodeURIComponent(q)}` : '/temple-sevas');
  };

  const startVoiceSearch = () => {
    type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; start: () => void };
    const win = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) return;
    try {
      const recognition = new Recognition();
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setSearchQuery(transcript);
          router.push(`/temple-sevas?q=${encodeURIComponent(transcript)}`);
        }
      };
      recognition.start();
    } catch {
      /* ignore browser speech errors */
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return <main data-testid="home-page" data-loading={loading ? 'true' : 'false'} className="min-h-screen">
    <section className="mx-auto hidden max-w-[1440px] px-5 pt-6 md:block lg:px-8 xl:px-10 xl:pt-8">
      <header className="flex min-h-[82px] items-center gap-2 rounded-2xl border border-white/80 bg-white/75 px-3 shadow-warm backdrop-blur lg:gap-3 lg:px-4 xl:min-h-24 xl:gap-4 xl:px-6">
        <a href="#home" aria-label={t.homeLabel} className="flex shrink-0 items-center"><SiteBrandLogo width={104} height={104} priority className="h-14 w-14 object-contain lg:h-16 lg:w-16 xl:h-[74px] xl:w-[74px]" /></a>
        <nav aria-label="Main navigation" className={`flex min-w-0 items-center gap-0.5 rounded-2xl border border-[#f1e8d8] bg-[#fffaf1] p-1 font-semibold shadow-inner shadow-[#8b5b1b]/[.04] xl:gap-1 xl:p-1.5 ${language === 'kn' ? 'text-[11px] xl:text-xs' : 'text-xs xl:text-sm'}`}>
          {homeNav.map((button) => {
            const Icon = navIcon(button.icon);
            const label = localized(button.labelEn, button.labelKn, language);
            const className = `flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl py-2 transition lg:py-2.5 ${language === 'kn' ? 'px-2 xl:px-2.5' : 'px-2.5 xl:gap-1.5 xl:px-3.5'} ${button.style === 'primary' ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200/70' : 'text-[#65584b] hover:bg-white hover:text-saffron hover:shadow-sm'}`;
            const content = <><Icon size={15} strokeWidth={button.style === 'primary' ? 2.3 : 2} aria-hidden="true" className="shrink-0" /><span className={language === 'kn' ? 'hidden xl:inline' : 'hidden lg:inline'}>{label}</span></>;
            if (button.isExternal || button.href.startsWith('#') || button.href === '/') return <a key={button.id} aria-label={label} className={className} href={button.href} target={button.isExternal ? '_blank' : undefined} rel={button.isExternal ? 'noopener noreferrer' : undefined}>{content}</a>;
            return <Link key={button.id} aria-label={label} className={className} href={button.href}>{content}</Link>;
          })}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:gap-2">
          {languageEnabled && <LanguageSwitch compact/>}
          <button type="button" onClick={() => setDesktopSearchOpen((open) => !open)} aria-label={t.search} aria-expanded={desktopSearchOpen} className="rounded-xl border border-transparent p-2 text-muted transition hover:border-[#f1e8d8] hover:bg-[#fffaf1] hover:text-saffron xl:p-2.5"><Search size={19}/></button>
          {cartEnabled && <button type="button" onClick={openCart} aria-label={t.cart} className="relative rounded-xl border border-transparent p-2 text-muted transition hover:border-[#f1e8d8] hover:bg-[#fffaf1] hover:text-saffron xl:p-2.5"><ShoppingCart size={19}/>{cartCount > 0 && <span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-saffron px-1 text-[9px] font-bold text-white ring-2 ring-white">{cartCount}</span>}</button>}
          {showCta && (ctaHref.startsWith('http')
            ? <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105">{ctaLabel}</a>
            : <Link href={ctaHref} className="shrink-0 whitespace-nowrap rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105">{ctaLabel}</Link>)}
        </div>
      </header>
      {desktopSearchOpen && (
        <form role="search" onSubmit={handleSearchSubmit} className="mt-3 flex items-center gap-2 rounded-2xl border border-[#ead8b8] bg-white p-2 shadow-warm">
          <Search size={18} aria-hidden="true" className="ml-2 shrink-0 text-[#8a7864]" />
          <input ref={desktopSearchInputRef} type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder} className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm text-ink outline-none placeholder:text-[#9a8c7c]" />
          <button type="submit" className="rounded-xl bg-saffron px-4 py-2 text-sm font-bold text-white transition hover:bg-[#e06c00]">{t.search}</button>
          <button type="button" onClick={() => setDesktopSearchOpen(false)} aria-label={t.closeMenu} className="grid h-9 w-9 place-items-center rounded-xl text-[#8a7864] hover:bg-[#fff4e2]"><X size={17} /></button>
        </form>
      )}
      <HomeHero id="home">
      <div className="diya-scene relative mt-5 aspect-[3/1] overflow-hidden rounded-2xl border border-white shadow-warm">
        <div className="absolute inset-y-0 right-[5%] flex w-[43%] flex-col items-center justify-center px-2 text-center sm:right-[7%] sm:w-[39%]">
          <h1 className="text-[clamp(1.25rem,3.2vw,3.5rem)] font-bold leading-tight tracking-tight text-[#1f1a17]">{t.heroTitle}</h1>
          <p className="mt-2 max-w-md text-[clamp(.7rem,1.35vw,1.35rem)] leading-relaxed text-[#5c534e] sm:mt-3">{t.heroSubtitle}</p>
          <Link href="/temple-sevas" className="mt-3 rounded-lg bg-saffron px-4 py-2 text-[clamp(.65rem,1vw,.95rem)] font-semibold text-white shadow-lg shadow-orange-200/70 transition hover:bg-[#E06C00] sm:mt-5 sm:px-7 sm:py-3">{t.explore}</Link>
        </div>
      </div>

      </HomeHero>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-[#5a4632]">
        <span className="inline-flex items-center gap-2"><Check size={15} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust1}</span>
        <span aria-hidden="true" className="hidden h-4 w-px bg-[#e4d2b4] sm:block" />
        <span className="inline-flex items-center gap-2"><Check size={15} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust2}</span>
        <span aria-hidden="true" className="hidden h-4 w-px bg-[#e4d2b4] sm:block" />
        <span className="inline-flex items-center gap-2"><Check size={15} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust3}</span>
      </div>

      <div className="flex flex-col">
      <SectionOrder section="temple_sevas">
      {canShowSection('temple_sevas') && <Link href="/temple-sevas" className="relative mt-6 flex items-center gap-5 overflow-hidden rounded-3xl border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] px-6 py-6 shadow-[0_8px_22px_rgba(120,75,15,.10)] transition hover:border-[#e3b25a] xl:gap-8 xl:px-10">
        <CornerFlourish className="pointer-events-none absolute left-3 top-3 w-10 text-[#d9a441]/45" />
        <CornerFlourish className="pointer-events-none absolute bottom-3 right-3 w-10 rotate-180 text-[#d9a441]/45" />
        <TempleIllustration className="relative h-[74px] w-[74px] shrink-0 xl:h-[92px] xl:w-[92px]" />
        <div className="relative min-w-0 flex-1">
          <h2 className="font-serif text-xl font-bold leading-tight text-[#3f2f20] xl:text-2xl">{sectionHeading('temple_sevas', t.sevaTitle)}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[#5d4d3d] xl:text-base">{sectionSub('temple_sevas', t.sevaDescription)}</p>
        </div>
        <span className="relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-bold leading-tight text-white shadow-md shadow-orange-300/60 ring-2 ring-white/70">
          {t.sevaAction}
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20"><ArrowRight size={17} /></span>
        </span>
      </Link>}
      </SectionOrder>
      <SectionOrder section="online_poojas">
      {canShowSection('online_poojas') && <OnlinePoojasSection />}
      </SectionOrder>
      <SectionOrder section="popular_pujas">
      {canShowSection('popular_pujas') && <section className="mt-10" aria-labelledby="desktop-popular-pujas-heading">
        <div className="flex items-end justify-between gap-4 px-1">
          <div className="flex min-w-0 items-center gap-2">
            <Sparkles size={19} aria-hidden="true" className="shrink-0 text-[#d08a24]" />
            <h2 id="desktop-popular-pujas-heading" className="font-serif text-xl font-bold leading-tight text-[#3f2f20] xl:text-2xl">{sectionHeading('popular_pujas', t.popularTitle)}</h2>
          </div>
          <Link href="/temple-sevas" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap pb-1 text-sm font-semibold text-[#c47a1c] transition hover:text-saffron">{t.popularAction}<ArrowRight size={15} /></Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4 xl:gap-6">
          {popularPujas.map((puja) => (
            <article key={puja.name} className="group overflow-hidden rounded-2xl border border-[#f0e1c8] bg-white shadow-[0_6px_18px_rgba(120,75,15,.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(120,75,15,.13)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#fdf1dc]">
                <Image src={puja.image} unoptimized={/^https?:\/\//i.test(puja.image)} alt={puja.name} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                {puja.rating && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#8a5a1f] shadow-sm"><Star size={11} className="fill-[#e0a120] text-[#e0a120]" />{puja.rating}</span>}
              </div>
              <div className="p-4 xl:p-5">
                <h3 className="line-clamp-2 min-h-[2.7em] text-base font-bold leading-tight text-[#3a2c1e] xl:text-[17px]">{puja.name}</h3>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#8a7a68] xl:text-[13px]"><Clock size={13} aria-hidden="true" />{puja.duration}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="whitespace-nowrap text-lg font-extrabold text-[#8c4f17] xl:text-xl">{puja.price}</span>
                  <Link href={puja.href} aria-label={`${t.book} ${puja.name}`} className="whitespace-nowrap rounded-lg bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2 text-xs font-bold leading-tight text-white shadow-sm shadow-orange-200 transition hover:brightness-105">{t.book}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="steps">
      {canShowSection('steps') && <section className="mt-10" aria-labelledby="desktop-easy-steps-heading">
        <div className="flex items-center gap-2 px-1">
          <Sparkles size={19} aria-hidden="true" className="shrink-0 text-[#d08a24]" />
          <h2 id="desktop-easy-steps-heading" className="min-w-0 font-serif text-xl font-bold leading-tight text-[#3f2f20] xl:text-2xl">{sectionHeading('steps', t.stepsTitle)}</h2>
        </div>
        <div className="relative mt-5 overflow-hidden rounded-3xl border border-[#f0e1c8] bg-gradient-to-b from-[#fffdf8] to-[#fdf5e6] px-6 py-8 shadow-[0_8px_22px_rgba(120,75,15,.08)] xl:px-10 xl:py-10">
          <CornerFlourish className="pointer-events-none absolute left-3 top-3 w-10 text-[#d9a441]/35" />
          <CornerFlourish className="pointer-events-none absolute bottom-3 right-3 w-10 rotate-180 text-[#d9a441]/35" />
          <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-[60px] border-t-2 border-dashed border-[#e3c48f] xl:top-[72px]" />
          <div className="relative grid grid-cols-3 gap-4 xl:gap-10">
            {homeSteps.map((step, index) => {
              const Icon = stepIcons[index % stepIcons.length];
              return <div key={step.title} className="flex flex-col items-center text-center">
                <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c] shadow-[0_4px_10px_rgba(200,130,40,.16)] xl:h-16 xl:w-16">
                  <Icon size={24} aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-saffron text-[10px] font-bold leading-none text-white ring-2 ring-[#fffaf2]">{index + 1}</span>
                </span>
                <h3 className="mt-4 text-base font-bold leading-tight text-[#3f2f20] xl:text-lg">{step.title}</h3>
                <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-[#7a6a57] xl:text-sm">{step.detail}</p>
              </div>;
            })}
          </div>
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="auspicious_days">
      {canShowSection('auspicious_days') && <section className="mt-10" aria-labelledby="desktop-auspicious-days-heading">
        <div className="flex items-center gap-2 px-1">
          <CalendarDays size={19} aria-hidden="true" className="shrink-0 text-[#d08a24]" />
          <h2 id="desktop-auspicious-days-heading" className="min-w-0 font-serif text-xl font-bold leading-tight text-[#3f2f20] xl:text-2xl">{sectionHeading('auspicious_days', t.auspiciousTitle)}</h2>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-4 xl:gap-6">
          {homeFestivals.map((festival) => (
            <div key={festival.name} className="flex flex-col rounded-2xl border border-[#f0e1c8] bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)] xl:p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#f2d7a8] bg-gradient-to-b from-[#fff6e6] to-[#ffe9c2] text-center leading-none xl:h-14 xl:w-14">
                  <span>
                    <span className="block text-base font-extrabold text-[#b9651a] xl:text-lg">{festival.day}</span>
                    <span className="mx-auto mt-0.5 block max-w-[46px] truncate text-[9px] font-bold uppercase tracking-wide text-[#a97a3d] xl:text-[10px]">{festival.month}</span>
                  </span>
                </div>
                <Link href="/temple-sevas" aria-label={`${t.auspiciousAction} ${festival.name}`} className="shrink-0 whitespace-nowrap rounded-lg border border-[#f0c98a] bg-[#fff6e6] px-3 py-2 text-[11px] font-bold leading-tight text-[#c06a12] transition hover:border-[#e2a24a] hover:bg-[#ffefcf] xl:px-4 xl:text-xs">{t.auspiciousAction}</Link>
              </div>
              <h3 className="mt-3.5 text-base font-bold leading-tight text-[#3f2f20] xl:text-lg">{festival.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#8a7a68] xl:text-sm">{festival.note}</p>
            </div>
          ))}
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="help_banner">
      {canShowSection('help_banner') && <section className="relative mt-10 overflow-hidden rounded-3xl border border-[#f2cf96] bg-gradient-to-r from-[#fff3dc] via-[#ffefd2] to-[#ffe6bb] px-6 py-6 shadow-[0_8px_22px_rgba(200,120,20,.12)] xl:px-10 xl:py-8" aria-labelledby="desktop-help-banner-heading">
        <CornerFlourish className="pointer-events-none absolute right-4 top-4 w-10 text-[#d9a441]/35" />
        <div className="relative flex flex-col items-center gap-5 text-center lg:flex-row lg:justify-between lg:gap-8 lg:text-left">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4 lg:min-w-0">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/80 text-[#d07a14] shadow-sm xl:h-16 xl:w-16"><MessageCircle size={26} aria-hidden="true" /></span>
            <div className="min-w-0">
              <h2 id="desktop-help-banner-heading" className="font-serif text-xl font-bold leading-tight text-[#4a3217] xl:text-2xl">{sectionHeading('help_banner', t.helpTitle)}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#7a5b33] xl:text-base">{sectionSub('help_banner', t.helpText)}</p>
            </div>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <a href={helpWhatsAppUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t.helpWhatsApp}: ${helpPhoneDisplay}`} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold leading-tight text-white shadow-md shadow-green-200 transition hover:brightness-105 active:scale-[.98]"><MessageCircle size={17} aria-hidden="true" className="shrink-0" />{t.helpWhatsApp}</a>
            <a href={`tel:${helpPhoneNumber}`} aria-label={`${t.helpCall}: ${helpPhoneDisplay}`} className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#e9c286] bg-white px-6 py-3 text-sm font-bold leading-tight text-[#7a4a12] shadow-sm transition hover:border-[#e0a94a] hover:bg-[#fffaf0] active:scale-[.98]"><Phone size={17} aria-hidden="true" className="shrink-0" />{t.helpCall}</a>
          </div>
        </div>
      </section>}
      </SectionOrder>
      <CustomHomeSections />
      </div>
    </section>

    <section className="mx-auto min-h-screen w-full max-w-[560px] bg-[#fffaf2] pb-2 shadow-2xl shadow-orange-100 md:hidden">
      <header className="mobile-header-bg sticky top-0 z-30 border-b-2 border-[#e2b15a]/70 text-[#8a6538] shadow-[0_6px_18px_rgba(138,90,25,.08)] [padding-top:env(safe-area-inset-top)]">
        <div className="flex h-[80px] items-center gap-1 px-2 min-[360px]:h-[88px] min-[360px]:gap-1.5 min-[360px]:px-3">
          <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? t.closeMenu : t.menu} aria-expanded={menuOpen} aria-controls="mobile-menu" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[#9a6a2f] transition hover:bg-[#f1e0c2] active:scale-95 min-[360px]:h-10 min-[360px]:w-10">
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <Link href="/" aria-label={t.homeLabel} onClick={closeMenu} className="flex shrink-0 items-center">
            <SiteBrandLogo width={80} height={80} priority className="h-12 w-12 object-contain drop-shadow-[0_2px_4px_rgba(200,120,20,.18)] min-[360px]:h-14 min-[360px]:w-14" />
          </Link>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            {languageEnabled && <LanguageSwitch compact />}
            <button type="button" onClick={() => setNotificationsOpen((open) => !open)} aria-label={t.notifications} aria-expanded={notificationsOpen} className="grid h-8 w-8 place-items-center rounded-xl text-[#8a6a3f] transition hover:bg-[#f1e0c2] min-[360px]:h-9 min-[360px]:w-9"><Bell size={19} /></button>
            {cartEnabled && <button type="button" onClick={openCart} aria-label={t.cart} className="relative grid h-8 w-8 place-items-center rounded-xl text-[#8a6a3f] transition hover:bg-[#f1e0c2] min-[360px]:h-9 min-[360px]:w-9"><ShoppingCart size={19} />{cartCount > 0 && <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full border-2 border-[#fbf2e1] bg-[#e04a1a] px-0.5 text-[9px] font-bold leading-none text-white">{cartCount}</span>}</button>}
          </div>
        </div>
        {notificationsOpen && (
          <div role="status" className="absolute inset-x-3 top-full z-40 mt-1 rounded-2xl border border-[#e9d6b4] bg-[#fffaf2] p-4 text-left text-xs text-[#5d4d3d] shadow-warm">
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-[#3f2f20]">{t.auspiciousTitle}</p>
              <button type="button" onClick={() => setNotificationsOpen(false)} aria-label={t.closeMenu} className="grid h-6 w-6 place-items-center rounded-full text-[#8a7864] hover:bg-[#ffefcf]"><X size={14} /></button>
            </div>
            <ul className="mt-2 space-y-1.5">
              {homeFestivals.slice(0, 3).map((festival) => (
                <li key={festival.name} className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2">
                  <span className="font-semibold text-[#3f2f20]">{festival.name}</span>
                  <span className="shrink-0 text-[11px] text-[#a97a3d]">{festival.day} {festival.month}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[11px] text-[#8a7a68]">{t.noUpdates}</p>
          </div>
        )}
        {menuOpen && (
          <div id="mobile-menu" className="absolute inset-x-0 top-full z-40 overflow-hidden rounded-b-2xl border-x border-b border-[#f0e4ce] bg-[#fffaf2] text-ink shadow-warm">
            <nav aria-label={t.navigation} className="flex flex-col gap-1 p-3">
              {mobileNav.map((button) => {
                const Icon = navIcon(button.icon);
                const label = localized(button.labelEn, button.labelKn, language);
                const className = 'flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#4a3f35] transition hover:bg-[#fff1d9] hover:text-saffron';
                if (button.isExternal || button.href.startsWith('#') || button.href === '/') return <a key={button.id} href={button.href} onClick={closeMenu} target={button.isExternal ? '_blank' : undefined} rel={button.isExternal ? 'noopener noreferrer' : undefined} className={className}><Icon size={18} aria-hidden="true" />{label}</a>;
                return <Link key={button.id} href={button.href} onClick={closeMenu} className={className}><Icon size={18} aria-hidden="true" />{label}</Link>;
              })}
              {showCta && <div className="mt-2 border-t border-[#f0e4ce] pt-3">
                {ctaHref.startsWith('http')
                  ? <a href={ctaHref} target="_blank" rel="noopener noreferrer" onClick={closeMenu} className="flex w-full items-center justify-center rounded-xl bg-saffron px-4 py-2.5 text-sm font-semibold text-white">{ctaLabel}</a>
                  : <Link href={ctaHref} onClick={closeMenu} className="flex w-full items-center justify-center rounded-xl bg-saffron px-4 py-2.5 text-sm font-semibold text-white">{ctaLabel}</Link>}
              </div>}
            </nav>
          </div>
        )}
      </header>
      {menuOpen && <button type="button" aria-label={t.closeMenu} onClick={closeMenu} className="fixed inset-0 z-20 bg-[#1f1a17]/40 md:hidden" />}
      

      <form role="search" onSubmit={handleSearchSubmit} className="relative mx-3 mt-4">
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7864]" />
        <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} aria-label={t.search} placeholder={t.searchPlaceholder} className={`h-12 w-full rounded-2xl border border-[#eadcc4] bg-white pl-11 ${voiceSupported ? 'pr-11' : 'pr-4'} text-sm text-ink shadow-[0_5px_16px_rgba(138,90,25,.07)] outline-none transition placeholder:text-[#9a8c7c] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50`} />
        {voiceSupported && <button type="button" onClick={startVoiceSearch} aria-label={t.voiceSearch} className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#8a7864] transition hover:bg-[#fff4e2] hover:text-saffron"><Mic size={17} /></button>}
      </form>

      <div className="mt-3 flex gap-2 overflow-x-auto px-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {t.categories.map((category) => {
          const Icon = categoryIcons[category.id as keyof typeof categoryIcons];
          const active = activeCategory === category.id;
          return <button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} aria-pressed={active} className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${active ? 'border-[#e2ae55] bg-[#ffefc9] text-[#4a3319] shadow-sm' : 'border-[#ead8b8] bg-[#fffaf1] text-[#5c4a36] hover:border-[#e2ae55] hover:bg-[#fff4dd]'}`}>
            <Icon size={14} aria-hidden="true" className={active ? 'text-[#e08312]' : 'text-[#c98a3a]'} />{category.label}
          </button>;
        })}
      </div>

      <HomeHero mobile>
        <MobileHomeBanner image="/images/hero-banner.png" title={t.heroTitle}
          subtitle={t.heroSubtitle} cta={t.explore} href="/temple-sevas" />
      </HomeHero>

      <div className={`mx-3 mt-3.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-medium leading-tight text-[#5a4632] ${language === 'en' ? 'text-[clamp(8.5px,2.55vw,11px)] min-[360px]:gap-x-[clamp(3px,1.5vw,10px)] min-[360px]:flex-nowrap' : 'text-[clamp(9.5px,2.6vw,11px)] min-[360px]:gap-x-3'}`}>
        <span className="flex items-center gap-1 whitespace-nowrap"><Check size={11} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust1}</span>
        {language === 'en' && <span aria-hidden="true" className="hidden h-3 w-px shrink-0 bg-[#e4d2b4] min-[360px]:block" />}
        <span className="flex items-center gap-1 whitespace-nowrap"><Check size={11} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust2}</span>
        {language === 'en' && <span aria-hidden="true" className="hidden h-3 w-px shrink-0 bg-[#e4d2b4] min-[360px]:block" />}
        <span className="flex items-center gap-1 whitespace-nowrap"><Check size={11} strokeWidth={2.8} className="shrink-0 text-[#b07a2a]" />{t.trust3}</span>
      </div>

      <div className="flex flex-col">
      <SectionOrder section="temple_sevas">
      {canShowSection('temple_sevas') && <Link href="/temple-sevas" className="relative mx-3 mb-6 mt-4 flex items-center gap-[clamp(8px,3vw,12px)] overflow-hidden rounded-[20px] border border-[#ecd9b8] bg-gradient-to-b from-[#fffbf2] to-[#fcf1dd] px-[clamp(10px,4vw,16px)] py-[clamp(12px,4.1vw,16px)] shadow-[0_8px_22px_rgba(120,75,15,.10)] transition hover:border-[#e3b25a]">
        <CornerFlourish className="pointer-events-none absolute left-1.5 top-1.5 w-8 text-[#d9a441]/45 min-[360px]:w-9" />
        <CornerFlourish className="pointer-events-none absolute bottom-1.5 right-1.5 w-8 rotate-180 text-[#d9a441]/45 min-[360px]:w-9" />
        <TempleIllustration className="relative h-[clamp(52px,18vw,70px)] w-[clamp(52px,18vw,70px)] shrink-0" />
        <div className="relative min-w-0 flex-1">
          <h2 className="text-[clamp(16px,4.5vw,18px)] font-bold leading-tight text-[#3f2f20]">{sectionHeading('temple_sevas', t.sevaTitle)}</h2>
          <p className="mt-1 text-[clamp(10.5px,3vw,12px)] leading-relaxed text-[#5d4d3d]">{sectionSub('temple_sevas', t.sevaDescription)}</p>
        </div>
        <span className="relative grid h-[clamp(38px,11.3vw,44px)] w-[clamp(38px,11.3vw,44px)] shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] text-white shadow-md shadow-orange-300/60 ring-2 ring-white/70"><ArrowRight size={19} className="h-[clamp(16px,4.6vw,19px)] w-[clamp(16px,4.6vw,19px)]" /></span>
      </Link>}
      </SectionOrder>
      <SectionOrder section="online_poojas">
      {canShowSection('online_poojas') && <OnlinePoojasSection mobile />}
      </SectionOrder>
      <SectionOrder section="popular_pujas">
      {canShowSection('popular_pujas') && <section className="mt-6" aria-labelledby="popular-pujas-heading">
        <div className="flex items-end justify-between gap-2 px-3">
          <h2 id="popular-pujas-heading" className="min-w-0 text-balance text-[clamp(16px,4.4vw,17px)] font-bold leading-tight text-[#3f2f20]">{sectionHeading('popular_pujas', t.popularTitle)}</h2>
          <Link href="/temple-sevas" className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap pb-0.5 text-[clamp(10.5px,3vw,12px)] font-semibold text-[#c47a1c] transition hover:text-saffron">{t.popularAction}<ArrowRight size={13} /></Link>
        </div>
        <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {mobileFilteredPujas.length === 0 ? (
            <div className="w-full rounded-2xl border border-dashed border-[#e3c48f] bg-white/80 p-4 text-center text-xs text-[#65584b]">
              <p>{t.noCategoryMatch}</p>
              <Link href={activeCategory === 'temple' ? '/temple-sevas' : '/online-pujas'} className="mt-2 inline-flex items-center gap-1 font-bold text-[#c47a1c] underline">{t.browseAllSevas}<ArrowRight size={13} /></Link>
            </div>
          ) : mobileFilteredPujas.map((puja) => (
            <article key={puja.name} className="w-[clamp(136px,39.5vw,168px)] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#f0e1c8] bg-white shadow-[0_6px_18px_rgba(120,75,15,.08)]">
              <div className="relative h-[clamp(84px,23.5vw,100px)] w-full overflow-hidden bg-[#fdf1dc]">
                <Image src={puja.image} unoptimized={/^https?:\/\//i.test(puja.image)} alt={puja.name} fill sizes="168px" className="object-cover" />
                {puja.rating && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-[#8a5a1f] shadow-sm"><Star size={9} className="fill-[#e0a120] text-[#e0a120]" />{puja.rating}</span>}
              </div>
              <div className="p-[clamp(10px,3vw,12px)]">
                <h3 className="line-clamp-2 min-h-[2.7em] text-[clamp(12px,3.4vw,13px)] font-bold leading-tight text-[#3a2c1e]">{puja.name}</h3>
                <p className="mt-1 flex items-center gap-1 text-[clamp(9.5px,2.7vw,10px)] text-[#8a7a68]"><Clock size={11} aria-hidden="true" />{puja.duration}</p>
                <div className="mt-2 flex items-center justify-between gap-1.5">
                  <span className="whitespace-nowrap text-[clamp(13px,3.7vw,14px)] font-extrabold text-[#8c4f17]">{puja.price}</span>
                  <Link href={puja.href} aria-label={`${t.book} ${puja.name}`} className="whitespace-nowrap rounded-lg bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-[clamp(8px,2.6vw,10px)] py-[clamp(4px,1.4vw,6px)] text-[clamp(9.5px,2.6vw,10px)] font-bold leading-tight text-white shadow-sm shadow-orange-200 transition hover:brightness-105">{t.book}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="steps">
      {canShowSection('steps') && <section className="mt-5" aria-labelledby="easy-steps-heading">
        <div className="flex items-center gap-2 px-3">
          <Sparkles size={16} aria-hidden="true" className="shrink-0 text-[#d08a24]" />
          <h2 id="easy-steps-heading" className="min-w-0 text-balance text-[clamp(16px,4.4vw,17px)] font-bold leading-tight text-[#3f2f20]">{sectionHeading('steps', t.stepsTitle)}</h2>
        </div>
        <div className="relative mx-3 mt-3 overflow-hidden rounded-[20px] border border-[#f0e1c8] bg-gradient-to-b from-[#fffdf8] to-[#fdf5e6] px-1.5 py-4 shadow-[0_8px_22px_rgba(120,75,15,.08)] min-[360px]:px-2">
          <CornerFlourish className="pointer-events-none absolute right-1.5 top-1.5 w-7 text-[#d9a441]/35 min-[360px]:w-8" />
          <div aria-hidden="true" className="absolute left-[17%] right-[17%] top-[38px] border-t border-dashed border-[#e3c48f]" />
          <div className="relative grid grid-cols-3 gap-0.5 min-[360px]:gap-1">
            {homeSteps.map((step, index) => {
              const Icon = stepIcons[index % stepIcons.length];
              return <div key={step.title} className="flex flex-col items-center px-0.5 text-center min-[360px]:px-1">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c] shadow-[0_4px_10px_rgba(200,130,40,.16)]">
                  <Icon size={19} aria-hidden="true" />
                  <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-saffron text-[9px] font-bold leading-none text-white ring-2 ring-[#fffaf2]">{index + 1}</span>
                </span>
                <h3 className="mt-2 text-balance text-[clamp(10.5px,3vw,11.5px)] font-bold leading-tight text-[#3f2f20]">{step.title}</h3>
                <p className="mt-1 text-[clamp(8.5px,2.5vw,9.5px)] leading-snug text-[#7a6a57]">{step.detail}</p>
              </div>;
            })}
          </div>
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="auspicious_days">
      {canShowSection('auspicious_days') && <section className="mt-6" aria-labelledby="auspicious-days-heading">
        <div className="flex items-center gap-2 px-3">
          <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-[#d08a24]" />
          <h2 id="auspicious-days-heading" className="min-w-0 text-balance text-[clamp(16px,4.4vw,17px)] font-bold leading-tight text-[#3f2f20]">{sectionHeading('auspicious_days', t.auspiciousTitle)}</h2>
        </div>
        <div className="mt-3 space-y-2.5 px-3">
          {homeFestivals.map((festival) => (
            <div key={festival.name} className="flex items-center gap-[clamp(8px,2.6vw,12px)] rounded-2xl border border-[#f0e1c8] bg-white px-[clamp(9px,2.8vw,12px)] py-[clamp(10px,3vw,12px)] shadow-[0_5px_16px_rgba(120,75,15,.06)]">
              <div className="grid h-[clamp(42px,12.5vw,48px)] w-[clamp(42px,12.5vw,48px)] shrink-0 place-items-center rounded-xl border border-[#f2d7a8] bg-gradient-to-b from-[#fff6e6] to-[#ffe9c2] text-center leading-none">
                <span>
                  <span className="block text-[clamp(14px,4.2vw,16px)] font-extrabold text-[#b9651a]">{festival.day}</span>
                  <span className="mx-auto mt-0.5 block max-w-[42px] truncate text-[clamp(7px,2.1vw,8px)] font-bold uppercase tracking-wide text-[#a97a3d]">{festival.month}</span>
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-balance break-words text-[clamp(12px,3.5vw,13.5px)] font-bold leading-tight text-[#3f2f20]">{festival.name}</h3>
                <p className="mt-0.5 break-words text-[clamp(9.5px,2.8vw,10.5px)] leading-snug text-[#8a7a68]">{festival.note}</p>
              </div>
              <Link href="/temple-sevas" aria-label={`${t.auspiciousAction} ${festival.name}`} className="shrink-0 whitespace-nowrap rounded-lg border border-[#f0c98a] bg-[#fff6e6] px-[clamp(7px,2.4vw,10px)] py-[clamp(5px,1.6vw,6px)] text-[clamp(9px,2.6vw,10px)] font-bold leading-tight text-[#c06a12] transition hover:border-[#e2a24a] hover:bg-[#ffefcf]">{t.auspiciousAction}</Link>
            </div>
          ))}
        </div>
      </section>}
      </SectionOrder>
      <SectionOrder section="help_banner">
      {canShowSection('help_banner') && <section className="mx-3 mt-6 overflow-hidden rounded-[20px] border border-[#f2cf96] bg-gradient-to-br from-[#fff3dc] via-[#ffefd2] to-[#ffe6bb] p-[clamp(12px,3.8vw,16px)] shadow-[0_8px_22px_rgba(200,120,20,.12)]" aria-labelledby="help-banner-heading">
        <div className="flex items-start gap-3">
          <span className="grid h-[clamp(40px,11vw,44px)] w-[clamp(40px,11vw,44px)] shrink-0 place-items-center rounded-full bg-white/80 text-[#d07a14] shadow-sm"><MessageCircle size={20} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <h2 id="help-banner-heading" className="text-balance text-[clamp(14px,4vw,15px)] font-bold leading-tight text-[#4a3217]">{sectionHeading('help_banner', t.helpTitle)}</h2>
            <p className="mt-1 text-[clamp(10px,2.9vw,11px)] leading-relaxed text-[#7a5b33]">{sectionSub('help_banner', t.helpText)}</p>
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-2 gap-[clamp(8px,2.5vw,10px)]">
          <a href={helpWhatsAppUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t.helpWhatsApp}: ${helpPhoneDisplay}`} className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#25D366] px-[clamp(8px,2.6vw,12px)] py-[clamp(8px,2.5vw,10px)] text-[clamp(10.5px,3vw,12px)] font-bold leading-tight text-white shadow-md shadow-green-200 transition hover:brightness-105 active:scale-[.98]"><MessageCircle size={15} aria-hidden="true" className="shrink-0" />{t.helpWhatsApp}</a>
          <a href={`tel:${helpPhoneNumber}`} aria-label={`${t.helpCall}: ${helpPhoneDisplay}`} className="inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#e9c286] bg-white px-[clamp(8px,2.6vw,12px)] py-[clamp(8px,2.5vw,10px)] text-[clamp(10.5px,3vw,12px)] font-bold leading-tight text-[#7a4a12] shadow-sm transition hover:border-[#e0a94a] hover:bg-[#fffaf0] active:scale-[.98]"><Phone size={15} aria-hidden="true" className="shrink-0" />{t.helpCall}</a>
        </div>
      </section>}
      </SectionOrder>
      <CustomHomeSections />
      </div>
    </section>

    <section id="about" aria-labelledby="about-heading" className="mx-auto max-w-[1440px] scroll-mt-24 px-3 pt-8 md:px-8 lg:px-12">
      <div className="rounded-3xl border border-[#ecd9b8] bg-gradient-to-br from-[#fffdf8] via-[#fff8ea] to-[#fcf1dd] p-5 shadow-[0_8px_22px_rgba(120,75,15,.08)] sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 id="about-heading" className="font-serif text-xl font-bold text-[#3f2f20] sm:text-2xl">{t.aboutTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5d4d3d] sm:text-base">{t.aboutBody}</p>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-3 lg:w-[46%] lg:grid-cols-1">
            {t.aboutPoints.map((point) => (
              <li key={point} className="flex items-center gap-2.5 rounded-2xl border border-[#f0dfc2] bg-white/85 px-3.5 py-2.5 text-xs font-semibold text-[#5a4632] sm:text-sm">
                <Check size={16} strokeWidth={2.6} className="shrink-0 text-[#c47a1c]" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>

    <footer id="contact" className="mx-auto mt-8 w-full max-w-[1440px] border-t border-[#eedfc6] bg-[#fdf4e4] px-4 pb-8 pt-6 text-center md:bg-transparent md:px-8 md:py-8 lg:px-12 lg:text-left">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        <div className="flex items-center gap-3">
          <SiteBrandLogo width={48} height={48} className="h-12 w-12 object-contain" />
          <div className="text-left">
            <p className="font-serif text-lg font-bold leading-tight text-[#8c4f17] sm:text-xl">{siteName}</p>
            <p className="text-xs text-[#8a7a68]">{footerTagline}</p>
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[#6d5740] sm:text-sm">
          {footerButtons.map((button) => {
            const label = localized(button.labelEn, button.labelKn, language);
            const href = homeFooterHref(button.href);
            if (button.isExternal || href.startsWith('#') || href === '/') return <a key={button.id} href={href} target={button.isExternal ? '_blank' : undefined} rel={button.isExternal ? 'noopener noreferrer' : undefined} className="transition hover:text-saffron">{label}</a>;
            return <Link key={button.id} href={href} className="transition hover:text-saffron">{label}</Link>;
          })}
        </nav>
      </div>
      <SiteSocialLinks />
      <p className="mt-4 text-center text-xs leading-relaxed text-[#a08d76] lg:text-left">{footerNote}</p>
    </footer>
  </main>;
}
