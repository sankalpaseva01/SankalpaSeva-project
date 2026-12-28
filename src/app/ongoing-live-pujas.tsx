'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Clock, MessageCircle, Play, X } from 'lucide-react';
import { useLanguage } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { defaultSettings } from '../lib/site-defaults';

export type LivePujaStream = {
  id: string;
  featured?: boolean;
  templeEn: string;
  templeKn: string;
  pujaEn: string;
  pujaKn: string;
  subtitleEn: string;
  subtitleKn: string;
  viewers: string;
  duration?: string;
  image: string;
  youtubeId?: string;
};

const DEFAULT_STREAMS: LivePujaStream[] = [
  {
    id: 'kashi-maha-mrityunjaya',
    featured: true,
    templeEn: 'Kashi Vishwanath Temple',
    templeKn: 'ಕಾಶಿ ವಿಶ್ವನಾಥ ದೇವಾಲಯ',
    pujaEn: 'Maha Mrityunjaya Puja',
    pujaKn: 'ಮಹಾ ಮೃತ್ಯುಂಜಯ ಪೂಜೆ',
    subtitleEn: 'Book Sankalpa Live • Pandits chanting your name',
    subtitleKn: 'ಲೈವ್ ಸಂಕಲ್ಪ ಬುಕ್ ಮಾಡಿ • ನಿಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಪಂಡಿತರ ಪಾರಾಯಣ',
    viewers: '2.4K',
    duration: '01:24:10',
    image: '/images/hero-banner.png',
  },
  {
    id: 'tirupati-kalyanotsavam',
    templeEn: 'Tirupati Balaji',
    templeKn: 'ತಿರುಪತಿ ಬಾಲಾಜಿ',
    pujaEn: 'Kalyanotsavam Puja',
    pujaKn: 'ಕಲ್ಯಾಣೋತ್ಸವ ಪೂಜೆ',
    subtitleEn: 'Offer Archana & Prasad',
    subtitleKn: 'ಅರ್ಚನೆ ಮತ್ತು ಪ್ರಸಾದ ಸೇವೆ',
    viewers: '1.1K',
    image: '/images/temples/temple-1.webp',
  },
  {
    id: 'haridwar-ganga-rudrabhishek',
    templeEn: 'Haridwar',
    templeKn: 'ಹರಿದ್ವಾರ',
    pujaEn: 'Ganga Rudrabhishek',
    pujaKn: 'ಗಂಗಾ ರುದ್ರಾಭಿಷೇಕ',
    subtitleEn: 'Live Sankalpa Available',
    subtitleKn: 'ಲೈವ್ ಸಂಕಲ್ಪ ಲಭ್ಯವಿದೆ',
    viewers: '850',
    image: '/images/temples/temple-2.webp',
  },
];

function OrnamentalCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="M4 76V22C4 12 12 4 22 4h54" opacity="0.6" />
      <path d="M12 58c0-18 8-30 26-36" opacity="0.7" />
      <path d="M14 40c8-10 18-16 32-18" opacity="0.55" />
      <path d="M22 14c10 0 18 6 22 14" opacity="0.5" />
      <circle cx="22" cy="22" r="2.8" fill="currentColor" opacity="0.7" />
      <path d="M4 44c12 0 22-8 24-22" opacity="0.55" />
    </svg>
  );
}

function YouTubeMark() {
  return (
    <svg viewBox="0 0 24 18" className="h-3.5 w-5 shrink-0" aria-hidden="true">
      <rect width="24" height="18" rx="4.5" fill="#e62117" />
      <polygon points="10,5 16,9 10,13" fill="#ffffff" />
    </svg>
  );
}

