import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { release } from '../src/bundle.mjs';

test('The standalone release matches the source and needs no external assets', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(release() === html, 'Run npm run build to refresh index.html');
  assert.doesNotMatch(
    html,
    /<(?:script|img|audio|video|iframe|source)\b[^>]*\bsrc\s*=|@import\s|url\(["']?https?:|\bfetch\s*\(|\bimport\s*\(/i,
  );
  assert.match(html, /<\/html>\s*$/);
});
