// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  normalizeTarballGzip,
  runPnpm,
  workspaceRoot as repo,
} from '../release-candidate-utils.mjs';
import {
  assertAvailable,
  json,
  parseVersion,
  paths,
  reserve,
  seal,
  sha,
} from './archive.mjs';

const core = '@rabassoft/schema-engine';
const fromRepo = (...parts) => readFileSync(join(repo, ...parts));
const git = (...args) =>
  execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();

function pack(dir, role, version) {
  const source = join(repo, 'packages', role);
  const pkg = join(dir, 'packages', role);
  const manifest = JSON.parse(readFileSync(join(source, 'package.json')));
  assert.equal(manifest.name, role === 'core' ? core : core + '-angular');
  manifest.version = version;
  manifest.private = true;
  delete manifest.publishConfig;
  if (role === 'angular') {
    manifest.peerDependencies[core] = version;
    manifest.devDependencies[core] = version;
  }
  mkdirSync(pkg, { recursive: true });
  writeFileSync(join(pkg, 'package.json'), json(manifest));
  for (const name of [...manifest.files, 'tsconfig.build.json']) {
    if (name !== 'dist')
      cpSync(join(source, name), join(pkg, name), { recursive: true });
  }
  // Build in an empty dist. Resolve Angular against the staged core.
  execFileSync(
    join(repo, 'node_modules/.bin', role === 'core' ? 'tsc' : 'ngc'),
    ['-p', 'tsconfig.build.json'],
    { cwd: pkg, stdio: 'inherit' },
  );
  runPnpm(['pack', '--pack-destination', dir], { cwd: pkg });
  const name =
    manifest.name.slice(1).replace('/', '-') + '-' + version + '.tgz';
  return [name, readFileSync(normalizeTarballGzip(join(dir, name)))];
}

export function buildPair(version) {
  const dir = mkdtempSync(join(tmpdir(), 'schema-build-'));
  try {
    writeFileSync(
      join(dir, 'tsconfig.base.json'),
      fromRepo('tsconfig.base.json'),
    );
    mkdirSync(join(dir, 'node_modules/@rabassoft'), { recursive: true });
    for (const dep of ['@angular', 'rxjs', 'tslib'])
      symlinkSync(
        join(repo, 'node_modules', dep),
        join(dir, 'node_modules', dep),
        'junction',
      );
    const base = pack(dir, 'core', version);
    symlinkSync(
      join(dir, 'packages/core'),
      join(dir, 'node_modules', core),
      'junction',
    );
    return Object.fromEntries([base, pack(dir, 'angular', version)]);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
}

export function consumerFiles() {
  const files = {};
  const fixtures = join(import.meta.dirname, 'fixtures');
  for (const name of [
    'check-install.mjs',
    'config-probe.mjs',
    'probe.mjs',
    'verify.mjs',
    'teardown.mjs',
    'teardown-fixture.mjs',
    'browser-runner.mjs',
    'ejemplo.ts.in',
    'property-frame.ts.in',
    'tests/inspect-drafts.ts.in',
    'tests/vitest.config.ts.in',
    'tests/tsconfig.json',
    'tests/tsconfig.strict.json',
    'keyboard.cjs',
    'navigation.cjs',
    'decimal.cjs',
    'ordered.cjs',
    'pending.cjs',
    'rejection.cjs',
  ]) {
    const bytes = readFileSync(join(fixtures, name));
    const key =
      name === 'browser-runner.mjs'
        ? 'controlled-editing/run.mjs'
        : name.replace(/\.in$/, '');
    files[key] = bytes;
  }
  for (const name of [
    'browser',
    'fixture',
    'matrix',
    'matrix.test',
    'owner',
    'owner.test',
    'refusals',
    'selection',
  ]) {
    const file = 'controlled-editing/' + name + '.mjs';
    files[file] = fromRepo('scripts', file);
  }
  const tests = {
    core: [
      'wizard-runtime.test',
      'form-changes.test',
      'field-inspection.test',
      'field-location.test',
    ],
    angular: [
      'control-config.test',
      'json-control-values.test',
      'input-readiness.test',
      'rapid-input.test',
      'generic.spec',
      'field-navigation.test',
      'selection-feedback.test',
      'input-validation.test',
      'presentation-teardown.test',
      'item-acceptance.test',
      'setup',
    ],
  };
  for (const [role, names] of Object.entries(tests))
    for (const name of names) {
      const file = name + '.ts';
      const code = fromRepo('packages', role, 'test', file)
        .toString()
        .replaceAll('../src/index.js', core)
        .replaceAll('../src/selection-entry.js', core + '/selection')
        .replaceAll('../src/runtime-entry.js', core + '/runtime')
        .replaceAll('../dist/index.js', core + '-angular')
        .replaceAll('../dist/item.js', core + '-angular/item');
      assert(!code.includes('../src/') && !code.includes('../dist/'), file);
      // The file-based conformance fixtures require file URLs, not a DOM origin.
      files['tests/' + file] = Buffer.from(
        (code.includes("from 'node:fs'")
          ? '// @vitest-environment node\n'
          : '') + code,
      );
    }
  for (const name of ['field-inspection', 'form-changes']) {
    const file = 'test/conformance/' + name + '.json';
    files['tests/conformance/' + name + '.json'] = fromRepo(
      'packages/core',
      file,
    );
  }
  return files;
}

export function prepare(p) {
  assertAvailable(p);
  const commit = git('rev-parse', 'HEAD');
  const source = {
    commit,
    dirty: Boolean(git('status', '--porcelain')),
    node: process.version,
    pnpm: runPnpm(['--version']).trim(),
    lock: sha(fromRepo('pnpm-lock.yaml')),
  };
  const pair = buildPair(p.version);
  const sums = Object.entries(pair)
    .map(([name, bytes]) => sha(bytes) + '  ' + name + '\n')
    .join('');
  const data = { ...pair, ...consumerFiles(), SHA256SUMS: Buffer.from(sums) };
  for (const name of ['README', 'PARA-CLAUDE']) {
    data[name + '.md'] = Buffer.from(
      fromRepo('scripts/candidate', name + '.md.in')
        .toString()
        .replaceAll('{{version}}', p.version)
        .replaceAll('{{commit}}', commit)
        .replaceAll(
          '{{state}}',
          source.dirty ? 'con cambios locales' : 'limpio',
        ),
    );
  }
  assert.equal(
    git('rev-parse', 'HEAD'),
    commit,
    'HEAD changed during preparation',
  );
  reserve(p);
  return seal(p, data, source);
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const p = paths(
    resolve(repo, '.release'),
    parseVersion(process.argv.slice(2)),
  );
  const result = prepare(p);
  console.log(p.zip, result.zip);
}
