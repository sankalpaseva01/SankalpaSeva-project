import TempleSevasClient from './temple-sevas-client';

export const metadata = {
  title: 'Temple Sevas | SankalpSeva',
  description: 'Explore temple sevas with SankalpSeva.',
};

export default function TempleSevasPage() {
  return <main className="min-h-screen bg-gradient-to-b from-[#fffdf8] to-cream">
    <TempleSevasClient />
  </main>;
}
