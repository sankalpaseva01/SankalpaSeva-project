'use client';

import { ContentFields, onlineContentFields } from './content-fields';

import { useMemo, useState, type FormEvent } from 'react';
import { CalendarClock, Edit3, Flame, Plus, Search, Star, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, updateRecord } from '../../../lib/supabase/services';
import type { OnlinePujaRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, Modal, Select, TextArea, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidSlug, matchesSearch, parseNumberInRange, slugify } from './validation';

type OnlineForm = {
  category: 'online_puja' | 'other_service';
  slug: string; nameEn: string; nameKn: string; price: string; sortOrder: string;
  descriptionEn: string; descriptionKn: string; benefitsEn: string; benefitsKn: string;
  processEn: string; processKn: string; durationEn: string; durationKn: string; digitalEn: string; digitalKn: string;
  weekday: string; hour: string; minute: string;
  isFeatured: boolean; isActive: boolean;
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const emptyForm = (nextSort: number): OnlineForm => ({
  category: 'online_puja', slug: '', nameEn: '', nameKn: '', price: '500', sortOrder: String(nextSort),
  descriptionEn: '', descriptionKn: '', benefitsEn: '', benefitsKn: '', processEn: '', processKn: '',
  durationEn: '', durationKn: '', digitalEn: '', digitalKn: '',
  weekday: '0', hour: '9', minute: '0', isFeatured: false, isActive: true,
});

const formFromRow = (row: OnlinePujaRow): OnlineForm => ({
  category: row.category === 'other_service' ? 'other_service' : 'online_puja',
  slug: row.slug, nameEn: row.name_en, nameKn: row.name_kn, price: String(row.price), sortOrder: String(row.sort_order),
  descriptionEn: row.description_en, descriptionKn: row.description_kn, benefitsEn: row.benefits_en, benefitsKn: row.benefits_kn,
  processEn: (row.process_en || []).join('\n'), processKn: (row.process_kn || []).join('\n'),
  durationEn: row.duration_en, durationKn: row.duration_kn, digitalEn: row.digital_en, digitalKn: row.digital_kn,
  weekday: String(row.schedule_weekday), hour: String(row.schedule_hour), minute: String(row.schedule_minute),
  isFeatured: row.is_featured, isActive: row.is_active,
});

const lines = (value: string) => value.split('\n').map((line) => line.trim()).filter(Boolean);

function formatSchedule(row: OnlinePujaRow) {
  const hour24 = Number(row.schedule_hour);
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minute = String(Number(row.schedule_minute)).padStart(2, '0');
  return `${WEEKDAYS[Number(row.schedule_weekday)] || 'Sunday'} · ${hour12}:${minute} ${suffix} IST`;
}

function OnlineEditor({ item, ctx, nextSort, onClose }: { item: OnlinePujaRow | null; ctx: AdminContext; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<OnlineForm>(() => (item ? formFromRow(item) : emptyForm(nextSort)));
  const [slugTouched, setSlugTouched] = useState(Boolean(item));
  const [details, setDetails] = useState<Record<string, string>>(() => item?.content_details || {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const patch = (value: Partial<OnlineForm>) => { setForm((prev) => ({ ...prev, ...value })); setSaveError(null); };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const nameEn = form.nameEn.trim();
    const slug = (form.slug.trim() || slugify(nameEn)).trim();
    if (!nameEn) next.nameEn = 'Name (English) is required.';
    if (!slug) next.slug = 'Slug is required.';
    else if (!isValidSlug(slug)) next.slug = 'Use lowercase letters, numbers and single hyphens only (e.g. satyanarayana).';
    else if (snapshot.onlinePujas.some((row) => row.slug === slug && row.id !== item?.id)) next.slug = 'Another item already uses this slug. Choose a different one.';
    const price = parseNumberInRange(form.price, 0, 1000000);
    if (Number.isNaN(price)) next.price = 'Price must be 0 or more.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    const weekday = parseNumberInRange(form.weekday, 0, 6);
    if (Number.isNaN(weekday) || !Number.isInteger(weekday)) next.weekday = 'Choose a weekday between Sunday and Saturday.';
    const hour = parseNumberInRange(form.hour, 0, 23);
    if (Number.isNaN(hour) || !Number.isInteger(hour)) next.hour = 'Hour must be between 0 and 23.';
    const minute = parseNumberInRange(form.minute, 0, 59);
    if (Number.isNaN(minute) || !Number.isInteger(minute)) next.minute = 'Minute must be between 0 and 59.';
    setErrors(next);
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      content_details: details,
      category: form.category, slug, name_en: nameEn, name_kn: form.nameKn.trim(), price,
      description_en: form.descriptionEn.trim(), description_kn: form.descriptionKn.trim(),
      benefits_en: form.benefitsEn.trim(), benefits_kn: form.benefitsKn.trim(),
      process_en: lines(form.processEn), process_kn: lines(form.processKn),
      duration_en: form.durationEn.trim(), duration_kn: form.durationKn.trim(),
      digital_en: form.digitalEn.trim(), digital_kn: form.digitalKn.trim(),
      schedule_weekday: weekday, schedule_hour: hour, schedule_minute: minute,
      is_featured: form.isFeatured, is_active: form.isActive, sort_order: sort,
    };
    try {
      const saved = item ? await updateRecord('online_pujas', item.id, payload) : await insertRecord('online_pujas', payload);
      await ctx.afterChange();
      toast.success(item ? `“${saved.name_en}” updated.` : `“${saved.name_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save this item.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const isService = form.category === 'other_service';

  return <Modal open onClose={() => { if (!saving) onClose(); }} size="xl"
    title={item ? `Edit ${item.name_en}` : 'Add Online Puja or Service'}
    subtitle="Everything here appears on the public Online Pujas page. Kannada fields fall back to English when left empty."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="online-cancel">Cancel</Button>
      <Button type="submit" form="online-form" busy={saving} data-testid="online-save">{item ? 'Save Changes' : 'Create Item'}</Button>
    </>}>
    <form id="online-form" onSubmit={handleSave} noValidate className="space-y-4">
      <ContentFields fields={onlineContentFields} value={details} onChange={setDetails} />
      {saveError && <div role="alert" data-testid="online-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}

      <FormSection title="Type, name & pricing">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Type" htmlFor="online-category" hint={isService ? 'Other services skip the weekly schedule banner and details toggle.' : 'Online pujas show the next live slot banner.'}>
            <Select id="online-category" data-testid="online-category" value={form.category} onChange={(event) => patch({ category: event.target.value as OnlineForm['category'] })}>
              <option value="online_puja">Online Puja / Homa</option>
              <option value="other_service">Other Service</option>
            </Select>
          </Field>
          <Field label="Slug" htmlFor="online-slug" required error={errors.slug} hint="Stable identifier, e.g. satyanarayana">
            <TextInput id="online-slug" data-testid="online-slug" value={form.slug} onChange={(event) => { setSlugTouched(true); patch({ slug: event.target.value.toLowerCase() }); clearError('slug'); }} invalid={Boolean(errors.slug)} placeholder="satyanarayana" />
          </Field>
          <Field label="Name (English)" htmlFor="online-name-en" required error={errors.nameEn}>
            <TextInput id="online-name-en" data-testid="online-name-en" value={form.nameEn} onChange={(event) => { const value = event.target.value; setForm((prev) => ({ ...prev, nameEn: value, slug: !slugTouched ? slugify(value) : prev.slug })); clearError('nameEn'); clearError('slug'); setSaveError(null); }} invalid={Boolean(errors.nameEn)} placeholder="e.g. Satyanarayana Puja" />
          </Field>
          <Field label="Name (Kannada)" htmlFor="online-name-kn">
            <TextInput id="online-name-kn" data-testid="online-name-kn" lang="kn" value={form.nameKn} onChange={(event) => patch({ nameKn: event.target.value })} placeholder="ಉದಾ. ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ" />
          </Field>
          <Field label="Price (₹)" htmlFor="online-price" required error={errors.price}>
            <TextInput id="online-price" data-testid="online-price" type="number" inputMode="decimal" min={0} step={1} value={form.price} onChange={(event) => { patch({ price: event.target.value }); clearError('price'); }} invalid={Boolean(errors.price)} />
          </Field>
          <Field label="Sort order" htmlFor="online-sort" error={errors.sortOrder} hint="Lower numbers appear first.">
            <TextInput id="online-sort" data-testid="online-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Description & benefits">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Short description (English)" htmlFor="online-desc-en">
            <TextArea id="online-desc-en" data-testid="online-desc-en" rows={3} value={form.descriptionEn} onChange={(event) => patch({ descriptionEn: event.target.value })} placeholder="Shown under the title on the public card." />
          </Field>
          <Field label="Short description (Kannada)" htmlFor="online-desc-kn">
            <TextArea id="online-desc-kn" data-testid="online-desc-kn" lang="kn" rows={3} value={form.descriptionKn} onChange={(event) => patch({ descriptionKn: event.target.value })} placeholder="ಕಾರ್ಡ್‌ನಲ್ಲಿ ಕಾಣುವ ಸಂಕ್ಷಿಪ್ತ ವಿವರಣೆ." />
          </Field>
          <Field label="Benefits (English)" htmlFor="online-benefits-en" hint="Shown inside the expandable View Details panel.">
            <TextArea id="online-benefits-en" rows={2} value={form.benefitsEn} onChange={(event) => patch({ benefitsEn: event.target.value })} placeholder="Traditional benefits of this puja." />
          </Field>
          <Field label="Benefits (Kannada)" htmlFor="online-benefits-kn">
            <TextArea id="online-benefits-kn" lang="kn" rows={2} value={form.benefitsKn} onChange={(event) => patch({ benefitsKn: event.target.value })} placeholder="ಸಾಂಪ್ರದಾಯಿಕ ಪ್ರಯೋಜನಗಳು." />
          </Field>
        </div>
      </FormSection>

      <FormSection title="How it works & what is shared">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Process steps (English)" htmlFor="online-process-en" hint="One step per line. Each line becomes a numbered step.">
            <TextArea id="online-process-en" data-testid="online-process-en" rows={4} value={form.processEn} onChange={(event) => patch({ processEn: event.target.value })} placeholder={'The priest performs Sankalpa in your name and gotra.\nJoin the closing Aarti live by video call.'} />
          </Field>
          <Field label="Process steps (Kannada)" htmlFor="online-process-kn" hint="One step per line. Falls back to English steps if empty.">
            <TextArea id="online-process-kn" data-testid="online-process-kn" lang="kn" rows={4} value={form.processKn} onChange={(event) => patch({ processKn: event.target.value })} />
          </Field>
          <Field label="Duration (English)" htmlFor="online-duration-en">
            <TextInput id="online-duration-en" value={form.durationEn} onChange={(event) => patch({ durationEn: event.target.value })} placeholder="e.g. 60–90 mins" />
          </Field>
          <Field label="Duration (Kannada)" htmlFor="online-duration-kn">
            <TextInput id="online-duration-kn" lang="kn" value={form.durationKn} onChange={(event) => patch({ durationKn: event.target.value })} placeholder="ಉದಾ. 60–90 ನಿಮಿಷಗಳು" />
          </Field>
          <Field label="Shared digitally (English)" htmlFor="online-digital-en">
            <TextArea id="online-digital-en" rows={2} value={form.digitalEn} onChange={(event) => patch({ digitalEn: event.target.value })} placeholder="Video call details, confirmation, updates and digital receipt on WhatsApp." />
          </Field>
          <Field label="Shared digitally (Kannada)" htmlFor="online-digital-kn">
            <TextArea id="online-digital-kn" lang="kn" rows={2} value={form.digitalKn} onChange={(event) => patch({ digitalKn: event.target.value })} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Weekly schedule (IST)" description={isService ? 'Only used for online pujas. Other services do not show a live slot, but the values are still stored.' : 'The next upcoming weekday and time is shown on the public card.'}>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Weekday" htmlFor="online-weekday" error={errors.weekday}>
            <Select id="online-weekday" data-testid="online-weekday" value={form.weekday} onChange={(event) => { patch({ weekday: event.target.value }); clearError('weekday'); }} invalid={Boolean(errors.weekday)}>
              {WEEKDAYS.map((day, index) => <option key={day} value={index}>{day}</option>)}
            </Select>
          </Field>
          <Field label="Hour (0–23)" htmlFor="online-hour" error={errors.hour}>
            <TextInput id="online-hour" data-testid="online-hour" type="number" inputMode="numeric" min={0} max={23} step={1} value={form.hour} onChange={(event) => { patch({ hour: event.target.value }); clearError('hour'); }} invalid={Boolean(errors.hour)} />
          </Field>
          <Field label="Minute (0–59)" htmlFor="online-minute" error={errors.minute}>
            <TextInput id="online-minute" data-testid="online-minute" type="number" inputMode="numeric" min={0} max={59} step={1} value={form.minute} onChange={(event) => { patch({ minute: event.target.value }); clearError('minute'); }} invalid={Boolean(errors.minute)} />
          </Field>
        </div>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <Toggle checked={form.isActive} onChange={(value) => patch({ isActive: value })} label="Active (visible on the public site)" hint="Turn off to hide this item without deleting it." testId="online-active-toggle" />
          <Toggle checked={form.isFeatured} onChange={(value) => patch({ isFeatured: value })} label="Featured" hint="Marks popular online pujas for highlighting." testId="online-featured-toggle" />
        </div>
      </FormSection>
    </form>
  </Modal>;
}

export default function OnlineModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'online_puja' | 'other_service'>('all');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [editing, setEditing] = useState<OnlinePujaRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<OnlinePujaRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const rows = useMemo(() => snapshot.onlinePujas.filter((row) => {
    if (category !== 'all' && row.category !== category) return false;
    if (status === 'active' && !row.is_active) return false;
    if (status === 'inactive' && row.is_active) return false;
    return matchesSearch(query, [row.name_en, row.name_kn, row.slug, row.description_en, row.description_kn]);
  }).sort((a, b) => a.sort_order - b.sort_order || a.name_en.localeCompare(b.name_en)), [snapshot.onlinePujas, query, category, status]);

  const nextSort = snapshot.onlinePujas.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;
  const totalPujas = snapshot.onlinePujas.filter((row) => row.category !== 'other_service').length;
  const totalServices = snapshot.onlinePujas.filter((row) => row.category === 'other_service').length;

  const toggleActive = async (row: OnlinePujaRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('online_pujas', row.id, { is_active: !row.is_active });
      await ctx.afterChange();
      toast.success(`“${row.name_en}” is now ${row.is_active ? 'hidden' : 'active'} on the public site.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update this item.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('online_pujas', deleting.id);
      await ctx.afterChange();
      toast.success(`“${deleting.name_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete this item.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-online" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search online pujas and services" placeholder="Search by name, slug or description…" data-testid="online-search"
            className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select aria-label="Filter by type" value={category} onChange={(event) => setCategory(event.target.value as typeof category)} data-testid="online-filter-category" className="min-w-0 flex-1 sm:w-[165px] sm:flex-none">
            <option value="all">All types</option>
            <option value="online_puja">Online Pujas ({totalPujas})</option>
            <option value="other_service">Other Services ({totalServices})</option>
          </Select>
          <Select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-w-0 flex-1 sm:w-[145px] sm:flex-none">
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Hidden only</option>
          </Select>
          <Button onClick={() => setEditing('new')} data-testid="admin-add-online" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add New</span><span className="sm:hidden">Add</span></Button>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.onlinePujas.length} items</p>
      <div className="flex flex-wrap items-center gap-2">
        <CountPill>{snapshot.onlinePujas.filter((row) => row.is_active).length} live</CountPill>
        <CountPill>{totalPujas} online pujas · {totalServices} other services</CountPill>
      </div>
    </div>

    {rows.length === 0 ? (snapshot.onlinePujas.length === 0
      ? <EmptyState icon={<Flame size={22} aria-hidden="true" />} title="No online pujas or services yet" message="Add online pujas like Satyanarayana Puja and other services such as prasada delivery or puja kits."
        action={<Button onClick={() => setEditing('new')} data-testid="empty-add-online"><Plus size={16} aria-hidden="true" />Add your first item</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="Nothing matches these filters" message="Try a different search, type or status."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setCategory('all'); setStatus('all'); }}>Clear filters</Button>} />)
      : <div className="grid gap-3 md:grid-cols-2">
        {rows.map((row) => {
          const isService = row.category === 'other_service';
          return <article key={row.id} data-testid="online-row" data-id={row.id} className={`flex flex-col rounded-2xl border bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)] ${row.is_active ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.name_en}</h3>
                  <Badge tone={row.is_active ? 'success' : 'neutral'}>{row.is_active ? 'Active' : 'Hidden'}</Badge>
                  <Badge tone={isService ? 'warning' : 'info'}>{isService ? 'Other service' : 'Online puja'}</Badge>
                  {row.is_featured && <Badge tone="gold"><Star size={10} aria-hidden="true" />Featured</Badge>}
                </div>
                {row.name_kn && <p lang="kn" className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">{row.name_kn}</p>}
                <p className="mt-1 truncate text-[11px] text-[#9a8a76]">Slug: <span className="font-semibold text-[#7a6a57]">{row.slug}</span> · Sort {row.sort_order}</p>
              </div>
              <span className="shrink-0 rounded-xl bg-[#fff1d6] px-3 py-1.5 text-sm font-extrabold text-[#a4550e] ring-1 ring-inset ring-[#f2cf96]">₹{Number(row.price).toLocaleString('en-IN')}</span>
            </div>
            {row.description_en && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6b5a48]">{row.description_en}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-[#7a6a57]">
              {!isService && <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff7e8] px-2.5 py-1 text-[#8a5a12] ring-1 ring-inset ring-[#f0dca6]"><CalendarClock size={12} aria-hidden="true" />{formatSchedule(row)}</span>}
              {row.duration_en && <span>{row.duration_en}</span>}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f4ead9] pt-3">
              <button type="button" role="switch" aria-checked={row.is_active} aria-label={`${row.is_active ? 'Hide' : 'Show'} ${row.name_en} on the public site`} disabled={togglingId === row.id} onClick={() => { void toggleActive(row); }} data-testid="online-toggle-active"
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_active ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fcea4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                <span aria-hidden="true" className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${row.is_active ? 'bg-[#2f9a55]' : 'bg-[#cdbfa9]'}`}><span className={`inline-block h-3 w-3 rounded-full bg-white shadow transition ${row.is_active ? 'translate-x-[13px]' : 'translate-x-[2px]'}`} /></span>
                {togglingId === row.id ? 'Saving…' : row.is_active ? 'Live' : 'Hidden'}
              </button>
              <span className="flex-1" />
              <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="online-edit" aria-label={`Edit ${row.name_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="online-delete" aria-label={`Delete ${row.name_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
            </div>
          </article>;
        })}
      </div>}

    {editing !== null && <OnlineEditor key={editing === 'new' ? 'new' : editing.id} item={editing === 'new' ? null : editing} ctx={ctx} nextSort={nextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this item?" confirmLabel="Delete Item" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.name_en}” will be removed from the public Online Pujas page immediately. This cannot be undone.` : ''} />
  </div>;
}
