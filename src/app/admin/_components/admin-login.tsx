'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, LogIn, ShieldCheck, UserX } from 'lucide-react';
import { isSupabaseConfigured } from '../../../lib/supabase/client';
import { fetchAdminIdentity, signInAdmin, signOutAdmin, type AdminIdentity } from '../../../lib/supabase/services';
import AdminSetupCard from '../_components/setup-card';
import { Button, Field, TextInput, buttonClasses } from '../_components/ui';
import { isValidEmail } from '../_components/validation';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [existing, setExisting] = useState<AdminIdentity | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;
    setChecking(true);
    fetchAdminIdentity()
      .then((identity) => {
        if (cancelled) return;
        if (identity?.isAdmin) {
          router.replace('/admin');
          return;
        }
        if (identity) setExisting(identity);
      })
      .catch(() => { /* network/auth errors are reported when the form is submitted */ })
      .finally(() => { if (!cancelled) setChecking(false); });
    return () => { cancelled = true; };
  }, [router]);

  if (!isSupabaseConfigured) {
    return <AdminSetupCard onReload={() => window.location.reload()} />;
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { email?: string; password?: string; form?: string } = {};
    if (!email.trim()) nextErrors.email = 'Enter your email address.';
    else if (!isValidEmail(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Enter your password.';
    if (nextErrors.email || nextErrors.password) {
      setErrors(nextErrors);
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const identity = await signInAdmin(email, password);
      if (!identity.isAdmin) {
        setExisting(identity);
        setErrors({ form: `Signed in as ${identity.email}, but this account is not an administrator. Add it to the admin_users table (bootstrap SQL at the end of supabase/schema.sql) or sign in with an admin account.` });
        setBusy(false);
        return;
      }
      router.replace('/admin');
      router.refresh();
    } catch (cause) {
      setErrors({ form: cause instanceof Error ? cause.message : 'Sign in failed. Please try again.' });
      setBusy(false);
    }
  };

  const leaveExisting = async () => {
    setSigningOut(true);
    try {
      await signOutAdmin();
      setExisting(null);
      setErrors({});
      setPassword('');
    } finally {
      setSigningOut(false);
    }
  };

  return <main data-testid="admin-login-page" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#fbf4e8] px-3 py-10 sm:px-6">
    <div aria-hidden="true" className="mandala pointer-events-none absolute inset-0 opacity-70" />
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#ffdca8]/55 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-[#f7d79b]/45 blur-3xl" />

    <div className="relative w-full max-w-[470px]">
      <div className="overflow-hidden rounded-[28px] border border-[#ecd9b8] bg-[#fffaf2] shadow-[0_26px_70px_rgba(80,45,10,.2)]">
        <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-[#ffb347] via-[#ff7a00] to-[#ffb347]" />
        <div className="px-5 pb-7 pt-7 sm:px-8 sm:pb-8 sm:pt-8">
          <div className="flex flex-col items-center text-center">
            <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={76} height={76} priority className="h-[72px] w-[72px] object-contain drop-shadow-[0_6px_14px_rgba(200,120,20,.18)]" />
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#ecd39f] bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#a4661a]">
              <ShieldCheck size={13} aria-hidden="true" />Admin Studio
            </span>
            <h1 className="mt-3 font-serif text-[28px] font-bold leading-tight text-[#2b1f14] sm:text-3xl">Welcome back</h1>
            <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-[#6b5a48]">Sign in to manage temples, poojas, banners and everything shown on SankalpSeva.</p>
          </div>

          {existing && !existing.isAdmin && <div data-testid="admin-login-existing" className="mt-5 rounded-2xl border border-[#f0d9a8] bg-[#fff8e8] px-3.5 py-3 text-xs leading-relaxed text-[#7a4a12]">
            <p className="font-bold">You are signed in as {existing.email}, which is not an admin account.</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={leaveExisting} busy={signingOut} data-testid="admin-login-signout"><UserX size={14} aria-hidden="true" />Sign out of this account</Button>
              <span className="text-[11px] text-[#8a6a45]">or sign in below with an admin account.</span>
            </div>
          </div>}

          {errors.form && <div role="alert" data-testid="admin-login-error" className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#f0b9b2] bg-[#fff5f4] px-3.5 py-3 text-sm font-semibold leading-relaxed text-[#8f1f15]">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">{errors.form}</span>
          </div>}

          <form onSubmit={submit} noValidate aria-busy={busy || checking} className="mt-6 space-y-4">
            <Field label="Email address" htmlFor="admin-email" error={errors.email} required>
              <TextInput id="admin-email" data-testid="admin-login-email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email}
                onChange={(event) => { setEmail(event.target.value); if (errors.email || errors.form) setErrors((prev) => ({ ...prev, email: undefined, form: undefined })); }} invalid={Boolean(errors.email)} />
            </Field>

            <Field label="Password" htmlFor="admin-password" error={errors.password} required>
              <div className="relative">
                <TextInput id="admin-password" data-testid="admin-login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password}
                  onChange={(event) => { setPassword(event.target.value); if (errors.password || errors.form) setErrors((prev) => ({ ...prev, password: undefined, form: undefined })); }} invalid={Boolean(errors.password)} className="pr-12" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} data-testid="admin-login-show-password"
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#8a7864] transition hover:bg-[#fff1d9] hover:text-saffron">
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </Field>

            <Button type="submit" busy={busy} disabled={checking && !busy} data-testid="admin-login-submit" className="mt-1 min-h-12 w-full text-[15px]">
              {!busy && <LogIn size={17} aria-hidden="true" />}{busy ? 'Signing in…' : 'Sign in to Admin'}
            </Button>
          </form>

          <p className="mt-4 rounded-xl border border-dashed border-[#e6d3b3] bg-white/60 px-3.5 py-3 text-center text-[11px] leading-relaxed text-[#8a7a68]">
            Only accounts listed in the <code className="rounded bg-[#f6ecd9] px-1 py-0.5 font-semibold text-[#7a4a12]">admin_users</code> table can open the dashboard. Forgot your password? Reset it from Supabase Dashboard → Authentication → Users.
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 px-1">
        <Link href="/" className={buttonClasses('secondary', 'sm')}><ArrowLeft size={15} aria-hidden="true" />Back to SankalpSeva</Link>
        <span className="text-[11px] font-semibold text-[#8a7a68]">Secure admin access</span>
      </div>
    </div>
  </main>;
}
