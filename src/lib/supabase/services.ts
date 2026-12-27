import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from './client';
import type {
  BannerRow, BookingRequestInsert, BookingRequestRow, BookingSource, BookingStatus, Database, MediaRow, NavButtonRow, OnlinePujaRow, PoojaRow, SiteSectionRow, SiteSettingRow,
  TemplePoojaRow, TempleRow,
} from './database.types';
import { temples as fallbackTemples, type Temple, type Pooja } from '../../app/temple-sevas/temple-data';
import { onlinePujas as fallbackOnlinePujas, type OnlinePuja } from '../../app/online-pujas/puja-data';
import { defaultPanditServices, pandits, panditsFromSettings, panditServicesFromSettings, type Pandit, type PanditService } from '../../app/pandit-booking/pandit-data';
import { defaultHomeContent, homeContentFromSettings, type HomeContent } from '../home-content';
import {
  defaultButtons, defaultMedia, defaultSections, defaultSettings, seedBanners, settingsFromRows, settingsToKeyValues,
  type Banner, type BannerPlacement, type MediaItem, type NavButton, type NavLocation, type NavStyle, type SiteSection, type SiteSettings,
} from '../site-defaults';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Db = SupabaseClient<any, 'public', any>;

function db(): Db {
  const client = getSupabaseClient();
  if (!client) throw new Error('Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart the dev server.');
  return client as unknown as Db;
}

export function friendlyError(error: unknown): string {
  const value = (error || {}) as { message?: string; code?: string; details?: string };
  const message = value.message || 'Something went wrong. Please try again.';
  if (value.code === '23505') return 'A record with this slug or key already exists. Choose a different one.';
  if (value.code === '23503') return 'This record is linked to other content and cannot be changed that way.';
  if (value.code === '42501' || /row-level security|permission denied/i.test(message)) return 'You do not have permission for this action. Sign in with an admin account.';
  if (/invalid api key/i.test(message)) return 'Invalid Supabase API key. Copy the full publishable/anon key from Supabase Dashboard → Project Settings → API Keys into .env.local and restart the dev server.';
  if (/Failed to fetch|NetworkError|fetch failed/i.test(message)) return 'Could not reach Supabase. Check your internet connection and project URL.';
  if (value.code === 'PGRST205' || /schema cache|Could not find the table|relation .* does not exist/i.test(message)) {
    return 'A required Supabase table is missing. Run supabase/schema.sql (and supabase/booking-requests.sql for the live project) in the Supabase SQL Editor, then try again.';
  }
  return message;
}

/** True when an error is only caused by the optional booking_requests migration not being applied yet. */
function isMissingTableError(error: unknown): boolean {
  const value = (error || {}) as { message?: string; code?: string; details?: string };
  const message = `${value.message || ''} ${value.details || ''}`;
  return value.code === '42P01' || value.code === 'PGRST205' || /Could not find the table|schema cache|relation .* does not exist/i.test(message);
}

const BOOKING_TABLE_MISSING_MESSAGE = 'Booking requests are not set up in Supabase yet. Run supabase/booking-requests.sql in the Supabase SQL Editor, then try again.';

function missingBookingTable(error: unknown): boolean {
  return isMissingTableError(error);
}

export function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70);
}

/* -------------------------------------------------------------------------- */
/* Auth helpers                                                               */
/* -------------------------------------------------------------------------- */

export type AdminIdentity = { userId: string; email: string; isAdmin: boolean };

function friendlyAuthError(error: unknown): string {
  const message = (error as { message?: string } | null)?.message || 'Sign in failed. Please try again.';
  if (/invalid login credentials/i.test(message)) return 'Incorrect email or password.';
  if (/email not confirmed/i.test(message)) return 'This email is not confirmed yet. Confirm it from the Supabase Auth email or disable email confirmation for testing.';
  if (/rate limit|too many/i.test(message)) return 'Too many attempts. Please wait a moment and try again.';
  return friendlyError(error);
}

