// List of all badges, used by generate.mjs
import { readFileSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';

export const XML_FILE = 'repos/lms/public.xml';

// Badges with fixed text
export const STATIC_BADGES = [
  { file: 'static/external-api', label: 'External API', message: 'available', color: 'blueviolet' },
  { file: 'static/min-dpl-4.0', label: 'Min. Dynamic Playlists Version Required', message: '4.0', color: 'red' },
];

// Applet targets that get their own release badge
const APPLET_TARGETS = {
  jivelite: 'piCorePlayer',
  fab4: 'SB Touch',
  squeezeplay: 'SqueezePlay',
  baby: 'SB Radio',
};

// Plugins without badges (archived repos)
const SKIP_PLUGINS = ['DarkDefaultSkin'];

export function allBadges() {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (name) => name === 'plugin' || name === 'applet',
  });
  // The second argument makes the parser reject invalid XML
  const root = parser.parse(readFileSync(XML_FILE, 'utf8'), true)?.extensions;
  const plugins = root?.plugins?.plugin;
  const applets = root?.applets?.applet ?? [];
  // Abort on a broken XML file so that the existing badges are kept
  if (!plugins?.length) throw new Error(`No plugins found in ${XML_FILE}`);

  const badges = [];
  const add = (file, label, message, color) => {
    if (!message) throw new Error(`Missing value for ${file}`);
    badges.push({ file, label, message, color });
  };

  for (const p of plugins) {
    if (SKIP_PLUGINS.includes(p.name)) continue;
    add(`${p.name}/release`, 'Latest Release', p.version, 'blue');
    add(`${p.name}/min-lms`, 'Min. LMS Version Required', p.minTarget, 'darkgreen');
  }
  for (const a of applets) {
    const device = APPLET_TARGETS[a.target];
    if (device) add(`${a.name}/release-${a.target}`, `Latest Release for ${device}`, a.version, 'blue');
  }
  badges.push(...STATIC_BADGES);
  return badges;
}
