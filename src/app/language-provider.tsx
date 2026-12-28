'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, Globe } from 'lucide-react';
import { useSiteData } from '../lib/site-data';

export type Language = 'en' | 'kn';
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, updateLanguage] = useState<Language>('en');
  const pathname = usePathname();

  useEffect(() => {
    const saved = window.localStorage.getItem('sankalpseva-language');
    const initial: Language = saved === 'kn' || saved === 'en'
      ? saved
      : window.navigator.language.toLowerCase().startsWith('kn') ? 'kn' : 'en';
    updateLanguage(initial);
  }, []);

  useEffect(() => {
    const title = getPageTitle(language, pathname || '/');
    const apply = () => {
      document.documentElement.lang = language;
      if (document.title !== title) document.title = title;
    };
    apply();
    // Next.js metadata can re-apply the default <title> after hydration or on route changes.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    const frame = window.requestAnimationFrame(apply);
    const timer = window.setTimeout(apply, 0);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [language, pathname]);

  const setLanguage = (next: Language) => {
    updateLanguage(next);
    window.localStorage.setItem('sankalpseva-language', next);
  };

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

function getPageTitle(language: Language, path: string) {
  const pathname = path.length > 1 ? path.replace(/\/+$/, '') || '/' : path;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'Admin Studio | SankalpSeva';
  if (pathname === '/kundali') return language === 'kn' ? 'ಜನ್ಮ ಕುಂಡಲಿ | ಸಂಕಲ್ಪಸೇವಾ' : 'Janma Kundali | SankalpSeva';
  if (pathname === '/online-pujas') return language === 'kn' ? 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು | ಸಂಕಲ್ಪಸೇವಾ' : 'Online Pujas | SankalpSeva';
  if (pathname === '/pandit-booking' || pathname === '/pandits') return language === 'kn' ? 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್ | ಸಂಕಲ್ಪಸೇವಾ' : 'Pandit Booking | SankalpSeva';
  if (language === 'kn') {
    return pathname === '/' ? 'ಸಂಕಲ್ಪಸೇವಾ | ಆನ್‌ಲೈನ್ ಪೂಜೆ' : pathname === '/temple-sevas' ? 'ದೇವಾಲಯ ಸೇವೆಗಳು | ಸಂಕಲ್ಪಸೇವಾ' : 'ದೇವಾಲಯ ಪೂಜೆ | ಸಂಕಲ್ಪಸೇವಾ';
  }
  return pathname === '/' ? 'SankalpSeva | Book Pujas Online' : pathname === '/temple-sevas' ? 'Temple Sevas | SankalpSeva' : 'Temple Pooja | SankalpSeva';
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export function LanguageSwitch({ compact = false, withIcon = false }: { compact?: boolean; withIcon?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const { settings } = useSiteData();
  if (settings.enableLanguageSwitcher === false) return null;
  return <div aria-label="Choose language" className={`flex items-center rounded-xl border border-[#eadfcf] bg-[#fffaf1] p-0.5 text-[11px] font-bold min-[360px]:p-1 min-[360px]:text-xs ${compact ? 'gap-0' : 'gap-0.5'}`}>
    {withIcon && <Globe size={14} className="ml-1 hidden shrink-0 text-[#a9793c] min-[375px]:block" aria-hidden="true" />}
    <button type="button" onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={`rounded-lg px-1.5 py-1 leading-none transition min-[360px]:inline-flex min-[360px]:min-h-10 min-[360px]:min-w-10 min-[360px]:items-center min-[360px]:justify-center min-[360px]:px-2.5 min-[360px]:py-2 ${language === 'en' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>EN</button>
    <span aria-hidden="true" className="text-[#d8cbb7]">|</span>
    <button type="button" onClick={() => setLanguage('kn')} aria-pressed={language === 'kn'} className={`rounded-lg px-1.5 py-1 leading-none transition min-[360px]:inline-flex min-[360px]:min-h-10 min-[360px]:min-w-10 min-[360px]:items-center min-[360px]:justify-center min-[360px]:px-2.5 min-[360px]:py-2 ${language === 'kn' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>ಕನ್ನಡ</button>
    {withIcon && <ChevronDown size={14} className="mr-1 hidden shrink-0 text-[#a9793c] min-[375px]:block" aria-hidden="true" />}
  </div>;
}
