import assert from 'node:assert/strict';
import {
  compileFormDefinition,
  serializeFormDefinition,
} from '@rabassoft/schema-engine/compiler';
import { loadFormDefinition } from '@rabassoft/schema-engine/selection';
const schema = { type: 'object', properties: { customer: { type: 'string' } } };
const config = { source: 'customers', keys: ['id'] };
const input = {
  schema,
  uiSchema: { fields: { customer: { control: { name: 'relation', config } } } },
};
for (const [candidate, producerVersion] of [
  [{ schema }, 12],
  [input, 13],
]) {
  const built = compileFormDefinition(candidate);
  assert(built.success);
  const artifact = serializeFormDefinition(built.definition);
  assert.equal(artifact.producerVersion, producerVersion);
  const loaded = loadFormDefinition(JSON.parse(JSON.stringify(artifact)), {
    input: candidate,
  });
  assert(loaded.success);
  if (producerVersion === 13) {
    const control = loaded.definition.fields[0].control;
    assert.equal(control.name, 'relation');
    config.keys[0] = 'changed';
    assert.equal(control.config.keys[0], 'id');
    assert(Object.isFrozen(control.config.keys));
  }
  assert(
    !loadFormDefinition({ ...artifact, producerVersion: 25 - producerVersion })
      .success,
  );
}
console.log('Producer 12/13 and frozen control metadata OK');
const invalid = compileFormDefinition({
  schema,
  uiSchema: {
    fields: {
      customer: { control: { name: 'relation', config: { bad: () => 0 } } },
    },
  },
});
assert.equal(invalid.success, false);
assert(invalid.diagnostics.some((d) => d.code === 'INVALID_UI_CONFIG'));
console.log('Invalid JSON configuration rejected');
