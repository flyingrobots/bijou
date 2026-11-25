import { readExampleDocsDocument } from '../_shared/documents.js';
import { stripMarkdownFrontmatter } from './app-markdown-text.js';
export { countMarkdownHeadings, stripMarkdownFrontmatter } from './app-markdown-text.js';

export function readMarkdownDoc(path: string): string {
  return stripMarkdownFrontmatter(readExampleDocsDocument(path)).trim();
}

export function readMarkdownDocExcerpt(path: string, stopAtHeadings: readonly string[]): string {
  const content = readMarkdownDoc(path);
  const lines = content.split('\n');
  const stopIndex = lines.findIndex((line) => stopAtHeadings.includes(line.trim()));
  // A renamed heading used to make DOGFOOD show the whole document silently.
  if (stopIndex === -1) throw new Error(`${path}: no stop heading ${stopAtHeadings.join(' | ')}`);
  return lines.slice(0, stopIndex).join('\n').trim();
}
