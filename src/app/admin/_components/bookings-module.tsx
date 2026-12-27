'use client';

import { useMemo, useState } from 'react';
import {
  CalendarDays, CheckCircle2, ChevronDown, Clock3, Inbox, Mail, Phone, Search, StickyNote, Trash2, UserRound,
} from 'lucide-react';
import type { BookingRequestRow, BookingSource, BookingStatus } from '../../../lib/supabase/database.types';
import { deleteBookingRequest, updateBookingRequest } from '../../../lib/supabase/services';
import type { AdminContext } from './admin-types';
import { Badge, Button, ConfirmDialog, EmptyState, Select, TextArea } from './ui';

const STATUS_OPTIONS: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled',
};
const STATUS_TONES: Record<BookingStatus, 'warning' | 'info' | 'success' | 'danger'> = {
  pending: 'warning', confirmed: 'info', completed: 'success', cancelled: 'danger',
};
const SOURCE_LABELS: Record<BookingSource, string> = {
  pandit: 'Pandit booking', online_puja: 'Online puja', temple_seva: 'Temple seva',
};

function formatCreated(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function detailEntries(row: BookingRequestRow) {
  return Object.entries(row.details || {})
    .filter(([, value]) => value !== '' && value !== null && value !== undefined)
    .map(([key, value]) => [key.replace(/_/g, ' '), String(value)] as const);
}

function BookingCard({ row, ctx, onDelete }: { row: BookingRequestRow; ctx: AdminContext; onDelete: (row: BookingRequestRow) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(row.admin_notes || '');
  const [busy, setBusy] = useState<string | null>(null);
  const notesDirty = notes !== (row.admin_notes || '');
  const status = (STATUS_OPTIONS.includes(row.status) ? row.status : 'pending') as BookingStatus;
  const source = (row.source in SOURCE_LABELS ? row.source : 'temple_seva') as BookingSource;
  const phoneDigits = (row.phone || '').replace(/\D/g, '');
  const entries = detailEntries(row);

  const changeStatus = async (next: BookingStatus) => {
    if (next === status) return;
    setBusy('status');
    try {
      await updateBookingRequest(row.id, { status: next });
      await ctx.afterChange();
      ctx.toast.success(`${row.reference} marked ${STATUS_LABELS[next].toLowerCase()}.`);
    } catch (cause) {
      ctx.toast.error(cause instanceof Error ? cause.message : 'Could not update the booking status.');
    } finally {
      setBusy(null);
    }
  };

  const saveNotes = async () => {
    setBusy('notes');
    try {
      await updateBookingRequest(row.id, { admin_notes: notes.trim() });
      await ctx.afterChange();
      ctx.toast.success(`Notes saved for ${row.reference}.`);
    } catch (cause) {
      ctx.toast.error(cause instanceof Error ? cause.message : 'Could not save the notes.');
    } finally {
      setBusy(null);
    }
  };

  return <article data-testid="booking-row" data-id={row.id} className="rounded-2xl border border-[#f0e1c8] bg-white p-4 shadow-[0_5px_16px_rgba(120,75,15,.06)]">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs font-bold text-[#7a4a12]">{row.reference || row.id.slice(0, 8)}</span>
          <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>
          <Badge tone="neutral">{SOURCE_LABELS[source]}</Badge>
        </div>
        <h3 className="mt-1.5 break-words font-serif text-lg font-bold leading-tight text-[#2b2119]">{row.item_name || row.seva || 'Booking request'}</h3>
        {row.seva && row.seva !== row.item_name && <p className="mt-0.5 text-xs font-semibold text-[#8a5a1f]">Seva: {row.seva}</p>}
        <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#9a8a76]"><Clock3 size={12} aria-hidden="true" />Received {formatCreated(row.created_at)}</p>
      </div>
      {Number(row.amount) > 0 && <span className="shrink-0 rounded-xl bg-[#fff1d6] px-3 py-1.5 text-sm font-extrabold text-[#a4550e] ring-1 ring-inset ring-[#f2cf96]">₹{Number(row.amount).toLocaleString('en-IN')}</span>}
    </div>

    <div className="mt-3 grid gap-2 rounded-xl border border-[#f3e7d4] bg-[#fffdf9] p-3 text-sm text-[#5d4a35] sm:grid-cols-2">
      <div className="flex items-start gap-2"><UserRound size={15} className="mt-0.5 shrink-0 text-[#c47a1c]" aria-hidden="true" /><div><p className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Devotee</p><p className="font-semibold">{row.name || '—'}</p></div></div>
      <div className="flex items-start gap-2"><CalendarDays size={15} className="mt-0.5 shrink-0 text-[#c47a1c]" aria-hidden="true" /><div><p className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Preferred date</p><p className="font-semibold">{row.preferred_date || 'Not specified'}</p></div></div>
      {row.phone && <div className="flex items-start gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-[#c47a1c]" aria-hidden="true" /><div><p className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Phone</p><a href={`tel:${row.phone}`} className="font-semibold text-[#8a5518] hover:underline">{row.phone}</a>{phoneDigits.length >= 10 && <a href={`https://wa.me/${phoneDigits}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-xs font-semibold text-[#1f6b3c] hover:underline">WhatsApp</a>}</div></div>}
      {row.email && <div className="flex items-start gap-2"><Mail size={15} className="mt-0.5 shrink-0 text-[#c47a1c]" aria-hidden="true" /><div><p className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Email</p><a href={`mailto:${row.email}`} className="break-all font-semibold text-[#8a5518] hover:underline">{row.email}</a></div></div>}
    </div>

    {expanded && <div className="mt-3 space-y-3">
      <dl className="grid gap-2 rounded-xl border border-[#f3e7d4] bg-white p-3 text-sm sm:grid-cols-2">
        {row.nakshatra && <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Nakshatra</dt><dd className="text-[#5d4a35]">{row.nakshatra}</dd></div>}
        {row.rashi && <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Rashi</dt><dd className="text-[#5d4a35]">{row.rashi}</dd></div>}
        {row.gotra && <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Gotra</dt><dd className="text-[#5d4a35]">{row.gotra}</dd></div>}
        {row.pada && <div><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Pada</dt><dd className="text-[#5d4a35]">{row.pada}</dd></div>}
        {row.purpose && <div className="sm:col-span-2"><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Purpose / occasion</dt><dd className="text-[#5d4a35]">{row.purpose}</dd></div>}
        {row.family_details && <div className="sm:col-span-2"><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">Family details</dt><dd className="whitespace-pre-line text-[#5d4a35]">{row.family_details}</dd></div>}
        {entries.map(([label, value]) => <div key={label}><dt className="text-[10px] font-bold uppercase tracking-wide text-[#9a8a76]">{label}</dt><dd className="break-words text-[#5d4a35]">{value}</dd></div>)}
      </dl>
      <div className="rounded-xl border border-[#f3e7d4] bg-[#fffdf9] p-3">
        <label htmlFor={`booking-notes-${row.id}`} className="flex items-center gap-1.5 text-xs font-bold text-[#6b5a48]"><StickyNote size={14} aria-hidden="true" />Admin notes</label>
        <TextArea id={`booking-notes-${row.id}`} data-testid="booking-notes" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Internal notes for the team…" className="mt-1.5" />
        <div className="mt-2 flex justify-end">
          <Button variant="secondary" size="sm" busy={busy === 'notes'} disabled={!notesDirty || busy !== null} onClick={() => { void saveNotes(); }} data-testid="booking-save-notes">Save notes</Button>
        </div>
      </div>
    </div>}

    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f4ead9] pt-3">
      <label className="sr-only" htmlFor={`booking-status-${row.id}`}>Booking status</label>
      <Select id={`booking-status-${row.id}`} data-testid="booking-status-select" value={status} disabled={busy !== null} onChange={(event) => { void changeStatus(event.target.value as BookingStatus); }} className="min-h-9 w-auto py-1.5 text-xs font-semibold">
        {STATUS_OPTIONS.map((option) => <option key={option} value={option}>{STATUS_LABELS[option]}</option>)}
      </Select>
      <Button variant="secondary" size="sm" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} data-testid="booking-expand">
        <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />{expanded ? 'Hide details' : 'View details & notes'}
      </Button>
      <span className="flex-1" />
      <Button variant="danger" size="sm" busy={busy === 'delete'} onClick={() => onDelete(row)} data-testid="booking-delete"><Trash2 size={14} aria-hidden="true" />Delete</Button>
    </div>
  </article>;
}

export default function BookingsModule({ ctx }: { ctx: AdminContext }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | BookingStatus>('all');
  const [source, setSource] = useState<'all' | BookingSource>('all');
  const [deleting, setDeleting] = useState<BookingRequestRow | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const rows = ctx.snapshot.bookingRequests || [];

  const counts = useMemo(() => ({
    pending: rows.filter((row) => row.status === 'pending').length,
    confirmed: rows.filter((row) => row.status === 'confirmed').length,
    completed: rows.filter((row) => row.status === 'completed').length,
    cancelled: rows.filter((row) => row.status === 'cancelled').length,
  }), [rows]);

  const filtered = useMemo(() => rows.filter((row) => {
    if (status !== 'all' && row.status !== status) return false;
    if (source !== 'all' && row.source !== source) return false;
    const haystack = [row.reference, row.name, row.phone, row.email, row.item_name, row.seva, row.purpose, row.admin_notes, row.preferred_date, ...detailEntries(row).map(([, value]) => value)].join(' ').toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  }).sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')), [rows, query, status, source]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteBookingRequest(deleting.id);
      await ctx.afterChange();
      ctx.toast.success(`Booking request ${deleting.reference || ''} deleted.`);
      setDeleting(null);
    } catch (cause) {
      ctx.toast.error(cause instanceof Error ? cause.message : 'Could not delete the booking request.');
    } finally {
      setDeleteBusy(false);
    }
  };

  return <div data-testid="module-bookings" className="space-y-4">
    <div className="flex flex-col gap-3 rounded-2xl border border-[#f0e1c8] bg-white p-3.5 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:p-4">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8a76]" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search booking requests" placeholder="Search by reference, devotee, phone, seva or notes…" data-testid="booking-search"
            className="h-11 w-full rounded-xl border border-[#e6d6bc] bg-[#fffdf9] pl-10 pr-3 text-sm text-[#2b2119] outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value as typeof status)} data-testid="booking-status-filter" className="min-w-0 flex-1 sm:w-[155px] sm:flex-none">
            <option value="all">All statuses ({rows.length})</option>
            {STATUS_OPTIONS.map((option) => <option key={option} value={option}>{STATUS_LABELS[option]} ({counts[option]})</option>)}
          </Select>
          <Select aria-label="Filter by source" value={source} onChange={(event) => setSource(event.target.value as typeof source)} data-testid="booking-source-filter" className="min-w-0 flex-1 sm:w-[155px] sm:flex-none">
            <option value="all">All sources</option>
            {Object.entries(SOURCE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
      <p className="text-xs font-semibold text-[#8a7a68]">Showing <span className="text-[#3f2f20]">{filtered.length}</span> of {rows.length} requests</p>
      <div className="flex flex-wrap items-center gap-2">
        {counts.pending > 0 && <Badge tone="warning"><Clock3 size={11} aria-hidden="true" />{counts.pending} pending</Badge>}
        {counts.confirmed > 0 && <Badge tone="info"><CheckCircle2 size={11} aria-hidden="true" />{counts.confirmed} confirmed</Badge>}
        {counts.completed > 0 && <Badge tone="success">{counts.completed} completed</Badge>}
      </div>
    </div>

    {filtered.length === 0 ? (rows.length === 0
      ? <EmptyState icon={<Inbox size={22} aria-hidden="true" />} title="No booking requests yet"
        message="Requests submitted from Pandit Booking, Online Pujas and Temple Sevas will appear here. If you have not run supabase/booking-requests.sql on this Supabase project yet, run it in the SQL Editor so new requests can be saved." />
      : <EmptyState icon={<Search size={22} aria-hidden="true" />} title="No requests match these filters" message="Try a different search, status or source."
        action={<Button variant="secondary" onClick={() => { setQuery(''); setStatus('all'); setSource('all'); }}>Clear filters</Button>} />)
      : <div className="grid gap-3 xl:grid-cols-2">{filtered.map((row) => <BookingCard key={row.id} row={row} ctx={ctx} onDelete={(item) => setDeleting(item)} />)}</div>}

    <ConfirmDialog open={deleting !== null} title="Delete this booking request?" confirmLabel="Delete Request" busy={deleteBusy}
      onCancel={() => { if (!deleteBusy) setDeleting(null); }} onConfirm={() => { void confirmDelete(); }}
      message={deleting ? `Booking request ${deleting.reference || ''} from ${deleting.name || 'this devotee'} will be permanently removed.` : ''} />
  </div>;
}
