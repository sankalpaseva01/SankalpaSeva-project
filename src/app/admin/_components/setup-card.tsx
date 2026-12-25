'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, Database, KeyRound, RefreshCw, Terminal } from 'lucide-react';
import { buttonClasses } from './ui';

const steps = [
  {
    icon: Database,
    title: 'Create a free Supabase project',
    body: 'Sign in at supabase.com/dashboard, create a project, then open SQL Editor → New query and run supabase/schema.sql followed by supabase/seed.sql from this repository.',
  },
  {
    icon: KeyRound,
    title: 'Add your keys to .env.local',
    body: 'Copy .env.example to .env.local, paste the Project URL and anon/public key from Project Settings → API, then restart npm run dev.',
  },
  {
    icon: Terminal,
    title: 'Create your admin account',
    body: 'In Authentication → Users add an email + password user, then run the bootstrap SQL at the end of schema.sql to add that user to public.admin_users.',
  },
  {
    icon: RefreshCw,
    title: 'Reload this page and sign in',
    body: 'Once the environment variables are loaded, this screen is replaced by the sign-in form. Open pages and the public site then update live from Supabase.',
  },
];

export default function AdminSetupCard({ onReload }: { onReload?: () => void }) {
  return <main data-testid="admin-setup" className="relative min-h-screen overflow-hidden bg-[#fbf4e8] px-3 py-8 sm:px-6 sm:py-12">
    <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#ffdca8]/50 blur-3xl" />
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#f7d79b]/40 blur-3xl" />
    <div className="relative mx-auto w-full max-w-3xl">
      <div className="flex flex-col items-center text-center">
        <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={84} height={84} priority className="h-20 w-20 object-contain drop-shadow-[0_6px_14px_rgba(200,120,20,.18)]" />
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#ecd39f] bg-white/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[.14em] text-[#a4661a]">
          <Database size={13} aria-hidden="true" />Admin setup required
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#2b1f14] sm:text-4xl">Connect Supabase to open the admin panel</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#6b5a48] sm:text-base">
          The admin dashboard and live website content are powered by Supabase. The public site is still showing its built-in content while the database is not configured.
        </p>
      </div>

      <ol className="mt-7 space-y-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return <li key={step.title} className="flex items-start gap-3.5 rounded-2xl border border-[#f0e1c8] bg-white/85 p-4 shadow-[0_8px_22px_rgba(120,75,15,.06)] sm:gap-4 sm:p-5">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#c47a1c]">
              <Icon size={20} aria-hidden="true" />
              <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#1f1a17] text-[10px] font-bold text-white ring-2 ring-white">{index + 1}</span>
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-snug text-[#3f2f20] sm:text-base">{step.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6b5a48] sm:text-sm">{step.body}</p>
            </div>
          </li>;
        })}
      </ol>

      <div className="mt-4 rounded-2xl border border-[#1f1a17]/10 bg-[#1f1a17] p-4 text-[#f6e7cf] shadow-[0_14px_34px_rgba(31,26,23,.22)] sm:p-5">
        <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[#e6b567]">.env.local</p>
        <pre className="mt-2 overflow-x-auto text-[11px] leading-relaxed text-[#fdf3e1] sm:text-xs">{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key`}</pre>
        <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#cbb595]"><CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#7fd39a]" aria-hidden="true" />Use only the anon/public key in the browser. Never paste a service_role key into a NEXT_PUBLIC_ variable.</p>
      </div>

      <div className="mt-6 flex flex-col-reverse items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
        <Link href="/" className={buttonClasses('secondary')}><ArrowLeft size={16} aria-hidden="true" />Back to site</Link>
        {onReload
          ? <button type="button" onClick={onReload} className={buttonClasses('primary')} data-testid="admin-setup-reload"><RefreshCw size={16} aria-hidden="true" />I have configured .env.local — reload</button>
          : <Link href="/admin" className={buttonClasses('primary')}>Go to Admin<ArrowRight size={16} aria-hidden="true" /></Link>}
      </div>
    </div>
  </main>;
}
