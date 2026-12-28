import type { Language } from '../app/language-provider';

export type BannerPlacement = 'home_hero' | 'temple_sevas' | 'online_pujas' | 'general';
export type NavLocation = 'home_header' | 'home_mobile_menu' | 'header' | 'footer' | 'home_hero';
export type NavStyle = 'primary' | 'secondary' | 'ghost';

export type Banner = {
  id: string;
  titleEn: string; titleKn: string;
  subtitleEn: string; subtitleKn: string;
  imageUrl: string; linkUrl: string;
  ctaLabelEn: string; ctaLabelKn: string;
  placement: BannerPlacement;
  isActive: boolean;
  sortOrder: number;
  details?: Record<string, string>;
};

export function bannerIsScheduled(banner: Banner, now = Date.now()) {
  const parse = (value?: string) => value ? Date.parse(`${value}+05:30`) : NaN;
  const start = parse(banner.details?.starts_at);
  const end = parse(banner.details?.ends_at);
  return banner.isActive && (!Number.isFinite(start) || now >= start) && (!Number.isFinite(end) || now < end);
}

/** Reads a boolean flag stored inside a content_details JSON object as "true" / "false". */
export function detailFlag(details: Record<string, string> | undefined, key: string, fallback = true): boolean {
  const raw = details?.[key];
  if (raw === undefined || raw === null || raw === '') return fallback;
  if (typeof raw === 'boolean') return raw;
  const value = String(raw).trim().toLowerCase();
  if (value === 'true' || value === '1' || value === 'yes' || value === 'on') return true;
  if (value === 'false' || value === '0' || value === 'no' || value === 'off') return false;
  return fallback;
}

export type NavButton = {
  id: string;
  labelEn: string; labelKn: string;
  href: string;
  location: NavLocation;
  style: NavStyle;
  icon: string;
  isExternal: boolean;
  isActive: boolean;
  sortOrder: number;
};

/** Include the Kundali page when an older navigation configuration has no entry for it. */
export function withKundaliButton(buttons: NavButton[], location: NavLocation): NavButton[] {
  if (buttons.some(button => button.location === location && button.href === '/kundali')) return buttons;
  return [...buttons, { id: 'btn-' + location + '-kundali', labelEn: 'Free Kundali', labelKn: 'ಉಚಿತ ಕುಂಡಲಿ',
    href: '/kundali', location, style: 'ghost', icon: 'sparkles', isExternal: false, isActive: true, sortOrder: 4.5 }];
}

export type SiteSection = {
  id: string;
  page: string;
  sectionKey: string;
  headingEn: string; headingKn: string;
  subheadingEn: string; subheadingKn: string;
  isVisible: boolean;
  sortOrder: number;
};

export type SiteSettings = {
  siteNameEn: string; siteNameKn: string;
  logoUrl: string; faviconUrl: string;
  announcementEn: string; announcementKn: string;
  announcementBar: boolean;
  announcementLink: string;
  announcementLinkLabelEn: string; announcementLinkLabelKn: string;
  instagramUrl: string; facebookUrl: string; youtubeUrl: string;
  taglineEn: string; taglineKn: string;
  headerCtaLabelEn: string; headerCtaLabelKn: string;
  headerCtaLink: string;
  loginLabelEn: string; loginLabelKn: string;
  signupLabelEn: string; signupLabelKn: string;
  whatsappNumber: string;
  phoneDisplay: string;
  phoneNumber: string;
  email: string;
  addressEn: string; addressKn: string;
  footerNoteEn: string; footerNoteKn: string;
  serviceCharge: number;
  optionCharge: number;
  expressSankalpaCharge: number;
  prasadamDeliveryCharge: number;
  // Feature flags. Public pages read these live from site_settings.
  enableCart: boolean;
  enableRazorpay: boolean;
  enableWhatsappBooking: boolean;
  enableLanguageSwitcher: boolean;
  // Default WhatsApp message templates (first line of the prefilled message).
  whatsappMessageEn: string; whatsappMessageKn: string;
  onlinePayMessageEn: string; onlinePayMessageKn: string;
  onlineWhatsappMessageEn: string; onlineWhatsappMessageKn: string;
  panditMessageEn: string; panditMessageKn: string;
  disclaimerTitleEn: string; disclaimerTitleKn: string;
  disclaimerP1En: string; disclaimerP1Kn: string;
  disclaimerP2En: string; disclaimerP2Kn: string;
};

