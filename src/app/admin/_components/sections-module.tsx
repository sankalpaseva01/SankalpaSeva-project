'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Edit3, Eye, EyeOff, List, Plus, RotateCcw, Save, Search, Settings, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, saveSettings, updateRecord } from '../../../lib/supabase/services';
import type { SiteSectionRow } from '../../../lib/supabase/database.types';
import {
  defaultSettings, settingsFieldDefs, settingsFromRows, settingsKeyMap, type SettingsGroup, type SiteSettings,
} from '../../../lib/site-defaults';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, Modal, Select, TextArea, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidEmail, isValidPhone, matchesSearch, parseNumberInRange } from './validation';
import HomeContentEditor from './home-content-editor';

const PAGE_LABEL: Record<string, string> = {
  home: 'Homepage',
  online_pujas: 'Online Pujas page',
  temple_sevas: 'Temple Sevas page',
};

const KNOWN_SECTIONS: Record<string, string> = {
  temple_sevas: 'Homepage — Temple Sevas highlight card',
  online_poojas: 'Homepage — Online Poojas section (heading + subheading)',
  popular_pujas: 'Homepage — Most Booked Pujas heading',
  steps: 'Homepage — Book in 3 Easy Steps heading',
  auspicious_days: 'Homepage — Upcoming Auspicious Days heading',
  help_banner: 'Homepage — Need help choosing a Puja? banner',
};

const pageLabel = (value: string) => PAGE_LABEL[value] || value;
const KEY_PATTERN = /^[a-z0-9]+(_[a-z0-9]+)*$/;

type SectionForm = {
  page: string; sectionKey: string; headingEn: string; headingKn: string; subheadingEn: string; subheadingKn: string;
  isVisible: boolean; sortOrder: string;
};

const emptySectionForm = (nextSort: number): SectionForm => ({
  page: 'home', sectionKey: '', headingEn: '', headingKn: '', subheadingEn: '', subheadingKn: '', isVisible: true, sortOrder: String(nextSort),
});

const sectionFormFromRow = (row: SiteSectionRow): SectionForm => ({
  page: row.page, sectionKey: row.section_key, headingEn: row.heading_en, headingKn: row.heading_kn,
  subheadingEn: row.subheading_en, subheadingKn: row.subheading_kn, isVisible: row.is_visible, sortOrder: String(row.sort_order),
});

