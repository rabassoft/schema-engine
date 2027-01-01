// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  workspaceRoot as repo,
  readTarballJson,
} from '../release-candidate-utils.mjs';
import { measureRoutes } from '../controlled-editing/transfer.mjs';
import { consumerChecks, versions } from './fixtures/verify.mjs';
import { check, json, parseVersion, paths } from './archive.mjs';
import { model, pilot, runChecks } from './evidence.mjs';

const core = '@rabassoft/schema-engine';
const packages = [core, core + '-angular'];
export function inspect(p) {
  const { source, files, zip } = check(p);
  assert(
    readFileSync(join(p.dir, 'verify.mjs')).equals(
      readFileSync(join(import.meta.dirname, 'fixtures/verify.mjs')),
    ),
    'Candidate runner differs from this checkout',
  );
  const pair = {};
  let sums = '';
  for (const name of packages) {
    const tgz = name.slice(1).replace('/', '-') + '-' + p.version + '.tgz';
    const pkg = readTarballJson(join(p.dir, tgz), 'package/package.json');
    assert.equal(pkg.name, name);
    assert.equal(pkg.version, p.version);
    assert.equal(pkg.private, true);
    assert(!('publishConfig' in pkg));
    if (name !== core) assert.equal(pkg.peerDependencies[core], p.version);
    pair[tgz] = files[tgz].sha256;
    sums += pair[tgz] + '  ' + tgz + '\n';
  }
  assert.equal(readFileSync(join(p.dir, 'SHA256SUMS'), 'utf8'), sums);
  return { zip, source, pair };
}

export function verify(p, pilotFile) {
  mkdirSync(p.root, { recursive: true });
  assert(lstatSync(p.root).isDirectory());
  const attempt = mkdtempSync(join(p.root, 'verification-' + p.version + '-'));
  const file = join(attempt, 'report.json');
  const temp = mkdtempSync(join(tmpdir(), 'candidate-verify-'));
  const report = {
    version: p.version,
    status: 'failed',
    node: process.version,
    started: new Date().toISOString(),
    checks: {},
  };
  console.log('Report:', file);
  const checks = {
    artifacts: () => inspect(p),
  };
  for (const version of versions) {
    const cwd = join(temp, version);
    checks[version + '/copy'] = () => cpSync(p.dir, cwd, { recursive: true });
    for (const [name, fn] of Object.entries(consumerChecks(cwd, version)))
      checks[version + '/' + name] = fn;
  }
  checks.routes = () => {
    // Measure the pair installed by npm in the same version as the model.
    const modules = join(temp, '22.0.6', 'node_modules');
    for (const [i, name] of packages.entries())
      symlinkSync(
        join(modules, name),
        join(temp, ['core', 'angular'][i]),
        'junction',
      );
    return model(measureRoutes(temp, p.version));
  };
  checks.integrity = () => {
    const final = inspect(p);
    assert.deepEqual(
      final,
      report.checks.artifacts.evidence,
      'Candidate changed while verifying',
    );
    return final.zip;
  };
  if (pilotFile)
    checks.rbTable = () =>
      pilot(
        JSON.parse(readFileSync(pilotFile, 'utf8')),
        report.checks.artifacts.evidence.zip,
      );
  else
    report.checks.rbTable = {
      status: 'not-run',
      reason: 'No consumer measurements supplied',
    };
  try {
    runChecks(report.checks, checks, (key) => console.log('Checking', key));
    report.status = 'passed';
  } finally {
    report.finished = new Date().toISOString();
    try {
      writeFileSync(file, json(report), { flag: 'wx' });
    } finally {
      rmSync(temp, { force: true, recursive: true });
    }
  }
  return report;
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= join(repo, '.playwright-browsers');
  const args = process.argv.slice(2);
  const pilotFile = args.at(-1)?.startsWith('--pilot=')
    ? args.pop().slice(8)
    : undefined;
  assert(pilotFile !== '', 'Expected --pilot=path');
  const result = verify(
    paths(join(repo, '.release'), parseVersion(args)),
    pilotFile,
  );
  console.log('Local verification', result.status);
}