export type MediaItem = {
  id: string;
  fileName: string;
  url: string;
  storagePath: string | null;
  mimeType: string;
  sizeBytes: number;
  altEn: string;
  altKn: string;
  folder: string;
  createdAt: string;
};

export function localized(en: string, kn: string, language: Language) {
  return language === 'kn' && kn.trim() ? kn : en;
}

export const defaultSettings: SiteSettings = {
  siteNameEn: 'SankalpSeva', siteNameKn: 'ಸಂಕಲ್ಪಸೇವಾ',
  logoUrl: '/images/sankalpseva-logo.png', faviconUrl: '',
  announcementEn: '', announcementKn: '',
  announcementBar: true, announcementLink: '', announcementLinkLabelEn: '', announcementLinkLabelKn: '',
  instagramUrl: '', facebookUrl: '', youtubeUrl: '',
  taglineEn: 'Book Pujas Online', taglineKn: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ',
  headerCtaLabelEn: '', headerCtaLabelKn: '', headerCtaLink: '',
  loginLabelEn: 'Login', loginLabelKn: 'ಲಾಗಿನ್',
  signupLabelEn: 'Sign Up', signupLabelKn: 'ನೋಂದಣಿ',
  whatsappNumber: '918970904325',
  phoneDisplay: '+91 89709 04325', phoneNumber: '+918970904325',
  email: 'hello@sankalpseva.in',
  addressEn: 'Mangaluru, Karnataka, India', addressKn: 'ಮಂಗಳೂರು, ಕರ್ನಾಟಕ, ಭಾರತ',
  footerNoteEn: '© 2026 SankalpSeva. All rights reserved.', footerNoteKn: '© 2026 ಸಂಕಲ್ಪಸೇವಾ. ಎಲ್ಲಾ ಹಕ್ಕುಗಳು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.',
  serviceCharge: 100, optionCharge: 50, expressSankalpaCharge: 50, prasadamDeliveryCharge: 50,
  enableCart: true, enableRazorpay: true, enableWhatsappBooking: true, enableLanguageSwitcher: true,
  whatsappMessageEn: 'Namaskara! I would like to know more about booking a puja on SankalpSeva.',
  whatsappMessageKn: 'ನಮಸ್ಕಾರ! ಸಂಕಲ್ಪಸೇವಾ ಮೂಲಕ ಪೂಜೆ ಬುಕ್ ಮಾಡುವ ಬಗ್ಗೆ ಇನ್ನಷ್ಟು ತಿಳಿಯಲು ಬಯಸುತ್ತೇನೆ.',
  onlinePayMessageEn: 'Namaskara, I would like to pay and book an online puja.',
  onlinePayMessageKn: 'ನಮಸ್ಕಾರ, ನಾನು ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಪಾವತಿಸಿ ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
  onlineWhatsappMessageEn: 'Namaskara, I would like to book an online puja via WhatsApp.',
  onlineWhatsappMessageKn: 'ನಮಸ್ಕಾರ, WhatsApp ಮೂಲಕ ಆನ್‌ಲೈನ್ ಪೂಜೆಯನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
  panditMessageEn: 'Namaskara, I would like to book a pandit for a puja.',
  panditMessageKn: 'ನಮಸ್ಕಾರ, ಪೂಜೆಗಾಗಿ ಪಂಡಿತರನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ.',
  disclaimerTitleEn: 'Disclaimer', disclaimerTitleKn: 'ಮುಖ್ಯ ಸೂಚನೆ',
  disclaimerP1En: 'We are an independent seva facilitation service and are not officially affiliated with, endorsed by, or part of any temple listed on this platform.',
  disclaimerP1Kn: 'ನಾವು ಸ್ವತಂತ್ರ ಸೇವಾ ಸಹಾಯಕ ಸೇವೆಯಾಗಿದ್ದೇವೆ ಮತ್ತು ಈ ವೇದಿಕೆಯಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾದ ಯಾವುದೇ ದೇವಾಲಯದೊಂದಿಗೆ ಅಧಿಕೃತವಾಗಿ ಸಂಬಂಧ ಹೊಂದಿಲ್ಲ, ಅನುಮೋದಿಸಲಾಗಿಲ್ಲ ಅಥವಾ ಅವುಗಳ ಭಾಗವಲ್ಲ.',
  disclaimerP2En: 'We simply act as a convenient bridge—helping you arrange rituals, offerings, and related services on your behalf with care and transparency.',
  disclaimerP2Kn: 'ನಾವು ಕೇವಲ ಅನುಕೂಲಕರ ಸೇತುವೆಯಾಗಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತೇವೆ—ಆಚರಣೆಗಳು, ಅರ್ಪಣೆಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಸೇವೆಗಳನ್ನು ಕಾಳಜಿ ಮತ್ತು ಪಾರದರ್ಶಕತೆಯೊಂದಿಗೆ ನಿಮ್ಮ ಪರವಾಗಿ ಆಯೋಜಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತೇವೆ.',
};

