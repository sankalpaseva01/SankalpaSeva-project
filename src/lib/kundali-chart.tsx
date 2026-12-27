import type { Language } from '../app/language-provider';
import type { Kundali } from 'vedic-kundali';
import { GRAHAS, type Graha } from './kundali-engine';
import { houseFrom } from './kundali-doshas';
import { kt, planetName, signName } from './kundali-i18n';

export type ChartMode = 'd1' | 'd9' | 'moonChart' | 'sunChart';
const southCells: Array<[number,number]> = [[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];
const northCells = [
 {points:'200,0 300,100 200,200 100,100',x:200,y:80},
 {points:'0,0 200,0 100,100',x:100,y:27},
 {points:'0,0 100,100 0,200',x:38,y:91},
 {points:'0,200 100,100 200,200 100,300',x:95,y:195},
 {points:'0,200 100,300 0,400',x:38,y:291},
 {points:'0,400 100,300 200,400',x:100,y:344},
 {points:'200,200 300,300 200,400 100,300',x:200,y:290},
 {points:'200,400 300,300 400,400',x:300,y:344},
 {points:'300,300 400,200 400,400',x:362,y:291},
 {points:'200,200 300,100 400,200 300,300',x:305,y:195},
 {points:'200,0 400,0 300,100',x:300,y:27},
 {points:'300,100 400,0 400,200',x:362,y:91}
];

export function KundaliSvg({ chart, language, style, mode }: { chart: Kundali; language: Language; style: 'south'|'north'; mode: ChartMode }) {
 const l = language;
 const reference = mode === 'd9' ? chart.vargas.D9.lagnaRashi ?? chart.ascendant.rashi :
   mode === 'moonChart' ? chart.moonSign : mode === 'sunChart' ? chart.grahas.Sun.rashi : chart.ascendant.rashi;
 const signOf = (p: Graha) => mode === 'd9' ? chart.vargas.D9.positions[p] : chart.grahas[p].rashi;
 const planetsIn = (sign: number) => GRAHAS.filter(p => signOf(p) === sign);
 const planetLabel = (p: Graha) => planetName(p,l,true) + (chart.grahas[p].isRetrograde ? '(R)' : '');
 const title = kt(mode,l);
 const labels = (sign: number, x: number, y: number, width: number, house: number) => {
   const ps = planetsIn(sign);
   const compact = width < 90;
   const perRow = 3;
   return <g key={sign} fill="#50351c" textAnchor="middle">
     <title>{[signName(sign,l), String(house), ps.map(p => planetName(p,l)).join(', ')].filter(Boolean).join(' · ')}</title>
     <text x={x} y={y} fontSize="10" fill="#95601e">{compact ? sign : signName(sign,l)} · {house}</text>
     {Array.from({length:Math.ceil(ps.length/perRow)},(_,i) => {
       const line = ps.slice(i*perRow,(i+1)*perRow).map(planetLabel).join(' ');
       return <text key={i} x={x} y={y+16+i*14} fontSize="11" fontWeight="600"
         textLength={compact && line.length > 9 ? 62 : undefined} lengthAdjust="spacingAndGlyphs">{line}</text>;
     })}
   </g>;
 };
 return <svg role="img" aria-label={title + ' · ' + kt(style,l)} viewBox="0 0 400 400" className="mx-auto block w-full max-w-[520px] rounded-xl bg-[#fffaf0]" xmlns="http://www.w3.org/2000/svg">
   <title>{title}</title>
   {style === 'south' ? <>
     {southCells.map(([col,row],i) => <g key={i}>
       <rect x={col*100} y={row*100} width="100" height="100" fill={i+1 === reference ? '#ffedc6' : '#fffaf0'} stroke="#b99050" strokeWidth="1.2"/>
       {labels(i+1,col*100+50,row*100+20,100,houseFrom(i+1,reference))}
     </g>)}
     <rect x="100" y="100" width="200" height="200" fill="#fff3d9" stroke="#b99050" strokeWidth="1.2"/>
     <g textAnchor="middle" fill="#694211">
       <text x="200" y="160" fontSize="16" fontWeight="700">{title}</text>
       <text x="200" y="189" fontSize="12">{kt('lagna',l)} · {signName(mode === 'd9' ? reference : chart.ascendant.rashi,l)}</text>
       <text x="200" y="212" fontSize="12">{kt('rashi',l)} · {signName(chart.moonSign,l)}</text>
     </g>
   </> : northCells.map((cell,i) => {
      const sign = ((reference+i-1)%12)+1;
      return <g key={i}><polygon points={cell.points} fill={i===0 ? '#ffedc6' : '#fffaf0'} stroke="#b99050" strokeWidth="1.2"/>
        {labels(sign,cell.x,cell.y,80,i+1)}</g>;
   })}
 </svg>;
}
