'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useSiteData } from '../lib/site-data';
import { bannerIsScheduled, localized } from '../lib/site-defaults';
import { useLanguage } from './language-provider';
import MobileHomeBanner from './mobile-home-banner';

export default function HomeHero({ children, id, mobile = false }: { children: ReactNode; id?: string; mobile?: boolean }) {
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
  if (mobile) return <MobileHomeBanner image={banner.imageUrl} mobileImage={mobileImage}
    title={title} subtitle={subtitle} cta={cta} href={banner.linkUrl}
    secondary={secondary} secondaryHref={banner.details?.secondary_url} buttonColor={color} overlay={opacity} />;
  const buttonClass = 'mt-3 inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-[#e8af38] to-[#b87912] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#b87912]/20 transition hover:brightness-95 md:mt-4 md:bg-saffron md:bg-none md:px-6 md:py-3 md:text-sm';
  return <section id={id} className="relative mx-3 mt-3.5 overflow-hidden rounded-2xl border border-[#ead8b8] bg-[#fdf3e4] shadow-warm md:mx-0 md:mt-5 md:min-h-[clamp(220px,25vw,450px)]">
    {banner.imageUrl && <div className="absolute inset-0">
      <Image src={banner.imageUrl} alt="" fill priority sizes="100vw" unoptimized={/^https?:\/\//i.test(banner.imageUrl)} className={`object-cover object-left ${mobileImage ? 'hidden md:block' : ''}`} />
      {mobileImage && <Image src={mobileImage} alt="" fill sizes="100vw" unoptimized={/^https?:\/\//i.test(mobileImage)} className="object-cover md:hidden" />}
      {opacity > 0 && <div className="absolute inset-0 bg-black" style={{ opacity }} />}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#fdf3e4]/80 to-[#fdf3e4] [background-image:linear-gradient(90deg,transparent_0%,rgba(253,243,228,.08)_24%,rgba(253,243,228,.88)_48%,#fdf3e4_66%)] md:[background-image:linear-gradient(90deg,transparent,#fdf3e4b3_55%,#fdf3e4)]" />
    </div>}
    <div className={`relative ml-auto flex min-h-[clamp(170px,55vw,245px)] flex-col items-center justify-center px-2 py-3 text-center md:min-h-[clamp(220px,25vw,450px)] md:px-8 ${banner.imageUrl ? 'w-[57%] md:w-[48%]' : 'w-full md:w-[48%]'}`}>
      <h1 className="text-[clamp(1rem,4.7vw,1.5rem)] font-bold leading-tight tracking-tight text-[#94600e] md:text-[clamp(1.7rem,3.2vw,3.5rem)] md:text-[#1f1a17]">{title}</h1>
      {subtitle && <p className="mt-1.5 max-w-lg text-[clamp(.65rem,2.55vw,.9rem)] leading-relaxed text-[#70532b] md:mt-2 md:text-lg md:text-[#5c534e]">{subtitle}</p>}
      {cta && banner.linkUrl && (/^https?:\/\//i.test(banner.linkUrl)
        ? <a className={buttonClass} style={{ backgroundColor: color }} href={banner.linkUrl}>{cta}</a>
        : <Link className={buttonClass} style={{ backgroundColor: color }} href={banner.linkUrl}>{cta}</Link>)}
      {secondary && banner.details?.secondary_url && <a className="mt-2 text-sm font-bold text-[#8a4c13] underline" href={banner.details.secondary_url}>{secondary}</a>}
    </div>
  </section>;
}
