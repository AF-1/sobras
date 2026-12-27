// Single list of all badges, used by generate.mjs and compare.mjs
import { readFileSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';

export const XML_FILE = 'repos/lms/public.xml';
const XML_URL = `https://raw.githubusercontent.com/AF-1/sobras/main/${XML_FILE}`;

// Badges with fixed text. "path" is the original shields.io path.
export const STATIC_BADGES = [
  { file: 'static/external-api', path: '/badge/External%20API-available-blueviolet', label: 'External API', message: 'available', color: 'blueviolet' },
  { file: 'static/min-dpl-4.0', path: '/badge/Min._Dynamic_Playlists_Version_Required-4.0-red', label: 'Min. Dynamic Playlists Version Required', message: '4.0', color: 'red' },
  { file: 'static/min-lms-7.9', path: '/badge/Min._LMS_Version_Required-7.9-darkgreen', label: 'Min. LMS Version Required', message: '7.9', color: 'darkgreen' },
  { file: 'static/max-lms-8.5', path: '/badge/MAX._LMS_Version_Supported-8.5.x-red', label: 'MAX. LMS Version Supported', message: '8.5.x', color: 'red' },
];

// Applet targets that get their own release badge
const APPLET_TARGETS = {
  jivelite: 'piCorePlayer',
  fab4: 'SB Touch',
  squeezeplay: 'SqueezePlay',
  baby: 'SB Radio',
};

function originalUrl(query, label, color) {
  const params = new URLSearchParams({ url: XML_URL, query, label });
  if (color) params.set('color', color);
  return `https://img.shields.io/badge/dynamic/xml?${params.toString().replaceAll('+', '%20')}`;
}

export function allBadges() {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    isArray: (name) => name === 'plugin' || name === 'applet',
  });
  const root = parser.parse(readFileSync(XML_FILE, 'utf8'))?.extensions;
  const plugins = root?.plugins?.plugin;
  const applets = root?.applets?.applet ?? [];
  // Abort on a broken XML file so that the existing badges are kept
  if (!plugins?.length) throw new Error(`No plugins found in ${XML_FILE}`);

  const badges = [];
  const add = (file, label, message, color, query, queryColor) => {
    if (!message) throw new Error(`Missing value for ${file}`);
    badges.push({ file, label, message, color, original: originalUrl(query, label, queryColor) });
  };

  for (const p of plugins) {
    const q = `//*[local-name()='plugin' and @name='${p.name}']`;
    add(`${p.name}/release`, 'Latest Release', p.version, 'blue', `${q}/@version`);
    add(`${p.name}/min-lms`, 'Min. LMS Version Required', p.minTarget, 'darkgreen', `${q}/@minTarget`, 'darkgreen');
  }
  for (const a of applets) {
    const device = APPLET_TARGETS[a.target];
    if (!device) continue;
    const q = `//*[local-name()='applet' and @target='${a.target}' and @name='${a.name}']`;
    add(`${a.name}/release-${a.target}`, `Latest Release for ${device}`, a.version, 'blue', `${q}/@version`);
  }
  for (const s of STATIC_BADGES) {
    badges.push({ ...s, original: `https://img.shields.io${s.path}` });
  }
  return badges;
}
