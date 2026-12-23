'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';

export type Language = 'en' | 'kn';
type LanguageContextValue = { language: Language; setLanguage: (language: Language) => void };
const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, updateLanguage] = useState<Language>('en');

  useEffect(() => {
    const saved = window.localStorage.getItem('sankalpseva-language');
    const initial: Language = saved === 'kn' || saved === 'en'
      ? saved
      : window.navigator.language.toLowerCase().startsWith('kn') ? 'kn' : 'en';
    updateLanguage(initial);
    document.documentElement.lang = initial;
    updatePageTitle(initial);
  }, []);

  const setLanguage = (next: Language) => {
    updateLanguage(next);
    window.localStorage.setItem('sankalpseva-language', next);
    document.documentElement.lang = next;
    updatePageTitle(next);
  };

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

function updatePageTitle(language: Language) {
  const path = window.location.pathname;
  if (language === 'kn') {
    document.title = path === '/' ? 'ಸಂಕಲ್ಪಸೇವಾ | ಆನ್‌ಲೈನ್ ಪೂಜೆ' : path === '/temple-sevas' ? 'ದೇವಾಲಯ ಸೇವೆಗಳು | ಸಂಕಲ್ಪಸೇವಾ' : 'ದೇವಾಲಯ ಪೂಜೆ | ಸಂಕಲ್ಪಸೇವಾ';
  } else {
    document.title = path === '/' ? 'SankalpSeva | Book Pujas Online' : path === '/temple-sevas' ? 'Temple Sevas | SankalpSeva' : 'Temple Pooja | SankalpSeva';
  }
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export function LanguageSwitch({ compact = false, withIcon = false }: { compact?: boolean; withIcon?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return <div aria-label="Choose language" className={`flex items-center rounded-xl border border-[#eadfcf] bg-[#fffaf1] p-0.5 text-[11px] font-bold min-[360px]:p-1 min-[360px]:text-xs ${compact ? 'gap-0' : 'gap-0.5'}`}>
    {withIcon && <Globe size={14} className="ml-1 hidden shrink-0 text-[#a9793c] min-[375px]:block" aria-hidden="true" />}
    <button type="button" onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={`rounded-lg px-1.5 py-1 leading-none transition min-[360px]:px-2 min-[360px]:py-1.5 min-[360px]:leading-[1rem] ${language === 'en' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>EN</button>
    <span className="text-[#d8cbb7]">|</span>
    <button type="button" onClick={() => setLanguage('kn')} aria-pressed={language === 'kn'} className={`rounded-lg px-1.5 py-1 leading-none transition min-[360px]:px-2 min-[360px]:py-1.5 min-[360px]:leading-[1rem] ${language === 'kn' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>ಕನ್ನಡ</button>
    {withIcon && <ChevronDown size={14} className="mr-1 hidden shrink-0 text-[#a9793c] min-[375px]:block" aria-hidden="true" />}
  </div>;
}
