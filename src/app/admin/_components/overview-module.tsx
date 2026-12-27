'use client';

import { useState } from 'react';
import {
  ArrowRight, CheckCircle2, Database, ExternalLink, Flame, GalleryHorizontalEnd, Images, Landmark, LayoutTemplate, Navigation, RefreshCw, Sparkles, type LucideIcon,
} from 'lucide-react';
import { seedExistingData } from '../../../lib/supabase/services';
import type { AdminContext, ModuleKey } from './admin-types';
import { Button, ConfirmDialog, CountPill } from './ui';

function StatCard({ icon: Icon, label, value, sub, onClick }: { icon: LucideIcon; label: string; value: string | number; sub: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} data-testid={`overview-stat-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
    className="group flex flex-col rounded-2xl border border-[#f0e1c8] bg-white p-4 text-left shadow-[0_6px_18px_rgba(120,75,15,.06)] transition hover:-translate-y-0.5 hover:border-[#e3b25a] hover:shadow-[0_12px_28px_rgba(120,75,15,.12)] sm:p-5">
    <div className="flex items-center justify-between gap-2">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c]"><Icon size={19} aria-hidden="true" /></span>
      <ArrowRight size={16} aria-hidden="true" className="text-[#c9b393] transition group-hover:translate-x-0.5 group-hover:text-saffron" />
    </div>
    <p className="mt-3 font-serif text-3xl font-bold leading-none text-[#2b2119]">{value}</p>
    <p className="mt-1.5 text-sm font-bold text-[#3f2f20]">{label}</p>
    <p className="mt-0.5 text-[11px] leading-relaxed text-[#8a7a68]">{sub}</p>
  </button>;
}

const quickLinks: Array<{ key: ModuleKey; icon: LucideIcon; label: string; text: string }> = [
  { key: 'temples', icon: Landmark, label: 'Add or edit a temple', text: 'Images, gallery, featured flag and the poojas offered there.' },
  { key: 'poojas', icon: Sparkles, label: 'Manage temple pujas', text: 'Create poojas and link each one to multiple temples.' },
  { key: 'online', icon: Flame, label: 'Online pujas & services', text: 'Prices, descriptions, process steps and weekly slots.' },
  { key: 'banners', icon: GalleryHorizontalEnd, label: 'Publish a banner', text: 'Announcements for the homepage, Temple Sevas or Online Pujas.' },
  { key: 'buttons', icon: Navigation, label: 'Edit navigation buttons', text: 'Header, mobile menu and footer links with EN / KN labels.' },
  { key: 'sections', icon: LayoutTemplate, label: 'Sections & site settings', text: 'Headings, contact numbers, cart charges and the disclaimer.' },
];

export default function OverviewModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot } = ctx;
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const activeTemples = snapshot.temples.filter((row) => row.is_active).length;
  const featuredTemples = snapshot.temples.filter((row) => row.is_featured).length;
  const activePoojas = snapshot.poojas.filter((row) => row.is_active).length;
  const onlineCount = snapshot.onlinePujas.filter((row) => row.category !== 'other_service').length;
  const serviceCount = snapshot.onlinePujas.filter((row) => row.category === 'other_service').length;
  const activeBanners = snapshot.banners.filter((row) => row.is_active).length;
  const activeButtons = snapshot.buttons.filter((row) => row.is_active).length;
  const visibleSections = snapshot.sections.filter((row) => row.is_visible).length;
  const isEmptyCatalogue = snapshot.temples.length === 0 && snapshot.poojas.length === 0 && snapshot.onlinePujas.length === 0;

  const runSeed = async () => {
    setSeeding(true);
    try {
      const message = await seedExistingData();
      await ctx.afterChange();
      ctx.toast.success(message);
      setConfirmSeed(false);
    } catch (cause) {
      ctx.toast.error(cause instanceof Error ? cause.message : 'Could not seed the database.');
    } finally {
      setSeeding(false);
    }
  };

  return <div data-testid="module-overview" className="space-y-5">
    <section className="relative overflow-hidden rounded-[24px] border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] p-5 shadow-[0_10px_28px_rgba(120,75,15,.08)] sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#ffdca8]/60 blur-2xl" />
      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eefaf1] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#1f6b3c] ring-1 ring-inset ring-[#bfe3cb]">
            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2f9a55] opacity-70" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#2f9a55]" /></span>
            Live · Supabase connected
          </span>
          <h2 className="mt-2 font-serif text-2xl font-bold leading-tight text-[#3f2f20] sm:text-[28px]">Namaste{ctx.identity.email ? `, ${ctx.identity.email.split('@')[0]}` : ''} 🙏</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#65584b]">Everything you change here is saved to Supabase and pushed to the public website. Open pages refresh automatically — no deploy needed.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button variant="secondary" onClick={() => { void ctx.reload(); }} data-testid="overview-refresh"><RefreshCw size={15} aria-hidden="true" />Reload data</Button>
          <Button onClick={() => ctx.go('temples')} data-testid="overview-add-temple"><Landmark size={15} aria-hidden="true" />Manage temples</Button>
        </div>
      </div>
    </section>

    {isEmptyCatalogue && <section data-testid="overview-empty-seed" className="rounded-2xl border border-dashed border-[#e3b25a] bg-[#fffaf0] p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fff1d6] text-[#c47a1c]"><Database size={21} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-bold text-[#3f2f20]">Your database is empty</h3>
            <p className="mt-0.5 text-sm leading-relaxed text-[#65584b]">Seed the existing temples, poojas, online pujas, banner, navigation buttons, sections and settings so you can start editing right away.</p>
          </div>
        </div>
        <Button onClick={() => setConfirmSeed(true)} data-testid="seed-existing-data" className="sm:shrink-0"><Database size={15} aria-hidden="true" />Seed Existing Data</Button>
      </div>
    </section>}

    <section aria-label="Content summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <StatCard icon={Landmark} label="Temples" value={snapshot.temples.length} sub={`${activeTemples} active · ${featuredTemples} featured`} onClick={() => ctx.go('temples')} />
      <StatCard icon={Sparkles} label="Temple Pujas" value={snapshot.poojas.length} sub={`${activePoojas} active · ${snapshot.templePoojas.length} temple links`} onClick={() => ctx.go('poojas')} />
      <StatCard icon={Flame} label="Online Pujas & Services" value={snapshot.onlinePujas.length} sub={`${onlineCount} online pujas · ${serviceCount} other services`} onClick={() => ctx.go('online')} />
      <StatCard icon={GalleryHorizontalEnd} label="Banners" value={snapshot.banners.length} sub={`${activeBanners} active on the public site`} onClick={() => ctx.go('banners')} />
      <StatCard icon={Navigation} label="Nav Buttons" value={snapshot.buttons.length} sub={`${activeButtons} active across header, menu & footer`} onClick={() => ctx.go('buttons')} />
      <StatCard icon={LayoutTemplate} label="Sections" value={snapshot.sections.length} sub={`${visibleSections} visible on the homepage`} onClick={() => ctx.go('sections')} />
      <StatCard icon={Images} label="Media Library" value={snapshot.media.length} sub={`${snapshot.media.filter((item) => item.storage_path).length} uploaded to Supabase Storage`} onClick={() => ctx.go('media')} />
      <StatCard icon={CheckCircle2} label="Settings" value={snapshot.settings.length} sub="Key/value rows saved in site_settings" onClick={() => ctx.go('sections')} />
    </section>

    <section className="rounded-2xl border border-[#f0e1c8] bg-white p-5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#3f2f20]">Quick actions</h2>
          <p className="mt-0.5 text-sm text-[#7a6a57]">Jump straight into the most common updates.</p>
        </div>
        <CountPill>Tip: use the sidebar to switch modules</CountPill>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return <button key={link.key} type="button" onClick={() => ctx.go(link.key)}
            className="group flex items-start gap-3 rounded-2xl border border-[#f0e1c8] bg-[#fffdf8] p-3.5 text-left transition hover:border-[#e3b25a] hover:bg-white hover:shadow-[0_8px_20px_rgba(120,75,15,.08)]">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff1d6] text-[#c47a1c]"><Icon size={18} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#3f2f20]">{link.label}<ArrowRight size={15} aria-hidden="true" className="shrink-0 text-[#c9b393] transition group-hover:translate-x-0.5 group-hover:text-saffron" /></span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[#7a6a57]">{link.text}</span>
            </span>
          </button>;
        })}
      </div>
    </section>

    <ConfirmDialog open={confirmSeed} title="Seed existing data?" confirmLabel="Seed data" busy={seeding} onCancel={() => setConfirmSeed(false)} onConfirm={() => { void runSeed(); }}
      message="This copies the built-in temples, poojas, online pujas, banner, navigation buttons, homepage sections and default settings into your empty Supabase project. You can edit or delete anything afterwards." />
  </div>;
}
