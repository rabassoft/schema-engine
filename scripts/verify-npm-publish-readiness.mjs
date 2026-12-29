import assert from 'node:assert/strict';
import {
  ACTIVE_RELEASE,
  argumentValue,
  loadCoordinatedReleaseTarget,
} from './release-target.mjs';
import { evaluateNpmPublishReadiness } from './npm-publish-readiness.mjs';

const args = process.argv.slice(2);
const target = loadCoordinatedReleaseTarget(args);
assert.equal(target.descriptor, ACTIVE_RELEASE);
const findings = evaluateNpmPublishReadiness({
  ...target,
  sourceCommit: argumentValue(args, 'source-commit'),
  githubSha: process.env.GITHUB_SHA,
  githubRef: process.env.GITHUB_REF,
  environment: process.env,
});

if (findings.length > 0) {
  for (const finding of findings) console.error(`- ${finding}`);
  console.error('npm trusted publication is not authorized for this source.');
  process.exitCode = 1;
} else {
  console.log('npm trusted publication readiness passed.');
}
