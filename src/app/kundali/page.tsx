import type { Metadata } from 'next';
import KundaliClient from './kundali-client';

export const metadata: Metadata = {
  title: 'Janma Kundali | SankalpSeva',
  description: 'Generate a Vedic birth chart with local calculations and explore your Kundali in English or Kannada.',
};
export default function Page() { return <KundaliClient />; }
