'use client';

import { SiteBrandLogo, SiteSocialLinks } from './site-brand';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Flame, Home, Info, Landmark, Menu, Phone, ShoppingCart, Users, X } from 'lucide-react';
import { useCart } from './cart-provider';
import { LanguageSwitch, useLanguage } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { localized, type NavButton } from '../lib/site-defaults';

const labels = {
  en: { home: 'Home', login: 'Login', signup: 'Sign Up', cart: 'Shopping cart', menu: 'Toggle navigation' },
  kn: { home: 'ಮುಖಪುಟ', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್', menu: 'ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ ಅಥವಾ ಮುಚ್ಚಿ' },
};

const navIcons = { home: Home, landmark: Landmark, flame: Flame, users: Users, info: Info, phone: Phone } as const;

function iconFor(button: NavButton) {
  return navIcons[button.icon as keyof typeof navIcons] || Info;
}

export function SiteHeader() {
  const { language } = useLanguage();
  const { count, openCart } = useCart();
  const { buttons, settings } = useSiteData();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = labels[language];
  const links = buttons.filter((button) => button.isActive && button.location === 'header').sort((a, b) => a.sortOrder - b.sortOrder);
  const cartEnabled = settings.enableCart !== false;
  const languageEnabled = settings.enableLanguageSwitcher !== false;
  const loginLabel = localized(settings.loginLabelEn || t.login, settings.loginLabelKn || t.login, language);
  const signupLabel = localized(settings.signupLabelEn || t.signup, settings.signupLabelKn || t.signup, language);
  const ctaLabel = localized(settings.headerCtaLabelEn, settings.headerCtaLabelKn, language).trim();
  const ctaHref = settings.headerCtaLink.trim();
  const showCta = Boolean(ctaLabel && ctaHref);

  return <header className="mx-auto max-w-[1440px] px-3 pt-3 md:px-8 md:pt-8 lg:px-12">
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 shadow-warm backdrop-blur md:min-h-28 md:px-4 lg:gap-4 lg:px-8 xl:gap-6">
      <Link href="/" aria-label={t.home} className="shrink-0">
        <SiteBrandLogo width={104} height={104} priority className="h-14 w-14 object-contain md:h-[72px] md:w-[72px] xl:h-[104px] xl:w-[104px]" />
      </Link>
      <nav aria-label={language === 'kn' ? 'ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್' : 'Main navigation'} className="hidden items-center gap-1 rounded-2xl border border-[#f1e8d8] bg-[#fffaf1] p-1.5 md:flex">
        {links.map((button) => {
          const Icon = iconFor(button);
          const active = pathname === button.href;
          const label = localized(button.labelEn, button.labelKn, language);
          const className = `flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition xl:px-4 ${active ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200/70' : 'text-[#65584b] hover:bg-white hover:text-saffron'}`;
          const content = <><Icon size={16} aria-hidden="true" /><span className="hidden xl:inline">{label}</span><span className="sr-only xl:hidden">{label}</span></>;
          if (button.isExternal) return <a key={button.id} href={button.href} target="_blank" rel="noopener noreferrer" className={className}>{content}</a>;
          return <Link key={button.id} href={button.href} aria-current={active ? 'page' : undefined} className={className}>{content}</Link>;
        })}
      </nav>
      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        {languageEnabled && <LanguageSwitch compact />}
        {cartEnabled && <button type="button" onClick={openCart} aria-label={t.cart} className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] hover:text-saffron">
          <ShoppingCart size={18} />{count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-saffron px-1.5 text-[10px] font-bold text-white">{count}</span>}
        </button>}
        {showCta && (ctaHref.startsWith('http') ? <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="hidden rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105 md:block xl:px-5 xl:text-sm">{ctaLabel}</a> : <Link href={ctaHref} className="hidden rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105 md:block xl:px-5 xl:text-sm">{ctaLabel}</Link>)}
        <button type="button" className="hidden rounded-xl border border-[#e8d9bf] bg-white px-3 py-2.5 text-xs font-semibold text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron md:block xl:px-4 xl:text-sm">{loginLabel}</button>
        <button type="button" className="hidden rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105 md:block xl:px-5 xl:text-sm">{signupLabel} →</button>
        <button type="button" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] md:hidden">
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {menuOpen && <nav className="grid w-full gap-1 rounded-2xl bg-[#fffaf1] p-2 md:hidden">
        {links.map((button) => {
          const Icon = iconFor(button);
          const active = pathname === button.href;
          const label = localized(button.labelEn, button.labelKn, language);
          const className = `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${active ? 'bg-[#ffead0] text-[#a4550e]' : 'text-[#65584b]'}`;
          if (button.isExternal) return <a key={button.id} href={button.href} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className={className}><Icon size={18} />{label}</a>;
          return <Link key={button.id} href={button.href} onClick={() => setMenuOpen(false)} aria-current={active ? 'page' : undefined} className={className}><Icon size={18} />{label}</Link>;
        })}
        <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#f0e4ce] pt-3">
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-xl border border-[#e8d9bf] bg-white px-4 py-2.5 text-sm font-semibold text-[#65584b]">{loginLabel}</button>
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-xl bg-saffron px-4 py-2.5 text-sm font-semibold text-white">{showCta ? ctaLabel : `${signupLabel} →`}</button>
        </div>
      </nav>}
    </div>
  </header>;
}

export function SiteFooter() {
  const { language } = useLanguage();
  const { buttons, settings } = useSiteData();
  const links = buttons.filter((button) => button.isActive && button.location === 'footer').sort((a, b) => a.sortOrder - b.sortOrder);
  return <footer className="mx-auto mt-7 w-full max-w-[1440px] border-t border-[#eedfc6] bg-[#fdf4e4] px-4 py-6 md:bg-transparent md:px-8 md:py-8 lg:px-12">
    <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
      <div className="flex items-center gap-3">
        <SiteBrandLogo width={48} height={48} className="h-12 w-12 object-contain" />
        <div><p className="font-serif text-xl font-bold text-[#8c4f17]">{localized(settings.siteNameEn, settings.siteNameKn, language)}</p><p className="text-xs text-[#8a7a68]">{localized(settings.taglineEn, settings.taglineKn, language)}</p></div>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-[#6d5740] [&_a:hover]:text-saffron">
        {links.map((button) => button.isExternal
          ? <a key={button.id} href={button.href} target="_blank" rel="noopener noreferrer">{localized(button.labelEn, button.labelKn, language)}</a>
          : <Link key={button.id} href={button.href}>{localized(button.labelEn, button.labelKn, language)}</Link>)}
      </nav>
    </div>
    <SiteSocialLinks />
    <p className="mt-4 text-center text-xs text-[#a08d76] lg:text-left">{localized(settings.footerNoteEn, settings.footerNoteKn, language)}</p>
  </footer>;
}
