// No bundler dependencies. Read paths relative to this file, never the caller.
import { readFileSync } from 'node:fs';
const source = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
export const modelSource = ['common.js', 'geometry.js', 'observers.js', 'calculus.js', 'dynamics.js']
  .map(source)
  .join('\n');

export function release() {
  const template = source('page.html');
  const js = modelSource + '\n' + source('interface.js');
  const css = source('style.css');
  if (!template.includes('/* STYLES */') || !template.includes('/* APPLICATION */')) {
    throw new Error('The page template must include both inline asset slots.');
  }
  if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error('Embedded closing tag');
  new Function(js); // Check syntax before replacing a working release.
  return template.replace('/* STYLES */', () => css.trimEnd()).replace('/* APPLICATION */', () => js.trimEnd());
}
