// Compares each generated badge byte by byte with the original from shields.io
import { readFileSync } from 'node:fs';
import { allBadges } from './badges.mjs';

let different = 0;
let unavailable = 0;
for (const { file, original } of allBadges()) {
  try {
    const res = await fetch(original, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const theirs = (await res.text()).trim();
    const ours = readFileSync(`badges/${file}.svg`, 'utf8').trim();
    if (ours === theirs) {
      console.log(`IDENTICAL    ${file}`);
    } else {
      different++;
      console.log(`DIFFERENT    ${file}\n  ours:   ${ours}\n  theirs: ${theirs}`);
    }
  } catch (err) {
    unavailable++;
    console.log(`UNAVAILABLE  ${file}: ${err.message}`);
  }
}
console.log(`Different: ${different}, unavailable: ${unavailable}`);
if (different || unavailable) process.exitCode = 1;
