import { writeFileSync } from 'node:fs';
import { release } from './src/bundle.mjs';
const html = release();
writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('Built index.html (' + Buffer.byteLength(html) + ' bytes)');
