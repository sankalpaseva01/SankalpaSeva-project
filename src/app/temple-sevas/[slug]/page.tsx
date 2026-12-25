import { temples } from '../temple-data';
import TempleDetailLoader from './temple-detail-loader';

export function generateStaticParams() {
  return temples.map((temple) => ({ slug: temple.slug }));
}

export default async function TempleSevaDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <TempleDetailLoader slug={slug} />;
}
