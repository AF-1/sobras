// Generates all README badges as SVG files from repos/lms/public.xml
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname } from 'node:path';
import { makeBadge } from 'badge-maker';
import { allBadges } from './badges.mjs';

const badges = allBadges(); // read everything first, delete old files only on success
rmSync('badges', { recursive: true, force: true });

for (const { file, label, message, color } of badges) {
  const path = `badges/${file}.svg`;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, makeBadge({ label, message, color }));
}
console.log(`Generated ${badges.length} badges`);
