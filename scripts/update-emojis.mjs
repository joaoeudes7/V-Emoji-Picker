#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const sourceUrl = process.env.EMOJI_DATASOURCE_URL || 'https://unpkg.com/emoji-datasource@16.0.0/emoji.json';
const targetFile = resolve(root, 'src/utils/emojis.ts');

const categoryMap = {
  'Smileys & Emotion': 'Peoples',
  'People & Body': 'Peoples',
  'Animals & Nature': 'Nature',
  'Food & Drink': 'Foods',
  'Activities': 'Activity',
  'Objects': 'Objects',
  'Travel & Places': 'Places',
  'Symbols': 'Symbols',
  'Flags': 'Flags'
};
const categoryOrder = ['Peoples', 'Nature', 'Foods', 'Activity', 'Objects', 'Places', 'Symbols', 'Flags'];

const toChar = unified => unified.split('-').map(part => String.fromCodePoint(parseInt(part, 16))).join('');
const normalizeKey = value => value.replace(/[\uFE0F\u200D]/g, '');
const toSnake = value => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const unique = values => [...new Set(values.filter(Boolean))];
const skinToneCodes = {
  '1F3FB': '1',
  '1F3FC': '2',
  '1F3FD': '3',
  '1F3FE': '4',
  '1F3FF': '5'
};
const extractSkinVariations = item => {
  const variations = {};
  for (const [key, variation] of Object.entries(item.skin_variations || {})) {
    const tone = skinToneCodes[key];
    if (tone && variation && variation.unified) variations[tone] = toChar(variation.unified);
  }
  return Object.keys(variations).length ? variations : undefined;
};

const extractOldEntries = source => {
  const map = new Map();
  const entries = [];
  if (!source) return { map, entries };
  const pattern = /new Emoji\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*\[(.*?)\](?:,[^)]*)?\)/g;
  let match;
  while ((match = pattern.exec(source))) {
    const data = JSON.parse(match[1]);
    const category = JSON.parse(match[2]);
    const aliases = JSON.parse(`[${match[3]}]`);
    const key = normalizeKey(data);
    map.set(key, unique([...(map.get(key) || []), ...aliases]));
    entries.push({ data, category, aliases });
  }
  return { map, entries };
};

const escapeString = value => JSON.stringify(value);

const response = await fetch(sourceUrl);
if (!response.ok) throw new Error(`Failed to fetch ${sourceUrl}: ${response.status}`);
const upstream = await response.json();
let oldSource = '';
try {
  oldSource = readFileSync(process.env.EMOJI_LEGACY_FILE || targetFile, 'utf8');
} catch (_error) {
  oldSource = '';
}
const { map: oldAliases, entries: oldEntries } = extractOldEntries(oldSource);

const upstreamEntries = new Map();
for (const item of upstream) {
  const category = categoryMap[item.category];
  if (!category || !item.unified) continue;
  const data = toChar(item.unified);
  const key = normalizeKey(data);
  const aliases = [...(oldAliases.get(key) || [])];

  for (const shortName of item.short_names || [item.short_name]) {
    if (!shortName) continue;
    if (shortName.startsWith('flag-')) {
      aliases.push(toSnake(shortName.slice(5)));
    } else {
      aliases.push(toSnake(shortName));
    }
  }
  if (category === 'Flags' && item.name) {
    aliases.push(toSnake(item.name.replace(/\s+flag$/i, '')));
  }
  if (key === normalizeKey('🤣')) aliases.push('rolling_on_the_floor_laughing');
  if (key === normalizeKey('😌')) aliases.push('relieved');

  upstreamEntries.set(key, {
    data,
    category,
    aliases: unique(aliases),
    addedIn: item.added_in || undefined,
    skinVariations: extractSkinVariations(item),
    sortOrder: item.sort_order ?? 0
  });
}

// Preserve the legacy order (and legacy entries) so persisted frequently-used
// indices in localStorage keep pointing at the same emojis after upgrades.
const result = [];
const usedKeys = new Set();
for (const legacy of oldEntries) {
  const key = normalizeKey(legacy.data);
  const current = upstreamEntries.get(key);
  if (!current) continue;
  const mergedAliases = unique([
    ...(oldAliases.get(key) || []),
    ...legacy.aliases,
    ...current.aliases
  ]);
  result.push({
    data: legacy.data,
    category: legacy.category,
    aliases: mergedAliases,
    addedIn: current.addedIn,
    skinVariations: current.skinVariations,
    sortOrder: current.sortOrder
  });
  usedKeys.add(key);
}

const additions = [...upstreamEntries.entries()]
  .filter(([key]) => !usedKeys.has(key))
  .map(([, item]) => item)
  .sort((a, b) => {
    const categoryDiff = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    if (categoryDiff !== 0) return categoryDiff;
    return (a.sortOrder - b.sortOrder) || a.data.localeCompare(b.data);
  });
result.push(...additions);

const lines = result.map(item => {
  const args = [
    escapeString(item.data),
    escapeString(item.category),
    `[${item.aliases.map(escapeString).join(', ')}]`
  ];
  if (item.addedIn || item.skinVariations) {
    args.push(item.addedIn ? escapeString(item.addedIn) : 'undefined');
    if (item.skinVariations) args.push(JSON.stringify(item.skinVariations));
  }
  return `  new Emoji(${args.join(', ')})`;
});
const output = `// Generated from emoji-datasource 16.0.0 (Unicode 16.0) by scripts/update-emojis.mjs.\n// Existing order and aliases are preserved for backwards compatibility.\nimport { Emoji, IEmoji } from '../models/Emoji';\n\nexport const emojisDefault: IEmoji[] = [\n${lines.join(',\n')}\n];\n`;
writeFileSync(targetFile, output);
const counts = result.reduce((acc, item) => {
  acc[item.category] = (acc[item.category] || 0) + 1;
  return acc;
}, {});
console.log(`Wrote ${result.length} emojis to ${targetFile}`);
console.log(counts);
