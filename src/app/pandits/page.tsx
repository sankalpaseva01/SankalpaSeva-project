import type { Metadata } from 'next';
import PanditBooking from '../pandit-booking/pandit-booking';

export const metadata: Metadata = {
  title: 'Pandit Booking | SankalpSeva',
  description: 'Browse Pandit profiles and request a ritual booking on WhatsApp.',
};

export default function Page() {
  return <PanditBooking />;
}
