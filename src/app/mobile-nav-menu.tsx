'use client';

import Link from 'next/link';
import {
  ChevronRight,
  Flame,
  Home,
  Info,
  Landmark,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage, type Language } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { defaultSettings, localized, type NavButton } from '../lib/site-defaults';

type NavMeta = {
  titleEn: string;
  titleKn: string;
  descEn: string;
  descKn: string;
  badge?: 'live' | 'free';
  group: 'service' | 'general';
  iconBg: string;
  iconColor: string;
  order: number;
};

const ROUTE_META: Record<string, NavMeta> = {
  '/temple-sevas': {
    titleEn: 'Temple Sevas',
    titleKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು',
    descEn: 'Book rituals at sacred temples',
    descKn: 'ಪವಿತ್ರ ದೇವಾಲಯಗಳಲ್ಲಿ ಸೇವೆ ಬುಕ್ ಮಾಡಿ',
    group: 'service',
    iconBg: 'bg-[#fff0d6]',
    iconColor: 'text-[#b8620b]',
    order: 1,
  },
  '/online-pujas': {
    titleEn: 'Online Pujas',
    titleKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು',
    descEn: 'Join live Vedic pujas from home',
    descKn: 'ಮನೆಯಿಂದಲೇ ಲೈವ್ ಪೂಜೆಯಲ್ಲಿ ಭಾಗವಹಿಸಿ',
    badge: 'live',
    group: 'service',
    iconBg: 'bg-[#ffead9]',
    iconColor: 'text-[#c24b0a]',
    order: 2,
  },
  '/pandit-booking': {
    titleEn: 'Book a Pandit',
    titleKn: 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್',
    descEn: 'Verified priests for home rituals',
    descKn: 'ಮನೆಯ ಪೂಜೆಗಳಿಗೆ ಪರಿಶೀಲಿತ ಪಂಡಿತರು',
    group: 'service',
    iconBg: 'bg-[#f4ecdf]',
    iconColor: 'text-[#7d5224]',
    order: 3,
  },
  '/pandits': {
    titleEn: 'Book a Pandit',
    titleKn: 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್',
    descEn: 'Verified priests for home rituals',
    descKn: 'ಮನೆಯ ಪೂಜೆಗಳಿಗೆ ಪರಿಶೀಲಿತ ಪಂಡಿತರು',
    group: 'service',
    iconBg: 'bg-[#f4ecdf]',
    iconColor: 'text-[#7d5224]',
    order: 3,
  },
  '/kundali': {
    titleEn: 'Free Kundali',
    titleKn: 'ಉಚಿತ ಕುಂಡಲಿ',
    descEn: 'Rashi, Nakshatra, Dasha & Doshas',
    descKn: 'ರಾಶಿ, ನಕ್ಷತ್ರ, ದಶಾ ಮತ್ತು ದೋಷಗಳು',
    badge: 'free',
    group: 'service',
    iconBg: 'bg-[#efe8fb]',
    iconColor: 'text-[#6c3ea8]',
    order: 4,
  },
  '/': {
    titleEn: 'Home',
    titleKn: 'ಮುಖಪುಟ',
    descEn: 'Back to SankalpSeva home',
    descKn: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    group: 'general',
    iconBg: 'bg-[#f5eee2]',
    iconColor: 'text-[#755a3c]',
    order: 10,
  },
  '#home': {
    titleEn: 'Home',
    titleKn: 'ಮುಖಪುಟ',
    descEn: 'Back to SankalpSeva home',
    descKn: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
    group: 'general',
    iconBg: 'bg-[#f5eee2]',
    iconColor: 'text-[#755a3c]',
    order: 10,
  },
  '#about': {
    titleEn: 'About Us',
    titleKn: 'ನಮ್ಮ ಬಗ್ಗೆ',
    descEn: 'Our mission & seva promise',
    descKn: 'ನಮ್ಮ ಸೇವೆ ಮತ್ತು ನಂಬಿಕೆ',
    group: 'general',
    iconBg: 'bg-[#eef3ec]',
    iconColor: 'text-[#3c6e47]',
    order: 11,
  },
  '/#about': {
    titleEn: 'About Us',
    titleKn: 'ನಮ್ಮ ಬಗ್ಗೆ',
    descEn: 'Our mission & seva promise',
    descKn: 'ನಮ್ಮ ಸೇವೆ ಮತ್ತು ನಂಬಿಕೆ',
    group: 'general',
    iconBg: 'bg-[#eef3ec]',
    iconColor: 'text-[#3c6e47]',
    order: 11,
  },
};

