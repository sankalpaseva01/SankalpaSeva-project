'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays, Clock, Home, Landmark, MapPin, Menu, MessageCircle, ShoppingCart, UserRound, Users, X } from 'lucide-react';
import { useCart } from '../cart-provider';
import { LanguageSwitch, useLanguage } from '../language-provider';
import { pandits, type Pandit } from './pandit-data';
import ListingSearch, { matchesSearch } from '../listing-search';

const copy = {
  en: {
    home: 'Home', temples: 'Temple Sevas', pandits: 'Pandits', about: 'About', contact: 'Contact',
    title: 'Pandit Booking', intro: 'Find a Pandit for your sacred rituals and request a booking for your preferred date.',
    list: 'Explore Pandits', village: 'Village', taluk: 'Taluk', from: 'From', experience: 'Years Experience',
    book: 'Book Pandit', date: 'Preferred Date', details: 'Puja / Ritual Details',
    placeholder: 'For example, Housewarming / Gruhapravesha, Naga Tambila, Satyanarayana Puja…',
    confirm: 'Confirm via WhatsApp', close: 'Close booking', menu: 'Toggle navigation', cart: 'Shopping cart',
    note: 'Your request will open in WhatsApp for you to send to our team.',
    tagline: 'Book Pujas Online', rights: '© 2026 SankalpSeva. All rights reserved.',
  },
  kn: {
    home: 'ಮುಖಪುಟ', temples: 'ದೇವಾಲಯ ಸೇವೆಗಳು', pandits: 'ಪಂಡಿತರು', about: 'ನಮ್ಮ ಬಗ್ಗೆ', contact: 'ಸಂಪರ್ಕ',
    title: 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್', intro: 'ನಿಮ್ಮ ಪವಿತ್ರ ಆಚರಣೆಗಳಿಗೆ ಪಂಡಿತರನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಇಷ್ಟದ ದಿನಾಂಕಕ್ಕೆ ಬುಕ್ಕಿಂಗ್ ವಿನಂತಿಸಿ.',
    list: 'ಪಂಡಿತರನ್ನು ನೋಡಿ', village: 'ಗ್ರಾಮ', taluk: 'ತಾಲೂಕು', from: 'ಇವರ ಸ್ಥಳ', experience: 'ವರ್ಷಗಳ ಅನುಭವ',
    book: 'ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಿ', date: 'ಆದ್ಯತೆಯ ದಿನಾಂಕ', details: 'ಪೂಜೆ / ಆಚರಣೆಯ ವಿವರಗಳು',
    placeholder: 'ಉದಾಹರಣೆಗೆ ಗೃಹಪ್ರವೇಶ, ನಾಗ ತಂಬಿಲ, ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ…',
    confirm: 'WhatsApp ಮೂಲಕ ದೃಢೀಕರಿಸಿ', close: 'ಬುಕ್ಕಿಂಗ್ ಮುಚ್ಚಿ', menu: 'ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ ಅಥವಾ ಮುಚ್ಚಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್',
    note: 'ನಮ್ಮ ತಂಡಕ್ಕೆ ಕಳುಹಿಸಲು ನಿಮ್ಮ ವಿನಂತಿ WhatsApp ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ.',
    tagline: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', rights: '© 2026 ಸಂಕಲ್ಪಸೇವಾ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
  },
} as const;

const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '918970904325').replace(/\D/g, '');

function localDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function Header() {
  const { language } = useLanguage();
  const { count, openCart } = useCart();
  const t = copy[language];
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: '/', label: t.home, icon: Home },
    { href: '/temple-sevas', label: t.temples, icon: Landmark },
    { href: '/pandit-booking', label: t.pandits, icon: Users },
    { href: '/#about', label: t.about, icon: UserRound },
  ];
  return <header className="mobile-header-bg border-b border-[#e9d6b4] shadow-warm">
    <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-4 sm:px-8 lg:px-12">
      <Link href="/" aria-label={t.home} className="shrink-0">
        <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={80} height={80} priority className="h-14 w-14 object-contain sm:h-20 sm:w-20" />
      </Link>
      <nav aria-label={t.pandits} className="hidden items-center gap-1 rounded-2xl border border-[#f1e8d8] bg-[#fffaf1] p-1.5 md:flex">
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={href === '/pandit-booking' ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${href === '/pandit-booking' ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200' : 'text-[#65584b] hover:bg-white hover:text-saffron'}`}>
          <Icon size={16} aria-hidden="true" />{label}
        </Link>)}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <LanguageSwitch compact />
        <button type="button" onClick={openCart} aria-label={t.cart} className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] hover:text-saffron">
          <ShoppingCart size={18} />{count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-saffron px-1.5 text-[10px] font-bold text-white">{count}</span>}
        </button>
        <button type="button" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] md:hidden">
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {menuOpen && <nav className="grid w-full gap-1 rounded-2xl bg-[#fffaf1] p-2 md:hidden">
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={href === '/pandit-booking' ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${href === '/pandit-booking' ? 'bg-[#ffead0] text-[#a4550e]' : 'text-[#65584b]'}`}><Icon size={17} />{label}</Link>)}
      </nav>}
    </div>
  </header>;
}

function BookingModal({ pandit, onClose }: { pandit: Pandit; onClose: () => void }) {
  const { language } = useLanguage();
  const t = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const [date, setDate] = useState('');
  const [details, setDetails] = useState('');
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(localDateKey(new Date()));
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!date || date < localDateKey(new Date())) return;
    const message = language === 'kn'
      ? `ನಮಸ್ಕಾರ, ${pandit.village.kn}, ${pandit.taluk.kn} ನ ${pandit.name.kn} ಅವರನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.\nದಿನಾಂಕ: ${date}\nಪೂಜೆ / ಆಚರಣೆಯ ವಿವರಗಳು: ${details.trim() || 'ನಂತರ ತಿಳಿಸುತ್ತೇನೆ'}\nಈ ದಿನಾಂಕ ಮತ್ತು ಸಮಯಕ್ಕೆ ಲಭ್ಯತೆಯನ್ನು ದೃಢೀಕರಿಸಬಹುದೇ?`
      : `Namaskara, I would like to book ${pandit.name.en} from ${pandit.village.en}, ${pandit.taluk.en}.\nRequested date: ${date}\nPuja / Ritual details: ${details.trim() || 'To be shared'}\nPlease confirm availability for this date and time.`;
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  }

  return <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-labelledby="booking-modal-title"
    className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-3xl border border-[#ead8b8] bg-[#fffaf2] p-0 text-ink shadow-2xl backdrop:bg-[#1f1a17]/50">
    <div className="p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#ffefcf] text-[#a4550e]"><UserRound size={23} /></span>
          <h2 id="booking-modal-title" className="mt-3 font-serif text-2xl font-bold text-[#3f2f20]">{pandit.name[language]}</h2>
          <p className="mt-1 text-sm text-[#65584b]">{t.from} {pandit.village[language]}, {pandit.taluk[language]}</p>
          <p className="mt-1 text-sm font-semibold text-[#9a5a12]">{pandit.experience}+ {t.experience}</p>
        </div>
        <button type="button" onClick={onClose} aria-label={t.close} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#ead8b8] bg-white text-[#65584b] hover:text-saffron"><X size={19} /></button>
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4 border-t border-[#eedfc6] pt-5">
        <div>
          <label htmlFor="preferred-date" className="mb-1.5 block text-sm font-bold text-[#3f2f20]">{t.date} <span className="text-[#b45309]">*</span></label>
          <input id="preferred-date" type="date" required min={today || undefined} value={date} onChange={(event) => setDate(event.target.value)}
            className="min-h-12 w-full rounded-xl border border-[#e5d3b4] bg-white px-3 text-base outline-none focus:ring-2 focus:ring-[#f7ad52]" />
        </div>
        <div>
          <label htmlFor="ritual-details" className="mb-1.5 block text-sm font-bold text-[#3f2f20]">{t.details}</label>
          <textarea id="ritual-details" rows={4} value={details} onChange={(event) => setDetails(event.target.value)} placeholder={t.placeholder}
            className="w-full resize-y rounded-xl border border-[#e5d3b4] bg-white p-3 text-base outline-none placeholder:text-sm placeholder:text-[#9a8c7c] focus:ring-2 focus:ring-[#f7ad52]" />
        </div>
        <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-3 font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
          <MessageCircle size={19} />{t.confirm}
        </button>
        <p className="text-center text-xs leading-relaxed text-[#7a6a57]">{t.note}</p>
      </form>
    </div>
  </dialog>;
}

export default function PanditBooking() {
  const { language } = useLanguage();
  const t = copy[language];
  const [selected, setSelected] = useState<Pandit | null>(null);
  const [query, setQuery] = useState('');
  const results = pandits.filter((pandit) => matchesSearch(query, [
    pandit.name.en, pandit.name.kn, pandit.village.en, pandit.village.kn,
    pandit.taluk.en, pandit.taluk.kn, pandit.experience,
  ]));
  return <div className="flex min-h-screen flex-col">
    <Header />
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-8 sm:py-8 lg:px-12">
      <section className="rounded-3xl border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] p-5 shadow-warm sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#ffebc8] text-[#ad641b]"><Users size={24} /></span>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#3f2f20] sm:text-4xl">{t.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#65584b] sm:text-base">{t.intro}</p>
      </section>
      <section aria-labelledby="pandit-list-heading" className="mt-7 sm:mt-10">
        <h2 id="pandit-list-heading" className="font-serif text-2xl font-bold text-[#3f2f20]">{t.list}</h2>
        <div className="mt-4 max-w-2xl"><ListingSearch kind="pandits" query={query} onSearch={setQuery} /></div>
        {query && <p role="status" className="mt-3 text-sm text-[#65584b]">{language === 'kn' ? `${results.length} ಪಂಡಿತರು ಕಂಡುಬಂದಿದ್ದಾರೆ` : `${results.length} Pandits found`}</p>}
        {results.length === 0 && <p className="mt-4 rounded-xl border border-[#ead8b8] bg-white p-4 text-sm text-[#65584b]">{language === 'kn' ? 'ಯಾವುದೇ ಪಂಡಿತರು ಕಂಡುಬಂದಿಲ್ಲ. ಬೇರೆ ಪದಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.' : 'No Pandits found. Try a different search.'}</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          {results.map((pandit) => <article key={pandit.id} className="flex flex-col rounded-2xl border border-[#f0e1c8] bg-white p-5 shadow-[0_6px_18px_rgba(120,75,15,.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(120,75,15,.13)]">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff0d5] text-[#ad641b]"><UserRound size={23} /></span>
              <h3 className="font-serif text-xl font-bold leading-tight text-[#3f2f20]">{pandit.name[language]}</h3>
            </div>
            <dl className="mt-4 space-y-2 text-sm text-[#65584b]">
              <div className="flex items-center gap-2"><MapPin size={16} className="shrink-0 text-[#b76a14]" /><dt className="font-semibold">{t.village}</dt><dd>{pandit.village[language]}</dd></div>
              <div className="flex items-center gap-2"><Landmark size={16} className="shrink-0 text-[#b76a14]" /><dt className="font-semibold">{t.taluk}</dt><dd>{pandit.taluk[language]}</dd></div>
              <div className="flex items-center gap-2"><Clock size={16} className="shrink-0 text-[#b76a14]" /><dd>{pandit.experience}+ {t.experience}</dd></div>
            </dl>
            <button type="button" onClick={() => setSelected(pandit)} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105">
              <CalendarDays size={17} />{t.book}
            </button>
          </article>)}
        </div>
      </section>
    </main>
    <footer className="mx-auto mt-5 w-full max-w-[1440px] border-t border-[#eedfc6] px-4 py-6 sm:px-8 lg:px-12">
      <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
        <div className="flex items-center gap-3">
          <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={48} height={48} className="h-12 w-12 object-contain" />
          <div><p className="font-serif text-xl font-bold text-[#8c4f17]">SankalpSeva</p><p className="text-xs text-[#8a7a68]">{t.tagline}</p></div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-[#6d5740]">
          <Link href="/">{t.home}</Link><Link href="/temple-sevas">{t.temples}</Link><Link href="/pandit-booking">{t.pandits}</Link><Link href="/#about">{t.about}</Link><Link href="/#contact">{t.contact}</Link>
        </nav>
      </div>
      <p className="mt-4 text-center text-xs text-[#a08d76] lg:text-left">{t.rights}</p>
    </footer>
    {selected && <BookingModal key={selected.id} pandit={selected} onClose={() => setSelected(null)} />}
  </div>;
}
