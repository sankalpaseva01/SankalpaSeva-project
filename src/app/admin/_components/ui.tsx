'use client';

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X, XCircle } from 'lucide-react';
import type { MediaRow } from '../../../lib/supabase/database.types';

/* -------------------------------------------------------------------------- */
/* Toasts                                                                     */
/* -------------------------------------------------------------------------- */

type ToastKind = 'success' | 'error' | 'info';
type ToastItem = { id: number; kind: ToastKind; message: string };
export type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);
  const remove = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const push = useCallback((kind: ToastKind, message: string) => {
    const id = ++idRef.current;
    setToasts((list) => [...list.slice(-3), { id, kind, message }]);
    window.setTimeout(() => remove(id), kind === 'error' ? 8000 : 4500);
  }, [remove]);
  const api = useMemo<ToastApi>(() => ({
    success: (message) => push('success', message),
    error: (message) => push('error', message),
    info: (message) => push('info', message),
  }), [push]);

  return <ToastContext.Provider value={api}>
    {children}
    <div aria-live="polite" className="pointer-events-none fixed inset-x-3 bottom-3 z-[220] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[380px]">
      {toasts.map((toast) => {
        const Icon = toast.kind === 'success' ? CheckCircle2 : toast.kind === 'error' ? XCircle : Info;
        const tone = toast.kind === 'success'
          ? 'border-[#b7dcc2] bg-[#f2fbf4] text-[#1f5a35]'
          : toast.kind === 'error'
            ? 'border-[#f0b9b2] bg-[#fff5f4] text-[#8f1f15]'
            : 'border-[#ecd39f] bg-[#fffaf0] text-[#6b4a22]';
        return <div key={toast.id} role={toast.kind === 'error' ? 'alert' : 'status'} data-testid="admin-toast" data-kind={toast.kind}
          className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-sm font-semibold leading-snug shadow-[0_14px_38px_rgba(60,35,10,.22)] ${tone}`}>
          <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1 break-words">{toast.message}</p>
          <button type="button" aria-label="Dismiss notification" onClick={() => remove(toast.id)} className="-mr-1 -mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg opacity-70 transition hover:bg-black/5 hover:opacity-100">
            <X size={15} aria-hidden="true" />
          </button>
        </div>;
      })}
    </div>
  </ToastContext.Provider>;
}

/* -------------------------------------------------------------------------- */
/* Buttons                                                                    */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'dark';
export type ButtonSize = 'sm' | 'md' | 'icon';

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] text-white shadow-md shadow-orange-200/60 hover:brightness-105',
  secondary: 'border border-[#e6d3b3] bg-white text-[#5a4630] shadow-sm hover:border-[#e0b062] hover:text-[#a4550e]',
  danger: 'border border-[#f0c0ba] bg-[#fff6f5] text-[#a3261a] shadow-sm hover:border-[#e0948c] hover:bg-[#ffece9]',
  ghost: 'text-[#7a5a33] hover:bg-[#fff1d9] hover:text-[#a4550e]',
  dark: 'bg-[#1f1a17] text-[#fff7e8] shadow-md shadow-[#1f1a17]/20 hover:bg-[#332a23]',
};

const sizeClass: Record<ButtonSize, string> = {
  sm: 'min-h-10 gap-1.5 px-3 py-2 text-xs',
  md: 'min-h-11 gap-2 px-4 py-2.5 text-sm',
  icon: 'h-9 w-9 justify-center p-0',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = '') {
  return `inline-flex shrink-0 items-center justify-center rounded-xl font-bold leading-tight transition active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${variantClass[variant]} ${sizeClass[size]} ${className}`;
}

export function Button({ variant = 'primary', size = 'md', busy = false, className = '', children, disabled, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant; size?: ButtonSize; busy?: boolean;
}) {
  return <button {...rest} type={type} disabled={disabled || busy} className={buttonClasses(variant, size, className)}>
    {busy && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}{children}
  </button>;
}

/* -------------------------------------------------------------------------- */
/* Modal                                                                      */
/* -------------------------------------------------------------------------- */

export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md', testId = 'admin-modal' }: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  testId?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  const width = size === 'sm' ? 'max-w-md' : size === 'lg' ? 'max-w-3xl' : size === 'xl' ? 'max-w-5xl' : 'max-w-2xl';

  return <div className="fixed inset-0 z-[150] flex items-end justify-center sm:items-center sm:p-5">
    <button type="button" aria-label="Close dialog" tabIndex={-1} onClick={onClose} className="absolute inset-0 cursor-default bg-[#1f1a17]/55 backdrop-blur-[2px]" />
    <div role="dialog" aria-modal="true" aria-label={title} data-testid={testId}
      className={`relative flex max-h-[94dvh] w-full ${width} flex-col overflow-hidden rounded-t-[24px] border border-[#ecd9b8] bg-[#fffaf2] shadow-[0_24px_70px_rgba(40,22,4,.35)] sm:max-h-[90dvh] sm:rounded-[24px]`}>
      <div className="flex items-start gap-3 border-b border-[#f0e1c8] bg-gradient-to-r from-[#fffdf8] to-[#fdf5e6] px-5 py-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <h2 data-testid="admin-modal-title" className="font-serif text-xl font-bold leading-tight text-[#3f2f20]">{title}</h2>
          {subtitle && <p className="mt-1 text-xs leading-relaxed text-[#8a7a68] sm:text-sm">{subtitle}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Close dialog" data-testid="admin-modal-close"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#ead8b8] bg-white text-[#6d5740] transition hover:border-saffron hover:text-saffron">
          <X size={17} aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      {footer && <div className="flex flex-col-reverse gap-2 border-t border-[#f0e1c8] bg-[#fffdf8] px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">{footer}</div>}
    </div>
  </div>;
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', busy = false, onConfirm, onCancel }: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return <Modal open={open} onClose={() => { if (!busy) onCancel(); }} title={title} size="sm" testId="admin-confirm"
    footer={<>
      <Button variant="secondary" onClick={onCancel} disabled={busy} data-testid="admin-confirm-no">Cancel</Button>
      <Button variant="danger" onClick={onConfirm} busy={busy} data-testid="admin-confirm-yes">{confirmLabel}</Button>
    </>}>
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#fff0ee] text-[#b42318]"><AlertTriangle size={19} aria-hidden="true" /></span>
      <p className="pt-1 text-sm leading-relaxed text-[#5b4a36]">{message}</p>
    </div>
  </Modal>;
}

/* -------------------------------------------------------------------------- */
/* Form controls                                                              */
/* -------------------------------------------------------------------------- */

export const inputBase = 'min-h-11 w-full rounded-xl border bg-white px-3 py-2.5 text-base text-[#2b2119] shadow-sm outline-none transition placeholder:text-[#b3a491] focus:border-[#e3b25a] focus:ring-2 focus:ring-[#ffd69b]/50 disabled:cursor-not-allowed disabled:bg-[#f7f1e6] disabled:text-[#9a8c7c] sm:text-sm';
export const inputOk = 'border-[#e6d6bc] hover:border-[#d8bf98]';
export const inputError = 'border-[#e3a29b] bg-[#fff8f7] focus:border-[#c0392b] focus:ring-[#f6c9c3]/60';

export function TextInput({ invalid = false, className = '', ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...rest} aria-invalid={invalid || undefined} className={`${inputBase} ${invalid ? inputError : inputOk} ${className}`} />;
}

export function TextArea({ invalid = false, className = '', rows = 3, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return <textarea {...rest} rows={rows} aria-invalid={invalid || undefined} className={`${inputBase} ${invalid ? inputError : inputOk} ${className} resize-y leading-relaxed`} />;
}

export function Select({ invalid = false, className = '', children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return <select {...rest} aria-invalid={invalid || undefined} className={`${inputBase} ${invalid ? inputError : inputOk} ${className} cursor-pointer pr-8`}>{children}</select>;
}

export function Field({ label, htmlFor, hint, error, required = false, children, className = '' }: {
  label: string; htmlFor?: string; hint?: string; error?: string; required?: boolean; children: ReactNode; className?: string;
}) {
  return <div className={className}>
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-bold uppercase tracking-[.08em] text-[#7a5a33]">
      {label}{required && <span className="ml-0.5 text-[#b42318]" aria-hidden="true">*</span>}
    </label>
    {children}
    {hint && !error && <p className="mt-1 text-[11px] leading-relaxed text-[#93806b]">{hint}</p>}
    {error && <p role="alert" className="mt-1 text-xs font-semibold leading-snug text-[#b42318]">{error}</p>}
  </div>;
}

export function FormSection({ title, description, children, className = '' }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-[#f0e1c8] bg-white/70 p-4 sm:p-5 ${className}`}>
    <h3 className="text-xs font-extrabold uppercase tracking-[.12em] text-[#a4661a]">{title}</h3>
    {description && <p className="mt-1 text-[11px] leading-relaxed text-[#93806b]">{description}</p>}
    <div className="mt-3.5">{children}</div>
  </section>;
}

export function Toggle({ checked, onChange, label, hint, disabled = false, testId }: {
  checked: boolean; onChange: (next: boolean) => void; label: string; hint?: string; disabled?: boolean; testId?: string;
}) {
  return <div className={`flex items-start gap-3 rounded-xl border border-[#f0e1c8] bg-white px-3.5 py-3 ${disabled ? 'opacity-60' : ''}`}>
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} data-testid={testId}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? 'bg-gradient-to-r from-[#ff9a2b] to-[#ff7a00]' : 'bg-[#e2d5c2]'}`}>
      <span aria-hidden="true" className={`inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow transition ${checked ? 'translate-x-[23px]' : 'translate-x-[3px]'}`} />
    </button>
    <div className="min-w-0">
      <p className="text-sm font-bold leading-snug text-[#3f2f20]">{label}</p>
      {hint && <p className="mt-0.5 text-[11px] leading-relaxed text-[#8a7a68]">{hint}</p>}
    </div>
  </div>;
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'gold'; children: ReactNode }) {
  const tones: Record<string, string> = {
    neutral: 'bg-[#f6efe3] text-[#6b5a48] ring-[#eadbc3]',
    success: 'bg-[#eefaf1] text-[#1f6b3c] ring-[#bfe3cb]',
    warning: 'bg-[#fff5e0] text-[#9a5a12] ring-[#f3d49c]',
    danger: 'bg-[#fff0ee] text-[#a3261a] ring-[#f3c1bb]',
    info: 'bg-[#eef4ff] text-[#2d4f9a] ring-[#c6d6f5]',
    gold: 'bg-[#fff7df] text-[#8a5a00] ring-[#f0dca6]',
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.08em] ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

export function EmptyState({ icon, title, message, action }: { icon: ReactNode; title: string; message: string; action?: ReactNode }) {
  return <div data-testid="admin-empty" className="rounded-2xl border border-dashed border-[#e3c48f] bg-white/70 px-5 py-12 text-center">
    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1d6] text-[#c47a1c]">{icon}</span>
    <h3 className="mt-3 font-serif text-lg font-bold text-[#3f2f20]">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-[#7a6a57]">{message}</p>
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>;
}

export function ErrorBanner({ message, onRetry, busy = false }: { message: string; onRetry?: () => void; busy?: boolean }) {
  return <div role="alert" data-testid="admin-error-banner" className="flex flex-col gap-2 rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-4 py-3 text-sm text-[#8f1f15] sm:flex-row sm:items-center sm:justify-between">
    <p className="min-w-0 flex-1 break-words font-semibold"><span className="font-extrabold">Something went wrong.</span> {message}</p>
    {onRetry && <Button variant="secondary" size="sm" onClick={onRetry} busy={busy}>Try again</Button>}
  </div>;
}

/** Accepts a typed URL/path and offers a shortcut to pick an uploaded Media Library image. */
export function ImageUrlControl({ id, value, onChange, media, invalid = false, placeholder = '/images/... or https://...' }: {
  id: string; value: string; onChange: (next: string) => void; media?: MediaRow[]; invalid?: boolean; placeholder?: string;
}) {
  const library = (media || []).filter((item) => item.url);
  return <div className="space-y-2.5">
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <TextInput id={id} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} invalid={invalid} className="min-w-0 flex-1" />
      <div className="shrink-0">
        {value.trim() && <span className="flex h-12 w-full items-center justify-center overflow-hidden rounded-xl border border-[#ead8b8] bg-[#fbf3e5] sm:w-20"><img src={value} alt="" className="h-full w-full object-cover" /></span>}
      </div>
    </div>
    {library.length > 0 && <Select aria-label="Choose from Media Library" value="" onChange={(event) => { if (event.target.value) onChange(event.target.value); }} className="text-xs">
      <option value="">Choose from Media Library…</option>
      {library.map((item) => <option key={item.id} value={item.url}>{item.file_name} — {item.folder === 'seed' ? 'bundled' : item.folder}</option>)}
    </Select>}
  </div>;
}

/** Small pill-shaped summary used by module headers. */
export function CountPill({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full border border-[#eadbc3] bg-white px-2.5 py-1 text-xs font-bold text-[#6b5a48]">{children}</span>;
}

/** Copy text with a graceful fallback for browsers without the async clipboard API. */
export async function copyText(value: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Shared loading skeleton for module lists. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return <div aria-busy="true" aria-label="Loading" className="space-y-3">
    {Array.from({ length: rows }, (_, index) => <div key={index} className="flex items-center gap-4 rounded-2xl border border-[#f0e1c8] bg-white p-4">
      <div className="h-16 w-16 shrink-0 animate-pulse rounded-xl bg-[#f3e7d4]" />
      <div className="min-w-0 flex-1 space-y-2"><div className="h-4 w-1/3 animate-pulse rounded bg-[#f1e3cd]" /><div className="h-3 w-2/3 animate-pulse rounded bg-[#f7ecdc]" /></div>
    </div>)}
  </div>;
}