function LiveStreamModal({ stream, onClose }: { stream: LivePujaStream; onClose: () => void }) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const kn = language === 'kn';
  const temple = kn ? stream.templeKn : stream.templeEn;
  const puja = kn ? stream.pujaKn : stream.pujaEn;
  const title = `${temple} • ${puja}`;
  const whatsappNumber = (settings.whatsappNumber || defaultSettings.whatsappNumber).replace(/\D/g, '');
  const message = kn
    ? `ನಮಸ್ಕಾರ! ${title} ಲೈವ್ ಪೂಜೆಯ YouTube ಲಿಂಕ್ ಮತ್ತು ಸಂಕಲ್ಪ ವಿವರಗಳನ್ನು ದಯವಿಟ್ಟು ಹಂಚಿಕೊಳ್ಳಿ.`
    : `Namaskara! Please share the YouTube Live link and sankalpa booking details for ${title}.`;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label={kn ? 'ಮುಚ್ಚಿ' : 'Close'}
        onClick={onClose}
        className="absolute inset-0 bg-[#1f1a17]/70 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid="live-stream-modal"
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-[#e6c993] bg-[#fffaf2] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#f0dfc2] bg-gradient-to-r from-[#fff8eb] to-[#ffefd3] px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e53935] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden="true" />
                {kn ? 'ಲೈವ್' : 'LIVE'}
              </span>
              <span className="text-xs font-semibold text-[#7a5b33]">
                {stream.viewers} {kn ? 'ವೀಕ್ಷಿಸುತ್ತಿದ್ದಾರೆ' : 'Watching'}
              </span>
            </div>
            <h3 className="mt-1 truncate font-serif text-base font-bold text-[#3f2810] sm:text-lg">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={kn ? 'ಲೈವ್ ವೀಡಿಯೊ ಮುಚ್ಚಿ' : 'Close live stream'}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e5cfa8] bg-white text-[#6a5238] transition hover:text-[#b45309]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-[#1a120a]">
          {stream.youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${encodeURIComponent(stream.youtubeId)}?autoplay=1&rel=0`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <>
              <Image
                src={stream.image}
                alt={title}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1f1307]/90 via-[#1f1307]/35 to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-white/20 ring-2 ring-white/60 backdrop-blur-sm">
                  <Play size={26} className="ml-0.5 fill-white text-white" aria-hidden="true" />
                </span>
                <p className="mt-3 max-w-md text-sm font-semibold leading-snug sm:text-base">
                  {kn
                    ? 'ಲೈವ್ ಸ್ಟ್ರೀಮ್ ಲಿಂಕ್ ಅನ್ನು WhatsApp ಮೂಲಕ ಪಡೆಯಿರಿ ಅಥವಾ ಆನ್‌ಲೈನ್ ಸಂಕಲ್ಪ ಬುಕ್ ಮಾಡಿ.'
                    : 'Request the active YouTube Live link on WhatsApp or book your Sankalpa online.'}
                </p>
                <p className="mt-1 text-xs text-[#ffe3b3]">
                  {kn ? 'ಮಾದರಿ ಮುನ್ನೋಟ · ಲೈವ್ ಲಿಂಕ್ ಸಂಪರ್ಕಿಸಿದ ತಕ್ಷಣ ಇಲ್ಲಿಯೇ ಪ್ರಸಾರವಾಗುತ್ತದೆ' : 'Preview card · Streams directly here once a YouTube Live ID is linked'}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2.5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <Link
            href="/online-pujas"
            onClick={onClose}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#9e5c0f] to-[#743e04] px-5 text-sm font-bold text-white shadow-sm transition hover:brightness-110"
          >
            {kn ? 'ಸಂಕಲ್ಪ ಲೈವ್ ಬುಕ್ ಮಾಡಿ' : 'Book Sankalpa Live'}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#bfe3cb] bg-[#eefaf1] px-5 text-sm font-bold text-[#1f6b3c] transition hover:bg-[#e1f5e7]"
          >
            <MessageCircle size={16} aria-hidden="true" />
            {kn ? 'WhatsApp ನಲ್ಲಿ ಲಿಂಕ್ ಪಡೆಯಿರಿ' : 'Get Live Link on WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function OngoingLivePujas({ streams = DEFAULT_STREAMS }: { streams?: LivePujaStream[] }) {
  const { language } = useLanguage();
  const kn = language === 'kn';
  const [activeStream, setActiveStream] = useState<LivePujaStream | null>(null);
  const [featured, ...others] = streams;

  return (
    <section
      id="ongoing-live-pujas"
      aria-labelledby="ongoing-live-pujas-heading"
      data-testid="ongoing-live-pujas"
      className="mx-auto max-w-[1440px] px-3 pt-6 md:px-8 md:pt-10 lg:px-12"
    >
      <div className="relative overflow-hidden rounded-[26px] border border-[#e6cfa2] bg-gradient-to-b from-[#fffdf7] via-[#fdf6e7] to-[#faf0da] px-4 py-6 shadow-[0_12px_34px_rgba(120,75,15,.10)] sm:px-7 sm:py-8 lg:px-10 lg:py-10">
        {/* Subtle ornamental gold corner flourishes */}
        <OrnamentalCorner className="pointer-events-none absolute left-2 top-2 h-12 w-12 text-[#c9973b] sm:left-3 sm:top-3 sm:h-16 sm:w-16" />
        <OrnamentalCorner className="pointer-events-none absolute right-2 top-2 h-12 w-12 rotate-90 text-[#c9973b] sm:right-3 sm:top-3 sm:h-16 sm:w-16" />
        <OrnamentalCorner className="pointer-events-none absolute bottom-2 right-2 h-12 w-12 rotate-180 text-[#c9973b] sm:bottom-3 sm:right-3 sm:h-16 sm:w-16" />
        <OrnamentalCorner className="pointer-events-none absolute bottom-2 left-2 h-12 w-12 -rotate-90 text-[#c9973b] sm:bottom-3 sm:left-3 sm:h-16 sm:w-16" />

        {/* Subtle warm marigold petal glow accents */}
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#ff9800]/15 blur-2xl" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-[#f59e0b]/15 blur-2xl" />
        <span aria-hidden="true" className="pointer-events-none absolute right-14 top-10 hidden h-2 w-4 rotate-[28deg] rounded-full bg-[#ff8c00]/65 sm:block" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-12 left-16 hidden h-2 w-4 -rotate-[22deg] rounded-full bg-[#ff9900]/60 sm:block" />

        {/* Top header */}
        <div className="relative text-center">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <h2
              id="ongoing-live-pujas-heading"
              className="font-serif text-[clamp(1.65rem,5vw,2.65rem)] font-bold leading-tight tracking-tight text-[#6d4206]"
            >
              {kn ? 'ನಡೆಯುತ್ತಿರುವ ಲೈವ್ ಪೂಜೆಗಳು' : 'Ongoing Live Pujas'}
            </h2>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e63935] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-[0_0_16px_rgba(230,57,53,0.45)] sm:text-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden="true" />
              {kn ? 'ಲೈವ್ ಇದೆ' : 'LIVE NOW'}
            </span>
          </div>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#4f3d28] sm:text-base">
            {kn
              ? 'ಪ್ರಸಿದ್ಧ ದೇವಾಲಯಗಳಲ್ಲಿ ಈಗ ನಡೆಯುತ್ತಿರುವ ಪವಿತ್ರ ಪೂಜೆಗಳನ್ನು ಲೈವ್ ಆಗಿ ವೀಕ್ಷಿಸಿ ಮತ್ತು ಭಾಗವಹಿಸಿ.'
              : 'Watch and participate in sacred rituals happening right now across authentic temples.'}
          </p>
          <div aria-hidden="true" className="mx-auto mt-3.5 flex w-44 items-center justify-center gap-2.5 text-[#c79a44]">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d4af65]" />
            <span className="h-2.5 w-2.5 rotate-45 border border-[#b4832c] bg-[#fffaf0]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d4af65]" />
          </div>
        </div>

        {/* YouTube Live helper pill aligned cleanly above right cards on desktop */}
        <div className="relative mt-5 flex justify-center lg:justify-end">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#e5d1ab] bg-[#fffbf2]/95 px-3.5 py-1.5 text-[11px] font-semibold text-[#5a4224] shadow-sm sm:text-xs">
            <YouTubeMark />
            <span>
              {kn
                ? 'YouTube Live ಮೂಲಕ ಪ್ರಸಾರ • ತಕ್ಷಣ ನಿಮ್ಮ ಪರದೆಯಲ್ಲಿ ವೀಕ್ಷಿಸಿ'
                : 'Streamed via YouTube Live • Watch instantly on your screen'}
            </span>
          </div>
        </div>

        {/* Cards Row */}
        <div className="relative mt-4 grid gap-4 lg:grid-cols-[1.85fr_1fr_1fr] lg:items-stretch lg:gap-5">
          {/* Card 1 — Featured Live */}
          {featured && (
            <article className="group flex flex-col rounded-[22px] border-2 border-[#e3c287] bg-[#fffcf6] p-3 shadow-[0_10px_28px_rgba(130,78,12,.14)] ring-1 ring-[#f3e1bc] transition hover:shadow-[0_14px_34px_rgba(130,78,12,.2)] sm:p-3.5">
              <button
                type="button"
                onClick={() => setActiveStream(featured)}
                aria-label={`${kn ? 'ಲೈವ್ ವೀಕ್ಷಿಸಿ' : 'Watch live'}: ${kn ? featured.templeKn : featured.templeEn} - ${kn ? featured.pujaKn : featured.pujaEn}`}
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#2a1a0c] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e5c0f]"
              >
                <Image
                  src={featured.image}
                  alt={`${kn ? featured.templeKn : featured.templeEn} - ${kn ? featured.pujaKn : featured.pujaEn}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 52vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/25" />

                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#ef4444]" aria-hidden="true" />
                  <span>{kn ? 'ಲೈವ್' : 'LIVE'}</span>
                  <span className="text-white/70">•</span>
                  <span>
                    {featured.viewers} {kn ? 'ವೀಕ್ಷಣೆ' : 'Watching'}
                  </span>
                </span>

                <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white ring-2 ring-white/80 backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-[#8b4f08]/85 sm:h-16 sm:w-16">
                  <Play size={26} className="ml-1 fill-white" aria-hidden="true" />
                </span>

                {featured.duration && (
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
                    <Clock size={12} aria-hidden="true" />
                    {featured.duration}
                  </span>
                )}
              </button>

              <div className="mt-3.5 flex flex-1 flex-col">
                <h3 className="text-base font-extrabold leading-snug text-[#2e1e0e] sm:text-xl">
                  {kn ? `${featured.templeKn} • ${featured.pujaKn}` : `${featured.templeEn} • ${featured.pujaEn}`}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#6b5640] sm:text-sm">
                  {kn ? featured.subtitleKn : featured.subtitleEn}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveStream(featured)}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#9c5a0d] to-[#743e04] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#743e04]/25 transition hover:brightness-110 active:scale-[.99]"
                >
                  {kn ? 'ಲೈವ್ ಸ್ಟ್ರೀಮ್ ಸೇರಿ' : 'Join Live Stream'}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </article>
          )}

          {/* Cards 2 & 3 */}
          {others.map((stream) => {
            const title = kn ? `${stream.templeKn} • ${stream.pujaKn}` : `${stream.templeEn} • ${stream.pujaEn}`;
            return (
              <article
                key={stream.id}
                className="group flex flex-col rounded-[22px] border border-[#e6d0a7] bg-[#fffcf6] p-3 shadow-[0_8px_22px_rgba(130,78,12,.09)] transition hover:-translate-y-0.5 hover:border-[#dcb878] hover:shadow-[0_12px_28px_rgba(130,78,12,.14)] sm:p-3.5"
              >
                <button
                  type="button"
                  onClick={() => setActiveStream(stream)}
                  aria-label={`${kn ? 'ಲೈವ್ ವೀಕ್ಷಿಸಿ' : 'Watch live'}: ${title}`}
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#2a1a0c] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9e5c0f] lg:aspect-[4/3.6]"
                >
                  <Image
                    src={stream.image}
                    alt={title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-black/25" />

                  <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ef4444]" aria-hidden="true" />
                    <span>{kn ? 'ಲೈವ್' : 'LIVE'}</span>
                    <span className="text-white/70">•</span>
                    <span>
                      {stream.viewers} {kn ? 'ವೀಕ್ಷಣೆ' : 'Watching'}
                    </span>
                  </span>

                  <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white ring-2 ring-white/80 backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-[#8b4f08]/85">
                    <Play size={20} className="ml-0.5 fill-white" aria-hidden="true" />
                  </span>
                </button>

                <div className="mt-3 flex flex-1 flex-col">
                  <h3 className="text-base font-extrabold leading-snug text-[#2e1e0e] sm:text-[17px]">{title}</h3>
                  <p className="mb-4 mt-1 text-xs font-medium text-[#6b5640]">{kn ? stream.subtitleKn : stream.subtitleEn}</p>
                  <button
                    type="button"
                    onClick={() => setActiveStream(stream)}
                    className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#9c5a0d] to-[#743e04] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-[#743e04]/20 transition hover:brightness-110 active:scale-[.99]"
                  >
                    {kn ? 'ಲೈವ್ ಸ್ಟ್ರೀಮ್ ಸೇರಿ' : 'Join Live Stream'}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {activeStream && <LiveStreamModal stream={activeStream} onClose={() => setActiveStream(null)} />}
    </section>
  );
}
