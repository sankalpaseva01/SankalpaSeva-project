'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { CalendarDays, CheckCircle2, ChevronDown, Flame, MessageCircle, Radio, ReceiptText, Sparkles, TriangleAlert, X } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../site-chrome';
import { useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import { defaultSettings, detailFlag, localized } from '../../lib/site-defaults';
import { submitBookingRequest } from '../../lib/supabase/services';
import type { OnlinePuja } from './puja-data';
import UpcomingBanner, { nextSlot, type UpcomingSlot } from './upcoming-slot';
import ListingSearch, { matchesSearch } from '../listing-search';
import SiteBanners from '../site-banners';
import { KundaliHelperLink } from '../kundali-helper-link';

type BookingMode = 'pay' | 'whatsapp';

const labels = {
  en: {
    title: 'Live Online Pujas & Homas — Sacred Rituals, From Anywhere',
    intro: 'Book authentic Vedic pujas and homas performed live online in your name and gotra. Join from the comfort of your home—everything is conducted online, and all confirmations, updates, and receipts are shared digitally.',
    badge: '100% Online Process • Live Participation • Digital Updates & Receipt',
    catalogue: 'Explore Online Pujas', details: 'View Details', less: 'Hide Details', benefits: 'Traditional benefits',
    process: 'How it works online', duration: 'Approximate duration', digital: 'Shared digitally',
    pay: 'Pay & Book', whatsapp: 'Book on WhatsApp', booking: 'Complete your booking', close: 'Close booking',
    name: 'Devotee name', phone: 'Phone number', gotra: 'Gotra', rashi: 'Rashi', nakshatra: 'Nakshatra',
    devoteeDetails: 'Devotee details', sankalpaDetails: 'Sankalpa details', optionalBadge: 'Optional',
    namePlaceholder: 'e.g. Rajesh Kumar', phonePlaceholder: '+91 98765 43210',
    gotraPlaceholder: 'e.g. Kashyapa', rashiPlaceholder: 'e.g. Vrishabha',
    nakshatraPlaceholder: 'e.g. Rohini', padaPlaceholder: '1 – 4',
    optional: 'If known', fee: 'Ticket fee (2%)', total: 'Total',
    price: 'Puja price', continue: 'Continue to WhatsApp', paymentNote: 'Your slot confirmation and payment instructions will be sent on WhatsApp.',
    whatsappNote: 'Your slot confirmation and payment instructions will be sent on WhatsApp.',
    phoneError: 'Enter a valid phone number with 10–15 digits.',
    nameError: 'Please enter the devotee name.',
    saveError: 'Could not save your booking request automatically. You can still send it to us on WhatsApp.',
    note: 'The puja is conducted online. Confirmations, updates and your digital receipt are shared via WhatsApp.',
    unavailable: 'Online booking is not available for this puja right now. Please contact us for assistance.',
    savedTitle: 'Booking request saved',
    savedBody: 'Your request has been saved. Our team will follow up on WhatsApp to confirm the slot and payment.',
    notSavedTitle: 'Could not save automatically',
    reference: 'Reference',
    savedNote: 'Keep your reference number handy when you contact us.',
    message: {
      greetingPay: 'Namaskara, I would like to pay and book an online puja.',
      greetingWhatsapp: 'Namaskara, I would like to book an online puja via WhatsApp.',
      puja: 'Puja', devotee: 'Devotee name', phone: 'Phone', gotra: 'Gotra', rashi: 'Rashi', nakshatra: 'Nakshatra',
      price: 'Puja price', fee: 'Ticket fee (2%)', total: 'Total', closing: 'Please confirm the live slot and share payment instructions.',
      notProvided: 'Not provided',
    },
  },
  kn: {
    title: 'ಲೈವ್ ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು ಮತ್ತು ಹೋಮಗಳು — ಎಲ್ಲಿಂದಲಾದರೂ ಪವಿತ್ರ ಆಚರಣೆಗಳು',
    intro: 'ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದಲ್ಲಿ ಲೈವ್ ಆಗಿ ನಡೆಯುವ ವೈದಿಕ ಪೂಜೆಗಳು ಮತ್ತು ಹೋಮಗಳನ್ನು ಬುಕ್ ಮಾಡಿ. ಮನೆಯಲ್ಲೇ ಭಾಗವಹಿಸಿ. ಎಲ್ಲ ಆಚರಣೆಗಳು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತವೆ ಮತ್ತು ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಹಾಗೂ ರಸೀದಿಗಳನ್ನು ಡಿಜಿಟಲ್ ರೂಪದಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.',
    badge: '100% ಆನ್‌ಲೈನ್ ಪ್ರಕ್ರಿಯೆ • ಲೈವ್ ಭಾಗವಹಿಸುವಿಕೆ • ಡಿಜಿಟಲ್ ಮಾಹಿತಿ ಮತ್ತು ರಸೀದಿ',
    catalogue: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳನ್ನು ನೋಡಿ', details: 'ವಿವರಗಳನ್ನು ನೋಡಿ', less: 'ವಿವರಗಳನ್ನು ಮುಚ್ಚಿ', benefits: 'ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರಯೋಜನಗಳು',
    process: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಯ ಕ್ರಮ', duration: 'ಅಂದಾಜು ಅವಧಿ', digital: 'ಡಿಜಿಟಲ್ ಮೂಲಕ ಹಂಚಿಕೆ',
    pay: 'ಪಾವತಿಸಿ ಬುಕ್ ಮಾಡಿ', whatsapp: 'WhatsApp ಮೂಲಕ ಬುಕ್ ಮಾಡಿ', booking: 'ಬುಕ್ಕಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ', close: 'ಬುಕ್ಕಿಂಗ್ ಮುಚ್ಚಿ',
    name: 'ಭಕ್ತರ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ', gotra: 'ಗೋತ್ರ', rashi: 'ರಾಶಿ', nakshatra: 'ನಕ್ಷತ್ರ',
    devoteeDetails: 'ಭಕ್ತರ ವಿವರಗಳು', sankalpaDetails: 'ಸಂಕಲ್ಪದ ವಿವರಗಳು', optionalBadge: 'ಐಚ್ಛಿಕ',
    namePlaceholder: 'ಉದಾ. ರಾಜೇಶ್ ಕುಮಾರ್', phonePlaceholder: '+91 98765 43210',
    gotraPlaceholder: 'ಕಶ್ಯಪ', rashiPlaceholder: 'ವೃಷಭ',
    nakshatraPlaceholder: 'ರೋಹಿಣಿ', padaPlaceholder: '1 – 4',
    optional: 'ತಿಳಿದಿದ್ದರೆ', fee: 'ಟಿಕೆಟ್ ಶುಲ್ಕ (2%)', total: 'ಒಟ್ಟು',
    price: 'ಪೂಜೆಯ ಬೆಲೆ', continue: 'WhatsApp ಗೆ ಮುಂದುವರಿಯಿರಿ', paymentNote: 'ಸ್ಲಾಟ್ ದೃಢೀಕರಣ ಮತ್ತು ಪಾವತಿ ಸೂಚನೆಗಳನ್ನು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
    whatsappNote: 'ಸ್ಲಾಟ್ ದೃಢೀಕರಣ ಮತ್ತು ಪಾವತಿ ಸೂಚನೆಗಳನ್ನು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
    phoneError: '10–15 ಅಂಕಿಗಳ ಮಾನ್ಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    nameError: 'ದಯವಿಟ್ಟು ಭಕ್ತರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    saveError: 'ನಿಮ್ಮ ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿಯನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಆದರೂ ಅದನ್ನು WhatsApp ಮೂಲಕ ನಮಗೆ ಕಳುಹಿಸಬಹುದು.',
    note: 'ಪೂಜೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತದೆ. ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿಯನ್ನು WhatsApp ಮೂಲಕ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.',
    unavailable: 'ಈ ಪೂಜೆಗೆ ಆನ್‌ಲೈನ್ ಬುಕ್ಕಿಂಗ್ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿಲ್ಲ. ಸಹಾಯಕ್ಕಾಗಿ ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ.',
    savedTitle: 'ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿ ಉಳಿಸಲಾಗಿದೆ',
    savedBody: 'ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ. ಸ್ಲಾಟ್ ಮತ್ತು ಪಾವತಿಯನ್ನು ದೃಢೀಕರಿಸಲು ನಮ್ಮ ತಂಡ WhatsApp ಮೂಲಕ ಸಂಪರ್ಕಿಸುತ್ತದೆ.',
    notSavedTitle: 'ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ',
    reference: 'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ',
    savedNote: 'ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುವಾಗ ಈ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆಯನ್ನು ಕೈಯಲ್ಲಿ ಇಟ್ಟುಕೊಳ್ಳಿ.',
    message: {
      greetingPay: 'ನಮಸ್ಕಾರ, ನಾನು ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಪಾವತಿಸಿ ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
      greetingWhatsapp: 'ನಮಸ್ಕಾರ, WhatsApp ಮೂಲಕ ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
      puja: 'ಪೂಜೆ', devotee: 'ಭಕ್ತರ ಹೆಸರು', phone: 'ಫೋನ್', gotra: 'ಗೋತ್ರ', rashi: 'ರಾಶಿ', nakshatra: 'ನಕ್ಷತ್ರ',
      price: 'ಪೂಜೆಯ ಬೆಲೆ', fee: 'ಟಿಕೆಟ್ ಶುಲ್ಕ (2%)', total: 'ಒಟ್ಟು', closing: 'ದಯವಿಟ್ಟು ಲೈವ್ ಸ್ಲಾಟ್ ದೃಢೀಕರಿಸಿ ಮತ್ತು ಪಾವತಿ ಸೂಚನೆಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಿ.',
      notProvided: 'ನೀಡಿಲ್ಲ',
    },
  },
} as const;

const ticketFee = (price: number) => Math.round(price * 2) / 100;
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function BookingActions({ showPay, showWhatsapp, onBook }: { showPay: boolean; showWhatsapp: boolean; onBook: (mode: BookingMode) => void }) {
  const { language } = useLanguage();
  const t = labels[language];
  const hasAction = showPay || showWhatsapp;
  return <div>
    {showPay && <button type="button" onClick={() => onBook('pay')} data-testid="online-pay"
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2 text-center text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
      <CalendarDays size={17} aria-hidden="true" />{t.pay}
    </button>}
    {showWhatsapp && <button type="button" onClick={() => onBook('whatsapp')} data-testid="online-whatsapp"
      className={`${showPay ? 'mt-2' : ''} inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#bfe3cb] bg-[#eefaf1] px-4 py-2 text-center text-sm font-bold text-[#1f6b3c] transition hover:border-[#8fcea4] hover:bg-[#e3f6e8]`}>
      <MessageCircle size={17} aria-hidden="true" />{t.whatsapp}
    </button>}
    {hasAction ? <p className="mt-2.5 text-xs leading-relaxed text-[#766650]">{showPay && showWhatsapp ? t.note : showPay ? t.paymentNote : t.whatsappNote}</p>
      : <p className="rounded-xl border border-dashed border-[#e3c48f] bg-[#fffaf2] px-3 py-2.5 text-xs leading-relaxed text-[#766650]">{t.unavailable}</p>}
  </div>;
}

function PujaCard({ puja, slot, showPay, showWhatsapp, onBook }: {
  puja: OnlinePuja; slot: UpcomingSlot | null; showPay: boolean; showWhatsapp: boolean; onBook: (mode: BookingMode) => void;
}) {
  const { language } = useLanguage();
  const t = labels[language];
  const [expanded, setExpanded] = useState(false);
  const panelId = `details-${puja.id}`;
  const isService = puja.category === 'other_service';
  const hasProcess = puja.process[language].length > 0;
  const hasDetails = Boolean(puja.benefits[language] || hasProcess || puja.duration[language] || puja.digital[language] || puja.details?.stream_instructions || puja.details?.delivery || puja.details?.dates);
  return <article className="min-w-0 rounded-2xl border border-[#f0e1c8] bg-white p-4 shadow-[0_6px_18px_rgba(120,75,15,.08)] sm:p-5">
    {puja.details?.image_url && <div className="relative mb-3 aspect-[16/8] overflow-hidden rounded-xl bg-[#f3eadb]">
      <Image src={puja.details.image_url} unoptimized={/^https?:\/\//i.test(puja.details.image_url)} alt={puja.name[language]} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
    </div>}
    {!isService && <UpcomingBanner slot={slot} language={language} />}
    {isService && <span className="mb-3 inline-flex rounded-full bg-[#fff1d6] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#9a5a12]">{language === 'kn' ? 'ಇತರ ಸೇವೆ' : 'Other service'}</span>}
    <div className="flex items-start justify-between gap-2">
      <h3 className="min-w-0 flex-1 font-serif text-xl font-bold leading-tight text-[#3f2f20]">{puja.name[language]}</h3>
      <span className="shrink-0 whitespace-nowrap rounded-full bg-[#fff1d6] px-3 py-1 text-sm font-extrabold text-[#a4550e]">₹{puja.price.toLocaleString('en-IN')}</span>
    </div>
    <p className="mt-2 text-sm leading-relaxed text-[#65584b]">{puja.description[language]}</p>
    {hasDetails && <button type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(!expanded)}
      className="my-3 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-[#a4550e] transition hover:text-saffron">
      {expanded ? t.less : t.details}<ChevronDown size={16} aria-hidden="true" className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
    </button>}
    <div id={panelId} hidden={!expanded}>
      {expanded && hasDetails && <div className="mb-4 space-y-3 rounded-xl border border-[#f0e1c8] bg-[#fffaf2] p-3.5 text-sm leading-relaxed text-[#65584b]">
        {puja.benefits[language] && <div><h4 className="font-bold text-[#3f2f20]">{t.benefits}</h4><p>{puja.benefits[language]}</p></div>}
        {hasProcess && <div><h4 className="font-bold text-[#3f2f20]">{t.process}</h4>
          <ol className="mt-1 list-decimal space-y-1 pl-5">{puja.process[language].map((step) => <li key={step}>{step}</li>)}</ol>
        </div>}
        {puja.duration[language] && <div><h4 className="flex items-center gap-1.5 font-bold text-[#3f2f20]"><CalendarDays size={15} />{t.duration}</h4><p>{puja.duration[language]}</p></div>}
        {puja.digital[language] && <div><h4 className="flex items-center gap-1.5 font-bold text-[#3f2f20]"><ReceiptText size={15} />{t.digital}</h4><p>{puja.digital[language]}</p></div>}
        {[
          [language === 'kn' ? 'ಲೈವ್ ಸೂಚನೆಗಳು' : 'Live stream instructions', puja.details?.stream_instructions],
          [language === 'kn' ? 'ವಿತರಣೆ' : 'Delivery / prasadam', puja.details?.delivery],
          [language === 'kn' ? 'ಲಭ್ಯ ದಿನಾಂಕಗಳು' : 'Available dates and slots', puja.details?.dates],
        ].filter(([, value]) => value).map(([label, value]) => <div key={label}><h4 className="font-bold text-[#3f2f20]">{label}</h4><p className="whitespace-pre-line">{value}</p></div>)}
      </div>}
    </div>
    <BookingActions showPay={showPay} showWhatsapp={showWhatsapp} onBook={onBook} />
  </article>;
}

function BookingModal({ puja, mode, onClose }: { puja: OnlinePuja; mode: BookingMode; onClose: () => void }) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const t = labels[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [gotra, setGotra] = useState('');
  const [rashi, setRashi] = useState('');
  const [nakshatra, setNakshatra] = useState('');
  const [pada, setPada] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [nameError, setNameError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<{ reference: string; persisted: boolean } | null>(null);
  const fee = ticketFee(puja.price);
  const total = puja.price + fee;
  const whatsappNumber = (settings.whatsappNumber || defaultSettings.whatsappNumber).replace(/\D/g, '');
  const canWhatsapp = whatsappNumber.length >= 10;
  const payAllowed = settings.enableRazorpay !== false && detailFlag(puja.details, 'allow_pay', true);
  const whatsappAllowed = settings.enableWhatsappBooking !== false && detailFlag(puja.details, 'allow_whatsapp', true);
  const canContinueOnWhatsapp = canWhatsapp && (mode === 'whatsapp' ? whatsappAllowed : payAllowed || whatsappAllowed);

  useEffect(() => {
    const element = dialog.current;
    if (new URLSearchParams(window.location.search).get('from') === 'kundali') {
      try {
        const raw = sessionStorage.getItem('sankalpseva-kundali-booking');
        if (raw) {
          const profile = JSON.parse(raw) as Record<string, unknown>;
          if (typeof profile.name === 'string') setName(profile.name);
          if (typeof profile.rashi === 'string') setRashi(profile.rashi);
          if (typeof profile.nakshatra === 'string') setNakshatra(profile.nakshatra);
          if (typeof profile.pada === 'string') setPada(profile.pada);
        }
      } catch { /* The form remains editable if a local prefill is unavailable. */ }
    }
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function buildMessage(reference = '') {
    const m = t.message;
    const firstLine = mode === 'pay'
      ? localized(settings.onlinePayMessageEn || defaultSettings.onlinePayMessageEn, settings.onlinePayMessageKn || defaultSettings.onlinePayMessageKn, language)
      : localized(settings.onlineWhatsappMessageEn || defaultSettings.onlineWhatsappMessageEn, settings.onlineWhatsappMessageKn || defaultSettings.onlineWhatsappMessageKn, language);
    const value = (input: string) => input.trim() || m.notProvided;
    return [
      firstLine.trim() || (mode === 'pay' ? m.greetingPay : m.greetingWhatsapp),
      `${m.puja}: ${puja.name[language] || puja.name.en}`,
      `${m.devotee}: ${value(name)}`,
      `${m.phone}: ${value(phone)}`,
      `${m.gotra}: ${value(gotra)}`,
      `${m.rashi}: ${value(rashi)}`,
      `${m.nakshatra}: ${value(nakshatra)}`,
      ...(pada ? [`${language === 'kn' ? 'ಪಾದ' : 'Pada'}: ${pada}`] : []),
      `${m.price}: ${rupees(puja.price)}`,
      `${m.fee}: ${rupees(fee)}`,
      `${m.total}: ${rupees(total)}`,
      reference ? `${t.reference}: ${reference}` : '',
      m.closing,
    ].filter(Boolean).join('\n');
  }
  const whatsappUrl = canContinueOnWhatsapp ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage(saved?.reference || ''))}` : '';

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let valid = true;
    if (!name.trim()) { setNameError(t.nameError); valid = false; } else setNameError('');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) { setPhoneError(t.phoneError); valid = false; } else setPhoneError('');
    if (!valid) return;
    setSaveError('');
    setBusy(true);
    try {
      const row = await submitBookingRequest({
        source: 'online_puja',
        itemSlug: puja.id,
        itemName: puja.name.en,
        seva: puja.name[language] || puja.name.en,
        name,
        phone,
        gotra,
        rashi,
        nakshatra,
        pada,
        details: {
          mode,
          puja: puja.name[language] || puja.name.en,
          puja_price: puja.price,
          ticket_fee: fee,
          total,
          language,
          page: 'online-pujas',
        },
        amount: total,
      });
      setSaved({ reference: row.reference || '', persisted: true });
    } catch (cause) {
      // Keep the user unblocked: the WhatsApp handoff still works if the CRM table is unavailable.
      setSaveError(t.saveError);
      setSaved({ reference: '', persisted: false });
    } finally {
      setBusy(false);
    }
  }

  const inputClass = 'h-10 w-full rounded-xl border border-[#e3d2b6] bg-[#fffdf9] px-3 text-base text-[#3f2f20] outline-none transition placeholder:text-[#ab9880] focus:border-[#d99b42] focus:bg-white focus:ring-2 focus:ring-[#ffd69b]/60 sm:text-sm';
  return <dialog ref={dialog} aria-labelledby="booking-title" data-testid="online-booking-modal" onCancel={(event) => { event.preventDefault(); onClose(); }}
    className="m-auto max-h-[92dvh] w-[calc(100%_-_1.5rem)] max-w-xl overflow-y-auto rounded-[24px] border border-[#ebd7b5] bg-white p-0 text-ink shadow-[0_24px_60px_rgba(75,45,18,.22)] backdrop:bg-[#1f1a17]/55 backdrop:backdrop-blur-[2px]">
    <div aria-hidden="true" className="h-1 w-full bg-gradient-to-r from-[#f5b856] via-[#d97706] to-[#f5b856]" />
    <div className="flex items-center gap-3.5 border-b border-[#f1e4cd] bg-gradient-to-br from-[#fffaf0] to-[#fff2da] px-4 py-3.5 sm:px-5 sm:py-4">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#f0d5a4] bg-white text-[#c2650e] shadow-sm">
        <Flame size={21} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="booking-title" className="font-serif text-lg font-bold leading-tight text-[#3a2716] sm:text-xl">
          {saved ? (saved.persisted ? t.savedTitle : t.notSavedTitle) : t.booking}
        </h2>
        <div className="mt-0.5 flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-[#9e530e]">{puja.name[language]}</p>
          <span className="shrink-0 rounded-full border border-[#e9cca0] bg-white px-2 py-0.5 text-xs font-bold text-[#7c450d]">
            ₹{puja.price.toLocaleString('en-IN')}
          </span>
        </div>
      </div>
      <button type="button" onClick={onClose} aria-label={t.close} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e7d4b3] bg-white/90 text-[#6e5a44] transition hover:border-[#d99b42] hover:text-saffron">
        <X size={17} />
      </button>
    </div>

    {saved ? <>
      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div data-testid="online-booking-saved" className={`rounded-2xl border p-4 text-sm leading-relaxed ${saved.persisted ? 'border-[#cce6d3] bg-[#f3fbf5] text-[#3e5f4b]' : 'border-[#f0d9a8] bg-[#fff7e8] text-[#6b4a22]'}`}>
          <div className="flex items-start gap-2.5">
            {saved.persisted ? <CheckCircle2 className="mt-0.5 shrink-0 text-[#2f8a52]" size={20} aria-hidden="true" /> : <TriangleAlert className="mt-0.5 shrink-0 text-[#b45309]" size={20} aria-hidden="true" />}
            <div>
              <p className="font-bold">{saved.persisted ? t.savedBody : t.saveError}</p>
              {saved.persisted && saved.reference && <p data-testid="online-booking-reference" className="mt-1.5 font-bold text-[#24583a]">{t.reference}: {saved.reference}</p>}
              {saved.persisted && <p className="mt-1 text-xs text-[#5f7869]">{t.savedNote}</p>}
              {!saved.persisted && saveError && <p className="mt-1 text-xs opacity-80">{saveError}</p>}
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-3 border-t border-[#f1e4cd] bg-[#fffaf1] px-4 py-4 sm:px-5">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-xs text-[#73604b]">
            <span>{t.price} {rupees(puja.price)}</span>
            <span className="mx-1.5 text-[#cfb99a]">+</span>
            <span>{t.fee} {rupees(fee)}</span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-medium text-[#8a7052]">{t.total}</span>
            <span className="text-lg font-extrabold leading-none text-[#7f4410]">{rupees(total)}</span>
          </div>
        </div>
        {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" data-testid="online-whatsapp-continue"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1f9d59] px-4 text-sm font-bold text-white shadow-md shadow-green-200 transition hover:brightness-105">
          <MessageCircle size={17} aria-hidden="true" />{t.continue}
        </a>}
        <button type="button" onClick={onClose} className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#e7d4b3] bg-white px-4 text-sm font-semibold text-[#6d5740] transition hover:border-[#de9a3a] hover:text-saffron">{t.close}</button>
      </div>
    </> : <form onSubmit={submit} noValidate>
      <div className="space-y-3.5 px-4 py-4 sm:px-5">
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7445]">{t.devoteeDetails}</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-[#4c3927]">
              <span className="mb-1 block">{t.name} <span className="text-[#c2410c]">*</span></span>
              <input name="name" type="text" required autoComplete="name" placeholder={t.namePlaceholder} value={name} className={inputClass}
                onChange={(event) => { setName(event.target.value); if (nameError) setNameError(''); }}
                aria-invalid={nameError ? true : undefined} aria-describedby={nameError ? 'name-error' : undefined} />
              {nameError && <span id="name-error" role="alert" className="mt-1 block text-xs text-red-700">{nameError}</span>}
            </label>
            <label className="block text-xs font-semibold text-[#4c3927]">
              <span className="mb-1 block">{t.phone} <span className="text-[#c2410c]">*</span></span>
              <input name="phone" type="tel" required autoComplete="tel" placeholder={t.phonePlaceholder} value={phone} className={inputClass}
                onChange={(event) => { setPhone(event.target.value); if (phoneError) setPhoneError(''); }}
                aria-invalid={phoneError ? true : undefined} aria-describedby={phoneError ? 'phone-error' : undefined} />
              {phoneError && <span id="phone-error" role="alert" className="mt-1 block text-xs text-red-700">{phoneError}</span>}
            </label>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#f3eadb] pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#9a7445]">{t.sankalpaDetails}</p>
            <span className="rounded-full bg-[#f8efe0] px-2 py-0.5 text-[11px] font-medium text-[#7f694e]">{t.optionalBadge}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {([
              ['gotra', t.gotra, t.gotraPlaceholder, gotra, setGotra],
              ['rashi', t.rashi, t.rashiPlaceholder, rashi, setRashi],
              ['nakshatra', t.nakshatra, t.nakshatraPlaceholder, nakshatra, setNakshatra],
              ['pada', language === 'kn' ? 'ಪಾದ' : 'Pada', t.padaPlaceholder, pada, setPada],
            ] as const).map(([key, label, placeholder, value, setter]) => <label key={key} className="block text-xs font-semibold text-[#4c3927]">
              <span className="mb-1 block">{label}</span>
              <input name={key} type="text" placeholder={placeholder} value={value} onChange={(event) => setter(event.target.value)} className={inputClass} />
            </label>)}
          </div>
          <KundaliHelperLink variant="compact" returnTo="online-pujas" onNavigate={onClose} />
        </div>
        {saveError && <p role="alert" className="rounded-xl border border-[#f0c9c4] bg-[#fff4f2] px-3 py-2 text-xs font-semibold text-[#a1261a]">{saveError}</p>}
      </div>

      <div className="space-y-2.5 border-t border-[#f1e4cd] bg-[#fffaf1] px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex items-baseline justify-between gap-3">
          <div className="text-xs text-[#73604b]">
            <span>{t.price} {rupees(puja.price)}</span>
            <span className="mx-1.5 text-[#cfb99a]">+</span>
            <span>{t.fee} {rupees(fee)}</span>
          </div>
          <div className="shrink-0 text-right">
            <span className="block text-[11px] font-medium text-[#8a7052]">{t.total}</span>
            <span className="text-lg font-extrabold leading-none text-[#7f4410]">{rupees(total)}</span>
          </div>
        </div>
        <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#f59321] to-[#d96b00] px-4 text-sm font-bold text-white shadow-md shadow-orange-200/80 transition hover:brightness-105 disabled:opacity-60">
          <MessageCircle size={17} aria-hidden="true" />{busy ? (language === 'kn' ? 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…' : 'Saving…') : t.continue}
        </button>
        <p className="text-center text-xs leading-snug text-[#7c6a56]">{mode === 'pay' ? t.paymentNote : t.whatsappNote}</p>
      </div>
    </form>}
  </dialog>;
}

export default function OnlinePujas() {
  const { language } = useLanguage();
  const t = labels[language];
  const { onlinePujas, settings, loading } = useSiteData();
  const [selected, setSelected] = useState<{ puja: OnlinePuja; mode: BookingMode } | null>(null);
  const [query, setQuery] = useState('');
  const results = onlinePujas.filter((puja) => matchesSearch(query, [
    puja.name.en, puja.name.kn, puja.description.en, puja.description.kn,
  ]));
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const payEnabled = settings.enableRazorpay !== false;
  const whatsappEnabled = settings.enableWhatsappBooking !== false;
  return <div className="flex min-h-screen flex-col">
    <SiteHeader />
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-4 sm:px-8 sm:py-6 lg:px-12">
      <SiteBanners placement="online_pujas" className="mb-4" />
      <section className="relative overflow-hidden rounded-[24px] border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] p-5 shadow-warm sm:p-8 lg:p-10">
        <div aria-hidden="true" className="mandala pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full opacity-60 sm:h-80 sm:w-80" />
        <div className="relative max-w-4xl">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-[#f0d5a6] bg-[#ffebc8] text-[#ad641b]"><Flame size={25} aria-hidden="true" /></span>
          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight tracking-tight text-[#3f2f20] sm:text-4xl lg:text-5xl">{t.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5d4d3d] sm:text-base lg:text-lg">{t.intro}</p>
          <p className="mt-4 inline-flex items-start gap-2 rounded-xl border border-[#edd7ae] bg-white/75 px-3 py-2 text-xs font-semibold leading-relaxed text-[#875119] sm:text-sm">
            <Radio size={17} aria-hidden="true" className="mt-0.5 shrink-0" />{t.badge}
          </p>
        </div>
      </section>
      <section aria-labelledby="online-catalogue" className="mt-7 sm:mt-10">
        <div className="flex items-center gap-2">
          <Sparkles size={20} aria-hidden="true" className="text-[#d08a24]" />
          <h2 id="online-catalogue" className="font-serif text-2xl font-bold text-[#3f2f20] sm:text-3xl">{t.catalogue}</h2>
        </div>
        <div className="mt-4 max-w-2xl"><ListingSearch kind="pujas" query={query} onSearch={setQuery} /></div>
        {query && <p role="status" className="mt-3 text-sm text-[#65584b]">{language === 'kn' ? `${results.length} ಪೂಜೆಗಳು ಕಂಡುಬಂದಿವೆ` : `${results.length} pujas found`}</p>}
        {loading ? (
          <div data-testid="pujas-loading" aria-busy="true" aria-label="Loading online pujas" className="mt-4 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="rounded-2xl border border-[#f0e1c8] bg-white p-4 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-5"><div className="mb-4 h-[92px] animate-pulse rounded-xl bg-[#f6ead6]" /><div className="h-6 w-2/3 animate-pulse rounded-lg bg-[#f1e3cd]" /><div className="mt-3 h-4 w-full animate-pulse rounded bg-[#f7ecdc]" /><div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-[#f7ecdc]" /><div className="mt-5 h-11 animate-pulse rounded-xl bg-[#f6e5cb]" /></div>)}
          </div>
        ) : <>
          {results.length === 0 && <p className="mt-4 rounded-xl border border-[#ead8b8] bg-white p-4 text-sm text-[#65584b]">{language === 'kn' ? 'ಯಾವುದೇ ಪೂಜೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಬೇರೆ ಪದಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.' : 'No pujas found. Try a different search.'}</p>}
          <div className="mt-4 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5">
            {results.map((puja) => <PujaCard key={puja.id} puja={puja}
              slot={now === null ? null : nextSlot(puja.schedule, now)}
              showPay={payEnabled && detailFlag(puja.details, 'allow_pay', true)}
              showWhatsapp={whatsappEnabled && detailFlag(puja.details, 'allow_whatsapp', true)}
              onBook={(mode) => setSelected({ puja, mode })} />)}
          </div>
        </>}
      </section>
    </main>
    <SiteFooter />
    {selected && <BookingModal key={`${selected.puja.id}-${selected.mode}`} puja={selected.puja} mode={selected.mode} onClose={() => setSelected(null)} />}
  </div>;
}
