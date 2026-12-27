'use client';

import { Field, FormSection, TextArea, TextInput, Toggle } from './ui';

type Definition = { key: string; label: string; multiline?: boolean; hint?: string; type?: 'datetime-local' | 'number' | 'toggle' };

export const templeContentFields: Definition[] = [
  { key: 'state', label: 'State' }, { key: 'history_en', label: 'History (English)', multiline: true },
  { key: 'history_kn', label: 'History (Kannada)', multiline: true },
  { key: 'timings_en', label: 'Temple timings (English)' }, { key: 'timings_kn', label: 'Temple timings (Kannada)' },
  { key: 'contact', label: 'Contact information' },
];
export const poojaContentFields: Definition[] = [
  { key: 'category', label: 'Pooja category' },
  { key: 'benefits_en', label: 'Benefits (English)', multiline: true }, { key: 'benefits_kn', label: 'Benefits (Kannada)', multiline: true },
  { key: 'duration', label: 'Duration' }, { key: 'samagri', label: 'Required samagri', multiline: true },
  { key: 'slots', label: 'Available time slots' }, { key: 'image_url', label: 'Pooja image URL' },
];
export const bannerContentFields: Definition[] = [
  { key: 'mobile_image_url', label: 'Mobile image URL' }, { key: 'overlay_percent', label: 'Overlay opacity (0–100)', type: 'number' },
  { key: 'secondary_label_en', label: 'Secondary button (English)' }, { key: 'secondary_label_kn', label: 'Secondary button (Kannada)' },
  { key: 'secondary_url', label: 'Secondary button URL' }, { key: 'button_color', label: 'Button color (e.g. #ff7a00)' },
  { key: 'starts_at', label: 'Show from (IST)', type: 'datetime-local' },
  { key: 'ends_at', label: 'Show until (IST)', type: 'datetime-local' },
];
export const onlineContentFields: Definition[] = [
  { key: 'allow_pay', label: 'Show “Pay & Book” on this item', type: 'toggle', hint: 'Also requires the global “Book & Pay (Razorpay)” feature flag in Site Settings.' },
  { key: 'allow_whatsapp', label: 'Show “Book on WhatsApp” on this item', type: 'toggle', hint: 'Also requires the global “Book via WhatsApp” feature flag in Site Settings.' },
  { key: 'stream_instructions', label: 'Video / live stream instructions', multiline: true },
  { key: 'delivery', label: 'Delivery / prasadam options', multiline: true },
  { key: 'dates', label: 'Available dates and slots', multiline: true }, { key: 'image_url', label: 'Service image URL' },
];

export function ContentFields({ fields, value, onChange }: {
  fields: Definition[]; value: Record<string, string>; onChange: (value: Record<string, string>) => void;
}) {
  return <FormSection title="Additional content">
    <div className="grid gap-3.5 sm:grid-cols-2">{fields.map((field) => {
      const id = `content-${field.key}`;
      if (field.type === 'toggle') {
        const checked = value[field.key] !== 'false';
        return <div key={field.key} className="sm:col-span-2">
          <Toggle checked={checked} label={field.label} hint={field.hint} testId={id}
            onChange={(next) => onChange({ ...value, [field.key]: next ? 'true' : 'false' })} />
        </div>;
      }
      const props = { id, value: value[field.key] || '', onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [field.key]: event.target.value }) };
      return <Field key={field.key} label={field.label} htmlFor={id} className={field.multiline ? 'sm:col-span-2' : ''}>
        {field.multiline ? <TextArea {...props} rows={3} /> : <TextInput {...props} type={field.type || 'text'} min={field.type === 'number' ? 0 : undefined} max={field.type === 'number' ? 100 : undefined} />}
      </Field>;
    })}</div>
  </FormSection>;
}
