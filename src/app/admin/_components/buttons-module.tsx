'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Edit3, ExternalLink, Navigation, Plus, Search, Trash2 } from 'lucide-react';
import { deleteRecord, insertRecord, updateRecord } from '../../../lib/supabase/services';
import type { NavButtonRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, FormSection, Modal, Select, TextInput, Toggle,
} from './ui';
import { hasErrors, isValidLink, matchesSearch, parseNumberInRange } from './validation';

type ButtonLocation = NavButtonRow['location'];
type ButtonStyle = NavButtonRow['style'];

const LOCATIONS: Array<{ value: ButtonLocation; label: string; hint: string }> = [
  { value: 'home_header', label: 'Homepage header (desktop)', hint: 'Pill navigation bar in the homepage header.' },
  { value: 'home_mobile_menu', label: 'Homepage mobile menu', hint: 'Links inside the hamburger menu on small screens.' },
  { value: 'header', label: 'Inner page header', hint: 'Primary navigation on Temple Sevas, Online Pujas, Pandits and other inner pages.' },
  { value: 'footer', label: 'Footers', hint: 'Shown in the homepage footer and in the inner page footer.' },
  { value: 'home_hero', label: 'Homepage hero (reserved)', hint: 'Not displayed by the current public templates. Kept for future use.' },
];

const STYLES: Array<{ value: ButtonStyle; label: string }> = [
  { value: 'primary', label: 'Primary (saffron highlighted)' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'ghost', label: 'Ghost (default)' },
];

const ICONS: Array<{ value: string; label: string }> = [
  { value: '', label: 'No icon' },
  { value: 'home', label: 'Home' },
  { value: 'landmark', label: 'Temple / landmark' },
  { value: 'flame', label: 'Flame' },
  { value: 'users', label: 'People / pandits' },
  { value: 'info', label: 'Info' },
  { value: 'phone', label: 'Phone' },
];

const HREF_SUGGESTIONS = ['/', '/temple-sevas', '/online-pujas', '/pandit-booking', '/pandits', '/#about', '#home'];

const locationLabel = (value: string) => LOCATIONS.find((item) => item.value === value)?.label || 'Inner page header';

type ButtonForm = {
  labelEn: string; labelKn: string; href: string; location: ButtonLocation; style: ButtonStyle; icon: string;
  isExternal: boolean; isActive: boolean; sortOrder: string;
};

const emptyForm = (location: ButtonLocation, nextSort: number): ButtonForm => ({
  labelEn: '', labelKn: '', href: '', location, style: 'ghost', icon: '',
  isExternal: false, isActive: true, sortOrder: String(nextSort),
});

const formFromRow = (row: NavButtonRow): ButtonForm => ({
  labelEn: row.label_en, labelKn: row.label_kn, href: row.href,
  location: (LOCATIONS.some((item) => item.value === row.location) ? row.location : 'header') as ButtonLocation,
  style: (STYLES.some((item) => item.value === row.style) ? row.style : 'ghost') as ButtonStyle,
  icon: row.icon || '', isExternal: row.is_external, isActive: row.is_active, sortOrder: String(row.sort_order),
});

