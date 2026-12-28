'use client';

import { CalendarDays, Clock, Sparkles } from 'lucide-react';
import type { Language } from '../language-provider';
import type { OnlinePuja } from './puja-data';

const DAY = 86_400_000;
const IST_OFFSET = 330 * 60_000;

// Work in shifted UTC so the schedule is always evaluated in IST, regardless of the visitor's timezone.
export function nextSlot(schedule: OnlinePuja['schedule'], timestamp: number) {
  const now = timestamp + IST_OFFSET;
  const local = new Date(now);
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  const daysAhead = (schedule.weekday - local.getUTCDay() + 7) % 7;
  let slot = midnight + daysAhead * DAY + (schedule.hour * 60 + schedule.minute) * 60_000;
  if (slot <= now) slot += 7 * DAY;
  return { timestamp: slot, days: Math.floor(slot / DAY) - Math.floor(midnight / DAY) };
}

export type UpcomingSlot = ReturnType<typeof nextSlot>;

export function slotDate(slot: UpcomingSlot, language: Language) {
  return new Intl.DateTimeFormat(language === 'kn' ? 'kn-IN' : 'en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  }).format(slot.timestamp);
}

export function slotTime(slot: UpcomingSlot, language: Language) {
  return new Intl.DateTimeFormat(language === 'kn' ? 'kn-IN' : 'en-IN', {
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC',
  }).format(slot.timestamp);
}

export default function UpcomingBanner({ slot, language }: { slot: UpcomingSlot | null; language: Language }) {
  const kn = language === 'kn';
  if (!slot) return <div aria-hidden="true" className="mb-4 h-[92px] rounded-xl bg-[#fff1d9]" />;
  const countdown = slot.days === 0
    ? kn ? 'ಇಂದು' : 'Today'
    : slot.days === 1
      ? kn ? 'ನಾಳೆ' : 'Tomorrow'
      : kn ? `ಇನ್ನೂ ${slot.days} ದಿನಗಳು` : `${slot.days} days remaining`;

  return <div className="relative mb-4 overflow-hidden rounded-2xl border border-[#e7b15c] bg-gradient-to-br from-[#fff1cd] via-[#fff8e9] to-[#ffdb9a] p-3 shadow-[0_5px_16px_rgba(180,100,20,.13)]">
    <div aria-hidden="true" className="mandala pointer-events-none absolute -right-7 -top-10 h-24 w-24 rounded-full opacity-70" />
    <div className="relative flex flex-wrap items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8b4b0c]">
        <CalendarDays size={15} aria-hidden="true" />{kn ? 'ಮುಂಬರುವ ಪೂಜೆ' : 'Upcoming puja'}
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#e66b00] to-[#ff8a00] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
        <Sparkles size={13} aria-hidden="true" />{countdown}
      </span>
    </div>
    <p className="relative mt-2 text-base font-extrabold leading-tight text-[#633710]">{slotDate(slot, language)}</p>
    <p className="relative mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#80501f]">
      <span className="inline-flex items-center gap-1.5"><Clock size={14} aria-hidden="true" />{slotTime(slot, language)} IST</span>
      <span className="ml-auto whitespace-nowrap text-[10px] font-medium text-[#886844]">{kn ? 'ಮಾದರಿ ವೇಳಾಪಟ್ಟಿ' : 'Sample schedule'}</span>
    </p>
  </div>;
}
