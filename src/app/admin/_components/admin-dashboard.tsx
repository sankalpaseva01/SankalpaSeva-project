'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, Loader2, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import { ADMIN_REALTIME_TABLES, isSupabaseConfigured } from '../../../lib/supabase/client';
import {
  fetchAdminIdentity, fetchAdminSnapshot, notifyCmsChanged, signOutAdmin, type AdminIdentity, type AdminSnapshot,
} from '../../../lib/supabase/services';
import AdminShell from './admin-shell';
import { isModuleKey, type AdminContext, type ModuleKey } from './admin-types';
import BannersModule from './banners-module';
import BookingsModule from './bookings-module';
import ButtonsModule from './buttons-module';
import MediaModule from './media-module';
import OnlineModule from './online-module';
import OverviewModule from './overview-module';
import PoojasModule from './poojas-module';
import PanditsModule from './pandits-module';
import SectionsModule from './sections-module';
import TemplesModule from './temples-module';
import AdminSetupCard from './setup-card';
import { Button, ErrorBanner, ListSkeleton, ToastProvider, buttonClasses, useToast } from './ui';

/* -------------------------------------------------------------------------- */
/* Full-screen status cards (auth checking / redirecting / denied)            */
/* -------------------------------------------------------------------------- */

function StatusScreen({ testId, icon, title, message, children }: { testId: string; icon: ReactNode; title: string; message: string; children?: ReactNode }) {
  return <main data-testid={testId} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf4e8] px-3 py-10 sm:px-6">
    <div aria-hidden="true" className="mandala pointer-events-none absolute inset-0 opacity-60" />
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ffdca8]/50 blur-3xl" />
    <div className="relative w-full max-w-md rounded-[24px] border border-[#ecd9b8] bg-[#fffaf2] p-6 text-center shadow-[0_22px_60px_rgba(80,45,10,.18)] sm:p-8">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1d6] text-[#c47a1c]">{icon}</span>
      <h1 className="mt-3 font-serif text-2xl font-bold leading-tight text-[#2b1f14]">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6b5a48]">{message}</p>
      {children && <div className="mt-5 flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">{children}</div>}
    </div>
  </main>;
}

/* -------------------------------------------------------------------------- */
/* Authenticated dashboard                                                    */
/* -------------------------------------------------------------------------- */

function DashboardSkeleton() {
  return <div data-testid="admin-loading" aria-busy="true" aria-label="Loading admin dashboard" className="space-y-4">
    <div className="rounded-[24px] border border-[#ecd9b8] bg-white p-5 sm:p-6">
      <div className="h-3 w-28 animate-pulse rounded bg-[#f1e3cd]" />
      <div className="mt-3 h-7 w-2/3 animate-pulse rounded-lg bg-[#f1e3cd]" />
      <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-[#f7ecdc]" />
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => <div key={index} className="rounded-2xl border border-[#f0e1c8] bg-white p-4"><div className="h-10 w-10 animate-pulse rounded-xl bg-[#f6ead6]" /><div className="mt-3 h-7 w-16 animate-pulse rounded bg-[#f1e3cd]" /><div className="mt-2 h-3 w-24 animate-pulse rounded bg-[#f7ecdc]" /></div>)}
    </div>
    <ListSkeleton rows={3} />
  </div>;
}

