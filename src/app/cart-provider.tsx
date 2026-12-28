'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  MessageCircle,
  Minus,
  Package,
  Pencil,
  Phone,
  Plus,
  ShoppingCart,
  Trash2,
  UserPlus,
  UserRound,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useLanguage, type Language } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { defaultSettings } from '../lib/site-defaults';
import { getPoojaName, getPoojaPrice, getTempleName, temples as fallbackTemples } from './temple-sevas/temple-data';
import type { Pooja, Temple } from './temple-sevas/temple-data';
import { KundaliHelperLink } from './kundali-helper-link';

export type CartItem = { templeSlug: string; poojaId: string; qty: number };
export type Devotee = { id: string; name: string; phone: string; dob: string; nakshatra: string; rashi: string; gotra: string };
export type DevoteeInput = Omit<Devotee, 'id'>;

type CartTempleGroup = { temple: Temple; entries: { item: CartItem; pooja: Pooja }[] };

function groupCartItemsByTemple(items: CartItem[], catalog: Temple[] = fallbackTemples): CartTempleGroup[] {
  const groups: CartTempleGroup[] = [];
  for (const item of items) {
    const temple = catalog.find((entry) => entry.slug === item.templeSlug);
    const pooja = temple?.poojas.find((entry) => entry.id === item.poojaId);
    if (!temple || !pooja) continue;
    let group = groups.find((entry) => entry.temple.slug === temple.slug);
    if (!group) {
      group = { temple, entries: [] };
      groups.push(group);
    }
    group.entries.push({ item, pooja });
  }
  return groups;
}

export const MAX_DEVOTEES = 5;

