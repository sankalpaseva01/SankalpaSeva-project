'use client';

import { ContentFields, templeContentFields } from './content-fields';
import BulkPoojaImport from './bulk-pooja-import';

import { useMemo, useState, type FormEvent } from 'react';
import { Check, Edit3, Landmark, Plus, Search, Star, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, setTemplePoojas, updateRecord } from '../../../lib/supabase/services';
import type { PoojaRow, TempleRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, ImageUrlControl, Modal, Select, TextArea, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidImageSource, isValidSlug, matchesSearch, parseNumber, parseNumberInRange, slugify } from './validation';

type TempleForm = {
  slug: string; nameEn: string; nameKn: string;
  descriptionEn: string; descriptionKn: string;
  locationEn: string; locationKn: string;
  categoryEn: string; categoryKn: string;
  availabilityEn: string; availabilityKn: string;
  featuredPujaEn: string; featuredPujaKn: string;
  imageUrl: string; galleryText: string;
  rating: string; distanceKm: string; sortOrder: string;
  isFeatured: boolean; isActive: boolean;
};

const emptyTempleForm = (nextSort: number): TempleForm => ({
  slug: '', nameEn: '', nameKn: '', descriptionEn: '', descriptionKn: '', locationEn: '', locationKn: '',
  categoryEn: '', categoryKn: '', availabilityEn: '', availabilityKn: '', featuredPujaEn: '', featuredPujaKn: '',
  imageUrl: '/images/temples/temple-1.webp', galleryText: '', rating: '4.8', distanceKm: '0', sortOrder: String(nextSort),
  isFeatured: false, isActive: true,
});

const templeFormFromRow = (row: TempleRow): TempleForm => ({
  slug: row.slug, nameEn: row.name_en, nameKn: row.name_kn, descriptionEn: row.description_en, descriptionKn: row.description_kn,
  locationEn: row.location_en, locationKn: row.location_kn, categoryEn: row.category_en, categoryKn: row.category_kn,
  availabilityEn: row.availability_en, availabilityKn: row.availability_kn, featuredPujaEn: row.featured_puja_en, featuredPujaKn: row.featured_puja_kn,
  imageUrl: row.image_url, galleryText: (row.gallery || []).join('\n'), rating: String(row.rating), distanceKm: String(row.distance_km),
  sortOrder: String(row.sort_order), isFeatured: row.is_featured, isActive: row.is_active,
});

type QuickPoojaForm = { nameEn: string; nameKn: string; slug: string; price: string };

