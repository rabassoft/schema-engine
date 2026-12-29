import { compileFormDefinition } from '@rabassoft/schema-engine';

export const projectedLabelSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  type: 'object',
  properties: { label: { type: 'string' } },
  required: ['label'],
};
const result = compileFormDefinition({ schema: projectedLabelSchema });
if (!result.success) throw new Error('Projected label schema did not compile');
export const projectedLabelDefinition = result.definition;
