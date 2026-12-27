'use client';

import { ContentFields, poojaContentFields } from './content-fields';

import { useMemo, useState, type FormEvent } from 'react';
import BulkPoojaImport from './bulk-pooja-import';
import { Check, Edit3, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, setPoojaTemples, updateRecord } from '../../../lib/supabase/services';
import type { PoojaRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, Modal, Select, TextArea, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidSlug, matchesSearch, parseNumberInRange, slugify } from './validation';

type PoojaForm = {
  nameEn: string; nameKn: string; slug: string; price: string;
  descriptionEn: string; descriptionKn: string; sortOrder: string; isActive: boolean;
};

const emptyPoojaForm = (nextSort: number): PoojaForm => ({ nameEn: '', nameKn: '', slug: '', price: '10', descriptionEn: '', descriptionKn: '', sortOrder: String(nextSort), isActive: true });

const poojaFormFromRow = (row: PoojaRow): PoojaForm => ({
  nameEn: row.name_en, nameKn: row.name_kn, slug: row.slug, price: String(row.price),
  descriptionEn: row.description_en, descriptionKn: row.description_kn, sortOrder: String(row.sort_order), isActive: row.is_active,
});

function PoojaEditor({ pooja, ctx, nextSort, onClose }: { pooja: PoojaRow | null; ctx: AdminContext; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<PoojaForm>(() => (pooja ? poojaFormFromRow(pooja) : emptyPoojaForm(nextSort)));
  const [slugTouched, setSlugTouched] = useState(Boolean(pooja));
  const [selectedTemples, setSelectedTemples] = useState<string[]>(() => (pooja ? snapshot.templePoojas.filter((link) => link.pooja_id === pooja.id).map((link) => link.temple_id) : []));
  const [templeQuery, setTempleQuery] = useState('');
  const [details, setDetails] = useState<Record<string, string>>(() => pooja?.content_details || {});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const temples = useMemo(() => [...snapshot.temples].sort((a, b) => a.sort_order - b.sort_order || a.name_en.localeCompare(b.name_en)), [snapshot.temples]);
  const visibleTemples = temples.filter((temple) => matchesSearch(templeQuery, [temple.name_en, temple.name_kn, temple.location_en, temple.slug]));

  const patch = (value: Partial<PoojaForm>) => { setForm((prev) => ({ ...prev, ...value })); setSaveError(null); };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });
  const toggleTemple = (id: string) => setSelectedTemples((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const nameEn = form.nameEn.trim();
    const slug = (form.slug.trim() || slugify(nameEn)).trim();
    if (!nameEn) next.nameEn = 'Pooja name (English) is required.';
    if (!slug) next.slug = 'Slug is required.';
    else if (!isValidSlug(slug)) next.slug = 'Use lowercase letters, numbers and single hyphens only (e.g. rudrabhisheka).';
    else if (snapshot.poojas.some((row) => row.slug === slug && row.id !== pooja?.id)) next.slug = 'Another pooja already uses this slug.';
    const price = parseNumberInRange(form.price, 0, 1000000);
    if (Number.isNaN(price)) next.price = 'Price must be 0 or more.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    setErrors(next);
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      content_details: details,
      slug, name_en: nameEn, name_kn: form.nameKn.trim(), description_en: form.descriptionEn.trim(), description_kn: form.descriptionKn.trim(),
      price, is_active: form.isActive, sort_order: sort,
    };
    try {
      const saved = pooja ? await updateRecord('poojas', pooja.id, payload) : await insertRecord('poojas', payload);
      await setPoojaTemples(saved.id, selectedTemples);
      await ctx.afterChange();
      toast.success(pooja ? `Pooja “${saved.name_en}” updated.` : `Pooja “${saved.name_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the pooja.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return <Modal open onClose={() => { if (!saving) onClose(); }} size="lg"
    title={pooja ? `Edit ${pooja.name_en}` : 'Add New Pooja'}
    subtitle="Poojas are shared across temples — tick every temple that offers this pooja."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="pooja-cancel">Cancel</Button>
      <Button type="submit" form="pooja-form" busy={saving} data-testid="pooja-save">{pooja ? 'Save Changes' : 'Create Pooja'}</Button>
    </>}>
    <form id="pooja-form" onSubmit={handleSave} noValidate className="space-y-4">
      <ContentFields fields={poojaContentFields} value={details} onChange={setDetails} />
      {saveError && <div role="alert" data-testid="pooja-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}
      <FormSection title="Pooja details">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Pooja name (English)" htmlFor="pooja-name-en" required error={errors.nameEn}>
            <TextInput id="pooja-name-en" data-testid="pooja-name-en" value={form.nameEn} onChange={(event) => { const value = event.target.value; setForm((prev) => ({ ...prev, nameEn: value, slug: !slugTouched ? slugify(value) : prev.slug })); clearError('nameEn'); clearError('slug'); setSaveError(null); }} invalid={Boolean(errors.nameEn)} placeholder="e.g. Rudrabhisheka" />
          </Field>
          <Field label="Pooja name (Kannada)" htmlFor="pooja-name-kn">
            <TextInput id="pooja-name-kn" data-testid="pooja-name-kn" lang="kn" value={form.nameKn} onChange={(event) => patch({ nameKn: event.target.value })} placeholder="ಉದಾ. ರುದ್ರಾಭಿಷೇಕ" />
          </Field>
          <Field label="Slug" htmlFor="pooja-slug" required error={errors.slug} hint="Stable identifier used by carts saved on visitors' devices.">
            <TextInput id="pooja-slug" data-testid="pooja-slug" value={form.slug} onChange={(event) => { setSlugTouched(true); patch({ slug: event.target.value.toLowerCase() }); clearError('slug'); }} invalid={Boolean(errors.slug)} placeholder="rudrabhisheka" />
          </Field>
          <div className="grid grid-cols-2 gap-3.5">
            <Field label="Price (₹)" htmlFor="pooja-price" required error={errors.price}>
              <TextInput id="pooja-price" data-testid="pooja-price" type="number" inputMode="decimal" min={0} step={1} value={form.price} onChange={(event) => { patch({ price: event.target.value }); clearError('price'); }} invalid={Boolean(errors.price)} />
            </Field>
            <Field label="Sort order" htmlFor="pooja-sort" error={errors.sortOrder}>
              <TextInput id="pooja-sort" data-testid="pooja-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
            </Field>
          </div>
          <Field label="Description (English)" htmlFor="pooja-description-en" className="sm:col-span-2">
            <TextArea id="pooja-description-en" rows={2} value={form.descriptionEn} onChange={(event) => patch({ descriptionEn: event.target.value })} placeholder="Optional internal or future description." />
          </Field>
          <Field label="Description (Kannada)" htmlFor="pooja-description-kn" className="sm:col-span-2">
            <TextArea id="pooja-description-kn" lang="kn" rows={2} value={form.descriptionKn} onChange={(event) => patch({ descriptionKn: event.target.value })} placeholder="ಐಚ್ಛಿಕ ವಿವರಣೆ." />
          </Field>
        </div>
        <div className="mt-3.5">
          <Toggle checked={form.isActive} onChange={(value) => patch({ isActive: value })} label="Active (bookable at linked temples)" hint="Inactive poojas stay linked but are hidden from the public temple page and cart." testId="pooja-active-toggle" />
        </div>
      </FormSection>

      <FormSection title="Temples offering this pooja" description="Tick each temple where devotees can book this pooja. The order follows the temple sorting.">
        {temples.length === 0
          ? <p className="rounded-xl border border-dashed border-[#e3c48f] bg-white px-3.5 py-3 text-xs leading-relaxed text-[#7a6a57]">No temples exist yet. Create a temple first, then link this pooja to it.</p>
          : <>
            {temples.length > 6 && <div className="relative mb-3">
              <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
              <input type="search" value={templeQuery} onChange={(event) => setTempleQuery(event.target.value)} aria-label="Search temples" placeholder="Filter temples…" className="h-10 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-9 pr-3 text-sm outline-none placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
            </div>}
            <div role="group" aria-label="Choose temples" className="flex flex-wrap gap-2" data-testid="pooja-temple-list">
              {visibleTemples.map((temple) => {
                const checked = selectedTemples.includes(temple.id);
                return <button key={temple.id} type="button" role="checkbox" aria-checked={checked} data-testid={`pooja-temple-${temple.slug}`} onClick={() => toggleTemple(temple.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-left text-xs font-semibold transition ${checked ? 'border-[#e2ae55] bg-[#ffefc9] text-[#4a3319] shadow-sm' : 'border-[#ead8b8] bg-white text-[#5c4a36] hover:border-[#e2ae55] hover:bg-[#fff4dd]'}`}>
                  <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${checked ? 'border-[#d98a1a] bg-[#e08312] text-white' : 'border-[#d9c4a2] bg-white'}`}>{checked && <Check size={11} strokeWidth={3} />}</span>
                  <span>{temple.name_en}</span>
                  {temple.location_en && <span className="text-[10px] font-medium text-[#9a7a4e]">{temple.location_en}</span>}
                  {!temple.is_active && <span className="rounded-full bg-[#f6efe3] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#8a7a68]">Hidden</span>}
                </button>;
              })}
            </div>
            {visibleTemples.length === 0 && <p className="text-xs text-[#8a7a68]">No temples match “{templeQuery}”.</p>}
          </>}
        <p className="mt-3 text-[11px] font-semibold text-[#8a7a68]">{selectedTemples.length} temple{selectedTemples.length === 1 ? '' : 's'} selected</p>
      </FormSection>
    </form>
  </Modal>;
}

export default function PoojasModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [editing, setEditing] = useState<PoojaRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<PoojaRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const templeById = useMemo(() => new Map(snapshot.temples.map((temple) => [temple.id, temple])), [snapshot.temples]);
  const templesByPooja = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const link of snapshot.templePoojas) {
      const temple = templeById.get(link.temple_id);
      if (!temple) continue;
      map.set(link.pooja_id, [...(map.get(link.pooja_id) || []), temple.name_en]);
    }
    return map;
  }, [snapshot.templePoojas, templeById]);

  const rows = useMemo(() => snapshot.poojas.filter((row) => {
    if (filter === 'active' && !row.is_active) return false;
    if (filter === 'inactive' && row.is_active) return false;
    return matchesSearch(query, [row.name_en, row.name_kn, row.slug, row.description_en]);
  }).sort((a, b) => a.sort_order - b.sort_order || a.name_en.localeCompare(b.name_en)), [snapshot.poojas, query, filter]);

  const nextSort = snapshot.poojas.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

  const toggleActive = async (row: PoojaRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('poojas', row.id, { is_active: !row.is_active });
      await ctx.afterChange();
      toast.success(`“${row.name_en}” is now ${row.is_active ? 'hidden from temples' : 'active'}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update the pooja.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('poojas', deleting.id);
      await ctx.afterChange();
      toast.success(`Pooja “${deleting.name_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the pooja.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-poojas" className="space-y-4">
    <BulkPoojaImport poojas={snapshot.poojas} afterChange={ctx.afterChange} />
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:flex-row sm:items-center sm:p-4">
      <div className="relative min-w-0 flex-1">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search temple pujas" placeholder="Search poojas by name or slug…" data-testid="poojas-search"
          className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
      </div>
      <div className="flex items-center gap-2.5">
        <Select aria-label="Filter poojas" value={filter} onChange={(event) => setFilter(event.target.value as 'all' | 'active' | 'inactive')} className="min-w-0 flex-1 sm:w-[160px] sm:flex-none">
          <option value="all">All poojas</option>
          <option value="active">Active only</option>
          <option value="inactive">Inactive only</option>
        </Select>
        <Button onClick={() => setEditing('new')} data-testid="admin-add-pooja" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add Pooja</span><span className="sm:hidden">Add</span></Button>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.poojas.length} poojas</p>
      <CountPill>{snapshot.templePoojas.length} temple links</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.poojas.length === 0
      ? <EmptyState icon={<Sparkles size={22} aria-hidden="true" />} title="No poojas yet" message="Create poojas like Kumkum Archane or Rudrabhisheka, set their price and link them to the temples that offer them."
        action={<Button onClick={() => setEditing('new')}><Plus size={16} aria-hidden="true" />Add your first pooja</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No poojas match your search" message="Try a different name, slug or filter."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setFilter('all'); }}>Clear filters</Button>} />)
      : <div className="grid gap-3 md:grid-cols-2">
        {rows.map((row) => {
          const linked = templesByPooja.get(row.id) || [];
          return <article key={row.id} data-testid="pooja-row" data-id={row.id} className={`flex flex-col rounded-2xl border bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)] ${row.is_active ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.name_en}</h3>
                  <Badge tone={row.is_active ? 'success' : 'neutral'}>{row.is_active ? 'Active' : 'Inactive'}</Badge>
                </div>
                {row.name_kn && <p lang="kn" className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">{row.name_kn}</p>}
                <p className="mt-1 truncate text-[11px] text-[#9a8a76]">Slug: <span className="font-semibold text-[#7a6a57]">{row.slug}</span> · Sort {row.sort_order}</p>
              </div>
              <span className="shrink-0 rounded-xl bg-[#fff1d6] px-3 py-1.5 text-sm font-extrabold text-[#a4550e] ring-1 ring-inset ring-[#f2cf96]">₹{Number(row.price).toLocaleString('en-IN')}</span>
            </div>

            <div className="mt-3 min-h-[30px]">
              {linked.length === 0
                ? <Badge tone="warning">Not linked to any temple</Badge>
                : <div className="flex flex-wrap gap-1.5">{linked.map((name) => <span key={name} className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#f4f8ff] px-2.5 py-1 text-[11px] font-semibold text-[#2d4f9a] ring-1 ring-inset ring-[#c6d6f5]"><span className="truncate">{name}</span></span>)}</div>}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f4ead9] pt-3">
              <button type="button" role="switch" aria-checked={row.is_active} aria-label={`${row.is_active ? 'Deactivate' : 'Activate'} ${row.name_en}`} disabled={togglingId === row.id} onClick={() => { void toggleActive(row); }} data-testid="pooja-toggle-active"
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_active ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fcea4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                <span aria-hidden="true" className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${row.is_active ? 'bg-[#2f9a55]' : 'bg-[#cdbfa9]'}`}><span className={`inline-block h-3 w-3 rounded-full bg-white shadow transition ${row.is_active ? 'translate-x-[13px]' : 'translate-x-[2px]'}`} /></span>
                {togglingId === row.id ? 'Saving…' : row.is_active ? 'Active' : 'Inactive'}
              </button>
              <span className="flex-1" />
              <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="pooja-edit" aria-label={`Edit ${row.name_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="pooja-delete" aria-label={`Delete ${row.name_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
            </div>
          </article>;
        })}
      </div>}

    {editing !== null && <PoojaEditor key={editing === 'new' ? 'new' : editing.id} pooja={editing === 'new' ? null : editing} ctx={ctx} nextSort={nextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this pooja?" confirmLabel="Delete Pooja" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.name_en}” will be removed from every temple that offers it (${(templesByPooja.get(deleting.id) || []).length} linked). Carts on visitors' devices are cleaned up automatically. This cannot be undone.` : ''} />
  </div>;
}