function TempleEditor({ temple, ctx, nextSort, onClose }: { temple: TempleRow | null; ctx: AdminContext; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<TempleForm>(() => (temple ? templeFormFromRow(temple) : emptyTempleForm(nextSort)));
  const [slugTouched, setSlugTouched] = useState(Boolean(temple));
  const [selectedPoojas, setSelectedPoojas] = useState<string[]>(() => (temple
    ? snapshot.templePoojas.filter((link) => link.temple_id === temple.id).sort((a, b) => a.sort_order - b.sort_order).map((link) => link.pooja_id)
    : []));
  const [details, setDetails] = useState<Record<string, string>>(() => temple?.content_details || {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [quick, setQuick] = useState<QuickPoojaForm>({ nameEn: '', nameKn: '', slug: '', price: '10' });
  const [quickSlugTouched, setQuickSlugTouched] = useState(false);
  const [quickErrors, setQuickErrors] = useState<Record<string, string>>({});
  const [quickSaving, setQuickSaving] = useState(false);
  const [importBusy, setImportBusy] = useState(false);

  const poojas = useMemo(() => [...snapshot.poojas].sort((a, b) => a.sort_order - b.sort_order || a.name_en.localeCompare(b.name_en)), [snapshot.poojas]);
  const galleryPreview = useMemo(() => form.galleryText.split('\n').map((line) => line.trim()).filter(Boolean).filter(isValidImageSource).slice(0, 8), [form.galleryText]);

  const patch = (value: Partial<TempleForm>) => {
    setForm((prev) => ({ ...prev, ...value }));
    setSaveError(null);
  };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });

  const togglePooja = (id: string) => setSelectedPoojas((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const handleNameEn = (value: string) => {
    setForm((prev) => ({ ...prev, nameEn: value, slug: !slugTouched ? slugify(value) : prev.slug }));
    clearError('nameEn');
    clearError('slug');
  };

  const handleQuickName = (value: string) => {
    setQuick((prev) => ({ ...prev, nameEn: value, slug: !quickSlugTouched ? slugify(value) : prev.slug }));
    setQuickErrors((prev) => { const next = { ...prev }; delete next.nameEn; delete next.slug; delete next.form; return next; });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.nameEn.trim()) next.nameEn = 'Temple name (English) is required.';
    const slug = form.slug.trim();
    if (!slug) next.slug = 'Slug is required.';
    else if (!isValidSlug(slug)) next.slug = 'Use lowercase letters, numbers and single hyphens only (e.g. kollur-mookambika).';
    else if (snapshot.temples.some((row) => row.slug === slug && row.id !== temple?.id)) next.slug = 'Another temple already uses this slug. Choose a different one.';
    if (!form.imageUrl.trim()) next.imageUrl = 'A main image is required.';
    else if (!isValidImageSource(form.imageUrl)) next.imageUrl = 'Use a path starting with / or a full https:// image URL.';
    const rating = parseNumberInRange(form.rating, 0, 5);
    if (Number.isNaN(rating)) next.rating = 'Rating must be a number between 0 and 5.';
    const distance = parseNumberInRange(form.distanceKm, 0, 99999);
    if (Number.isNaN(distance)) next.distanceKm = 'Distance must be 0 or more.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    const gallery = form.galleryText.split('\n').map((line) => line.trim()).filter(Boolean);
    const badGallery = gallery.find((line) => !isValidImageSource(line));
    if (badGallery) next.galleryText = `Gallery entries must start with / or https:// — check “${badGallery.slice(0, 48)}”.`;
    setErrors(next);
    return { next, rating, distance, sort, gallery };
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { next, rating, distance, sort, gallery } = validate();
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      content_details: details,
      slug: form.slug.trim(), name_en: form.nameEn.trim(), name_kn: form.nameKn.trim(),
      description_en: form.descriptionEn.trim(), description_kn: form.descriptionKn.trim(),
      location_en: form.locationEn.trim(), location_kn: form.locationKn.trim(),
      category_en: form.categoryEn.trim(), category_kn: form.categoryKn.trim(),
      availability_en: form.availabilityEn.trim(), availability_kn: form.availabilityKn.trim(),
      featured_puja_en: form.featuredPujaEn.trim(), featured_puja_kn: form.featuredPujaKn.trim(),
      image_url: form.imageUrl.trim(), gallery: Array.from(new Set(gallery)), rating, distance_km: distance, sort_order: sort,
      is_featured: form.isFeatured, is_active: form.isActive,
    };
    try {
      const saved = temple ? await updateRecord('temples', temple.id, payload) : await insertRecord('temples', payload);
      await setTemplePoojas(saved.id, selectedPoojas);
      await ctx.afterChange();
      toast.success(temple ? `Temple “${saved.name_en}” updated.` : `Temple “${saved.name_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the temple.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickCreate = async () => {
    const next: Record<string, string> = {};
    const nameEn = quick.nameEn.trim();
    const slug = (quick.slug.trim() || slugify(nameEn)).trim();
    if (!nameEn) next.nameEn = 'Pooja name (English) is required.';
    if (!slug) next.slug = 'Slug is required.';
    else if (!isValidSlug(slug)) next.slug = 'Use lowercase letters, numbers and single hyphens only.';
    else if (snapshot.poojas.some((row) => row.slug === slug)) next.slug = 'A pooja with this slug already exists — tick it in the list above instead.';
    const price = parseNumberInRange(quick.price, 0, 1000000);
    if (Number.isNaN(price)) next.price = 'Enter a price of 0 or more.';
    setQuickErrors(next);
    if (hasErrors(next)) return;
    setQuickSaving(true);
    try {
      const sort = snapshot.poojas.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;
      const created = await insertRecord('poojas', {
        slug, name_en: nameEn, name_kn: quick.nameKn.trim(), description_en: '', description_kn: '', price, is_active: true, sort_order: sort,
      });
      setSelectedPoojas((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
      await ctx.afterChange();
      setQuick({ nameEn: '', nameKn: '', slug: '', price: '10' });
      setQuickSlugTouched(false);
      setQuickErrors({});
      toast.success(`“${created.name_en}” created and selected. Save the temple to keep the link.`);
    } catch (cause) {
      setQuickErrors({ form: cause instanceof Error ? cause.message : 'Could not create the pooja.' });
    } finally {
      setQuickSaving(false);
    }
  };

  return <Modal open onClose={() => { if (!saving && !importBusy && !quickSaving) onClose(); }} size="xl"
    title={temple ? `Edit ${temple.name_en}` : 'Add New Temple'}
    subtitle="Fields marked * are required. Changes go live as soon as you save."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving || importBusy || quickSaving} data-testid="temple-cancel">Cancel</Button>
      <Button type="submit" form="temple-form" busy={saving} disabled={importBusy || quickSaving} data-testid="temple-save">{temple ? 'Save Changes' : 'Create Temple'}</Button>
    </>}>
    <form id="temple-form" onSubmit={handleSave} noValidate className="space-y-4">
      <ContentFields fields={templeContentFields} value={details} onChange={setDetails} />
      {saveError && <div role="alert" data-testid="temple-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}

      <FormSection title="Basic details (English)">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Temple name (English)" htmlFor="temple-name-en" required error={errors.nameEn}>
            <TextInput id="temple-name-en" data-testid="temple-name-en" value={form.nameEn} onChange={(event) => handleNameEn(event.target.value)} invalid={Boolean(errors.nameEn)} placeholder="e.g. Kollur Mookambika Temple" />
          </Field>
          <Field label="Slug" htmlFor="temple-slug" required error={errors.slug} hint={`Public URL: /temple-sevas/${form.slug || 'your-slug'}`}>
            <TextInput id="temple-slug" data-testid="temple-slug" value={form.slug} onChange={(event) => { setSlugTouched(true); patch({ slug: event.target.value.toLowerCase() }); clearError('slug'); }} invalid={Boolean(errors.slug)} placeholder="kollur-mookambika" />
          </Field>
          <Field label="Description (English)" htmlFor="temple-description-en" className="sm:col-span-2">
            <TextArea id="temple-description-en" data-testid="temple-description-en" rows={3} value={form.descriptionEn} onChange={(event) => patch({ descriptionEn: event.target.value })} placeholder="A short introduction shown on the temple page." />
          </Field>
          <Field label="Location (English)" htmlFor="temple-location-en">
            <TextInput id="temple-location-en" data-testid="temple-location-en" value={form.locationEn} onChange={(event) => patch({ locationEn: event.target.value })} placeholder="e.g. Kollur" />
          </Field>
          <Field label="Category (English)" htmlFor="temple-category-en">
            <TextInput id="temple-category-en" data-testid="temple-category-en" value={form.categoryEn} onChange={(event) => patch({ categoryEn: event.target.value })} placeholder="e.g. Devi Sevas" />
          </Field>
          <Field label="Availability (English)" htmlFor="temple-availability-en">
            <TextInput id="temple-availability-en" data-testid="temple-availability-en" value={form.availabilityEn} onChange={(event) => patch({ availabilityEn: event.target.value })} placeholder="e.g. Daily sevas" />
          </Field>
          <Field label="Featured pooja (English)" htmlFor="temple-featured-en">
            <TextInput id="temple-featured-en" data-testid="temple-featured-en" value={form.featuredPujaEn} onChange={(event) => patch({ featuredPujaEn: event.target.value })} placeholder="e.g. Chandika Homa" />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Kannada content (ಕನ್ನಡ)" description="Shown when a visitor switches the site to Kannada. Empty fields fall back to the English text.">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Temple name (Kannada)" htmlFor="temple-name-kn">
            <TextInput id="temple-name-kn" data-testid="temple-name-kn" lang="kn" value={form.nameKn} onChange={(event) => patch({ nameKn: event.target.value })} placeholder="ಉದಾ. ಕೊಲ್ಲೂರು ಮೂಕಾಂಬಿಕಾ ದೇವಸ್ಥಾನ" />
          </Field>
          <Field label="Location (Kannada)" htmlFor="temple-location-kn">
            <TextInput id="temple-location-kn" data-testid="temple-location-kn" lang="kn" value={form.locationKn} onChange={(event) => patch({ locationKn: event.target.value })} placeholder="ಉದಾ. ಕೊಲ್ಲೂರು" />
          </Field>
          <Field label="Category (Kannada)" htmlFor="temple-category-kn">
            <TextInput id="temple-category-kn" data-testid="temple-category-kn" lang="kn" value={form.categoryKn} onChange={(event) => patch({ categoryKn: event.target.value })} placeholder="ಉದಾ. ದೇವಿ ಸೇವೆಗಳು" />
          </Field>
          <Field label="Availability (Kannada)" htmlFor="temple-availability-kn">
            <TextInput id="temple-availability-kn" data-testid="temple-availability-kn" lang="kn" value={form.availabilityKn} onChange={(event) => patch({ availabilityKn: event.target.value })} placeholder="ಉದಾ. ನಿತ್ಯ ಸೇವೆಗಳು" />
          </Field>
          <Field label="Featured pooja (Kannada)" htmlFor="temple-featured-kn">
            <TextInput id="temple-featured-kn" data-testid="temple-featured-kn" lang="kn" value={form.featuredPujaKn} onChange={(event) => patch({ featuredPujaKn: event.target.value })} placeholder="ಉದಾ. ಚಂಡಿಕಾ ಹೋಮ" />
          </Field>
          <Field label="Description (Kannada)" htmlFor="temple-description-kn" className="sm:col-span-2">
            <TextArea id="temple-description-kn" data-testid="temple-description-kn" lang="kn" rows={3} value={form.descriptionKn} onChange={(event) => patch({ descriptionKn: event.target.value })} placeholder="ದೇವಾಲಯದ ಸಂಕ್ಷಿಪ್ತ ಪರಿಚಯ." />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Images & gallery">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Main image" htmlFor="temple-image" required error={errors.imageUrl} hint="Paste a URL, or upload first in Media Library and pick it from the list." className="sm:col-span-2">
            <ImageUrlControl id="temple-image" value={form.imageUrl} onChange={(value) => { patch({ imageUrl: value }); clearError('imageUrl'); }} media={snapshot.media} invalid={Boolean(errors.imageUrl)} />
          </Field>
          <Field label="Gallery image URLs (one per line)" htmlFor="temple-gallery" error={errors.galleryText} hint="Optional. Each line is a path like /images/temples/temple-1.webp or an https:// URL." className="sm:col-span-2">
            <TextArea id="temple-gallery" data-testid="temple-gallery" rows={3} value={form.galleryText} onChange={(event) => { patch({ galleryText: event.target.value }); clearError('galleryText'); }} invalid={Boolean(errors.galleryText)} placeholder={'/images/temples/temple-1.webp\n/images/temples/temple-2.webp'} />
          </Field>
          {galleryPreview.length > 0 && <div className="flex flex-wrap gap-2 sm:col-span-2" aria-label="Gallery preview">
            {galleryPreview.map((src, index) => <span key={`${src}-${index}`} className="h-14 w-20 overflow-hidden rounded-xl border border-[#ead8b8] bg-[#fbf3e5]"><img src={src} alt="" className="h-full w-full object-cover" /></span>)}
          </div>}
        </div>
      </FormSection>

      <FormSection title="Display & ordering">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Rating (0 – 5)" htmlFor="temple-rating" error={errors.rating}>
            <TextInput id="temple-rating" data-testid="temple-rating" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={form.rating} onChange={(event) => { patch({ rating: event.target.value }); clearError('rating'); }} invalid={Boolean(errors.rating)} />
          </Field>
          <Field label="Distance (km)" htmlFor="temple-distance" error={errors.distanceKm}>
            <TextInput id="temple-distance" data-testid="temple-distance" type="number" inputMode="decimal" min={0} step={1} value={form.distanceKm} onChange={(event) => { patch({ distanceKm: event.target.value }); clearError('distanceKm'); }} invalid={Boolean(errors.distanceKm)} />
          </Field>
          <Field label="Sort order" htmlFor="temple-sort" error={errors.sortOrder} hint="Lower numbers appear first.">
            <TextInput id="temple-sort" data-testid="temple-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
          </Field>
        </div>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <Toggle checked={form.isActive} onChange={(value) => patch({ isActive: value })} label="Active (visible on the public site)" hint="Turn off to hide this temple everywhere without deleting it." testId="temple-active-toggle" />
          <Toggle checked={form.isFeatured} onChange={(value) => patch({ isFeatured: value })} label="Featured temple" hint="Featured temples are highlighted in listings and admin filters." testId="temple-featured-toggle" />
        </div>
      </FormSection>

      <FormSection title="Poojas offered at this temple" description="Tick every pooja a devotee can book at this temple. Changes apply when you save the temple.">
        {poojas.length === 0
          ? <p className="rounded-xl border border-dashed border-[#e3c48f] bg-white px-3.5 py-3 text-xs leading-relaxed text-[#7a6a57]">No poojas exist in the library yet. Create the first one below — it will be selected automatically.</p>
          : <div role="group" aria-label="Choose poojas" className="flex flex-wrap gap-2" data-testid="temple-pooja-list">
            {poojas.map((pooja) => {
              const checked = selectedPoojas.includes(pooja.id);
              return <button key={pooja.id} type="button" role="checkbox" aria-checked={checked} data-testid={`temple-pooja-${pooja.slug}`} onClick={() => togglePooja(pooja.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs font-semibold transition ${checked ? 'border-[#e2ae55] bg-[#ffefc9] text-[#4a3319] shadow-sm' : 'border-[#ead8b8] bg-white text-[#5c4a36] hover:border-[#e2ae55] hover:bg-[#fff4dd]'}`}>
                <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${checked ? 'border-[#d98a1a] bg-[#e08312] text-white' : 'border-[#d9c4a2] bg-white'}`}>{checked && <Check size={11} strokeWidth={3} />}</span>
                <span>{pooja.name_en}</span>
                {pooja.name_kn && <span className="text-[10px] font-medium text-[#9a7a4e]">{pooja.name_kn}</span>}
                <span className="font-bold text-[#a4550e]">₹{Number(pooja.price)}</span>
                {!pooja.is_active && <span className="rounded-full bg-[#f6efe3] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#8a7a68]">Inactive</span>}
              </button>;
            })}
          </div>}
        <p className="mt-3 text-[11px] font-semibold text-[#8a7a68]">{selectedPoojas.length} pooja{selectedPoojas.length === 1 ? '' : 's'} selected</p>

        <div className="mt-4 rounded-2xl border border-dashed border-[#e3b25a] bg-[#fffaf0] p-3.5 sm:p-4" data-testid="quick-pooja">
          <h4 className="text-sm font-bold text-[#3f2f20]">Create New Pooja &amp; Add to Temple</h4>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#8a7a68]">Adds a new pooja to the shared library and ticks it for this temple right away.</p>
          {quickErrors.form && <p role="alert" className="mt-2 rounded-xl border border-[#f0b9b2] bg-[#fff5f4] px-3 py-2 text-xs font-semibold text-[#8f1f15]">{quickErrors.form}</p>}
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Name (English)" htmlFor="quick-pooja-name" required error={quickErrors.nameEn}>
              <TextInput id="quick-pooja-name" data-testid="quick-pooja-name" value={quick.nameEn} onChange={(event) => handleQuickName(event.target.value)} invalid={Boolean(quickErrors.nameEn)} placeholder="e.g. Rudrabhisheka" />
            </Field>
            <Field label="Name (Kannada)" htmlFor="quick-pooja-name-kn">
              <TextInput id="quick-pooja-name-kn" data-testid="quick-pooja-name-kn" lang="kn" value={quick.nameKn} onChange={(event) => setQuick((prev) => ({ ...prev, nameKn: event.target.value }))} placeholder="ಉದಾ. ರುದ್ರಾಭಿಷೇಕ" />
            </Field>
            <Field label="Slug" htmlFor="quick-pooja-slug" required error={quickErrors.slug}>
              <TextInput id="quick-pooja-slug" data-testid="quick-pooja-slug" value={quick.slug} onChange={(event) => { setQuickSlugTouched(true); setQuick((prev) => ({ ...prev, slug: event.target.value.toLowerCase() })); setQuickErrors((prev) => { const next = { ...prev }; delete next.slug; return next; }); }} invalid={Boolean(quickErrors.slug)} placeholder="rudrabhisheka" />
            </Field>
            <Field label="Price (₹)" htmlFor="quick-pooja-price" required error={quickErrors.price}>
              <div className="flex items-start gap-2">
                <TextInput id="quick-pooja-price" data-testid="quick-pooja-price" type="number" inputMode="decimal" min={0} step={1} value={quick.price} onChange={(event) => { setQuick((prev) => ({ ...prev, price: event.target.value })); setQuickErrors((prev) => { const next = { ...prev }; delete next.price; return next; }); }} invalid={Boolean(quickErrors.price)} className="min-w-0 flex-1" />
                <Button variant="dark" onClick={() => { void handleQuickCreate(); }} busy={quickSaving} data-testid="quick-pooja-add" className="shrink-0 whitespace-nowrap"><Plus size={15} aria-hidden="true" />Add</Button>
              </div>
            </Field>
          </div>
        </div>
        <BulkPoojaImport poojas={poojas} afterChange={ctx.afterChange} onBusyChange={setImportBusy} onAdded={(ids) => setSelectedPoojas((prev) => Array.from(new Set([...prev, ...ids])))} />
      </FormSection>
    </form>
  </Modal>;
}

type StatusFilter = 'all' | 'active' | 'inactive' | 'featured';

export default function TemplesModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [editing, setEditing] = useState<TempleRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<TempleRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const linkCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const link of snapshot.templePoojas) counts.set(link.temple_id, (counts.get(link.temple_id) || 0) + 1);
    return counts;
  }, [snapshot.templePoojas]);

  const rows = useMemo(() => snapshot.temples.filter((row) => {
    if (filter === 'active' && !row.is_active) return false;
    if (filter === 'inactive' && row.is_active) return false;
    if (filter === 'featured' && !row.is_featured) return false;
    return matchesSearch(query, [row.name_en, row.name_kn, row.slug, row.location_en, row.category_en, row.featured_puja_en]);
  }), [snapshot.temples, query, filter]);

  const nextSort = snapshot.temples.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

  const toggleActive = async (row: TempleRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('temples', row.id, { is_active: !row.is_active });
      await ctx.afterChange();
      toast.success(`“${row.name_en}” is now ${row.is_active ? 'hidden' : 'active'} on the public site.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update the temple.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('temples', deleting.id);
      await ctx.afterChange();
      toast.success(`Temple “${deleting.name_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the temple.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-temples" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:flex-row sm:items-center sm:p-4">
      <div className="relative min-w-0 flex-1">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search temples" placeholder="Search temples by name, location or slug…" data-testid="temples-search"
          className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
      </div>
      <div className="flex items-center gap-2.5">
        <Select aria-label="Filter temples" value={filter} onChange={(event) => setFilter(event.target.value as StatusFilter)} data-testid="temples-filter" className="min-w-0 flex-1 sm:w-[170px] sm:flex-none">
          <option value="all">All temples</option>
          <option value="active">Active only</option>
          <option value="inactive">Hidden only</option>
          <option value="featured">Featured only</option>
        </Select>
        <Button onClick={() => setEditing('new')} data-testid="admin-add-temple" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add Temple</span><span className="sm:hidden">Add</span></Button>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.temples.length} temples</p>
      <CountPill>{snapshot.temples.filter((row) => row.is_active).length} live on the site</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.temples.length === 0
      ? <EmptyState icon={<Landmark size={22} aria-hidden="true" />} title="No temples yet" message="Create your first temple, add its images and choose the poojas devotees can book there."
        action={<Button onClick={() => setEditing('new')} data-testid="empty-add-temple"><Plus size={16} aria-hidden="true" />Add your first temple</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No temples match your search" message="Try a different name, location or filter."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</Button>} />)
      : <div className="space-y-3">
        {rows.map((row) => <article key={row.id} data-testid="temple-row" data-id={row.id} className={`rounded-2xl border bg-white p-3.5 shadow-[0_5px_16px_rgba(120,75,15,.06)] transition sm:p-4 ${row.is_active ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-start">
            <span className="relative block h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#f0e1c8] bg-[#f3eadb] sm:h-24 sm:w-32">
              <img src={row.image_url || '/images/temples/temple-1.webp'} alt="" className="h-full w-full object-cover" />
              {!row.is_active && <span className="absolute inset-x-0 bottom-0 bg-[#1f1a17]/75 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-white">Hidden</span>}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="mr-1 break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.name_en}</h3>
                <Badge tone={row.is_active ? 'success' : 'neutral'}>{row.is_active ? 'Active' : 'Hidden'}</Badge>
                {row.is_featured && <Badge tone="gold"><Star size={10} aria-hidden="true" />Featured</Badge>}
              </div>
              {row.name_kn && <p lang="kn" className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">{row.name_kn}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6b5a48]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#8a5a00]"><Star size={12} aria-hidden="true" className="fill-[#e0a120] text-[#e0a120]" />{Number(row.rating).toFixed(1)}</span>
                {row.location_en && <span>{row.location_en}</span>}
                {Number(row.distance_km) > 0 && <span>{Number(row.distance_km)} km</span>}
                <Badge tone={linkCounts.get(row.id) ? 'info' : 'warning'}>{linkCounts.get(row.id) || 0} pooja{linkCounts.get(row.id) === 1 ? '' : 's'}</Badge>
                <span className="text-[11px] text-[#9a8a76]">Sort {row.sort_order}</span>
              </div>
              <p className="mt-1.5 truncate text-[11px] text-[#9a8a76]">/temple-sevas/<span className="font-semibold text-[#7a6a57]">{row.slug}</span></p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
              <button type="button" role="switch" aria-checked={row.is_active} aria-label={`${row.is_active ? 'Hide' : 'Show'} ${row.name_en} on the public site`} disabled={togglingId === row.id} onClick={() => { void toggleActive(row); }} data-testid="temple-toggle-active"
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_active ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fceA4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                <span aria-hidden="true" className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${row.is_active ? 'bg-[#2f9a55]' : 'bg-[#cdbfa9]'}`}><span className={`inline-block h-3 w-3 rounded-full bg-white shadow transition ${row.is_active ? 'translate-x-[13px]' : 'translate-x-[2px]'}`} /></span>
                {togglingId === row.id ? 'Saving…' : row.is_active ? 'Live' : 'Hidden'}
              </button>
              <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="temple-edit" aria-label={`Edit ${row.name_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="temple-delete" aria-label={`Delete ${row.name_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
            </div>
          </div>
        </article>)}
      </div>}

    {editing !== null && <TempleEditor key={editing === 'new' ? 'new' : editing.id} temple={editing === 'new' ? null : editing} ctx={ctx} nextSort={nextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this temple?" confirmLabel="Delete Temple" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.name_en}” will be removed from the public site along with its pooja links. The poojas themselves stay in the Temple Pujas library. This cannot be undone.` : ''} />
  </div>;
}
