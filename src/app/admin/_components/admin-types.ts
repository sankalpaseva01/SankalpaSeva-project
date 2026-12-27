import type { AdminIdentity, AdminSnapshot } from '../../../lib/supabase/services';
import type { ToastApi } from './ui';

export const MODULES = ['overview', 'temples', 'poojas', 'online', 'pandits', 'bookings', 'banners', 'buttons', 'sections', 'media'] as const;
export type ModuleKey = (typeof MODULES)[number];

export const MODULE_META: Record<ModuleKey, { label: string; title: string; description: string }> = {
  overview: { label: 'Overview', title: 'Overview', description: 'A quick look at everything published on SankalpSeva.' },
  temples: { label: 'Temples', title: 'Temples', description: 'Add temples, upload images and choose which poojas each temple offers.' },
  poojas: { label: 'Temple Pujas', title: 'Temple Pujas', description: 'Manage the pooja catalogue and link each pooja to one or more temples.' },
  online: { label: 'Online Pujas & Services', title: 'Online Pujas & Other Services', description: 'Edit the online pujas and other services listed on the Online Pujas page.' },
  pandits: { label: 'Pandits', title: 'Pandit Booking', description: 'Manage the Pandit Booking catalogue, puja services and incoming booking requests.' },
  bookings: { label: 'Bookings', title: 'Booking Requests', description: 'Review and triage requests submitted from Pandit Booking, Online Pujas and Temple Sevas.' },
  banners: { label: 'Banners', title: 'Banners', description: 'Promotional banners for the homepage, Temple Sevas and Online Pujas pages.' },
  buttons: { label: 'Buttons & Navigation', title: 'Buttons & Navigation', description: 'Control the links shown in the headers, mobile menu and footers.' },
  sections: { label: 'Sections & Settings', title: 'Sections & Site Settings', description: 'Homepage section headings, contact details, cart charges and disclaimer text.' },
  media: { label: 'Media Library', title: 'Media Library', description: 'Upload images to Supabase Storage and reuse them across the site.' },
};

export function isModuleKey(value: string): value is ModuleKey {
  return (MODULES as readonly string[]).includes(value);
}

export type AdminContext = {
  snapshot: AdminSnapshot;
  identity: AdminIdentity;
  toast: ToastApi;
  /** Re-reads every CMS table from Supabase without showing a full-page loader. */
  reload: () => Promise<void>;
  /** Call after any successful mutation: notifies open public pages and refreshes admin data. */
  afterChange: () => Promise<void>;
  /** Switch module (updates the URL hash so modules are deep-linkable). */
  go: (module: ModuleKey) => void;
};
