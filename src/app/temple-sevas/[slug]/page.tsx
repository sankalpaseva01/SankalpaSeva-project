import { notFound } from 'next/navigation';
import { temples } from '../temple-data';
import TempleDetail from './temple-detail';

export function generateStaticParams() {
  return temples.map((temple) => ({ slug: temple.slug }));
}

export default async function TempleSevaDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const temple = temples.find((item) => item.slug === slug);
  if (!temple) notFound();

  return <TempleDetail temple={temple}/>;
}
