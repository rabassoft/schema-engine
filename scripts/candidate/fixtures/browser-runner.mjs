// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { build } from 'esbuild';
import { runRefusals } from './refusals.mjs';
import { runSelection } from './selection.mjs';
import { chromium, firefox, webkit } from '@playwright/test';
import { VERSION } from '@angular/core';
import { join } from 'node:path';
import { runCases } from './browser.mjs';

const version = VERSION.full;
if (!['22.0.6', '22.3.4'].includes(version))
  throw Error('Unexpected Angular ' + version);
const result = await build({
  entryPoints: [join(import.meta.dirname, 'fixture.mjs')],
  bundle: true,
  format: 'iife',
  write: false,
});
const selection = process.argv[2] === '--selection';
const requested = process.argv[3];
if (requested && !['chromium', 'firefox', 'webkit'].includes(requested))
  throw Error('Unexpected browser');
for (const engine of selection ? [chromium, firefox, webkit] : [chromium]) {
  if (requested && engine.name() !== requested) continue;
  const browser = await engine.launch();
  try {
    await (selection ? runSelection : runCases)(
      browser,
      result.outputFiles[0].text,
      version,
    );
    if (selection)
      await runRefusals(browser, result.outputFiles[0].text, version);
  } finally {
    await browser.close();
  }
}
