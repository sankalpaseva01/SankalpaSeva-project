'use client';

import Link from 'next/link';
import { ArrowLeft, Landmark } from 'lucide-react';
import { useSiteData } from '../../../lib/site-data';
import TempleDetail from './temple-detail';

export default function TempleDetailLoader({ slug }: { slug: string }) {
  const { temples, loading } = useSiteData();
  const temple = temples.find((item) => item.slug === slug);

  if (temple) return <TempleDetail temple={temple} />;

  if (loading) {
    return <main className="min-h-screen bg-gradient-to-b from-[#fffdf8] to-cream">
      <div className="mx-auto max-w-[1180px] px-3 py-8 sm:px-8 lg:px-12" aria-busy="true" aria-label="Loading temple">
        <div className="h-20 animate-pulse rounded-2xl border border-[#f0e1c8] bg-white/80" />
        <div className="mt-5 grid gap-4 overflow-hidden rounded-[22px] border border-[#f0e1c8] bg-white p-4 md:grid-cols-2">
          <div className="aspect-[1.3/1] animate-pulse rounded-2xl bg-[#f6ead6] md:aspect-auto md:min-h-[420px]" />
          <div className="space-y-4 py-4"><div className="h-4 w-24 animate-pulse rounded-full bg-[#f6ead6]" /><div className="h-10 w-3/4 animate-pulse rounded-xl bg-[#f1e3cd]" /><div className="h-4 w-full animate-pulse rounded bg-[#f6ead6]" /><div className="h-4 w-5/6 animate-pulse rounded bg-[#f6ead6]" /><div className="h-24 animate-pulse rounded-xl bg-[#fbf3e5]" /></div>
        </div>
        <div className="mt-5 space-y-3 rounded-[22px] border border-[#f0e1c8] bg-white/80 p-5"><div className="h-6 w-48 animate-pulse rounded bg-[#f1e3cd]" />{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-16 animate-pulse rounded-2xl bg-[#fbf3e5]" />)}</div>
      </div>
    </main>;
  }

  return <main className="grid min-h-screen place-items-center bg-gradient-to-b from-[#fffdf8] to-cream px-4 py-12">
    <div className="w-full max-w-md rounded-3xl border border-[#f0e1c8] bg-white p-8 text-center shadow-warm">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fff0d5] text-[#c06a12]"><Landmark size={26} aria-hidden="true" /></span>
      <h1 className="mt-4 font-serif text-2xl font-bold text-[#3f2f20]">Temple not found</h1>
      <p className="mt-2 text-sm leading-relaxed text-[#6b5a48]">This temple may have been renamed, deactivated, or removed from the live catalogue.</p>
      <Link href="/temple-sevas" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200/70"><ArrowLeft size={16} aria-hidden="true" />Back to Temple Sevas</Link>
    </div>
  </main>;
}
