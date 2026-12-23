#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tempRoot = mkdtempSync(join(tmpdir(), 'vemoji-verify-'));
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

try {
  const packOutput = run('npm', ['pack', '--json', '--pack-destination', tempRoot], root);
  const packJson = JSON.parse(packOutput.slice(packOutput.indexOf('[')));
  const packInfo = packJson[0];
  const tarball = join(tempRoot, packInfo.filename);
  assert.ok(existsSync(tarball), 'npm pack did not create a tarball');

  const files = new Set(packInfo.files.map(file => file.path));
  const requiredFiles = [
    'package.json',
    'Readme.md',
    'CHANGELOG.md',
    'MIGRATION.md',
    'LICENSE',
    'lib/vue2/v-emoji-picker.esm.js',
    'lib/vue2/v-emoji-picker.cjs',
    'lib/vue2/v-emoji-picker.iife.js',
    'lib/vue3/v-emoji-picker.esm.js',
    'lib/vue3/v-emoji-picker.cjs',
    'types/vue2/index.d.ts',
    'types/vue3/index.d.ts'
  ];
  for (const file of requiredFiles) {
    assert.ok(files.has(file), `Missing packed file: ${file}`);
  }

  const installPackage = target => {
    const nodeModules = join(target, 'node_modules');
    const packageDir = join(nodeModules, 'v-emoji-picker');
    mkdirSync(packageDir, { recursive: true });
    run('tar', ['-xzf', tarball, '--strip-components=1', '-C', packageDir], target);
    return packageDir;
  };

  const assertExports = packageDir => {
    const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'));
    for (const entry of ['.', './vue2', './vue3']) {
      for (const condition of ['import', 'require', 'types']) {
        const target = manifest.exports[entry][condition];
        assert.ok(existsSync(join(packageDir, target)), `Missing export target ${entry}.${condition}: ${target}`);
      }
    }
  };

  const vue2Consumer = join(tempRoot, 'consumer-vue2');
  const vue2Package = installPackage(vue2Consumer);
  assertExports(vue2Package);
  symlinkSync(join(root, 'node_modules/vue'), join(vue2Consumer, 'node_modules/vue'), 'dir');
  writeFileSync(
    join(vue2Consumer, 'test.cjs'),
    `const assert = require('node:assert/strict');
const pkg = require('v-emoji-picker');
const vue2 = require('v-emoji-picker/vue2');
assert.ok(pkg.VEmojiPicker);
assert.equal(typeof pkg.default.install, 'function');
assert.equal(vue2.VEmojiPicker, pkg.VEmojiPicker);
assert.equal(pkg.categoriesDefault.length, 9);
assert.ok(pkg.emojisDefault.length > 1900);
console.log('vue2 CJS exports OK:', pkg.emojisDefault.length, 'emojis');`
  );
  console.log(run(process.execPath, ['test.cjs'], vue2Consumer).trim());

  const vue3Consumer = join(tempRoot, 'consumer-vue3');
  const vue3Package = installPackage(vue3Consumer);
  assertExports(vue3Package);
  symlinkSync(join(root, 'node_modules/vue3'), join(vue3Consumer, 'node_modules/vue'), 'dir');
  writeFileSync(
    join(vue3Consumer, 'test.mjs'),
    `import assert from 'node:assert/strict';
import pkg, { VEmojiPicker, categoriesDefault, emojisDefault } from 'v-emoji-picker/vue3';
assert.ok(VEmojiPicker);
assert.equal(typeof pkg.install, 'function');
assert.equal(categoriesDefault.length, 9);
assert.ok(emojisDefault.length > 1900);
console.log('vue3 ESM exports OK:', emojisDefault.length, 'emojis');`
  );
  console.log(run(process.execPath, ['test.mjs'], vue3Consumer).trim());
  console.log(`Package verification passed: ${packInfo.filename} (${packInfo.files.length} files, ${packInfo.size} bytes)`);
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}
