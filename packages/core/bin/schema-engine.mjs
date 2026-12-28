#!/usr/bin/env node
// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import { Buffer } from 'node:buffer';
import process from 'node:process';
import {
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { isDeepStrictEqual, TextDecoder } from 'node:util';
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '../dist/compiler-entry.js';
import { loadFormDefinition } from '../dist/runtime-entry.js';

const usage =
  'Usage: schema-engine compile input.json [--out file | --check file]';
const allowed = new Set([
  'schema',
  'schemaFile',
  'uiSchema',
  'uiSchemaFile',
  'structuredValues',
  'schemaPolicy',
  'extendedConditions',
  'collectionPolicies',
]);

function parse(bytes, file) {
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw Error('Invalid JSON in ' + file);
  }
}

function readInput(source, destination) {
  const target = destination
    ? statSync(destination, { throwIfNoEntry: false, bigint: true })
    : undefined;
  function read(file) {
    if (target) {
      const current = statSync(file, { bigint: true });
      if (target.dev === current.dev && target.ino === current.ino)
        throw Error('Choose an output separate from all input files.');
    }
    return parse(readFileSync(file), file);
  }
  const input = read(source);
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !allowed.has(key))
  )
    throw Error('Expected a compilation request with supported options.');
  for (const key of ['schema', 'uiSchema']) {
    const option = key + 'File';
    if (!Object.hasOwn(input, option)) continue;
    const path = input[option];
    if (Object.hasOwn(input, key) || typeof path !== 'string' || !path)
      throw Error('Provide either ' + key + ' or a path in ' + option + '.');
    input[key] = read(resolve(dirname(source), path));
    delete input[option];
  }
  if (!Object.hasOwn(input, 'schema'))
    throw Error('Missing schema or schemaFile.');
  return input;
}

function replace(file, bytes) {
  const staging = mkdtempSync(join(dirname(file), '.definition-'));
  try {
    const temp = join(staging, 'artifact.json');
    writeFileSync(temp, bytes);
    renameSync(temp, file);
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

function compile(args) {
  const [command, source, mode, target] = args;
  if (
    command !== 'compile' ||
    !source ||
    source.startsWith('--') ||
    (args.length !== 2 &&
      (args.length !== 4 ||
        !['--out', '--check'].includes(mode) ||
        !target ||
        target.startsWith('--')))
  )
    throw Error(usage);
  const file = target && resolve(target);
  const input = readInput(resolve(source), file);
  const built = compileFormDefinition(input);
  if (
    !built.success ||
    built.diagnostics.some((d) => d.code !== 'EXTERNAL_SCHEMA_VALIDATION')
  )
    throw Error(JSON.stringify(built.diagnostics));
  if (built.diagnostics.length)
    process.stderr.write(JSON.stringify(built.diagnostics) + '\n');
  const artifact = serializeFormDefinition(built.definition);
  if (artifact.version !== 2)
    throw Error('Cannot verify metadata. Use plain JSON inputs.');
  const bytes = Buffer.from(JSON.stringify(artifact));
  const candidate = mode === '--check' ? readFileSync(file) : bytes;
  const loaded = loadFormDefinition(
    parse(candidate, file ?? 'generated definition'),
    { input },
  );
  if (!loaded.success) throw Error(JSON.stringify(loaded.diagnostics));
  if (
    // Compare canonical records, including signed zero and reference links.
    // Detached JSON dictionaries need not share the decoder's prototype.
    !isDeepStrictEqual(artifact, serializeFormDefinition(loaded.definition)) ||
    !bytes.equals(candidate)
  )
    throw Error('Definition differs from current output. Regenerate it.');
  if (mode === '--out') replace(file, bytes);
  else if (!mode) process.stdout.write(bytes);
}

try {
  compile(process.argv.slice(2));
} catch (error) {
  process.stderr.write('schema-engine: ' + error.message + '\n');
  process.exitCode = 1;
}
