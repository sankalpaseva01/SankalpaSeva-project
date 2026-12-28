const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true, resolveJsonModule: true } }).outputText;
  module._compile(output, filename);
};
const { calculateKundali, GRAHAS } = require('../src/lib/kundali-engine.ts');
const { houseFrom, dignity, analyzeKundali } = require('../src/lib/kundali-doshas.ts');
const cities = JSON.parse(fs.readFileSync(require.resolve('../src/data/indian-cities.json'), 'utf8').replace(/^\uFEFF/, ''));
const input = { name:'Test Profile', gender:'other', date:'1995-06-15', time:'10:30', unknownTime:false,
  place:'Mangaluru', latitude:12.9141, longitude:74.856, timezone:'Asia/Kolkata', style:'south' };
const now = new Date('2026-12-27T12:00:00Z');
test('local chart, panchanga and nested dasha are produced', () => {
  const r = calculateKundali(input, now);
  assert.equal(r.chart.birthInstant.toISOString(), '1995-06-15T05:00:00.000Z');
  assert.equal(r.chart.houses.length, 12);
  assert.equal(r.chart.vargas.D9.lagnaRashi > 0, true);
  for (const p of GRAHAS) {
    const g = r.chart.grahas[p];
    assert.ok(g.rashi >= 1 && g.rashi <= 12 && g.nakshatra.pada >= 1 && g.nakshatra.pada <= 4);
  }
  assert.equal(r.panchanga.date, input.date);
  assert.ok(r.dasha.mahadashas.length >= 9);
  assert.ok(r.dasha.mahadashas.some(p => p.sub.some(s => s.sub.length > 0)));
  assert.ok(r.active.length >= 2);
  assert.equal(r.analysis.sadeSati, [11,0,1].includes(r.analysis.saturnOffset));
});
test('invalid input is rejected and unknown time uses noon', () => {
  for (const change of [{date:'1995-02-31'}, {date:'2099-01-01'}, {time:'25:30'}, {latitude:91}, {longitude:181}, {timezone:'Invalid/Zone'}])
    assert.throws(() => calculateKundali({...input,...change}, now));
  const r = calculateKundali({...input,unknownTime:true,time:'01:00'}, now);
  assert.equal(r.chart.input.time, '12:00');
});
test('whole-sign houses and classical dignities wrap correctly', () => {
  assert.equal(houseFrom(1,12), 2);
  assert.equal(dignity('Sun',1), 'exalted');
  assert.equal(dignity('Sun',7), 'debilitated');
  assert.equal(dignity('Mars',8), 'own');
  assert.equal(dignity('Rahu',1), 'unassigned');
});
test('dosha rules respond to supplied positions', () => {
  const r = calculateKundali(input, now);
  const chart = structuredClone(r.chart);
  chart.ascendant.rashi = 1; chart.grahas.Moon.rashi = 4;
  chart.grahas.Mars.rashi = 7; chart.grahas.Jupiter.rashi = 4;
  chart.grahas.Sun.rashi = 1; chart.grahas.Mercury.rashi = 1;
  chart.grahas.Rahu.longitude = 0;
  for (const p of GRAHAS.filter(p => p !== 'Rahu' && p !== 'Ketu')) chart.grahas[p].longitude = 30;
  const a = analyzeKundali(chart, 3);
  assert.equal(a.mangal, true); assert.equal(a.kalsarpa, true); assert.equal(a.sadeSati, true);
  assert.ok(a.yogas.includes('gajakesari')); assert.ok(a.yogas.includes('budhaditya'));
  chart.grahas.Sun.longitude = 210;
  assert.equal(analyzeKundali(chart, 8).kalsarpa, false);
  assert.equal(analyzeKundali(chart, 8).sadeSati, false);
});
test('offline locations have valid coordinates and cover Karnataka', () => {
  assert.ok(cities.filter(c => c.state === 'Karnataka').length > 200);
  assert.ok(cities.some(c => c.name === 'Bengaluru'));
  for (const c of cities) {
    assert.ok(Number.isFinite(c.latitude) && Math.abs(c.latitude) <= 90);
    assert.ok(Number.isFinite(c.longitude) && Math.abs(c.longitude) <= 180);
    assert.equal(c.timezone, 'Asia/Kolkata');
  }
});
test('charts render for both styles and all chart modes in both languages', () => {
  require.extensions['.tsx'] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText;
    module._compile(output, filename);
  };
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { KundaliSvg } = require('../src/lib/kundali-chart.tsx');
  const chart = calculateKundali(input, now).chart;
  for (const language of ['en','kn']) for (const style of ['south','north']) for (const mode of ['d1','d9','moonChart','sunChart']) {
    const html = renderToStaticMarkup(React.createElement(KundaliSvg, {chart, language, style, mode}));
    assert.match(html, /<svg/);
    assert.match(html, /<title>/);
    assert.ok(style === 'south' ? html.includes('<rect') : html.includes('<polygon'));
  }
  const southHtml = renderToStaticMarkup(React.createElement(KundaliSvg, {chart, language:'en', style:'south', mode:'d1'}));
  // Verify clockwise South Indian Rashi placement: Mesha (1) top row x=100,y=0; Meena (12) top-left x=0,y=0.
  assert.match(southHtml, /<rect x="100" y="0"[^>]*><\/rect><g[^>]*><title>Mesha/);
  assert.match(southHtml, /<rect x="300" y="0"[^>]*><\/rect><g[^>]*><title>Mithuna/);
  assert.match(southHtml, /<rect x="0" y="300"[^>]*><\/rect><g[^>]*><title>Dhanu/);
  assert.match(southHtml, /<rect x="0" y="0"[^>]*><\/rect><g[^>]*><title>Meena/);
});
test('dashboard renders localized summary and print report', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const { KundaliDashboard } = require('../src/app/kundali-dashboard.tsx');
  const result = calculateKundali(input, now);
  for (const language of ['en','kn']) {
    const html = renderToStaticMarkup(React.createElement(KundaliDashboard, {
      result, input, language, onSave:()=>{}, saveMessage:''
    }));
    assert.ok(html.includes(input.name));
    assert.ok(html.includes('kundali-print'));
    assert.ok(html.includes('/online-pujas?from=kundali'));
    assert.ok(html.includes(language === 'kn' ? 'ಜನ್ಮ ಕುಂಡಲಿ' : 'Janma Kundali'));
  }
});

