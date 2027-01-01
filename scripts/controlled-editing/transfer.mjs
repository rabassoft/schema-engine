// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// Review 428, Angular 22.0.6 five-route production model. No application data.
const baselines = [
  { navigate: false, baseline: 76350 },
  { navigate: true, baseline: 78117 },
];

export function compareTransfer(measurements) {
  return baselines.map(({ navigate, baseline }) => {
    const rows = measurements.filter(
      (m) =>
        m.navigate === navigate &&
        m.changes === true &&
        m.inspect === true &&
        m.loader === 'selection' &&
        m.provider === 'provideSchemaItemControls' &&
        m.formsProvider === 'provideSchemaItemControls',
    );
    assert.equal(
      rows.length,
      1,
      'Expected one five-route measurement for navigate=' + navigate,
    );
    const bytes = rows[0].selected;
    assert.ok(
      Number.isSafeInteger(bytes) && bytes > 0,
      'Missing selected byte count',
    );
    const delta = bytes - baseline;
    assert.ok(
      delta <= 0,
      'Selected route with navigate=' +
        navigate +
        ' grew to ' +
        bytes +
        ' bytes from ' +
        baseline,
    );
    return { navigate, baseline, bytes, delta };
  });
}

export function measureRoutes(folder, version) {
  return baselines.flatMap(({ navigate }) => {
    const output = execFileSync(
      process.execPath,
      [
        'scripts/measure-selection-routes.mjs',
        ...(folder ? [folder] : []),
        '--changes',
        '--inspect',
        ...(navigate ? ['--navigate'] : []),
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
    );
    assert.ok(
      output.startsWith(
        'Angular 22.0.6 ' + (version ? 'core ' + version + ' ' : ''),
      ),
      'Unexpected route measurement environment',
    );
    return output
      .split('\n')
      .filter((line) => line.startsWith('{'))
      .map((line) => JSON.parse(line));
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  console.log('Selected route, gzip 9 bytes relative to RC.6');
  console.table(compareTransfer(measureRoutes()));
}
