'use client';

import { useState } from 'react';
import { ListPlus } from 'lucide-react';
import { insertRecord } from '../../../lib/supabase/services';
import type { PoojaRow } from '../../../lib/supabase/database.types';
import { parsePoojaList, type PastedPooja } from './pooja-paste';
import { isValidSlug, parseNumberInRange, slugify } from './validation';
import { Button, Field, TextArea, TextInput } from './ui';

export default function BulkPoojaImport({ poojas, onAdded, afterChange, onBusyChange }: {
  poojas: PoojaRow[]; onAdded?: (ids: string[]) => void; afterChange: () => Promise<void>; onBusyChange?: (busy: boolean) => void;
}) {
  const [text, setText] = useState('');
  const [defaultPrice, setDefaultPrice] = useState('10');
  const [rows, setRows] = useState<PastedPooja[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = () => {
    if (Number.isNaN(parseNumberInRange(defaultPrice, 0, 1000000))) { setMessage('Enter a valid default price.'); return; }
    const parsed = parsePoojaList(text, defaultPrice);
    setRows(parsed);
    setMessage(parsed.length ? `${parsed.length} entries ready to review.` : 'Paste at least one pooja name.');
  };
  const patch = (index: number, value: Partial<PastedPooja>) => setRows((prev) => prev.map((row, i) => i === index ? { ...row, ...value } : row));
  const add = async () => {
    const invalid = rows.findIndex((row) => !row.nameEn.trim() || !isValidSlug(row.slug.trim()) || Number.isNaN(parseNumberInRange(row.price, 0, 1000000)));
    if (invalid >= 0) { setMessage(`Check the name, slug and price on row ${invalid + 1}.`); return; }
    setBusy(true);
    onBusyChange?.(true);
    const known = [...poojas];
    const ids: string[] = [];
    const failed: PastedPooja[] = [];
    const failures: string[] = [];
    let sort = known.reduce((max, item) => Math.max(max, item.sort_order), 0) + 1;
    for (const row of rows) {
      const existing = known.find((item) => item.slug === row.slug.trim() || item.name_en.trim().toLowerCase() === row.nameEn.trim().toLowerCase());
      if (existing) { ids.push(existing.id); continue; }
      try {
        const created = await insertRecord('poojas', {
          slug: row.slug.trim(), name_en: row.nameEn.trim(), name_kn: row.nameKn.trim(), price: Number(row.price),
          description_en: '', description_kn: '', content_details: { category: row.category.trim() }, is_active: true, sort_order: sort++,
        });
        known.push(created);
        ids.push(created.id);
      } catch (cause) {
        failed.push(row);
        failures.push(`${row.nameEn}: ${cause instanceof Error ? cause.message : 'Could not add'}`);
      }
    }
    if (ids.length) {
      onAdded?.(Array.from(new Set(ids)));
      try { await afterChange(); } catch { failures.push('Entries were saved, but the list could not refresh. Reload the page.'); }
    }
    setRows(failed);
    if (!failed.length) setText('');
    setMessage(`${ids.length} entries added or matched to existing poojas.${failures.length ? ` ${failures.join(' · ')}` : ''}${onAdded && ids.length ? ' Save the temple to keep the links.' : ''}`);
    setBusy(false);
    onBusyChange?.(false);
  };
  return <div className="mt-4 rounded-2xl border border-dashed border-[#e3b25a] bg-[#fffaf0] p-3.5 sm:p-4">
    <h4 className="flex items-center gap-2 text-sm font-bold text-[#3f2f20]"><ListPlus size={17} />Paste a Pooja List</h4>
    <p className="mt-1 text-xs leading-relaxed text-[#7a6a57]">Paste one pooja per line, a comma-separated list of names, or labeled blocks. Example: Satyanarayana Puja | ಸತ್ಯನಾರಾಯಣ ಪೂಜೆ | ₹10. Review the separated fields before adding.</p>
    <fieldset disabled={busy} className="mt-3 space-y-3">
      <Field label="Plain text list" htmlFor="pooja-paste"><TextArea id="pooja-paste" rows={5} value={text} onChange={(event) => { setText(event.target.value); setRows([]); setMessage(''); }} placeholder={'Rudrabhisheka | ರುದ್ರಾಭಿಷೇಕ | ₹10\nGanapathi Homa - ₹20'} /></Field>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Default price (₹)" htmlFor="pooja-paste-price"><TextInput id="pooja-paste-price" type="number" min={0} value={defaultPrice} onChange={(event) => setDefaultPrice(event.target.value)} /></Field>
        <Button variant="secondary" onClick={preview} disabled={busy || !text.trim()}>Separate &amp; Preview</Button>
      </div>
      {rows.map((row, index) => <div key={index} className="rounded-xl border border-[#ead8b8] bg-white p-3">
        <p className="mb-2 text-xs font-bold text-[#7a5a33]">Entry {index + 1}</p>
        {poojas.find((item) => item.slug === row.slug.trim() || item.name_en.trim().toLowerCase() === row.nameEn.trim().toLowerCase()) && <p className="mb-2 text-xs text-[#755025]">Matches an existing pooja. The existing record will be used unchanged.</p>}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {([['nameEn', 'Name (English)'], ['nameKn', 'Name (Kannada)'], ['slug', 'Slug'], ['price', 'Price (₹)'], ['category', 'Category']] as const).map(([key, label]) => <Field key={key} label={label}>
            <TextInput value={row[key]} type={key === 'price' ? 'number' : 'text'} min={key === 'price' ? 0 : undefined} onChange={(event) => patch(index, key === 'nameEn' ? { nameEn: event.target.value, slug: slugify(event.target.value) || row.slug } : { [key]: event.target.value })} />
          </Field>)}
        </div>
        <Button variant="secondary" size="sm" className="mt-2" onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}>Remove row</Button>
      </div>)}
      {rows.length > 0 && <Button onClick={() => { void add(); }} busy={busy}>Add {rows.length} Poojas{onAdded ? ' to Temple' : ''}</Button>}
      {message && <p role="status" className="text-xs font-semibold text-[#755025]">{message}</p>}
    </fieldset>
  </div>;
}