export async function fetchAdminIdentity(): Promise<AdminIdentity | null> {
  const client = db();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const { data: adminFlag, error: rpcError } = await client.rpc('is_admin');
  if (rpcError) throw new Error(friendlyError(rpcError));
  return { userId: data.user.id, email: data.user.email || '', isAdmin: adminFlag === true };
}

export async function signInAdmin(email: string, password: string): Promise<AdminIdentity> {
  const client = db();
  const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error(friendlyAuthError(error));
  const { data: adminFlag, error: rpcError } = await client.rpc('is_admin');
  if (rpcError) throw new Error(friendlyError(rpcError));
  return { userId: data.user.id, email: data.user.email || email.trim(), isAdmin: adminFlag === true };
}

export async function signOutAdmin(): Promise<void> {
  const client = getSupabaseClient();
  if (!client) return;
  await client.auth.signOut();
}

export async function sendAdminPasswordReset(email: string): Promise<void> {
  const client = db();
  const redirectTo = typeof window !== 'undefined' ? `${window.location.origin}/admin/login` : undefined;
  const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  if (error) throw new Error(friendlyAuthError(error));
}

/** Lets every open public page refresh instantly after an admin mutation (same browser, no realtime needed). */
export function notifyCmsChanged() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('sankalpseva:cms-changed'));
}

/* -------------------------------------------------------------------------- */
/* Public data loading + mappers                                              */
/* -------------------------------------------------------------------------- */

export type PublicSnapshot = {
  homeContent: HomeContent;
  pandits: Pandit[];
  panditServices: PanditService[];
  temples: Temple[];
  onlinePujas: OnlinePuja[];
  banners: Banner[];
  buttons: NavButton[];
  sections: SiteSection[];
  settings: SiteSettings;
};

export function mapTempleRow(row: TempleRow, poojas: Pooja[]): Temple {
  const fallback = <T,>(value: T, backup: T) => (value === '' || value === null || value === undefined ? backup : value);
  return {
    slug: row.slug,
    name: row.name_en,
    description: row.description_en,
    rating: Number(row.rating),
    location: row.location_en,
    category: row.category_en,
    availability: row.availability_en,
    featuredPuja: row.featured_puja_en,
    image: row.image_url || '/images/temples/temple-1.webp',
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    details: row.content_details || {},
    distanceKm: Number(row.distance_km),
    poojas,
    kannada: {
      name: fallback(row.name_kn, row.name_en),
      description: fallback(row.description_kn, row.description_en),
      location: fallback(row.location_kn, row.location_en),
      category: fallback(row.category_kn, row.category_en),
      availability: fallback(row.availability_kn, row.availability_en),
      featuredPuja: fallback(row.featured_puja_kn, row.featured_puja_en),
    },
  };
}

export function mapOnlinePujaRow(row: OnlinePujaRow): OnlinePuja {
  const processEn = Array.isArray(row.process_en) ? row.process_en.filter(Boolean) : [];
  const processKn = Array.isArray(row.process_kn) && row.process_kn.filter(Boolean).length ? row.process_kn.filter(Boolean) : processEn;
  return {
    id: row.slug,
    category: row.category === 'other_service' ? 'other_service' : 'online_puja',
    featured: row.is_featured,
    name: { en: row.name_en, kn: row.name_kn || row.name_en },
    price: Number(row.price),
    schedule: { weekday: Number(row.schedule_weekday), hour: Number(row.schedule_hour), minute: Number(row.schedule_minute) },
    description: { en: row.description_en, kn: row.description_kn || row.description_en },
    benefits: { en: row.benefits_en, kn: row.benefits_kn || row.benefits_en },
    process: { en: processEn, kn: processKn },
    duration: { en: row.duration_en, kn: row.duration_kn || row.duration_en },
    digital: { en: row.digital_en, kn: row.digital_kn || row.digital_en },
    details: row.content_details || {},
  };
}

