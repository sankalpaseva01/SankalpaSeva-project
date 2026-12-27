'use client';

import { SiteBrandLogo } from '../site-brand';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Flame, Home, Info, Landmark, Menu, Phone, Search, ShoppingCart, Sparkles, Users, X } from 'lucide-react';
import { useCart } from '../cart-provider';
import { LanguageSwitch, useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import { localized, withKundaliButton, type NavButton } from '../../lib/site-defaults';

const labels = {
  en: { home: 'SankalpSeva home', search: 'Search temples, pujas, and pandits', placeholder: 'Search temples, pujas, pandits...', cart: 'Shopping cart', menu: 'Toggle navigation' },
  kn: { home: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ', search: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು ಮತ್ತು ಪಂಡಿತರನ್ನು ಹುಡುಕಿ', placeholder: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು, ಪಂಡಿತರನ್ನು ಹುಡುಕಿ...', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್', menu: 'ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ ಅಥವಾ ಮುಚ್ಚಿ' },
};

const navIcons = { home: Home, landmark: Landmark, flame: Flame, users: Users, info: Info, phone: Phone, sparkles: Sparkles } as const;

function iconFor(button: NavButton) {
  return navIcons[button.icon as keyof typeof navIcons] || Info;
}

export default function TempleSevasHeader({ query = '', onQueryChange }: { query?: string; onQueryChange?: (value: string) => void }) {
  const { language } = useLanguage();
  const { count: cartCount, openCart } = useCart();
  const { buttons, settings } = useSiteData();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = labels[language];
  const links = withKundaliButton(buttons, 'header').filter((button) => button.isActive && button.location === 'header').sort((a, b) => a.sortOrder - b.sortOrder);
  const cartEnabled = settings.enableCart !== false;
  const languageEnabled = settings.enableLanguageSwitcher !== false;

  return <header className="mobile-header-bg sticky top-0 z-40 border-b border-[#e9d6b4] shadow-[0_6px_18px_rgba(138,90,25,.08)]">
    <div className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6 lg:gap-4 lg:px-10">
      <Link href="/" aria-label={t.home} className="flex shrink-0 items-center">
        <SiteBrandLogo width={68} height={68} priority className="h-12 w-12 object-contain sm:h-14 sm:w-14 lg:h-16 lg:w-16" />
      </Link>
      <nav aria-label={language === 'kn' ? 'ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್' : 'Main navigation'} className={`hidden min-w-0 items-center gap-0.5 rounded-2xl border border-[#f1e8d8] bg-white/80 p-1 lg:flex ${language === 'kn' ? 'text-[11px] xl:text-xs' : 'text-xs xl:text-sm'}`}>
        {links.map((button) => {
          const Icon = iconFor(button);
          const active = pathname === button.href;
          const label = localized(button.labelEn, button.labelKn, language);
          const className = `flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl py-2 font-semibold transition ${language === 'kn' ? 'px-2 xl:px-2.5' : 'px-2.5 xl:px-3'} ${active ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200/70' : 'text-[#65584b] hover:bg-[#fffaf1] hover:text-saffron'}`;
          const content = <><Icon size={15} aria-hidden="true" className="shrink-0" /><span className={language === 'kn' ? 'hidden 2xl:inline' : 'hidden xl:inline'}>{label}</span><span className={language === 'kn' ? 'sr-only 2xl:hidden' : 'sr-only xl:hidden'}>{label}</span></>;
          if (button.isExternal) return <a key={button.id} href={button.href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>{content}</a>;
          return <Link key={button.id} href={button.href} aria-label={label} aria-current={active ? 'page' : undefined} className={className}>{content}</Link>;
        })}
      </nav>
      <form role="search" onSubmit={(event) => event.preventDefault()} className="relative order-3 w-full lg:order-none lg:ml-auto lg:w-[min(28vw,320px)]">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8a7864]" />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange?.(event.target.value)}
          aria-label={t.search}
          placeholder={t.placeholder}
          className="h-11 w-full rounded-2xl border border-[#eadcc4] bg-white pl-10 pr-10 text-sm text-ink shadow-[0_5px_16px_rgba(138,90,25,.07)] outline-none transition placeholder:text-[#9a8c7c] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50"
        />
        <button type="submit" aria-label={t.search} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-[#8a7864] transition hover:bg-[#fff4e2] hover:text-saffron">
          <Search size={16} aria-hidden="true" />
        </button>
      </form>
      <div className="ml-auto flex shrink-0 items-center justify-end gap-1.5 lg:ml-0">
        {languageEnabled && <LanguageSwitch compact />}
        {cartEnabled && <button type="button" aria-label={t.cart} onClick={openCart} className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron sm:h-10 sm:w-10">
          <ShoppingCart size={18} aria-hidden="true" />
          {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-saffron px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#fdf7ea]">{cartCount}</span>}
        </button>}
        <button type="button" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron sm:h-10 sm:w-10 lg:hidden">
          {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
        </button>
      </div>
      {menuOpen && <nav aria-label={language === 'kn' ? 'ಮೊಬೈಲ್ ನ್ಯಾವಿಗೇಶನ್' : 'Mobile navigation'} className="order-4 grid w-full gap-1 rounded-2xl border border-[#f0e1c8] bg-[#fffaf1] p-2 shadow-sm lg:hidden">
        {links.map((button) => {
          const Icon = iconFor(button);
          const active = pathname === button.href;
          const label = localized(button.labelEn, button.labelKn, language);
          const className = `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active ? 'bg-[#ffead0] text-[#a4550e]' : 'text-[#65584b] hover:bg-white'}`;
          if (button.isExternal) return <a key={button.id} href={button.href} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className={className}><Icon size={18} aria-hidden="true" />{label}</a>;
          return <Link key={button.id} href={button.href} onClick={() => setMenuOpen(false)} aria-current={active ? 'page' : undefined} className={className}><Icon size={18} aria-hidden="true" />{label}</Link>;
        })}
      </nav>}
    </div>
  </header>;
}
