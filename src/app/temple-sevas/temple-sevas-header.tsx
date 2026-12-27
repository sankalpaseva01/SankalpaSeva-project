'use client';

import { SiteBrandLogo } from '../site-brand';

import Image from 'next/image';
import Link from 'next/link';
import { Search, ShoppingCart } from 'lucide-react';
import { useCart } from '../cart-provider';
import { LanguageSwitch, useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import { localized } from '../../lib/site-defaults';

const labels = {
  en: { home: 'SankalpSeva home', search: 'Search temples, pujas, and pandits', placeholder: 'Search temples, pujas, pandits...', login: 'Login', signup: 'Sign Up', cart: 'Shopping cart' },
  kn: { home: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ', search: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು ಮತ್ತು ಪಂಡಿತರನ್ನು ಹುಡುಕಿ', placeholder: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು, ಪಂಡಿತರನ್ನು ಹುಡುಕಿ...', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್' },
};

export default function TempleSevasHeader({ query = '', onQueryChange }: { query?: string; onQueryChange?: (value: string) => void }) {
  const { language } = useLanguage();
  const { count: cartCount, openCart } = useCart();
  const { settings } = useSiteData();
  const t = labels[language];
  const cartEnabled = settings.enableCart !== false;
  const loginLabel = localized(settings.loginLabelEn || t.login, settings.loginLabelKn || t.login, language);
  const signupLabel = localized(settings.signupLabelEn || t.signup, settings.signupLabelKn || t.signup, language);

  return <header className="mobile-header-bg sticky top-0 z-40 border-b border-[#e9d6b4] shadow-[0_6px_18px_rgba(138,90,25,.08)]">
    <div className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-8 lg:gap-4 lg:px-12">
      <Link href="/" aria-label={t.home} className="flex shrink-0 items-center">
        <SiteBrandLogo width={72} height={72} priority className="h-12 w-12 object-contain sm:h-16 sm:w-16 lg:h-[72px] lg:w-[72px]" />
      </Link>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="relative order-3 w-full sm:order-none sm:mx-auto sm:w-[min(42vw,410px)]">
        <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8a7864]" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          aria-label={t.search}
          placeholder={t.placeholder}
          className="h-12 w-full rounded-2xl border border-[#eadcc4] bg-white pl-11 pr-12 text-sm text-ink shadow-[0_5px_16px_rgba(138,90,25,.07)] outline-none transition placeholder:text-[#9a8c7c] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50"
        />
        <button type="submit" aria-label={t.search} className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#8a7864] transition hover:bg-[#fff4e2] hover:text-saffron">
          <Search size={17} aria-hidden="true" />
        </button>
      </form>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-1 sm:gap-2.5">
        <LanguageSwitch compact />
        <button type="button" className="rounded-xl border border-[#e8d9bf] bg-white px-2 py-2 text-[11px] font-semibold text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron sm:px-4 sm:py-2.5 sm:text-sm">{loginLabel}</button>
        <button type="button" className="rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-2 py-2 text-[11px] font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105 sm:px-5 sm:py-2.5 sm:text-sm">{signupLabel}</button>
        {cartEnabled && <button type="button" aria-label={t.cart} onClick={openCart} className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron sm:h-10 sm:w-10">
          <ShoppingCart size={18} aria-hidden="true" />
          {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-saffron px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#fdf7ea]">{cartCount}</span>}
        </button>}
      </div>
    </div>
  </header>;
}
