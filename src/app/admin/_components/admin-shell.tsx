'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import {
  ExternalLink, Flame, GalleryHorizontalEnd, Images, Inbox, Landmark, LayoutDashboard, LayoutTemplate, LogOut, Menu, Navigation, RefreshCw, Sparkles, X,
} from 'lucide-react';
import type { AdminIdentity } from '../../../lib/supabase/services';
import { MODULE_META, type ModuleKey } from './admin-types';
import { buttonClasses } from './ui';

const iconMap: Record<ModuleKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  temples: Landmark,
  poojas: Sparkles,
  online: Flame,
  pandits: Sparkles,
  bookings: Inbox,
  banners: GalleryHorizontalEnd,
  buttons: Navigation,
  sections: LayoutTemplate,
  media: Images,
};

const groups: Array<{ label: string; items: ModuleKey[] }> = [
  { label: 'Workspace', items: ['overview'] },
  { label: 'Catalogue', items: ['temples', 'poojas', 'online', 'pandits', 'bookings'] },
  { label: 'Website', items: ['banners', 'buttons', 'sections', 'media'] },
];

function SidebarBody({ active, onSelect, identity, onSignOut, signingOut }: {
  active: ModuleKey;
  onSelect: (key: ModuleKey) => void;
  identity: AdminIdentity;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  const initial = (identity.email || 'A').trim().charAt(0).toUpperCase();
  return <div className="flex h-full min-h-0 flex-col">
    <div className="flex items-center gap-3 px-5 pb-5 pt-6">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/95 shadow-[0_6px_16px_rgba(0,0,0,.25)]">
        <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={40} height={40} className="h-9 w-9 object-contain" />
      </span>
      <div className="min-w-0">
        <p className="font-serif text-lg font-bold leading-tight text-[#fff6e6]">SankalpSeva</p>
        <p className="text-[10px] font-extrabold uppercase tracking-[.18em] text-[#e2ae62]">Admin Studio</p>
      </div>
    </div>

    <nav aria-label="Admin modules" className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
      {groups.map((group) => <div key={group.label} className="mb-4 last:mb-0">
        <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#9b8469]">{group.label}</p>
        <div className="space-y-1">
          {group.items.map((key) => {
            const Icon = iconMap[key];
            const selected = active === key;
            return <button key={key} type="button" onClick={() => onSelect(key)} aria-current={selected ? 'page' : undefined} data-testid={`admin-nav-${key}`}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${selected ? 'bg-gradient-to-r from-[#ff9a2b] to-[#ff7a00] text-white shadow-[0_8px_20px_rgba(255,122,0,.28)]' : 'text-[#d8c7b1] hover:bg-white/[.06] hover:text-white'}`}>
              <Icon size={18} aria-hidden="true" className={selected ? 'text-white' : 'text-[#c9a36b]'} />
              <span className="min-w-0 flex-1 truncate">{MODULE_META[key].label}</span>
            </button>;
          })}
        </div>
      </div>)}
    </nav>

    <div className="border-t border-white/10 px-4 pb-5 pt-4">
      <Link href="/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2.5 text-xs font-semibold text-[#e9d7bf] transition hover:border-[#e6b567]/50 hover:text-white">
        <span className="inline-flex items-center gap-2"><ExternalLink size={14} aria-hidden="true" />View public site</span>
      </Link>
      <div className="mt-3 flex items-center gap-2.5">
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#f6c878] to-[#d99a3a] text-sm font-extrabold text-[#2a1c0c]">{initial}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#9b8469]">Signed in as</p>
          <p data-testid="admin-user-email" title={identity.email} className="truncate text-xs font-semibold text-[#f4e6d2]">{identity.email || 'Admin'}</p>
        </div>
      </div>
      <button type="button" onClick={onSignOut} disabled={signingOut} data-testid="admin-signout"
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-3 py-2.5 text-xs font-bold text-[#f4e6d2] transition hover:border-[#f0b9b2]/50 hover:bg-[#a3261a]/30 hover:text-white disabled:opacity-60">
        <LogOut size={15} aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out'}
      </button>
    </div>
  </div>;
}

export default function AdminShell({ active, onSelect, identity, onSignOut, signingOut, refreshing, onRefresh, children }: {
  active: ModuleKey;
  onSelect: (key: ModuleKey) => void;
  identity: AdminIdentity;
  onSignOut: () => void;
  signingOut: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const meta = MODULE_META[active];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const sidebar = <SidebarBody active={active} onSelect={(key) => { onSelect(key); setMobileOpen(false); }} identity={identity} onSignOut={onSignOut} signingOut={signingOut} />;

  return <div data-testid="admin-dashboard" className="min-h-screen bg-[#fbf5ea] text-[#2b2119]">
    <aside data-testid="admin-sidebar" className="fixed inset-y-0 left-0 z-40 hidden w-[268px] flex-col bg-[radial-gradient(ellipse_at_top,#3a2c1e_0%,#1f1a17_62%)] lg:flex">
      {sidebar}
    </aside>

    {mobileOpen && <>
      <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-[55] bg-[#1f1a17]/60 backdrop-blur-[2px] lg:hidden" />
      <aside id="admin-mobile-sidebar" data-testid="admin-mobile-sidebar" className="fixed inset-y-0 left-0 z-[60] w-[286px] max-w-[86vw] bg-[radial-gradient(ellipse_at_top,#3a2c1e_0%,#1f1a17_62%)] shadow-[0_24px_60px_rgba(0,0,0,.4)] lg:hidden">
        <button type="button" aria-label="Close admin menu" onClick={() => setMobileOpen(false)} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-xl border border-white/15 text-[#f4e6d2] hover:bg-white/10">
          <X size={17} aria-hidden="true" />
        </button>
        {sidebar}
      </aside>
    </>}

    <div className="min-h-screen lg:pl-[268px]">
      <header className="sticky top-0 z-30 border-b border-[#ecd9b8]/80 bg-[#fbf5ea]/92 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1260px] items-center gap-3 px-3 py-3 sm:px-6 lg:px-8 lg:py-4">
          <button type="button" onClick={() => setMobileOpen(true)} aria-label="Open admin menu" aria-controls="admin-mobile-sidebar" aria-expanded={mobileOpen} data-testid="admin-mobile-menu-btn"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e6d3b3] bg-white text-[#5a4630] shadow-sm transition hover:border-saffron hover:text-saffron lg:hidden">
            <Menu size={19} aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 data-testid="admin-page-title" className="truncate font-serif text-xl font-bold leading-tight text-[#2b1f14] sm:text-2xl">{meta.title}</h1>
            <p className="mt-0.5 hidden truncate text-xs leading-relaxed text-[#8a7a68] sm:block sm:text-sm">{meta.description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={onRefresh} disabled={refreshing} aria-label="Refresh data from Supabase" data-testid="admin-refresh"
              className={buttonClasses('secondary', 'sm', 'px-2.5 sm:px-3')}>
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" /><span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main id="admin-content" className="mx-auto w-full max-w-[1260px] px-3 pb-20 pt-5 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  </div>;
}