const STORAGE_KEY = 'sankalpseva-cart';
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function cleanCartItems(items: CartItem[], catalog: Temple[] = fallbackTemples, keepUnknown = false): CartItem[] {
  const structural = items
    .filter((item) => item && typeof item.templeSlug === 'string' && typeof item.poojaId === 'string' && Number.isFinite(item.qty) && item.qty >= 1)
    .map((item) => ({ templeSlug: item.templeSlug, poojaId: item.poojaId, qty: Math.floor(item.qty) }));
  if (keepUnknown) return structural;
  return structural.filter((item) => catalog.find((temple) => temple.slug === item.templeSlug)?.poojas.some((pooja) => pooja.id === item.poojaId));
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const KN_MONTHS = ['ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ', 'ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್'];
const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const KN_WEEKDAYS = ['ಭಾ', 'ಸೋ', 'ಮಂ', 'ಬು', 'ಗು', 'ಶು', 'ಶ'];

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

const copy = {
  en: {
    cartTitle: 'Your Seva Cart',
    cartSubtitle: (templesCount: number) => `${templesCount} ${templesCount === 1 ? 'temple' : 'temples'} · Review & confirm`,
    closeCart: 'Close cart',
    empty: 'Your seva cart is empty.',
    emptyHint: 'Choose a temple and add sacred sevas to begin your sankalpa.',
    addonsTitle: 'Enhance Your Seva',
    instantPuja: 'Express Sankalpa',
    instantPujaDesc: 'Priority date selection & fast-track scheduling',
    instantPujaNote: '',
    prasada: 'Sacred Prasadam Delivery',
    prasadaDesc: 'Blessed temple prasadam shipped to your home',
    prasadaAddressTitle: 'Delivery Address',
    prasadaAddressPlaceholder: 'Enter full postal address with pincode',
    prasadaAddressRequired: 'Please enter a delivery address for prasadam.',
    buy: 'Book on WhatsApp',
    remove: 'Remove',
    decrease: 'Decrease',
    increase: 'Increase',
    each: 'each',
    itemsSelected: (count: number) => `${count} ${count === 1 ? 'seva' : 'sevas'} selected`,
    clearCart: 'Clear',
    clearCartAria: 'Remove all items from cart',
    chargesTitle: 'Payment Summary',
    serviceCharge: 'Seva coordination fee',
    totalExtra: 'Total Extra Charges',
    poojaSubtotal: 'Seva subtotal',
    orderTotal: 'Total payable',
    devoteesShortSub: 'Add name & phone for sankalpa',
    dateTitle: 'Pooja Date',
    dateRequired: 'Please select a date for your pooja.',
    dateSelected: 'Selected date',
    dateNone: 'No date selected yet',
    dateChange: 'Change',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    selectDate: 'Select',
    devoteesTitle: 'Devotee Details',
    devoteesNote: 'Name and phone number are mandatory.',
    devoteesEmpty: 'No devotee details added yet.',
    addDevotee: 'Add Devotee Details',
    addAnother: 'Add Another Person',
    maxDevotees: 'Maximum 5 persons allowed.',
    person: 'Person',
    editDevotee: 'Edit devotee',
    removeDevotee: 'Remove devotee',
    modalTitleAdd: 'Add Devotee Details',
    modalTitleEdit: 'Edit Devotee Details',
    closeModal: 'Close popup',
    requiredNote: 'Fields marked * are mandatory. Other details are optional.',
    nameLabel: 'Full Name',
    phoneLabel: 'Phone Number',
    dobLabel: 'Date of Birth',
    nakshatraLabel: 'Nakshatra',
    rashiLabel: 'Rashi',
    gotraLabel: 'Gotra',
    optionalTag: 'Optional',
    namePlaceholder: 'Enter full name',
    phonePlaceholder: 'e.g. +91 98765 43210',
    nakshatraPlaceholder: 'e.g. Rohini',
    rashiPlaceholder: 'e.g. Vrishabha',
    gotraPlaceholder: 'e.g. Kashyapa',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid phone number (10-15 digits).',
    save: 'Save Person',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    hintPrefix: 'Required to order: ',
    hintDevotee: 'Add devotee name & phone number',
    hintDate: 'Select a pooja date',
    hintAddress: 'Enter delivery address',
    hintJoin: ' and ',
  },
  kn: {
    cartTitle: 'ಸೇವಾ ಕಾರ್ಟ್',
    cartSubtitle: (templesCount: number) => `${templesCount} ದೇವಾಲಯ · ಪರಿಶೀಲಿಸಿ`,
    closeCart: 'ಕಾರ್ಟ್ ಮುಚ್ಚಿ',
    empty: 'ನಿಮ್ಮ ಸೇವಾ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ.',
    emptyHint: 'ದೇವಾಲಯವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಸೇವೆಗಳನ್ನು ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ.',
    addonsTitle: 'ಹೆಚ್ಚುವರಿ ಸೇವೆಗಳು',
    instantPuja: 'ಆದ್ಯತಾ ಸಂಕಲ್ಪ ಸೇವೆ',
    instantPujaDesc: 'ನಿಮ್ಮ ಆಯ್ಕೆಯ ಶುಭ ದಿನಾಂಕದಲ್ಲಿ ತ್ವರಿತ ಪೂಜೆ',
    instantPujaNote: '',
    prasada: 'ಪವಿತ್ರ ಪ್ರಸಾದ ವಿತರಣೆ',
    prasadaDesc: 'ದೇವಾಲಯದ ಪ್ರಸಾದವನ್ನು ಮನೆಗೆ ತಲುಪಿಸಲಾಗುತ್ತದೆ',
    prasadaAddressTitle: 'ವಿತರಣಾ ವಿಳಾಸ',
    prasadaAddressPlaceholder: 'ಪಿನ್‌ಕೋಡ್ ಸಹಿತ ಪೂರ್ಣ ವಿಳಾಸ ನಮೂದಿಸಿ',
    prasadaAddressRequired: 'ಪ್ರಸಾದ ವಿತರಣೆಗಾಗಿ ದಯವಿಟ್ಟು ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    buy: 'WhatsApp ನಲ್ಲಿ ಬುಕ್ ಮಾಡಿ',
    remove: 'ತೆಗೆದುಹಾಕಿ',
    decrease: 'ಕಡಿಮೆ ಮಾಡಿ',
    increase: 'ಹೆಚ್ಚಿಸಿ',
    each: 'ಪ್ರತಿ ಸೇವೆಗೆ',
    itemsSelected: (count: number) => `${count} ${count === 1 ? 'ಸೇವೆ' : 'ಸೇವೆಗಳು'} ಆಯ್ಕೆಯಾಗಿವೆ`,
    clearCart: 'ತೆರವು',
    clearCartAria: 'ಕಾರ್ಟ್‌ನ ಎಲ್ಲಾ ಐಟಂಗಳನ್ನು ತೆಗೆದುಹಾಕಿ',
    chargesTitle: 'ಪಾವತಿ ಸಾರಾಂಶ',
    serviceCharge: 'ಸೇವಾ ಸಂಯೋಜನಾ ಶುಲ್ಕ',
    totalExtra: 'ಒಟ್ಟು ಹೆಚ್ಚುವರಿ ಶುಲ್ಕ',
    poojaSubtotal: 'ಸೇವಾ ಉಪಮೊತ್ತ',
    orderTotal: 'ಒಟ್ಟು ಮೊತ್ತ',
    devoteesShortSub: 'ಸಂಕಲ್ಪಕ್ಕಾಗಿ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸೇರಿಸಿ',
    dateTitle: 'ಪೂಜೆ ದಿನಾಂಕ',
    dateRequired: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂಜೆಗಾಗಿ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    dateSelected: 'ಆಯ್ಕೆಮಾಡಿದ ದಿನಾಂಕ',
    dateNone: 'ಇನ್ನೂ ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿಲ್ಲ',
    dateChange: 'ಬದಲಾಯಿಸಿ',
    prevMonth: 'ಹಿಂದಿನ ತಿಂಗಳು',
    nextMonth: 'ಮುಂದಿನ ತಿಂಗಳು',
    selectDate: 'ಆಯ್ಕೆಮಾಡಿ',
    devoteesTitle: 'ಭಕ್ತರ ವಿವರಗಳು',
    devoteesNote: 'ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆ ಕಡ್ಡಾಯವಾಗಿದೆ.',
    devoteesEmpty: 'ಇನ್ನೂ ಭಕ್ತರ ವಿವರಗಳನ್ನು ಸೇರಿಸಿಲ್ಲ.',
    addDevotee: 'ಭಕ್ತರ ವಿವರ ಸೇರಿಸಿ',
    addAnother: 'ಇನ್ನೊಬ್ಬರ ವಿವರ ಸೇರಿಸಿ',
    maxDevotees: 'ಗರಿಷ್ಠ 5 ವ್ಯಕ್ತಿಗಳನ್ನು ಮಾತ್ರ ಸೇರಿಸಬಹುದು.',
    person: 'ವ್ಯಕ್ತಿ',
    editDevotee: 'ಭಕ್ತರ ವಿವರ ಸಂಪಾದಿಸಿ',
    removeDevotee: 'ಭಕ್ತರನ್ನು ತೆಗೆದುಹಾಕಿ',
    modalTitleAdd: 'ಭಕ್ತರ ವಿವರ ಸೇರಿಸಿ',
    modalTitleEdit: 'ಭಕ್ತರ ವಿವರ ಸಂಪಾದಿಸಿ',
    closeModal: 'ಪಾಪ್‌ಅಪ್ ಮುಚ್ಚಿ',
    requiredNote: '* ಗುರುತಿಸಲಾದ ವಿವರಗಳು ಕಡ್ಡಾಯ. ಇತರ ವಿವರಗಳು ಐಚ್ಛಿಕ.',
    nameLabel: 'ಪೂರ್ಣ ಹೆಸರು',
    phoneLabel: 'ಫೋನ್ ಸಂಖ್ಯೆ',
    dobLabel: 'ಹುಟ್ಟು ದಿನಾಂಕ',
    nakshatraLabel: 'ನಕ್ಷತ್ರ',
    rashiLabel: 'ರಾಶಿ',
    gotraLabel: 'ಗೋತ್ರ',
    optionalTag: 'ಐಚ್ಛಿಕ',
    namePlaceholder: 'ಪೂರ್ಣ ಹೆಸರು ನಮೂದಿಸಿ',
    phonePlaceholder: 'ಉದಾ. +91 98765 43210',
    nakshatraPlaceholder: 'ಉದಾ. ರೋಹಿಣಿ',
    rashiPlaceholder: 'ಉದಾ. ವೃಷಭ',
    gotraPlaceholder: 'ಉದಾ. ಕಶ್ಯಪ',
    errName: 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.',
    errPhone: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ (10-15 ಅಂಕಿಗಳು).',
    save: 'ವ್ಯಕ್ತಿಯನ್ನು ಉಳಿಸಿ',
    saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    hintPrefix: 'ಆರ್ಡರ್ ಮಾಡಲು ಅಗತ್ಯವಿದೆ: ',
    hintDevotee: 'ಭಕ್ತರ ಹೆಸರು ಮತ್ತು ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಸೇರಿಸಿ',
    hintDate: 'ಪೂಜೆ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    hintAddress: 'ವಿತರಣಾ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ',
    hintJoin: ' ಮತ್ತು ',
  },
} as const;

export function phoneDigits(phone: string) {
  return phone.replace(/\D/g, '');
}

export function isValidPhone(phone: string) {
  const digits = phoneDigits(phone);
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidDevotee(devotee: { name: string; phone: string }) {
  return devotee.name.trim().length > 0 && isValidPhone(devotee.phone);
}

function pad2(value: number) {
  return String(value).padStart(2, '0');
}

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key: string) {
  if (!DATE_KEY_RE.test(key)) return null;
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function formatDateKey(key: string, language: Language) {
  const date = parseDateKey(key);
  if (!date) return key;
  const months = language === 'kn' ? KN_MONTHS : EN_MONTHS;
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

function cleanText(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function cleanDevoteeInput(input: DevoteeInput): DevoteeInput {
  const dob = cleanText(input.dob, 10);
  return {
    name: cleanText(input.name, 80),
    phone: cleanText(input.phone, 24),
    dob: DATE_KEY_RE.test(dob) && parseDateKey(dob) ? dob : '',
    nakshatra: cleanText(input.nakshatra, 60),
    rashi: cleanText(input.rashi, 60),
    gotra: cleanText(input.gotra, 60),
  };
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  instantPuja: boolean;
  prasadaDelivery: boolean;
  deliveryAddress: string;
  date: string | null;
  devotees: Devotee[];
  needsDate: boolean;
  canBuy: boolean;
  hydrated: boolean;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItems: (items: CartItem[]) => void;
  increase: (templeSlug: string, poojaId: string) => void;
  decrease: (templeSlug: string, poojaId: string) => void;
  remove: (templeSlug: string, poojaId: string) => void;
  setInstantPuja: (value: boolean) => void;
  setPrasadaDelivery: (value: boolean) => void;
  setDeliveryAddress: (value: string) => void;
  setDate: (value: string | null) => void;
  clearCart: () => void;
  addDevotee: (input: DevoteeInput) => void;
  updateDevotee: (id: string, input: DevoteeInput) => void;
  removeDevotee: (id: string) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function buildCartWhatsAppMessage(
  items: CartItem[],
  instantPuja: boolean,
  prasadaDelivery: boolean,
  date: string | null,
  devotees: Devotee[],
  language: Language,
  catalog: Temple[] = fallbackTemples,
  charges: { optionCharge: number; serviceCharge: number; expressCharge?: number; prasadamCharge?: number } = { optionCharge: defaultSettings.optionCharge, serviceCharge: defaultSettings.serviceCharge },
  deliveryAddress = '',
) {
  const expressCharge = charges.expressCharge ?? charges.optionCharge;
  const prasadamCharge = charges.prasadamCharge ?? charges.optionCharge;
  const serviceCharge = charges.serviceCharge;
  const kn = language === 'kn';
  const lines: string[] = [
    kn
      ? 'ನಮಸ್ಕಾರ ಸಂಕಲ್ಪಸೇವಾ! ನಾನು ಈ ಕೆಳಗಿನ ದೇವಾಲಯ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಲು ಬಯಸುತ್ತೇನೆ:'
      : 'Namaste SankalpSeva! I would like to book the following temple poojas:',
    '',
  ];
  const groups = groupCartItemsByTemple(items, catalog);
  groups.forEach((group, groupIndex) => {
    if (groupIndex > 0) lines.push('');
    lines.push(`${groupIndex + 1}. ${getTempleName(group.temple, language)}`);
    for (const { item, pooja } of group.entries) {
      const price = getPoojaPrice(pooja);
      lines.push(`- ${getPoojaName(pooja, language)} x ${item.qty} (${formatINR(price)} × ${item.qty} = ${formatINR(price * item.qty)})`);
    }
  });
  lines.push('');
  const extraCharge = (instantPuja ? expressCharge : 0) + (prasadaDelivery ? prasadamCharge : 0);
  const totalExtra = extraCharge + serviceCharge;
  const poojaSubtotal = groups.reduce((total, group) => total + group.entries.reduce((sum, { item, pooja }) => sum + item.qty * getPoojaPrice(pooja), 0), 0);
  lines.push(
    `${kn ? 'ಆದ್ಯತಾ ಸಂಕಲ್ಪ ಸೇವೆ' : 'Express Sankalpa'}: ${
      instantPuja ? (kn ? `ಹೌದು (+ ${formatINR(expressCharge)})` : `Yes (+ ${formatINR(expressCharge)})`) : kn ? 'ಇಲ್ಲ' : 'No'
    }`,
  );
  lines.push(
    `${kn ? 'ಪವಿತ್ರ ಪ್ರಸಾದ ವಿತರಣೆ' : 'Sacred Prasadam Delivery'}: ${
      prasadaDelivery ? (kn ? `ಹೌದು (+ ${formatINR(prasadamCharge)})` : `Yes (+ ${formatINR(prasadamCharge)})`) : kn ? 'ಇಲ್ಲ' : 'No'
    }`,
  );
  if (prasadaDelivery && deliveryAddress.trim()) {
    lines.push(`${kn ? 'ವಿತರಣಾ ವಿಳಾಸ' : 'Delivery Address'}: ${deliveryAddress.trim()}`);
  }
  if (instantPuja && date) {
    lines.push(`${kn ? 'ಪೂಜೆ ದಿನಾಂಕ' : 'Pooja Date'}: ${formatDateKey(date, language)}`);
  }
  lines.push(`${kn ? 'ಸೇವಾ ಸಂಯೋಜನಾ ಶುಲ್ಕ' : 'Seva Coordination Fee'}: ${formatINR(serviceCharge)}`);
  lines.push(`${kn ? 'ಒಟ್ಟು ಹೆಚ್ಚುವರಿ ಶುಲ್ಕ' : 'Total Extra Charges'}: ${formatINR(totalExtra)}`);
  lines.push(`${kn ? 'ಸೇವಾ ಉಪಮೊತ್ತ' : 'Seva subtotal'}: ${formatINR(poojaSubtotal)}`);
  lines.push(`${kn ? 'ಒಟ್ಟು ಮೊತ್ತ' : 'Total payable'}: ${formatINR(poojaSubtotal + totalExtra)}`);
  const validDevotees = devotees.filter((devotee) => isValidDevotee(devotee));
  if (validDevotees.length > 0) {
    lines.push('');
    lines.push(kn ? 'ಭಕ್ತರ ವಿವರಗಳು:' : 'Devotee Details:');
    validDevotees.forEach((devotee, devoteeIndex) => {
      const parts: string[] = [];
      parts.push(`${kn ? 'ಹೆಸರು' : 'Name'}: ${devotee.name.trim()}`);
      parts.push(`${kn ? 'ಫೋನ್ ಸಂಖ್ಯೆ' : 'Phone'}: ${devotee.phone.trim()}`);
      if (devotee.dob) parts.push(`${kn ? 'ಹುಟ್ಟು ದಿನಾಂಕ' : 'Date of Birth'}: ${formatDateKey(devotee.dob, language)}`);
      if (devotee.nakshatra) parts.push(`${kn ? 'ನಕ್ಷತ್ರ' : 'Nakshatra'}: ${devotee.nakshatra.trim()}`);
      if (devotee.rashi) parts.push(`${kn ? 'ರಾಶಿ' : 'Rashi'}: ${devotee.rashi.trim()}`);
      if (devotee.gotra) parts.push(`${kn ? 'ಗೋತ್ರ' : 'Gotra'}: ${devotee.gotra.trim()}`);
      lines.push(`${devoteeIndex + 1}. ${parts.join(' | ')}`);
    });
  }
  return lines.join('\n');
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { temples, loading: dataLoading, source: dataSource } = useSiteData();
  const [items, setItems] = useState<CartItem[]>([]);
  const itemsRef = useRef<CartItem[]>([]);
  const [instantPuja, setInstantPuja] = useState(false);
  const [prasadaDelivery, setPrasadaDelivery] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [date, setDateState] = useState<string | null>(null);
  const [devotees, setDevotees] = useState<Devotee[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const restoreCart = () => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const saved = (raw ? JSON.parse(raw) : {}) as Partial<{
          items: CartItem[];
          instantPuja: boolean;
          prasadaDelivery: boolean;
          deliveryAddress: string;
          date: string | null;
          devotees: Devotee[];
        }>;
        const clean = Array.isArray(saved.items) ? cleanCartItems(saved.items, fallbackTemples, true) : [];
        itemsRef.current = clean;
        setItems(clean);
        setInstantPuja(saved.instantPuja === true);
        setPrasadaDelivery(saved.prasadaDelivery === true);
        setDeliveryAddress(typeof saved.deliveryAddress === 'string' ? saved.deliveryAddress.slice(0, 400) : '');
        setDateState(typeof saved.date === 'string' && parseDateKey(saved.date) ? saved.date : null);
        if (Array.isArray(saved.devotees)) {
          const cleanDevotees = saved.devotees
            .filter((entry) => entry && typeof entry === 'object' && typeof entry.name === 'string' && typeof entry.phone === 'string' && isValidDevotee(entry))
            .slice(0, MAX_DEVOTEES)
            .map((entry, devoteeIndex) => {
              const cleaned = cleanDevoteeInput({
                name: entry.name,
                phone: entry.phone,
                dob: typeof entry.dob === 'string' ? entry.dob : '',
                nakshatra: typeof entry.nakshatra === 'string' ? entry.nakshatra : '',
                rashi: typeof entry.rashi === 'string' ? entry.rashi : '',
                gotra: typeof entry.gotra === 'string' ? entry.gotra : '',
              });
              return { ...cleaned, id: typeof entry.id === 'string' && entry.id ? entry.id : `dev-${devoteeIndex + 1}` };
            });
          setDevotees(cleanDevotees);
        } else setDevotees([]);
      } catch {
        /* ignore malformed storage */
      }
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restoreCart();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) restoreCart();
    };
    restoreCart();
    setHydrated(true);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  // Once the live catalogue is available, drop any stored items whose temple or pooja no longer exists.
  useEffect(() => {
    if (!hydrated || dataLoading || dataSource === 'error') return;
    const valid = cleanCartItems(itemsRef.current, temples, false);
    if (valid.length !== itemsRef.current.length) {
      itemsRef.current = valid;
      setItems(valid);
    }
  }, [hydrated, dataLoading, dataSource, temples]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, instantPuja, prasadaDelivery, deliveryAddress, date, devotees }));
    } catch {
      /* ignore storage failures */
    }
  }, [hydrated, items, instantPuja, prasadaDelivery, deliveryAddress, date, devotees]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  // Save item changes immediately so navigating away cannot discard a recent addition.
  const updateItems = (update: (current: CartItem[]) => CartItem[]) => {
    const next = update(itemsRef.current);
    itemsRef.current = next;
    setItems(next);
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      const saved = stored ? JSON.parse(stored) : {};
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, items: next }));
    } catch {
      /* The in-memory cart remains available if storage is unavailable. */
    }
  };

  const addItems = (nextItems: CartItem[]) => {
    updateItems((current) => {
      const merged = current.map((item) => ({ ...item }));
      for (const next of nextItems) {
        if (next.qty < 1) continue;
        const existing = merged.find((item) => item.templeSlug === next.templeSlug && item.poojaId === next.poojaId);
        if (existing) existing.qty += next.qty;
        else merged.push({ ...next });
      }
      return merged;
    });
  };

  const increase = (templeSlug: string, poojaId: string) => {
    updateItems((current) => current.map((item) => (item.templeSlug === templeSlug && item.poojaId === poojaId ? { ...item, qty: item.qty + 1 } : item)));
  };

  const decrease = (templeSlug: string, poojaId: string) => {
    updateItems((current) => current.map((item) => (item.templeSlug === templeSlug && item.poojaId === poojaId ? { ...item, qty: Math.max(1, item.qty - 1) } : item)));
  };

  const remove = (templeSlug: string, poojaId: string) => {
    updateItems((current) => current.filter((item) => !(item.templeSlug === templeSlug && item.poojaId === poojaId)));
  };

  const clearCart = () => {
    updateItems(() => []);
    setInstantPuja(false);
    setPrasadaDelivery(false);
    setDeliveryAddress('');
    setDateState(null);
    setDevotees([]);
  };

  const setDate = (value: string | null) => {
    if (value === null) {
      setDateState(null);
      return;
    }
    if (parseDateKey(value)) setDateState(value);
  };

  const addDevotee = (input: DevoteeInput) => {
    const cleaned = cleanDevoteeInput(input);
    if (!isValidDevotee(cleaned)) return;
    const id = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setDevotees((current) => (current.length >= MAX_DEVOTEES ? current : [...current, { ...cleaned, id }]));
  };

  const updateDevotee = (id: string, input: DevoteeInput) => {
    const cleaned = cleanDevoteeInput(input);
    if (!isValidDevotee(cleaned)) return;
    setDevotees((current) => current.map((entry) => (entry.id === id ? { ...cleaned, id } : entry)));
  };

  const removeDevotee = (id: string) => {
    setDevotees((current) => current.filter((entry) => entry.id !== id));
  };

  const count = useMemo(() => items.reduce((total, item) => total + item.qty, 0), [items]);
  const needsDate = instantPuja;
  const todayKey = toDateKey(new Date());
  const hasValidDevotee = devotees.some((entry) => isValidDevotee(entry));
  const dateOk = !!date && date >= todayKey;
  const addressOk = !prasadaDelivery || deliveryAddress.trim().length > 0;
  const canBuy = items.length > 0 && hasValidDevotee && (!needsDate || dateOk) && addressOk;

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      instantPuja,
      prasadaDelivery,
      deliveryAddress,
      date,
      devotees,
      needsDate,
      canBuy,
      hydrated,
      isOpen,
      openCart,
      closeCart,
      addItems,
      increase,
      decrease,
      remove,
      setInstantPuja,
      setPrasadaDelivery,
      setDeliveryAddress,
      setDate,
      clearCart,
      addDevotee,
      updateDevotee,
      removeDevotee,
    }),
    [items, count, instantPuja, prasadaDelivery, deliveryAddress, date, devotees, needsDate, canBuy, hydrated, isOpen],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}

