// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: AGPL-3.0-only

import type {
  ObjectItemTemplateDefinition,
  ItemRuntimeSnapshot,
  RuntimeTreeSnapshot,
  FormNodeTemplate,
  PresentationEntryDefinition,
} from '@rabassoft/schema-engine';
import {
  presentationNodeSnapshot,
  type PresentationOwnerDefinition,
  type PresentationOwnerSnapshot,
} from './presentation-context.js';

// Only visit a selected projection with errors. A projected object may omit
// children or be bypassed by a compact section referencing one of its leaves.
export function selectedIssueSummary(
  template: ObjectItemTemplateDefinition,
  item: ItemRuntimeSnapshot,
): string[] {
  const represented = new Set<RuntimeTreeSnapshot>();
  type Frame = {
    owner: PresentationOwnerDefinition;
    snapshot: PresentationOwnerSnapshot;
    entries: readonly PresentationEntryDefinition<FormNodeTemplate>[];
  };
  const pending: Frame[] = [
    { owner: template, snapshot: item, entries: template.presentation },
  ];
  while (pending.length) {
    const { owner, snapshot, entries } = pending.pop()!;
    for (const entry of entries) {
      if (entry.kind === 'form-node') {
        const node = presentationNodeSnapshot(owner, snapshot, entry.node);
        if (node.visible === false) continue;
        represented.add(node);
        if (entry.node.kind === 'object' && node.nodeKind === 'object') {
          pending.push({
            owner: entry.node,
            snapshot: node,
            entries: entry.node.presentation,
          });
        } else if (
          entry.node.kind === 'array' &&
          node.nodeKind === 'child-array'
        ) {
          for (const child of node.items) {
            represented.add(child);
            pending.push({
              owner: entry.node.item,
              snapshot: child,
              entries: entry.node.item.presentation,
            });
          }
        }
      } else if (entry.kind === 'section')
        pending.push({ owner, snapshot, entries: entry.children });
      else if (entry.kind === 'grid')
        pending.push({
          owner,
          snapshot,
          entries: entry.items.map((cell) => cell.child),
        });
      else
        for (const panel of entry.panels)
          pending.push({ owner, snapshot, entries: panel.children });
    }
  }
  const messages: string[] = [];
  const stack: RuntimeTreeSnapshot[] = [item];
  while (stack.length) {
    const node = stack.pop()!;
    if (node.valid) continue;
    if (node.showIssues && !represented.has(node)) {
      for (const issue of node.issues) {
        const path = issue.path.slice(item.dataPath.length).join('.');
        const text = issue.fallbackMessage ?? issue.code;
        messages.push(path ? path + ' — ' + text : text);
      }
    }
    if ('children' in node) stack.push(...[...node.children].reverse());
    else if ('items' in node) stack.push(...[...node.items].reverse());
  }
  return messages;
}
