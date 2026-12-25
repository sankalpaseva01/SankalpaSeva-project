'use client';

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Check, CloudUpload, Copy, Edit3, FileImage, HardDrive, ImagePlus, Search, Trash2, Upload, X } from 'lucide-react';
import { deleteMedia, updateRecord, uploadMedia } from '../../../lib/supabase/services';
import type { MediaRow } from '../../../lib/supabase/database.types';
import type { AdminContext } from './admin-types';
import {
  Badge, Button, ConfirmDialog, CountPill, EmptyState, Field, Modal, Select, TextArea, TextInput, copyText,
} from './ui';
import { formatBytes, matchesSearch } from './validation';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'];
const MAX_BYTES = 10 * 1024 * 1024;

function validateFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) return 'Unsupported image type. Upload PNG, JPG, WEBP, GIF, SVG or AVIF.';
  if (file.size > MAX_BYTES) return `This file is ${formatBytes(file.size)}. The maximum size is 10 MB.`;
  return null;
}

function AltEditor({ item, ctx, onClose }: { item: MediaRow; ctx: AdminContext; onClose: () => void }) {
  const { toast } = ctx;
  const [altEn, setAltEn] = useState(item.alt_en);
  const [altKn, setAltKn] = useState(item.alt_kn);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateRecord('media', item.id, { alt_en: altEn.trim(), alt_kn: altKn.trim() });
      await ctx.afterChange();
      toast.success(`Alt text updated for “${item.file_name}”.`);
      onClose();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not update the media item.';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return <Modal open onClose={() => { if (!saving) onClose(); }} title="Edit alt text" subtitle={item.file_name} size="md"
    footer={<>
      <Button variant="secondary" onClick={onClose} disabled={saving} data-testid="media-alt-cancel">Cancel</Button>
      <Button type="submit" form="media-alt-form" busy={saving} data-testid="media-alt-save">Save Alt Text</Button>
    </>}>
    <form id="media-alt-form" onSubmit={handleSave} noValidate className="space-y-4">
      {error && <div role="alert" className="rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">{error}</div>}
      <div className="overflow-hidden rounded-2xl border border-[#f0e1c8] bg-[#f3eadb]">
        <img src={item.url} alt={altEn || item.file_name} className="max-h-56 w-full object-contain" />
      </div>
      <Field label="Alt text (English)" htmlFor="media-alt-en" hint="Describe the image for screen readers and search engines.">
        <TextArea id="media-alt-en" data-testid="media-alt-en" rows={2} value={altEn} onChange={(event) => setAltEn(event.target.value)} placeholder="e.g. Temple lamp lit during evening aarti" />
      </Field>
      <Field label="Alt text (Kannada)" htmlFor="media-alt-kn">
        <TextArea id="media-alt-kn" data-testid="media-alt-kn" lang="kn" rows={2} value={altKn} onChange={(event) => setAltKn(event.target.value)} placeholder="ಉದಾ. ಸಂಧ್ಯಾ ಆರತಿಯ ಸಮಯದಲ್ಲಿ ದೇವಾಲಯದ ದೀಪ" />
      </Field>
    </form>
  </Modal>;
}

