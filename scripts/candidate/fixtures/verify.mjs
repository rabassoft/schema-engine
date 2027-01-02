// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

export const versions = ['22.0.6', '22.3.4'];
const read = (cwd, path) => JSON.parse(readFileSync(join(cwd, path), 'utf8'));

export function verifyUnits(result) {
  assert.equal(result.testResults.length, 14, 'Missing consumer suite');
  const completed = [];
  for (const suite of result.testResults) {
    assert.equal(suite.status, 'passed', suite.name);
    for (const test of suite.assertionResults) {
      assert.equal(test.status, 'passed', test.fullName);
      completed.push(basename(suite.name) + '/' + test.fullName);
    }
  }
  assert.equal(completed.length, 518, 'Incomplete unit suite');
  assert.equal(new Set(completed).size, 518, 'Duplicate unit case');
  assert.equal(
    createHash('sha256').update(JSON.stringify(completed.sort())).digest('hex'),
    '0fcc9af6cd9a3c52f7257af9e886b3280403f1f10c2aa11620e83da3ce6a48a6',
    'Consumer test identities changed',
  );
  return completed.length;
}

export function consumerChecks(cwd, angular) {
  assert(versions.includes(angular), 'Expected Angular 22.0.6 or 22.3.4');
  const bin = (tool) => join(cwd, 'node_modules', '.bin', tool);
  function exec(command, args, dir = cwd) {
    return execFileSync(command, args, {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
      maxBuffer: 8 * 1024 * 1024,
      timeout: 900000,
    });
  }
  function node(entry, ...args) {
    return exec(process.execPath, [entry, ...args]);
  }
  const historical = {
    keyboard: 7,
    navigation: 2,
    decimal: 16,
    ordered: 40,
    pending: 40,
    rejection: 10,
  };
  return {
    install() {
      const { version, files } = read(cwd, 'manifest.json');
      for (const [name, file] of Object.entries(files)) {
        assert.equal(
          createHash('sha256')
            .update(readFileSync(join(cwd, name)))
            .digest('hex'),
          file.sha256,
          name,
        );
      }
      const pair = ['schema-engine', 'schema-engine-angular'].map(
        (name) => './rabassoft-' + name + '-' + version + '.tgz',
      );
      writeFileSync(
        join(cwd, 'package.json'),
        JSON.stringify({
          name: 'schema-candidate-test',
          private: true,
          type: 'module',
        }),
        { flag: 'wx' },
      );
      exec('npm', [
        'install',
        '--strict-peer-deps',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--prefer-offline',
        '--save-exact',
        ...[
          'core',
          'common',
          'forms',
          'compiler',
          'compiler-cli',
          'platform-browser',
        ].map((name) => '@angular/' + name + '@' + angular),
        ...pair,
        'typescript@6.0.2',
        'vitest@4.1.10',
        'happy-dom@20.10.6',
        '@types/node@26.1.1',
        '@playwright/test@1.61.1',
        'esbuild@0.28.1',
      ]);
      assert.equal(
        read(cwd, 'node_modules/@angular/core/package.json').version,
        angular,
      );
      node('check-install.mjs');
      return {
        angular,
        version,
        lock: createHash('sha256')
          .update(readFileSync(join(cwd, 'package-lock.json')))
          .digest('hex'),
      };
    },
    probes() {
      node('probe.mjs');
      node('config-probe.mjs');
      return [12, 13];
    },
    types() {
      exec(bin('ngc'), ['-p', 'tests/tsconfig.strict.json']);
    },
    units() {
      exec(
        bin('vitest'),
        [
          'run',
          '--maxWorkers=2',
          '--config',
          'vitest.config.ts',
          '--no-cache',
          '--reporter=json',
          '--outputFile=results.json',
        ],
        join(cwd, 'tests'),
      );
      return verifyUnits(read(cwd, 'tests/results.json'));
    },
    fast() {
      const out = node(
        '--test',
        '--test-reporter=tap',
        'controlled-editing/matrix.test.mjs',
        'controlled-editing/owner.test.mjs',
      );
      assert.match(out, /^# pass 10$/m);
      assert.match(out, /^# skipped 0$/m);
      return 10;
    },
    ...Object.fromEntries(
      Object.entries(historical).map(([name, n]) => [
        name,
        () => {
          const out = node(name + '.cjs');
          assert(out.includes(n + '/' + n), 'Missing ' + name + ' checks');
          return n;
        },
      ]),
    ),
    teardown() {
      const samples = JSON.parse(node('teardown.mjs'));
      assert.deepEqual(
        samples.map(({ editor, layout }) => [editor, layout]),
        [
          ['form', 'section'],
          ['form', 'tabs'],
          ['item', 'section'],
          ['item', 'tabs'],
        ],
      );
      return samples;
    },
    editing() {
      const out = node('controlled-editing/run.mjs');
      assert(
        out.includes(
          'Angular ' +
            angular +
            ' 240 keyboard cases and 63 lifecycle cases passed',
        ),
        out,
      );
      return { keyboard: 240, lifecycle: 63 };
    },
    ...Object.fromEntries(
      ['chromium', 'firefox', 'webkit'].map((engine) => [
        'selection-' + engine,
        () => {
          const out = node('controlled-editing/run.mjs', '--selection', engine);
          assert(out.includes(engine + ' ' + angular + ' 120 passed []'), out);
          assert(
            out.includes(angular + ' ' + engine + ' 9 refusal checks passed'),
            out,
          );
          return { selection: 120, refusals: 9 };
        },
      ]),
    ),
  };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  for (const [name, run] of Object.entries(
    consumerChecks(import.meta.dirname, process.argv[2]),
  )) {
    console.log('Checking', name);
    console.log('Passed', name, run() ?? '');
  }
}
