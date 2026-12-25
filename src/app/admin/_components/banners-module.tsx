'use client';

import { ContentFields, bannerContentFields } from './content-fields';

import { useMemo, useState, type FormEvent } from 'react';
import { Edit3, GalleryHorizontalEnd, ImageOff, Plus, Search, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, updateRecord } from '../../../lib/supabase/services';
import type { BannerRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, ImageUrlControl, Modal, Select, TextArea, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidLink, matchesSearch, parseNumberInRange } from './validation';

const PLACEMENTS: Array<{ value: BannerRow['placement']; label: string; hint: string }> = [
  { value: 'home_hero', label: 'Homepage hero', hint: 'Shown above the hero on desktop and after the header on mobile.' },
  { value: 'temple_sevas', label: 'Temple Sevas page', hint: 'Shown below the Temple Sevas page hero.' },
  { value: 'online_pujas', label: 'Online Pujas page', hint: 'Shown at the top of the Online Pujas page.' },
  { value: 'general', label: 'All pages', hint: 'Shown on the homepage, Temple Sevas and Online Pujas pages.' },
];

const placementLabel = (value: string) => PLACEMENTS.find((item) => item.value === value)?.label || 'All pages';
const isRemoteOrPath = (value: string) => /^(\/(?!\/)|https?:\/\/)/i.test(value.trim());

type BannerForm = {
  titleEn: string; titleKn: string; subtitleEn: string; subtitleKn: string;
  imageUrl: string; linkUrl: string; ctaLabelEn: string; ctaLabelKn: string;
  placement: BannerRow['placement']; sortOrder: string; isActive: boolean;
};

const emptyForm = (nextSort: number): BannerForm => ({
  titleEn: '', titleKn: '', subtitleEn: '', subtitleKn: '', imageUrl: '', linkUrl: '',
  ctaLabelEn: '', ctaLabelKn: '', placement: 'home_hero', sortOrder: String(nextSort), isActive: true,
});

const formFromRow = (row: BannerRow): BannerForm => ({
  titleEn: row.title_en, titleKn: row.title_kn, subtitleEn: row.subtitle_en, subtitleKn: row.subtitle_kn,
  imageUrl: row.image_url, linkUrl: row.link_url, ctaLabelEn: row.cta_label_en, ctaLabelKn: row.cta_label_kn,
  placement: (PLACEMENTS.some((item) => item.value === row.placement) ? row.placement : 'general') as BannerRow['placement'],
  sortOrder: String(row.sort_order), isActive: row.is_active,
});