export default function MediaModule({ ctx }: { ctx: AdminContext }) {
  const { snapshot, toast } = ctx;
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<'all' | 'uploaded' | 'bundled'>('all');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [altEn, setAltEn] = useState('');
  const [altKn, setAltKn] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingAlt, setEditingAlt] = useState<MediaRow | null>(null);
  const [deleting, setDeleting] = useState<MediaRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => () => { if (copyTimer.current) window.clearTimeout(copyTimer.current); }, []);

  const chooseFile = (next: File | null) => {
    setUploadError(null);
    if (!next) {
      setFile(null);
      return;
    }
    const problem = validateFile(next);
    if (problem) {
      setFile(null);
      setUploadError(problem);
      return;
    }
    setFile(next);
    if (!altEn.trim()) setAltEn(next.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
  };

  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    chooseFile(event.target.files?.[0] || null);
    event.target.value = '';
  };

  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    chooseFile(event.dataTransfer.files?.[0] || null);
  };

  const resetUpload = () => {
    setFile(null);
    setAltEn('');
    setAltKn('');
    setUploadError(null);
  };

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) { setUploadError('Choose an image file to upload first.'); return; }
    const problem = validateFile(file);
    if (problem) { setUploadError(problem); return; }
    setUploading(true);
    setUploadError(null);
    try {
      const saved = await uploadMedia(file, altEn.trim() || file.name, altKn.trim());
      await ctx.afterChange();
      toast.success(`“${saved.file_name}” uploaded to Supabase Storage.`);
      resetUpload();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Could not upload the image.';
      setUploadError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async (item: MediaRow) => {
    const ok = await copyText(item.url);
    if (ok) {
      setCopiedId(item.id);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopiedId(null), 1800);
      toast.success('Image URL copied. Paste it into a temple, banner or gallery field.');
    } else {
      toast.error('Could not copy automatically. Select the URL shown on the card and copy it manually.');
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteMedia(deleting);
      await ctx.afterChange();
      toast.success(`“${deleting.file_name}” deleted.`);
      setDeleting(null);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Could not delete the media item.');
    } finally {
      setDeleteBusy(false);
    }
  };

  const uploadedCount = snapshot.media.filter((item) => item.storage_path).length;
  const totalBytes = snapshot.media.reduce((sum, item) => sum + Number(item.size_bytes || 0), 0);

  const rows = useMemo(() => snapshot.media.filter((item) => {
    if (source === 'uploaded' && !item.storage_path) return false;
    if (source === 'bundled' && item.storage_path) return false;
    return matchesSearch(query, [item.file_name, item.alt_en, item.alt_kn, item.folder, item.url]);
  }), [snapshot.media, query, source]);

  return <div data-testid="module-media" className="space-y-4">
    <form onSubmit={handleUpload} noValidate data-testid="media-upload-form" className="rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-[#2f2318]"><CloudUpload size={19} className="text-[#c47a1c]" aria-hidden="true" />Upload a new image</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[#7a6a57]">Files are stored in the public <code className="rounded bg-[#f6ecd9] px-1 py-0.5 font-semibold text-[#7a4a12]">site-assets</code> bucket. PNG, JPG, WEBP, GIF, SVG or AVIF up to 10 MB.</p>
        </div>
        <CountPill>{uploadedCount} uploaded · {formatBytes(totalBytes) || '0 B'} stored</CountPill>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <label htmlFor="media-file-input"
            onDragOver={(event) => { event.preventDefault(); if (!uploading) setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`flex min-h-[178px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-5 text-center transition ${dragging ? 'border-[#e08a1e] bg-[#fff4dd]' : 'border-[#e3c48f] bg-[#fffaf0] hover:border-[#e08a1e] hover:bg-[#fff6e4]'} ${uploading ? 'pointer-events-none opacity-70' : ''}`}>
            {preview
              ? <span className="flex w-full items-center gap-3 text-left">
                <span className="h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#ead8b8] bg-white"><img src={preview} alt="Selected upload preview" className="h-full w-full object-contain" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-[#3f2f20]">{file?.name}</span>
                  <span className="mt-0.5 block text-xs text-[#8a7a68]">{file ? formatBytes(file.size) : ''} · {file?.type}</span>
                  <span className="mt-1 block text-[11px] font-semibold text-[#a4550e]">Click or drop another file to replace</span>
                </span>
              </span>
              : <span className="flex flex-col items-center">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1d6] text-[#c47a1c]"><ImagePlus size={23} aria-hidden="true" /></span>
                <span className="mt-2 text-sm font-bold text-[#3f2f20]">Drag an image here, or click to browse</span>
                <span className="mt-1 text-xs text-[#8a7a68]">One file at a time · up to 10 MB</span>
              </span>}
            <input ref={fileInputRef} id="media-file-input" data-testid="media-file-input" type="file" accept={ALLOWED_TYPES.join(',')} onChange={onFileInput} disabled={uploading} className="sr-only" />
          </label>
        </div>

        <div className="grid content-start gap-3">
          <Field label="Alt text (English)" htmlFor="media-upload-alt-en" hint="Leave empty to use the file name. You can edit this later.">
            <TextInput id="media-upload-alt-en" data-testid="media-upload-alt-en" value={altEn} onChange={(event) => setAltEn(event.target.value)} placeholder="e.g. Golden temple dome at sunrise" disabled={uploading} />
          </Field>
          <Field label="Alt text (Kannada)" htmlFor="media-upload-alt-kn">
            <TextInput id="media-upload-alt-kn" data-testid="media-upload-alt-kn" lang="kn" value={altKn} onChange={(event) => setAltKn(event.target.value)} placeholder="ಉದಾ. ಸೂರ್ಯೋದಯದಲ್ಲಿ ದೇವಾಲಯದ ಚಿನ್ನದ ಗೋಪುರ" disabled={uploading} />
          </Field>
          {uploadError && <p role="alert" data-testid="media-upload-error" className="rounded-xl border border-[#f0b9b2] bg-[#fff5f4] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#8f1f15]">{uploadError}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" busy={uploading} data-testid="media-upload-submit"><Upload size={15} aria-hidden="true" />{uploading ? 'Uploading…' : 'Upload Image'}</Button>
            {(file || altEn || altKn) && !uploading && <Button variant="ghost" onClick={resetUpload} data-testid="media-upload-clear"><X size={15} aria-hidden="true" />Clear</Button>}
          </div>
        </div>
      </div>
    </form>

    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:flex-row sm:items-center sm:p-4">
      <div className="relative min-w-0 flex-1">
        <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search media library" placeholder="Search by file name, alt text or URL…" data-testid="media-search"
          className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
      </div>
      <Select aria-label="Filter media by source" value={source} onChange={(event) => setSource(event.target.value as typeof source)} data-testid="media-filter-source" className="sm:w-[200px]">
        <option value="all">All media</option>
        <option value="uploaded">Uploaded to Storage</option>
        <option value="bundled">Bundled site images</option>
      </Select>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{rows.length}</span> of {snapshot.media.length} images</p>
      <CountPill>{snapshot.media.filter((item) => item.folder === 'seed').length} bundled · {snapshot.media.filter((item) => item.folder !== 'seed').length} library</CountPill>
    </div>

    {rows.length === 0 ? (snapshot.media.length === 0
      ? <EmptyState icon={<FileImage size={22} aria-hidden="true" />} title="No media yet" message="Upload your first image above. It will be stored in Supabase Storage and can then be picked from any temple, banner or gallery field."
        action={<Button onClick={() => fileInputRef.current?.click()}><ImagePlus size={16} aria-hidden="true" />Choose an image</Button>} />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No media matches these filters" message="Try a different search or source filter."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setSource('all'); }}>Clear filters</Button>} />)
      : <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((item) => {
          const isUpload = Boolean(item.storage_path);
          const isCopied = copiedId === item.id;
          return <article key={item.id} data-testid="media-card" data-id={item.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#f0e1c8] bg-white shadow-[0_5px_16px_rgba(120,75,15,.06)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#f0e1c8] bg-[#f6eee0]">
              <img src={item.url} alt={item.alt_en || item.file_name} loading="lazy" className="h-full w-full object-cover" />
              <span className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                <Badge tone={isUpload ? 'success' : 'neutral'}>{isUpload ? <><HardDrive size={10} aria-hidden="true" />Storage</> : 'Bundled'}</Badge>
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <h3 className="truncate text-sm font-bold text-[#2f2318]" title={item.file_name}>{item.file_name}</h3>
              <p className="mt-0.5 text-[11px] text-[#8a7a68]">{item.mime_type || 'image'}{Number(item.size_bytes) > 0 ? ` · ${formatBytes(Number(item.size_bytes))}` : ''} · {item.folder === 'seed' ? 'Bundled asset' : 'Uploaded'}</p>
              <p className="mt-2 line-clamp-2 min-h-[32px] text-xs leading-relaxed text-[#65584b]">{item.alt_en || 'No English alt text yet.'}</p>
              {item.alt_kn && <p lang="kn" className="mt-0.5 line-clamp-1 text-[11px] leading-relaxed text-[#8a6a45]">{item.alt_kn}</p>}
              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-[#f0e1c8] bg-[#fffaf2] px-2.5 py-1.5">
                <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#7a6a57]" title={item.url}>{item.url}</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#f4ead9] pt-3">
                <Button variant={isCopied ? 'dark' : 'secondary'} size="sm" onClick={() => { void handleCopy(item); }} data-testid="media-copy" aria-label={`Copy URL for ${item.file_name}`}>
                  {isCopied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}{isCopied ? 'Copied' : 'Copy URL'}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setEditingAlt(item)} data-testid="media-edit-alt" aria-label={`Edit alt text for ${item.file_name}`}><Edit3 size={14} aria-hidden="true" />Alt</Button>
                <span className="flex-1" />
                <Button variant="danger" size="sm" onClick={() => setDeleting(item)} data-testid="media-delete" aria-label={`Delete ${item.file_name}`}><Trash2 size={14} aria-hidden="true" />Delete</Button>
              </div>
            </div>
          </article>;
        })}
      </div>}

    {editingAlt && <AltEditor key={editingAlt.id} item={editingAlt} ctx={ctx} onClose={() => setEditingAlt(null)} />}

    <ConfirmDialog open={deleting !== null} title="Delete this media item?" confirmLabel="Delete Image" busy={deleteBusy} onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void handleDelete(); }}
      message={deleting
        ? `${deleting.storage_path ? `“${deleting.file_name}” will be permanently removed from Supabase Storage and the Media Library.` : `“${deleting.file_name}” will be removed from the Media Library list. The bundled image file in the app stays in place.`} Pages that already use this URL will need a new image chosen manually. This cannot be undone.`
        : ''} />
  </div>;
}
