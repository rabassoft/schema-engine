// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Run from the consuming project. Local prerelease peers can pass pnpm's
// strict resolution, so check both sides of the actual installation.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

// Preserve the historical no-argument check. Opt in to later pairs explicitly.
const args = process.argv.slice(2);
assert.ok(args.length <= 1, 'Expected at most one version flag');
const requested = [
  '0.6.0',
  '0.7.0',
  '0.8.0',
  '0.10.0',
  '0.11.0',
  '0.12.0',
  '0.12.1',
].find((candidate) => args[0] === '--version=' + candidate);
const version =
  args.length === 0
    ? '0.5.0'
    : (requested ??
      assert.fail(
        'Expected --version=0.6.0, --version=0.7.0, --version=0.8.0, --version=0.10.0, --version=0.11.0, --version=0.12.0 or --version=0.12.1',
      ));
const core = '@rabassoft/schema-engine';
const angular = core + '-angular';
const app = createRequire(resolve('package.json'));

function installed(from, name, entry) {
  const file = from.resolve(name + entry);
  const root = resolve(dirname(file), '..');
  const manifest = JSON.parse(
    readFileSync(resolve(root, 'package.json'), 'utf8'),
  );
  assert.equal(manifest.name, name);
  assert.equal(
    manifest.version,
    version,
    `${name}${entry}: expected ${version}, found ${manifest.version}`,
  );
  return { file, manifest, root };
}

function checkEntries({ root, manifest }, entries) {
  for (const suffix of entries) {
    const entry = manifest.exports['.' + suffix];
    const js = resolve(root, entry.import);
    assert.ok(statSync(js).isFile(), js);
    assert.ok(statSync(resolve(root, entry.types)).isFile(), entry.types);
    assert.equal(app.resolve(manifest.name + suffix), js);
  }
}

const adapter = installed(app, angular, '/item');
assert.equal(adapter.manifest.peerDependencies[core], version);
const selection = installed(app, core, '/selection');
const peer = installed(createRequire(adapter.file), core, '/selection');
assert.equal(
  peer.file,
  selection.file,
  'The adapter and application resolve different core instances',
);
checkEntries(adapter, ['', '/item']);
checkEntries(selection, ['', '/compiler', '/runtime', '/selection']);
const cli = selection.manifest.bin['schema-engine'];
assert.equal(cli, 'bin/schema-engine.mjs');
assert.ok(statSync(resolve(selection.root, cli)).isFile(), cli);
console.log(
  `Verified a shared schema-engine ${version} core and Angular adapter.`,
);
