'use client';

import { SiteFooter, SiteHeader } from '../site-chrome';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  CalendarDays, CheckCircle2, Clock, Landmark, MapPin, MessageCircle, Search, Sparkles, UserRound, Users, X,
} from 'lucide-react';
import { useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import { localized } from '../../lib/site-defaults';
import ListingSearch, { matchesSearch } from '../listing-search';
import type { Pandit, PanditService } from './pandit-data';
import { submitBookingRequest } from '../../lib/supabase/services';

const copy = {
  en: {
    home: 'Home', title: 'Pandit Booking',
    intro: 'Find trusted pandits in and around your village for your family’s special occasions.',
    list: 'Explore Pandits', serviceTitle: 'Puja Services',
    serviceIntro: 'Choose a service, then book a pandit or send your request on WhatsApp.',
    book: 'Book Pandit', request: 'Request Service', village: 'Village', taluk: 'Taluk',
    experience: 'Years Experience', years: 'years experience', date: 'Preferred Date',
    seva: 'Service / Seva', name: 'Your Name', phone: 'Phone Number', nakshatra: 'Nakshatra',
    rashi: 'Rashi', gotra: 'Gotra', pada: 'Pada', purpose: 'Purpose / Occasion',
    family: 'Family details (optional)', details: 'Puja / Ritual Details',
    placeholder: 'For example, Housewarming / Gruhapravesha, Naga Tambila, Satyanarayana Puja…',
    confirm: 'Save booking request', whatsapp: 'Send on WhatsApp', saving: 'Saving…',
    savedTitle: 'Booking request saved',
    saved: 'Your request has been saved. Our team can follow up from the admin panel.',
    reference: 'Reference', close: 'Close booking', none: 'No Pandits found. Try a different search.',
    noServices: 'No services available right now.', serviceAny: 'General pandit booking',
    phoneHint: '10–15 digits', invalidPhone: 'Enter a valid phone number (10–15 digits).',
    required: 'Please fill the required fields.', dateRequired: 'Please choose a preferred date.',
    panditLabel: 'Pandit', serviceLabel: 'Service', from: 'From',
    note: 'Your request is saved for our team. If WhatsApp booking is enabled, you can also send it to us on WhatsApp.',
    panditCount: (count: number) => `${count} Pandits found`,
  },
  kn: {
    home: 'ಮುಖಪುಟ', title: 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್',
    intro: 'ನಿಮ್ಮ ಕುಟುಂಬದ ವಿಶೇಷ ಸಂದರ್ಭಗಳಿಗಾಗಿ ನಿಮ್ಮ ಹಳ್ಳಿ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ವಿಶ್ವಾಸಾರ್ಹ ಪಂಡಿತರನ್ನು ಹುಡುಕಿ.',
    list: 'ಪಂಡಿತರನ್ನು ನೋಡಿ', serviceTitle: 'ಪೂಜಾ ಸೇವೆಗಳು',
    serviceIntro: 'ಸೇವೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ನಂತರ ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಿ ಅಥವಾ WhatsApp ಮೂಲಕ ನಿಮ್ಮ ವಿನಂತಿ ಕಳುಹಿಸಿ.',
    book: 'ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಿ', request: 'ಸೇವೆ ವಿನಂತಿಸಿ', village: 'ಗ್ರಾಮ', taluk: 'ತಾಲೂಕು',
    experience: 'ವರ್ಷಗಳ ಅನುಭವ', years: 'ವರ್ಷಗಳ ಅನುಭವ', date: 'ಆದ್ಯತೆಯ ದಿನಾಂಕ',
    seva: 'ಸೇವೆ / ಪೂಜೆ', name: 'ನಿಮ್ಮ ಹೆಸರು', phone: 'ಫೋನ್ ಸಂಖ್ಯೆ', nakshatra: 'ನಕ್ಷತ್ರ',
    rashi: 'ರಾಶಿ', gotra: 'ಗೋತ್ರ', pada: 'ಪಾದ', purpose: 'ಉದ್ದೇಶ / ಸಂದರ್ಭ',
    family: 'ಕುಟುಂಬದ ವಿವರಗಳು (ಐಚ್ಛಿಕ)', details: 'ಪೂಜೆ / ಆಚರಣೆಯ ವಿವರಗಳು',
    placeholder: 'ಉದಾಹರಣೆಗೆ ಗೃಹಪ್ರವೇಶ, ನಾಗ ತಂಬಿಲ, ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ…',
    confirm: 'ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿ ಉಳಿಸಿ', whatsapp: 'WhatsApp ಮೂಲಕ ಕಳುಹಿಸಿ', saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…',
    savedTitle: 'ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿ ಉಳಿಸಲಾಗಿದೆ',
    saved: 'ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ. ನಮ್ಮ ತಂಡ ಅಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್‌ನಿಂದ ಮುಂದಿನ ಕ್ರಮಕ್ಕಾಗಿ ಸಂಪರ್ಕಿಸಬಹುದು.',
    reference: 'ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ', close: 'ಬುಕ್ಕಿಂಗ್ ಮುಚ್ಚಿ', none: 'ಯಾವುದೇ ಪಂಡಿತರು ಕಂಡುಬಂದಿಲ್ಲ. ಬೇರೆ ಪದಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
    noServices: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಸೇವೆಗಳು ಲಭ್ಯವಿಲ್ಲ.', serviceAny: 'ಸಾಮಾನ್ಯ ಪಂಡಿತ ಬುಕ್ಕಿಂಗ್',
    phoneHint: '10–15 ಅಂಕಿಗಳು', invalidPhone: 'ಮಾನ್ಯವಾದ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ (10–15 ಅಂಕಿಗಳು).',
    required: 'ಅಗತ್ಯವಿರುವ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.', dateRequired: 'ಆದ್ಯತೆಯ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
    panditLabel: 'ಪಂಡಿತ', serviceLabel: 'ಸೇವೆ', from: 'ಇವರ ಸ್ಥಳ',
    note: 'ನಿಮ್ಮ ವಿನಂತಿ ನಮ್ಮ ತಂಡಕ್ಕೆ ಉಳಿಸಲಾಗಿದೆ. WhatsApp ಬುಕ್ಕಿಂಗ್ ಸಕ್ರಿಯವಾಗಿದ್ದರೆ, ಅದನ್ನು WhatsApp ಮೂಲಕವೂ ಕಳುಹಿಸಬಹುದು.',
    panditCount: (count: number) => `${count} ಪಂಡಿತರು ಕಂಡುಬಂದಿದ್ದಾರೆ`,
  },
} as const;

function digits(value: string) { return value.replace(/\D/g, ''); }
function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

type BookingTarget = { pandit?: Pandit; service?: PanditService };

function BookingModal({ target, services, onClose }: { target: BookingTarget; services: PanditService[]; onClose: () => void }) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [today, setToday] = useState('');
  const [date, setDate] = useState('');
  const [serviceId, setServiceId] = useState(target.service?.id || '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nakshatra, setNakshatra] = useState('');
  const [rashi, setRashi] = useState('');
  const [gotra, setGotra] = useState('');
  const [pada, setPada] = useState('');
  const [purpose, setPurpose] = useState('');
  const [family, setFamily] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reference, setReference] = useState('');

  useEffect(() => {
    setToday(localDateKey(new Date()));
    const element = dialog.current;
    element?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const selectedService = services.find((item) => item.id === serviceId) || target.service || null;
  const panditName = target.pandit ? localized(target.pandit.name.en, target.pandit.name.kn, language) : '';
  const serviceName = selectedService ? localized(selectedService.name.en, selectedService.name.kn, language) : t.serviceAny;
  const whatsappNumber = digits(settings.whatsappNumber || '918970904325');
  const canWhatsapp = settings.enableWhatsappBooking !== false && whatsappNumber.length >= 10;

  const buildMessage = () => {
    const lines = [
      localized(settings.panditMessageEn, settings.panditMessageKn, language) || (language === 'kn' ? 'ನಮಸ್ಕಾರ, ಪೂಜೆಗಾಗಿ ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.' : 'Namaskara, I would like to book a pandit for a puja.'),
      panditName ? `${t.panditLabel}: ${panditName}` : '',
      `${t.seva}: ${serviceName}`,
      `${t.date}: ${date}`,
      `${t.name}: ${name.trim()}`,
      phone.trim() ? `${t.phone}: ${phone.trim()}` : '',
      nakshatra.trim() ? `${t.nakshatra}: ${nakshatra.trim()}` : '',
      rashi.trim() ? `${t.rashi}: ${rashi.trim()}` : '',
      gotra.trim() ? `${t.gotra}: ${gotra.trim()}` : '',
      pada.trim() ? `${t.pada}: ${pada.trim()}` : '',
      purpose.trim() ? `${t.purpose}: ${purpose.trim()}` : '',
      family.trim() ? `${t.family}: ${family.trim()}` : '',
      details.trim() ? `${t.details}: ${details.trim()}` : '',
      reference ? `${t.reference}: ${reference}` : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const validate = () => {
    if (!name.trim() || !date) return t.required;
    if (today && date < today) return t.dateRequired;
    if (phone.trim() && !/^[0-9+\-\s()]{10,18}$/.test(phone.trim())) return t.invalidPhone;
    return '';
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validate();
    if (message) { setError(message); return; }
    setError('');
    setBusy(true);
    try {
      const row = await submitBookingRequest({
        source: 'pandit',
        itemSlug: target.pandit?.id || selectedService?.id || 'pandit-booking',
        itemName: panditName || serviceName,
        seva: serviceName,
        name,
        phone,
        preferredDate: date,
        nakshatra,
        rashi,
        gotra,
        pada,
        purpose,
        familyDetails: family,
        details: { pandit: panditName, serviceId: selectedService?.id || '', notes: details.trim(), language },
        amount: selectedService?.price || 0,
      });
      setReference(row.reference || '');
      setSaved(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save the booking request.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'min-h-11 w-full rounded-xl border border-[#e5d3b4] bg-white px-3 text-base text-[#3f2f20] outline-none focus:border-[#de9a3a] focus:ring-2 focus:ring-[#f7ad52]/50';
  const labelClass = 'mb-1.5 block text-sm font-bold text-[#3f2f20]';

  return <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="booking-modal-title"
    className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-xl overflow-y-auto rounded-3xl border border-[#ead8b8] bg-[#fffaf2] p-0 text-ink shadow-2xl backdrop:bg-[#1f1a17]/55 backdrop:backdrop-blur-[2px]">
    <div className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#ffefcf] text-[#a4550e]"><UserRound size={23} aria-hidden="true" /></span>
          <h2 id="booking-modal-title" className="mt-3 font-serif text-2xl font-bold text-[#3f2f20]">{panditName || serviceName}</h2>
          {panditName && target.pandit && <p className="mt-1 text-sm text-[#65584b]">{t.from} {localized(target.pandit.village.en, target.pandit.village.kn, language)}, {localized(target.pandit.taluk.en, target.pandit.taluk.kn, language)}</p>}
          {panditName && target.pandit && <p className="mt-1 text-sm font-semibold text-[#9a5a12]">{target.pandit.experience}+ {t.experience}</p>}
          {!panditName && selectedService && <p className="mt-1 text-sm font-semibold text-[#9a5a12]">₹{selectedService.price} · {t.serviceLabel}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label={t.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#ead8b8] bg-white text-[#65584b] hover:text-saffron"><X size={19} /></button>
      </div>

      {saved ? <div className="mt-5 border-t border-[#eedfc6] pt-5">
        <div className="rounded-2xl border border-[#cce6d3] bg-[#f3fbf5] p-5 text-center">
          <CheckCircle2 className="mx-auto text-[#2f8a52]" size={30} aria-hidden="true" />
          <h3 className="mt-3 font-serif text-xl font-bold text-[#24583a]">{t.savedTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4f6a59]">{t.saved}</p>
          {reference && <p className="mt-2 text-sm font-bold text-[#24583a]">{t.reference}: {reference}</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {canWhatsapp && <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage())}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#1f9d59] px-4 py-2.5 text-sm font-bold text-white"><MessageCircle size={16} aria-hidden="true" />{t.whatsapp}</a>}
            <button type="button" onClick={onClose} className="rounded-xl border border-[#d8e8dc] bg-white px-4 py-2.5 text-sm font-semibold text-[#4f6a59]">{t.close}</button>
          </div>
          <p className="mt-3 text-xs text-[#5f7869]">{t.note}</p>
        </div>
      </div> : <form onSubmit={onSubmit} className="mt-5 space-y-4 border-t border-[#eedfc6] pt-5">
        <div>
          <label htmlFor="booking-service" className={labelClass}>{t.seva}</label>
          <select id="booking-service" value={serviceId} onChange={(event) => setServiceId(event.target.value)} className={inputClass}>
            <option value="">{t.serviceAny}</option>
            {services.filter((item) => item.active !== false).map((item) => <option key={item.id} value={item.id}>{localized(item.name.en, item.name.kn, language)}{item.price ? ` · ₹${item.price}` : ''}</option>)}
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="booking-name" className={labelClass}>{t.name} <span className="text-[#b45309]">*</span></label>
            <input id="booking-name" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-phone" className={labelClass}>{t.phone}</label>
            <input id="booking-phone" value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder={t.phoneHint} className={inputClass} />
          </div>
          <div>
            <label htmlFor="preferred-date" className={labelClass}>{t.date} <span className="text-[#b45309]">*</span></label>
            <input id="preferred-date" type="date" required min={today || undefined} value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-purpose" className={labelClass}>{t.purpose}</label>
            <input id="booking-purpose" value={purpose} onChange={(event) => setPurpose(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-nakshatra" className={labelClass}>{t.nakshatra}</label>
            <input id="booking-nakshatra" value={nakshatra} onChange={(event) => setNakshatra(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-rashi" className={labelClass}>{t.rashi}</label>
            <input id="booking-rashi" value={rashi} onChange={(event) => setRashi(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-gotra" className={labelClass}>{t.gotra}</label>
            <input id="booking-gotra" value={gotra} onChange={(event) => setGotra(event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="booking-pada" className={labelClass}>{t.pada}</label>
            <input id="booking-pada" value={pada} onChange={(event) => setPada(event.target.value)} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="ritual-details" className={labelClass}>{t.details}</label>
          <textarea id="ritual-details" rows={4} value={details} onChange={(event) => setDetails(event.target.value)} placeholder={t.placeholder}
            className="w-full resize-y rounded-xl border border-[#e5d3b4] bg-white p-3 text-base outline-none placeholder:text-sm placeholder:text-[#9a8c7c] focus:border-[#de9a3a] focus:ring-2 focus:ring-[#f7ad52]/50" />
        </div>
        <div>
          <label htmlFor="booking-family" className={labelClass}>{t.family}</label>
          <textarea id="booking-family" rows={2} value={family} onChange={(event) => setFamily(event.target.value)} className="w-full resize-y rounded-xl border border-[#e5d3b4] bg-white p-3 text-base outline-none focus:border-[#de9a3a] focus:ring-2 focus:ring-[#f7ad52]/50" />
        </div>
        {error && <p role="alert" className="rounded-xl border border-[#f0c9c4] bg-[#fff4f2] px-3 py-2 text-sm font-semibold leading-relaxed text-[#a1261a]">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={busy} className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105 disabled:opacity-60">{busy ? t.saving : t.confirm}</button>
          {canWhatsapp && <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage())}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#bfe3cb] bg-[#eefaf1] px-4 py-3 text-sm font-bold text-[#1f6b3c]"><MessageCircle size={16} aria-hidden="true" />{t.whatsapp}</a>}
        </div>
        <p className="text-xs leading-relaxed text-[#7a6a57]">{t.note}</p>
      </form>}
    </div>
  </dialog>;
}

export default function PanditBooking() {
  const { pandits, panditServices, loading } = useSiteData();
  const { language } = useLanguage();
  const t = copy[language];
  const [selected, setSelected] = useState<BookingTarget | null>(null);
  const [query, setQuery] = useState('');

  const services = useMemo(
    () => panditServices.filter((item) => item.active !== false).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [panditServices],
  );
  const results = useMemo(() => pandits.filter((pandit) => matchesSearch(query, [
    pandit.name.en, pandit.name.kn, pandit.village.en, pandit.village.kn,
    pandit.taluk.en, pandit.taluk.kn, String(pandit.experience),
  ])), [pandits, query]);

  return <div className="flex min-h-screen flex-col bg-[#fffaf2]">
    <SiteHeader />
    <main data-testid="pandit-page" data-loading={loading ? 'true' : 'false'} aria-busy={loading || undefined} className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-8 sm:py-8 lg:px-12">
      <section className="rounded-3xl border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] p-5 shadow-warm sm:p-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7a5a33] hover:text-saffron">
          <Users size={16} aria-hidden="true" />{t.home}
        </Link>
        <span className="mt-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#ffebc8] text-[#ad641b]"><Users size={24} aria-hidden="true" /></span>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#3f2f20] sm:text-4xl">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#65584b] sm:text-base">{t.intro}</p>
      </section>

      <section aria-labelledby="pandit-services-heading" className="mt-7 rounded-3xl border border-[#ecd9b8] bg-white p-5 shadow-[0_10px_30px_rgba(90,58,18,.06)] sm:mt-10 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="pandit-services-heading" className="font-serif text-2xl font-bold text-[#3f2f20]">{t.serviceTitle}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#65584b]">{t.serviceIntro}</p>
          </div>
        </div>
        {services.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-[#e6d3b3] bg-[#fffdf9] px-4 py-6 text-sm text-[#65584b]">{t.noServices}</p>
          : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => <article key={service.id} className="flex flex-col rounded-2xl border border-[#f0e1c8] bg-[#fffdf9] p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff0d5] text-[#ad641b]"><Sparkles size={19} aria-hidden="true" /></span>
                  <h3 className="font-serif text-lg font-bold leading-tight text-[#3f2f20]">{localized(service.name.en, service.name.kn, language)}</h3>
                </div>
                <span className="shrink-0 rounded-full bg-[#fff1d6] px-3 py-1 text-sm font-extrabold text-[#a4550e]">₹{service.price}</span>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[#65584b]">{localized(service.description.en, service.description.kn, language)}</p>
              <button type="button" onClick={() => setSelected({ service })} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ead7b7] bg-white px-4 py-2.5 text-sm font-bold text-[#8a5518] transition hover:border-[#de9a3a] hover:text-saffron">
                <CalendarDays size={16} aria-hidden="true" />{t.request}
              </button>
            </article>)}
          </div>}
      </section>

      <section aria-labelledby="pandit-list-heading" className="mt-7 sm:mt-10">
        <h2 id="pandit-list-heading" className="font-serif text-2xl font-bold text-[#3f2f20]">{t.list}</h2>
        <div className="mt-4 max-w-2xl"><ListingSearch kind="pandits" query={query} onSearch={setQuery} /></div>
        {query && <p role="status" className="mt-3 text-sm text-[#65584b]">{t.panditCount(results.length)}</p>}
        {results.length === 0 && <p className="mt-4 rounded-xl border border-[#ead8b8] bg-white p-4 text-sm text-[#65584b]"><Search className="mr-2 inline text-[#c9a46a]" size={16} aria-hidden="true" />{t.none}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {results.map((pandit) => <article key={pandit.id} data-testid="pandit-card" className="flex flex-col rounded-2xl border border-[#f0e1c8] bg-white p-5 shadow-[0_6px_18px_rgba(120,75,15,.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(120,75,15,.13)]">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff0d5] text-[#ad641b]"><UserRound size={23} aria-hidden="true" /></span>
              <h3 className="font-serif text-xl font-bold leading-tight text-[#3f2f20]">{localized(pandit.name.en, pandit.name.kn, language)}</h3>
            </div>
            <dl className="mt-4 space-y-2 text-sm text-[#65584b]">
              <div className="flex items-center gap-2"><MapPin size={16} className="shrink-0 text-[#b76a14]" aria-hidden="true" /><dt className="font-semibold">{t.village}</dt><dd>{localized(pandit.village.en, pandit.village.kn, language)}</dd></div>
              <div className="flex items-center gap-2"><Landmark size={16} className="shrink-0 text-[#b76a14]" aria-hidden="true" /><dt className="font-semibold">{t.taluk}</dt><dd>{localized(pandit.taluk.en, pandit.taluk.kn, language)}</dd></div>
              <div className="flex items-center gap-2"><Clock size={16} className="shrink-0 text-[#b76a14]" aria-hidden="true" /><dd>{pandit.experience}+ {t.experience}</dd></div>
            </dl>
            <button type="button" onClick={() => setSelected({ pandit })} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
              <CalendarDays size={17} aria-hidden="true" />{t.book}
            </button>
          </article>)}
        </div>
      </section>
    </main>
    <SiteFooter />
    {selected && <BookingModal key={selected.pandit?.id || selected.service?.id || 'booking'} target={selected} services={services} onClose={() => setSelected(null)} />}
  </div>;
}
