'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarDays, ChevronDown, Flame } from 'lucide-react';
import type { DashaPeriod } from 'vedic-kundali';
import type { Language } from './language-provider';
import { GRAHAS, type BirthDetails, type KundaliResult } from '../lib/kundali-engine';
import { dignity, houseFrom } from '../lib/kundali-doshas';
import { KundaliSvg, type ChartMode } from '../lib/kundali-chart';
import { kt, type KundaliLabel, signName, starName, planetName, dignityName, yogaName, yogaDescription, remedySuggestion, doshaDescription } from '../lib/kundali-i18n';

const tabs = ['overview','charts','positions','dasha','doshas'] as const;
type Tab = typeof tabs[number];
const pill = 'inline-flex min-h-10 items-center justify-center rounded-full border border-[#e6cda7] bg-white px-4 py-2 text-sm font-semibold text-[#72502b] transition hover:border-[#d48724] hover:bg-[#fff2dc]';
const activePill = 'inline-flex min-h-10 items-center justify-center rounded-full border border-[#e59021] bg-[#a95409] px-4 py-2 text-sm font-semibold text-white shadow-sm';
const panel = 'rounded-2xl border border-[#ead7b7] bg-white/90 p-4 shadow-sm sm:p-6';

function formatDate(date: Date, language: Language, timezone: string) {
 return new Intl.DateTimeFormat(language === 'kn' ? 'kn-IN' : 'en-IN', {
   year:'numeric', month:'short', day:'numeric', timeZone:timezone
 }).format(date);
}
function Period({ period, language, timezone, depth, current }: {
 period: DashaPeriod; language: Language; timezone: string; depth: number; current: Date;
}) {
 const [open,setOpen] = useState(false);
 const isCurrent = period.start <= current && current < period.end;
 return <details className={'rounded-xl border p-3 ' + (isCurrent ? 'border-[#d6983f] bg-[#fff3da]' : 'border-[#e9dac3] bg-[#fffaf2]')}
   onToggle={e => setOpen(e.currentTarget.open)}>
   <summary className="flex min-h-10 cursor-pointer list-none flex-wrap items-center justify-between gap-2">
     <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#573818]">
       <span>{kt((['maha','antar','praty'] as const)[depth],language)} · {planetName(period.lord,language)}</span>
       {isCurrent && <span className="inline-block whitespace-nowrap rounded-full bg-[#f2d596] px-2 py-0.5 text-xs">{kt('running',language)}</span>}
     </span>
     <span className="flex items-center gap-2 text-xs text-[#725b42]">{formatDate(period.start,language,timezone)} – {formatDate(period.end,language,timezone)} {depth < 2 && <ChevronDown size={15}/>}</span>
   </summary>
   {open && depth < 2 && <div className="mt-3 space-y-2 border-l-2 border-[#e7cc9c] pl-3">
     {period.sub.map(p => <Period key={p.start.toISOString()} period={p} language={language} timezone={timezone} depth={depth+1} current={current}/>)}
   </div>}
 </details>;
}
export function KundaliDashboard({ result, input, language, onSave, saveMessage, returnTo }: {
 result: KundaliResult; input: BirthDetails; language: Language; onSave: () => void; saveMessage: string;
 returnTo?: 'online-pujas' | 'pandit-booking' | 'temple-sevas' | null;
}) {
 const [tab,setTab] = useState<Tab>('overview');
 const [style,setStyle] = useState(input.style);
 const [mode,setMode] = useState<ChartMode>('d1');
 const {chart,dasha,active,analysis,panchanga,calculatedAt} = result;
 const t = (key: KundaliLabel) => kt(key,language);
 const l = language;
 const lordOfSign = ['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'] as const;
 const summary: Array<[KundaliLabel,string]> = [
   ['lagna',signName(chart.ascendant.rashi,l)], ['rashi',signName(chart.moonSign,l)],
   ['nakshatra',starName(chart.nakshatra.index,l)], ['pada',String(chart.nakshatra.pada)],
   ['starLord',planetName(chart.nakshatra.lord,l)], ['signLord',planetName(lordOfSign[chart.moonSign-1],l)],
   ['sunSign',signName(chart.grahas.Sun.rashi,l)],
   ['balance',dasha.birth.balanceYears.toFixed(2) + (l === 'kn' ? ' ವರ್ಷ' : ' years')]
 ];
 const shareText = [t('title'),input.name,...summary.map(([key,value]) => t(key) + ': ' + value),t('note')].join('\n');
 function book() {
   try {
     sessionStorage.setItem('sankalpseva-kundali-booking',JSON.stringify({
       name:input.name,rashi:signName(chart.moonSign,l),nakshatra:starName(chart.nakshatra.index,l),pada:String(chart.nakshatra.pada)
     }));
   } catch { /* Booking remains available without prefill. */ }
 }
 const returnHref = returnTo === 'pandit-booking'
   ? '/pandit-booking?from=kundali'
   : returnTo === 'temple-sevas'
     ? '/temple-sevas?from=kundali'
     : '/online-pujas?from=kundali';
 const returnLabel = returnTo === 'pandit-booking'
   ? (l === 'kn' ? 'ಪಂಡಿತ ಬುಕ್ಕಿಂಗ್‌ನಲ್ಲಿ ಈ ವಿವರಗಳನ್ನು ಬಳಸಿ' : 'Use these details in Pandit Booking')
   : returnTo === 'temple-sevas'
     ? (l === 'kn' ? 'ದೇವಾಲಯ ಸೇವೆಗಳಿಗೆ ಹಿಂತಿರುಗಿ' : 'Return to Temple Sevas')
     : t('book');
 const statuses = [
   {key:'mangal' as const, info:'mangalInfo' as const, present:analysis.mangal, extra: l === 'kn' ? 'ಲಗ್ನ / ಚಂದ್ರ' : 'Lagna / Moon'},
   {key:'kalsarpa' as const, info:'kalsarpaInfo' as const, present:analysis.kalsarpa},
   {key:'sade' as const, info:'sadeInfo' as const, present:analysis.sadeSati}
 ];
 const positions = <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm">
   <thead className="bg-[#fff0d5] text-[#69451f]"><tr>{(['planet','sign','degree','house','starPada','dignity','retro'] as const).map(k => <th key={k} className="whitespace-nowrap px-3 py-3">{t(k)}</th>)}</tr></thead>
   <tbody>{GRAHAS.map(p => {
     const g = chart.grahas[p];
     const mins = Math.floor(g.degreeInRashi*60);
     return <tr key={p} className="border-b border-[#f0e4d3]">
       <th className="px-3 py-3 font-semibold">{planetName(p,l)}</th>
       <td className="px-3 py-3">{signName(g.rashi,l)}</td>
       <td className="whitespace-nowrap px-3 py-3">{Math.floor(mins/60)}° {String(mins%60).padStart(2,'0')}'</td>
       <td className="px-3 py-3">{houseFrom(g.rashi,chart.ascendant.rashi)}</td>
       <td className="px-3 py-3">{starName(g.nakshatra.index,l)} / {g.nakshatra.pada}</td>
       <td className="px-3 py-3"><span className="rounded-full bg-[#f9e8c8] px-2 py-1 text-xs">{dignityName(dignity(p,g.rashi),l)}</span></td>
       <td className="px-3 py-3">{t(g.isRetrograde ? 'yes' : 'no')}</td>
     </tr>;
   })}</tbody>
 </table></div>;
 const statusCards = <div className="grid gap-3 md:grid-cols-3">
   {statuses.map(s => <div key={s.key} className="rounded-xl border border-[#ead7b7] bg-[#fff9ee] p-4">
     <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-[#51361b]">{t(s.key)}</h3>
       <span className={'rounded-full px-2.5 py-1 text-xs font-bold ' + (s.present ? 'bg-[#f6dbad] text-[#804410]' : 'bg-[#e5efdf] text-[#416435]')}>{t(s.present ? 'present' : 'absent')}</span>
     </div>
     <p className="mt-2 text-sm leading-relaxed text-[#705a42]">{t(s.info)}</p>
     <p className="mt-2 text-xs leading-relaxed text-[#705a42]">{doshaDescription(s.key,l)}</p>
     {s.key === 'mangal' && <p className="mt-2 text-xs text-[#705a42]">{s.extra}: {analysis.marsLagna} / {analysis.marsMoon}</p>}
     {s.key === 'sade' && <p className="mt-2 text-xs text-[#705a42]">{planetName('Saturn',l)} · {signName(analysis.saturnSign,l)}</p>}
     {s.present && <><p className="mt-3 text-sm text-[#705a42]">{remedySuggestion(s.key,l)}</p><Link href="/temple-sevas" className="mt-2 inline-block text-sm font-bold text-[#a6550b] underline">{t('remedy')}</Link></>}
   </div>)}
 </div>;
 const yogaList = <div className="mt-4 rounded-xl border border-[#ead7b7] bg-[#fff9ee] p-4">
   <h3 className="font-bold text-[#51361b]">{t('yogas')}</h3>
   {analysis.yogas.length ? <div className="mt-2 grid gap-2 sm:grid-cols-2">{analysis.yogas.map(y => <div key={y} className="rounded-lg bg-white p-3">
     <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{yogaName(y,l)}</span><span className="rounded-full bg-[#f6dbad] px-2 py-0.5 text-xs">{t('present')}</span></div>
     <p className="mt-1 text-sm text-[#705a42]">{yogaDescription(y,l)}</p>
   </div>)}</div> : <p className="mt-2 text-sm text-[#705a42]">{t('none')}</p>}
   <p className="mt-2 text-xs text-[#705a42]">{t('yogaInfo')}</p>
 </div>;
 const activeMaha = active[0];
 const progress = activeMaha ? Math.max(0,Math.min(100,100*(calculatedAt.getTime()-activeMaha.start.getTime())/(activeMaha.end.getTime()-activeMaha.start.getTime()))) : 0;
 const antar = active[1];
 const antarProgress = antar ? Math.max(0,Math.min(100,100*(calculatedAt.getTime()-antar.start.getTime())/(antar.end.getTime()-antar.start.getTime()))) : 0;
 const summaryGrid = <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
   {summary.map(([key,value]) => <div key={key} className="rounded-xl border border-[#eedfc7] bg-[#fff8ea] p-3">
     <dt className="text-xs font-semibold text-[#856746]">{t(key)}</dt><dd className="mt-1 font-bold text-[#4c3218]">{value}</dd>
   </div>)}
 </dl>;
 return <section className="kundali-results mt-6 space-y-4">
   <div className={panel + ' kundali-no-print'}>
     <div className="flex flex-wrap items-start justify-between gap-4">
       <div><p className="text-xs font-bold uppercase tracking-widest text-[#a45e19]">{t('title')}</p>
         <h2 className="mt-1 font-serif text-2xl font-bold text-[#3e2816]">{input.name}</h2>
         <p className="mt-1 text-sm text-[#705a42]">{input.date} · {input.unknownTime ? '12:00' : input.time} · {input.place || input.latitude + ', ' + input.longitude}{input.pinCode && !(input.place || '').includes(input.pinCode) ? ` · ${input.pinCode}` : ''}</p>
       </div>
       <div className="flex flex-wrap gap-2">
         <button type="button" className={pill} onClick={() => window.print()}>{t('print')}</button>
         <a className={pill} href={'https://wa.me/?text=' + encodeURIComponent(shareText)} target="_blank" rel="noopener noreferrer">{t('share')}</a>
         <button type="button" className={activePill} onClick={onSave}>{t('save')}</button>
       </div>
     </div>
     {saveMessage && <p role="status" className="mt-3 text-sm text-[#79531f]">{saveMessage}</p>}
     <p className="mt-2 text-xs text-[#80694e]">{t('shareNote')}</p>
     <div role="tablist" aria-label={t('title')} className="mt-5 flex flex-wrap gap-2 border-t border-[#efdfc5] pt-4"
       onKeyDown={e => {
         if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
         e.preventDefault();
         const index = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length-1 :
           (tabs.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
         setTab(tabs[index]);
         document.getElementById('kundali-tab-' + tabs[index])?.focus();
       }}>
       {tabs.map(k => <button key={k} id={'kundali-tab-' + k} type="button" role="tab" aria-selected={tab === k}
         aria-controls="kundali-tabpanel" tabIndex={tab === k ? 0 : -1} className={tab === k ? activePill : pill} onClick={() => setTab(k)}>{t(k)}</button>)}
     </div>
   </div>
   <div id="kundali-tabpanel" aria-labelledby={'kundali-tab-' + tab} tabIndex={0} className={panel + ' kundali-no-print'} role="tabpanel">
     {tab === 'overview' && <>{summaryGrid}
       <div className="mt-4 rounded-xl border border-[#ead7b7] bg-[#fff4df] p-4">
         <h3 className="font-serif text-lg font-bold">{t('panchanga')}</h3>
         <dl className="mt-2 grid gap-2 text-sm text-[#705a42] sm:grid-cols-2 lg:grid-cols-4">
           {([['weekday',panchanga.vara],['tithi',panchanga.tithi],['yoga',panchanga.yoga],['karana',panchanga.karana]] as const).map(([k,a]) =>
             <div key={k}><dt className="font-semibold">{t(k)}</dt><dd>{l === 'kn' ? panchangaKannada(k,a.index) : a.name.english || a.name.iast}</dd></div>)}
         </dl>
       </div>
       <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-[#fff1d2] to-[#fffaf2] p-4">
         <span className="flex items-center gap-2 font-bold text-[#69451f]"><Flame size={20}/>{returnLabel}</span>
         <Link onClick={book} href={returnHref} className={activePill}>{returnLabel}</Link>
       </div>
     </>}
     {tab === 'charts' && <>
       <div className="mb-4 flex flex-wrap gap-2">
         {(['south','north'] as const).map(s => <button key={s} type="button" className={s === style ? activePill : pill} onClick={() => setStyle(s)}>{t(s)}</button>)}
       </div>
       <div className="mb-4 flex flex-wrap gap-2">
         {(['d1','d9','moonChart','sunChart'] as const).map(m => <button key={m} type="button" className={m === mode ? activePill : pill} onClick={() => setMode(m)}>{t(m)}</button>)}
       </div>
       <KundaliSvg chart={chart} language={l} style={style} mode={mode}/>
     </>}
     {tab === 'positions' && positions}
     {tab === 'dasha' && <>
       <div className="rounded-xl border border-[#e8cb94] bg-[#fff3db] p-4">
         <h3 className="flex items-center gap-2 font-bold text-[#684019]"><CalendarDays size={19}/>{t('running')}</h3>
         {activeMaha ? <>
           <p className="mt-2 text-sm font-semibold">{t('maha')}: {planetName(activeMaha.lord,l)} {active[1] && ' · ' + t('antar') + ': ' + planetName(active[1].lord,l)}</p>
           <div role="progressbar" aria-label={t('maha')} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-[#e8d5ad]"><div className="h-full rounded-full bg-[#b8660e]" style={{width:progress+'%'}}/></div>
           {antar && <div role="progressbar" aria-label={t('antar')} aria-valuenow={Math.round(antarProgress)} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-[#e8d5ad]"><div className="h-full rounded-full bg-[#d79a35]" style={{width:antarProgress+'%'}}/></div>}
         </> : <p className="mt-2 text-sm">{t('absent')}</p>}
       </div>
       <p className="my-3 text-sm text-[#705a42]">{t('timeline')}</p>
       <div className="space-y-2">{dasha.mahadashas.map(p => <Period key={p.start.toISOString()} period={p} language={l} timezone={input.timezone} depth={0} current={calculatedAt}/>)}</div>
     </>}
     {tab === 'doshas' && <>{statusCards}{yogaList}</>}
   </div>
   <p className="kundali-no-print rounded-xl bg-[#fff3df] p-3 text-xs leading-relaxed text-[#715c41]">{t('note')} {input.unknownTime && t('unknownNote')}</p>
   <div className="kundali-print">
     <h1>{t('title')} — {input.name}</h1><p>{input.date} · {input.time} · {input.place}</p>
     {summaryGrid}<h2>{t('charts')}</h2><KundaliSvg chart={chart} language={l} style={style} mode="d1"/>
     <KundaliSvg chart={chart} language={l} style={style} mode="d9"/>
     <h2>{t('positions')}</h2>{positions}<h2>{t('doshas')}</h2>{statusCards}{yogaList}
     <h2>{t('dasha')}</h2>{dasha.mahadashas.map(p => <p key={p.start.toISOString()}>{planetName(p.lord,l)} · {formatDate(p.start,l,input.timezone)} – {formatDate(p.end,l,input.timezone)}</p>)}
     <p>{t('note')}</p>
   </div>
 </section>;
}

function panchangaKannada(kind: 'weekday'|'tithi'|'yoga'|'karana', index: number) {
 const names: Record<typeof kind,string[]> = {
   weekday:['ಭಾನುವಾರ','ಸೋಮವಾರ','ಮಂಗಳವಾರ','ಬುಧವಾರ','ಗುರುವಾರ','ಶುಕ್ರವಾರ','ಶನಿವಾರ'],
   tithi:['ಪ್ರಥಮಾ','ದ್ವಿತೀಯಾ','ತೃತೀಯಾ','ಚತುರ್ಥೀ','ಪಂಚಮೀ','ಷಷ್ಠೀ','ಸಪ್ತಮೀ','ಅಷ್ಟಮೀ','ನವಮೀ','ದಶಮೀ','ಏಕಾದಶೀ','ದ್ವಾದಶೀ','ತ್ರಯೋದಶೀ','ಚತುರ್ದಶೀ','ಪೂರ್ಣಿಮಾ'],
   yoga:['ವಿಷ್ಕಂಭ','ಪ್ರೀತಿ','ಆಯುಷ್ಮಾನ್','ಸೌಭಾಗ್ಯ','ಶೋಭನ','ಅತಿಗಂಡ','ಸುಕರ್ಮ','ಧೃತಿ','ಶೂಲ','ಗಂಡ','ವೃದ್ಧಿ','ಧ್ರುವ','ವ್ಯಾಘಾತ','ಹರ್ಷಣ','ವಜ್ರ','ಸಿದ್ಧಿ','ವ್ಯತೀಪಾತ','ವರೀಯಾನ್','ಪರಿಘ','ಶಿವ','ಸಿದ್ಧ','ಸಾಧ್ಯ','ಶುಭ','ಶುಕ್ಲ','ಬ್ರಹ್ಮ','ಇಂದ್ರ','ವೈಧೃತಿ'],
   karana:['ಬವ','ಬಾಲವ','ಕೌಲವ','ತೈತಿಲ','ಗರ','ವಣಿಜ','ವಿಷ್ಟಿ','ಶಕುನಿ','ಚತುಷ್ಪಾದ','ನಾಗ','ಕಿಂಸ್ತುಘ್ನ']
 };
 if (kind === 'tithi') {
   if (index === 30) return 'ಅಮಾವಾಸ್ಯೆ';
   return (index > 15 ? 'ಕೃಷ್ಣ ' : 'ಶುಕ್ಲ ') + names.tithi[(index-1)%15];
 }
 return names[kind][index-1] || '—';
}

