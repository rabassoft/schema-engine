// Copyright (C) 2027 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

export function staticFiles(outputs, entry) {
  const files = new Set([entry]);
  for (const file of files) {
    for (const item of outputs[file].imports) {
      if (
        !item.external &&
        item.kind !== 'dynamic-import' &&
        Object.hasOwn(outputs, item.path)
      )
        files.add(item.path);
    }
  }
  return files;
}

// Attribution uses emitted bytes. Only complete files have a gzip cost.
export function moduleProfile(outputs, routes) {
  const owners = new Map();
  for (const [route, files] of Object.entries(routes)) {
    for (const file of files) {
      if (!owners.has(file)) owners.set(file, []);
      owners.get(file).push(route);
    }
  }
  const modules = new Map();
  for (const [file, names] of owners) {
    for (const [input, { bytesInOutput: bytes }] of Object.entries(
      outputs[file].inputs,
    )) {
      if (!bytes) continue;
      if (!modules.has(input))
        modules.set(input, { input, bytes: 0, outputs: [] });
      const row = modules.get(input);
      row.bytes += bytes;
      row.outputs.push({ file, bytes, routes: names });
    }
  }
  return [...modules.values()].sort((a, b) => b.bytes - a.bytes);
}
