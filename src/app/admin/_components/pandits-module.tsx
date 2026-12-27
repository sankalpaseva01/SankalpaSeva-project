'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Edit3, Plus, Search, Sparkles, Trash2, Users } from 'lucide-react';
import {
  panditsFromSettings, panditServicesFromSettings, type Pandit, type PanditService,
} from '../../pandit-booking/pandit-data';
import { savePanditCatalogue, savePanditServices } from '../../../lib/supabase/services';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, EmptyState, Field, Modal, TextArea, TextInput, Toggle,
} from './ui';

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] | null {
  const target = index + direction;
  if (index < 0 || target < 0 || target >= items.length) return null;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function PanditsModule({ ctx }: { ctx: AdminContext }) {
  const records = panditsFromSettings(ctx.snapshot.settings);
  const services = panditServicesFromSettings(ctx.snapshot.settings);

  const [query, setQuery] = useState('');
  const [serviceQuery, setServiceQuery] = useState('');
  const [editing, setEditing] = useState<Pandit | null>(null);
  const [deleting, setDeleting] = useState<Pandit | null>(null);
  const [editingService, setEditingService] = useState<PanditService | null>(null);
  const [deletingService, setDeletingService] = useState<PanditService | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [serviceError, setServiceError] = useState('');

  const persistPandits = async (next: Pandit[], message: string, close = true) => {
    setBusy(true);
    try {
      await savePanditCatalogue(next);
      await ctx.afterChange();
      ctx.toast.success(message);
      if (close) { setEditing(null); setDeleting(null); }
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : 'Could not save the pandit catalogue.';
      setError(text);
      ctx.toast.error(text);
    } finally { setBusy(false); }
  };

  const persistServices = async (next: PanditService[], message: string, close = true) => {
    setBusy(true);
    try {
      await savePanditServices(next);
      await ctx.afterChange();
      ctx.toast.success(message);
      if (close) { setEditingService(null); setDeletingService(null); }
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : 'Could not save the pandit services.';
      setServiceError(text);
      ctx.toast.error(text);
    } finally { setBusy(false); }
  };

  const sortedPandits = useMemo(
    () => [...records].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [records],
  );
  const sortedServices = useMemo(
    () => [...services].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [services],
  );

  const visiblePandits = sortedPandits.filter((item) => [item.name.en, item.name.kn, item.village.en, item.taluk.en].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const visibleServices = sortedServices.filter((item) => [item.name.en, item.name.kn, item.description.en, item.description.kn].join(' ').toLowerCase().includes(serviceQuery.trim().toLowerCase()));

  const createPandit = () => {
    setError('');
    setEditing({
      id: globalThis.crypto?.randomUUID?.() || `pandit-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: { en: '', kn: '' }, village: { en: '', kn: '' }, taluk: { en: '', kn: '' },
      experience: 0, active: true, sortOrder: sortedPandits.reduce((max, item) => Math.max(max, item.sortOrder || 0), 0) + 1,
    });
  };

  const savePandit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || !editing.name.en.trim() || !editing.village.en.trim() || !editing.taluk.en.trim() || !Number.isInteger(editing.experience) || editing.experience < 0) {
      setError('Enter a name, village, taluk and valid experience in years.'); return;
    }
    setError('');
    const cleaned: Pandit = {
      ...editing,
      name: { en: editing.name.en.trim(), kn: editing.name.kn.trim() },
      village: { en: editing.village.en.trim(), kn: editing.village.kn.trim() },
      taluk: { en: editing.taluk.en.trim(), kn: editing.taluk.kn.trim() },
    };
    void persistPandits([...records.filter((item) => item.id !== cleaned.id), cleaned], `“${cleaned.name.en}” saved.`);
  };

  const movePandit = (id: string, direction: -1 | 1) => {
    const index = sortedPandits.findIndex((item) => item.id === id);
    const next = moveItem(sortedPandits, index, direction);
    if (!next) return;
    void persistPandits(next.map((item, order) => ({ ...item, sortOrder: order + 1 })), 'Pandit order updated.', false);
  };

  const createService = () => {
    setServiceError('');
    setEditingService({
      id: globalThis.crypto?.randomUUID?.() || `service-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: { en: '', kn: '' }, description: { en: '', kn: '' }, price: 0, active: true,
      sortOrder: sortedServices.reduce((max, item) => Math.max(max, item.sortOrder || 0), 0) + 1,
    });
  };

  const saveService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingService) return;
    if (!editingService.name.en.trim()) { setServiceError('Service name (English) is required.'); return; }
    if (!Number.isFinite(editingService.price) || editingService.price < 0 || !Number.isInteger(editingService.price)) {
      setServiceError('Enter a valid whole-number price (0 or more).'); return;
    }
    setServiceError('');
    const cleaned: PanditService = {
      ...editingService,
      name: { en: editingService.name.en.trim(), kn: editingService.name.kn.trim() },
      description: { en: editingService.description.en.trim(), kn: editingService.description.kn.trim() },
      price: editingService.price,
      sortOrder: editingService.sortOrder ?? 0,
    };
    void persistServices([...services.filter((item) => item.id !== cleaned.id), cleaned], `“${cleaned.name.en}” saved.`);
  };

  const moveService = (id: string, direction: -1 | 1) => {
    const index = sortedServices.findIndex((item) => item.id === id);
    const next = moveItem(sortedServices, index, direction);
    if (!next) return;
    void persistServices(next.map((item, order) => ({ ...item, sortOrder: order + 1 })), 'Service order updated.', false);
  };

  return <div data-testid="module-pandits" className="space-y-8">
    <section aria-labelledby="pandit-profiles-heading" className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="pandit-profiles-heading" className="font-serif text-xl font-bold text-[#2b2119]">Pandit profiles</h2>
          <p className="mt-0.5 text-xs text-[#8a7a68]">Shown on the public Pandit Booking page. Kannada fields fall back to English when left empty.</p>
        </div>
        <Button onClick={createPandit} data-testid="admin-add-pandit"><Plus size={16} aria-hidden="true" />Add Pandit</Button>
      </div>
      <div className="relative max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
        <TextInput aria-label="Search pandits" data-testid="pandit-search" placeholder="Search pandits…" value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" />
      </div>
      {!visiblePandits.length && <EmptyState icon={<Users size={22} aria-hidden="true" />} title="No pandits found" message={records.length ? 'Try a different search.' : 'Add a pandit to get started.'} />}
      <div className="grid gap-3 lg:grid-cols-2">{visiblePandits.map((item) => {
        const index = sortedPandits.findIndex((entry) => entry.id === item.id);
        return <article key={item.id} data-testid="pandit-row" data-id={item.id} className={`rounded-2xl border bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.05)] ${item.active === false ? 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]' : 'border-[#ead8b8]'}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="break-words font-serif text-lg font-bold text-[#3f2f20]">{item.name.en}</h3>
              {item.name.kn && <p lang="kn" className="text-xs font-semibold text-[#8a5a1f]">{item.name.kn}</p>}
              <p className="mt-1 text-sm text-[#65584b]">{item.village.en} · {item.taluk.en} · {item.experience}+ years</p>
            </div>
            <Badge tone={item.active === false ? 'neutral' : 'success'}>{item.active === false ? 'Hidden' : 'Published'}</Badge>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => { setError(''); setEditing({ ...item, name: { ...item.name }, village: { ...item.village }, taluk: { ...item.taluk } }); }} data-testid="pandit-edit"><Edit3 size={14} aria-hidden="true" />Edit</Button>
            <Button variant="secondary" size="sm" busy={busy} onClick={() => { void persistPandits(records.map((record) => record.id === item.id ? { ...record, active: record.active === false } : record), `“${item.name.en}” ${item.active === false ? 'published' : 'hidden'}.`, false); }} data-testid="pandit-toggle-active">{item.active === false ? 'Publish' : 'Unpublish'}</Button>
            <Button variant="danger" size="sm" onClick={() => { setError(''); setDeleting(item); }} data-testid="pandit-delete"><Trash2 size={14} aria-hidden="true" />Delete</Button>
            <span className="flex-1" />
            <Button variant="secondary" size="icon" disabled={busy || index <= 0} onClick={() => movePandit(item.id, -1)} aria-label={`Move ${item.name.en} up`} data-testid="pandit-move-up"><ArrowUp size={14} aria-hidden="true" /></Button>
            <Button variant="secondary" size="icon" disabled={busy || index >= sortedPandits.length - 1} onClick={() => movePandit(item.id, 1)} aria-label={`Move ${item.name.en} down`} data-testid="pandit-move-down"><ArrowDown size={14} aria-hidden="true" /></Button>
          </div>
        </article>;
      })}</div>
    </section>

    <section aria-labelledby="pandit-services-heading" className="space-y-4 border-t border-[#f0e1c8] pt-7">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="pandit-services-heading" className="font-serif text-xl font-bold text-[#2b2119]">Puja services &amp; rates</h2>
          <p className="mt-0.5 text-xs text-[#8a7a68]">Shown on the public Pandit Booking page. Hidden services stay saved but are not offered to devotees.</p>
        </div>
        <Button onClick={createService} data-testid="admin-add-service"><Plus size={16} aria-hidden="true" />Add Service</Button>
      </div>
      <div className="relative max-w-md">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
        <TextInput aria-label="Search services" data-testid="service-search" placeholder="Search services…" value={serviceQuery} onChange={(event) => setServiceQuery(event.target.value)} className="pl-9" />
      </div>
      {!visibleServices.length && <EmptyState icon={<Sparkles size={22} aria-hidden="true" />} title="No services found" message={services.length ? 'Try a different search.' : 'Add a puja service with its rate.'} />}
      <div className="grid gap-3 lg:grid-cols-2">{visibleServices.map((item) => {
        const index = sortedServices.findIndex((entry) => entry.id === item.id);
        return <article key={item.id} data-testid="service-row" data-id={item.id} className={`flex flex-col rounded-2xl border bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.05)] ${item.active === false ? 'border-dashed border-[#d9c7ab] bg-[#fdfaf4]' : 'border-[#ead8b8]'}`}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="break-words font-serif text-lg font-bold text-[#3f2f20]">{item.name.en}</h3>
                <Badge tone={item.active === false ? 'neutral' : 'success'}>{item.active === false ? 'Hidden' : 'Published'}</Badge>
              </div>
              {item.name.kn && <p lang="kn" className="text-xs font-semibold text-[#8a5a1f]">{item.name.kn}</p>}
            </div>
            <span className="shrink-0 rounded-xl bg-[#fff1d6] px-3 py-1.5 text-sm font-extrabold text-[#a4550e] ring-1 ring-inset ring-[#f2cf96]">₹{item.price.toLocaleString('en-IN')}</span>
          </div>
          {item.description.en && <p className="mt-2 text-xs leading-relaxed text-[#6b5a48]">{item.description.en}</p>}
          <div className="mt-3 flex flex-wrap gap-2 border-t border-[#f4ead9] pt-3">
            <Button variant="secondary" size="sm" onClick={() => { setServiceError(''); setEditingService({ ...item, name: { ...item.name }, description: { ...item.description } }); }} data-testid="service-edit"><Edit3 size={14} aria-hidden="true" />Edit</Button>
            <Button variant="secondary" size="sm" busy={busy} onClick={() => { void persistServices(services.map((record) => record.id === item.id ? { ...record, active: record.active === false } : record), `“${item.name.en}” ${item.active === false ? 'published' : 'hidden'}.`, false); }} data-testid="service-toggle-active">{item.active === false ? 'Publish' : 'Unpublish'}</Button>
            <Button variant="danger" size="sm" onClick={() => { setServiceError(''); setDeletingService(item); }} data-testid="service-delete"><Trash2 size={14} aria-hidden="true" />Delete</Button>
            <span className="flex-1" />
            <Button variant="secondary" size="icon" disabled={busy || index <= 0} onClick={() => moveService(item.id, -1)} aria-label={`Move ${item.name.en} up`} data-testid="service-move-up"><ArrowUp size={14} aria-hidden="true" /></Button>
            <Button variant="secondary" size="icon" disabled={busy || index >= sortedServices.length - 1} onClick={() => moveService(item.id, 1)} aria-label={`Move ${item.name.en} down`} data-testid="service-move-down"><ArrowDown size={14} aria-hidden="true" /></Button>
          </div>
        </article>;
      })}</div>
    </section>

    {editing && <Modal open onClose={() => { if (!busy) setEditing(null); }} title={records.some((item) => item.id === editing.id) ? 'Edit Pandit' : 'Add Pandit'} footer={<>
      <Button variant="secondary" onClick={() => setEditing(null)} disabled={busy}>Cancel</Button>
      <Button type="submit" form="pandit-form" busy={busy} data-testid="pandit-save">Save</Button>
    </>}>
      <form id="pandit-form" onSubmit={savePandit} className="grid gap-3 sm:grid-cols-2">
        {(['name', 'village', 'taluk'] as const).flatMap((key) => (['en', 'kn'] as const).map((lang) => <Field key={`${key}-${lang}`} label={`${key[0].toUpperCase()}${key.slice(1)} (${lang === 'en' ? 'English' : 'Kannada'})`} htmlFor={`pandit-${key}-${lang}`}>
          <TextInput id={`pandit-${key}-${lang}`} data-testid={`pandit-${key}-${lang}`} lang={lang === 'kn' ? 'kn' : undefined} value={editing[key][lang]} onChange={(event) => setEditing({ ...editing, [key]: { ...editing[key], [lang]: event.target.value } })} />
        </Field>))}
        <Field label="Years of experience" htmlFor="pandit-experience"><TextInput id="pandit-experience" data-testid="pandit-experience" type="number" min={0} value={editing.experience} onChange={(event) => setEditing({ ...editing, experience: Number(event.target.value) })} /></Field>
        <Field label="Sort order" htmlFor="pandit-sort"><TextInput id="pandit-sort" type="number" min={0} value={editing.sortOrder || 0} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} /></Field>
        <div className="sm:col-span-2"><Toggle checked={editing.active !== false} label="Published on the public site" onChange={(active) => setEditing({ ...editing, active })} testId="pandit-active-toggle" /></div>
        {error && <p role="alert" data-testid="pandit-form-error" className="text-sm font-semibold text-red-700 sm:col-span-2">{error}</p>}
      </form>
    </Modal>}

    {editingService && <Modal open onClose={() => { if (!busy) setEditingService(null); }} title={services.some((item) => item.id === editingService.id) ? 'Edit Puja Service' : 'Add Puja Service'} subtitle="Name, description and rate appear on the public Pandit Booking page." footer={<>
      <Button variant="secondary" onClick={() => setEditingService(null)} disabled={busy}>Cancel</Button>
      <Button type="submit" form="service-form" busy={busy} data-testid="service-save">Save</Button>
    </>}>
      <form id="service-form" onSubmit={saveService} noValidate className="grid gap-3 sm:grid-cols-2">
        <Field label="Service name (English)" htmlFor="service-name-en" required>
          <TextInput id="service-name-en" data-testid="service-name-en" value={editingService.name.en} onChange={(event) => { setEditingService({ ...editingService, name: { ...editingService.name, en: event.target.value } }); setServiceError(''); }} placeholder="e.g. Naga Tambila" />
        </Field>
        <Field label="Service name (Kannada)" htmlFor="service-name-kn">
          <TextInput id="service-name-kn" data-testid="service-name-kn" lang="kn" value={editingService.name.kn} onChange={(event) => setEditingService({ ...editingService, name: { ...editingService.name, kn: event.target.value } })} placeholder="ಉದಾ. ನಾಗ ತಂಬಿಲ" />
        </Field>
        <Field label="Price (₹)" htmlFor="service-price" required error={serviceError.includes('price') ? serviceError : undefined}>
          <TextInput id="service-price" data-testid="service-price" type="number" inputMode="numeric" min={0} step={1} value={editingService.price} onChange={(event) => { setEditingService({ ...editingService, price: event.target.value === '' ? 0 : Number(event.target.value) }); setServiceError(''); }} />
        </Field>
        <Field label="Sort order" htmlFor="service-sort" hint="Lower numbers appear first.">
          <TextInput id="service-sort" data-testid="service-sort" type="number" inputMode="numeric" min={0} step={1} value={editingService.sortOrder || 0} onChange={(event) => setEditingService({ ...editingService, sortOrder: Number(event.target.value) || 0 })} />
        </Field>
        <Field label="Description (English)" htmlFor="service-desc-en" className="sm:col-span-2">
          <TextArea id="service-desc-en" data-testid="service-desc-en" rows={3} value={editingService.description.en} onChange={(event) => setEditingService({ ...editingService, description: { ...editingService.description, en: event.target.value } })} />
        </Field>
        <Field label="Description (Kannada)" htmlFor="service-desc-kn" className="sm:col-span-2">
          <TextArea id="service-desc-kn" data-testid="service-desc-kn" lang="kn" rows={3} value={editingService.description.kn} onChange={(event) => setEditingService({ ...editingService, description: { ...editingService.description, kn: event.target.value } })} />
        </Field>
        <div className="sm:col-span-2"><Toggle checked={editingService.active !== false} label="Published on the public site" onChange={(active) => setEditingService({ ...editingService, active })} testId="service-active-toggle" /></div>
        {serviceError && !serviceError.includes('price') && <p role="alert" data-testid="service-form-error" className="text-sm font-semibold text-red-700 sm:col-span-2">{serviceError}</p>}
      </form>
    </Modal>}

    <ConfirmDialog open={Boolean(deleting)} title="Delete this pandit?" message={`${deleting?.name.en || ''} will be removed from the catalogue.`} confirmLabel="Delete" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => { void persistPandits(records.filter((item) => item.id !== deleting?.id), 'Pandit deleted.'); }} />
    <ConfirmDialog open={Boolean(deletingService)} title="Delete this service?" message={`${deletingService?.name.en || ''} will be removed from the Pandit Booking page.`} confirmLabel="Delete" busy={busy} onCancel={() => setDeletingService(null)} onConfirm={() => { void persistServices(services.filter((item) => item.id !== deletingService?.id), 'Service deleted.'); }} />
  </div>;
}
