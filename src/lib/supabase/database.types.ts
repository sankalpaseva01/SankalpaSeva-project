// Hand-maintained types that mirror supabase/schema.sql.
// Regenerate with `supabase gen types typescript --project-id <id>` whenever the schema changes.

type Base = { id: string; created_at: string; updated_at: string };
type WithId = { id?: string; created_at?: string; updated_at?: string };
type TableDef<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};
type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type TempleRow = Base & {
  content_details?: Record<string, string>;
  slug: string;
  name_en: string;
  name_kn: string;
  description_en: string;
  description_kn: string;
  location_en: string;
  location_kn: string;
  category_en: string;
  category_kn: string;
  availability_en: string;
  availability_kn: string;
  featured_puja_en: string;
  featured_puja_kn: string;
  image_url: string;
  gallery: string[];
  rating: number;
  distance_km: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
};
export type TempleInsert = Omit<TempleRow, keyof Base> & WithId;
export type TempleUpdate = Partial<TempleInsert>;

export type PoojaRow = Base & {
  content_details?: Record<string, string>;
  slug: string;
  name_en: string;
  name_kn: string;
  description_en: string;
  description_kn: string;
  price: number;
  is_active: boolean;
  sort_order: number;
};
export type PoojaInsert = Omit<PoojaRow, keyof Base> & WithId;
export type PoojaUpdate = Partial<PoojaInsert>;

export type TemplePoojaRow = {
  temple_id: string;
  pooja_id: string;
  sort_order: number;
  created_at: string;
};
export type TemplePoojaInsert = { temple_id: string; pooja_id: string; sort_order?: number; created_at?: string };

export type OnlinePujaRow = Base & {
  content_details?: Record<string, string>;
  slug: string;
  category: string;
  name_en: string;
  name_kn: string;
  price: number;
  description_en: string;
  description_kn: string;
  benefits_en: string;
  benefits_kn: string;
  process_en: string[];
  process_kn: string[];
  duration_en: string;
  duration_kn: string;
  digital_en: string;
  digital_kn: string;
  schedule_weekday: number;
  schedule_hour: number;
  schedule_minute: number;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
};
export type OnlinePujaInsert = Omit<OnlinePujaRow, keyof Base> & WithId;
export type OnlinePujaUpdate = Partial<OnlinePujaInsert>;

export type BannerRow = Base & {
  content_details?: Record<string, string>;
  title_en: string;
  title_kn: string;
  subtitle_en: string;
  subtitle_kn: string;
  image_url: string;
  link_url: string;
  cta_label_en: string;
  cta_label_kn: string;
  placement: string;
  is_active: boolean;
  sort_order: number;
};
export type BannerInsert = Omit<BannerRow, keyof Base> & WithId;
export type BannerUpdate = Partial<BannerInsert>;

export type NavButtonRow = Base & {
  label_en: string;
  label_kn: string;
  href: string;
  location: string;
  style: string;
  icon: string;
  is_external: boolean;
  is_active: boolean;
  sort_order: number;
};
export type NavButtonInsert = Omit<NavButtonRow, keyof Base> & WithId;
export type NavButtonUpdate = Partial<NavButtonInsert>;

export type SiteSectionRow = Base & {
  page: string;
  section_key: string;
  heading_en: string;
  heading_kn: string;
  subheading_en: string;
  subheading_kn: string;
  is_visible: boolean;
  sort_order: number;
};
export type SiteSectionInsert = Omit<SiteSectionRow, keyof Base> & WithId;
export type SiteSectionUpdate = Partial<SiteSectionInsert>;

export type SiteSettingRow = { key: string; value: Json; updated_at: string };
export type SiteSettingInsert = { key: string; value: Json; updated_at?: string };

export type MediaRow = Base & {
  file_name: string;
  url: string;
  storage_path: string | null;
  mime_type: string;
  size_bytes: number;
  alt_en: string;
  alt_kn: string;
  folder: string;
  uploaded_by: string | null;
};
export type MediaInsert = Omit<MediaRow, keyof Base> & WithId;
export type MediaUpdate = Partial<MediaInsert>;

export type AdminUserRow = { id: string; user_id: string; email: string; created_at: string };

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type BookingSource = 'pandit' | 'online_puja' | 'temple_seva';
export type BookingRequestRow = Base & {
  reference: string;
  source: BookingSource;
  item_slug: string;
  item_name: string;
  seva: string;
  name: string;
  phone: string;
  email: string;
  preferred_date: string | null;
  nakshatra: string;
  rashi: string;
  gotra: string;
  pada: string;
  purpose: string;
  family_details: string;
  details: Record<string, string | number | boolean>;
  amount: number;
  status: BookingStatus;
  admin_notes: string;
};
export type BookingRequestInsert = Omit<BookingRequestRow, keyof Base> & WithId;

export type Database = {
  public: {
    Tables: {
      temples: TableDef<TempleRow, TempleInsert, TempleUpdate>;
      poojas: TableDef<PoojaRow, PoojaInsert, PoojaUpdate>;
      temple_poojas: TableDef<TemplePoojaRow, TemplePoojaInsert, Partial<TemplePoojaInsert>>;
      online_pujas: TableDef<OnlinePujaRow, OnlinePujaInsert, OnlinePujaUpdate>;
      banners: TableDef<BannerRow, BannerInsert, BannerUpdate>;
      nav_buttons: TableDef<NavButtonRow, NavButtonInsert, NavButtonUpdate>;
      site_sections: TableDef<SiteSectionRow, SiteSectionInsert, SiteSectionUpdate>;
      site_settings: TableDef<SiteSettingRow, SiteSettingInsert, Partial<SiteSettingInsert>>;
      media: TableDef<MediaRow, MediaInsert, MediaUpdate>;
      booking_requests: TableDef<BookingRequestRow, BookingRequestInsert, Partial<BookingRequestInsert>>;
      admin_users: TableDef<AdminUserRow, Omit<AdminUserRow, 'id' | 'created_at'> & { id?: string; created_at?: string }, Partial<AdminUserRow>>;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type { Json };