const iconMap = {
  home: Home,
  landmark: Landmark,
  flame: Flame,
  users: Users,
  info: Info,
  phone: Phone,
  sparkles: Sparkles,
} as const;

function iconFor(name: string) {
  return iconMap[name as keyof typeof iconMap] || Info;
}

function normalizePath(href: string) {
  const cleaned = href.trim();
  if (cleaned === '/#about') return '#about';
  return cleaned;
}

function renderBadge(badge: NavMeta['badge'], language: Language) {
  if (badge === 'live') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff0e8] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#c2410c] ring-1 ring-[#f6cab3]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#e04a1a]" aria-hidden="true" />
        {language === 'kn' ? 'ಲೈವ್' : 'Live'}
      </span>
    );
  }
  if (badge === 'free') {
    return (
      <span className="inline-flex shrink-0 items-center rounded-full bg-[#f1ebfd] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#6b3ba7] ring-1 ring-[#d8c8f5]">
        {language === 'kn' ? 'ಉಚಿತ' : 'Free'}
      </span>
    );
  }
  return null;
}

export function MobileNavMenu({
  links,
  pathname,
  onNavigate,
  ctaLabel,
  ctaHref,
  className = '',
  id,
}: {
  links: NavButton[];
  pathname: string;
  onNavigate: () => void;
  ctaLabel?: string;
  ctaHref?: string;
  className?: string;
  id?: string;
}) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const kn = language === 'kn';

  const whatsappNumber = (settings.whatsappNumber || defaultSettings.whatsappNumber).replace(/\D/g, '');
  const phoneNumber = settings.phoneNumber || defaultSettings.phoneNumber;
  const helpGreeting = localized(
    settings.whatsappMessageEn || defaultSettings.whatsappMessageEn,
    settings.whatsappMessageKn || defaultSettings.whatsappMessageKn,
    language,
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(helpGreeting)}`;

  const enriched = links.map((button) => {
    const meta = ROUTE_META[button.href] || ROUTE_META[normalizePath(button.href)];
    const label = meta ? (kn ? meta.titleKn : meta.titleEn) : localized(button.labelEn, button.labelKn, language);
    const desc = meta ? (kn ? meta.descKn : meta.descEn) : '';
    const active =
      pathname === button.href ||
      (button.href === '/pandit-booking' && pathname === '/pandits') ||
      (button.href === '#home' && pathname === '/');
    return { button, meta, label, desc, active };
  });

  const serviceItems = enriched
    .filter((entry) => entry.meta?.group === 'service')
    .sort((a, b) => (a.meta?.order ?? 99) - (b.meta?.order ?? 99));
  const generalItems = enriched
    .filter((entry) => entry.meta?.group !== 'service')
    .sort((a, b) => (a.meta?.order ?? 99) - (b.meta?.order ?? 99));

  const renderServiceRow = ({ button, meta, label, desc, active }: (typeof enriched)[number]) => {
    const Icon = iconFor(button.icon);
    const rowClass = `group flex min-h-[58px] items-center gap-3 rounded-2xl border px-3 py-2.5 transition active:scale-[.99] ${
      active
        ? 'border-[#e8bd72] bg-gradient-to-r from-[#fff6e3] to-[#ffecd0] shadow-sm'
        : 'border-[#f1e5d0] bg-white hover:border-[#e6c58a] hover:bg-[#fffaf0]'
    }`;
    const inner = (
      <>
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${
            active ? 'bg-gradient-to-b from-[#ff9a2b] to-[#e56d00] text-white shadow-sm' : `${meta?.iconBg || 'bg-[#f5eee2]'} ${meta?.iconColor || 'text-[#755a3c]'}`
          }`}
        >
          <Icon size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`text-sm font-bold leading-tight ${active ? 'text-[#8c4308]' : 'text-[#3a291a]'}`}>
              {label}
            </span>
            {renderBadge(meta?.badge, language)}
          </div>
          {desc && <p className="mt-0.5 truncate text-[11px] font-medium text-[#7b6750]">{desc}</p>}
        </div>
        <ChevronRight
          size={17}
          aria-hidden="true"
          className={`shrink-0 transition ${active ? 'text-[#b85a08]' : 'text-[#b9a387] group-hover:translate-x-0.5'}`}
        />
      </>
    );

    if (button.isExternal || button.href.startsWith('#')) {
      return (
        <a
          key={button.id}
          href={button.href}
          target={button.isExternal ? '_blank' : undefined}
          rel={button.isExternal ? 'noopener noreferrer' : undefined}
          onClick={onNavigate}
          aria-current={active ? 'page' : undefined}
          className={rowClass}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link key={button.id} href={button.href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={rowClass}>
        {inner}
      </Link>
    );
  };

  return (
    <nav
      id={id}
      aria-label={kn ? 'ಮೊಬೈಲ್ ನ್ಯಾವಿಗೇಶನ್' : 'Mobile navigation'}
      className={`w-full space-y-3 bg-[#faf6ef] p-3 text-ink ${className}`}
    >
      {serviceItems.length > 0 && (
        <div className="space-y-2">
          <p className="px-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#9a7445]">
            {kn ? 'ಸೇವೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ' : 'Explore Services'}
          </p>
          <div className="grid gap-2">{serviceItems.map(renderServiceRow)}</div>
        </div>
      )}

      {generalItems.length > 0 && (
        <div className="grid grid-cols-2 gap-2 border-t border-[#eadcc4] pt-2.5">
          {generalItems.map(({ button, label, active }) => {
            const Icon = iconFor(button.icon);
            const cls = `flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
              active
                ? 'border-[#e6c284] bg-[#fff1d6] text-[#924a0c]'
                : 'border-[#ebd9ba] bg-white text-[#5d4a35] hover:border-[#e3be7d] hover:bg-[#fffaf0]'
            }`;
            if (button.isExternal || button.href.startsWith('#')) {
              return (
                <a
                  key={button.id}
                  href={button.href}
                  target={button.isExternal ? '_blank' : undefined}
                  rel={button.isExternal ? 'noopener noreferrer' : undefined}
                  onClick={onNavigate}
                  className={cls}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </a>
              );
            }
            return (
              <Link key={button.id} href={button.href} onClick={onNavigate} className={cls}>
                <Icon size={15} aria-hidden="true" />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {ctaLabel && ctaHref && (
        ctaHref.startsWith('http') ? (
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNavigate}
            className="flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#e56d00] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
          >
            {ctaLabel}
          </a>
        ) : (
          <Link
            href={ctaHref}
            onClick={onNavigate}
            className="flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#e56d00] px-4 py-2.5 text-sm font-bold text-white shadow-sm"
          >
            {ctaLabel}
          </Link>
        )
      )}

      <div className="rounded-2xl border border-[#ebd7b5] bg-gradient-to-r from-[#fff8ea] to-[#fff1d4] p-3">
        <p className="text-xs font-bold text-[#4a3217]">
          {kn ? 'ಪೂಜೆ ಆಯ್ಕೆಗೆ ಸಹಾಯ ಬೇಕೇ?' : 'Need help choosing a puja?'}
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onNavigate}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-[#25a85b] px-3 text-xs font-bold text-white shadow-sm transition hover:brightness-105"
          >
            <MessageCircle size={14} aria-hidden="true" />
            {kn ? 'ವಾಟ್ಸಾಪ್' : 'WhatsApp'}
          </a>
          <a
            href={`tel:${phoneNumber}`}
            onClick={onNavigate}
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#e3c38a] bg-white px-3 text-xs font-bold text-[#7a4a12] transition hover:bg-[#fffaf0]"
          >
            <Phone size={14} aria-hidden="true" />
            {kn ? 'ಕರೆ ಮಾಡಿ' : 'Call Us'}
          </a>
        </div>
      </div>
    </nav>
  );
}