export type SettingsGroup = 'general' | 'contact' | 'announcement' | 'labels' | 'features' | 'cart' | 'templates' | 'disclaimer';
export type SettingsFieldDef = {
  key: string; label: string; group: SettingsGroup; multiline?: boolean; type?: 'number' | 'text' | 'toggle'; help?: string;
};

// Key/value form used by the admin Settings screen and the SQL seed.
export const settingsFieldDefs: SettingsFieldDef[] = [
  { key: 'logo_url', label: 'Site logo image URL', group: 'general' },
  { key: 'favicon_url', label: 'Browser icon URL', group: 'general' },
  { key: 'site_name_en', label: 'Site name (English)', group: 'general' },
  { key: 'site_name_kn', label: 'Site name (Kannada)', group: 'general' },
  { key: 'tagline_en', label: 'Tagline (English)', group: 'general' },
  { key: 'tagline_kn', label: 'Tagline (Kannada)', group: 'general' },
  { key: 'footer_note_en', label: 'Footer note (English)', group: 'general' },
  { key: 'footer_note_kn', label: 'Footer note (Kannada)', group: 'general' },

  { key: 'whatsapp_number', label: 'WhatsApp number (digits only, with country code)', group: 'contact', help: 'Used in booking links, e.g. 918970904325' },
  { key: 'phone_display', label: 'Phone display', group: 'contact' },
  { key: 'phone_number', label: 'Phone number (tel: format)', group: 'contact' },
  { key: 'email', label: 'Email', group: 'contact' },
  { key: 'address_en', label: 'Address (English)', group: 'contact', multiline: true },
  { key: 'address_kn', label: 'Address (Kannada)', group: 'contact', multiline: true },
  { key: 'instagram_url', label: 'Instagram URL', group: 'contact' },
  { key: 'facebook_url', label: 'Facebook URL', group: 'contact' },
  { key: 'youtube_url', label: 'YouTube URL', group: 'contact' },

  { key: 'announcement_bar', label: 'Show the announcement bar at the top of every public page', group: 'announcement', type: 'toggle' },
  { key: 'announcement_en', label: 'Announcement text (English)', group: 'announcement', multiline: true },
  { key: 'announcement_kn', label: 'Announcement text (Kannada)', group: 'announcement', multiline: true },
  { key: 'announcement_link_en', label: 'Announcement link label (English)', group: 'announcement' },
  { key: 'announcement_link_kn', label: 'Announcement link label (Kannada)', group: 'announcement' },
  { key: 'announcement_link', label: 'Announcement link URL', group: 'announcement', help: 'Optional, e.g. /online-pujas or https://…' },

  { key: 'header_cta_label_en', label: 'Header CTA button label (English)', group: 'labels', help: 'Leave empty to hide the header CTA button.' },
  { key: 'header_cta_label_kn', label: 'Header CTA button label (Kannada)', group: 'labels' },
  { key: 'header_cta_link', label: 'Header CTA button link', group: 'labels', help: 'Required when the CTA label is set, e.g. /online-pujas' },
  { key: 'login_label_en', label: 'Login button label (English)', group: 'labels' },
  { key: 'login_label_kn', label: 'Login button label (Kannada)', group: 'labels' },
  { key: 'signup_label_en', label: 'Sign Up button label (English)', group: 'labels' },
  { key: 'signup_label_kn', label: 'Sign Up button label (Kannada)', group: 'labels' },

  { key: 'enable_cart', label: 'Shopping cart & Add to Cart', group: 'features', type: 'toggle', help: 'Turn off to hide the cart buttons, cart drawer and the temple Add to Cart bar.' },
  { key: 'enable_razorpay', label: 'Book & Pay (Razorpay) on online pujas', group: 'features', type: 'toggle', help: 'Shows the Pay & Book button on online pujas that also allow it.' },
  { key: 'enable_whatsapp_booking', label: 'Book via WhatsApp', group: 'features', type: 'toggle', help: 'Shows WhatsApp booking buttons across online pujas, temple poojas and pandit booking.' },
  { key: 'enable_language_switcher', label: 'Language switcher (EN / ಕನ್ನಡ)', group: 'features', type: 'toggle', help: 'Turn off to hide the language switch; English is shown.' },

  { key: 'service_charge', label: 'Seva coordination / service charge (₹)', group: 'cart', type: 'number' },
  { key: 'express_sankalpa_charge', label: 'Express Sankalpa charge (₹)', group: 'cart', type: 'number', help: 'Optional priority-date add-on fee shown in the Seva Cart.' },
  { key: 'prasadam_delivery_charge', label: 'Sacred Prasadam Delivery charge (₹)', group: 'cart', type: 'number', help: 'Optional doorstep prasadam shipping fee shown in the Seva Cart.' },
  { key: 'option_charge', label: 'Default fallback add-on charge (₹)', group: 'cart', type: 'number', help: 'Used only when Express Sankalpa or Prasadam charges are not set separately.' },

  { key: 'whatsapp_message_en', label: 'General WhatsApp greeting (English)', group: 'templates', multiline: true },
  { key: 'whatsapp_message_kn', label: 'General WhatsApp greeting (Kannada)', group: 'templates', multiline: true },
  { key: 'online_pay_message_en', label: 'Online puja — Pay & Book first line (English)', group: 'templates', multiline: true },
  { key: 'online_pay_message_kn', label: 'Online puja — Pay & Book first line (Kannada)', group: 'templates', multiline: true },
  { key: 'online_whatsapp_message_en', label: 'Online puja — Book via WhatsApp first line (English)', group: 'templates', multiline: true },
  { key: 'online_whatsapp_message_kn', label: 'Online puja — Book via WhatsApp first line (Kannada)', group: 'templates', multiline: true },
  { key: 'pandit_message_en', label: 'Pandit booking first line (English)', group: 'templates', multiline: true },
  { key: 'pandit_message_kn', label: 'Pandit booking first line (Kannada)', group: 'templates', multiline: true },

  { key: 'disclaimer_title_en', label: 'Disclaimer title (English)', group: 'disclaimer' },
  { key: 'disclaimer_title_kn', label: 'Disclaimer title (Kannada)', group: 'disclaimer' },
  { key: 'disclaimer_p1_en', label: 'Disclaimer paragraph 1 (English)', group: 'disclaimer', multiline: true },
  { key: 'disclaimer_p1_kn', label: 'Disclaimer paragraph 1 (Kannada)', group: 'disclaimer', multiline: true },
  { key: 'disclaimer_p2_en', label: 'Disclaimer paragraph 2 (English)', group: 'disclaimer', multiline: true },
  { key: 'disclaimer_p2_kn', label: 'Disclaimer paragraph 2 (Kannada)', group: 'disclaimer', multiline: true },
];

