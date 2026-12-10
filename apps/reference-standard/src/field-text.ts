// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type { DataPath, TextResolutionContext } from '@rabassoft/schema-engine';
import type { StandardDomRendererOptions } from './dom-renderer.js';

export function resolveFieldText(
  source: string,
  context: Extract<TextResolutionContext, { field: unknown }>,
  path: DataPath,
  options: StandardDomRendererOptions,
): string {
  if (!options.resolveText) return source;
  let reason: string;
  try {
    const value = options.resolveText(source, context);
    if (typeof value === 'string' && value.trim()) return value;
    reason =
      typeof value === 'string' ? 'blank-string-result' : 'non-string-result';
  } catch {
    reason = 'exception';
  }
  options.reportDiagnostics?.(
    Object.freeze([
      Object.freeze({
        code: 'TEXT_RESOLUTION_FAILED',
        source: 'runtime',
        severity: 'warning',
        dataPath: Object.freeze([...path]),
        parameters: Object.freeze({
          field: context.field.name,
          member: context.member,
          reason,
          ...(context.member === 'choice'
            ? { choiceValue: context.choice.value }
            : {}),
          ...('position' in context ? { position: context.position } : {}),
        }),
        fallbackMessage: 'Field text resolution failed.',
      }),
    ]),
  );
  return source;
}
