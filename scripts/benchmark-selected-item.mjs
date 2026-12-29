// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
// node --expose-gc scripts/benchmark-selected-item.mjs [packages/core]
import { performance } from 'node:perf_hooks';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { Session } from 'node:inspector/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const core = await import(
  pathToFileURL(resolve(process.argv[2] ?? 'packages/core', 'dist/index.js'))
);
const selectionEntry = resolve(
  process.argv[2] ?? 'packages/core',
  'dist/selection-entry.js',
);
const selectedFactory = existsSync(selectionEntry)
  ? (await import(pathToFileURL(selectionEntry))).createSelectionRuntime
  : core.createControlledFormRuntime;
const schema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: {
    rows: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
          label: { type: 'string' },
          ...Object.fromEntries(
            Array.from({ length: 59 }, (_, i) => ['p' + i, { type: 'number' }]),
          ),
        },
      },
    },
  },
};
const collection = ['rows'];
const validator = { validate: () => ({ valid: true, issues: [] }) };
const inspector = new Session();
inspector.connect();
function heap() {
  globalThis.gc();
  return process.memoryUsage().heapUsed;
}
async function bench(count, mode) {
  const { definition } = core.compileFormDefinition({
    schema,
    collectionPolicies: [{ path: collection, itemIdentityProperty: 'id' }],
  });
  let value = {
    rows: Array.from({ length: count }, (_, i) => ({
      id: String(i),
      label: 'initial',
    })),
  };
  const itemId = String(count - 1);
  const selected = mode === 'selected';
  const single = () => (selected ? { rows: [value.rows.at(-1)] } : value);
  const before = heap();
  const session = selected && core.createItemSession?.();
  const state = session
    ? session.project({ definition, collection, itemId, value })
    : { value: single(), baselineValue: single(), validator };
  const create = selected ? selectedFactory : core.createControlledFormRuntime;
  const { runtime } = create({
    schema,
    definition,
    ...state,
    formId: 'benchmark',
    locale: 'en',
  });
  let applying = 0;
  let edits = 0;
  runtime.subscribeOperations((operation) => {
    const start = performance.now();
    const update = session
      ? session.apply(operation)
      : core.applyFormOperation(definition, value, operation);
    applying += performance.now() - start;
    assert.ok(update.success);
    value = update.value;
    assert.ok(
      runtime.updateExternalState({
        value: session ? update.projection : single(),
      }).success,
    );
    edits++;
  });
  const address = {
    collectionPath: collection,
    itemId,
    relativePath: ['label'],
  };
  const run = (n) => {
    for (let i = 0; i < n; i++)
      assert.ok(runtime.requestSetItemValue(address, 'edit' + edits).success);
  };
  const n = selected ? 100 : Math.max(4, Math.min(100, Math.ceil(500 / count)));
  run(Math.min(n, 30));
  const retained = heap() - before;
  applying = 0;
  const start = performance.now();
  const cpu = process.cpuUsage();
  run(n);
  const usage = process.cpuUsage(cpu);
  const ms = (performance.now() - start) / n;
  const apply = applying / n;
  const samples = Math.min(n, 25);
  await inspector.post('HeapProfiler.startSampling', {
    samplingInterval: 16384,
    includeObjectsCollectedByMajorGC: true,
    includeObjectsCollectedByMinorGC: true,
  });
  run(samples);
  const { profile } = await inspector.post('HeapProfiler.stopSampling');
  const bytes = profile.samples.reduce((sum, s) => sum + s.size, 0);
  assert.equal(value.rows.at(-1).label, 'edit' + (edits - 1));
  assert.equal(edits, n + samples + Math.min(n, 30));
  runtime.dispose();
  console.log(
    [
      mode,
      count,
      ms,
      apply,
      (usage.system + usage.user) / 1000 / n,
      bytes / 1024 / samples,
      retained / 1024,
    ]
      .map((x) => (typeof x === 'number' ? x.toFixed(3) : x))
      .join(' '),
  );
}
console.log(
  'mode items wall_ms apply_ms cpu_ms sampled_KiB_per_edit retained_KiB',
);
for (const n of [1, 30, 100, 1000])
  for (const mode of ['full', 'selected']) await bench(n, mode);
inspector.disconnect();
