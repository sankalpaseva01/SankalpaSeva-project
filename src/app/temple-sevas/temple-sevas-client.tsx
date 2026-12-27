'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { SiteFooter } from '../site-chrome';
import SevaFilters from './seva-filters';
import TempleSevasHeader from './temple-sevas-header';
import BookingSteps from './booking-steps';
import SiteBanners from '../site-banners';

export default function TempleSevasClient() {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('q');
    if (initial) setQuery(initial);
  }, []);

  return <>
    <TempleSevasHeader query={query} onQueryChange={setQuery} />
    <section aria-label="Temple Sevas banner" className="mx-auto max-w-[1440px] px-3 pt-4 sm:px-8 lg:px-12">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] border border-[#ead8b8] bg-[#f3eadb] shadow-[0_10px_26px_rgba(120,75,15,.14)] sm:aspect-[2/1] md:aspect-[3.28/1]">
        <Image src="/images/temple-sevas-banner.png" alt="Ornate Indian temple beneath a clear sky" fill priority sizes="(max-width: 768px) 100vw, 1440px" className="object-cover object-[62%_42%] md:object-center" />
      </div>
    </section>
    <SiteBanners placement="temple_sevas" className="mx-auto mt-5 max-w-[1440px] px-3 sm:px-8 lg:px-12" />
    <SevaFilters query={query} />
    <BookingSteps />
    <SiteFooter />
  </>;
}
