// Generates all README badges as SVG files from repos/lms/public.xml
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { makeBadge } from 'badge-maker';
import { allBadges } from './badges.mjs';

// Existing files are only overwritten, never deleted, so no README link can break
const badges = allBadges();

for (const { file, label, message, color } of badges) {
  const path = `badges/${file}.svg`;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, makeBadge({ label, message, color }));
}
console.log(`Generated ${badges.length} badges`);
