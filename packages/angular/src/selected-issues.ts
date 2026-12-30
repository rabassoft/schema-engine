// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import type {
  ItemRuntimeSnapshot,
  UnrepresentedIssue,
} from '@rabassoft/schema-engine';

// Dots are for the existing accessible text only. Consumers get segments.
export function selectedIssueSummary(
  item: ItemRuntimeSnapshot,
  issues: readonly UnrepresentedIssue[],
): string[] {
  return issues.map(({ issue }) => {
    const path = issue.path.slice(item.dataPath.length).join('.');
    const text = issue.fallbackMessage ?? issue.code;
    return path ? path + ' — ' + text : text;
  });
}
