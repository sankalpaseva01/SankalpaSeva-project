'use client';

import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { useLanguage } from './language-provider';

export type KundaliReturnTarget = 'online-pujas' | 'pandit-booking' | 'temple-sevas';

const copy = {
  en: {
    cardTitle: "Don't know your Rashi, Nakshatra or Pada?",
    cardSub: 'Find them free in seconds with your birth details — and bring them right back for your sankalpa.',
    cardCta: 'Check Kundali →',
    compactLine: 'Unsure of your Rashi, Nakshatra or Panchanga?',
    compactCta: 'Find it with Kundali →',
    minimalPrefix: 'Not sure? ',
    minimalCta: 'Calculate your Rashi, Nakshatra & Panchanga free →',
  },
  kn: {
    cardTitle: 'ನಿಮ್ಮ ರಾಶಿ, ನಕ್ಷತ್ರ ಅಥವಾ ಪಾದ ತಿಳಿದಿಲ್ಲವೇ?',
    cardSub: 'ಜನ್ಮ ವಿವರಗಳಿಂದ ಕ್ಷಣಗಳಲ್ಲಿ ಉಚಿತವಾಗಿ ತಿಳಿಯಿರಿ — ನಂತರ ನೇರವಾಗಿ ಇಲ್ಲಿಗೆ ತನ್ನಿ.',
    cardCta: 'ಕುಂಡಲಿ ನೋಡಿ →',
    compactLine: 'ರಾಶಿ, ನಕ್ಷತ್ರ ಅಥವಾ ಪಂಚಾಂಗ ತಿಳಿದಿಲ್ಲವೇ?',
    compactCta: 'ಕುಂಡಲಿಯಲ್ಲಿ ಹುಡುಕಿ →',
    minimalPrefix: 'ತಿಳಿದಿಲ್ಲವೇ? ',
    minimalCta: 'ರಾಶಿ, ನಕ್ಷತ್ರ ಮತ್ತು ಪಂಚಾಂಗ ಉಚಿತವಾಗಿ ನೋಡಿ →',
  },
} as const;

export function KundaliHelperLink({
  variant = 'card',
  returnTo,
  onNavigate,
}: {
  variant?: 'card' | 'compact' | 'minimal';
  returnTo?: KundaliReturnTarget;
  onNavigate?: () => void;
}) {
  const { language } = useLanguage();
  const t = copy[language];
  const href = returnTo ? `/kundali?return=${encodeURIComponent(returnTo)}` : '/kundali';

  if (variant === 'minimal') {
    return (
      <p className="flex items-center gap-1.5 px-1 text-xs text-[#705a42]" data-testid="kundali-helper-link">
        <Sparkles size={14} className="shrink-0 text-[#b8600f]" aria-hidden="true" />
        <span>
          {t.minimalPrefix}
          <Link
            href={href}
            onClick={onNavigate}
            className="font-bold text-[#b8600f] underline underline-offset-2 transition hover:text-[#8f4708]"
          >
            {t.minimalCta}
          </Link>
        </span>
      </p>
    );
  }

  if (variant === 'compact') {
    return (
      <div
        data-testid="kundali-helper-link"
        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ecd3a1] bg-gradient-to-r from-[#fff9ec] to-[#fff2d6] px-3 py-2 text-xs"
      >
        <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-[#5e4120]">
          <Sparkles size={14} className="shrink-0 text-[#b8600f]" aria-hidden="true" />
          <span>{t.compactLine}</span>
        </span>
        <Link
          href={href}
          onClick={onNavigate}
          className="inline-flex shrink-0 items-center rounded-full bg-white px-2.5 py-1 font-bold text-[#a4520b] ring-1 ring-[#e6c58b] transition hover:bg-[#fffaf0] hover:text-[#8f4708]"
        >
          {t.compactCta}
        </Link>
      </div>
    );
  }

  return (
    <div
      data-testid="kundali-helper-link"
      className="flex flex-col gap-3 rounded-2xl border border-[#edd099] bg-gradient-to-br from-[#fff7e6] to-[#ffefd2] p-3.5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#edd099] bg-[#fffaf0] text-[#b8600f]">
          <Sparkles size={15} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold leading-snug text-[#4b2d12] sm:text-[13px]">{t.cardTitle}</p>
          <p className="mt-0.5 text-xs leading-snug text-[#705a42]">{t.cardSub}</p>
        </div>
      </div>
      <Link
        href={href}
        onClick={onNavigate}
        className="inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#b8600f] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#9c4e0a]"
      >
        {t.cardCta}
      </Link>
    </div>
  );
}
