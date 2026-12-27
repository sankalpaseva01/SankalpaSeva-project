import { slugify } from './validation';

export type PastedPooja = { nameEn: string; nameKn: string; slug: string; price: string; category: string };

function fallbackSlug(name: string) {
  let hash = 2166136261;
  for (const char of name) hash = Math.imul(hash ^ (char.codePointAt(0) || 0), 16777619);
  return `pooja-${(hash >>> 0).toString(36)}`;
}

/** One entry per line or semicolon, with optional Kannada name and rupee price. */
export function parsePoojaList(text: string, defaultPrice: string): PastedPooja[] {
  const commaList = !/[\r\n;|\t₹:\u0c80-\u0cff]/.test(text) && !/\b(?:rs\.?|inr)\s*\d/i.test(text);
  const lines = text.split(commaList ? /\r?\n|;|,/ : /\r?\n|;/).map((line) => line.trim().replace(/^(?:\d+[.)\-:]\s*|[-*•]\s*)/, '').trim());
  const entries: Array<{ line: string; overrides?: Partial<PastedPooja> }> = [];
  let block: Partial<PastedPooja> | null = null;
  const flush = () => {
    if (block && (block.nameEn || block.nameKn)) entries.push({ line: block.nameEn || block.nameKn || '', overrides: block });
    block = null;
  };
  for (const line of lines) {
    if (!line || /^(?:poojas?|pujas?|sevas?|homas?)(?:\s+list)?\s*:?$/i.test(line)) { flush(); continue; }
    const label = line.match(/^(name(?:\s*\((?:english|kannada)\))?|(?:pooja|puja)(?:\s+name)?|english|kannada|price|category)\s*[:=]\s*(.+)$/i);
    if (!label) { flush(); entries.push({ line }); continue; }
    const key = label[1].toLowerCase();
    const field: keyof PastedPooja = key.includes('kannada') ? 'nameKn' : key === 'price' ? 'price' : key === 'category' ? 'category' : 'nameEn';
    if (field === 'nameEn' && block?.nameEn) flush();
    block ||= {};
    block[field] = field === 'price' ? label[2].replace(/^(?:₹|rs\.?|inr)\s*/i, '').replace(/,/g, '').trim() : label[2].trim();
  }
  flush();
  return entries.map(({ line, overrides }) => {
      let name = line;
      let price = defaultPrice;
      const amount = name.match(/(?:₹\s*|\b(?:rs\.?|inr|price)\s*[:=]?\s*)([\d,]+(?:\.\d{1,2})?)/i)
        || name.match(/\s+[|–—-]\s*([\d,]+(?:\.\d{1,2})?)\s*$/);
      if (amount && amount.index !== undefined) {
        price = amount[1].replace(/,/g, '');
        name = (name.slice(0, amount.index) + name.slice(amount.index + amount[0].length)).trim().replace(/[|,–—-]+\s*$/, '').trim();
      }
      name = name.replace(/\s*\(([\u0c80-\u0cff][\u0c80-\u0cff\s]*)\)/, ' | $1');
      const parts = name.split(/\s*\|\s*|\t+|\s+\/\s+/).map((part) => part.trim()).filter(Boolean);
      const kn = parts.find((part) => /[\u0c80-\u0cff]/.test(part));
      const en = parts.find((part) => !/[\u0c80-\u0cff]/.test(part)) || kn || '';
      const category = /\bhoma\b|\bhomam\b|ಹೋಮ/i.test(en) ? 'Homa'
        : /archan[ae]|ಅರ್ಚನ/i.test(en) ? 'Archana' : /aarti|arti|ಆರತಿ/i.test(en) ? 'Aarti'
          : /puja|pooja|ಪೂಜೆ/i.test(en) ? 'Pooja' : '';
      const nameEn = overrides?.nameEn || en;
      return { nameEn, nameKn: overrides?.nameKn || kn || '', slug: slugify(nameEn) || fallbackSlug(nameEn), price: overrides?.price || price, category: overrides?.category || category };
    }).filter((row) => row.nameEn);
}
