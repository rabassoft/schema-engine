// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import {
  lstatSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { zipSync } from 'fflate';

export const sha = (data) => createHash('sha256').update(data).digest('hex');
export const json = (data) => JSON.stringify(data, null, 2) + '\n';

export function parseVersion(args) {
  const version =
    args.length === 2 && args[0] === '--version'
      ? args[1]
      : args.length === 1 && args[0].startsWith('--version=')
        ? args[0].slice(10)
        : '';
  assert.match(
    version,
    /^(?:0|[1-9]\d{0,8})\.(?:0|[1-9]\d{0,8})\.(?:0|[1-9]\d{0,8})-rc\.[1-9]\d{0,8}$/,
    'Expected --version x.y.z-rc.N',
  );
  return version;
}
export function paths(root, version) {
  parseVersion(['--version', version]);
  const name = 'schema-engine-' + version;
  return {
    root,
    version,
    name,
    dir: join(root, version),
    zip: join(root, name + '.zip'),
    receipt: join(root, name + '.sha256'),
  };
}
export function assertAvailable(p) {
  mkdirSync(p.root, { recursive: true });
  assert(lstatSync(p.root).isDirectory());
  for (const key of ['dir', 'zip', 'receipt'])
    assert(
      !lstatSync(p[key], { throwIfNoEntry: false }),
      'Version already reserved: ' + p.version,
    );
}
export function reserve(p) {
  assertAvailable(p);
  // An exclusive mkdir also arbitrates two simultaneous preparations.
  mkdirSync(p.dir);
}
export function readTree(dir, prefix = '') {
  assert(lstatSync(dir).isDirectory());
  const files = Object.create(null);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const key = prefix + entry.name;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) Object.assign(files, readTree(file, key + '/'));
    else {
      assert(entry.isFile(), 'Expected a regular file: ' + key);
      files[key] = readFileSync(file);
    }
  }
  return files;
}
function inventory(data) {
  return Object.fromEntries(
    Object.keys(data)
      .sort()
      .map((key) => [key, { bytes: data[key].length, sha256: sha(data[key]) }]),
  );
}
function zip(p, data) {
  const sorted = Object.keys(data)
    .sort()
    .map((key) => [p.name + '/' + key, data[key]]);
  return Buffer.from(
    zipSync(Object.fromEntries(sorted), {
      level: 9,
      mtime: new Date(2000, 0, 1),
    }),
  );
}
export function seal(p, data, source) {
  const manifest = { version: p.version, source, files: inventory(data) };
  const all = { ...data, 'manifest.json': Buffer.from(json(manifest)) };
  for (const [key, bytes] of Object.entries(all)) {
    const file = join(p.dir, key);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, bytes, { flag: 'wx' });
  }
  const bytes = zip(p, all);
  writeFileSync(p.zip, bytes, { flag: 'wx' });
  writeFileSync(p.receipt, sha(bytes) + '  ' + p.name + '.zip\n', {
    flag: 'wx',
  });
  return check(p);
}
export function check(p) {
  const data = readTree(p.dir);
  const manifest = JSON.parse(data['manifest.json']);
  assert.equal(manifest.version, p.version);
  for (const file of [p.zip, p.receipt])
    assert(lstatSync(file).isFile(), 'Expected a regular file: ' + file);
  const bytes = readFileSync(p.zip);
  assert.equal(
    readFileSync(p.receipt, 'utf8'),
    sha(bytes) + '  ' + p.name + '.zip\n',
    'ZIP checksum mismatch',
  );
  assert(bytes.equals(zip(p, data)), 'ZIP and directory differ');
  delete data['manifest.json'];
  assert.deepEqual(inventory(data), manifest.files);
  return { ...manifest, zip: sha(bytes) };
}
