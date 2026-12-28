import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type MobileHomeBannerProps = {
  image?: string;
  mobileImage?: string;
  title: string;
  subtitle?: string;
  cta?: string;
  href?: string;
  secondary?: string;
  secondaryHref?: string;
  buttonColor?: string;
  overlay?: number;
};

export default function MobileHomeBanner({
  image, mobileImage, title, subtitle, cta, href, secondary, secondaryHref, buttonColor, overlay = 0
}: MobileHomeBannerProps) {
  const src = mobileImage || image;
  const buttonClass = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#a9620b] to-[#864900] px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_12px_rgba(133,74,11,.25)] ring-1 ring-[#d6a653]/60 transition hover:brightness-110 active:scale-[.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#995b12]';
  const buttonContent = <>{cta}<ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" /></>;

  return <section data-home-hero className="relative mx-3 mt-3.5 overflow-hidden rounded-[22px] border border-[#e4c589] bg-[#fff7e8] shadow-[0_8px_22px_rgba(132,83,18,.14)] md:hidden">
    {src && <div className="relative aspect-[2.35/1] overflow-hidden bg-[#f4dfb9]">
      <Image src={src} alt="" fill priority sizes="(max-width: 767px) 100vw, 1px"
        unoptimized={/^https?:\/\//i.test(src)} className={`object-cover ${mobileImage ? 'object-center' : 'object-left'}`} />
      {overlay > 0 && <div className="absolute inset-0 bg-black" style={{ opacity: overlay }} />}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#fff7e8]/85 to-transparent" />
    </div>}
    <div className="relative flex flex-col items-center px-5 pb-5 pt-3 text-center">
      <div aria-hidden="true" className="mb-2 flex w-24 items-center justify-center gap-1.5 text-[#c58a32]">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d6a653]" />
        <span className="h-2 w-2 rotate-45 rounded-[1px] border border-[#b67b24] bg-[#f6d98f]" />
        <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d6a653]" />
      </div>
      <h1 className="font-serif text-[clamp(1.3rem,6vw,1.75rem)] font-bold leading-tight tracking-tight text-[#754508]">{title}</h1>
      {subtitle && <p className="mt-1.5 max-w-[32rem] text-[clamp(.8125rem,3.6vw,.95rem)] leading-relaxed text-[#654c30]">{subtitle}</p>}
      {cta && href && <div className="mt-3.5">
        {/^https?:\/\//i.test(href)
          ? <a href={href} className={buttonClass} style={{ backgroundColor: buttonColor }}>{buttonContent}</a>
          : <Link href={href} className={buttonClass} style={{ backgroundColor: buttonColor }}>{buttonContent}</Link>}
      </div>}
      {secondary && secondaryHref && <a href={secondaryHref} className="mt-2 text-sm font-bold text-[#805012] underline">{secondary}</a>}
    </div>
  </section>;
}
