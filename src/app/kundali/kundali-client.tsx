'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../site-chrome';
import { useLanguage } from '../language-provider';
import { calculateKundali, type BirthDetails, type KundaliResult } from '../../lib/kundali-engine';
import { kt, type KundaliLabel } from '../../lib/kundali-i18n';
import { formatLocationLabel, type KundaliLocation } from '../../lib/kundali-locations';
import { KundaliDashboard } from '../kundali-dashboard';
import LocationPicker from './location-picker';

type SavedProfile = { id: string; input: BirthDetails };
const storageKey = 'sankalpseva-kundali-profiles-v1';
const field = 'min-h-11 w-full rounded-xl border border-[#dfcaa8] bg-white px-3 py-2 text-[#3e2e1c] outline-none focus:border-[#bd751b] focus:ring-2 focus:ring-[#efd59f]';
const card = 'rounded-2xl border border-[#ead7b7] bg-white/90 p-4 shadow-sm sm:p-6';
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ba6b14] to-[#974900] px-5 py-3 font-bold text-white shadow-sm transition hover:brightness-110';
const blank: BirthDetails = { name:'', gender:'other', date:'', time:'12:00', unknownTime:false, place:'', latitude:0, longitude:0, timezone:'Asia/Kolkata', style:'south' };

export default function KundaliClient() {
 const { language } = useLanguage();
 const t = (k: KundaliLabel) => kt(k,language);
 const [input,setInput] = useState<BirthDetails>(blank);
 const [manual,setManual] = useState(false);
 const [lat,setLat] = useState('');
 const [lng,setLng] = useState('');
 const [query,setQuery] = useState('');
 const [selected,setSelected] = useState<KundaliLocation|null>(null);
 const [error,setError] = useState('');
 const [result,setResult] = useState<{input:BirthDetails; result:KundaliResult}|null>(null);
 const [profiles,setProfiles] = useState<SavedProfile[]>([]);
 const [saveStatus,setSaveStatus] = useState<'saved'|'saveError'|''>('');
 const [today,setToday] = useState('');
 const [returnTo,setReturnTo] = useState<'online-pujas'|'pandit-booking'|'temple-sevas'|null>(null);
 const resultRef = useRef<HTMLDivElement>(null);

 useEffect(() => {
   const now = new Date();
   setToday([now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'));
   const param = new URLSearchParams(window.location.search).get('return');
   if (param === 'online-pujas' || param === 'pandit-booking' || param === 'temple-sevas') setReturnTo(param);
   try {
     const data: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
     if (Array.isArray(data)) setProfiles(data.filter(p => p && typeof p.id === 'string' && p.input && typeof p.input.date === 'string'));
   } catch { /* A missing or unavailable local store starts with no profiles. */ }
 }, []);

 function update<K extends keyof BirthDetails>(key: K, value: BirthDetails[K]) { setInput(p => ({...p,[key]:value})); }

 function handleSelectLocation(loc: KundaliLocation | null) {
   setSelected(loc);
   setError('');
   if (loc && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
     setLat(String(loc.latitude));
     setLng(String(loc.longitude));
   }
 }

 function handleClearLocation() {
   setQuery('');
   setSelected(null);
   setLat('');
   setLng('');
   setError('');
 }

 function submit(e: FormEvent<HTMLFormElement>) {
   e.preventDefault();
   setError('');
   if (!manual && !selected) { setError(t('selectPlace')); return; }
   const hasSelectedCoords = Boolean(selected && Number.isFinite(selected.latitude) && Number.isFinite(selected.longitude));
   if (!manual && !hasSelectedCoords) { setError(t('coordsUnavailable')); return; }
   if (manual && (!lat.trim() || !lng.trim())) { setError(t('invalid')); return; }

   const details: BirthDetails = {
     ...input,
     name: input.name.trim(),
     place: manual ? (query.trim() || `${lat.trim()}, ${lng.trim()}`) : formatLocationLabel(selected!),
     latitude: manual ? Number(lat) : (selected!.latitude as number),
     longitude: manual ? Number(lng) : (selected!.longitude as number),
     timezone: manual ? input.timezone.trim() : (selected!.timezone || 'Asia/Kolkata'),
     time: input.unknownTime ? '12:00' : input.time,
     ...(manual ? {} : {
       pinCode: selected!.pinCode,
       district: selected!.district || undefined,
       state: selected!.state || undefined,
       locality: selected!.locality || undefined,
     }),
   };
   try {
     if (!details.name || (today && details.date > today)) throw new Error();
     const calculated = calculateKundali(details);
     setResult({input:details,result:calculated}); setSaveStatus('');
     window.setTimeout(() => resultRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),50);
   } catch { setError(t('invalid')); }
 }

 function persist(next: SavedProfile[]) {
   try { localStorage.setItem(storageKey,JSON.stringify(next)); setProfiles(next); return true; }
   catch { setSaveStatus('saveError'); return false; }
 }

 function save() {
   if (!result) return;
   const id = JSON.stringify([result.input.name,result.input.date,result.input.time,result.input.latitude,result.input.longitude,result.input.timezone]);
   const next = [{id,input:result.input},...profiles.filter(p => p.id !== id)].slice(0,30);
   if (persist(next)) setSaveStatus('saved');
 }

 function load(p: SavedProfile) {
   try {
     const calculated = calculateKundali(p.input);
     setInput(p.input);
     setLat(String(p.input.latitude));
     setLng(String(p.input.longitude));
     setQuery(p.input.place);
     setManual(false);
     setSelected({
       id: `saved:${p.id}`,
       name: p.input.place.split(',')[0].trim() || p.input.place,
       locality: p.input.locality,
       district: p.input.district || '',
       state: p.input.state || '',
       pinCode: p.input.pinCode,
       latitude: p.input.latitude,
       longitude: p.input.longitude,
       timezone: p.input.timezone || 'Asia/Kolkata',
       source: 'offline',
     });
     setResult({input:p.input,result:calculated}); setError(''); setSaveStatus('');
     window.setTimeout(() => resultRef.current?.scrollIntoView({behavior:'smooth'}),50);
   } catch { setError(t('invalid')); }
 }

 return <div className="min-h-screen bg-[#fcf6eb] text-[#3e2e1c]">
   <div className="kundali-no-print"><SiteHeader/></div>
   <main className="mx-auto max-w-[1100px] px-3 py-5 sm:px-6 lg:py-9">
     <div className="kundali-no-print">
       <section className="mb-5 overflow-hidden rounded-3xl border border-[#e9c98c] bg-gradient-to-br from-[#fff9e8] via-[#ffedc6] to-[#f4d397] p-5 shadow-sm sm:p-8">
         <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#dcb56d] bg-[#fff9e9] px-3 py-1 text-xs font-bold text-[#825015]"><Sparkles size={15}/> {language === 'kn' ? 'ಸಂಕಲ್ಪಸೇವಾ' : 'SankalpSeva'}</div>
         <h1 className="font-serif text-3xl font-bold text-[#4b2d12] sm:text-4xl">{t('title')}</h1>
         <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#694e2d] sm:text-base">{t('intro')}</p>
       </section>
       <section className={card}>
         <h2 className="mb-4 font-serif text-xl font-bold">{t('details')}</h2>
         <form onSubmit={submit} className="space-y-4">
           <div className="grid gap-4 sm:grid-cols-2">
             <label className="space-y-1 text-sm font-semibold"><span>{t('name')} *</span><input className={field} required maxLength={100} autoComplete="name" value={input.name} onChange={e => update('name',e.target.value)}/></label>
             <label className="space-y-1 text-sm font-semibold"><span>{t('gender')}</span>
               <select className={field} value={input.gender} onChange={e => update('gender',e.target.value as BirthDetails['gender'])}>
                 {(['male','female','other'] as const).map(g => <option key={g} value={g}>{t(g)}</option>)}
               </select>
             </label>
             <label className="space-y-1 text-sm font-semibold"><span>{t('date')} *</span><input className={field} type="date" required min="1800-01-01" max={today || '2050-12-31'} value={input.date} onChange={e => update('date',e.target.value)}/></label>
             <div className="space-y-1">
               <label className="block text-sm font-semibold"><span>{t('time')} *</span><input className={field} type="time" required disabled={input.unknownTime} value={input.unknownTime ? '12:00' : input.time} onChange={e => update('time',e.target.value)}/></label>
               <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={input.unknownTime} onChange={e => update('unknownTime',e.target.checked)} className="accent-[#a95409]"/>{t('unknown')}</label>
               {input.unknownTime && <p className="text-xs text-[#805b2b]">{t('unknownNote')}</p>}
             </div>
           </div>

           <div className="space-y-2">
             <LocationPicker
               language={language}
               query={query}
               selected={selected}
               manual={manual}
               onQueryChange={setQuery}
               onSelect={handleSelectLocation}
               onClear={handleClearLocation}
               manualLat={lat}
               manualLng={lng}
               onManualCoords={(nextLat, nextLng) => {
                 setLat(String(nextLat));
                 setLng(String(nextLng));
               }}
             />
             <label className="flex items-center gap-2 text-sm">
               <input
                 type="checkbox"
                 className="accent-[#a95409]"
                 checked={manual}
                 onChange={e => {
                   const checked = e.target.checked;
                   setManual(checked);
                   if (checked && selected && Number.isFinite(selected.latitude) && Number.isFinite(selected.longitude)) {
                     setLat(String(selected.latitude));
                     setLng(String(selected.longitude));
                   }
                 }}
               />
               {t('manual')}
             </label>
             <p className="text-xs text-[#80694e]">{t('approx')}</p>
             {manual && <div className="mt-2 grid gap-3 sm:grid-cols-3">
               <label className="space-y-1 text-sm font-semibold">{t('latitude')}<input type="number" step="any" min="-89.9" max="89.9" required className={field} value={lat} onChange={e => setLat(e.target.value)}/></label>
               <label className="space-y-1 text-sm font-semibold">{t('longitude')}<input type="number" step="any" min="-180" max="180" required className={field} value={lng} onChange={e => setLng(e.target.value)}/></label>
               <label className="space-y-1 text-sm font-semibold">{t('timezone')}<input required className={field} value={input.timezone} onChange={e => update('timezone',e.target.value)}/></label>
             </div>}
           </div>

           <fieldset><legend className="mb-2 text-sm font-semibold">{t('style')}</legend>
             <div className="flex flex-wrap gap-3">{(['south','north'] as const).map(s => <label key={s} className={'flex items-center gap-2 rounded-xl border px-4 py-2 text-sm ' + (input.style === s ? 'border-[#b77320] bg-[#fff0d3]' : 'border-[#e5d5bc] bg-white')}>
               <input type="radio" name="chart-style" checked={input.style === s} onChange={() => update('style',s)} className="accent-[#a95409]"/>{t(s)}</label>)}</div>
           </fieldset>
           {error && <p role="alert" className="rounded-xl bg-[#fff0e5] p-3 text-sm font-semibold text-[#8c4016]">{error}</p>}
           <button type="submit" className={primary}><Sparkles size={18}/>{t('generate')}</button>
         </form>
       </section>
       {profiles.length > 0 && <section className={card + ' mt-4'}>
         <h2 className="font-serif text-lg font-bold">{t('profiles')}</h2>
         <div className="mt-2 space-y-2">{profiles.map(p => <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fff5e4] p-3">
           <span className="text-sm font-semibold">
             {p.input.name} · {p.input.date}
             {p.input.pinCode ? <span className="ml-2 rounded bg-white px-1.5 py-0.5 font-mono text-xs text-[#8a4d0e] ring-1 ring-[#e5c997]">{p.input.pinCode}</span> : null}
           </span>
           <div className="flex gap-2"><button type="button" className="rounded-lg border border-[#d6b881] bg-white px-3 py-1 text-sm" onClick={() => load(p)}>{t('load')}</button>
           <button type="button" className="rounded-lg border border-[#d6b881] bg-white px-3 py-1 text-sm" onClick={() => persist(profiles.filter(x => x.id !== p.id))}><Trash2 size={14} className="mr-1 inline"/>{t('remove')}</button></div>
         </div>)}</div>
       </section>}
     </div>
     {result && <div ref={resultRef} className="scroll-mt-4"><KundaliDashboard key={JSON.stringify(result.input)} result={result.result} input={result.input} language={language} onSave={save} saveMessage={saveStatus ? t(saveStatus) : ''} returnTo={returnTo}/></div>}
   </main>
   <div className="kundali-no-print"><SiteFooter/></div>
 </div>;
}