function DashboardBody({ identity, onSignOut, signingOut }: { identity: AdminIdentity; onSignOut: () => void; signingOut: boolean }) {
  const toast = useToast();
  const [module, setModule] = useState<ModuleKey>('overview');
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const loadSeq = useRef(0);

  const load = useCallback(async (initial: boolean) => {
    const seq = ++loadSeq.current;
    if (initial) setLoading(true);
    else setRefreshing(true);
    try {
      const next = await fetchAdminSnapshot();
      if (!mountedRef.current || seq !== loadSeq.current) return;
      setSnapshot(next);
      setError(null);
    } catch (cause) {
      if (!mountedRef.current || seq !== loadSeq.current) return;
      setError(cause instanceof Error ? cause.message : 'Could not load data from Supabase.');
    } finally {
      if (mountedRef.current && seq === loadSeq.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Initial load + realtime refresh from other admins / devices.
  useEffect(() => {
    mountedRef.current = true;
    void load(true);

    let cleanup: (() => void) | null = null;
    let cancelled = false;
    void import('../../../lib/supabase/client').then(({ getSupabaseClient }) => {
      const client = getSupabaseClient();
      if (!client || !mountedRef.current || cancelled) return;
      const channel = client.channel(`site-data-admin-${Date.now()}-${Math.random().toString(36).slice(2)}`);
      let timer: number | null = null;
      for (const table of ADMIN_REALTIME_TABLES) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => {
          if (timer) window.clearTimeout(timer);
          timer = window.setTimeout(() => { void load(false); }, 280);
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
      cleanup?.();
    };
  }, [load]);

  // Deep-linkable modules via #hash (e.g. /admin#temples) without scroll jumps.
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (isModuleKey(hash)) setModule(hash);
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const go = useCallback((key: ModuleKey) => {
    setModule(key);
    const nextHash = key === 'overview' ? '' : `#${key}`;
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    } catch {
      // history updates can be blocked in sandboxed frames; module switching still works
    }
  }, []);

  const reload = useCallback(async () => {
    await load(false);
  }, [load]);

  const afterChange = useCallback(async () => {
    notifyCmsChanged();
    await load(false);
  }, [load]);

  const ctx = useMemo<AdminContext | null>(() => (snapshot ? {
    snapshot, identity, toast, reload, afterChange, go,
  } : null), [snapshot, identity, toast, reload, afterChange, go]);

  // If Supabase is reachable but no snapshot has ever loaded, still allow sign out.
  const primaryError = error && !snapshot;

  return <AdminShell active={module} onSelect={go} identity={identity} onSignOut={onSignOut} signingOut={signingOut} refreshing={refreshing}
    onRefresh={() => { void reload(); }}>
    {error && snapshot && <div className="mb-4"><ErrorBanner message={`${error} Showing the last loaded data.`} onRetry={() => { void reload(); }} busy={refreshing} /></div>}

    {primaryError && <div data-testid="admin-load-error" className="space-y-3">
      <ErrorBanner message={error} onRetry={() => { void load(true); }} busy={loading} />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => { void load(true); }} busy={loading}><RefreshCw size={14} aria-hidden="true" />Try again</Button>
        <p className="text-xs leading-relaxed text-[#7a6a57]">If this keeps happening, confirm that <code className="rounded bg-[#f6ecd9] px-1 py-0.5 font-semibold text-[#7a4a12]">supabase/schema.sql</code> has been run and that your account is listed in <code className="rounded bg-[#f6ecd9] px-1 py-0.5 font-semibold text-[#7a4a12]">admin_users</code>.</p>
      </div>
    </div>}

    {!snapshot && !primaryError && <DashboardSkeleton />}

    {snapshot && ctx && (module === 'overview' && <OverviewModule ctx={ctx} />
      || module === 'temples' && <TemplesModule ctx={ctx} />
      || module === 'poojas' && <PoojasModule ctx={ctx} />
      || module === 'online' && <OnlineModule ctx={ctx} />
      || module === 'pandits' && <PanditsModule ctx={ctx} />
      || module === 'bookings' && <BookingsModule ctx={ctx} />
      || module === 'banners' && <BannersModule ctx={ctx} />
      || module === 'buttons' && <ButtonsModule ctx={ctx} />
      || module === 'sections' && <SectionsModule ctx={ctx} />
      || module === 'media' && <MediaModule ctx={ctx} />)}
  </AdminShell>;
}

/* -------------------------------------------------------------------------- */
/* Root auth gate                                                             */
/* -------------------------------------------------------------------------- */

export default function AdminDashboard() {
  const router = useRouter();
  const [identity, setIdentity] = useState<AdminIdentity | null>(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNonce, setAuthNonce] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setChecking(true);
    setAuthError(null);
    fetchAdminIdentity()
      .then((next) => { if (!cancelled) setIdentity(next); })
      .catch((cause) => { if (!cancelled) setAuthError(cause instanceof Error ? cause.message : 'Could not verify your session.'); })
      .finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [authNonce]);

  const isAdmin = Boolean(identity?.isAdmin);

  useEffect(() => {
    if (!isSupabaseConfigured || checking || authError || isAdmin) return;
    if (!identity) router.replace('/admin/login');
  }, [router, checking, authError, isAdmin, identity]);

  if (!isSupabaseConfigured) {
    return <AdminSetupCard onReload={() => window.location.reload()} />;
  }

  if (checking) {
    return <StatusScreen testId="admin-auth-checking" icon={<Loader2 size={24} className="animate-spin" aria-hidden="true" />} title="Checking your session" message="Verifying that you are signed in with an admin account…" />;
  }

  if (authError) {
    return <StatusScreen testId="admin-auth-error" icon={<ShieldAlert size={24} aria-hidden="true" />} title="Could not verify your session" message={authError}>
      <Link href="/" className={buttonClasses('secondary')}><ArrowLeft size={15} aria-hidden="true" />Back to site</Link>
      <Button onClick={() => setAuthNonce((value) => value + 1)}><RefreshCw size={15} aria-hidden="true" />Try again</Button>
    </StatusScreen>;
  }

  if (!identity) {
    return <StatusScreen testId="admin-redirecting" icon={<Loader2 size={24} className="animate-spin" aria-hidden="true" />} title="Sign in required" message="Redirecting you to the admin sign-in page…">
      <Link href="/admin/login" className={buttonClasses('primary')}>Go to sign in</Link>
    </StatusScreen>;
  }

  if (!identity.isAdmin) {
    const signOutAndSwitch = async () => {
      setSigningOut(true);
      try {
        await signOutAdmin();
        router.replace('/admin/login');
        router.refresh();
      } catch (cause) {
        setAuthError(cause instanceof Error ? cause.message : 'Could not sign out. Please try again.');
        setSigningOut(false);
      }
    };
    return <StatusScreen testId="admin-not-authorized" icon={<ShieldAlert size={24} aria-hidden="true" />}
      title="Admin access required"
      message={`You are signed in as ${identity.email || 'this account'}, but it is not listed as an administrator. Ask an existing admin to add your account to the admin_users table (see the bootstrap SQL at the end of supabase/schema.sql), then sign in again.`}>
      <Link href="/" className={buttonClasses('secondary')}><ArrowLeft size={15} aria-hidden="true" />Back to site</Link>
      <Button onClick={() => { void signOutAndSwitch(); }} busy={signingOut} data-testid="admin-denied-signout"><LogOut size={15} aria-hidden="true" />Sign out</Button>
    </StatusScreen>;
  }

  const signOut = async () => {
    setSigningOut(true);
    try {
      await signOutAdmin();
      router.replace('/admin/login');
      router.refresh();
    } catch (cause) {
      setSigningOut(false);
      setAuthError(cause instanceof Error ? cause.message : 'Could not sign out. Please try again.');
    }
  };

  return <ToastProvider>
    <DashboardBody identity={identity} onSignOut={() => { void signOut(); }} signingOut={signingOut} />
  </ToastProvider>;
}
