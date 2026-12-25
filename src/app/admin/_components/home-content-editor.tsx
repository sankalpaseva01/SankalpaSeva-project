'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { defaultHomeContent, homeContentFromSettings } from '../../../lib/home-content';
import { saveHomeContent } from '../../../lib/supabase/services';
import type { AdminContext } from './admin-types';
import { Button, Field, FormSection, TextInput } from './ui';

function Rows<T extends Record<string, string>>({ rows, fields, blank, onChange }: {
  rows: T[]; fields: Array<[keyof T, string]>; blank: T; onChange: (rows: T[]) => void;
}) {
  return <div className="space-y-3">{rows.map((row, index) => <div key={index} className="rounded-xl border border-[#ead8b8] bg-white p-3">
    <div className="grid gap-2 sm:grid-cols-2">{fields.map(([key, label]) => <Field key={String(key)} label={label}>
      <TextInput value={row[key]} onChange={(event) => onChange(rows.map((item, i) => i === index ? { ...item, [key]: event.target.value } : item))} />
    </Field>)}</div>
    <div className="mt-2 flex gap-2">
      <Button variant="secondary" size="sm" disabled={index === 0} onClick={() => { const next = [...rows]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; onChange(next); }}>Move up</Button>
      <Button variant="danger" size="sm" onClick={() => onChange(rows.filter((_, i) => i !== index))}><Trash2 size={14} />Remove</Button>
    </div>
  </div>)}<Button variant="secondary" onClick={() => onChange([...rows, { ...blank }])}><Plus size={15} />Add row</Button></div>;
}

export default function HomeContentEditor({ ctx }: { ctx: AdminContext }) {
  const [content, setContent] = useState(() => homeContentFromSettings(ctx.snapshot.settings));
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const save = async () => {
    setBusy(true);
    try { await saveHomeContent(content); await ctx.afterChange(); ctx.toast.success('Homepage content saved.'); }
    catch (cause) { ctx.toast.error(cause instanceof Error ? cause.message : 'Could not save homepage content.'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-4">
    <FormSection title="Booking steps"><Rows rows={content.steps} fields={[[ 'titleEn', 'Title (English)' ], [ 'titleKn', 'Title (Kannada)' ], [ 'detailEn', 'Detail (English)' ], [ 'detailKn', 'Detail (Kannada)' ]]} blank={{ titleEn: '', titleKn: '', detailEn: '', detailKn: '' }} onChange={(steps) => setContent({ ...content, steps })} /></FormSection>
    <FormSection title="Auspicious days"><Rows rows={content.festivals} fields={[[ 'day', 'Day' ], [ 'monthEn', 'Month (English)' ], [ 'monthKn', 'Month (Kannada)' ], [ 'nameEn', 'Name (English)' ], [ 'nameKn', 'Name (Kannada)' ], [ 'noteEn', 'Note (English)' ], [ 'noteKn', 'Note (Kannada)' ]]} blank={Object.fromEntries(Object.keys(defaultHomeContent.festivals[0]).map((key) => [key, ''])) as typeof defaultHomeContent.festivals[number]} onChange={(festivals) => setContent({ ...content, festivals })} /></FormSection>
    <Button busy={busy} onClick={() => setConfirm(true)}>Save homepage content</Button>
    {confirm && <div role="alert" className="rounded-xl border border-[#ead8b8] bg-white p-4"><p className="mb-3 text-sm">Save these changes to the public homepage?</p><div className="flex gap-2"><Button onClick={() => { setConfirm(false); void save(); }}>Confirm</Button><Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button></div></div>}
  </div>;
}
