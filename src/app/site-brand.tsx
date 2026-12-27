'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useSiteData } from '../lib/site-data';
import { localized } from '../lib/site-defaults';
import { useLanguage } from './language-provider';

export function SiteBrandLogo(props: Omit<ImageProps, 'src' | 'alt'>) {
  const { settings } = useSiteData();
  const { language } = useLanguage();
  const src = settings.logoUrl || '/images/sankalpseva-logo.png';
  return <Image {...props} src={src} alt={localized(settings.siteNameEn, settings.siteNameKn, language)} unoptimized={/^https?:\/\//i.test(src)} />;
}

export function SiteIdentityEffects() {
  const { settings } = useSiteData();
  const { language } = useLanguage();
  const pathname = usePathname();
  useEffect(() => {
    if (!settings.faviconUrl) return;
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = settings.faviconUrl;
    document.head.appendChild(icon);
    return () => icon.remove();
  }, [settings.faviconUrl]);
  const announcement = localized(settings.announcementEn, settings.announcementKn, language);
  const linkLabel = localized(settings.announcementLinkLabelEn, settings.announcementLinkLabelKn, language);
  const href = settings.announcementLink.trim();
  if (pathname.startsWith('/admin') || settings.announcementBar === false || !announcement.trim()) return null;
  return <aside className="bg-[#fff1d6] px-4 py-2 text-center text-sm font-semibold text-[#704516]" role="status">
    <span>{announcement}</span>
    {href && linkLabel && (href.startsWith('http') ? <a href={href} target="_blank" rel="noopener noreferrer" className="ml-2 underline decoration-[#d49a4a] underline-offset-2 hover:text-saffron">{linkLabel}</a> : <a href={href} className="ml-2 underline decoration-[#d49a4a] underline-offset-2 hover:text-saffron">{linkLabel}</a>)}
  </aside>;
}

export function SiteSocialLinks() {
  const { settings } = useSiteData();
  const links = [['Instagram', settings.instagramUrl], ['Facebook', settings.facebookUrl], ['YouTube', settings.youtubeUrl]];
  return <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs font-semibold text-[#8a5a1f] lg:justify-start">
    {links.filter(([, url]) => /^https?:\/\//i.test(url)).map(([label, url]) => <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="hover:underline">{label}</a>)}
  </div>;
}
