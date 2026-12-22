'use client';

import { createContext, useContext, useEffect, useState } from 'react';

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

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return <div aria-label="Choose language" className={`flex items-center rounded-xl border border-[#eadfcf] bg-[#fffaf1] p-1 text-xs font-bold ${compact ? 'gap-0' : 'gap-0.5'}`}>
    <button type="button" onClick={() => setLanguage('en')} aria-pressed={language === 'en'} className={`rounded-lg px-2 py-1.5 transition ${language === 'en' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>EN</button>
    <span className="text-[#d8cbb7]">|</span>
    <button type="button" onClick={() => setLanguage('kn')} aria-pressed={language === 'kn'} className={`rounded-lg px-2 py-1.5 transition ${language === 'kn' ? 'bg-white text-saffron shadow-sm' : 'text-[#786a5b] hover:text-saffron'}`}>ಕನ್ನಡ</button>
  </div>;
}
