import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..');
const FONT_DIR = join(ROOT, 'assets', 'fonts', 'space-mono');

/** The upstream release the font was taken from: https://github.com/googlefonts/spacemono, fonts/ttf/. */
const FONT_SHA256 = 'cdcc95eddee312879a9728494e595f591cb159f3f276d79bc58673dec7e57138';

describe('the font of the font demos', () => {
  it('checks in Space Mono Bold Italic unmodified', () => {
    const bytes = readFileSync(join(FONT_DIR, 'SpaceMono-BoldItalic.ttf'));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(FONT_SHA256);
  });
});
