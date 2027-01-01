import type { FormChangePath, ValidationIssue } from '@rabassoft/schema-engine';
import { issueText, type Column, type Orders } from './order-columns.js';

export interface OrderIssue {
  readonly key: string;
  readonly field: string;
  readonly path: FormChangePath | undefined;
  readonly label: string;
  readonly message: string;
}

export interface IssueGroup {
  readonly column: Column;
  readonly errors: OrderIssue[];
}

// Numeric indices belong only to the document that produced these issues.
export function orderIssues(
  document: Orders,
  issues: readonly ValidationIssue[],
  labels: ReadonlyMap<string, string>,
) {
  const rows = new Map<number, IssueGroup>();
  const general: string[] = [];
  const occurrences = new Map<string, number>();
  for (const issue of issues) {
    const [root, index, ...relative] = issue.path;
    const message = issueText(issue);
    if (
      root !== 'columns' ||
      typeof index !== 'number' ||
      !document.columns[index]
    ) {
      general.push((issue.path.join('.') || 'Configuration') + ' ' + message);
      continue;
    }
    const column = document.columns[index];
    const group = rows.get(index) ?? { column, errors: [] };
    rows.set(index, group);
    const field = column.field;
    const identity = JSON.stringify([field, relative, issue.code]);
    const occurrence = occurrences.get(identity) ?? 0;
    occurrences.set(identity, occurrence + 1);
    const path =
      relative.length && relative.every((part) => typeof part === 'string')
        ? ['columns', { itemId: field }, ...relative]
        : undefined;
    group.errors.push({
      key: identity + '#' + occurrence,
      field,
      path,
      message,
      label: orderLabel(labels, relative),
    });
  }
  const groups = [...rows.keys()]
    .sort((a, b) => a - b)
    .map((i) => rows.get(i)!);
  const total = issues.length + (issues.length === 1 ? ' error' : ' errors');
  const summary = general.length
    ? total +
      ' · ' +
      groups.length +
      ' affected ' +
      (groups.length === 1 ? 'column' : 'columns') +
      ' · ' +
      general.length +
      ' general'
    : total +
      ' in ' +
      groups.length +
      (groups.length === 1 ? ' column' : ' columns');
  return {
    groups,
    general,
    summary,
    entries: groups.flatMap((group) => group.errors),
  };
}

export function orderLabel(
  labels: ReadonlyMap<string, string>,
  relative: readonly unknown[],
) {
  return (
    labels.get(JSON.stringify(relative)) ?? (relative.join('.') || 'Column')
  );
}
