'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { CalendarDays, ChevronDown, Flame, MessageCircle, Radio, ReceiptText, Sparkles, X } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../site-chrome';
import { useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import type { OnlinePuja } from './puja-data';
import UpcomingBanner, { nextSlot, type UpcomingSlot } from './upcoming-slot';
import ListingSearch, { matchesSearch } from '../listing-search';
import SiteBanners from '../site-banners';

const labels = {
  en: {
    title: 'Live Online Pujas & Homas — Sacred Rituals, From Anywhere',
    intro: 'Book authentic Vedic pujas and homas performed live online in your name and gotra. Join from the comfort of your home—everything is conducted online, and all confirmations, updates, and receipts are shared digitally.',
    badge: '100% Online Process • Live Participation • Digital Updates & Receipt',
    catalogue: 'Explore Online Pujas', details: 'View Details', less: 'Hide Details', benefits: 'Traditional benefits',
    process: 'How it works online', duration: 'Approximate duration', digital: 'Shared digitally',
    pay: 'Pay & Book', booking: 'Complete your booking', close: 'Close booking',
    name: 'Devotee name', phone: 'Phone number', gotra: 'Gotra', rashi: 'Rashi', nakshatra: 'Nakshatra',
    optional: 'If known', fee: 'Ticket fee (2%)', total: 'Total',
    price: 'Puja price', continue: 'Continue to WhatsApp', paymentNote: 'Send your details on WhatsApp to confirm the slot and receive payment instructions.',
    phoneError: 'Enter a valid phone number with 10–15 digits.',
    note: 'The puja is conducted online. Confirmations, updates and your digital receipt are shared via WhatsApp.',
  },
  kn: {
    title: 'ಲೈವ್ ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು ಮತ್ತು ಹೋಮಗಳು — ಎಲ್ಲಿಂದಲಾದರೂ ಪವಿತ್ರ ಆಚರಣೆಗಳು',
    intro: 'ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ಗೋತ್ರದಲ್ಲಿ ಲೈವ್ ಆಗಿ ನಡೆಯುವ ವೈದಿಕ ಪೂಜೆಗಳು ಮತ್ತು ಹೋಮಗಳನ್ನು ಬುಕ್ ಮಾಡಿ. ಮನೆಯಲ್ಲೇ ಭಾಗವಹಿಸಿ. ಎಲ್ಲ ಆಚರಣೆಗಳು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತವೆ ಮತ್ತು ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಹಾಗೂ ರಸೀದಿಗಳನ್ನು ಡಿಜಿಟಲ್ ರೂಪದಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.',
    badge: '100% ಆನ್‌ಲೈನ್ ಪ್ರಕ್ರಿಯೆ • ಲೈವ್ ಭಾಗವಹಿಸುವಿಕೆ • ಡಿಜಿಟಲ್ ಮಾಹಿತಿ ಮತ್ತು ರಸೀದಿ',
    catalogue: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳನ್ನು ನೋಡಿ', details: 'ವಿವರಗಳನ್ನು ನೋಡಿ', less: 'ವಿವರಗಳನ್ನು ಮುಚ್ಚಿ', benefits: 'ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರಯೋಜನಗಳು',
    process: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಯ ಕ್ರಮ', duration: 'ಅಂದಾಜು ಅವಧಿ', digital: 'ಡಿಜಿಟಲ್ ಮೂಲಕ ಹಂಚಿಕೆ',
    pay: 'ಪಾವತಿಸಿ ಬುಕ್ ಮಾಡಿ', booking: 'ಬುಕ್ಕಿಂಗ್ ಪೂರ್ಣಗೊಳಿಸಿ', close: 'ಬುಕ್ಕಿಂಗ್ ಮುಚ್ಚಿ',
    name: 'ಭಕ್ತರ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ', gotra: 'ಗೋತ್ರ', rashi: 'ರಾಶಿ', nakshatra: 'ನಕ್ಷತ್ರ',
    optional: 'ತಿಳಿದಿದ್ದರೆ', fee: 'ಟಿಕೆಟ್ ಶುಲ್ಕ (2%)', total: 'ಒಟ್ಟು',
    price: 'ಪೂಜೆಯ ಬೆಲೆ', continue: 'WhatsApp ಗೆ ಮುಂದುವರಿಯಿರಿ', paymentNote: 'ದಿನಾಂಕ ದೃಢೀಕರಿಸಲು ಮತ್ತು ಪಾವತಿ ಸೂಚನೆಗಳನ್ನು ಪಡೆಯಲು ನಿಮ್ಮ ವಿವರಗಳನ್ನು WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ.',
    phoneError: '10–15 ಅಂಕಿಗಳ ಮಾನ್ಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.',
    note: 'ಪೂಜೆ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ನಡೆಯುತ್ತದೆ. ದೃಢೀಕರಣ, ಮಾಹಿತಿ ಮತ್ತು ಡಿಜಿಟಲ್ ರಸೀದಿಯನ್ನು WhatsApp ಮೂಲಕ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ.',
  },
} as const;

const ticketFee = (price: number) => Math.round(price * 2) / 100;
const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function BookingActions({ onBook }: { onBook: () => void }) {
  const { language } = useLanguage();
  const t = labels[language];
  return <div>
    <button type="button" onClick={onBook}
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2 text-center text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
      <CalendarDays size={17} aria-hidden="true" />{t.pay}
    </button>
    <p className="mt-2.5 text-xs leading-relaxed text-[#766650]">{t.note}</p>
  </div>;
}

function PujaCard({ puja, onBook, slot }: { puja: OnlinePuja; onBook: () => void; slot: UpcomingSlot | null }) {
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
    <div className="flex flex-wrap items-start justify-between gap-2">
      <h3 className="font-serif text-xl font-bold leading-tight text-[#3f2f20]">{puja.name[language]}</h3>
      <span className="rounded-full bg-[#fff1d6] px-3 py-1 text-sm font-extrabold text-[#a4550e]">₹{puja.price.toLocaleString('en-IN')}</span>
    </div>
    <p className="mt-2 text-sm leading-relaxed text-[#65584b]">{puja.description[language]}</p>
    {hasDetails && <button type="button" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(!expanded)}
      className="my-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-1 text-sm font-bold text-[#a4550e] transition hover:text-saffron">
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
    <BookingActions onBook={onBook} />
  </article>;
}

function BookingModal({ puja, onClose }: { puja: OnlinePuja; onClose: () => void }) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const t = labels[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [phoneError, setPhoneError] = useState('');
  const fee = ticketFee(puja.price);
  const total = puja.price + fee;

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      setPhoneError(t.phoneError);
      (event.currentTarget.elements.namedItem('phone') as HTMLInputElement).focus();
      return;
    }
    if (!name) return;
    const value = (key: string) => String(form.get(key) || '').trim() || 'Not provided';
    const message = [
      'Namaskara, I would like to pay and book an online puja.',
      `Puja: ${puja.name.en}`,
      `Devotee name: ${name}`,
      `Phone: ${phone}`,
      `Gotra: ${value('gotra')}`,
      `Rashi: ${value('rashi')}`,
      `Nakshatra: ${value('nakshatra')}`,
      `Puja price: ${rupees(puja.price)}`,
      `Ticket fee (2%): ${rupees(fee)}`,
      `Total: ${rupees(total)}`,
      'Please confirm the live slot and share payment instructions.',
    ].join('\n');
    window.open(`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  const inputClass = 'min-h-11 w-full rounded-xl border border-[#e5d3b4] bg-white px-3 text-base text-[#3f2f20] outline-none focus:border-[#d99b42] focus:ring-2 focus:ring-[#ffd69b]/60';
  const fields = [
    { key: 'name', label: t.name, required: true, type: 'text', autoComplete: 'name' },
    { key: 'phone', label: t.phone, required: true, type: 'tel', autoComplete: 'tel' },
    { key: 'gotra', label: t.gotra, required: false, type: 'text' },
    { key: 'rashi', label: t.rashi, required: false, type: 'text' },
    { key: 'nakshatra', label: t.nakshatra, required: false, type: 'text' },
  ];
  return <dialog ref={dialog} aria-labelledby="booking-title" onCancel={(event) => { event.preventDefault(); onClose(); }}
    className="m-auto max-h-[92dvh] w-[calc(100%_-_1.5rem)] max-w-lg overflow-y-auto rounded-[24px] border border-[#ead8b8] bg-[#fffaf2] p-0 text-ink shadow-2xl backdrop:bg-[#1f1a17]/55 backdrop:backdrop-blur-[2px]">
    <div className="p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#ffebc8] text-[#ad641b]"><Flame size={21} aria-hidden="true" /></span>
          <h2 id="booking-title" className="mt-2 font-serif text-2xl font-bold text-[#3f2f20]">{t.booking}</h2>
          <p className="mt-1 text-sm font-semibold text-[#a4550e]">{puja.name[language]}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#ead8b8] bg-white text-[#65584b] hover:text-saffron"><X size={19} /></button>
      </div>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((field) => <label key={field.key} className={`block text-sm font-semibold text-[#4c3927] ${field.key === 'name' || field.key === 'phone' ? 'sm:col-span-2' : ''}`}>
            <span className="mb-1.5 block">{field.label} {field.required ? <span className="text-[#b45309]">*</span> : <span className="text-xs font-normal text-[#806f5b]">({t.optional})</span>}</span>
            <input name={field.key} type={field.type} required={field.required} autoComplete={field.autoComplete} className={inputClass}
              onChange={field.key === 'phone' ? () => setPhoneError('') : undefined}
              aria-describedby={field.key === 'phone' && phoneError ? 'phone-error' : undefined}
              aria-invalid={field.key === 'phone' && phoneError ? true : undefined} />
            {field.key === 'phone' && phoneError && <span id="phone-error" role="alert" className="mt-1 block text-xs text-red-700">{phoneError}</span>}
          </label>)}
        </div>
        <div className="rounded-2xl border border-[#eed9b5] bg-gradient-to-b from-white to-[#fff1d9] p-4">
          <dl className="space-y-2 text-sm text-[#65584b]">
            <div className="flex justify-between gap-3"><dt>{t.price}</dt><dd className="font-semibold">{rupees(puja.price)}</dd></div>
            <div className="flex justify-between gap-3"><dt>{t.fee}</dt><dd className="font-semibold">{rupees(fee)}</dd></div>
            <div className="flex justify-between gap-3 border-t border-[#e8d2ac] pt-2 text-base font-bold text-[#8c4f17]"><dt>{t.total}</dt><dd>{rupees(total)}</dd></div>
          </dl>
        </div>
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
          <MessageCircle size={18} aria-hidden="true" />{t.continue}
        </button>
        <p className="text-center text-xs leading-relaxed text-[#766650]">{t.paymentNote}</p>
      </form>
    </div>
  </dialog>;
}

export default function OnlinePujas() {
  const { language } = useLanguage();
  const t = labels[language];
  const { onlinePujas, loading } = useSiteData();
  const [selected, setSelected] = useState<OnlinePuja | null>(null);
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
            {results.map((puja) => <PujaCard key={puja.id} puja={puja} slot={now === null ? null : nextSlot(puja.schedule, now)} onBook={() => setSelected(puja)} />)}
          </div>
        </>}
      </section>
    </main>
    <SiteFooter />
    {selected && <BookingModal key={selected.id} puja={selected} onClose={() => setSelected(null)} />}
  </div>;
}