function BannerEditor({ banner, ctx, nextSort, onClose }: { banner: BannerRow | null; ctx: AdminContext; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<BannerForm>(() => (banner ? formFromRow(banner) : emptyForm(nextSort)));
  const [details, setDetails] = useState<Record<string, string>>(() => banner?.content_details || {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const patch = (value: Partial<BannerForm>) => { setForm((prev) => ({ ...prev, ...value })); setSaveError(null); };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const titleEn = form.titleEn.trim();
    if (!titleEn) next.titleEn = 'Banner title (English) is required.';
    if (form.imageUrl.trim() && !isRemoteOrPath(form.imageUrl)) next.imageUrl = 'Use a path starting with / or a full https:// image URL.';
    if (form.linkUrl.trim() && !isValidLink(form.linkUrl)) next.linkUrl = 'Use a path like /temple-sevas, an anchor like #online-poojas, or a full https:// link.';
    if ((form.ctaLabelEn.trim() || form.ctaLabelKn.trim()) && !form.linkUrl.trim()) next.linkUrl = 'Add a link URL so the button label is shown (or clear the label).';
    if (details.mobile_image_url && !isRemoteOrPath(details.mobile_image_url)) next.mobileImage = 'Use a local image path or full image URL.';
    if (details.secondary_url && !isValidLink(details.secondary_url)) next.secondaryUrl = 'Enter a valid secondary button URL.';
    if (details.overlay_percent && (!Number.isFinite(Number(details.overlay_percent)) || Number(details.overlay_percent) < 0 || Number(details.overlay_percent) > 100)) next.opacity = 'Overlay must be between 0 and 100.';
    if (details.starts_at && details.ends_at && details.ends_at <= details.starts_at) next.schedule = 'The end must be after the start.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    setErrors(next);
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      content_details: details,
      title_en: titleEn, title_kn: form.titleKn.trim(), subtitle_en: form.subtitleEn.trim(), subtitle_kn: form.subtitleKn.trim(),
      image_url: form.imageUrl.trim(), link_url: form.linkUrl.trim(), cta_label_en: form.ctaLabelEn.trim(), cta_label_kn: form.ctaLabelKn.trim(),
      placement: form.placement, is_active: form.isActive, sort_order: sort,
    };
    try {
      const saved = banner ? await updateRecord('banners', banner.id, payload) : await insertRecord('banners', payload);
      await ctx.afterChange();
      toast.success(banner ? `Banner “${saved.title_en}” updated.` : `Banner “${saved.title_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the banner.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return <Modal open onClose={() => { if (!saving) onClose(); }} size="lg"
    title={banner ? `Edit ${banner.title_en}` : 'Add New Banner'}
    subtitle="Active banners appear immediately on every matching public page."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="banner-cancel">Cancel</Button>
      <Button type="submit" form="banner-form" busy={saving} data-testid="banner-save">{banner ? 'Save Changes' : 'Create Banner'}</Button>
    </>}>
    <form id="banner-form" onSubmit={handleSave} noValidate className="space-y-4">
      <ContentFields fields={bannerContentFields} value={details} onChange={setDetails} />
      {saveError && <div role="alert" data-testid="banner-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}
      {Object.values(errors).some(Boolean) && <p role="alert" className="text-sm text-[#8f1f15]">{Object.values(errors).join(' ')}</p>}

      <FormSection title="Message">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Title (English)" htmlFor="banner-title-en" required error={errors.titleEn}>
            <TextInput id="banner-title-en" data-testid="banner-title-en" value={form.titleEn} onChange={(event) => { patch({ titleEn: event.target.value }); clearError('titleEn'); }} invalid={Boolean(errors.titleEn)} placeholder="e.g. Special Shravana Pujas" />
          </Field>
          <Field label="Title (Kannada)" htmlFor="banner-title-kn">
            <TextInput id="banner-title-kn" data-testid="banner-title-kn" lang="kn" value={form.titleKn} onChange={(event) => patch({ titleKn: event.target.value })} placeholder="ಉದಾ. ವಿಶೇಷ ಶ್ರಾವಣ ಪೂಜೆಗಳು" />
          </Field>
          <Field label="Subtitle (English)" htmlFor="banner-subtitle-en">
            <TextArea id="banner-subtitle-en" rows={2} value={form.subtitleEn} onChange={(event) => patch({ subtitleEn: event.target.value })} placeholder="Optional supporting line." />
          </Field>
          <Field label="Subtitle (Kannada)" htmlFor="banner-subtitle-kn">
            <TextArea id="banner-subtitle-kn" lang="kn" rows={2} value={form.subtitleKn} onChange={(event) => patch({ subtitleKn: event.target.value })} placeholder="ಐಚ್ಛಿಕ ಸಹಾಯಕ ಸಾಲು." />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Image & link">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Image" htmlFor="banner-image" error={errors.imageUrl} hint="Optional. Use a 16:8-ish image for best results. Upload new files in Media Library." className="sm:col-span-2">
            <ImageUrlControl id="banner-image" value={form.imageUrl} onChange={(value) => { patch({ imageUrl: value }); clearError('imageUrl'); }} media={snapshot.media} invalid={Boolean(errors.imageUrl)} placeholder="/images/hero-banner.png or https://..." />
          </Field>
          <Field label="Link URL" htmlFor="banner-link" error={errors.linkUrl} hint="Where the button should take visitors, e.g. /temple-sevas or https://...">
            <TextInput id="banner-link" data-testid="banner-link" value={form.linkUrl} onChange={(event) => { patch({ linkUrl: event.target.value }); clearError('linkUrl'); }} invalid={Boolean(errors.linkUrl)} placeholder="/temple-sevas" />
          </Field>
          <div className="hidden sm:block" />
          <Field label="Button label (English)" htmlFor="banner-cta-en" hint="Shown only when a link URL is set.">
            <TextInput id="banner-cta-en" value={form.ctaLabelEn} onChange={(event) => patch({ ctaLabelEn: event.target.value })} placeholder="e.g. Explore Pujas" />
          </Field>
          <Field label="Button label (Kannada)" htmlFor="banner-cta-kn">
            <TextInput id="banner-cta-kn" lang="kn" value={form.ctaLabelKn} onChange={(event) => patch({ ctaLabelKn: event.target.value })} placeholder="ಉದಾ. ಪೂಜೆಗಳನ್ನು ನೋಡಿ" />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Placement & status">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Placement" htmlFor="banner-placement" hint={PLACEMENTS.find((item) => item.value === form.placement)?.hint} className="sm:col-span-2">
            <Select id="banner-placement" data-testid="banner-placement" value={form.placement} onChange={(event) => patch({ placement: event.target.value as BannerForm['placement'] })}>
              {PLACEMENTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </Select>
          </Field>
          <Field label="Sort order" htmlFor="banner-sort" error={errors.sortOrder} hint="Lower numbers appear first.">
            <TextInput id="banner-sort" data-testid="banner-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
          </Field>
        </div>
        <div className="mt-3.5">
          <Toggle checked={form.isActive} onChange={(value) => patch({ isActive: value })} label="Active (visible on the public site)" hint="Turn off to pause this banner without deleting it." testId="banner-active-toggle" />
        </div>
      </FormSection>
    </form>
  </Modal>;
}

export default function BannersModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [placement, setPlacement] = useState<'all' | BannerRow['placement']>('all');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [editing, setEditing] = useState<BannerRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<BannerRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const rows = useMemo(() => snapshot.banners.filter((row) => {
    if (placement !== 'all' && row.placement !== placement) return false;
    if (status === 'active' && !row.is_active) return false;
    if (status === 'inactive' && row.is_active) return false;
    return matchesSearch(query, [row.title_en, row.title_kn, row.subtitle_en, row.cta_label_en, row.link_url]);
  }).sort((a, b) => a.sort_order - b.sort_order || a.title_en.localeCompare(b.title_en)), [snapshot.banners, query, placement, status]);

  const nextSort = snapshot.banners.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

  const toggleActive = async (row: BannerRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('banners', row.id, { is_active: !row.is_active });
      await ctx.afterChange();
      toast.success(`Banner “${row.title_en}” is now ${row.is_active ? 'hidden' : 'active'}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update the banner.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('banners', deleting.id);
      await ctx.afterChange();
      toast.success(`Banner “${deleting.title_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the banner.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-banners" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search banners" placeholder="Search banners by title, subtitle or link…" data-testid="banners-search"
            className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select aria-label="Filter by placement" value={placement} onChange={(event) => setPlacement(event.target.value as typeof placement)} data-testid="banners-filter-placement" className="min-w-0 flex-1 sm:w-[175px] sm:flex-none">
            <option value="all">All placements</option>
            {PLACEMENTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </Select>
          <Select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-w-0 flex-1 sm:w-[140px] sm:flex-none">
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Hidden only</option>
          </Select>
          <Button onClick={() => setEditing('new')} data-testid="admin-add-banner" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add Banner</span><span className="sm:hidden">Add</span></Button>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.banners.length} banners</p>
      <CountPill>{snapshot.banners.filter((row) => row.is_active).length} active on the public site</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.banners.length === 0
      ? <EmptyState icon={<GalleryHorizontalEnd size={22} aria-hidden="true" />} title="No banners yet" message="Create a promotional banner for the homepage hero, Temple Sevas page, Online Pujas page or all pages at once."
        action={<Button onClick={() => setEditing('new')} data-testid="empty-add-banner"><Plus size={16} aria-hidden="true" />Create your first banner</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No banners match these filters" message="Try a different search, placement or status."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setPlacement('all'); setStatus('all'); }}>Clear filters</Button>} />)
      : <div className="space-y-3">
        {rows.map((row) => <article key={row.id} data-testid="banner-row" data-id={row.id} className={`overflow-hidden rounded-2xl border bg-white shadow-[0_5px_16px_rgba(120,75,15,.06)] ${row.is_active ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
          <div className="flex flex-col gap-3.5 p-3.5 sm:flex-row sm:items-start sm:p-4">
            <span className="relative block h-32 w-full shrink-0 overflow-hidden rounded-xl border border-[#f0e1c8] bg-[#f3eadb] sm:h-24 sm:w-44">
              {row.image_url
                ? <img src={row.image_url} alt="" className="h-full w-full object-cover" />
                : <span className="grid h-full w-full place-items-center text-[#c9b393]"><ImageOff size={26} aria-hidden="true" /></span>}
              {!row.is_active && <span className="absolute inset-x-0 bottom-0 bg-[#1f1a17]/75 py-1 text-center text-[10px] font-bold uppercase tracking-wider text-white">Hidden</span>}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="mr-1 break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.title_en}</h3>
                <Badge tone={row.is_active ? 'success' : 'neutral'}>{row.is_active ? 'Active' : 'Hidden'}</Badge>
                <Badge tone="info">{placementLabel(row.placement)}</Badge>
              </div>
              {row.title_kn && <p lang="kn" className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">{row.title_kn}</p>}
              {row.subtitle_en && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#6b5a48]">{row.subtitle_en}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8a7a68]">
                {row.link_url ? <span className="max-w-full truncate">Link: <span className="font-semibold text-[#7a6a57]">{row.link_url}</span></span> : <span>No link button</span>}
                {row.cta_label_en && row.link_url && <span>Button: “{row.cta_label_en}”</span>}
                <span>Sort {row.sort_order}</span>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
              <button type="button" role="switch" aria-checked={row.is_active} aria-label={`${row.is_active ? 'Hide' : 'Show'} banner ${row.title_en}`} disabled={togglingId === row.id} onClick={() => { void toggleActive(row); }} data-testid="banner-toggle-active"
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_active ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fcea4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                <span aria-hidden="true" className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${row.is_active ? 'bg-[#2f9a55]' : 'bg-[#cdbfa9]'}`}><span className={`inline-block h-3 w-3 rounded-full bg-white shadow transition ${row.is_active ? 'translate-x-[13px]' : 'translate-x-[2px]'}`} /></span>
                {togglingId === row.id ? 'Saving…' : row.is_active ? 'Live' : 'Hidden'}
              </button>
              <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="banner-edit" aria-label={`Edit banner ${row.title_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="banner-delete" aria-label={`Delete banner ${row.title_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
            </div>
          </div>
        </article>)}
      </div>}

    {editing !== null && <BannerEditor key={editing === 'new' ? 'new' : editing.id} banner={editing === 'new' ? null : editing} ctx={ctx} nextSort={nextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this banner?" confirmLabel="Delete Banner" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.title_en}” will be removed from ${placementLabel(deleting.placement).toLowerCase()} immediately. This cannot be undone.` : ''} />
  </div>;
}
