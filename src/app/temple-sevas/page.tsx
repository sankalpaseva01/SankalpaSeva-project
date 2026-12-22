import Image from 'next/image';
import SevaFilters from './seva-filters';
import TempleSevasHeader from './temple-sevas-header';

export const metadata = {
  title: 'Temple Sevas | SankalpSeva',
  description: 'Explore temple sevas with SankalpSeva.',
};

export default function TempleSevasPage() {
  return <main className="min-h-screen bg-gradient-to-b from-[#fffdf8] to-cream">
    <TempleSevasHeader />
    <section aria-label="Temple Sevas banner" className="relative mx-auto aspect-[1.25/1] w-full overflow-hidden border-y border-white shadow-warm sm:aspect-[2/1] md:aspect-[3.28/1] md:max-w-[1440px] md:rounded-2xl md:border">
      <Image src="/images/temple-sevas-banner.png" alt="Ornate Indian temple beneath a clear sky" fill priority sizes="(max-width: 768px) 100vw, 1440px" className="object-cover object-center md:object-fill" />
    </section>
    <SevaFilters />
  </main>;
}