export const settingsKeyMap: Record<string, keyof SiteSettings> = {
  logo_url: 'logoUrl', favicon_url: 'faviconUrl', announcement_en: 'announcementEn', announcement_kn: 'announcementKn',
  announcement_bar: 'announcementBar', announcement_link: 'announcementLink', announcement_link_en: 'announcementLinkLabelEn', announcement_link_kn: 'announcementLinkLabelKn',
  instagram_url: 'instagramUrl', facebook_url: 'facebookUrl', youtube_url: 'youtubeUrl',
  site_name_en: 'siteNameEn', site_name_kn: 'siteNameKn', tagline_en: 'taglineEn', tagline_kn: 'taglineKn',
  header_cta_label_en: 'headerCtaLabelEn', header_cta_label_kn: 'headerCtaLabelKn', header_cta_link: 'headerCtaLink',
  login_label_en: 'loginLabelEn', login_label_kn: 'loginLabelKn', signup_label_en: 'signupLabelEn', signup_label_kn: 'signupLabelKn',
  whatsapp_number: 'whatsappNumber', phone_display: 'phoneDisplay', phone_number: 'phoneNumber', email: 'email',
  address_en: 'addressEn', address_kn: 'addressKn', footer_note_en: 'footerNoteEn', footer_note_kn: 'footerNoteKn',
  service_charge: 'serviceCharge', option_charge: 'optionCharge',
  express_sankalpa_charge: 'expressSankalpaCharge',
  prasadam_delivery_charge: 'prasadamDeliveryCharge',
  enable_cart: 'enableCart', enable_razorpay: 'enableRazorpay', enable_whatsapp_booking: 'enableWhatsappBooking', enable_language_switcher: 'enableLanguageSwitcher',
  whatsapp_message_en: 'whatsappMessageEn', whatsapp_message_kn: 'whatsappMessageKn',
  online_pay_message_en: 'onlinePayMessageEn', online_pay_message_kn: 'onlinePayMessageKn',
  online_whatsapp_message_en: 'onlineWhatsappMessageEn', online_whatsapp_message_kn: 'onlineWhatsappMessageKn',
  pandit_message_en: 'panditMessageEn', pandit_message_kn: 'panditMessageKn',
  disclaimer_title_en: 'disclaimerTitleEn', disclaimer_title_kn: 'disclaimerTitleKn',
  disclaimer_p1_en: 'disclaimerP1En', disclaimer_p1_kn: 'disclaimerP1Kn',
  disclaimer_p2_en: 'disclaimerP2En', disclaimer_p2_kn: 'disclaimerP2Kn',
};