function SectionEditor({ section, ctx, nextSort, onClose }: { section: SiteSectionRow | null; ctx: AdminContext; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<SectionForm>(() => (section ? sectionFormFromRow(section) : emptySectionForm(nextSort)));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const patch = (value: Partial<SectionForm>) => { setForm((prev) => ({ ...prev, ...value })); setSaveError(null); };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const page = form.page.trim().toLowerCase();
    const sectionKey = form.sectionKey.trim().toLowerCase();
    if (!page) next.page = 'Page key is required (use home for homepage sections).';
    else if (!KEY_PATTERN.test(page)) next.page = 'Use lowercase letters, numbers and underscores only (e.g. home).';
    if (!sectionKey) next.sectionKey = 'Section key is required.';
    else if (!KEY_PATTERN.test(sectionKey)) next.sectionKey = 'Use lowercase letters, numbers and underscores only (e.g. temple_sevas).';
    else if (snapshot.sections.some((row) => row.page === page && row.section_key === sectionKey && row.id !== section?.id)) next.sectionKey = 'A section with this page and key already exists. Edit that row instead.';
    if (!form.headingEn.trim()) next.headingEn = 'Heading (English) is required.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    setErrors(next);
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      page, section_key: sectionKey, heading_en: form.headingEn.trim(), heading_kn: form.headingKn.trim(),
      subheading_en: form.subheadingEn.trim(), subheading_kn: form.subheadingKn.trim(), is_visible: form.isVisible, sort_order: sort,
    };
    try {
      const saved = section ? await updateRecord('site_sections', section.id, payload) : await insertRecord('site_sections', payload);
      await ctx.afterChange();
      toast.success(section ? `Section “${saved.heading_en}” updated.` : `Section “${saved.heading_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the section.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return <Modal open onClose={() => { if (!saving) onClose(); }} size="lg"
    title={section ? `Edit section: ${section.heading_en}` : 'Add Homepage Section'}
    subtitle="Headings are bilingual. Visiting in English shows the English copy; Kannada visitors see the Kannada copy (falling back to English when empty)."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="section-cancel">Cancel</Button>
      <Button type="submit" form="section-form" busy={saving} data-testid="section-save">{section ? 'Save Changes' : 'Create Section'}</Button>
    </>}>
    <form id="section-form" onSubmit={handleSave} noValidate className="space-y-4">
      {saveError && <div role="alert" data-testid="section-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}

      <FormSection title="Identifier & placement">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Page key" htmlFor="section-page" required error={errors.page} hint="Only “home” sections render on the homepage today.">
            <TextInput id="section-page" data-testid="section-page" value={form.page} onChange={(event) => { patch({ page: event.target.value.toLowerCase() }); clearError('page'); clearError('sectionKey'); }} invalid={Boolean(errors.page)} list="section-page-suggestions" placeholder="home" />
            <datalist id="section-page-suggestions"><option value="home" /><option value="online_pujas" /><option value="temple_sevas" /></datalist>
          </Field>
          <Field label="Section key" htmlFor="section-key" required error={errors.sectionKey} hint="Built-in keys: temple_sevas, online_poojas, popular_pujas, steps, auspicious_days, help_banner.">
            <TextInput id="section-key" data-testid="section-key" value={form.sectionKey} onChange={(event) => { patch({ sectionKey: event.target.value.toLowerCase() }); clearError('sectionKey'); }} invalid={Boolean(errors.sectionKey)} list="section-key-suggestions" placeholder="help_banner" disabled={Boolean(section)} />
            <datalist id="section-key-suggestions">{Object.keys(KNOWN_SECTIONS).map((key) => <option key={key} value={key} />)}</datalist>
          </Field>
          {form.page === 'home' && form.sectionKey && KNOWN_SECTIONS[form.sectionKey] && <p className="rounded-xl border border-[#f0d9a8] bg-[#fff8e8] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#7a4a12] sm:col-span-2"><span className="font-bold">Template:</span> {KNOWN_SECTIONS[form.sectionKey]}</p>}
        </div>
      </FormSection>

      <FormSection title="Heading">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Heading (English)" htmlFor="section-heading-en" required error={errors.headingEn}>
            <TextInput id="section-heading-en" data-testid="section-heading-en" value={form.headingEn} onChange={(event) => { patch({ headingEn: event.target.value }); clearError('headingEn'); }} invalid={Boolean(errors.headingEn)} placeholder="e.g. Upcoming Auspicious Days" />
          </Field>
          <Field label="Heading (Kannada)" htmlFor="section-heading-kn">
            <TextInput id="section-heading-kn" data-testid="section-heading-kn" lang="kn" value={form.headingKn} onChange={(event) => patch({ headingKn: event.target.value })} placeholder="ಉದಾ. ಮುಂಬರುವ ಶುಭ ದಿನಗಳು" />
          </Field>
          <Field label="Subheading (English)" htmlFor="section-sub-en" hint="Optional. Shown under the heading where the template supports it.">
            <TextArea id="section-sub-en" rows={2} value={form.subheadingEn} onChange={(event) => patch({ subheadingEn: event.target.value })} />
          </Field>
          <Field label="Subheading (Kannada)" htmlFor="section-sub-kn">
            <TextArea id="section-sub-kn" lang="kn" rows={2} value={form.subheadingKn} onChange={(event) => patch({ subheadingKn: event.target.value })} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Visibility & ordering">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Sort order" htmlFor="section-sort" error={errors.sortOrder} hint="Lower numbers appear first.">
            <TextInput id="section-sort" data-testid="section-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
          </Field>
          <div className="sm:col-span-2">
            <Toggle checked={form.isVisible} onChange={(value) => patch({ isVisible: value })} label="Visible on the public site" hint="Turn off to hide the whole section (for example, hide the steps section on the homepage)." testId="section-visible-toggle" />
          </div>
        </div>
      </FormSection>
    </form>
  </Modal>;
}

function SectionsPanel({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [pageFilter, setPageFilter] = useState('all');
  const [editing, setEditing] = useState<SiteSectionRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<SiteSectionRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const pages = useMemo(() => Array.from(new Set(snapshot.sections.map((row) => row.page))), [snapshot.sections]);
  const rows = useMemo(() => snapshot.sections.filter((row) => {
    if (pageFilter !== 'all' && row.page !== pageFilter) return false;
    return matchesSearch(query, [row.heading_en, row.heading_kn, row.subheading_en, row.section_key, row.page]);
  }).sort((a, b) => a.page.localeCompare(b.page) || a.sort_order - b.sort_order || a.section_key.localeCompare(b.section_key)), [snapshot.sections, query, pageFilter]);

  const nextSort = snapshot.sections.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

  const toggleVisible = async (row: SiteSectionRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('site_sections', row.id, { is_visible: !row.is_visible });
      await ctx.afterChange();
      toast.success(`Section “${row.heading_en}” is now ${row.is_visible ? 'hidden' : 'visible'}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update the section.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('site_sections', deleting.id);
      await ctx.afterChange();
      toast.success(`Section “${deleting.heading_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the section.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const deletingIsBuiltIn = Boolean(deleting && deleting.page === 'home' && KNOWN_SECTIONS[deleting.section_key]);

  return <div data-testid="sections-panel" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search sections" placeholder="Search by heading, subheading or key…" data-testid="sections-search"
            className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
        </div>
        <div className="flex items-center gap-2.5">
          <Select aria-label="Filter by page" value={pageFilter} onChange={(event) => setPageFilter(event.target.value)} className="min-w-0 flex-1 sm:w-[175px] sm:flex-none">
            <option value="all">All pages</option>
            {pages.map((page) => <option key={page} value={page}>{pageLabel(page)}</option>)}
          </Select>
          <Button onClick={() => setEditing('new')} data-testid="admin-add-section" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add Section</span><span className="sm:hidden">Add</span></Button>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.sections.length} sections</p>
      <CountPill>{snapshot.sections.filter((row) => row.is_visible).length} visible</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.sections.length === 0
      ? <EmptyState icon={<List size={22} aria-hidden="true" />} title="No sections yet" message="Add homepage sections such as Temple Sevas, Online Poojas and Most Booked Pujas. The public homepage keeps its built-in headings until sections exist."
        action={<Button onClick={() => setEditing('new')} data-testid="empty-add-section"><Plus size={16} aria-hidden="true" />Add your first section</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No sections match your search" message="Try a different heading, key or page filter."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setPageFilter('all'); }}>Clear filters</Button>} />)
      : <div className="space-y-3">
        {rows.map((row) => {
          const builtIn = row.page === 'home' && KNOWN_SECTIONS[row.section_key];
          return <article key={row.id} data-testid="section-row" data-id={row.id} className={`rounded-2xl border bg-white p-3.5 shadow-[0_5px_16px_rgba(120,75,15,.06)] sm:p-4 ${row.is_visible ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff1d6] text-[#c47a1c] sm:grid"><List size={18} aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="mr-1 break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.heading_en}</h3>
                  <Badge tone={row.is_visible ? 'success' : 'neutral'}>{row.is_visible ? 'Visible' : 'Hidden'}</Badge>
                  <Badge tone="info">{pageLabel(row.page)}</Badge>
                  {!builtIn && <Badge tone="warning">Custom key</Badge>}
                </div>
                {row.heading_kn && <p lang="kn" className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">{row.heading_kn}</p>}
                {row.subheading_en && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6b5a48]">{row.subheading_en}</p>}
                <p className="mt-1.5 text-[11px] text-[#9a8a76]">Key: <span className="font-semibold text-[#7a6a57]">{row.section_key}</span> · Sort {row.sort_order}{builtIn ? ` · ${KNOWN_SECTIONS[row.section_key]}` : ' · Not rendered by the current templates'}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                <button type="button" role="switch" aria-checked={row.is_visible} aria-label={`${row.is_visible ? 'Hide' : 'Show'} section ${row.heading_en}`} disabled={togglingId === row.id} onClick={() => { void toggleVisible(row); }} data-testid="section-toggle-visible"
                  className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_visible ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fcea4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                  {row.is_visible ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                  {togglingId === row.id ? 'Saving…' : row.is_visible ? 'Visible' : 'Hidden'}
                </button>
                <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="section-edit" aria-label={`Edit section ${row.heading_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
                <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="section-delete" aria-label={`Delete section ${row.heading_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
              </div>
            </div>
          </article>;
        })}
      </div>}

    {editing !== null && <SectionEditor key={editing === 'new' ? 'new' : editing.id} section={editing === 'new' ? null : editing} ctx={ctx} nextSort={nextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this section?" confirmLabel="Delete Section" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.heading_en}” (${deleting.section_key}) will be removed from the homepage content.${deletingIsBuiltIn ? ' Because this is a built-in section key, the public homepage will fall back to its original built-in heading and stay visible.' : ' This cannot be undone.'}` : ''} />
  </div>;
}

const GROUP_TITLES: Record<string, { title: string; description: string }> = {
  general: { title: 'Site identity', description: 'Brand name, tagline and footer note shown in the header, footer and page titles.' },
  contact: { title: 'Contact & WhatsApp', description: 'Used by the “Need help choosing a Puja?” banner and WhatsApp booking links.' },
  announcement: { title: 'Announcement bar', description: 'The slim strip that appears above the header on every public page. Toggle it off to hide it everywhere.' },
  labels: { title: 'Navigation buttons & labels', description: 'Header CTA button, Login and Sign Up labels. Leave the header CTA labels empty to hide that button.' },
  features: { title: 'Site features', description: 'Switch storefront features on or off instantly. Everything public reads these flags live from Supabase.' },
  cart: { title: 'Cart charges', description: 'Applied in the cart drawer, the charges card and the WhatsApp booking message.' },
  templates: { title: 'WhatsApp message templates', description: 'First line of each prefilled WhatsApp booking message. Choose the language matching the visitor.' },
  disclaimer: { title: 'Disclaimer popup', description: 'Shown on every public page load and again five minutes after a visitor closes it.' },
};

function SettingsPanel({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const persisted = useMemo(() => settingsFromRows(snapshot.settings), [snapshot.settings]);
  const toForm = (settings: SiteSettings): Record<string, string> => Object.fromEntries(
    settingsFieldDefs.map((def) => [def.key, String(settings[settingsKeyMap[def.key]] ?? '')]),
  );
  const [form, setForm] = useState<Record<string, string>>(() => toForm(persisted));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Keep the form in sync with Supabase until the admin starts editing.
  useEffect(() => {
    if (dirty) return;
    setForm(toForm(persisted));
  }, [persisted, dirty]);

  const setValue = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
    setSaveError(null);
    setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });
  };

  const discard = () => {
    setForm(toForm(persisted));
    setErrors({});
    setSaveError(null);
    setDirty(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const nameEn = form.site_name_en.trim();
    const taglineEn = form.tagline_en.trim();
    if (!nameEn) next.site_name_en = 'Site name (English) is required.';
    if (!taglineEn) next.tagline_en = 'Tagline (English) is required.';
    const whatsapp = form.whatsapp_number.trim();
    if (!/^[0-9]{10,15}$/.test(whatsapp)) next.whatsapp_number = 'Use 10–15 digits with the country code, no +, spaces or dashes (e.g. 918970904325).';
    if (form.phone_display.trim() && !isValidPhone(form.phone_display)) next.phone_display = 'Enter a valid phone display value, e.g. +91 89709 04325.';
    if (form.phone_number.trim() && !isValidPhone(form.phone_number)) next.phone_number = 'Enter a valid phone number in tel: format, e.g. +918970904325.';
    if (form.email.trim() && !isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    const serviceCharge = parseNumberInRange(form.service_charge, 0, 1000000);
    if (Number.isNaN(serviceCharge)) next.service_charge = 'Enter a service charge of 0 or more.';
    const optionCharge = parseNumberInRange(form.option_charge, 0, 1000000);
    if (Number.isNaN(optionCharge)) next.option_charge = 'Enter an option charge of 0 or more.';
    const expressCharge = parseNumberInRange(form.express_sankalpa_charge, 0, 1000000);
    if (Number.isNaN(expressCharge)) next.express_sankalpa_charge = 'Enter an Express Sankalpa charge of 0 or more.';
    const prasadamCharge = parseNumberInRange(form.prasadam_delivery_charge, 0, 1000000);
    if (Number.isNaN(prasadamCharge)) next.prasadam_delivery_charge = 'Enter a Sacred Prasadam Delivery charge of 0 or more.';
    setErrors(next);
    if (hasErrors(next)) {
      setSaveError('Please fix the highlighted settings before saving.');
      const firstKey = Object.keys(next)[0];
      const element = document.getElementById(`setting-${firstKey}`);
      if (element) { element.scrollIntoView({ behavior: 'smooth', block: 'center' }); element.focus({ preventScroll: true }); }
      return;
    }
    setSaveError(null);
    setSaving(true);
    const payload: SiteSettings = { ...defaultSettings };
    const mutable = payload as unknown as Record<string, string | number | boolean>;
    for (const def of settingsFieldDefs) {
      const prop = settingsKeyMap[def.key];
      const raw = form[def.key] ?? '';
      if (typeof defaultSettings[prop] === 'boolean') mutable[prop] = raw === 'true';
      else if (typeof defaultSettings[prop] === 'number') mutable[prop] = Number(raw);
      else mutable[prop] = raw.trim();
    }
    try {
      await saveSettings(payload);
      setDirty(false);
      await ctx.afterChange();
      toast.success('Site settings saved and pushed to the public site.');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save settings.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const groups: SettingsGroup[] = ['general', 'contact', 'announcement', 'labels', 'features', 'cart', 'templates', 'disclaimer'];

  return <form data-testid="settings-panel" onSubmit={handleSave} noValidate className="space-y-4">
    {saveError && <div role="alert" data-testid="settings-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}

    {groups.map((group) => {
      const defs = settingsFieldDefs.filter((def) => def.group === group);
      const meta = GROUP_TITLES[group];
      return <FormSection key={group} title={meta.title} description={meta.description} className="bg-white">
        <div className="grid gap-3.5 sm:grid-cols-2">
          {defs.map((def) => {
            const id = `setting-${def.key}`;
            const isKn = def.key.endsWith('_kn');
            const common = {
              id, 'data-testid': id, value: form[def.key] ?? '', lang: isKn ? 'kn' : undefined,
            };
            if (def.type === 'toggle') {
              return <div key={def.key} className="sm:col-span-2">
                <Toggle checked={(form[def.key] ?? 'true') === 'true'} onChange={(value) => setValue(def.key, value ? 'true' : 'false')} label={def.label} hint={def.help} testId={id} />
              </div>;
            }
            return <Field key={def.key} label={def.label} htmlFor={id} error={errors[def.key]} hint={def.help} required={def.key === 'site_name_en' || def.key === 'tagline_en' || def.key === 'whatsapp_number'} className={def.multiline ? 'sm:col-span-2' : ''}>
              {def.multiline
                ? <TextArea {...common} rows={2} invalid={Boolean(errors[def.key])} onChange={(event) => setValue(def.key, event.target.value)} />
                : <TextInput {...common} type={def.type === 'number' ? 'number' : 'text'} inputMode={def.type === 'number' ? 'decimal' : undefined} min={def.type === 'number' ? 0 : undefined} step={def.type === 'number' ? 1 : undefined}
                    invalid={Boolean(errors[def.key])} onChange={(event) => setValue(def.key, event.target.value)} />}
            </Field>;
          })}
        </div>
        {group === 'cart' && <p className="mt-3 rounded-xl border border-[#f0d9a8] bg-[#fff8e8] px-3.5 py-2.5 text-[11px] leading-relaxed text-[#7a4a12]">Each selected option (Instant Puja / Prasada Delivery) adds the option charge, and every order adds the flat service charge. Totals in the cart and WhatsApp message update automatically.</p>}
      </FormSection>;
    })}

    <div className="sticky bottom-3 z-20 flex flex-col-reverse gap-2 rounded-2xl border border-[#e6d3b3] bg-[#fffaf2]/95 px-3.5 py-3 shadow-[0_12px_34px_rgba(80,45,10,.18)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <p className="text-xs font-semibold text-[#7a6a57]" role="status" data-testid="settings-dirty-status">{dirty ? 'You have unsaved changes.' : 'All changes are saved.'}</p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={discard} disabled={!dirty || saving} data-testid="settings-discard"><RotateCcw size={15} aria-hidden="true" />Discard</Button>
        <Button type="submit" busy={saving} disabled={!dirty} data-testid="settings-save"><Save size={15} aria-hidden="true" />Save Settings</Button>
      </div>
    </div>
  </form>;
}

export default function SectionsModule({ ctx }: { ctx: AdminContext }) {
  const [tab, setTab] = useState<'sections' | 'settings'>('sections');

  return <div data-testid="module-sections" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-2 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:flex-row sm:items-center sm:justify-between sm:p-2.5">
      <div role="tablist" aria-label="Sections and settings" className="grid grid-cols-2 gap-1 rounded-xl bg-[#fbf3e5] p-1">
        <button type="button" role="tab" aria-selected={tab === 'sections'} onClick={() => setTab('sections')} data-testid="sections-tab-sections"
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${tab === 'sections' ? 'bg-white text-[#a4550e] shadow-sm ring-1 ring-inset ring-[#f0d9a8]' : 'text-[#7a6a57] hover:text-[#a4550e]'}`}>
          <List size={16} aria-hidden="true" />Homepage Sections
          <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${tab === 'sections' ? 'bg-[#fff1d6] text-[#a4550e]' : 'bg-[#efe3d0] text-[#7a6a57]'}`}>{ctx.snapshot.sections.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')} data-testid="sections-tab-settings"
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition ${tab === 'settings' ? 'bg-white text-[#a4550e] shadow-sm ring-1 ring-inset ring-[#f0d9a8]' : 'text-[#7a6a57] hover:text-[#a4550e]'}`}>
          <Settings size={16} aria-hidden="true" />Site Settings
        </button>
      </div>
      <p className="px-2 pb-1 text-[11px] leading-relaxed text-[#8a7a68] sm:max-w-sm sm:pb-0 sm:text-right">Section headings, contact details, cart charges and disclaimer copy — saved to Supabase and applied instantly.</p>
    </div>

    {/* Both panels stay mounted so unsaved settings edits survive a quick look at the sections tab. */}
    <div hidden={tab !== 'sections'} className="space-y-5"><SectionsPanel ctx={ctx} /><HomeContentEditor ctx={ctx} /></div>
    <div hidden={tab !== 'settings'}><SettingsPanel ctx={ctx} /></div>
  </div>;
}