function PoojaCalendar({ date, onSelect }: { date: string | null; onSelect: (dateKey: string) => void }) {
  const { language } = useLanguage();
  const ui = copy[language];
  const now = new Date();
  const todayKey = toDateKey(now);
  const [editing, setEditing] = useState(!date);
  const [view, setView] = useState(() => {
    const initial = (date && parseDateKey(date)) || now;
    return { year: initial.getFullYear(), month: initial.getMonth() };
  });

  useEffect(() => {
    if (!date) setEditing(true);
  }, [date]);

  const monthNames = language === 'kn' ? KN_MONTHS : EN_MONTHS;
  const weekdays = language === 'kn' ? KN_WEEKDAYS : EN_WEEKDAYS;
  const firstWeekday = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const prevDisabled = view.year < now.getFullYear() || (view.year === now.getFullYear() && view.month <= now.getMonth());
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const goPrevMonth = () => {
    setView((current) => (current.month === 0 ? { year: current.year - 1, month: 11 } : { year: current.year, month: current.month - 1 }));
  };
  const goNextMonth = () => {
    setView((current) => (current.month === 11 ? { year: current.year + 1, month: 0 } : { year: current.year, month: current.month + 1 }));
  };

  if (date && !editing) {
    return (
      <div
        data-testid="pooja-date-selected"
        className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#e8cfa1] bg-white px-3.5 py-2.5 shadow-sm"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#ffefcf] text-[#b8600f]">
            <CalendarDays size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9a7445]">{ui.dateTitle}</p>
            <p className="truncate text-sm font-bold text-[#3a2716]">{formatDateKey(date, language)}</p>
          </div>
        </div>
        <button
          type="button"
          data-testid="pooja-date-change"
          onClick={() => {
            const parsed = parseDateKey(date);
            if (parsed) setView({ year: parsed.getFullYear(), month: parsed.getMonth() });
            setEditing(true);
          }}
          className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-[#e3b25a] bg-[#fff7e8] px-3 py-1 text-xs font-bold text-[#a4520b] transition hover:bg-[#ffefcf]"
        >
          <Pencil size={12} aria-hidden="true" />
          {ui.dateChange}
        </button>
      </div>
    );
  }

  return (
    <div data-testid="pooja-calendar" className="rounded-2xl border border-[#f0d5a6] bg-white p-3.5 shadow-[0_5px_16px_rgba(120,75,15,.07)] sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[#3f2f20]">
          <CalendarDays size={16} className="shrink-0 text-saffron" aria-hidden="true" />
          <span className="truncate">{ui.dateTitle}</span>
          <span className="text-[#c2410c]" aria-hidden="true">*</span>
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={goPrevMonth}
            disabled={prevDisabled}
            aria-label={ui.prevMonth}
            data-testid="cal-prev"
            className="grid h-10 w-10 place-items-center rounded-lg border border-[#ead8b8] bg-[#fffaf1] text-[#8a5a1f] transition hover:border-[#e3b25a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label={ui.nextMonth}
            data-testid="cal-next"
            className="grid h-10 w-10 place-items-center rounded-lg border border-[#ead8b8] bg-[#fffaf1] text-[#8a5a1f] transition hover:border-[#e3b25a] hover:text-saffron"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      {!date && <p className="mt-2 text-[11px] font-semibold leading-snug text-[#c2410c]">{ui.dateRequired}</p>}
      <p data-testid="cal-month" aria-live="polite" className="mt-2.5 text-center text-sm font-bold text-[#8a5a1f]">
        {`${monthNames[view.month]} ${view.year}`}
      </p>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wide text-[#a08d76]">
        {weekdays.map((weekday) => (
          <span key={weekday} className="py-1">{weekday}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, cellIndex) => {
          if (day === null) return <span key={`blank-${cellIndex}`} aria-hidden="true" />;
          const dateKey = `${view.year}-${pad2(view.month + 1)}-${pad2(day)}`;
          const dayDisabled = dateKey < todayKey;
          const selected = date === dateKey;
          return (
            <button
              key={dateKey}
              type="button"
              disabled={dayDisabled}
              onClick={() => {
                onSelect(dateKey);
                setEditing(false);
              }}
              aria-label={`${ui.selectDate} ${formatDateKey(dateKey, language)}`}
              aria-pressed={selected}
              data-testid="cal-day"
              data-date={dateKey}
              className={`grid h-10 place-items-center rounded-lg text-xs font-bold transition ${
                selected
                  ? 'bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] text-white shadow-md shadow-orange-200/70'
                  : dayDisabled
                    ? 'cursor-not-allowed text-[#cdbfae]'
                    : `text-[#4a3a29] hover:bg-[#fff1d9] hover:text-saffron ${dateKey === todayKey ? 'ring-1 ring-[#e3b25a]' : ''}`
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
      <p data-testid="pooja-date-selected" aria-live="polite" className="mt-2.5 rounded-xl bg-[#fffaf1] px-3 py-2 text-center text-xs font-semibold text-[#6b5844]">
        {date ? `${ui.dateSelected}: ${formatDateKey(date, language)}` : ui.dateNone}
      </p>
    </div>
  );
}

function DevoteeModal({
  editing,
  onClose,
  onCloseCart,
  onSave,
}: {
  editing: Devotee | null;
  onClose: () => void;
  onCloseCart: () => void;
  onSave: (input: DevoteeInput) => void;
}) {
  const { language } = useLanguage();
  const ui = copy[language];
  const [name, setName] = useState(editing?.name ?? '');
  const [phone, setPhone] = useState(editing?.phone ?? '');
  const [dob, setDob] = useState(editing?.dob ?? '');
  const [nakshatra, setNakshatra] = useState(editing?.nakshatra ?? '');
  const [rashi, setRashi] = useState(editing?.rashi ?? '');
  const [gotra, setGotra] = useState(editing?.gotra ?? '');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const todayKey = toDateKey(new Date());

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};
    if (!name.trim()) nextErrors.name = ui.errName;
    if (!isValidPhone(phone)) nextErrors.phone = ui.errPhone;
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) return;
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      dob: DATE_KEY_RE.test(dob) && parseDateKey(dob) ? dob : '',
      nakshatra: nakshatra.trim(),
      rashi: rashi.trim(),
      gotra: gotra.trim(),
    });
  };

  const inputClass = (invalid: boolean) =>
    `h-11 w-full rounded-xl border bg-white px-3 text-base text-ink outline-none transition placeholder:text-[#a3947f] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50 sm:text-sm ${
      invalid ? 'border-[#d0664a]' : 'border-[#eadcc4]'
    }`;

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label={ui.closeModal}
        onClick={onClose}
        className="absolute inset-0 h-full w-full bg-[#1f1a17]/55 backdrop-blur-[2px]"
      />
      <div
        id="devotee-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="devotee-modal-title"
        data-testid="devotee-modal"
        className="relative flex max-h-[92vh] w-full max-w-[520px] flex-col overflow-hidden rounded-[22px] border border-[#ecd9b8] bg-[#fffaf2] shadow-[0_22px_60px_rgba(60,35,5,.32)]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#f0e1c8] bg-[#fff5e2] px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#ffefcf] text-[#c06a12]">
              <UserRound size={18} aria-hidden="true" />
            </span>
            <h2 id="devotee-modal-title" className="truncate font-serif text-lg font-bold leading-tight text-[#3f2f20] sm:text-xl">
              {editing ? ui.modalTitleEdit : ui.modalTitleAdd}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeModal}
            data-testid="devotee-close"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#ead8b8] bg-white text-[#6d5740] transition hover:border-[#e3b25a] hover:text-saffron"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4 sm:px-5">
            <p className="rounded-xl bg-[#fff7e8] px-3 py-2 text-xs leading-relaxed text-[#7a5a2e]">{ui.requiredNote}</p>

            <div>
              <label htmlFor="devotee-name" className="mb-1.5 block text-xs font-bold text-[#5b4a36]">
                {ui.nameLabel} <span className="text-[#c2410c]" aria-hidden="true">*</span>
              </label>
              <input
                id="devotee-name"
                name="name"
                data-testid="devotee-input-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (errors.name) setErrors((current) => ({ ...current, name: undefined }));
                }}
                placeholder={ui.namePlaceholder}
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? 'devotee-name-error' : undefined}
                className={inputClass(!!errors.name)}
              />
              {errors.name && (
                <p id="devotee-name-error" data-testid="devotee-name-error" role="alert" className="mt-1 text-[11px] font-semibold text-[#c2410c]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="devotee-phone" className="mb-1.5 block text-xs font-bold text-[#5b4a36]">
                {ui.phoneLabel} <span className="text-[#c2410c]" aria-hidden="true">*</span>
              </label>
              <input
                id="devotee-phone"
                name="phone"
                data-testid="devotee-input-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  if (errors.phone) setErrors((current) => ({ ...current, phone: undefined }));
                }}
                placeholder={ui.phonePlaceholder}
                aria-required="true"
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? 'devotee-phone-error' : undefined}
                className={inputClass(!!errors.phone)}
              />
              {errors.phone && (
                <p id="devotee-phone-error" data-testid="devotee-phone-error" role="alert" className="mt-1 text-[11px] font-semibold text-[#c2410c]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="devotee-dob" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5b4a36]">
                  {ui.dobLabel}{' '}
                  <span className="rounded-full bg-[#f3eadb] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#8a6a3f]">{ui.optionalTag}</span>
                </label>
                <input
                  id="devotee-dob"
                  name="dob"
                  data-testid="devotee-input-dob"
                  type="date"
                  max={todayKey}
                  value={dob}
                  onChange={(event) => setDob(event.target.value)}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label htmlFor="devotee-nakshatra" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5b4a36]">
                  {ui.nakshatraLabel}{' '}
                  <span className="rounded-full bg-[#f3eadb] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#8a6a3f]">{ui.optionalTag}</span>
                </label>
                <input
                  id="devotee-nakshatra"
                  name="nakshatra"
                  data-testid="devotee-input-nakshatra"
                  type="text"
                  value={nakshatra}
                  onChange={(event) => setNakshatra(event.target.value)}
                  placeholder={ui.nakshatraPlaceholder}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label htmlFor="devotee-rashi" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5b4a36]">
                  {ui.rashiLabel}{' '}
                  <span className="rounded-full bg-[#f3eadb] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#8a6a3f]">{ui.optionalTag}</span>
                </label>
                <input
                  id="devotee-rashi"
                  name="rashi"
                  data-testid="devotee-input-rashi"
                  type="text"
                  value={rashi}
                  onChange={(event) => setRashi(event.target.value)}
                  placeholder={ui.rashiPlaceholder}
                  className={inputClass(false)}
                />
              </div>
              <div>
                <label htmlFor="devotee-gotra" className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5b4a36]">
                  {ui.gotraLabel}{' '}
                  <span className="rounded-full bg-[#f3eadb] px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#8a6a3f]">{ui.optionalTag}</span>
                </label>
                <input
                  id="devotee-gotra"
                  name="gotra"
                  data-testid="devotee-input-gotra"
                  type="text"
                  value={gotra}
                  onChange={(event) => setGotra(event.target.value)}
                  placeholder={ui.gotraPlaceholder}
                  className={inputClass(false)}
                />
              </div>
            </div>
            <KundaliHelperLink variant="compact" returnTo="temple-sevas" onNavigate={() => { onClose(); onCloseCart(); }} />
          </div>

          <div className="flex flex-col gap-2 border-t border-[#f0e1c8] bg-[#fffdf8] px-4 py-3.5 min-[340px]:flex-row sm:px-5">
            <button
              type="button"
              onClick={onClose}
              data-testid="devotee-cancel"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#e6d4b6] bg-white px-4 py-2.5 text-sm font-bold text-[#6d5740] shadow-sm transition hover:border-[#e3b25a] hover:text-saffron min-[340px]:flex-1"
            >
              {ui.cancel}
            </button>
            <button
              type="submit"
              data-testid="devotee-save"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-300/60 transition hover:brightness-105 active:scale-[.99] min-[340px]:flex-[1.5]"
            >
              <UserPlus size={16} aria-hidden="true" />
              {editing ? ui.saveChanges : ui.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CartDrawer() {
  const { language } = useLanguage();
  const cart = useCart();
  const { temples, settings } = useSiteData();
  const ui = copy[language];
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!cart.isOpen) {
      setFormOpen(false);
      setEditingId(null);
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (formOpen) {
          setFormOpen(false);
          setEditingId(null);
        } else {
          cart.closeCart();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [cart.isOpen, formOpen]);

  const cartEnabled = settings.enableCart !== false;
  if (!cart.isOpen || !cartEnabled) return null;

  const whatsappEnabled = settings.enableWhatsappBooking !== false;
  const optionCharge = settings.optionCharge;
  const expressCharge = settings.expressSankalpaCharge ?? optionCharge;
  const prasadamCharge = settings.prasadamDeliveryCharge ?? optionCharge;
  const serviceCharge = settings.serviceCharge;
  const whatsappNumber = (settings.whatsappNumber || defaultSettings.whatsappNumber).replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    buildCartWhatsAppMessage(
      cart.items,
      cart.instantPuja,
      cart.prasadaDelivery,
      cart.date,
      cart.devotees,
      language,
      temples,
      { optionCharge, serviceCharge, expressCharge, prasadamCharge },
      cart.deliveryAddress,
    ),
  )}`;
  const extraCharge = (cart.instantPuja ? expressCharge : 0) + (cart.prasadaDelivery ? prasadamCharge : 0);
  const totalExtra = extraCharge + serviceCharge;
  const templeGroups = groupCartItemsByTemple(cart.items, temples);
  const poojaSubtotal = templeGroups.reduce((total, group) => total + group.entries.reduce((sum, { item, pooja }) => sum + item.qty * getPoojaPrice(pooja), 0), 0);
  const grandTotal = poojaSubtotal + totalExtra;
  const editingDevotee = editingId ? cart.devotees.find((entry) => entry.id === editingId) ?? null : null;
  const todayKey = toDateKey(new Date());
  const missingDate = cart.needsDate && !(cart.date && cart.date >= todayKey);
  const missingAddress = cart.prasadaDelivery && !cart.deliveryAddress.trim();
  const missingDevotee = !cart.devotees.some((entry) => isValidDevotee(entry));
  const missingHints: string[] = [];
  if (missingDevotee) missingHints.push(ui.hintDevotee);
  if (missingDate) missingHints.push(ui.hintDate);
  if (missingAddress) missingHints.push(ui.hintAddress);
  const footerHint = cart.items.length > 0 && missingHints.length > 0 ? `${ui.hintPrefix}${missingHints.join(ui.hintJoin)}` : '';

  const openAddDevotee = () => {
    setEditingId(null);
    setFormOpen(true);
  };
  const openEditDevotee = (id: string) => {
    setEditingId(id);
    setFormOpen(true);
  };
  const closeDevoteeModal = () => {
    setFormOpen(false);
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-[80]">
      <button type="button" aria-label={ui.closeCart} onClick={cart.closeCart} className="absolute inset-0 h-full w-full bg-[#1f1a17]/50 backdrop-blur-[2px]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={ui.cartTitle}
        className="absolute inset-y-0 right-0 flex h-full w-full max-w-[460px] flex-col border-l border-[#e8d5b3] bg-[#faf6ef] shadow-[-16px_0_48px_rgba(75,45,18,.22)]"
      >
        <div aria-hidden="true" className="h-1 w-full shrink-0 bg-gradient-to-r from-[#f5b856] via-[#d97706] to-[#f5b856]" />
        <div className="flex items-center gap-2 border-b border-[#f0e0c6] bg-gradient-to-br from-[#fffaf0] to-[#fff1d8] px-3.5 py-3 [padding-top:max(0.75rem,env(safe-area-inset-top))] sm:gap-3 sm:px-4 sm:py-3.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#f0d5a4] bg-white text-[#c2650e] shadow-sm sm:h-10 sm:w-10 sm:rounded-2xl">
            <ShoppingCart size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h2 className="truncate font-serif text-base font-bold leading-tight text-[#3a2716] sm:text-xl">{ui.cartTitle}</h2>
              {cart.count > 0 && <span className="shrink-0 rounded-full bg-[#e67300] px-2 py-0.5 text-[11px] font-bold leading-none text-white">{cart.count}</span>}
            </div>
            {cart.items.length > 0 && (
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#8a6e4c]">{ui.cartSubtitle(templeGroups.length)}</p>
            )}
          </div>
          {cart.items.length > 0 && (
            <button
              type="button"
              onClick={cart.clearCart}
              aria-label={ui.clearCartAria}
              data-testid="clear-cart"
              className="shrink-0 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#a4522a] transition hover:bg-[#ffebe2] hover:text-[#8c3515]"
            >
              {ui.clearCart}
            </button>
          )}
          <button type="button" onClick={cart.closeCart} aria-label={ui.closeCart} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e7d4b3] bg-white text-[#6e5a44] transition hover:border-[#d99b42] hover:text-saffron">
            <X size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto px-3.5 py-3.5 sm:px-4 sm:py-4">
          {cart.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e3c48f] bg-white px-5 py-12 text-center shadow-sm">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[#f0d5a4] bg-[#fff5e2] text-[#c2650e]"><ShoppingCart size={24} aria-hidden="true" /></span>
              <p className="mt-4 font-serif text-lg font-bold text-[#3a2716]">{ui.empty}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#7c6a56]">{ui.emptyHint}</p>
            </div>
          ) : (
            <>
              <div data-testid="cart-groups" className="space-y-3">
                {templeGroups.map(({ temple, entries }) => {
                  const templeName = getTempleName(temple, language);
                  return (
                    <section
                      key={temple.slug}
                      data-testid="cart-temple-group"
                      data-temple={temple.slug}
                      aria-labelledby={`cart-temple-${temple.slug}`}
                      className="overflow-hidden rounded-2xl border border-[#ebd9ba] bg-white shadow-sm"
                    >
                      <div className="flex items-center gap-2 border-b border-[#f5ecdd] bg-[#fff8eb] px-3.5 py-2.5">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#ffefcf] text-[#b8600f]"><Landmark size={14} aria-hidden="true" /></span>
                        <h3 id={`cart-temple-${temple.slug}`} data-testid="cart-temple-name" className="min-w-0 break-words text-xs font-bold leading-snug tracking-[.02em] text-[#7c450d] sm:text-[13px]">
                          {templeName}
                        </h3>
                      </div>
                      <ul className="divide-y divide-[#f5ecdd]">
                        {entries.map(({ item, pooja }) => {
                          const poojaName = getPoojaName(pooja, language);
                          const poojaPrice = getPoojaPrice(pooja);
                          const key = `${item.templeSlug}:${item.poojaId}`;
                          return (
                            <li key={key} data-testid="cart-item" data-temple={item.templeSlug} data-pooja={item.poojaId} className="px-3.5 py-3">
                              <div className="flex items-start justify-between gap-2.5">
                                <h4 className="min-w-0 text-[13px] font-bold leading-snug text-[#3a2716] sm:text-sm">{poojaName}</h4>
                                <span className="shrink-0 whitespace-nowrap text-sm font-extrabold text-[#8c4b11]">{formatINR(poojaPrice * item.qty)}</span>
                              </div>
                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-medium text-[#8a755c]">{formatINR(poojaPrice)} {ui.each}</span>
                                <div className="flex items-center gap-1.5">
                                  <div className="inline-flex items-center rounded-full border border-[#ead9bc] bg-[#fffaf2] p-0.5">
                                    <button type="button" onClick={() => cart.decrease(item.templeSlug, item.poojaId)} disabled={item.qty <= 1} aria-label={`${ui.decrease} ${poojaName}`} className="grid h-7 w-7 place-items-center rounded-full text-[#8a5a1f] transition hover:bg-[#ffefcf] disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8">
                                      <Minus size={14} aria-hidden="true" />
                                    </button>
                                    <span aria-live="polite" className="min-w-6 text-center text-xs font-bold text-[#3a2716]">{item.qty}</span>
                                    <button type="button" onClick={() => cart.increase(item.templeSlug, item.poojaId)} aria-label={`${ui.increase} ${poojaName}`} className="grid h-7 w-7 place-items-center rounded-full bg-[#fff0d4] text-[#9a500c] transition hover:bg-[#ffe5b5] sm:h-8 sm:w-8">
                                      <Plus size={14} aria-hidden="true" />
                                    </button>
                                  </div>
                                  <button type="button" onClick={() => cart.remove(item.templeSlug, item.poojaId)} aria-label={`${ui.remove} ${poojaName}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#b36c4e] transition hover:bg-[#fff0ea] hover:text-[#c2410c]">
                                    <Trash2 size={15} aria-hidden="true" />
                                  </button>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })}
              </div>

              <section aria-labelledby="enhance-seva-heading" className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <h3 id="enhance-seva-heading" className="text-[11px] font-bold uppercase tracking-wider text-[#9a7445]">{ui.addonsTitle}</h3>
                  <span className="rounded-full bg-[#f1e6d2] px-2 py-0.5 text-[10px] font-semibold text-[#7d6548]">{ui.optionalTag}</span>
                </div>

                <label className={`block cursor-pointer rounded-2xl border p-3 transition ${cart.instantPuja ? 'border-[#e3a847] bg-gradient-to-br from-[#fffaf0] to-[#fff1d4] shadow-sm' : 'border-[#ebd9ba] bg-white hover:border-[#e3be7d]'}`}>
                  <input type="checkbox" data-testid="opt-instant" checked={cart.instantPuja} onChange={(event) => cart.setInstantPuja(event.target.checked)} className="sr-only" />
                  <div className="flex items-start gap-2.5">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${cart.instantPuja ? 'bg-[#ffefd0] text-[#b85a08]' : 'bg-[#f4eee3] text-[#8a755c]'}`}>
                      <Zap size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3a2716] sm:text-[13px]">{ui.instantPuja}</span>
                        <span data-testid="opt-instant-price" className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold transition ${cart.instantPuja ? 'bg-[#e67300] text-white' : 'bg-[#fff2d9] text-[#8f4c0c]'}`}>+{formatINR(expressCharge)}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#78634d]">{ui.instantPujaDesc}</p>
                    </div>
                    <span aria-hidden="true" className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${cart.instantPuja ? 'border-[#d97706] bg-[#d97706] text-white' : 'border-[#d3c1a5] bg-white'}`}>
                      {cart.instantPuja && <Check size={12} strokeWidth={3} />}
                    </span>
                  </div>
                </label>

                {cart.needsDate && <PoojaCalendar date={cart.date} onSelect={(value) => cart.setDate(value)} />}

                <label className={`block cursor-pointer rounded-2xl border p-3 transition ${cart.prasadaDelivery ? 'border-[#e3a847] bg-gradient-to-br from-[#fffaf0] to-[#fff1d4] shadow-sm' : 'border-[#ebd9ba] bg-white hover:border-[#e3be7d]'}`}>
                  <input type="checkbox" data-testid="opt-prasada" checked={cart.prasadaDelivery} onChange={(event) => cart.setPrasadaDelivery(event.target.checked)} className="sr-only" />
                  <div className="flex items-start gap-2.5">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition ${cart.prasadaDelivery ? 'bg-[#ffefd0] text-[#b85a08]' : 'bg-[#f4eee3] text-[#8a755c]'}`}>
                      <Package size={17} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#3a2716] sm:text-[13px]">{ui.prasada}</span>
                        <span data-testid="opt-prasada-price" className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold transition ${cart.prasadaDelivery ? 'bg-[#e67300] text-white' : 'bg-[#fff2d9] text-[#8f4c0c]'}`}>+{formatINR(prasadamCharge)}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#78634d]">{ui.prasadaDesc}</p>
                    </div>
                    <span aria-hidden="true" className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition ${cart.prasadaDelivery ? 'border-[#d97706] bg-[#d97706] text-white' : 'border-[#d3c1a5] bg-white'}`}>
                      {cart.prasadaDelivery && <Check size={12} strokeWidth={3} />}
                    </span>
                  </div>
                </label>

                {cart.prasadaDelivery && (
                  <div data-testid="prasada-address-box" className="rounded-2xl border border-[#e8cfa1] bg-white p-3 shadow-sm">
                    <label htmlFor="prasada-address" className="mb-1.5 block text-xs font-bold text-[#4c3927]">
                      {ui.prasadaAddressTitle} <span className="text-[#c2410c]" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="prasada-address"
                      data-testid="prasada-address-input"
                      rows={2}
                      maxLength={400}
                      value={cart.deliveryAddress}
                      onChange={(event) => cart.setDeliveryAddress(event.target.value)}
                      placeholder={ui.prasadaAddressPlaceholder}
                      className="w-full resize-y rounded-xl border border-[#e3d2b6] bg-[#fffdf9] p-2.5 text-base text-ink outline-none placeholder:text-[#a3947f] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50 sm:text-sm"
                    />
                    {!cart.deliveryAddress.trim() && (
                      <p className="mt-1.5 text-[11px] font-semibold text-[#c2410c]">{ui.prasadaAddressRequired}</p>
                    )}
                  </div>
                )}
              </section>

              <section aria-labelledby="devotee-details-heading" data-testid="devotee-section" className="rounded-2xl border border-[#ebd9ba] bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#ffefcf] text-[#b8600f]"><Users size={16} aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <h3 id="devotee-details-heading" className="text-xs font-bold leading-tight text-[#3a2716] sm:text-sm">
                        {ui.devoteesTitle} <span className="text-[#c2410c]" aria-hidden="true">*</span>
                      </h3>
                      <p className="mt-0.5 truncate text-[11px] text-[#7c6a56]">{ui.devoteesShortSub}</p>
                    </div>
                  </div>
                  <span data-testid="devotee-count" className="shrink-0 rounded-full bg-[#fff5e2] px-2 py-0.5 text-[10px] font-bold text-[#8a5a1f] ring-1 ring-[#f0d5a6]">
                    {cart.devotees.length}/{MAX_DEVOTEES}
                  </span>
                </div>

                {cart.devotees.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {cart.devotees.map((person, index) => (
                      <li key={person.id} data-testid="devotee-card" data-devotee-id={person.id} className="rounded-xl border border-[#f0e1c8] bg-[#fffaf2] p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#b07a2a]">{ui.person} {index + 1}</p>
                            <h4 data-testid="devotee-name" className="break-words text-sm font-bold leading-snug text-[#3f2f20]">{person.name}</h4>
                            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#5c4a36]">
                              <Phone size={12} className="shrink-0 text-saffron" aria-hidden="true" />
                              <span data-testid="devotee-phone" className="break-all">{person.phone}</span>
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditDevotee(person.id)}
                              aria-label={`${ui.editDevotee} ${person.name}`}
                              data-testid="devotee-edit"
                              className="grid h-9 w-9 place-items-center rounded-lg border border-[#ead8b8] bg-white text-[#8a5a1f] transition hover:border-[#e3b25a] hover:text-saffron"
                            >
                              <Pencil size={14} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => cart.removeDevotee(person.id)}
                              aria-label={`${ui.removeDevotee} ${person.name}`}
                              data-testid="devotee-remove"
                              className="grid h-9 w-9 place-items-center rounded-lg text-[#b0684a] transition hover:bg-[#fff0ea] hover:text-[#c2410c]"
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        {(person.dob || person.nakshatra || person.rashi || person.gotra) && (
                          <dl data-testid="devotee-optional" className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#f0e1c8] pt-2 text-[11px] leading-snug text-[#7a6a57]">
                            {person.dob && <div><dt className="inline font-bold text-[#8a6a3f]">{ui.dobLabel}: </dt><dd className="inline">{formatDateKey(person.dob, language)}</dd></div>}
                            {person.nakshatra && <div><dt className="inline font-bold text-[#8a6a3f]">{ui.nakshatraLabel}: </dt><dd className="inline">{person.nakshatra}</dd></div>}
                            {person.rashi && <div><dt className="inline font-bold text-[#8a6a3f]">{ui.rashiLabel}: </dt><dd className="inline">{person.rashi}</dd></div>}
                            {person.gotra && <div><dt className="inline font-bold text-[#8a6a3f]">{ui.gotraLabel}: </dt><dd className="inline">{person.gotra}</dd></div>}
                          </dl>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={openAddDevotee}
                  disabled={cart.devotees.length >= MAX_DEVOTEES}
                  data-testid="devotee-add"
                  className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e3b25a] bg-[#fff7e8] px-4 py-2 text-xs font-bold text-[#a4520b] transition hover:bg-[#ffefcf] disabled:cursor-not-allowed disabled:border-[#ead8b8] disabled:bg-[#faf3e7] disabled:text-[#b3a493] sm:text-sm"
                >
                  <UserPlus size={15} aria-hidden="true" />
                  {cart.devotees.length === 0 ? ui.addDevotee : ui.addAnother}
                </button>
                {cart.devotees.length >= MAX_DEVOTEES && (
                  <p data-testid="devotee-max-note" className="mt-2 text-center text-[11px] font-semibold text-[#a4550e]">{ui.maxDevotees}</p>
                )}
              </section>

              <div data-testid="charges-card" className="rounded-2xl border border-[#ebd9ba] bg-white p-3.5 shadow-sm">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#9a7445]">{ui.chargesTitle}</h3>
                <dl className="mt-2.5 space-y-1.5 text-xs text-[#63513e]">
                  <div data-testid="charge-subtotal" className="flex items-center justify-between gap-3"><dt>{ui.poojaSubtotal}</dt><dd className="font-semibold text-[#3a2716]">{formatINR(poojaSubtotal)}</dd></div>
                  {cart.instantPuja && (
                    <div data-testid="charge-instant" className="flex items-start justify-between gap-3">
                      <dt>{ui.instantPuja}</dt>
                      <dd className="shrink-0 font-semibold text-[#3a2716]">+{formatINR(expressCharge)}</dd>
                    </div>
                  )}
                  {cart.prasadaDelivery && (
                    <div data-testid="charge-prasada" className="flex items-start justify-between gap-3">
                      <dt>{ui.prasada}</dt>
                      <dd className="shrink-0 font-semibold text-[#3a2716]">+{formatINR(prasadamCharge)}</dd>
                    </div>
                  )}
                  <div data-testid="charge-service" className="flex items-center justify-between gap-3">
                    <dt>{ui.serviceCharge}</dt>
                    <dd className="shrink-0 font-semibold text-[#3a2716]">{formatINR(serviceCharge)}</dd>
                  </div>
                  <div data-testid="charge-order-total" className="mt-1.5 flex items-center justify-between gap-3 border-t border-dashed border-[#e8d5b3] pt-2 text-sm font-extrabold text-[#7c450d]">
                    <dt>{ui.orderTotal}</dt>
                    <dd data-testid="charge-total">{formatINR(grandTotal)}</dd>
                  </div>
                </dl>
              </div>
            </>
          )}
        </div>

        <div className="border-t border-[#eedec3] bg-[#fffaf1] px-4 py-3.5 [padding-bottom:max(0.875rem,env(safe-area-inset-bottom))]">
          {cart.items.length > 0 && (
            <div className="mb-2.5 flex items-baseline justify-between gap-3">
              <span className="text-xs font-medium text-[#7c6a56]">{ui.itemsSelected(cart.count)}</span>
              <div className="shrink-0 text-right">
                <span className="mr-1.5 text-[11px] font-medium text-[#8a7052]">{ui.orderTotal}</span>
                <span data-testid="footer-total" className="text-lg font-extrabold leading-none text-[#7c450d]">{formatINR(grandTotal)}</span>
              </div>
            </div>
          )}
          {footerHint && (
            <p data-testid="buy-hint" className="mb-2 text-center text-[11px] font-semibold leading-snug text-[#b45309]">{footerHint}</p>
          )}
          {cart.canBuy && whatsappEnabled ? (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" data-testid="buy-link" className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#25b864] to-[#188e4b] px-5 text-sm font-bold leading-tight text-white shadow-md shadow-green-200/70 transition hover:brightness-105 active:scale-[.99]">
              <MessageCircle size={18} aria-hidden="true" /> {ui.buy}
            </a>
          ) : (
            <button type="button" disabled data-testid="buy-disabled" className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#9ec9b0] px-5 text-sm font-bold leading-tight text-white">
              <MessageCircle size={18} aria-hidden="true" /> {ui.buy}
            </button>
          )}
        </div>
      </aside>

      {formOpen && (
        <DevoteeModal
          key={editingDevotee?.id ?? 'new'}
          editing={editingDevotee}
          onClose={closeDevoteeModal}
          onCloseCart={cart.closeCart}
          onSave={(input) => {
            if (editingDevotee) cart.updateDevotee(editingDevotee.id, input);
            else cart.addDevotee(input);
            closeDevoteeModal();
          }}
        />
      )}
    </div>
  );
}