export function mapBannerRow(row: BannerRow): Banner {
  return {
    id: row.id, titleEn: row.title_en, titleKn: row.title_kn || row.title_en, subtitleEn: row.subtitle_en, subtitleKn: row.subtitle_kn || row.subtitle_en,
    imageUrl: row.image_url, linkUrl: row.link_url, ctaLabelEn: row.cta_label_en, ctaLabelKn: row.cta_label_kn || row.cta_label_en,
    placement: row.placement as BannerPlacement, isActive: row.is_active, sortOrder: row.sort_order,
    details: row.content_details || {},
  };
}

export function mapNavButtonRow(row: NavButtonRow): NavButton {
  return {
    id: row.id, labelEn: row.label_en, labelKn: row.label_kn || row.label_en, href: row.href, location: row.location as NavLocation,
    style: row.style as NavStyle, icon: row.icon, isExternal: row.is_external, isActive: row.is_active, sortOrder: row.sort_order,
  };
}

export function mapSectionRow(row: SiteSectionRow): SiteSection {
  return {
    id: row.id, page: row.page, sectionKey: row.section_key, headingEn: row.heading_en, headingKn: row.heading_kn || row.heading_en,
    subheadingEn: row.subheading_en, subheadingKn: row.subheading_kn || row.subheading_en, isVisible: row.is_visible, sortOrder: row.sort_order,
  };
}

export function mapMediaRow(row: MediaRow): MediaItem {
  return {
    id: row.id, fileName: row.file_name, url: row.url, storagePath: row.storage_path, mimeType: row.mime_type, sizeBytes: Number(row.size_bytes),
    altEn: row.alt_en, altKn: row.alt_kn, folder: row.folder, createdAt: row.created_at,
  };
}

export async function fetchPublicSnapshot(): Promise<PublicSnapshot> {
  const client = db();
  const queries = await Promise.all([
    client.from('temples').select('*').eq('is_active', true).order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    client.from('poojas').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    client.from('temple_poojas').select('*').order('sort_order', { ascending: true }),
    client.from('online_pujas').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    client.from('banners').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    client.from('nav_buttons').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
    client.from('site_sections').select('*').eq('is_visible', true).order('sort_order', { ascending: true }),
    client.from('site_settings').select('*'),
  ]);
  const names = ['temples', 'poojas', 'temple_poojas', 'online_pujas', 'banners', 'nav_buttons', 'site_sections', 'site_settings'];
  queries.forEach((result, index) => {
    if (result.error) throw new Error(`${names[index]}: ${friendlyError(result.error)}`);
  });
  const templeRows = (queries[0].data || []) as TempleRow[];
  const poojaRows = (queries[1].data || []) as PoojaRow[];
  const linkRows = (queries[2].data || []) as TemplePoojaRow[];
  const onlineRows = (queries[3].data || []) as OnlinePujaRow[];
  const bannerRows = (queries[4].data || []) as BannerRow[];
  const buttonRows = (queries[5].data || []) as NavButtonRow[];
  const sectionRows = (queries[6].data || []) as SiteSectionRow[];
  const settingRows = (queries[7].data || []) as SiteSettingRow[];

  const poojaById = new Map(poojaRows.map((row) => [row.id, row]));
  const poojasByTemple = new Map<string, Pooja[]>();
  for (const link of linkRows) {
    const row = poojaById.get(link.pooja_id);
    if (!row) continue;
    const list = poojasByTemple.get(link.temple_id) || [];
    list.push({ id: row.slug, name: row.name_en, nameKn: row.name_kn || row.name_en, price: Number(row.price), description: row.description_en, descriptionKn: row.description_kn, details: row.content_details || {} });
    poojasByTemple.set(link.temple_id, list);
  }
  const temples = templeRows.map((row) => mapTempleRow(row, poojasByTemple.get(row.id) || []));
  const buttons = buttonRows.map(mapNavButtonRow);
  const sections = sectionRows.map(mapSectionRow);
  return {
    temples,
    homeContent: homeContentFromSettings(settingRows),
    pandits: panditsFromSettings(settingRows).filter((item) => item.active !== false).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    panditServices: panditServicesFromSettings(settingRows).filter((item) => item.active !== false).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    onlinePujas: onlineRows.map(mapOnlinePujaRow),
    banners: bannerRows.map(mapBannerRow),
    buttons,
    sections,
    settings: settingsFromRows(settingRows),
  };
}