function ButtonEditor({ button, ctx, defaultLocation, nextSort, onClose }: { button: NavButtonRow | null; ctx: AdminContext; defaultLocation: ButtonLocation; nextSort: number; onClose: () => void }) {
  const { snapshot, toast } = ctx;
  const [form, setForm] = useState<ButtonForm>(() => (button ? formFromRow(button) : emptyForm(defaultLocation, nextSort)));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const patch = (value: Partial<ButtonForm>) => { setForm((prev) => ({ ...prev, ...value })); setSaveError(null); };
  const clearError = (key: string) => setErrors((prev) => { if (!prev[key]) return prev; const next = { ...prev }; delete next[key]; return next; });

  const handleHrefChange = (value: string) => {
    const looksExternal = /^https?:\/\//i.test(value.trim());
    setForm((prev) => ({ ...prev, href: value, isExternal: looksExternal ? true : prev.isExternal }));
    clearError('href');
    setSaveError(null);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const labelEn = form.labelEn.trim();
    const href = form.href.trim();
    if (!labelEn) next.labelEn = 'Button label (English) is required.';
    if (!href) next.href = 'Link target is required.';
    else if (!isValidLink(href)) next.href = 'Use a path like /temple-sevas, an anchor like #about, or a full https:// link.';
    const sort = parseNumberInRange(form.sortOrder, 0, 99999);
    if (Number.isNaN(sort) || !Number.isInteger(sort)) next.sortOrder = 'Sort order must be a whole number (0 or more).';
    setErrors(next);
    if (hasErrors(next)) { setSaveError('Please fix the highlighted fields before saving.'); return; }
    setSaveError(null);
    setSaving(true);
    const payload = {
      label_en: labelEn, label_kn: form.labelKn.trim(), href, location: form.location, style: form.style, icon: form.icon,
      is_external: form.isExternal, is_active: form.isActive, sort_order: sort,
    };
    try {
      const saved = button ? await updateRecord('nav_buttons', button.id, payload) : await insertRecord('nav_buttons', payload);
      await ctx.afterChange();
      toast.success(button ? `Button “${saved.label_en}” updated.` : `Button “${saved.label_en}” created.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the button.';
      setSaveError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const locationHint = LOCATIONS.find((item) => item.value === form.location)?.hint;

  return <Modal open onClose={() => { if (!saving) onClose(); }} size="lg"
    title={button ? `Edit ${button.label_en}` : 'Add Navigation Button'}
    subtitle="Buttons appear in the header, mobile menu and footers based on their location."
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="button-cancel">Cancel</Button>
      <Button type="submit" form="button-form" busy={saving} data-testid="button-save">{button ? 'Save Changes' : 'Create Button'}</Button>
    </>}>
    <form id="button-form" onSubmit={handleSave} noValidate className="space-y-4">
      {saveError && <div role="alert" data-testid="button-form-error" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{saveError}</div>}

      <FormSection title="Label">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Label (English)" htmlFor="button-label-en" required error={errors.labelEn}>
            <TextInput id="button-label-en" data-testid="button-label-en" value={form.labelEn} onChange={(event) => { patch({ labelEn: event.target.value }); clearError('labelEn'); }} invalid={Boolean(errors.labelEn)} placeholder="e.g. Gallery" />
          </Field>
          <Field label="Label (Kannada)" htmlFor="button-label-kn" hint="Falls back to the English label when empty.">
            <TextInput id="button-label-kn" data-testid="button-label-kn" lang="kn" value={form.labelKn} onChange={(event) => patch({ labelKn: event.target.value })} placeholder="ಉದಾ. ಗ್ಯಾಲರಿ" />
          </Field>
          <Field label="Link target" htmlFor="button-href" required error={errors.href} hint="Paths like /temple-sevas, anchors like #about or /#about, or full https:// links." className="sm:col-span-2">
            <TextInput id="button-href" data-testid="button-href" value={form.href} onChange={(event) => handleHrefChange(event.target.value)} invalid={Boolean(errors.href)} list="button-href-suggestions" placeholder="/temple-sevas or https://..." />
            <datalist id="button-href-suggestions">{HREF_SUGGESTIONS.map((item) => <option key={item} value={item} />)}</datalist>
          </Field>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#93806b]">Quick fill:</span>
          {HREF_SUGGESTIONS.map((item) => <button key={item} type="button" onClick={() => handleHrefChange(item)} className="rounded-full border border-[#ead8b8] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#7a5a33] transition hover:border-[#e3b25a] hover:bg-[#fff4dd]">{item}</button>)}
        </div>
      </FormSection>

      <FormSection title="Appearance">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Style" htmlFor="button-style" hint="Only the homepage desktop header visibly highlights primary buttons.">
            <Select id="button-style" data-testid="button-style" value={form.style} onChange={(event) => patch({ style: event.target.value as ButtonStyle })}>
              {STYLES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </Select>
          </Field>
          <Field label="Icon" htmlFor="button-icon" hint="Shown in the header and homepage navigation.">
            <Select id="button-icon" data-testid="button-icon" value={form.icon} onChange={(event) => patch({ icon: event.target.value })}>
              {ICONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              {form.icon && !ICONS.some((item) => item.value === form.icon) && <option value={form.icon}>{form.icon} (legacy)</option>}
            </Select>
          </Field>
        </div>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <Toggle checked={form.isExternal} onChange={(value) => patch({ isExternal: value })} label="Open in a new tab" hint="Automatically enabled for https:// links." testId="button-external-toggle" />
          <Toggle checked={form.isActive} onChange={(value) => patch({ isActive: value })} label="Active (visible on the public site)" hint="Turn off to hide this button without deleting it." testId="button-active-toggle" />
        </div>
      </FormSection>

      <FormSection title="Placement & ordering">
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Location" htmlFor="button-location" hint={locationHint} className="sm:col-span-2">
            <Select id="button-location" data-testid="button-location" value={form.location} onChange={(event) => patch({ location: event.target.value as ButtonLocation })}>
              {LOCATIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </Select>
          </Field>
          <Field label="Sort order" htmlFor="button-sort" error={errors.sortOrder} hint="Lower numbers appear first.">
            <TextInput id="button-sort" data-testid="button-sort" type="number" inputMode="numeric" min={0} step={1} value={form.sortOrder} onChange={(event) => { patch({ sortOrder: event.target.value }); clearError('sortOrder'); }} invalid={Boolean(errors.sortOrder)} />
          </Field>
        </div>
        {!button && <p className="mt-2 text-[11px] leading-relaxed text-[#93806b]">The suggested sort order is the next free position for the location you picked when you opened this dialog. If you change the location, adjust the sort order so the button lands where you want it.</p>}
      </FormSection>
    </form>
  </Modal>;
}

export default function ButtonsModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState<'all' | ButtonLocation>('all');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [editing, setEditing] = useState<NavButtonRow | 'new' | null>(null);
  const [deleting, setDeleting] = useState<NavButtonRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const rows = useMemo(() => snapshot.buttons.filter((row) => {
    if (location !== 'all' && row.location !== location) return false;
    if (status === 'active' && !row.is_active) return false;
    if (status === 'inactive' && row.is_active) return false;
    return matchesSearch(query, [row.label_en, row.label_kn, row.href, row.location, row.icon]);
  }).sort((a, b) => a.location.localeCompare(b.location) || a.sort_order - b.sort_order || a.label_en.localeCompare(b.label_en)), [snapshot.buttons, query, location, status]);

  const defaultLocation: ButtonLocation = location === 'all' ? 'home_header' : location;
  const defaultLocationNextSort = snapshot.buttons
    .filter((row) => row.location === defaultLocation)
    .reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

  const toggleActive = async (row: NavButtonRow) => {
    setTogglingId(row.id);
    try {
      await updateRecord('nav_buttons', row.id, { is_active: !row.is_active });
      await ctx.afterChange();
      toast.success(`“${row.label_en}” is now ${row.is_active ? 'hidden' : 'active'}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not update the button.');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteRecord('nav_buttons', deleting.id);
      await ctx.afterChange();
      toast.success(`Button “${deleting.label_en}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the button.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-buttons" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search navigation buttons" placeholder="Search by label, link target or icon…" data-testid="buttons-search"
            className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select aria-label="Filter by location" value={location} onChange={(event) => setLocation(event.target.value as typeof location)} data-testid="buttons-filter-location" className="min-w-0 flex-1 sm:w-[195px] sm:flex-none">
            <option value="all">All locations</option>
            {LOCATIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </Select>
          <Select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="min-w-0 flex-1 sm:w-[140px] sm:flex-none">
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="inactive">Hidden only</option>
          </Select>
          <Button onClick={() => setEditing('new')} data-testid="admin-add-button" className="shrink-0"><Plus size={16} aria-hidden="true" /><span className="hidden sm:inline">Add Button</span><span className="sm:hidden">Add</span></Button>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.buttons.length} buttons</p>
      <CountPill>{snapshot.buttons.filter((row) => row.is_active).length} active</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.buttons.length === 0
      ? <EmptyState icon={<Navigation size={22} aria-hidden="true" />} title="No navigation buttons yet" message="Public headers and footers fall back to the built-in navigation until you add buttons here."
        action={<Button onClick={() => setEditing('new')} data-testid="empty-add-button"><Plus size={16} aria-hidden="true" />Add your first button</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No buttons match these filters" message="Try a different search, location or status."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setLocation('all'); setStatus('all'); }}>Clear filters</Button>} />)
      : <div className="space-y-3">
        {rows.map((row) => <article key={row.id} data-testid="button-row" data-id={row.id} className={`rounded-2xl border bg-white p-3.5 shadow-[0_5px_16px_rgba(120,75,15,.06)] sm:p-4 ${row.is_active ? 'border-[#f0e1c8]' : 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]'}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff1d6] text-[#c47a1c]"><Navigation size={18} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="mr-1 break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.label_en}</h3>
                <Badge tone={row.is_active ? 'success' : 'neutral'}>{row.is_active ? 'Active' : 'Hidden'}</Badge>
                <Badge tone="info">{locationLabel(row.location)}</Badge>
                {row.style !== 'ghost' && <Badge tone="gold">{row.style}</Badge>}
                {row.is_external && <Badge tone="neutral"><ExternalLink size={10} aria-hidden="true" />New tab</Badge>}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6b5a48]">
                {row.label_kn && <span lang="kn" className="font-semibold text-[#8a5a1f]">{row.label_kn}</span>}
                <span className="truncate font-mono text-[11px] text-[#7a6a57]">{row.href}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-[#9a8a76]">{row.icon ? `Icon: ${row.icon}` : 'No icon'} · Sort {row.sort_order}</p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
              <button type="button" role="switch" aria-checked={row.is_active} aria-label={`${row.is_active ? 'Hide' : 'Show'} button ${row.label_en}`} disabled={togglingId === row.id} onClick={() => { void toggleActive(row); }} data-testid="button-toggle-active"
                className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60 ${row.is_active ? 'border-[#bfe3cb] bg-[#eefaf1] text-[#1f6b3c] hover:border-[#8fcea4]' : 'border-[#e6d6bc] bg-white text-[#7a6a57] hover:border-[#d8bf98]'}`}>
                <span aria-hidden="true" className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${row.is_active ? 'bg-[#2f9a55]' : 'bg-[#cdbfa9]'}`}><span className={`inline-block h-3 w-3 rounded-full bg-white shadow transition ${row.is_active ? 'translate-x-[13px]' : 'translate-x-[2px]'}`} /></span>
                {togglingId === row.id ? 'Saving…' : row.is_active ? 'Live' : 'Hidden'}
              </button>
              <Button variant="secondary" size="sm" onClick={() => setEditing(row)} data-testid="button-edit" aria-label={`Edit ${row.label_en}`}><Edit3 size={14} aria-hidden="true" />Edit</Button>
              <Button variant="danger" size="sm" onClick={() => setDeleting(row)} data-testid="button-delete" aria-label={`Delete ${row.label_en}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
            </div>
          </div>
        </article>)}
      </div>}

    {editing !== null && <ButtonEditor key={editing === 'new' ? 'new' : editing.id} button={editing === 'new' ? null : editing} ctx={ctx} defaultLocation={defaultLocation} nextSort={defaultLocationNextSort} onClose={() => setEditing(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this button?" confirmLabel="Delete Button" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `“${deleting.label_en}” will be removed from ${locationLabel(deleting.location).toLowerCase()} immediately. This cannot be undone.` : ''} />
  </div>;
}