export const settingsToKeyValues = (settings: SiteSettings) => Object.fromEntries(
  Object.entries(settingsKeyMap).map(([key, prop]) => [key, settings[prop]]),
);

const truthy = (value: unknown) => value === true || value === 'true';

export const settingsFromRows = (rows: Array<{ key: string; value: unknown }>): SiteSettings => {
  const merged = { ...defaultSettings } as Record<string, string | number | boolean>;
  let hasExpress = false;
  let hasPrasadam = false;
  for (const row of rows) {
    if (row.key === 'express_sankalpa_charge') hasExpress = true;
    if (row.key === 'prasadam_delivery_charge') hasPrasadam = true;
    const prop = settingsKeyMap[row.key];
    if (!prop) continue;
    const current = merged[prop];
    if (typeof current === 'boolean') {
      if (typeof row.value === 'boolean') merged[prop] = row.value;
      else if (row.value === 'true' || row.value === 'false') merged[prop] = row.value === 'true';
    } else if (typeof current === 'number') {
      const numeric = typeof row.value === 'number' ? row.value : Number(row.value);
      if (Number.isFinite(numeric) && numeric >= 0) merged[prop] = numeric;
    } else if (typeof row.value === 'string') {
      merged[prop] = row.value;
    }
  }
  if (!hasExpress) merged.expressSankalpaCharge = merged.optionCharge;
  if (!hasPrasadam) merged.prasadamDeliveryCharge = merged.optionCharge;
  return merged as unknown as SiteSettings;
};

