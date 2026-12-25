'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { bannerIsScheduled, localized, type BannerPlacement } from '../lib/site-defaults';

export default function SiteBanners({ placement, className = '' }: { placement: BannerPlacement; className?: string }) {
  const { language } = useLanguage();
  const { banners } = useSiteData();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(timer); }, []);
  const active = banners
    .filter((banner) => bannerIsScheduled(banner, now) && (banner.placement === placement || banner.placement === 'general'))
    .sort((a, b) => a.sortOrder - b.sortOrder);
  if (!active.length) return null;

  return <section aria-label={language === 'kn' ? 'ಪ್ರಚಾರ ಫಲಕಗಳು' : 'Announcements'} className={`space-y-3 ${className}`}>
    {active.map((banner) => {
      const title = localized(banner.titleEn, banner.titleKn, language);
      const subtitle = localized(banner.subtitleEn, banner.subtitleKn, language);
      const cta = localized(banner.ctaLabelEn, banner.ctaLabelKn, language);
      const secondary = localized(banner.details?.secondary_label_en || '', banner.details?.secondary_label_kn || '', language);
      const mobileImage = banner.details?.mobile_image_url;
      const color = /^#[0-9a-f]{6}$/i.test(banner.details?.button_color || '') ? banner.details?.button_color : undefined;
      const hasLink = Boolean(banner.linkUrl);
      const isExternal = /^https?:\/\//i.test(banner.linkUrl);
      const ctaClass = 'inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2 text-xs font-bold text-white shadow-md shadow-orange-200/70 transition hover:brightness-105 sm:text-sm';
      return <article key={banner.id} className="relative overflow-hidden rounded-[22px] border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] shadow-[0_8px_22px_rgba(120,75,15,.09)]">
        <div className={`grid items-center gap-4 p-4 sm:p-5 ${banner.imageUrl ? 'sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : ''}`}>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff1d6] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#9a5a12]"><Sparkles size={12} aria-hidden="true" />{language === 'kn' ? 'ವಿಶೇಷ ಪ್ರಕಟಣೆ' : 'Special update'}</span>
            <h2 className="mt-2 font-serif text-xl font-bold leading-tight text-[#3f2f20] sm:text-2xl">{title}</h2>
            {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-[#65584b]">{subtitle}</p>}
            {hasLink && cta && (isExternal
              ? <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" style={{ background: color }} className={`mt-3 ${ctaClass}`}>{cta}<ArrowRight size={15} aria-hidden="true" /></a>
              : <Link href={banner.linkUrl} style={{ background: color }} className={`mt-3 ${ctaClass}`}>{cta}<ArrowRight size={15} aria-hidden="true" /></Link>)}
            {secondary && banner.details?.secondary_url && <a href={banner.details.secondary_url} className="mt-3 block text-sm font-bold text-[#8a4c13] underline">{secondary}</a>}
          </div>
          {banner.imageUrl && <div className="relative aspect-[16/8] min-h-[130px] w-full overflow-hidden rounded-2xl border border-[#eedfc6] bg-[#f3eadb]">
            <Image src={banner.imageUrl} unoptimized={/^https?:\/\//i.test(banner.imageUrl)} alt={title} fill sizes="(max-width: 640px) 100vw, 50vw" className={`object-cover ${mobileImage ? 'hidden sm:block' : ''}`} />
            {mobileImage && <Image src={mobileImage} unoptimized={/^https?:\/\//i.test(mobileImage)} alt={title} fill sizes="100vw" className="object-cover sm:hidden" />}
            <div className="absolute inset-0 bg-black" style={{ opacity: Math.min(100, Math.max(0, Number(banner.details?.overlay_percent) || 0)) / 100 }} />
          </div>}
        </div>
      </article>;
    })}
  </section>;
}
