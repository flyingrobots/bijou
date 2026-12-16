/** Boundary adapter for the public Google Fonts catalog and CSS API. */
export async function download(url: URL, limit: number): Promise<Uint8Array> {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'bijou-markdown-font-demo' },
    signal: AbortSignal.timeout(15_000), redirect: 'error',
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Google Fonts request failed (${String(response.status)}). Use --offline or --font to load locally.`);
  }
  if (response.body === null) throw new Error('Google Fonts returned an empty response.');
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) throw new RangeError('Google Fonts response exceeds the download limit.');
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}

export interface GoogleFontFamily {
  readonly family: string;
  readonly dateAdded: string;
  readonly primaryScript: string;
  readonly style: string;
  readonly styles: readonly string[];
}

const FONT_STYLE = /^(?:[1-9][0-9]{0,2}|1000)i?$/u;

function defaultFontStyle(value: unknown): string {
  if (value === null || typeof value !== 'object') return '400';
  const weights = Object.keys(value).filter((style) => FONT_STYLE.test(style));
  if (weights.includes('400')) return '400';
  return weights.sort((a, b) =>
    Number(a.endsWith('i')) - Number(b.endsWith('i'))
    || Math.abs(Number.parseInt(a, 10) - 400) - Math.abs(Number.parseInt(b, 10) - 400),
  )[0] ?? '400';
}

export function parseGoogleFamilies(value: unknown, order: 'name' | 'date' = 'name'): GoogleFontFamily[] {
  if (typeof value !== 'object' || value === null || !('familyMetadataList' in value)
    || !Array.isArray(value.familyMetadataList) || value.familyMetadataList.length > 10_000) {
    throw new Error('Invalid Google Fonts catalog.');
  }
  const families = new Map<string, GoogleFontFamily>();
  for (const raw of value.familyMetadataList) {
    const entry: unknown = raw;
    if (typeof entry !== 'object' || entry === null || !('family' in entry)
      || typeof entry.family !== 'string' || entry.family.length === 0 || entry.family.length > 200
      || hasControlCharacters(entry.family)) throw new Error('Invalid Google Fonts family.');
    const dateAdded = 'dateAdded' in entry && typeof entry.dateAdded === 'string' ? entry.dateAdded : '';
    const primaryScript = 'primaryScript' in entry && typeof entry.primaryScript === 'string'
      && /^[A-Z][a-z]{3}$/u.test(entry.primaryScript) ? entry.primaryScript : '';
    const previous = families.get(entry.family);
    if (previous === undefined || dateAdded > previous.dateAdded) {
      const fonts = 'fonts' in entry ? entry.fonts : undefined;
      const style = defaultFontStyle(fonts);
      const styles = typeof fonts === 'object' && fonts !== null
        ? Object.keys(fonts).filter((value) => FONT_STYLE.test(value)) : [];
      families.set(entry.family, { family: entry.family, dateAdded, primaryScript, style, styles });
    }
  }
  if (families.size === 0) throw new Error('Google Fonts catalog is empty.');
  return [...families.values()].sort((a, b) =>
    (order === 'date' ? b.dateAdded.localeCompare(a.dateAdded) : 0) || a.family.localeCompare(b.family),
  );
}

export function parseGoogleCatalog(value: unknown, order: 'name' | 'date' = 'name'): string[] {
  return parseGoogleFamilies(value, order).map(({ family }) => family);
}

export async function googleFontCatalog(order: 'name' | 'date' = 'name'): Promise<GoogleFontFamily[]> {
  const bytes = await download(new URL('https://fonts.google.com/metadata/fonts'), 8_388_608);
  const value: unknown = JSON.parse(new TextDecoder().decode(bytes));
  return parseGoogleFamilies(value, order);
}

export async function googleFamilies(): Promise<string[]> {
  return (await googleFontCatalog()).map(({ family }) => family);
}

export function googleFontUrl(css: string): URL {
  const matches = [...css.matchAll(/src:\s*url\((https:\/\/[^)]+)\)\s*format\(['"]truetype['"]\)/gu)];
  const urls = [...new Set(matches.map((match) => match[1]))];
  if (urls.length !== 1 || urls[0] === undefined) throw new Error('This family does not provide one TrueType file. Use a local TTF/OTF with --font.');
  const url = new URL(urls[0]);
  if (url.hostname !== 'fonts.gstatic.com' || url.protocol !== 'https:' || url.username !== '' || url.password !== '') {
    throw new Error('Unexpected Google Fonts download URL.');
  }
  return url;
}

export async function googleFont(family: string, style = '400', sample?: string): Promise<Uint8Array> {
  if (family.trim() === '' || family.length > 200 || hasControlCharacters(family)) throw new Error('Invalid font family.');
  if (!FONT_STYLE.test(style)) throw new Error('Invalid font style.');
  const url = new URL('https://fonts.googleapis.com/css2');
  const axes = style === '400' ? '' : style.endsWith('i')
    ? `:ital,wght@1,${style.slice(0, -1)}`
    : `:wght@${style}`;
  url.searchParams.set('family', family + axes);
  if (sample !== undefined) url.searchParams.set('text', sample);
  const css = new TextDecoder().decode(await download(url, 65_536));
  return download(googleFontUrl(css), 8_388_608);
}

function hasControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.codePointAt(0) ?? 0;
    return code < 32 || (code >= 127 && code <= 159);
  });
}