/** True when a site_settings row stores a boolean flag as true / "true". */
export const settingFlag = (rows: Array<{ key: string; value: unknown }>, key: string, fallback = true): boolean => {
  const row = rows.find((item) => item.key === key);
  if (!row) return fallback;
  if (typeof row.value === 'boolean') return row.value;
  if (typeof row.value === 'string') return truthy(row.value);
  return fallback;
};

export const defaultSections: SiteSection[] = [
  { id: 'sec-online-poojas', page: 'home', sectionKey: 'online_poojas', headingEn: 'Online Poojas', headingKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', subheadingEn: 'Request sacred poojas from the comfort of your home. Connect with our team to arrange a ritual for your sankalpa.', subheadingKn: 'ಮನೆಯಲ್ಲೇ ಕುಳಿತು ಪವಿತ್ರ ಪೂಜೆಗಳನ್ನು ವಿನಂತಿಸಿ. ನಿಮ್ಮ ಸಂಕಲ್ಪದಂತೆ ಪೂಜೆ ಆಯೋಜಿಸಲು ನಮ್ಮ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.', isVisible: true, sortOrder: 1 },
  { id: 'sec-temple-sevas', page: 'home', sectionKey: 'temple_sevas', headingEn: 'Temple Sevas', headingKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು', subheadingEn: 'Discover sacred temples and book traditional rituals.', subheadingKn: 'ಪವಿತ್ರ ದೇವಾಲಯಗಳನ್ನು ಅನ್ವೇಷಿಸಿ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಆಚರಣೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ.', isVisible: true, sortOrder: 2 },
  { id: 'sec-popular-pujas', page: 'home', sectionKey: 'popular_pujas', headingEn: 'Most Booked Pujas', headingKn: 'ಹೆಚ್ಚು ಬುಕ್ ಆಗುವ ಪೂಜೆಗಳು', subheadingEn: '', subheadingKn: '', isVisible: true, sortOrder: 3 },
  { id: 'sec-steps', page: 'home', sectionKey: 'steps', headingEn: 'Book in 3 Easy Steps', headingKn: '3 ಸುಲಭ ಹಂತಗಳಲ್ಲಿ ಬುಕಿಂಗ್', subheadingEn: '', subheadingKn: '', isVisible: true, sortOrder: 4 },
  { id: 'sec-auspicious-days', page: 'home', sectionKey: 'auspicious_days', headingEn: 'Upcoming Auspicious Days', headingKn: 'ಮುಂಬರುವ ಶುಭ ದಿನಗಳು', subheadingEn: '', subheadingKn: '', isVisible: true, sortOrder: 5 },
  { id: 'sec-help-banner', page: 'home', sectionKey: 'help_banner', headingEn: 'Need help choosing a Puja?', headingKn: 'ಪೂಜೆ ಆಯ್ಕೆಗೆ ಸಹಾಯ ಬೇಕೇ?', subheadingEn: 'Talk to our puja experts for free guidance.', subheadingKn: 'ಉಚಿತ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ನಮ್ಮ ಪೂಜಾ ತಜ್ಞರೊಂದಿಗೆ ಮಾತನಾಡಿ.', isVisible: true, sortOrder: 6 },
];

export const defaultButtons: NavButton[] = [
  { id: 'btn-home-header-home', labelEn: 'Home', labelKn: 'ಮುಖಪುಟ', href: '#home', location: 'home_header', style: 'primary', icon: 'home', isExternal: false, isActive: true, sortOrder: 1 },
  { id: 'btn-home-header-temples', labelEn: 'Temple Sevas', labelKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು', href: '/temple-sevas', location: 'home_header', style: 'ghost', icon: 'landmark', isExternal: false, isActive: true, sortOrder: 2 },
  { id: 'btn-home-header-online', labelEn: 'Online Pujas', labelKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', href: '/online-pujas', location: 'home_header', style: 'ghost', icon: 'flame', isExternal: false, isActive: true, sortOrder: 3 },
  { id: 'btn-home-header-pandits', labelEn: 'Pandits', labelKn: 'ಪಂಡಿತರು', href: '/pandit-booking', location: 'home_header', style: 'ghost', icon: 'users', isExternal: false, isActive: true, sortOrder: 4 },
  { id: 'btn-home-header-about', labelEn: 'About', labelKn: 'ನಮ್ಮ ಬಗ್ಗೆ', href: '#about', location: 'home_header', style: 'ghost', icon: 'info', isExternal: false, isActive: true, sortOrder: 5 },
  { id: 'btn-home-mobile-home', labelEn: 'Home', labelKn: 'ಮುಖಪುಟ', href: '/', location: 'home_mobile_menu', style: 'ghost', icon: 'home', isExternal: false, isActive: true, sortOrder: 1 },
  { id: 'btn-home-mobile-temples', labelEn: 'Temple Sevas', labelKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು', href: '/temple-sevas', location: 'home_mobile_menu', style: 'ghost', icon: 'landmark', isExternal: false, isActive: true, sortOrder: 2 },
  { id: 'btn-home-mobile-online', labelEn: 'Online Pujas', labelKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', href: '/online-pujas', location: 'home_mobile_menu', style: 'ghost', icon: 'flame', isExternal: false, isActive: true, sortOrder: 3 },
  { id: 'btn-home-mobile-pandits', labelEn: 'Book a Pandit', labelKn: 'ಪಂಡಿತರ ಬುಕ್ಕಿಂಗ್', href: '/pandit-booking', location: 'home_mobile_menu', style: 'ghost', icon: 'users', isExternal: false, isActive: true, sortOrder: 4 },
  { id: 'btn-home-mobile-about', labelEn: 'About Us', labelKn: 'ನಮ್ಮ ಬಗ್ಗೆ', href: '#about', location: 'home_mobile_menu', style: 'ghost', icon: 'info', isExternal: false, isActive: true, sortOrder: 5 },
  { id: 'btn-header-home', labelEn: 'Home', labelKn: 'ಮುಖಪುಟ', href: '/', location: 'header', style: 'ghost', icon: 'home', isExternal: false, isActive: true, sortOrder: 1 },
  { id: 'btn-header-temples', labelEn: 'Temple Sevas', labelKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು', href: '/temple-sevas', location: 'header', style: 'ghost', icon: 'landmark', isExternal: false, isActive: true, sortOrder: 2 },
  { id: 'btn-header-online', labelEn: 'Online Pujas', labelKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', href: '/online-pujas', location: 'header', style: 'ghost', icon: 'flame', isExternal: false, isActive: true, sortOrder: 3 },
  { id: 'btn-header-pandits', labelEn: 'Pandits', labelKn: 'ಪಂಡಿತರು', href: '/pandit-booking', location: 'header', style: 'ghost', icon: 'users', isExternal: false, isActive: true, sortOrder: 4 },
  { id: 'btn-header-about', labelEn: 'About', labelKn: 'ನಮ್ಮ ಬಗ್ಗೆ', href: '/#about', location: 'header', style: 'ghost', icon: 'info', isExternal: false, isActive: true, sortOrder: 5 },
  { id: 'btn-footer-home', labelEn: 'Home', labelKn: 'ಮುಖಪುಟ', href: '/', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 1 },
  { id: 'btn-footer-temples', labelEn: 'Temple Sevas', labelKn: 'ದೇವಾಲಯ ಸೇವೆಗಳು', href: '/temple-sevas', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 2 },
  { id: 'btn-footer-online', labelEn: 'Online Pujas', labelKn: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು', href: '/online-pujas', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 3 },
  { id: 'btn-footer-pandits', labelEn: 'Pandits', labelKn: 'ಪಂಡಿತರು', href: '/pandit-booking', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 4 },
  { id: 'btn-footer-about', labelEn: 'About', labelKn: 'ನಮ್ಮ ಬಗ್ಗೆ', href: '/#about', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 5 },
  { id: 'btn-footer-contact', labelEn: 'Contact', labelKn: 'ಸಂಪರ್ಕ', href: '/#contact', location: 'footer', style: 'ghost', icon: '', isExternal: false, isActive: true, sortOrder: 6 },
];

// Existing static assets are offered in the Media Library after seeding; uploads add new files.
export const defaultMedia: Array<Omit<MediaItem, 'createdAt'>> = [
  { id: 'media-hero', fileName: 'hero-banner.png', url: '/images/hero-banner.png', storagePath: null, mimeType: 'image/png', sizeBytes: 0, altEn: 'Diya and marigold flowers for a sacred puja', altKn: 'ಪವಿತ್ರ ಪೂಜೆಗಾಗಿ ದೀಪ ಮತ್ತು ಚೆಂಡು ಹೂವುಗಳು', folder: 'seed' },
  { id: 'media-logo', fileName: 'sankalpseva-logo.png', url: '/images/sankalpseva-logo.png', storagePath: null, mimeType: 'image/png', sizeBytes: 0, altEn: 'SankalpSeva logo', altKn: 'ಸಂಕಲ್ಪಸೇವಾ ಲಾಂಛನ', folder: 'seed' },
  { id: 'media-sevas-banner', fileName: 'temple-sevas-banner.png', url: '/images/temple-sevas-banner.png', storagePath: null, mimeType: 'image/png', sizeBytes: 0, altEn: 'Ornate Indian temple beneath a clear sky', altKn: 'ಸ್ಪಷ್ಟ ಆಕಾಶದಡಿಯಲ್ಲಿ ಅಲಂಕೃತ ಭಾರತೀಯ ದೇವಾಲಯ', folder: 'seed' },
  ...Array.from({ length: 6 }, (_, index) => ({
    id: `media-temple-${index + 1}`, fileName: `temple-${index + 1}.webp`, url: `/images/temples/temple-${index + 1}.webp`, storagePath: null,
    mimeType: 'image/webp', sizeBytes: 0, altEn: `Temple image ${index + 1}`, altKn: `ದೇವಾಲಯದ ಚಿತ್ರ ${index + 1}`, folder: 'seed',
  })),
];

export const defaultBanners: Banner[] = [];

// Banner added by supabase/seed.sql and the admin "Seed Existing Data" action.
// Kept separate from defaultBanners so the unconfigured static site keeps its original hero layout.
export const seedBanners: Array<Omit<Banner, 'id'>> = [
  {
    titleEn: 'Book Pujas Online', titleKn: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ',
    subtitleEn: 'Experience divine blessings at home with verified pandits and authentic rituals.',
    subtitleKn: 'ಪರಿಶೀಲಿತ ಪಂಡಿತರೊಂದಿಗೆ ಮತ್ತು ಅಧಿಕೃತ ಆಚರಣೆಗಳೊಂದಿಗೆ ಮನೆಯಲ್ಲೇ ದೈವಿಕ ಆಶೀರ್ವಾದ ಪಡೆಯಿರಿ.',
    imageUrl: '/images/hero-banner.png', linkUrl: '/temple-sevas',
    ctaLabelEn: 'Explore Pujas', ctaLabelKn: 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ',
    placement: 'home_hero', isActive: true, sortOrder: 1,
  },
];
