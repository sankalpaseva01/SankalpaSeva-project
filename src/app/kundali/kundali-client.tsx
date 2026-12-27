'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { MapPin, Sparkles, Search, Trash2 } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../site-chrome';
import { useLanguage } from '../language-provider';
import { calculateKundali, type BirthDetails, type KundaliResult } from '../../lib/kundali-engine';
import { kt, type KundaliLabel } from '../../lib/kundali-i18n';
import { KundaliDashboard } from '../kundali-dashboard';
import cities from '../../data/indian-cities.json';

type City = typeof cities[number];
type SavedProfile = { id: string; input: BirthDetails };
const storageKey = 'sankalpseva-kundali-profiles-v1';
const field = 'min-h-11 w-full rounded-xl border border-[#dfcaa8] bg-white px-3 py-2 text-[#3e2e1c] outline-none focus:border-[#bd751b] focus:ring-2 focus:ring-[#efd59f]';
const card = 'rounded-2xl border border-[#ead7b7] bg-white/90 p-4 shadow-sm sm:p-6';
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ba6b14] to-[#974900] px-5 py-3 font-bold text-white shadow-sm transition hover:brightness-110';
const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim();
const cityLabel = (c: City) => [...new Set([c.name,c.district,c.state])].join(', ');
const aliases: Record<string,string> = { bangalore:'bengaluru', mangalore:'mangaluru', mysore:'mysuru', bombay:'mumbai', madras:'chennai', calcutta:'kolkata' };
const blank: BirthDetails = { name:'', gender:'other', date:'', time:'12:00', unknownTime:false, place:'', latitude:0, longitude:0, timezone:'Asia/Kolkata', style:'south' };

export default function KundaliClient() {
 const { language } = useLanguage();
 const t = (k: KundaliLabel) => kt(k,language);
 const [input,setInput] = useState<BirthDetails>(blank);
 const [manual,setManual] = useState(false);
 const [lat,setLat] = useState('');
 const [lng,setLng] = useState('');
 const [query,setQuery] = useState('');
 const [selected,setSelected] = useState<City|null>(null);
 const [showOptions,setShowOptions] = useState(false);
 const [highlight,setHighlight] = useState(-1);
 const [error,setError] = useState('');
 const [result,setResult] = useState<{input:BirthDetails; result:KundaliResult}|null>(null);
 const [profiles,setProfiles] = useState<SavedProfile[]>([]);
 const [saveStatus,setSaveStatus] = useState<'saved'|'saveError'|''>('');
 const [today,setToday] = useState('');
 const resultRef = useRef<HTMLDivElement>(null);
 useEffect(() => {
   const now = new Date();
   setToday([now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-'));
   try {
     const data: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
     if (Array.isArray(data)) setProfiles(data.filter(p => p && typeof p.id === 'string' && p.input && typeof p.input.date === 'string'));
   } catch { /* A missing or unavailable local store starts with no profiles. */ }
 }, []);
 const options = useMemo(() => {
   const q = normalize(query);
   if (q.length < 2 || selected) return [];
   const term = aliases[q] || q;
   return cities.filter(c => normalize(cityLabel(c)).includes(term)).slice(0,8);
 }, [query,selected]);
 function choose(c: City) {
   setSelected(c); setQuery(cityLabel(c)); setShowOptions(false); setHighlight(-1);
 }
 function update<K extends keyof BirthDetails>(key: K, value: BirthDetails[K]) { setInput(p => ({...p,[key]:value})); }
 function submit(e: FormEvent<HTMLFormElement>) {
   e.preventDefault();
   setError('');
   if (!manual && !selected) { setError(t('selectPlace')); return; }
   if (manual && (!lat.trim() || !lng.trim())) { setError(t('invalid')); return; }
   const details: BirthDetails = { ...input, name:input.name.trim(), place:manual ? query.trim() : cityLabel(selected!),
     latitude:manual ? Number(lat) : selected!.latitude, longitude:manual ? Number(lng) : selected!.longitude,
     timezone:manual ? input.timezone.trim() : selected!.timezone, time:input.unknownTime ? '12:00' : input.time };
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
     setInput(p.input); setManual(true); setLat(String(p.input.latitude)); setLng(String(p.input.longitude));
     setQuery(p.input.place); setSelected(null); setResult({input:p.input,result:calculated}); setError(''); setSaveStatus('');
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
           <div>
             <label className="mb-1 block text-sm font-semibold" htmlFor="kundali-place">{t('place')}</label>
             <div className="relative">
               <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-[#997348]"/>
               <input id="kundali-place" className={field + ' pl-9'} value={query} placeholder={t('search')} autoComplete="off"
                 role={manual ? undefined : 'combobox'} aria-expanded={!manual && showOptions && options.length > 0}
                 aria-controls={!manual && showOptions && options.length ? 'kundali-options' : undefined}
                 aria-activedescendant={highlight >= 0 ? 'kundali-option-' + highlight : undefined}
                 onFocus={() => setShowOptions(true)} onBlur={() => window.setTimeout(() => setShowOptions(false),150)}
                 onChange={e => {setQuery(e.target.value);setSelected(null);setHighlight(-1);setShowOptions(true);}}
                 onKeyDown={e => {
                   if (manual) return;
                   if (e.key === 'Escape') { setShowOptions(false); setHighlight(-1); }
                   if (e.key === 'ArrowDown' && options.length) { e.preventDefault(); setShowOptions(true); setHighlight(i => Math.min(i+1,options.length-1)); }
                   if (e.key === 'ArrowUp' && options.length) { e.preventDefault(); setHighlight(i => Math.max(0,i-1)); }
                   if (e.key === 'Enter' && showOptions && highlight >= 0 && options[highlight]) { e.preventDefault(); choose(options[highlight]); }
                 }}/>
               {!manual && showOptions && options.length > 0 && <ul id="kundali-options" role="listbox" className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-[#e4c99b] bg-white shadow-lg">
                 {options.map((c,i) => <li id={'kundali-option-'+i} key={cityLabel(c)} role="option" aria-selected={highlight === i}
                   onMouseDown={e => e.preventDefault()} onClick={() => choose(c)} className={'flex cursor-pointer items-start gap-2 px-3 py-3 text-sm hover:bg-[#fff1d8] ' + (highlight === i ? 'bg-[#fff1d8]' : '')}>
                   <MapPin size={16} className="mt-0.5 shrink-0 text-[#a65b10]"/>{cityLabel(c)}</li>)}
               </ul>}
             </div>
             {!manual && showOptions && query.length >= 2 && !selected && !options.length && <p className="mt-1 text-xs text-[#805b2b]">{t('noResults')}</p>}
             <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#a95409]" checked={manual} onChange={e => {setManual(e.target.checked);setShowOptions(false);}}/>{t('manual')}</label>
             <p className="mt-1 text-xs text-[#80694e]">{t('approx')}</p>
             {manual && <div className="mt-3 grid gap-3 sm:grid-cols-3">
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
           <span className="text-sm font-semibold">{p.input.name} · {p.input.date}</span>
           <div className="flex gap-2"><button type="button" className="rounded-lg border border-[#d6b881] bg-white px-3 py-1 text-sm" onClick={() => load(p)}>{t('load')}</button>
           <button type="button" className="rounded-lg border border-[#d6b881] bg-white px-3 py-1 text-sm" onClick={() => persist(profiles.filter(x => x.id !== p.id))}><Trash2 size={14} className="mr-1 inline"/>{t('remove')}</button></div>
         </div>)}</div>
       </section>}
     </div>
     {result && <div ref={resultRef} className="scroll-mt-4"><KundaliDashboard key={JSON.stringify(result.input)} result={result.result} input={result.input} language={language} onSave={save} saveMessage={saveStatus ? t(saveStatus) : ''}/></div>}
   </main>
   <div className="kundali-no-print"><SiteFooter/></div>
 </div>;
}
