// Injects the LESSONS data from lib/curriculum.js into index.html between
// the CURRICULUM markers, so the single-file frontend and the API always
// share identical lesson data. Run after editing lib/curriculum.js:
//   node scripts/sync-curriculum.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { LESSONS } from '../lib/curriculum.js';

const path = new URL('../index.html', import.meta.url);
const html = readFileSync(path, 'utf8');
const start = '/*CURRICULUM_START*/';
const end = '/*CURRICULUM_END*/';
const i = html.indexOf(start);
const j = html.indexOf(end);
if (i === -1 || j === -1 || j < i) {
  console.error('Curriculum markers not found in index.html');
  process.exit(1);
}
// Escape closing tags so lesson code containing </script> cannot break
// out of the inline script element. <\/ is a valid JSON string escape.
const json = JSON.stringify(LESSONS).replace(/<\//g, '<\\/');
const injected = `${start}\nvar LESSONS=${json};\n`;
writeFileSync(path, html.slice(0, i) + injected + html.slice(j));
console.log('Synced', Object.keys(LESSONS).length, 'tracks into index.html');
