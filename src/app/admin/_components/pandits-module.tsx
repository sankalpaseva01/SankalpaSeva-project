'use client';

import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2, Users } from 'lucide-react';
import { panditsFromSettings, type Pandit } from '../../pandit-booking/pandit-data';
import { savePanditCatalogue } from '../../../lib/supabase/services';
import type { AdminContext } from './admin-types';
import { Button, ConfirmDialog, EmptyState, Field, Modal, TextInput, Toggle } from './ui';

export default function PanditsModule({ ctx }: { ctx: AdminContext }) {
  const records = panditsFromSettings(ctx.snapshot.settings);
  const [editing, setEditing] = useState<Pandit | null>(null);
  const [deleting, setDeleting] = useState<Pandit | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const persist = async (next: Pandit[]) => {
    setBusy(true);
    try {
      await savePanditCatalogue(next);
      await ctx.afterChange();
      ctx.toast.success('Pandit catalogue updated.');
      setEditing(null);
      setDeleting(null);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not save the catalogue.';
      setError(message);
      ctx.toast.error(message);
    } finally { setBusy(false); }
  };
  const create = () => {
    setError('');
    setEditing({ id: globalThis.crypto?.randomUUID?.() || `pandit-${Date.now()}-${Math.random().toString(36).slice(2)}`, name: { en: '', kn: '' }, village: { en: '', kn: '' }, taluk: { en: '', kn: '' }, experience: 0, active: true, sortOrder: records.length });
  };
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || !editing.name.en.trim() || !editing.village.en.trim() || !editing.taluk.en.trim() || !Number.isInteger(editing.experience) || editing.experience < 0) {
      setError('Enter a name, village, taluk and valid experience in years.'); return;
    }
    void persist([...records.filter((item) => item.id !== editing.id), editing]);
  };
  const visible = records.filter((item) => [item.name.en, item.name.kn, item.village.en, item.taluk.en].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <TextInput aria-label="Search pandits" placeholder="Search pandits…" value={query} onChange={(event) => setQuery(event.target.value)} />
      <Button onClick={create}><Plus size={16} />Add Pandit</Button>
    </div>
    {!visible.length && <EmptyState icon={<Users size={22} />} title="No pandits found" message="Add a pandit or change your search." />}
    <div className="grid gap-3 lg:grid-cols-2">{visible.map((item) => <article key={item.id} className="rounded-2xl border border-[#ead8b8] bg-white p-4">
      <h3 className="font-serif text-lg font-bold text-[#3f2f20]">{item.name.en}</h3>
      <p className="text-sm text-[#65584b]">{item.village.en} · {item.taluk.en} · {item.experience}+ years</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => { setError(''); setEditing({ ...item }); }}><Edit3 size={14} />Edit</Button>
        <Button variant="secondary" size="sm" busy={busy} onClick={() => { void persist(records.map((record) => record.id === item.id ? { ...record, active: record.active === false } : record)); }}>{item.active === false ? 'Publish' : 'Unpublish'}</Button>
        <Button variant="danger" size="sm" onClick={() => { setError(''); setDeleting(item); }}><Trash2 size={14} />Delete</Button>
      </div>
    </article>)}</div>
    {editing && <Modal open onClose={() => { if (!busy) setEditing(null); }} title="Edit Pandit" footer={<>
      <Button variant="secondary" onClick={() => setEditing(null)} disabled={busy}>Cancel</Button>
      <Button type="submit" form="pandit-form" busy={busy}>Save</Button>
    </>}>
      <form id="pandit-form" onSubmit={save} className="grid gap-3 sm:grid-cols-2">
        {(['name', 'village', 'taluk'] as const).flatMap((key) => (['en', 'kn'] as const).map((lang) => <Field key={`${key}-${lang}`} label={`${key} (${lang === 'en' ? 'English' : 'Kannada'})`} htmlFor={`pandit-${key}-${lang}`}>
          <TextInput id={`pandit-${key}-${lang}`} value={editing[key][lang]} onChange={(event) => setEditing({ ...editing, [key]: { ...editing[key], [lang]: event.target.value } })} />
        </Field>))}
        <Field label="Years of experience" htmlFor="pandit-experience"><TextInput id="pandit-experience" type="number" min={0} value={editing.experience} onChange={(event) => setEditing({ ...editing, experience: Number(event.target.value) })} /></Field>
        <Field label="Sort order" htmlFor="pandit-sort"><TextInput id="pandit-sort" type="number" min={0} value={editing.sortOrder || 0} onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })} /></Field>
        <Toggle checked={editing.active !== false} label="Published" onChange={(active) => setEditing({ ...editing, active })} />
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </form>
    </Modal>}
    <ConfirmDialog open={Boolean(deleting)} title="Delete this pandit?" message={error || `${deleting?.name.en || ''} will be removed from the catalogue.`} confirmLabel="Delete" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => { void persist(records.filter((item) => item.id !== deleting?.id)); }} />
  </div>;
}
