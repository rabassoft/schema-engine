// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runRefusals } from './refusals.mjs';
import { runSelection } from './selection.mjs';
import { runContext } from './context.mjs';
import { runCases } from './browser.mjs';

const require = createRequire(import.meta.url);
const { build } = createRequire(require.resolve('@angular/build'))('esbuild');
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.playwright-browsers');
const { chromium, firefox, webkit } = await import('@playwright/test');

async function bundle(dir, version) {
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }),
  );
  const angular = ['core', 'compiler', 'common', 'forms', 'platform-browser'];
  execFileSync(
    'npm',
    [
      'install',
      '--strict-peer-deps',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--prefer-offline',
      '--no-save',
      ...angular.map((name) => '@angular/' + name + '@' + version),
      'rxjs@7.8.2',
      'tslib@2.9.1',
    ],
    { cwd: dir, stdio: 'inherit' },
  );
  for (const role of ['core', 'angular']) {
    const pkg = join(
      dir,
      'node_modules/@rabassoft',
      role === 'core' ? 'schema-engine' : 'schema-engine-angular',
    );
    for (const name of ['package.json', 'dist'])
      cpSync(resolve('packages', role, name), join(pkg, name), {
        recursive: true,
      });
  }
  for (const file of ['fixture.mjs', 'owner.mjs'])
    cpSync(join(import.meta.dirname, file), join(dir, file));
  const result = await build({
    entryPoints: [join(dir, 'fixture.mjs')],
    bundle: true,
    format: 'iife',
    write: false,
  });
  return result.outputFiles[0].text;
}

const context = process.argv.includes('--context');
const selection = process.argv.includes('--selection');
const refusals = process.argv.includes('--refusals');
const engines =
  selection || refusals ? [chromium, firefox, webkit] : [chromium];
for (const version of ['22.0.6', '22.3.4']) {
  const dir = mkdtempSync(join(tmpdir(), 'controlled-editing-'));
  try {
    const js = await bundle(dir, version);
    for (const engine of engines) {
      const browser = await engine.launch();
      try {
        if (refusals) await runRefusals(browser, js, version);
        else if (context) await runContext(browser, js, version);
        else if (selection) await runSelection(browser, js, version);
        else await runCases(browser, js, version);
      } finally {
        await browser.close();
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
