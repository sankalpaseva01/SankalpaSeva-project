import type { Metadata } from 'next';
import OnlinePujas from './online-pujas';

export const metadata: Metadata = {
  title: 'Online Pujas | SankalpSeva',
  description: 'Explore live online Vedic pujas and homas and request a slot with SankalpSeva on WhatsApp.',
};

export default function Page() {
  return <OnlinePujas />;
}
