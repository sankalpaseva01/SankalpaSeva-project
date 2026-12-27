'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { temples as fallbackTemples } from '../app/temple-sevas/temple-data';
import { onlinePujas as fallbackOnlinePujas } from '../app/online-pujas/puja-data';
import { defaultPanditServices, pandits as fallbackPandits } from '../app/pandit-booking/pandit-data';
import { defaultHomeContent } from './home-content';
import { defaultButtons, defaultSections, defaultSettings } from './site-defaults';
import { CMS_TABLES, isSupabaseConfigured } from './supabase/client';
import { fetchPublicSnapshot, type PublicSnapshot } from './supabase/services';

type SiteDataContextValue = PublicSnapshot & {
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  source: 'fallback' | 'supabase' | 'error';
  refresh: () => Promise<void>;
};

const initialSnapshot: PublicSnapshot = {
  homeContent: defaultHomeContent,
  pandits: fallbackPandits,
  panditServices: defaultPanditServices,
  temples: fallbackTemples,
  onlinePujas: fallbackOnlinePujas,
  banners: [],
  buttons: defaultButtons,
  sections: defaultSections,
  settings: defaultSettings,
};

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<PublicSnapshot>(initialSnapshot);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'fallback' | 'supabase' | 'error'>('fallback');
  const mountedRef = useRef(true);
  const requestVersion = useRef(0);

  const load = useCallback(async (initial: boolean) => {
    if (!isSupabaseConfigured) return;
    const version = ++requestVersion.current;
    if (initial) setLoading(true);
    else setRefreshing(true);
    try {
      const next = await fetchPublicSnapshot();
      if (!mountedRef.current || version !== requestVersion.current) return;
      setSnapshot(next);
      setError(null);
      setSource('supabase');
    } catch (cause) {
      if (!mountedRef.current || version !== requestVersion.current) return;
      setError(cause instanceof Error ? cause.message : 'Unable to load live content.');
      setSource('error');
    } finally {
      if (mountedRef.current && version === requestVersion.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  const refresh = useCallback(async () => {
    await load(false);
  }, [load]);

  const pathname = usePathname();
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  // Same-browser sync: the admin panel fires this event after every mutation.
  useEffect(() => {
    let timer: number | null = null;
    const onChanged = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => { void load(false); }, 120);
    };
    window.addEventListener('sankalpseva:cms-changed', onChanged);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('sankalpseva:cms-changed', onChanged);
    };
  }, [load]);

  useEffect(() => {
    mountedRef.current = true;
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    void load(true);
    const onVisible = () => { if (document.visibilityState === 'visible') void load(false); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    // Optional realtime sync: any CMS change refreshes the public snapshot.
    let cleanup: (() => void) | null = null;
    let cancelled = false;
    void import('./supabase/client').then(({ getSupabaseClient }) => {
      const client = getSupabaseClient();
      if (!client || !mountedRef.current || cancelled) return;
      const channel = client.channel(`site-data-public-${Date.now()}-${Math.random().toString(36).slice(2)}`);
      let timer: number | null = null;
      for (const table of CMS_TABLES) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(() => { void load(false); }, 220);
        });
      }
      channel.subscribe();
      cleanup = () => {
        if (timer) window.clearTimeout(timer);
        void client.removeChannel(channel);
      };
    });

    return () => {
      cancelled = true;
      mountedRef.current = false;
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      cleanup?.();
    };
  }, [load]);

  const value = useMemo<SiteDataContextValue>(() => ({
    ...snapshot, loading, refreshing, error, source, refresh,
  }), [snapshot, loading, refreshing, error, source, refresh]);

  return <SiteDataContext.Provider value={value}>
    {children}
    {error && isSupabaseConfigured && !isAdminRoute && <div role="status" data-testid="live-data-notice" className="fixed bottom-3 left-1/2 z-[90] flex w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 items-start gap-2.5 rounded-2xl border border-[#e9c286] bg-[#fff8e8] px-3.5 py-3 text-xs leading-relaxed text-[#6b4a22] shadow-[0_12px_35px_rgba(80,45,10,.22)] sm:text-sm">
      <AlertTriangle size={17} className="mt-0.5 shrink-0 text-[#c06a12]" aria-hidden="true" />
      <p className="min-w-0 flex-1"><span className="font-bold">Live content unavailable.</span> Showing saved content. <span className="block truncate text-[11px] text-[#8a6a45]">{error}</span></p>
      <button type="button" onClick={() => { void refresh(); }} disabled={refreshing} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#e6c38a] bg-white px-2.5 py-1.5 font-semibold text-[#8a5518] hover:border-saffron hover:text-saffron disabled:opacity-60">
        <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />Retry
      </button>
    </div>}
  </SiteDataContext.Provider>;
}

export function useSiteData() {
  const context = useContext(SiteDataContext);
  if (!context) throw new Error('useSiteData must be used inside SiteDataProvider');
  return context;
}
