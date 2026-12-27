'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useSiteData } from '../lib/site-data';
import { bannerIsScheduled, localized } from '../lib/site-defaults';
import { useLanguage } from './language-provider';

export default function HomeHero({ children, id }: { children: ReactNode; id?: string }) {
  const { banners, source } = useSiteData();
  const { language } = useLanguage();
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(timer); }, []);
  const banner = banners.filter((item) => bannerIsScheduled(item, now) && item.placement === 'home_hero')
    .sort((a, b) => a.sortOrder - b.sortOrder)[0];
  if (!banner) return source === 'supabase' ? null : <>{children}</>;
  const title = localized(banner.titleEn, banner.titleKn, language);
  const subtitle = localized(banner.subtitleEn, banner.subtitleKn, language);
  const cta = localized(banner.ctaLabelEn, banner.ctaLabelKn, language);
  const mobileImage = banner.details?.mobile_image_url;
  const secondary = localized(banner.details?.secondary_label_en || '', banner.details?.secondary_label_kn || '', language);
  const color = /^#[0-9a-f]{6}$/i.test(banner.details?.button_color || '') ? banner.details?.button_color : undefined;
  const opacity = Math.min(100, Math.max(0, Number(banner.details?.overlay_percent) || 0)) / 100;
  const buttonClass = 'mt-4 inline-flex items-center justify-center rounded-xl bg-saffron px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-95';
  return <section id={id} className="relative mt-5 overflow-hidden rounded-2xl border border-[#ead8b8] bg-[#fdf3e4] shadow-warm md:min-h-[clamp(220px,25vw,450px)]">
    {banner.imageUrl && <div className="relative aspect-[2.5/1] w-full md:absolute md:inset-0 md:aspect-auto">
      <Image src={banner.imageUrl} alt="" fill priority sizes="100vw" unoptimized={/^https?:\/\//i.test(banner.imageUrl)} className={`object-cover object-left ${mobileImage ? 'hidden md:block' : ''}`} />
      {mobileImage && <Image src={mobileImage} alt="" fill sizes="100vw" unoptimized={/^https?:\/\//i.test(mobileImage)} className="object-cover md:hidden" />}
      {opacity > 0 && <div className="absolute inset-0 bg-black" style={{ opacity }} />}
      <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent via-[#fdf3e4]/70 to-[#fdf3e4] md:block" />
    </div>}
    <div className="relative flex flex-col items-center justify-center px-5 py-5 text-center md:ml-auto md:min-h-[clamp(220px,25vw,450px)] md:w-[48%] md:px-8">
      <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#1f1a17] md:text-[clamp(1.7rem,3.2vw,3.5rem)]">{title}</h1>
      {subtitle && <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#5c534e] md:text-lg">{subtitle}</p>}
      {cta && banner.linkUrl && (/^https?:\/\//i.test(banner.linkUrl)
        ? <a className={buttonClass} style={{ backgroundColor: color }} href={banner.linkUrl}>{cta}</a>
        : <Link className={buttonClass} style={{ backgroundColor: color }} href={banner.linkUrl}>{cta}</Link>)}
      {secondary && banner.details?.secondary_url && <a className="mt-2 text-sm font-bold text-[#8a4c13] underline" href={banner.details.secondary_url}>{secondary}</a>}
    </div>
  </section>;
}
