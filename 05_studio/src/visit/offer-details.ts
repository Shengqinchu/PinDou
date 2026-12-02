// Presentation only: the owner's announcement stays one editable text per language.
// A line opening and closing with an emoji is a banner (title or sign-off), an emoji
// line with "｜" starts an activity, "·" lines are list items, indented lines are notes
// and a group led by "🔥" is the featured deal. Prices are emphasized wherever they appear.
export type Price = { prefix: string; currency: string; amount: string; suffix: string; original: boolean };
export type Segment = string | Price;
export type DetailBlock =
  | { kind: 'lead' | 'text' | 'note'; segments: Segment[] }
  | { kind: 'list'; items: Segment[][] }
  | { kind: 'tiles'; items: { price: Price; caption: Segment[] }[] }
  | { kind: 'rows'; items: { label: string; cells: Segment[][] }[] };
export type DetailGroup = { featured?: { title: Segment[]; deal: Segment[] }; blocks: DetailBlock[] };
export type DetailPart = { kind: 'intro' | 'section' | 'closing'; heading: [string, string] | null; section: number; groups: DetailGroup[] };
export type OfferDetails = { title: string; parts: DetailPart[] };

function emoji(character: string) {
  const point = character.codePointAt(0) || 0;
  return point >= 0x1f000 || (point >= 0x2600 && point <= 0x27bf) || (point >= 0x2b00 && point <= 0x2bff);
}
const bullet = (line: string) => /^[·•]/.test(line.trim());
const startsWithEmoji = (line: string) => emoji(line.trim());
function banner(line: string) {
  const characters = Array.from(line.trim().replace(/️$/, ''));
  return characters.length > 2 && emoji(characters[0]) && emoji(characters[characters.length - 1]);
}
const heading = (line: string) => !bullet(line) && startsWithEmoji(line) && /[｜|]/.test(line);
const featured = (line: string) => line.trim().startsWith('🔥');

// A number is a price when it carries a currency, the yuan sign (U+5143), a "/unit",
// an original-price prefix (U+539F U+4EF7, "regular price" or "was"), or closes its line
// after a space ("3 hours 26.6"). These are matching tokens, not displayed copy.
const PRICE = /(\u539f\u4ef7\s*|[Rr]egular price\s*|[Ww]as\s*)?((?:CAD|CNY)\s*)?(\d+(?:\.\d+)?)(\u5143)?(\/[^\s｜|，,。！!？?（()）、；;]+)?/g;
export function priceSegments(text: string): Segment[] {
  const parts: Segment[] = [];
  let at = 0;
  for (const match of text.matchAll(PRICE)) {
    const [whole, prefix = '', currency = '', amount, yuan = '', unit = ''] = match;
    const start = match.index ?? 0, end = start + whole.length;
    const closing = /\s/.test(text[start - 1] || '') && /^[！!。.]?\s*$/.test(text.slice(end));
    if (!prefix && !currency && !yuan && !unit && !closing) continue;
    if (start > at) parts.push(text.slice(at, start));
    parts.push({ prefix, currency: currency.trim(), amount, suffix: yuan + unit, original: !!prefix });
    at = end;
  }
  if (at < text.length) parts.push(text.slice(at));
  return parts;
}
const isMain = (part: Segment): part is Price => typeof part !== 'string' && !part.original;
const plain = (parts: Segment[]) => parts.map(part => typeof part === 'string' ? part : part.prefix + part.amount).join('');

function tidy(parts: Segment[]) {
  const result = [...parts];
  const edit = (index: number, change: (text: string) => string) => {
    if (typeof result[index] === 'string') result[index] = change(result[index] as string);
  };
  edit(0, text => text.replace(/^[\s：:，,]+/, ''));
  edit(result.length - 1, text => text.replace(/[\s：:，,]+$/, ''));
  const first = result[0], last = result[result.length - 1];
  if (typeof first === 'string' && typeof last === 'string' && /^[（(]/.test(first) && /[）)]$/.test(last)) {
    edit(0, text => text.slice(1));
    edit(result.length - 1, text => text.slice(0, -1));
  }
  return result.filter(part => part !== '');
}

function list(items: string[]): DetailBlock {
  const parsed = items.map(priceSegments);
  const mains = parsed.map(parts => parts.filter(isMain).length);
  if (items.length > 1 && items.every((item, i) => /[｜|]/.test(item) && mains[i] >= 2)) {
    return { kind: 'rows', items: items.map(item => {
      const [head, ...rest] = item.split(/\s*[｜|]\s*/);
      const parts = priceSegments(head), first = parts.findIndex(isMain);
      return { label: plain(parts.slice(0, first)).replace(/[\s：:]+$/, ''), cells: [parts.slice(first), ...rest.map(priceSegments)] };
    }) };
  }
  if (items.length > 1 && items.length <= 4 && mains.every(count => count === 1) && !items.some(item => /[｜|]/.test(item))) {
    return { kind: 'tiles', items: parsed.map(parts => {
      const index = parts.findIndex(isMain);
      return { price: parts[index] as Price, caption: tidy([...parts.slice(0, index), ...parts.slice(index + 1)]) };
    }) };
  }
  return { kind: 'list', items: parsed };
}

function blocks(lines: string[]) {
  const result: DetailBlock[] = [];
  let items: string[] = [];
  const flush = () => { if (items.length) result.push(list(items)); items = []; };
  for (const line of lines) {
    if (bullet(line)) { items.push(line.trim().replace(/^[·•]\s*/, '')); continue; }
    flush();
    result.push({ kind: /^\s/.test(line) ? 'note' : startsWithEmoji(line) ? 'lead' : 'text', segments: priceSegments(line.trim()) });
  }
  flush();
  return result;
}

function group(lines: string[]): DetailGroup {
  if (!featured(lines[0])) return { blocks: blocks(lines) };
  const lead = lines[0].trim(), at = lead.search(/[：:]/);
  return {
    featured: { title: priceSegments(at > 0 ? lead.slice(0, at) : lead), deal: at > 0 ? priceSegments(lead.slice(at + 1).trim()) : [] },
    blocks: blocks(lines.slice(1)),
  };
}

export function parseOfferDetails(source: string): OfferDetails {
  const groups = source.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/)
    .map(lines => lines.split('\n').filter(line => line.trim()))
    .filter(lines => lines.length);
  const details: OfferDetails = { title: '', parts: [] };
  let sections = 0;
  groups.forEach((lines, index) => {
    if (index === 0 && banner(lines[0])) {
      details.title = lines[0].trim();
      lines = lines.slice(1);
      if (!lines.length) return;
    }
    const current = details.parts[details.parts.length - 1];
    if (heading(lines[0])) {
      const [, label, name] = lines[0].trim().match(/^(.*?[｜|]\s*)(.*)$/) || ['', '', lines[0].trim()];
      details.parts.push({ kind: 'section', heading: [label, name], section: sections++, groups: lines.length > 1 ? [group(lines.slice(1))] : [] });
    } else if (index > 0 && banner(lines[0])) {
      details.parts.push({ kind: 'closing', heading: null, section: -1, groups: [group(lines)] });
    } else if (current && current.kind !== 'closing') {
      current.groups.push(group(lines));
    } else {
      details.parts.push({ kind: 'intro', heading: null, section: -1, groups: [group(lines)] });
    }
  });
  return details;
}
