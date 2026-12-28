const API = process.env.NEXT_PUBLIC_API_URL || 'https://api.godoclab.com/api';
const MAX_CUSTOM_CODE = 50_000;

export type CustomAttrMap = Record<string, string | boolean>;

export type ParsedCustomCode = {
  metas: CustomAttrMap[];
  links: CustomAttrMap[];
  styles: string[];
  scripts: { attrs: CustomAttrMap; content: string }[];
  bodyHtml: string;
};

export async function fetchCustomCodes(): Promise<{ headerCode: string; footerCode: string }> {
  try {
    const res = await fetch(`${API}/site-settings`, { cache: 'no-store' });
    if (!res.ok) return { headerCode: '', footerCode: '' };
    const data = (await res.json()) as { headerCode?: unknown; footerCode?: unknown };
    return {
      headerCode: clipCode(data.headerCode),
      footerCode: clipCode(data.footerCode),
    };
  } catch {
    return { headerCode: '', footerCode: '' };
  }
}

export function clipCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.length > MAX_CUSTOM_CODE ? raw.slice(0, MAX_CUSTOM_CODE) : raw;
}

export function parseCustomCode(html: string): ParsedCustomCode {
  const input = clipCode(html);
  const metas: CustomAttrMap[] = [];
  const links: CustomAttrMap[] = [];
  const styles: string[] = [];
  const scripts: { attrs: CustomAttrMap; content: string }[] = [];
  let bodyHtml = '';
  let i = 0;

  while (i < input.length) {
    const lt = input.indexOf('<', i);
    if (lt === -1) {
      bodyHtml += input.slice(i);
      break;
    }
    bodyHtml += input.slice(i, lt);

    if (input.startsWith('<!--', lt)) {
      const end = input.indexOf('-->', lt + 4);
      i = end === -1 ? input.length : end + 3;
      continue;
    }

    const nameMatch = input.slice(lt).match(/^<\/?([a-zA-Z][\w:-]*)\b/);
    if (!nameMatch) {
      bodyHtml += '<';
      i = lt + 1;
      continue;
    }

    const name = nameMatch[1].toLowerCase();
    const openEnd = findTagEnd(input, lt);
    if (openEnd === -1) {
      bodyHtml += input.slice(lt);
      break;
    }

    const openTag = input.slice(lt, openEnd + 1);
    const closing = openTag.startsWith('</');
    const selfClosing = /\/>$/.test(openTag) || name === 'meta' || name === 'link';

    if (closing) {
      bodyHtml += openTag;
      i = openEnd + 1;
      continue;
    }

    if (name === 'meta') {
      const attrs = safeAttrs(parseAttrs(openTag), 'meta');
      if (attrs) metas.push(attrs);
      i = openEnd + 1;
      continue;
    }

    if (name === 'link') {
      const attrs = safeAttrs(parseAttrs(openTag), 'link');
      if (attrs) links.push(attrs);
      i = openEnd + 1;
      continue;
    }

    if (name === 'script' || name === 'style' || name === 'noscript') {
      const close = findClosingTag(input, openEnd + 1, name);
      const content = close === null ? input.slice(openEnd + 1) : input.slice(openEnd + 1, close.start);
      i = close === null ? input.length : close.end;

      if (name === 'script') {
        const attrs = safeAttrs(parseAttrs(openTag), 'script');
        if (attrs) scripts.push({ attrs, content: attrs.src ? '' : content });
      } else if (name === 'style') {
        styles.push(content);
      } else {
        bodyHtml += `<noscript>${content}</noscript>`;
      }
      continue;
    }

    bodyHtml += openTag;
    i = openEnd + 1;
    if (selfClosing) continue;
  }

  return {
    metas,
    links,
    styles,
    scripts,
    bodyHtml: bodyHtml.trim(),
  };
}

function findTagEnd(input: string, start: number): number {
  let quote: '"' | "'" | null = null;
  for (let i = start + 1; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === '>') return i;
  }
  return -1;
}

function findClosingTag(
  input: string,
  from: number,
  name: string,
): { start: number; end: number } | null {
  const re = new RegExp(`</${name}\\s*>`, 'ig');
  re.lastIndex = from;
  const match = re.exec(input);
  if (!match) return null;
  return { start: match.index, end: match.index + match[0].length };
}

function parseAttrs(tag: string): CustomAttrMap {
  const attrs: CustomAttrMap = {};
  const inner = tag.replace(/^<\/?[a-zA-Z][\w:-]*/, '').replace(/\/?>$/, '');
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(inner))) {
    const key = match[1].toLowerCase();
    if (!key || key === '/') continue;
    const value = match[2] ?? match[3] ?? match[4];
    attrs[key] = value === undefined ? true : value;
  }
  return attrs;
}

function safeAttrs(attrs: CustomAttrMap, kind: 'meta' | 'link' | 'script'): CustomAttrMap | null {
  const next: CustomAttrMap = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key.startsWith('on')) continue;
    if (key === 'href' || key === 'src') {
      if (typeof value !== 'string' || !safeUrl(value)) return null;
    }
    next[reactAttrName(key)] = value;
  }

  if (kind === 'link' && typeof next.href !== 'string') return null;
  if (kind === 'script' && next.src !== undefined && typeof next.src !== 'string') return null;
  if (kind === 'meta' && !next.name && !next.property && !next.httpEquiv && !next.charSet) {
    return null;
  }
  return next;
}

function safeUrl(url: string): boolean {
  const value = url.trim();
  if (!value) return false;
  if (/^(https?:)?\/\//i.test(value)) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  return false;
}

function reactAttrName(key: string): string {
  if (key === 'class') return 'className';
  if (key === 'http-equiv') return 'httpEquiv';
  if (key === 'crossorigin') return 'crossOrigin';
  if (key === 'charset') return 'charSet';
  if (key === 'hreflang') return 'hrefLang';
  if (key === 'referrerpolicy') return 'referrerPolicy';
  return key;
}
