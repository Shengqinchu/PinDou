// Presentation only: the owner's announcement stays one editable text per language.
// A line opening and closing with an emoji is a banner (title or sign-off), an emoji
// line with "｜" starts an activity, "·" lines are list items and indented lines are notes.
export type DetailBlock = { kind: 'lead' | 'text' | 'note'; text: string } | { kind: 'list'; items: string[] };
export type DetailPart = { kind: 'intro' | 'section' | 'closing'; heading: string; section: number; blocks: DetailBlock[][] };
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

function blocks(lines: string[]) {
  const result: DetailBlock[] = [];
  for (const line of lines) {
    const text = line.trim();
    const last = result[result.length - 1];
    if (bullet(line)) {
      const item = text.replace(/^[·•]\s*/, '');
      if (last?.kind === 'list') last.items.push(item);
      else result.push({ kind: 'list', items: [item] });
    } else result.push({ kind: /^\s/.test(line) ? 'note' : startsWithEmoji(line) ? 'lead' : 'text', text });
  }
  return result;
}

export function parseOfferDetails(source: string): OfferDetails {
  const groups = source.replace(/\r\n?/g, '\n').split(/\n[ \t]*\n/)
    .map(group => group.split('\n').filter(line => line.trim()))
    .filter(group => group.length);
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
      details.parts.push({ kind: 'section', heading: lines[0].trim(), section: sections++, blocks: lines.length > 1 ? [blocks(lines.slice(1))] : [] });
    } else if (index > 0 && banner(lines[0])) {
      details.parts.push({ kind: 'closing', heading: '', section: -1, blocks: [blocks(lines)] });
    } else if (current && current.kind !== 'closing') {
      current.blocks.push(blocks(lines));
    } else {
      details.parts.push({ kind: 'intro', heading: '', section: -1, blocks: [blocks(lines)] });
    }
  });
  return details;
}
