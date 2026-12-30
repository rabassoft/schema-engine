import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACTIVE_RELEASE, argumentValue } from './release-target.mjs';

// A local rehearsal can check a delivery without claiming a source rebuild.
// Authenticate both inputs before parsing either archive or writing any copy.
export function reviewedArchives(descriptor, args, env = process.env) {
  const directory = argumentValue(args, 'reviewed-dir');
  if (directory === undefined) return undefined;
  assert.equal(
    descriptor,
    ACTIVE_RELEASE,
    'Only the active pair can be rehearsed',
  );
  assert.ok(!env.GITHUB_ACTIONS, 'Reviewed archives are local only');
  const files = descriptor.packages.map(
    ({ file, role, bytes, sha256, sha512 }) => {
      const data = readFileSync(join(directory, file));
      assert.equal(data.length, bytes, file);
      assert.equal(
        createHash('sha256').update(data).digest('hex'),
        sha256,
        file,
      );
      assert.equal(
        createHash('sha512').update(data).digest('hex'),
        sha512,
        file,
      );
      return { file, role, data };
    },
  );

  return (output) =>
    Object.fromEntries(
      files.map(({ file, role, data }) => {
        const path = join(output, file);
        writeFileSync(path, data, { flag: 'wx' });
        return [role, path];
      }),
    );
}
