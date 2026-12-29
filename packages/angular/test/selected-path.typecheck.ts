// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

import { Component } from '@angular/core';
import * as full from '../dist/index.js';
import * as lite from '../dist/item.js';

interface Column {
  id: string;
  label: string;
}
interface Report {
  cost: number;
}
interface Doc {
  table?: { columns: readonly Column[] } | null;
  reports: Report[];
}
type Path = readonly ['table', 'columns'];
const template =
  '<form [schemaItem]="config" (itemChange)="replace($event)"></form>';

@Component({ imports: [full.SchemaItemDirective], template })
export class FullHost {
  config!: full.SchemaItemConfig<Doc> & { collection: Path };
  replace(row: Column) {
    return row.label;
  }
}

@Component({ imports: [lite.SchemaItemDirective], template })
export class LiteHost {
  config!: lite.SchemaItemConfig<Doc> & { collection: Path };
  replace(row: Column) {
    return row.label;
  }
}

type Item<Directive extends { itemChange: { emit: (value: never) => void } }> =
  Parameters<Directive['itemChange']['emit']>[0];
type Equal<A, B> = [A, B] extends [B, A] ? true : false;
type Check<T extends true> = T;
type Tree = { table?: Tree; columns: Column[] };
export type SelectedItems = [
  Check<Equal<Item<full.SchemaItemDirective<Doc, Path>>, Column>>,
  Check<Equal<Item<lite.SchemaItemDirective<Doc, Path>>, Column>>,
  Check<Equal<Item<lite.SchemaItemDirective<Doc, ['reports']>>, Report>>,
  Check<Equal<Item<full.SchemaItemDirective<Doc>>, Column | Report>>,
  Check<Equal<Item<full.SchemaItemDirective<Pick<Doc, 'table'>>>, Column>>,
  Check<Equal<Item<lite.SchemaItemDirective<Tree>>, Column>>,
];