export async function saveHomeContent(content: HomeContent): Promise<void> {
  const { error } = await db().from('site_settings').upsert({ key: 'home_content', value: content }, { onConflict: 'key' });
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

export async function savePanditCatalogue(pandits: Pandit[]): Promise<void> {
  const { error } = await db().from('site_settings').upsert({ key: 'pandit_catalogue', value: pandits }, { onConflict: 'key' });
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

export async function savePanditServices(services: PanditService[]): Promise<void> {
  const { error } = await db().from('site_settings').upsert({ key: 'pandit_services', value: services }, { onConflict: 'key' });
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

/* -------------------------------------------------------------------------- */
/* Booking requests (public submit, admin triage)                             */
/* -------------------------------------------------------------------------- */

export type BookingDraft = {
  source: BookingSource;
  itemSlug?: string;
  itemName: string;
  seva?: string;
  name: string;
  phone?: string;
  email?: string;
  preferredDate?: string;
  nakshatra?: string;
  rashi?: string;
  gotra?: string;
  pada?: string;
  purpose?: string;
  familyDetails?: string;
  details?: Record<string, string | number | boolean>;
  amount?: number;
};

function bookingReference() {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SS-${stamp}-${random}`;
}

/** Public booking submission. Always stored as "pending" — the database policy enforces this too. */
export async function submitBookingRequest(draft: BookingDraft): Promise<BookingRequestRow> {
  const payload: BookingRequestInsert = {
    reference: bookingReference(),
    source: draft.source,
    item_slug: draft.itemSlug || '',
    item_name: draft.itemName.trim().slice(0, 160),
    seva: (draft.seva || '').trim().slice(0, 160),
    name: draft.name.trim().slice(0, 120),
    phone: (draft.phone || '').trim().slice(0, 24),
    email: (draft.email || '').trim().slice(0, 160),
    preferred_date: draft.preferredDate || null,
    nakshatra: (draft.nakshatra || '').trim().slice(0, 80),
    rashi: (draft.rashi || '').trim().slice(0, 80),
    gotra: (draft.gotra || '').trim().slice(0, 80),
    pada: (draft.pada || '').trim().slice(0, 80),
    purpose: (draft.purpose || '').trim().slice(0, 300),
    family_details: (draft.familyDetails || '').trim().slice(0, 800),
    details: draft.details || {},
    amount: Number.isFinite(Number(draft.amount)) ? Number(draft.amount) : 0,
    status: 'pending',
    admin_notes: '',
  };
  const { data, error } = await db().from('booking_requests').insert(payload as never).select().single();
  if (error) {
    if (isMissingTableError(error)) throw new Error(BOOKING_TABLE_MISSING_MESSAGE);
    throw new Error(friendlyError(error));
  }
  return data as BookingRequestRow;
}

export async function updateBookingRequest(id: string, payload: Partial<Pick<BookingRequestRow, 'status' | 'admin_notes'>>): Promise<BookingRequestRow> {
  const { data, error } = await db().from('booking_requests').update(payload as never).eq('id', id).select().single();
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
  return data as BookingRequestRow;
}

export async function deleteBookingRequest(id: string): Promise<void> {
  const { error } = await db().from('booking_requests').delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

/* -------------------------------------------------------------------------- */
/* Admin data + CRUD                                                          */
/* -------------------------------------------------------------------------- */

export type AdminSnapshot = {
  temples: TempleRow[];
  poojas: PoojaRow[];
  templePoojas: TemplePoojaRow[];
  onlinePujas: OnlinePujaRow[];
  banners: BannerRow[];
  buttons: NavButtonRow[];
  sections: SiteSectionRow[];
  settings: SiteSettingRow[];
  media: MediaRow[];
  bookingRequests: BookingRequestRow[];
};

export async function fetchAdminSnapshot(): Promise<AdminSnapshot> {
  const client = db();
  const queries = await Promise.all([
    client.from('temples').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    client.from('poojas').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    client.from('temple_poojas').select('*').order('temple_id', { ascending: true }).order('sort_order', { ascending: true }),
    client.from('online_pujas').select('*').order('sort_order', { ascending: true }),
    client.from('banners').select('*').order('sort_order', { ascending: true }),
    client.from('nav_buttons').select('*').order('location', { ascending: true }).order('sort_order', { ascending: true }),
    client.from('site_sections').select('*').order('page', { ascending: true }).order('sort_order', { ascending: true }),
    client.from('site_settings').select('*').order('key', { ascending: true }),
    client.from('media').select('*').order('created_at', { ascending: false }),
    client.from('booking_requests').select('*').order('created_at', { ascending: false }),
  ]);
  const names = ['temples', 'poojas', 'temple_poojas', 'online_pujas', 'banners', 'nav_buttons', 'site_sections', 'site_settings', 'media', 'booking_requests'];
  // booking_requests is an optional additive migration: keep the admin usable before it is applied.
  let bookingRequests: BookingRequestRow[] = [];
  queries.forEach((result, index) => {
    if (!result.error) return;
    if (index === 9 && isMissingTableError(result.error)) {
      if (process.env.NODE_ENV !== 'production') console.warn(BOOKING_TABLE_MISSING_MESSAGE);
      return;
    }
    throw new Error(`${names[index]}: ${friendlyError(result.error)}`);
  });
  bookingRequests = (queries[9].data || []) as BookingRequestRow[];
  return {
    temples: (queries[0].data || []) as TempleRow[],
    poojas: (queries[1].data || []) as PoojaRow[],
    templePoojas: (queries[2].data || []) as TemplePoojaRow[],
    onlinePujas: (queries[3].data || []) as OnlinePujaRow[],
    banners: (queries[4].data || []) as BannerRow[],
    buttons: (queries[5].data || []) as NavButtonRow[],
    sections: (queries[6].data || []) as SiteSectionRow[],
    settings: (queries[7].data || []) as SiteSettingRow[],
    media: (queries[8].data || []) as MediaRow[],
    bookingRequests,
  };
}

export type MutableTable = 'temples' | 'poojas' | 'online_pujas' | 'banners' | 'nav_buttons' | 'site_sections' | 'media';
type RowFor<T extends MutableTable> = Database['public']['Tables'][T]['Row'];
type InsertFor<T extends MutableTable> = Database['public']['Tables'][T]['Insert'];

export async function insertRecord<T extends MutableTable>(table: T, payload: InsertFor<T>): Promise<RowFor<T>> {
  const { data, error } = await db().from(table).insert(payload as never).select().single();
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
  return data as RowFor<T>;
}

export async function updateRecord<T extends MutableTable>(table: T, id: string, payload: Partial<InsertFor<T>>): Promise<RowFor<T>> {
  const { data, error } = await db().from(table).update(payload as never).eq('id', id).select().single();
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
  return data as RowFor<T>;
}

export async function deleteRecord(table: MutableTable, id: string): Promise<void> {
  const { error } = await db().from(table).delete().eq('id', id);
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

export async function setTemplePoojas(templeId: string, poojaIds: string[]): Promise<void> {
  const client = db();
  const { data: existing, error: readError } = await client.from('temple_poojas').select('pooja_id').eq('temple_id', templeId);
  if (readError) throw new Error(friendlyError(readError));
  const existingIds = ((existing || []) as Array<{ pooja_id: string }>).map((row) => row.pooja_id);
  const removed = existingIds.filter((id) => !poojaIds.includes(id));
  if (removed.length) {
    const { error } = await client.from('temple_poojas').delete().eq('temple_id', templeId).in('pooja_id', removed);
    if (error) throw new Error(friendlyError(error));
  }
  if (poojaIds.length) {
    const links = poojaIds.map((poojaId, index) => ({ temple_id: templeId, pooja_id: poojaId, sort_order: index }));
    const { error } = await client.from('temple_poojas').upsert(links, { onConflict: 'temple_id,pooja_id' });
    if (error) throw new Error(friendlyError(error));
  }
  notifyCmsChanged();
}

export async function setPoojaTemples(poojaId: string, templeIds: string[]): Promise<void> {
  const client = db();
  const { data: existing, error: readError } = await client.from('temple_poojas').select('temple_id').eq('pooja_id', poojaId);
  if (readError) throw new Error(friendlyError(readError));
  const existingIds = ((existing || []) as Array<{ temple_id: string }>).map((row) => row.temple_id);
  const removed = existingIds.filter((id) => !templeIds.includes(id));
  if (removed.length) {
    const { error } = await client.from('temple_poojas').delete().eq('pooja_id', poojaId).in('temple_id', removed);
    if (error) throw new Error(friendlyError(error));
  }
  const added = templeIds.filter((id) => !existingIds.includes(id));
  if (added.length) {
    const links = added.map((templeId, index) => ({ temple_id: templeId, pooja_id: poojaId, sort_order: 50 + index }));
    const { error } = await client.from('temple_poojas').upsert(links, { onConflict: 'temple_id,pooja_id' });
    if (error) throw new Error(friendlyError(error));
  }
  notifyCmsChanged();
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  const values = settingsToKeyValues(settings);
  const rows = Object.entries(values).map(([key, value]) => ({ key, value }));
  const { error } = await db().from('site_settings').upsert(rows, { onConflict: 'key' });
  if (error) throw new Error(friendlyError(error));
  notifyCmsChanged();
}

export function settingsFromAdminRows(rows: SiteSettingRow[]): SiteSettings {
  return settingsFromRows(rows);
}

export async function uploadMedia(file: File, altEn: string, altKn: string): Promise<MediaRow> {
  const client = db();
  if (!file.type.startsWith('image/')) throw new Error('Only image files can be uploaded to the Media Library.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Images must be 10 MB or smaller.');
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const base = slugify(file.name.replace(/\.[^.]+$/, '')) || 'image';
  const path = `${new Date().getFullYear()}/${Date.now()}-${base}.${ext}`;
  const { error: uploadError } = await client.storage.from('site-assets').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (uploadError) throw new Error(friendlyError(uploadError));
  const { data: publicUrlData } = client.storage.from('site-assets').getPublicUrl(path);
  const { data: userData } = await client.auth.getUser();
  try {
    return await insertRecord('media', {
      file_name: file.name, url: publicUrlData.publicUrl, storage_path: path, mime_type: file.type, size_bytes: file.size,
      alt_en: altEn.trim(), alt_kn: altKn.trim(), folder: 'library', uploaded_by: userData.user?.id || null,
    });
  } catch (error) {
    await client.storage.from('site-assets').remove([path]);
    throw error;
  }
}

export async function deleteMedia(item: Pick<MediaRow, 'id' | 'storage_path'>): Promise<void> {
  if (item.storage_path) {
    const { error: storageError } = await db().storage.from('site-assets').remove([item.storage_path]);
    if (storageError) throw new Error(friendlyError(storageError));
  }
  await deleteRecord('media', item.id);
}

/* -------------------------------------------------------------------------- */
/* Seed existing hard-coded catalogue into an empty Supabase project          */
/* -------------------------------------------------------------------------- */

export async function seedExistingData(): Promise<string> {
  const client = db();
  const templeRows = fallbackTemples.map((temple, index) => ({
    slug: temple.slug, name_en: temple.name, name_kn: temple.kannada.name, description_en: temple.description, description_kn: temple.kannada.description,
    location_en: temple.location, location_kn: temple.kannada.location, category_en: temple.category, category_kn: temple.kannada.category,
    availability_en: temple.availability, availability_kn: temple.kannada.availability, featured_puja_en: temple.featuredPuja, featured_puja_kn: temple.kannada.featuredPuja,
    image_url: temple.image, gallery: [temple.image], rating: temple.rating, distance_km: temple.distanceKm, is_featured: index < 3, is_active: true, sort_order: index + 1,
  }));
  const { error: templeError } = await client.from('temples').upsert(templeRows, { onConflict: 'slug', ignoreDuplicates: true });
  if (templeError) throw new Error(friendlyError(templeError));
  const { data: savedTemples, error: templeReadError } = await client.from('temples').select('id,slug').in('slug', templeRows.map((row) => row.slug));
  if (templeReadError) throw new Error(friendlyError(templeReadError));
  const templeIdBySlug = new Map(((savedTemples || []) as Array<{ id: string; slug: string }>).map((row) => [row.slug, row.id]));

  const poojaMap = new Map<string, { slug: string; name_en: string; name_kn: string; description_en: string; description_kn: string; price: number; is_active: boolean; sort_order: number }>();
  for (const temple of fallbackTemples) {
    for (const pooja of temple.poojas) {
      const slug = pooja.id === 'featured' ? slugify(pooja.name) : pooja.id;
      if (!poojaMap.has(slug)) poojaMap.set(slug, { slug, name_en: pooja.name, name_kn: pooja.nameKn, description_en: '', description_kn: '', price: pooja.price, is_active: true, sort_order: poojaMap.size + 1 });
    }
  }
  const { error: poojaError } = await client.from('poojas').upsert(Array.from(poojaMap.values()), { onConflict: 'slug', ignoreDuplicates: true });
  if (poojaError) throw new Error(friendlyError(poojaError));
  const { data: savedPoojas, error: poojaReadError } = await client.from('poojas').select('id,slug').in('slug', Array.from(poojaMap.keys()));
  if (poojaReadError) throw new Error(friendlyError(poojaReadError));
  const poojaIdBySlug = new Map(((savedPoojas || []) as Array<{ id: string; slug: string }>).map((row) => [row.slug, row.id]));

  const links: Array<{ temple_id: string; pooja_id: string; sort_order: number }> = [];
  for (const temple of fallbackTemples) {
    const templeId = templeIdBySlug.get(temple.slug);
    if (!templeId) continue;
    temple.poojas.forEach((pooja, index) => {
      const slug = pooja.id === 'featured' ? slugify(pooja.name) : pooja.id;
      const poojaId = poojaIdBySlug.get(slug);
      if (poojaId) links.push({ temple_id: templeId, pooja_id: poojaId, sort_order: index });
    });
  }
  if (links.length) {
    const { error } = await client.from('temple_poojas').upsert(links, { onConflict: 'temple_id,pooja_id', ignoreDuplicates: true });
    if (error) throw new Error(friendlyError(error));
  }

  const onlineRows = fallbackOnlinePujas.map((puja, index) => ({
    slug: puja.id, category: 'online_puja', name_en: puja.name.en, name_kn: puja.name.kn, price: puja.price,
    description_en: puja.description.en, description_kn: puja.description.kn, benefits_en: puja.benefits.en, benefits_kn: puja.benefits.kn,
    process_en: puja.process.en, process_kn: puja.process.kn, duration_en: puja.duration.en, duration_kn: puja.duration.kn,
    digital_en: puja.digital.en, digital_kn: puja.digital.kn, schedule_weekday: puja.schedule.weekday, schedule_hour: puja.schedule.hour,
    schedule_minute: puja.schedule.minute, is_featured: index < 3, is_active: true, sort_order: index + 1,
  }));
  const { error: onlineError } = await client.from('online_pujas').upsert(onlineRows, { onConflict: 'slug', ignoreDuplicates: true });
  if (onlineError) throw new Error(friendlyError(onlineError));

  const { count: bannerCount, error: bannerCountError } = await client.from('banners').select('id', { count: 'exact', head: true });
  if (bannerCountError) throw new Error(friendlyError(bannerCountError));
  if (!bannerCount) {
    const bannerRows = seedBanners.map((banner) => ({
      title_en: banner.titleEn, title_kn: banner.titleKn, subtitle_en: banner.subtitleEn, subtitle_kn: banner.subtitleKn, image_url: banner.imageUrl,
      link_url: banner.linkUrl, cta_label_en: banner.ctaLabelEn, cta_label_kn: banner.ctaLabelKn, placement: banner.placement,
      is_active: banner.isActive, sort_order: banner.sortOrder,
    }));
    const { error } = await client.from('banners').insert(bannerRows);
    if (error) throw new Error(friendlyError(error));
  }

  const { count: buttonCount, error: buttonCountError } = await client.from('nav_buttons').select('id', { count: 'exact', head: true });
  if (buttonCountError) throw new Error(friendlyError(buttonCountError));
  if (!buttonCount) {
    const buttonRows = defaultButtons.map((button) => ({
      label_en: button.labelEn, label_kn: button.labelKn, href: button.href, location: button.location, style: button.style, icon: button.icon,
      is_external: button.isExternal, is_active: button.isActive, sort_order: button.sortOrder,
    }));
    const { error } = await client.from('nav_buttons').insert(buttonRows);
    if (error) throw new Error(friendlyError(error));
  }

  const sectionRows = defaultSections.map((section) => ({
    page: section.page, section_key: section.sectionKey, heading_en: section.headingEn, heading_kn: section.headingKn,
    subheading_en: section.subheadingEn, subheading_kn: section.subheadingKn, is_visible: section.isVisible, sort_order: section.sortOrder,
  }));
  const { error: sectionError } = await client.from('site_sections').upsert(sectionRows, { onConflict: 'page,section_key', ignoreDuplicates: true });
  if (sectionError) throw new Error(friendlyError(sectionError));

  const settingRows = Object.entries(settingsToKeyValues(defaultSettings)).map(([key, value]) => ({ key, value }));
  const { error: settingsError } = await client.from('site_settings').upsert([
    ...settingRows, { key: 'home_content', value: defaultHomeContent }, { key: 'pandit_catalogue', value: pandits }, { key: 'pandit_services', value: defaultPanditServices },
  ], { onConflict: 'key', ignoreDuplicates: true });
  if (settingsError) throw new Error(friendlyError(settingsError));

  const { count: mediaCount, error: mediaCountError } = await client.from('media').select('id', { count: 'exact', head: true });
  if (mediaCountError) throw new Error(friendlyError(mediaCountError));
  if (!mediaCount) {
    const mediaRows = defaultMedia.map((item) => ({
      file_name: item.fileName, url: item.url, storage_path: null, mime_type: item.mimeType, size_bytes: item.sizeBytes,
      alt_en: item.altEn, alt_kn: item.altKn, folder: item.folder,
    }));
    const { error } = await client.from('media').insert(mediaRows);
    if (error) throw new Error(friendlyError(error));
  }
  return `Seeded ${templeRows.length} temples, ${poojaMap.size} poojas, ${onlineRows.length} online pujas, ${defaultButtons.length} buttons and ${defaultSections.length} sections.`;
}
