'use client';

import { SiteBrandLogo } from '../../site-brand';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { CalendarDays, ChevronLeft, MapPin, MessageCircle, Minus, Plus, Search, ShoppingCart, Sparkles, Star, X } from 'lucide-react';
import { SiteFooter } from '../../site-chrome';
import { useCart } from '../../cart-provider';
import { LanguageSwitch, useLanguage } from '../../language-provider';
import { useSiteData } from '../../../lib/site-data';
import { defaultSettings, localized } from '../../../lib/site-defaults';
import type { Temple } from '../temple-data';
import { getPoojaName, getPoojaPrice } from '../temple-data';

export default function TempleDetail({ temple }: { temple: Temple }) {
  const { language } = useLanguage();
  const { settings } = useSiteData();
  const { items: cartItems, count: cartCount, openCart, addItems, increase, decrease } = useCart();
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [poojaQuery, setPoojaQuery] = useState('');
  const isKannada = language === 'kn';
  const content = isKannada ? temple.kannada : temple;
  const ui = isKannada
    ? {
        all: 'ಎಲ್ಲಾ ದೇವಾಲಯ ಸೇವೆಗಳು',
        type: 'ದೇವಾಲಯ ಸೇವೆ',
        featured: 'ವಿಶೇಷ ಪೂಜೆ',
        info: `${content.name} ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಈ ಸೇವೆ ಮತ್ತು ಇತರ ದೇವಾಲಯ ಪೂಜೆಗಳನ್ನು ನೋಡಿ.`,
        home: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ',
        cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್',
        poojasTitle: 'ಲಭ್ಯವಿರುವ ಪೂಜೆಗಳು',
        poojasSubtitle: 'ನಿಮ್ಮ ಸೇವೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಪ್ರಮಾಣವನ್ನು ಹೊಂದಿಸಿ, ನಂತರ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ.',
        add: 'ಸೇರಿಸಿ',
        decrease: 'ಕಡಿಮೆ ಮಾಡಿ',
        increase: 'ಹೆಚ್ಚಿಸಿ',
        noneSelected: 'ಇನ್ನೂ ಯಾವುದೇ ಪೂಜೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿಲ್ಲ.',
        selectedLabel: 'ಪೂಜೆ(ಗಳು) ಆಯ್ಕೆಯಾಗಿವೆ',
        addToCart: 'ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ',
        inCart: 'ಕಾರ್ಟ್‌ನಲ್ಲಿದೆ',
        perPuja: 'ಪ್ರತಿ ಪೂಜೆಗೆ',
        noPoojas: 'ಈ ದೇವಾಲಯಕ್ಕೆ ಇನ್ನೂ ಪೂಜೆಗಳನ್ನು ಸೇರಿಸಲಾಗಿಲ್ಲ.',
        searchPoojas: 'ಈ ದೇವಾಲಯದ ಪೂಜೆಗಳನ್ನು ಹುಡುಕಿ...',
        noPoojaMatches: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ಪೂಜೆಗಳು ಸಿಗಲಿಲ್ಲ.',
        whatsapp: 'WhatsApp ಮೂಲಕ ಬುಕ್ ಮಾಡಿ',
        templeLabel: 'ದೇವಾಲಯ',
        selectedPoojasLabel: 'ಆಯ್ದ ಪೂಜೆಗಳು',
        whatsappClosing: 'ದಯವಿಟ್ಟು ವಿವರ ಮತ್ತು ಪಾವತಿ ಮಾಹಿತಿ ನೀಡಿ.',
      }
    : {
        all: 'All Temple Sevas',
        type: 'Temple Seva',
        featured: 'Featured Pooja',
        info: `Explore this seva and other temple rituals available at ${content.name}.`,
        home: 'SankalpSeva home',
        cart: 'Shopping cart',
        poojasTitle: 'Available Poojas',
        poojasSubtitle: 'Choose your sevas, set the quantity, then add them to your cart.',
        add: 'Add',
        decrease: 'Decrease',
        increase: 'Increase',
        noneSelected: 'No poojas selected yet.',
        selectedLabel: 'pooja(s) selected',
        addToCart: 'Add to Cart',
        inCart: 'In cart',
        perPuja: 'per puja',
        noPoojas: 'No poojas have been added to this temple yet.',
        searchPoojas: 'Search poojas in this temple...',
        noPoojaMatches: 'No poojas matched your search.',
        whatsapp: 'Book on WhatsApp',
        templeLabel: 'Temple',
        selectedPoojasLabel: 'Selected poojas',
        whatsappClosing: 'Please share the details and payment information.',
      };

  const cartEnabled = settings.enableCart !== false;
  const whatsappEnabled = settings.enableWhatsappBooking !== false;
  const whatsappNumber = (settings.whatsappNumber || defaultSettings.whatsappNumber).replace(/\D/g, '');
  const selectedPoojaLines = Object.entries(selected)
    .filter(([, qty]) => qty > 0)
    .map(([poojaId, qty]) => {
      const pooja = temple.poojas.find((entry) => entry.id === poojaId);
      return pooja ? `- ${getPoojaName(pooja, language)} x ${qty} (₹${getPoojaPrice(pooja) * qty})` : '';
    })
    .filter(Boolean);
  const greeting = localized(
    settings.whatsappMessageEn || defaultSettings.whatsappMessageEn,
    settings.whatsappMessageKn || defaultSettings.whatsappMessageKn,
    language,
  ).trim();
  const whatsappMessage = [
    greeting,
    `${ui.templeLabel}: ${content.name}`,
    ...(selectedPoojaLines.length ? [`${ui.selectedPoojasLabel}:`, ...selectedPoojaLines] : []),
    ui.whatsappClosing,
  ].join('\n');
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  const selectedCount = Object.values(selected).reduce((total, qty) => total + qty, 0);
  const templeCartCount = cartItems.filter((item) => item.templeSlug === temple.slug).reduce((total, item) => total + item.qty, 0);
  const cartQuantity = (poojaId: string) => cartItems.find((item) => item.templeSlug === temple.slug && item.poojaId === poojaId)?.qty ?? 0;
  const visiblePoojas = temple.poojas.filter((pooja) => {
    const q = poojaQuery.trim().toLowerCase();
    if (!q) return true;
    return [pooja.name, pooja.nameKn, pooja.description || '', pooja.descriptionKn || '', pooja.details?.category || '']
      .join(' ').toLowerCase().includes(q);
  });

  const addPooja = (poojaId: string) => {
    setSelected((current) => ({ ...current, [poojaId]: 1 }));
  };

  const increasePooja = (poojaId: string) => {
    setSelected((current) => ({ ...current, [poojaId]: (current[poojaId] || 0) + 1 }));
  };

  const decreasePooja = (poojaId: string) => {
    setSelected((current) => {
      const next = { ...current };
      const value = (next[poojaId] || 0) - 1;
      if (value <= 0) delete next[poojaId];
      else next[poojaId] = value;
      return next;
    });
  };

  const handleAddToCart = () => {
    if (!cartEnabled) return;
    const items = Object.entries(selected)
      .filter(([, qty]) => qty > 0)
      .map(([poojaId, qty]) => ({ templeSlug: temple.slug, poojaId, qty }));
    if (!items.length) return;
    addItems(items);
    setSelected({});
  };

  return <main className="min-h-screen bg-gradient-to-b from-[#fffdf8] to-cream">
    <header className="mobile-header-bg sticky top-0 z-40 border-b border-[#e9d6b4] shadow-[0_6px_18px_rgba(138,90,25,.08)]">
      <div className="mx-auto flex h-20 max-w-[1180px] items-center gap-2 px-3 sm:gap-3 sm:px-6 md:h-24 md:px-8">
        <Link href="/" aria-label={ui.home} className="shrink-0">
          <SiteBrandLogo width={76} height={76} priority className="h-12 w-12 object-contain sm:h-16 sm:w-16 md:h-[68px] md:w-[68px]" />
        </Link>
        <Link href="/temple-sevas" aria-label={ui.all} className="inline-flex min-h-10 min-w-0 shrink-0 items-center gap-1 rounded-xl px-1.5 py-2 text-xs font-semibold text-[#695743] transition hover:bg-white hover:text-saffron sm:px-2 sm:text-sm">
          <ChevronLeft size={18} className="shrink-0" aria-hidden="true" />
          <span className="sm:hidden">{isKannada ? 'ಹಿಂದೆ' : 'Back'}</span>
          <span className="hidden sm:inline">{ui.all}</span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitch compact />
          {cartEnabled && <button type="button" aria-label={ui.cart} onClick={openCart} className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#e8d9bf] bg-white text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron">
            <ShoppingCart size={18} aria-hidden="true" />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-saffron px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#fdf7ea]">{cartCount}</span>}
          </button>}
        </div>
      </div>
    </header>

    <div className="mx-auto max-w-[1180px] px-3 pb-12 pt-4 sm:px-8 sm:pt-5 lg:px-12">
      <article className="grid grid-cols-1 overflow-hidden rounded-[22px] border border-[#f0e1c8] bg-white shadow-[0_10px_30px_rgba(120,75,15,.09)] md:grid-cols-[1.05fr_.95fr]">
        <div className="relative aspect-[1.3/1] w-full overflow-hidden bg-[#f3eadb] md:aspect-auto md:min-h-[500px]"><Image src={temple.image} unoptimized={/^https?:\/\//i.test(temple.image)} alt={content.name} fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-cover"/></div>
        <div className="flex min-w-0 flex-col justify-center p-5 sm:p-9 lg:p-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="w-fit rounded-full bg-[#fff5e2] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#96620b]">{ui.type}</span>
            <span aria-label={`${isKannada ? 'ರೇಟಿಂಗ್' : 'Rating'} ${temple.rating}`} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#fff7df] px-2.5 py-1.5 text-sm font-bold text-[#9a6b00]"><Star size={16} fill="currentColor"/>{temple.rating.toFixed(1)}</span>
          </div>
          <h1 className="break-words text-[clamp(1.25rem,7.6vw,1.875rem)] font-bold leading-tight tracking-tight text-ink sm:text-4xl">{content.name}</h1>
          <p className="mt-4 text-base leading-relaxed text-muted">{content.description}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="flex items-center gap-2 rounded-xl border border-[#efe6d7] bg-[#fffaf1] p-3 text-sm font-medium text-[#51483f]"><MapPin size={17} className="text-saffron"/>{content.location}</div><div className="flex items-center gap-2 rounded-xl border border-[#efe6d7] bg-[#fffaf1] p-3 text-sm font-medium text-[#51483f]"><CalendarDays size={17} className="text-saffron"/>{content.availability}</div></div>
          <section className="mt-6 rounded-xl border border-[#f0e7d8] bg-gradient-to-br from-white to-[#fffaf1] p-4 sm:p-5"><h2 className="text-sm font-bold uppercase tracking-wide text-[#756249]">{ui.featured}</h2><div className="mt-2 flex items-center gap-2 text-lg font-bold text-ink"><Sparkles size={18} className="text-gold"/>{content.featuredPuja}</div><p className="mt-2 text-sm leading-relaxed text-muted">{ui.info}</p></section>
        </div>
      </article>

      {temple.details && Object.values(temple.details).some(Boolean) && <section className="mt-5 rounded-[22px] border border-[#f0e1c8] bg-white p-5 sm:p-7">
        {[
          [isKannada ? 'ಇತಿಹಾಸ' : 'Temple history', (isKannada && temple.details.history_kn) || temple.details.history_en],
          [isKannada ? 'ಸಮಯ' : 'Temple timings', (isKannada && temple.details.timings_kn) || temple.details.timings_en],
          [isKannada ? 'ರಾಜ್ಯ' : 'State', temple.details.state],
          [isKannada ? 'ಸಂಪರ್ಕ' : 'Contact', temple.details.contact],
        ].filter(([, value]) => value).map(([label, value]) => <div key={label} className="mb-3 last:mb-0">
          <h2 className="font-bold text-[#755025]">{label}</h2><p className="whitespace-pre-line text-sm leading-relaxed text-muted">{value}</p>
        </div>)}
      </section>}
      {!!temple.gallery?.length && <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {temple.gallery.map((src, index) => <div key={`${src}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#f3eadb]">
          <Image src={src} unoptimized={/^https?:\/\//i.test(src)} alt={`${content.name} ${index + 1}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
        </div>)}
      </div>}

      <section aria-labelledby="temple-poojas-heading" className="mt-6 rounded-[22px] border border-[#f0e1c8] bg-gradient-to-b from-[#fffdf8] to-[#fdf5e6] p-4 shadow-[0_8px_22px_rgba(120,75,15,.08)] sm:p-6 lg:p-8">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c] shadow-[0_4px_10px_rgba(200,130,40,.16)]"><Sparkles size={20} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h2 id="temple-poojas-heading" className="font-serif text-xl font-bold leading-tight text-[#3f2f20] sm:text-2xl">{ui.poojasTitle}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#7a6a57]">{ui.poojasSubtitle}</p>
          </div>
        </div>

        {temple.poojas.length > 6 && (
          <div className="relative mt-4">
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a7b50]" />
            <input
              type="search"
              value={poojaQuery}
              onChange={(event) => setPoojaQuery(event.target.value)}
              aria-label={ui.searchPoojas}
              placeholder={ui.searchPoojas}
              className="h-11 w-full rounded-xl border border-[#eadcc4] bg-white pl-10 pr-10 text-base text-ink outline-none placeholder:text-[#9a8c7c] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50 sm:text-sm"
            />
            {poojaQuery && (
              <button type="button" onClick={() => setPoojaQuery('')} aria-label={isKannada ? 'ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ' : 'Clear search'} className="absolute right-0.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-[#8a7864] hover:bg-[#fff4e2] hover:text-saffron">
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        <ul className="mt-5 space-y-3">
          {temple.poojas.length === 0 && <li className="rounded-2xl border border-dashed border-[#e3c48f] bg-white/70 px-4 py-8 text-center text-sm font-medium text-[#7a6a57]">{ui.noPoojas}</li>}
          {temple.poojas.length > 0 && visiblePoojas.length === 0 && <li className="rounded-2xl border border-dashed border-[#e3c48f] bg-white/70 px-4 py-8 text-center text-sm font-medium text-[#7a6a57]">{ui.noPoojaMatches}</li>}
          {visiblePoojas.map((pooja) => {
            const name = getPoojaName(pooja, language);
            const price = getPoojaPrice(pooja);
            const inCart = cartQuantity(pooja.id);
            const qty = inCart || selected[pooja.id] || 0;
            const detailImage = pooja.details?.image_url && /^(\/(?!\/)|https?:\/\/)/i.test(pooja.details.image_url) ? pooja.details.image_url : '';
            const detailDesc = (isKannada ? pooja.descriptionKn || pooja.description : pooja.description)?.trim() || '';
            const detailBenefits = (isKannada ? pooja.details?.benefits_kn || pooja.details?.benefits_en : pooja.details?.benefits_en)?.trim() || '';
            const detailExtras = [pooja.details?.duration, pooja.details?.samagri, pooja.details?.slots].map((v) => v?.trim()).filter(Boolean) as string[];
            const hasDetailContent = Boolean(detailImage || detailDesc || detailBenefits || detailExtras.length > 0);
            return <li key={pooja.id} className="flex items-center justify-between gap-2 rounded-2xl border border-[#f0e1c8] bg-white px-3 py-3 shadow-[0_4px_14px_rgba(120,75,15,.05)] sm:gap-3 sm:px-5 sm:py-4">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#fff4df] text-[#c47a1c] sm:h-9 sm:w-9"><Sparkles size={16} aria-hidden="true" /></span>
                <div className="min-w-0">
                  <h3 className="break-words text-sm font-bold leading-snug text-[#3f2f20] sm:text-base">{name}</h3>
                  <p className="mt-0.5 break-words text-[10px] font-semibold uppercase tracking-[.08em] text-[#b07a2a] sm:text-[11px] sm:tracking-[.12em]">{(!isKannada && pooja.details?.category) || content.category}</p>
                  <p className="mt-1 text-sm font-bold text-[#a4550e]">₹{price} <span className="text-xs font-medium text-[#7a6a57]">{ui.perPuja}</span></p>
                  {hasDetailContent && <details className="mt-1 text-xs text-[#65584b]">
                    <summary className="inline-flex min-h-10 cursor-pointer items-center font-semibold text-[#96620b]">{isKannada ? 'ಸೇವೆಯ ವಿವರಗಳು' : 'Seva details'}</summary>
                    {detailImage && <div className="relative my-2 aspect-[16/9] w-full max-w-sm overflow-hidden rounded-lg bg-[#f3eadb]">
                      <Image src={detailImage} unoptimized={/^https?:\/\//i.test(detailImage)} alt={name} fill sizes="(max-width: 768px) 70vw, 320px" className="object-cover" />
                    </div>}
                    {detailDesc && <p>{detailDesc}</p>}
                    {detailBenefits && <p>{detailBenefits}</p>}
                    {detailExtras.map((value, index) => <p key={index}>{value}</p>)}
                  </details>}
                  {cartEnabled && inCart > 0 && <p className="mt-1 text-xs font-semibold text-[#8a5a1f]">{ui.inCart} · {inCart}</p>}
                </div>
              </div>
              {cartEnabled && (qty === 0 ? (
                <button type="button" onClick={() => addPooja(pooja.id)} aria-label={`${ui.add} ${name}`} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2 text-xs font-bold leading-none text-white shadow-md shadow-orange-200/70 transition hover:brightness-105 active:scale-[.98] sm:px-5 sm:text-sm">
                  <Plus size={15} aria-hidden="true" />{ui.add}
                </button>
              ) : (
                <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-[#f0d5a6] bg-[#fffaf1] p-0.5 shadow-sm sm:gap-1 sm:p-1">
                  <button type="button" onClick={() => inCart ? decrease(temple.slug, pooja.id) : decreasePooja(pooja.id)} disabled={inCart === 1} aria-label={`${ui.decrease} ${name}`} className="grid h-10 w-10 place-items-center rounded-full text-[#8a5a1f] transition hover:bg-[#ffefcf] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">
                    <Minus size={15} aria-hidden="true" />
                  </button>
                  <span aria-live="polite" className="min-w-5 text-center text-sm font-bold text-[#3f2f20] sm:min-w-6">{qty}</span>
                  <button type="button" onClick={() => inCart ? increase(temple.slug, pooja.id) : increasePooja(pooja.id)} aria-label={`${ui.increase} ${name}`} className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] text-white shadow-sm transition hover:brightness-105 active:scale-95">
                    <Plus size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </li>;
          })}
        </ul>

        {(cartEnabled || whatsappEnabled) && <div className={`mt-5 flex flex-col gap-2.5 rounded-2xl border border-[#f2cf96] bg-gradient-to-r from-[#fff3dc] via-[#ffefd2] to-[#ffe6bb] p-3.5 shadow-[0_8px_24px_rgba(120,75,15,.18)] [padding-bottom:max(0.875rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:p-5 ${selectedCount > 0 ? 'sticky bottom-2 z-30' : ''}`}>
          <p className="text-sm font-semibold text-[#6b4a22]" role="status">{selectedCount > 0 ? `${selectedCount} ${ui.selectedLabel}` : templeCartCount > 0 ? `${ui.inCart} · ${templeCartCount}` : ui.noneSelected}</p>
          <div className="flex w-full items-center gap-2 sm:w-auto">
            {whatsappEnabled && whatsappNumber.length >= 10 && <a href={whatsappHref} target="_blank" rel="noopener noreferrer" data-testid="temple-whatsapp" className="inline-flex min-h-11 flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#bfe3cb] bg-[#eefaf1] px-3 py-2.5 text-xs font-bold leading-tight text-[#1f6b3c] transition hover:border-[#8fcea4] hover:bg-[#e3f6e8] sm:flex-none sm:px-5 sm:text-sm">
              <MessageCircle size={16} aria-hidden="true" className="shrink-0" />
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">{ui.whatsapp}</span>
            </a>}
            {cartEnabled && <button type="button" onClick={handleAddToCart} disabled={selectedCount === 0} className="inline-flex min-h-11 flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-xs font-bold leading-tight text-white shadow-md shadow-orange-300/60 transition hover:brightness-105 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-none sm:px-6 sm:text-sm">
              <ShoppingCart size={16} aria-hidden="true" className="shrink-0" />{ui.addToCart}
            </button>}
          </div>
        </div>}
      </section>
    </div>
    <SiteFooter />
  </main>;
}
