'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Flame, Home, Info, Landmark, Menu, ShoppingCart, Users, X } from 'lucide-react';
import { useCart } from './cart-provider';
import { LanguageSwitch, useLanguage } from './language-provider';

const labels = {
  en: { home: 'Home', temples: 'Temple Sevas', online: 'Online Pujas', pandits: 'Pandits', about: 'About', contact: 'Contact', login: 'Login', signup: 'Sign Up', cart: 'Shopping cart', menu: 'Toggle navigation', tagline: 'Book Pujas Online', rights: '© 2026 SankalpSeva. All rights reserved.' },
  kn: { home: 'ಮುಖಪುಟ', temples: 'ದೇವಾಲಯ ಸೇವೆಗಳು', online: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', pandits: 'ಪಂಡಿತರು', about: 'ನಮ್ಮ ಬಗ್ಗೆ', contact: 'ಸಂಪರ್ಕ', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್', menu: 'ನ್ಯಾವಿಗೇಶನ್ ತೆರೆಯಿರಿ ಅಥವಾ ಮುಚ್ಚಿ', tagline: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', rights: '© 2026 ಸಂಕಲ್ಪಸೇವಾ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.' },
};

export function SiteHeader() {
  const { language } = useLanguage();
  const { count, openCart } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = labels[language];
  const links = [
    { href: '/', label: t.home, icon: Home },
    { href: '/temple-sevas', label: t.temples, icon: Landmark },
    { href: '/online-pujas', label: t.online, icon: Flame },
    { href: '/pandit-booking', label: t.pandits, icon: Users },
    { href: '/#about', label: t.about, icon: Info },
  ];
  return <header className="mx-auto max-w-[1440px] px-3 pt-3 md:px-8 md:pt-8 lg:px-12">
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 shadow-warm backdrop-blur md:min-h-28 md:px-4 lg:gap-4 lg:px-8 xl:gap-6">
      <Link href="/" aria-label={t.home} className="shrink-0">
        <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={104} height={104} priority className="h-14 w-14 object-contain md:h-[72px] md:w-[72px] xl:h-[104px] xl:w-[104px]" />
      </Link>
      <nav aria-label={language === 'kn' ? 'ಮುಖ್ಯ ನ್ಯಾವಿಗೇಶನ್' : 'Main navigation'} className="hidden items-center gap-1 rounded-2xl border border-[#f1e8d8] bg-[#fffaf1] p-1.5 md:flex">
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
          className={`flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-sm font-semibold transition xl:px-4 ${pathname === href ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200/70' : 'text-[#65584b] hover:bg-white hover:text-saffron'}`}>
          <Icon size={16} aria-hidden="true" /><span className="hidden xl:inline">{label}</span><span className="sr-only xl:hidden">{label}</span>
        </Link>)}
      </nav>
      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <LanguageSwitch compact />
        <button type="button" onClick={openCart} aria-label={t.cart} className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] hover:text-saffron">
          <ShoppingCart size={18} />{count > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-saffron px-1.5 text-[10px] font-bold text-white">{count}</span>}
        </button>
        <button type="button" className="hidden rounded-xl border border-[#e8d9bf] bg-white px-3 py-2.5 text-xs font-semibold text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron md:block xl:px-4 xl:text-sm">{t.login}</button>
        <button type="button" className="hidden rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-200 transition hover:brightness-105 md:block xl:px-5 xl:text-sm">{t.signup} →</button>
        <button type="button" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] md:hidden">
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>
      {menuOpen && <nav className="grid w-full gap-1 rounded-2xl bg-[#fffaf1] p-2 md:hidden">
        {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={pathname === href ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${pathname === href ? 'bg-[#ffead0] text-[#a4550e]' : 'text-[#65584b]'}`}><Icon size={18} />{label}</Link>)}
        <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[#f0e4ce] pt-3">
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-xl border border-[#e8d9bf] bg-white px-4 py-2.5 text-sm font-semibold text-[#65584b]">{t.login}</button>
          <button type="button" onClick={() => setMenuOpen(false)} className="rounded-xl bg-saffron px-4 py-2.5 text-sm font-semibold text-white">{t.signup} →</button>
        </div>
      </nav>}
    </div>
  </header>;
}

export function SiteFooter() {
  const { language } = useLanguage();
  const t = labels[language];
  return <footer className="mx-auto mt-7 w-full max-w-[1440px] border-t border-[#eedfc6] bg-[#fdf4e4] px-4 py-6 md:bg-transparent md:px-8 md:py-8 lg:px-12">
    <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
      <div className="flex items-center gap-3">
        <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={48} height={48} className="h-12 w-12 object-contain" />
        <div><p className="font-serif text-xl font-bold text-[#8c4f17]">SankalpSeva</p><p className="text-xs text-[#8a7a68]">{t.tagline}</p></div>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold text-[#6d5740] [&_a:hover]:text-saffron">
        <Link href="/">{t.home}</Link><Link href="/temple-sevas">{t.temples}</Link><Link href="/online-pujas">{t.online}</Link>
        <Link href="/pandit-booking">{t.pandits}</Link><Link href="/#about">{t.about}</Link><Link href="/#contact">{t.contact}</Link>
      </nav>
    </div>
    <p className="mt-4 text-center text-xs text-[#a08d76] lg:text-left">{t.rights}</p>
  </footer>;
}
