'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Info, X } from 'lucide-react';
import { useLanguage } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { localized } from '../lib/site-defaults';

const REOPEN_INTERVAL_MS = 5 * 60 * 1000;
const DISMISSED_KEY = 'sankalpseva-disclaimer-dismissed-at';

function readRemainingDismissMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.sessionStorage.getItem(DISMISSED_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (!Number.isFinite(elapsed) || elapsed < 0) return 0;
    return Math.max(0, REOPEN_INTERVAL_MS - elapsed);
  } catch {
    return 0;
  }
}

const copy = {
  en: {
    title: 'Disclaimer',
    close: 'Close disclaimer',
    accept: 'I Understand',
    p1: 'We are an independent seva facilitation service and are not officially affiliated with, endorsed by, or part of any temple listed on this platform.',
    p2: 'We simply act as a convenient bridge—helping you arrange rituals, offerings, and related services on your behalf with care and transparency.',
  },
  kn: {
    title: 'ಮುಖ್ಯ ಸೂಚನೆ',
    close: 'ಸೂಚನೆ ಮುಚ್ಚಿ',
    accept: 'ಅರ್ಥವಾಯಿತು',
    p1: 'ನಾವು ಸ್ವತಂತ್ರ ಸೇವಾ ಸಹಾಯಕ ಸೇವೆಯಾಗಿದ್ದೇವೆ ಮತ್ತು ಈ ವೇದಿಕೆಯಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾದ ಯಾವುದೇ ದೇವಾಲಯದೊಂದಿಗೆ ಅಧಿಕೃತವಾಗಿ ಸಂಬಂಧ ಹೊಂದಿಲ್ಲ, ಅನುಮೋದಿಸಲಾಗಿಲ್ಲ ಅಥವಾ ಅವುಗಳ ಭಾಗವಲ್ಲ.',
    p2: 'ನಾವು ಕೇವಲ ಅನುಕೂಲಕರ ಸೇತುವೆಯಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತೇವೆ—ಆಚರಣೆಗಳು, ಅರ್ಪಣೆಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಸೇವೆಗಳನ್ನು ಕಾಳಜಿ ಮತ್ತು ಪಾರದರ್ಶಕತೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಪರವಾಗಿ ಆಯೋಜಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.',
  },
} as const;

export function DisclaimerModal() {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const base = copy[language];
  const ui = {
    ...base,
    title: localized(settings.disclaimerTitleEn, settings.disclaimerTitleKn, language) || base.title,
    p1: localized(settings.disclaimerP1En, settings.disclaimerP1Kn, language) || base.p1,
    p2: localized(settings.disclaimerP2En, settings.disclaimerP2Kn, language) || base.p2,
  };
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  useEffect(() => {
    setOpen(readRemainingDismissMs() === 0);
    setReady(true);
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      /* ignore storage errors */
    }
  };

  // Re-open the popup 5 minutes after it is closed, and persist across route changes in the same tab.
  useEffect(() => {
    if (!ready || open || isAdminRoute) return;
    const delay = readRemainingDismissMs() || REOPEN_INTERVAL_MS;
    const timer = window.setTimeout(() => setOpen(true), delay);
    return () => window.clearTimeout(timer);
  }, [ready, open, isAdminRoute]);

  useEffect(() => {
    if (!open || isAdminRoute) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, isAdminRoute]);

  if (!ready || !open || isAdminRoute) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 min-[360px]:p-4 sm:p-6">
      <div data-testid="disclaimer-backdrop" aria-hidden="true" className="absolute inset-0 bg-[#1f1a17]/60 backdrop-blur-[3px]" />
      <div
        id="disclaimer-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
        aria-describedby="disclaimer-body"
        data-testid="disclaimer-modal"
        className="relative flex max-h-[calc(100dvh-24px)] w-full max-w-[560px] flex-col overflow-hidden rounded-[24px] border border-[#ecd9b8] bg-[#fffaf2] shadow-[0_24px_70px_rgba(40,22,4,.38)] min-[360px]:max-h-[calc(100dvh-32px)] sm:rounded-[28px]"
      >
        <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-[#ffb347] via-[#ff7a00] to-[#ffb347]" />
        <div className="relative overflow-y-auto px-5 pb-5 pt-7 sm:px-8 sm:pb-7 sm:pt-8">
          <button
            type="button"
            onClick={dismiss}
            aria-label={ui.close}
            data-testid="disclaimer-close"
            className="absolute right-3.5 top-3.5 grid h-9 w-9 place-items-center rounded-xl border border-[#ead8b8] bg-white/90 text-[#6d5740] transition hover:border-[#e3b25a] hover:text-saffron"
          >
            <X size={17} aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center px-4 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c] shadow-[0_4px_12px_rgba(200,130,40,.18)]">
              <Info size={23} aria-hidden="true" />
            </span>
            <h2 id="disclaimer-title" data-testid="disclaimer-title" className="mt-3 font-serif text-[22px] font-bold leading-tight text-[#3f2f20] sm:text-2xl">
              {ui.title}
            </h2>
            <span aria-hidden="true" className="mt-2.5 flex items-center gap-2 text-[#d9a441]">
              <span className="h-px w-8 bg-[#e9d2ad]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#d9a441]" />
              <span className="h-px w-8 bg-[#e9d2ad]" />
            </span>
          </div>

          <div id="disclaimer-body" data-testid="disclaimer-body" className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#5b4a36] sm:text-[15px]">
            <p data-testid="disclaimer-text-1">{ui.p1}</p>
            <p data-testid="disclaimer-text-2" className="rounded-2xl border border-[#f0d5a6] bg-[#fff5e2] px-4 py-3 font-medium text-[#4a3a2a]">
              {ui.p2}
            </p>
          </div>

          <button
            type="button"
            onClick={dismiss}
            data-testid="disclaimer-accept"
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-300/60 transition hover:brightness-105 active:scale-[.99]"
          >
            {ui.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