test('location search utilities validate PIN codes, deduplicate, and highlight matches', () => {
  const {
    isValidPinCode,
    isPartialPinCode,
    dedupeLocations,
    rankLocations,
    formatLocationLabel,
    searchOfflineCities,
    buildMatchParts,
  } = require('../src/lib/kundali-locations.ts');

  assert.equal(isValidPinCode('576101'), true);
  assert.equal(isValidPinCode('57610'), false);
  assert.equal(isValidPinCode('5761011'), false);
  assert.equal(isValidPinCode('57610a'), false);
  assert.equal(isPartialPinCode('576'), true);
  assert.equal(isPartialPinCode('576101'), false);

  const items = [
    { id: '1', name: 'Udupi', district: 'Udupi', state: 'Karnataka', pinCode: '576101', timezone: 'Asia/Kolkata', source: 'offline' },
    { id: '2', name: 'Udupi', district: 'Udupi', state: 'Karnataka', pinCode: '576101', latitude: 13.34, longitude: 74.74, timezone: 'Asia/Kolkata', source: 'indiapost' },
    { id: '3', name: 'Adi-udupi', district: 'Udupi', state: 'Karnataka', pinCode: '576101', timezone: 'Asia/Kolkata', source: 'indiapost' },
    { id: '4', name: 'Udupi Courts', district: 'Udupi', state: 'Karnataka', pinCode: '576101', timezone: 'Asia/Kolkata', source: 'indiapost' },
  ];
  const deduped = dedupeLocations(items);
  assert.equal(deduped.length, 3);
  const udupi = deduped.find((x) => x.name === 'Udupi');
  assert.equal(udupi.source, 'indiapost');
  assert.equal(udupi.latitude, 13.34);

  assert.equal(formatLocationLabel({ name: 'Udupi', district: 'Udupi', state: 'Karnataka', pinCode: '576101' }), 'Udupi, Karnataka - 576101');
  assert.equal(formatLocationLabel({ name: 'Adi-udupi', district: 'Udupi', state: 'Karnataka', pinCode: '576101' }), 'Adi-udupi, Udupi, Karnataka - 576101');

  const ranked = rankLocations(deduped, '576101');
  assert.equal(ranked[0].pinCode, '576101');

  assert.ok(searchOfflineCities('Bangalore').some((c) => c.name === 'Bengaluru'));
  assert.ok(searchOfflineCities('Karnataka').length >= 5);

  const parts = buildMatchParts('Manipal East', 'Manipal');
  assert.deepEqual(parts, [{ text: 'Manipal', match: true }, { text: ' East', match: false }]);
});
