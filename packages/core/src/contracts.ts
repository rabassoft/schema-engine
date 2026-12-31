// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

export type PathSegment = string | number;
export type DataPath = readonly PathSegment[];
export type DocumentPath = readonly (string | number)[];

export interface UiSchema {
  readonly unlisted?: 'omit';
  readonly order?: readonly string[];
  readonly fields?: Readonly<Record<string, UiNodeSchema>>;
  readonly presentation?: readonly UiRootPresentationEntry[];
}

export type UiRootPresentationEntry = UiPresentationEntry | UiWizardSchema;

export interface UiWizardSchema {
  readonly kind: 'wizard';
  readonly id: string;
  readonly label: string;
  readonly steps: readonly UiWizardStepSchema[];
}

export interface UiWizardStepSchema {
  readonly kind: 'wizard-step';
  readonly id: string;
  readonly label: string;
  readonly children: readonly UiPresentationEntry[];
}

export type UiPresentationEntry =
  string | UiSectionSchema | UiTabsSchema | UiAccordionSchema | UiGridSchema;

export type UiSectionSchema = {
  readonly config?: StructuredJsonValue;
  readonly visibleWhen?: UiFieldConditionSchema;
  readonly enabledWhen?: UiFieldConditionSchema;
} & (
  | {
      readonly kind: 'section';
      readonly id: string;
      readonly label: string;
      readonly columns?: 1 | 2 | 3 | 4;
      readonly items: readonly (string | UiGridItemSchema)[];
      readonly children?: never;
    }
  | {
      readonly kind: 'section';
      readonly id: string;
      readonly label: string;
      readonly children: readonly UiPresentationEntry[];
      readonly columns?: never;
      readonly items?: never;
    }
);

export interface UiTabsSchema {
  readonly config?: StructuredJsonValue;
  readonly kind: 'tabs';
  readonly id: string;
  readonly label: string;
  readonly panels: readonly UiPresentationPanelSchema[];
}

export interface UiAccordionSchema {
  readonly config?: StructuredJsonValue;
  readonly kind: 'accordion';
  readonly id: string;
  readonly label: string;
  readonly panels: readonly UiPresentationPanelSchema[];
}

export interface UiPresentationPanelSchema {
  readonly config?: StructuredJsonValue;
  readonly kind: 'panel';
  readonly id: string;
  readonly label: string;
  readonly children: readonly UiPresentationEntry[];
}

export interface UiGridSchema {
  readonly config?: StructuredJsonValue;
  readonly kind: 'grid';
  readonly id: string;
  readonly label: string;
  readonly columns: 1 | 2 | 3 | 4;
  readonly items: readonly UiGridItemSchema[];
}

export interface UiGridItemSchema {
  readonly config?: StructuredJsonValue;
  readonly span?: 1 | 2 | 3 | 4;
  readonly child: UiPresentationEntry;
}

export type UiNodeSchema = ObjectUiSchema | ArrayUiSchema | FieldUiSchema;

export interface ObjectUiSchema {
  readonly visibleWhen?: UiFieldConditionSchema;
  readonly enabledWhen?: UiFieldConditionSchema;
  readonly unlisted?: 'omit';
  readonly label?: string;
  readonly description?: string;
  readonly hint?: string;
  readonly tooltip?: string;
  readonly order?: readonly string[];
  readonly fields?: Readonly<Record<string, UiNodeSchema>>;
  readonly presentation?: readonly UiPresentationEntry[];
}

export interface ArrayUiSchema {
  readonly visibleWhen?: UiFieldConditionSchema;
  readonly enabledWhen?: UiFieldConditionSchema;
  readonly showLabel?: boolean;
  readonly showItemLabel?: boolean;
  readonly showMove?: boolean;
  readonly showRemove?: boolean;

  readonly label?: string;
  readonly description?: string;
  readonly hint?: string;
  readonly tooltip?: string;
  readonly item?: ItemUiSchema;
}

export interface ItemUiSchema {
  readonly unlisted?: 'omit';
  readonly order?: readonly string[];
  readonly fields?: Readonly<Record<string, UiNodeSchema>>;
  readonly presentation?: readonly UiPresentationEntry[];
}

export interface FieldUiSchema {
  readonly control?: {
    readonly name: string;
    readonly config?: StructuredJsonValue;
  };
  readonly label?: string;
  readonly description?: string;
  readonly hint?: string;
  readonly tooltip?: string;
  readonly placeholder?: string;
  readonly enumLabels?: Readonly<Record<string, string>>;
  readonly options?: {
    readonly decimalPlaces?: number;
    readonly showTrailingZeros?: boolean;
  };
  readonly visibleWhen?: UiFieldConditionSchema;
  readonly enabledWhen?: UiFieldConditionSchema;
}

export type UiFieldValueConditionSchema = {
  readonly scope?: 'item' | 'root';
  readonly path: readonly string[];
} & (
  | { readonly equals: PrimitiveFixedValue }
  | { readonly notEquals: PrimitiveFixedValue }
  | { readonly filled: boolean }
  | { readonly oneOf: readonly PrimitiveFixedValue[] }
);
export interface EditorRule extends UiFieldValueConditionGroupSchema {
  readonly target: readonly (string | null)[];
  readonly member: 'visibleWhen' | 'enabledWhen';
}

export interface UiFieldValueConditionGroupSchema {
  readonly operator: 'all' | 'any';
  readonly conditions: readonly UiFieldValueConditionSchema[];
}

export type UiFieldConditionSchema =
  UiFieldValueConditionSchema | UiFieldValueConditionGroupSchema;

export interface FormDefinition {
  readonly editorRules?: readonly EditorRule[];
  readonly unlisted?: 'omit';
  readonly nodes: readonly FormNodeDefinition[];
  readonly fields: readonly FieldDefinition[];
  readonly presentation: readonly RootPresentationEntryDefinition[];
}

export type RootPresentationEntryDefinition =
  PresentationEntryDefinition | WizardDefinition;

export interface WizardDefinition {
  readonly kind: 'wizard';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly steps: readonly WizardStepDefinition[];
  readonly completionScope: FormScope;
}

export interface WizardStepDefinition {
  readonly kind: 'wizard-step';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly children: readonly PresentationEntryDefinition[];
  readonly scope: FormScope;
}

export type PresentationEntryDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> =
  | PresentedFormNodeDefinition<TNode>
  | PresentationSectionDefinition<TNode>
  | PresentationTabsDefinition<TNode>
  | PresentationAccordionDefinition<TNode>
  | PresentationGridDefinition<TNode>;

export interface PresentedFormNodeDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly kind: 'form-node';
  readonly node: TNode;
}

export interface PresentationSectionDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly itemConfigs?: readonly StructuredJsonValue[];
  readonly kind: 'section';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly children: readonly PresentationEntryDefinition<TNode>[];
  readonly columns?: 1 | 2 | 3 | 4;
  readonly spans?: readonly (1 | 2 | 3 | 4)[];
}

export interface PresentationTabsDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly kind: 'tabs';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly panels: readonly PresentationPanelDefinition<TNode>[];
}

export interface PresentationAccordionDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly kind: 'accordion';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly panels: readonly PresentationPanelDefinition<TNode>[];
}

export interface PresentationPanelDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly kind: 'panel';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly children: readonly PresentationEntryDefinition<TNode>[];
}

export interface PresentationGridDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly kind: 'grid';
  readonly id: string;
  readonly key: string;
  readonly label: string;
  readonly columns: 1 | 2 | 3 | 4;
  readonly items: readonly PresentationGridItemDefinition<TNode>[];
}

export interface PresentationGridItemDefinition<
  TNode extends FormNodeDefinition | FormNodeTemplate = FormNodeDefinition,
> {
  readonly config?: StructuredJsonValue;
  readonly kind: 'grid-item';
  readonly key: string;
  readonly span: 1 | 2 | 3 | 4;
  readonly child: PresentationEntryDefinition<TNode>;
}

export type TemplatePresentationEntryDefinition =
  PresentationEntryDefinition<FormNodeTemplate>;

export interface BaseNodeDefinition {
  readonly key: string;
  readonly name: string;
  readonly path: DataPath;
  readonly required: boolean;
  readonly label: string;
  readonly description?: string;
  readonly hint?: string;
  readonly tooltip?: string;
}

export interface ObjectFieldDefinition extends BaseNodeDefinition {
  readonly unlisted?: 'omit';
  readonly kind: 'object';
  readonly children: readonly FormNodeDefinition[];
  readonly presentation: readonly PresentationEntryDefinition[];
}

export interface DiscriminatedObjectAlternativeDefinition {
  readonly discriminatorValue: string;
  readonly children: readonly string[];
}

export interface DiscriminatedObjectFieldDefinition extends BaseNodeDefinition {
  readonly kind: 'discriminated-object';
  readonly discriminator: string;
  readonly children: readonly FormNodeDefinition[];
  readonly alternatives: readonly DiscriminatedObjectAlternativeDefinition[];
}

export type ObjectNodeDefinition =
  ObjectFieldDefinition | DiscriminatedObjectFieldDefinition;

export type FormNodeDefinition =
  ObjectNodeDefinition | ArrayNodeDefinition | FieldDefinition;

export type PrimitiveFixedValue = string | number | boolean | null;

export interface BaseFieldDefinition extends BaseNodeDefinition {
  readonly control?: NonNullable<FieldUiSchema['control']>;
  readonly nullable: boolean;
  readonly placeholder?: string;
  readonly fixedValue?: PrimitiveFixedValue;
  readonly visibleWhen?: FieldConditionDefinition;
  readonly enabledWhen?: FieldConditionDefinition;
}

export interface FieldValueConditionDefinition {
  readonly sourcePath: DataPath;
  readonly equals: string | number | boolean | null;
}

export interface FieldValueConditionGroupDefinition {
  readonly operator: 'all' | 'any';
  readonly conditions: readonly FieldValueConditionDefinition[];
}

export type FieldConditionDefinition =
  FieldValueConditionDefinition | FieldValueConditionGroupDefinition;

export interface StringChoiceDefinition {
  readonly value: string;
  readonly label: string;
}

export type StringSemanticFormat = 'email' | 'date' | 'date-time';

export interface StringFieldDefinition extends BaseFieldDefinition {
  readonly kind: 'string';
  readonly format?: StringSemanticFormat;
  readonly constraints: {
    readonly minLength?: number;
    readonly maxLength?: number;
    readonly pattern?: string;
  };
  readonly choices?: readonly StringChoiceDefinition[];
}

export interface NumberFieldDefinition extends BaseFieldDefinition {
  readonly kind: 'number';
  readonly numericType: 'number' | 'integer';
  readonly constraints: {
    readonly minimum?: number;
    readonly maximum?: number;
    readonly multipleOf?: number;
  };
  readonly ui: {
    readonly decimalPlaces?: number;
    readonly showTrailingZeros?: boolean;
  };
}

export interface BooleanFieldDefinition extends BaseFieldDefinition {
  readonly kind: 'boolean';
}

export type StringEnumArrayFieldDefinition = Omit<
  BaseFieldDefinition,
  'nullable' | 'placeholder' | 'fixedValue' | 'visibleWhen' | 'enabledWhen'
> & {
  readonly kind: 'string-enum-array';
  readonly nullable: false;
  readonly choices: readonly StringChoiceDefinition[];
};

export type PrimitiveArrayFieldDefinition = Omit<
  BaseFieldDefinition,
  'nullable' | 'placeholder' | 'fixedValue' | 'visibleWhen' | 'enabledWhen'
> & {
  readonly kind: 'primitive-array';
  readonly nullable: false;
  readonly itemType: 'string' | 'number';
};

export type StructuredJsonValue =
  | null
  | boolean
  | number
  | string
  | readonly StructuredJsonValue[]
  | { readonly [key: string]: StructuredJsonValue };
export type StructuredShape =
  | { readonly kind: 'json'; readonly opaqueSchema?: StructuredJsonValue }
  | { readonly kind: 'number' | 'boolean' }
  | { readonly kind: 'string'; readonly choices?: readonly string[] }
  | { readonly kind: 'list'; readonly item: StructuredShape }
  | { readonly kind: 'map'; readonly value: StructuredShape }
  | {
      readonly kind: 'record';
      readonly children: readonly {
        readonly name: string;
        readonly required: boolean;
        readonly shape: StructuredShape;
      }[];
      readonly open: boolean;
    }
  | {
      readonly kind: 'union';
      readonly branches: readonly [StructuredShape, StructuredShape];
    };
export type StructuredValueFieldDefinition = Omit<
  BaseFieldDefinition,
  'nullable' | 'placeholder' | 'fixedValue' | 'visibleWhen' | 'enabledWhen'
> & {
  readonly kind: 'structured-value';
  readonly choices?: readonly StringChoiceDefinition[];
  readonly nullable: false;
  readonly shape: StructuredShape;
};
export type FieldDefinition =
  | StructuredValueFieldDefinition
  | StringFieldDefinition
  | NumberFieldDefinition
  | BooleanFieldDefinition
  | StringEnumArrayFieldDefinition
  | PrimitiveArrayFieldDefinition;

export interface ItemIdentityDefinition {
  readonly property: string;
}

export interface BaseNodeTemplate {
  readonly key: string;
  readonly name: string;
  readonly relativePath: readonly string[];
  readonly required: boolean;
  readonly label: string;
  readonly description?: string;
  readonly hint?: string;
  readonly tooltip?: string;
}

export interface ObjectNodeTemplate extends BaseNodeTemplate {
  readonly unlisted?: 'omit';
  readonly kind: 'object';
  readonly children: readonly FormNodeTemplate[];
  readonly presentation: readonly TemplatePresentationEntryDefinition[];
}

export type FieldTemplate = {
  readonly visibleWhen?: {
    readonly sourceScope: 'item';
    readonly sourcePath: readonly string[];
    readonly equals: string | number | boolean | null;
  };
} & (
  | (Omit<StructuredValueFieldDefinition, keyof BaseNodeDefinition> &
      BaseNodeTemplate)
  | (Omit<
      StringFieldDefinition,
      keyof BaseNodeDefinition | 'visibleWhen' | 'enabledWhen'
    > &
      BaseNodeTemplate)
  | (Omit<
      NumberFieldDefinition,
      keyof BaseNodeDefinition | 'visibleWhen' | 'enabledWhen'
    > &
      BaseNodeTemplate)
  | (Omit<
      BooleanFieldDefinition,
      keyof BaseNodeDefinition | 'visibleWhen' | 'enabledWhen'
    > &
      BaseNodeTemplate)
);

export interface ArrayNodeTemplate extends BaseNodeTemplate {
  readonly kind: 'array';
  readonly identity: ItemIdentityDefinition;
  readonly item: ObjectItemTemplateDefinition;
}

export type FormNodeTemplate =
  ObjectNodeTemplate | ArrayNodeTemplate | FieldTemplate;

export interface ObjectItemTemplateDefinition {
  readonly unlisted?: 'omit';
  readonly kind: 'item-template';
  readonly children: readonly FormNodeTemplate[];
  readonly fields: readonly FieldTemplate[];
  readonly presentation: readonly TemplatePresentationEntryDefinition[];
}

export interface ArrayNodeDefinition extends BaseNodeDefinition {
  readonly showLabel?: boolean;
  readonly showItemLabel?: boolean;
  readonly showMove?: boolean;
  readonly showRemove?: boolean;

  readonly kind: 'array';
  readonly identity: ItemIdentityDefinition;
  readonly item: ObjectItemTemplateDefinition;
}

export interface Diagnostic {
  readonly code: string;
  readonly severity: 'warning' | 'error';
  readonly source: 'schema' | 'ui-schema' | 'runtime';
  readonly dataPath?: DataPath;
  readonly documentPath?: DocumentPath;
  readonly parameters: Readonly<Record<string, unknown>>;
  readonly fallbackMessage?: string;
}

export type CompileFormResult =
  | {
      readonly success: true;
      readonly definition: FormDefinition;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly success: false;
      readonly diagnostics: readonly Diagnostic[];
    };

export interface CompileFormDefinitionInput {
  /** Use editor rules. Defaults to true for external and false for strict. */
  readonly extendedConditions?: boolean | undefined;
  /** Defaults to external. The application validates the full schema in both profiles. */
  readonly schemaPolicy?: 'external' | 'strict' | undefined;
  /** Required in external mode (default true). Optional in strict mode (default false). */
  readonly structuredValues?: boolean | undefined;
  readonly schema: unknown;
  readonly uiSchema?: unknown;
  readonly collectionPolicies?: readonly (
    CollectionPolicy | ChildCollectionPolicy
  )[];
}

export interface CollectionPolicy {
  readonly path: readonly string[];
  readonly itemIdentityProperty: string;
}

export interface ChildCollectionPolicy {
  readonly kind: 'child';
  readonly parentCollectionPath: readonly string[];
  readonly relativePath: readonly string[];
  readonly itemIdentityProperty: string;
}

export interface ChildCollectionAddress {
  readonly kind: 'child-collection';
  readonly parentCollectionPath: readonly string[];
  readonly parentItemId: string;
  readonly relativePath: readonly string[];
}
export interface ChildItemAddress {
  readonly kind: 'child-item';
  readonly collection: ChildCollectionAddress;
  readonly itemId: string;
}
export interface ChildNodeAddress {
  readonly kind: 'child-node';
  readonly item: ChildItemAddress;
  readonly relativePath: readonly string[];
}

export type OperationExpectation =
  | { readonly kind: 'missing' }
  | { readonly kind: 'value'; readonly value: unknown };

export interface FormOperationMetadata {
  readonly id: number;
  readonly formId: string;
}

export interface SetValueOperation {
  readonly type: 'set-value';
  readonly metadata: FormOperationMetadata;
  readonly path: DataPath;
  readonly expected: OperationExpectation;
  readonly value: unknown;
  readonly source: 'user';
}

export interface RemoveValueOperation {
  readonly type: 'remove-value';
  readonly metadata: FormOperationMetadata;
  readonly path: DataPath;
  readonly expected: { readonly kind: 'value'; readonly value: unknown };
  readonly source: 'user';
}

export interface CollectionItemAddress {
  readonly collectionPath: readonly string[];
  readonly itemId: string;
}

export interface CollectionNodeAddress extends CollectionItemAddress {
  readonly relativePath: readonly string[];
}

export type CollectionPlacement =
  | { readonly kind: 'start' }
  | { readonly kind: 'end' }
  | { readonly kind: 'before'; readonly itemId: string }
  | { readonly kind: 'after'; readonly itemId: string };

export interface SetItemValueOperation {
  readonly type: 'set-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: CollectionNodeAddress;
  readonly identityProperty: string;
  readonly expected: OperationExpectation;
  readonly value: unknown;
  readonly source: 'user';
}

export interface RemoveItemValueOperation {
  readonly type: 'remove-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: CollectionNodeAddress;
  readonly identityProperty: string;
  readonly expected: { readonly kind: 'value'; readonly value: unknown };
  readonly source: 'user';
}

export interface InsertItemOperation {
  readonly type: 'insert-item';
  readonly metadata: FormOperationMetadata;
  readonly collectionPath: readonly string[];
  readonly identityProperty: string;
  readonly itemId: string;
  readonly item: unknown;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}

export interface RemoveItemOperation {
  readonly type: 'remove-item';
  readonly metadata: FormOperationMetadata;
  readonly collectionPath: readonly string[];
  readonly identityProperty: string;
  readonly itemId: string;
  readonly source: 'user';
}

export interface MoveItemOperation {
  readonly type: 'move-item';
  readonly metadata: FormOperationMetadata;
  readonly collectionPath: readonly string[];
  readonly identityProperty: string;
  readonly itemId: string;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}

export interface SetChildItemValueOperation {
  readonly type: 'set-child-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildNodeAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly expected: OperationExpectation;
  readonly value: unknown;
  readonly source: 'user';
}
export interface RemoveChildItemValueOperation {
  readonly type: 'remove-child-item-value';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildNodeAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly expected: { readonly kind: 'value'; readonly value: unknown };
  readonly source: 'user';
}
export interface InsertChildItemOperation {
  readonly type: 'insert-child-item';
  readonly metadata: FormOperationMetadata;
  readonly collection: ChildCollectionAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly itemId: string;
  readonly item: unknown;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}
export interface RemoveChildItemOperation {
  readonly type: 'remove-child-item';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildItemAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly source: 'user';
}
export interface MoveChildItemOperation {
  readonly type: 'move-child-item';
  readonly metadata: FormOperationMetadata;
  readonly target: ChildItemAddress;
  readonly parentIdentityProperty: string;
  readonly identityProperty: string;
  readonly placement: CollectionPlacement;
  readonly source: 'user';
}

export type FormOperation =
  | SetValueOperation
  | RemoveValueOperation
  | SetItemValueOperation
  | RemoveItemValueOperation
  | InsertItemOperation
  | RemoveItemOperation
  | MoveItemOperation
  | SetChildItemValueOperation
  | RemoveChildItemValueOperation
  | InsertChildItemOperation
  | RemoveChildItemOperation
  | MoveChildItemOperation;

export type ApplyOperationResult<TData extends object> =
  | {
      readonly success: true;
      readonly value: Readonly<TData>;
      readonly changed: boolean;
      readonly diagnostics: readonly [];
    }
  | {
      readonly success: false;
      readonly value: Readonly<TData>;
      readonly changed: false;
      readonly diagnostics: readonly Diagnostic[];
    };

export interface ValidationIssue {
  readonly code: string;
  readonly path: DataPath;
  readonly keyword?: string;
  readonly parameters: Readonly<Record<string, unknown>>;
  readonly fallbackMessage?: string;
}
export type FieldTextMember =
  | 'label'
  | 'description'
  | 'hint'
  | 'tooltip'
  | 'placeholder'
  | 'clear'
  | 'set-null'
  | 'null-value'
  | 'fixed-missing'
  | 'fixed-unavailable'
  | 'fixed-incompatible'
  | 'choice'
  | 'issue'
  | 'missing-selection'
  | 'empty-selection';
export type ObjectTextMember =
  'label' | 'description' | 'hint' | 'tooltip' | 'issue';
export type CollectionTextMember =
  | 'identity-error'
  | 'item-label'
  | 'remove-item'
  | 'move-item-earlier'
  | 'move-item-later'
  | 'issue';
export type SectionTextMember = 'label';
export type AdvancedPresentationTextMember = 'label';
export type AdvancedPresentationLabelDefinition =
  | PresentationTabsDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationAccordionDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationPanelDefinition<FormNodeDefinition | FormNodeTemplate>
  | PresentationGridDefinition<FormNodeDefinition | FormNodeTemplate>;
export type FieldTextResolutionContext =
  | {
      readonly formId: string;
      readonly locale: string;
      readonly field: FieldDefinition | FieldTemplate;
      readonly member: Exclude<FieldTextMember, 'choice' | 'issue'>;
      readonly choice?: never;
      readonly issue?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly field: FieldDefinition | FieldTemplate;
      readonly member: 'choice';
      readonly choice: StringChoiceDefinition;
      readonly issue?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly field: FieldDefinition | FieldTemplate;
      readonly member: 'issue';
      readonly choice?: never;
      readonly issue: ValidationIssue;
    };
export type ObjectTextResolutionContext =
  | {
      readonly formId: string;
      readonly locale: string;
      readonly node: ObjectNodeDefinition | ArrayNodeDefinition;
      readonly member: Exclude<ObjectTextMember, 'issue'>;
      readonly issue?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly node: ObjectNodeDefinition | ArrayNodeDefinition;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };
export type CollectionTextResolutionContext =
  | {
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeDefinition;
      readonly member: 'identity-error';
      readonly item?: never;
      readonly issue?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeDefinition;
      readonly item: ItemRuntimeSnapshot;
      readonly member: Exclude<
        CollectionTextMember,
        'identity-error' | 'issue'
      >;
      readonly issue?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeDefinition;
      readonly item: ItemRuntimeSnapshot;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };
export type ChildCollectionNodeTextResolutionContext =
  | {
      readonly contextKind: 'child-collection-node';
      readonly formId: string;
      readonly locale: string;
      readonly node: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: Exclude<ObjectTextMember, 'issue'>;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection-node';
      readonly formId: string;
      readonly locale: string;
      readonly node: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };
export type ChildCollectionTextResolutionContext =
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly member: 'identity-error';
      readonly item?: never;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly item: ChildItemRuntimeSnapshot;
      readonly member: Exclude<
        CollectionTextMember,
        'identity-error' | 'issue'
      >;
      readonly issue?: never;
    }
  | {
      readonly contextKind: 'child-collection';
      readonly formId: string;
      readonly locale: string;
      readonly collection: ArrayNodeTemplate;
      readonly instance: ChildArrayRuntimeSnapshot;
      readonly item: ChildItemRuntimeSnapshot;
      readonly member: 'issue';
      readonly issue: ValidationIssue;
    };

export interface SectionTextResolutionContext {
  readonly formId: string;
  readonly locale: string;
  readonly section: PresentationSectionDefinition<
    FormNodeDefinition | FormNodeTemplate
  >;
  readonly member: SectionTextMember;
}
export interface AdvancedPresentationTextResolutionContext {
  readonly formId: string;
  readonly locale: string;
  readonly presentation: AdvancedPresentationLabelDefinition;
  readonly member: AdvancedPresentationTextMember;
}
export type PrimitiveArrayTextMember =
  | 'list-initialize'
  | 'list-add'
  | 'list-empty'
  | 'list-unavailable'
  | 'list-item'
  | 'list-remove'
  | 'list-move-earlier'
  | 'list-move-later';
export type PrimitiveArrayTextResolutionContext = {
  readonly formId: string;
  readonly locale: string;
  readonly field: PrimitiveArrayFieldDefinition;
} & (
  | {
      readonly member:
        'list-initialize' | 'list-add' | 'list-empty' | 'list-unavailable';
      readonly position?: never;
    }
  | {
      readonly member:
        'list-item' | 'list-remove' | 'list-move-earlier' | 'list-move-later';
      readonly position: number;
    }
);
export type TextResolutionContext =
  | PrimitiveArrayTextResolutionContext
  | FieldTextResolutionContext
  | ObjectTextResolutionContext
  | CollectionTextResolutionContext
  | ChildCollectionNodeTextResolutionContext
  | ChildCollectionTextResolutionContext
  | SectionTextResolutionContext
  | AdvancedPresentationTextResolutionContext
  | WizardTextResolutionContext;

export type WizardTextMember =
  | 'label'
  | 'previous'
  | 'next'
  | 'complete'
  | 'position'
  | 'unvisited'
  | 'visited'
  | 'error'
  | 'completed'
  | 'provisional-validation'
  | 'pending-validation'
  | 'failed-validation';

export type WizardTextResolutionContext =
  | {
      readonly formId: string;
      readonly locale: string;
      readonly wizard: WizardDefinition;
      readonly step?: never;
      readonly member: 'label' | 'previous' | 'next' | 'complete';
      readonly position?: never;
      readonly count?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly wizard: WizardDefinition;
      readonly step: WizardStepDefinition;
      readonly member:
        | 'label'
        | 'unvisited'
        | 'visited'
        | 'error'
        | 'completed'
        | 'provisional-validation'
        | 'pending-validation'
        | 'failed-validation';
      readonly position?: never;
      readonly count?: never;
    }
  | {
      readonly formId: string;
      readonly locale: string;
      readonly wizard: WizardDefinition;
      readonly step: WizardStepDefinition;
      readonly member: 'position';
      readonly position: number;
      readonly count: number;
    };
export interface TextResolver {
  resolve(text: string, context: TextResolutionContext): string;
}
export interface ValidationResult {
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
}
export interface SchemaValidator {
  validate(schema: unknown, value: unknown): ValidationResult;
}
export interface AsyncValidationCancellation {
  isCancelled(): boolean;
  onCancel(listener: () => void): Unsubscribe;
}
export interface AsyncValidationContext {
  readonly generation: number;
  readonly cancellation: AsyncValidationCancellation;
}
export interface AsyncSchemaValidator {
  validate(
    schema: unknown,
    value: unknown,
    context: AsyncValidationContext,
  ): PromiseLike<ValidationResult>;
}
export type AsyncValidationState =
  | { readonly status: 'blocked'; readonly reason: 'sync-invalid' }
  | { readonly status: 'pending'; readonly generation: number }
  | {
      readonly status: 'settled';
      readonly generation: number;
      readonly valid: boolean;
    }
  | {
      readonly status: 'failed';
      readonly generation: number;
      readonly reason: 'exception' | 'invalid-result' | 'generation-exhausted';
    };
export type ValidationVisibility = 'touched' | 'all';
export interface ControlledExternalState<TData extends object> {
  readonly value: Readonly<TData>;
  readonly baselineValue: Readonly<TData>;
  readonly locale: string;
}
export interface ControlledWizardState {
  readonly selectedStepId: string;
}
export interface WizardSelectionConfirmation {
  readonly requestId: number;
  readonly selectedStepId: string;
}
export interface ControlledFormRuntimeOptions<
  TData extends object,
> extends ControlledExternalState<TData> {
  readonly formId: string;
  readonly definition: FormDefinition;
  readonly schema: unknown;
  readonly validator: SchemaValidator;
  readonly asyncValidator?: AsyncSchemaValidator | undefined;
  readonly validationVisibility?: ValidationVisibility;
  readonly wizardState?: ControlledWizardState;
}
export interface ExternalStateUpdate<TData extends object> {
  readonly value?: Readonly<TData>;
  readonly baselineValue?: Readonly<TData>;
  readonly locale?: string;
  readonly wizardSelection?: WizardSelectionConfirmation;
}
export type WizardIntention =
  | {
      readonly kind: 'previous' | 'next';
      readonly requestId: number;
      readonly wizardKey: string;
      readonly fromStepId: string;
      readonly toStepId: string;
    }
  | {
      readonly kind: 'complete';
      readonly requestId: number;
      readonly wizardKey: string;
      readonly stepId: string;
    };
export type WizardIntentionListener = (intention: WizardIntention) => void;
export interface WizardActionResult {
  readonly success: boolean;
  readonly effects: {
    readonly snapshotChanged: boolean;
    readonly intentionEmitted: boolean;
  };
  readonly diagnostics: readonly Diagnostic[];
}
export interface RuntimeActionResult {
  readonly success: boolean;
  readonly effects: {
    readonly snapshotChanged: boolean;
    readonly operationEmitted: boolean;
  };
  readonly diagnostics: readonly Diagnostic[];
}
export type ObjectPresence =
  | { readonly kind: 'missing' }
  | { readonly kind: 'object' }
  | { readonly kind: 'incompatible'; readonly value: unknown }
  | {
      readonly kind: 'blocked';
      readonly reason: 'missing-ancestor' | 'incompatible-ancestor';
      readonly at: DataPath;
    };
export type FieldPresence =
  | { readonly kind: 'missing' }
  | { readonly kind: 'value'; readonly value: unknown }
  | {
      readonly kind: 'blocked';
      readonly reason: 'missing-ancestor' | 'incompatible-ancestor';
      readonly at: DataPath;
    };
export type ArrayPresence =
  | { readonly kind: 'missing' }
  | { readonly kind: 'array' }
  | { readonly kind: 'incompatible'; readonly value: unknown }
  | {
      readonly kind: 'blocked';
      readonly reason: 'missing-ancestor' | 'incompatible-ancestor';
      readonly at: DataPath;
    };
export type CollectionIdentityState =
  | { readonly kind: 'valid' }
  | {
      readonly kind: 'invalid';
      readonly reason:
        | 'sparse-item'
        | 'non-object-item'
        | 'missing-identity'
        | 'identity-accessor'
        | 'non-string-identity'
        | 'blank-identity'
        | 'duplicate-identity';
      readonly index: number;
      readonly firstIndex?: number;
    };
export interface FieldRuntimeSnapshot {
  readonly nodeKind: 'field';
  readonly key: string;
  readonly path: DataPath;
  readonly presence: FieldPresence;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly visible: boolean;
  readonly enabled: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
}
export interface ObjectRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'object';
  readonly key: string;
  readonly path: DataPath;
  readonly presence: ObjectPresence;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly children: readonly NodeRuntimeSnapshot[];
}
export type ObjectAlternativeSelection =
  | { readonly kind: 'none' }
  | { readonly kind: 'active'; readonly discriminatorValue: string };
export interface DiscriminatedObjectRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'discriminated-object';
  readonly key: string;
  readonly path: DataPath;
  readonly presence: ObjectPresence;
  readonly selection: ObjectAlternativeSelection;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly children: readonly NodeRuntimeSnapshot[];
}
export interface ArrayRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'array';
  readonly key: string;
  readonly path: readonly string[];
  readonly presence: ArrayPresence;
  readonly identityState: CollectionIdentityState;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly items: readonly ItemRuntimeSnapshot[];
}
export interface ItemRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'item';
  readonly key: string;
  readonly address: CollectionItemAddress;
  readonly index: number;
  readonly dataPath: DataPath;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly children: readonly NodeRuntimeSnapshot[];
  readonly fields: readonly FieldRuntimeSnapshot[];
}
export interface ChildArrayRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'child-array';
  readonly key: string;
  readonly address: ChildCollectionAddress;
  readonly path: DataPath;
  readonly presence: ArrayPresence;
  readonly identityState: CollectionIdentityState;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly items: readonly ChildItemRuntimeSnapshot[];
}
export interface ChildItemRuntimeSnapshot {
  readonly visible?: boolean;
  readonly enabled?: boolean;
  readonly nodeKind: 'child-item';
  readonly key: string;
  readonly address: ChildItemAddress;
  readonly index: number;
  readonly dataPath: DataPath;
  readonly dirty: boolean;
  readonly touched: boolean;
  readonly focused: boolean;
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly showIssues: boolean;
  readonly children: readonly NodeRuntimeSnapshot[];
  readonly fields: readonly FieldRuntimeSnapshot[];
}
export type RuntimeTreeSnapshot =
  NodeRuntimeSnapshot | ItemRuntimeSnapshot | ChildItemRuntimeSnapshot;
export type NodeRuntimeSnapshot =
  | ObjectRuntimeSnapshot
  | DiscriminatedObjectRuntimeSnapshot
  | ArrayRuntimeSnapshot
  | ChildArrayRuntimeSnapshot
  | FieldRuntimeSnapshot;
export interface FormRuntimeSnapshot<TData extends object> {
  readonly value: Readonly<TData>;
  readonly locale: string;
  readonly valid: boolean;
  readonly dirty: boolean;
  readonly validationVisibility: ValidationVisibility;
  readonly nodes: readonly NodeRuntimeSnapshot[];
  readonly fields: readonly FieldRuntimeSnapshot[];
  readonly globalIssues: readonly ValidationIssue[];
  readonly asyncValidation?: AsyncValidationState;
  readonly wizard?: WizardRuntimeSnapshot;
}
export type WizardStepValidationState =
  'valid' | 'provisional' | 'invalid' | 'pending' | 'failed';
export type WizardStepProgress =
  'unvisited' | 'visited' | 'error' | 'completed';
export interface WizardStepValidationSnapshot {
  readonly state: WizardStepValidationState;
  readonly synchronousValid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly asyncValidation?: AsyncValidationState;
}
export interface WizardStepSnapshot {
  readonly key: string;
  readonly id: string;
  readonly position: number;
  readonly current: boolean;
  readonly visited: boolean;
  readonly attempted: boolean;
  readonly passed: boolean;
  readonly progress: WizardStepProgress;
  readonly validation: WizardStepValidationSnapshot;
}
export interface WizardRuntimeSnapshot {
  /** Present after a corrected draft start until the first confirmed navigation. */
  readonly initialSelectionCorrection?: {
    readonly requestedStepId: string;
    readonly effectiveStepId: string;
  };
  readonly key: string;
  readonly selectedStepId: string;
  readonly steps: readonly WizardStepSnapshot[];
  readonly pendingIntention?: Extract<
    WizardIntention,
    { readonly kind: 'previous' | 'next' }
  >;
  readonly controls: {
    readonly previous: boolean;
    readonly next: boolean;
    readonly complete: boolean;
  };
  readonly completionAttempted: boolean;
  readonly showGlobalIssues: boolean;
}
export interface FormScope {
  readonly id: string;
  readonly paths: readonly FormScopeTarget[];
  readonly includeGlobalIssues?: boolean;
}
export type FormScopeTarget =
  DataPath | CollectionItemAddress | CollectionNodeAddress;
export type LineageScopeTarget =
  | { readonly kind: 'static'; readonly path: DataPath }
  | { readonly kind: 'parent-item'; readonly address: CollectionItemAddress }
  | { readonly kind: 'parent-node'; readonly address: CollectionNodeAddress }
  | ChildCollectionAddress
  | ChildItemAddress
  | ChildNodeAddress;
export interface LineageFormScope {
  readonly id: string;
  readonly targets: readonly LineageScopeTarget[];
  readonly includeGlobalIssues?: boolean;
}
export interface ValidationSnapshot {
  readonly valid: boolean;
  readonly issues: readonly ValidationIssue[];
  readonly diagnostics: readonly Diagnostic[];
  readonly asyncValidation?: AsyncValidationState;
}
export type SnapshotListener<TData extends object> = (
  snapshot: FormRuntimeSnapshot<TData>,
) => void;
export type OperationListener = (operation: FormOperation) => void;
export type Unsubscribe = () => void;
export type SubscribeResult =
  | {
      readonly success: true;
      readonly unsubscribe: Unsubscribe;
      readonly diagnostics: readonly [];
    }
  | { readonly success: false; readonly diagnostics: readonly Diagnostic[] };
export interface FormRuntime<TData extends object> {
  /** Include an adapter input failure in aggregate validity without changing document validation. */
  getSnapshot(options?: {
    readonly invalidInput?: boolean;
    /** Whether pending input belongs to the selected wizard step. */
    readonly invalidStepInput?: boolean;
    /** Project unavailable wizard actions while an adapter awaits confirmation. */
    readonly pendingConfirmation?: 'step' | 'other';
  }): FormRuntimeSnapshot<TData>;
  getFieldSnapshot(path: DataPath): FieldRuntimeSnapshot | undefined;
  getNodeSnapshot(path: DataPath): RuntimeTreeSnapshot | undefined;
  getItemSnapshot(
    address: CollectionItemAddress,
  ): ItemRuntimeSnapshot | undefined;
  getCollectionNodeSnapshot(
    address: CollectionNodeAddress,
  ): RuntimeTreeSnapshot | undefined;
  getChildCollectionSnapshot(
    address: ChildCollectionAddress,
  ): ChildArrayRuntimeSnapshot | undefined;
  getChildItemSnapshot(
    address: ChildItemAddress,
  ): ChildItemRuntimeSnapshot | undefined;
  getChildNodeSnapshot(
    address: ChildNodeAddress,
  ): RuntimeTreeSnapshot | undefined;
  requestSetChildItemValue(
    target: ChildNodeAddress,
    value: unknown,
  ): RuntimeActionResult;
  requestRemoveChildItemValue(target: ChildNodeAddress): RuntimeActionResult;
  requestInsertChildItem(
    collection: ChildCollectionAddress,
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  requestRemoveChildItem(target: ChildItemAddress): RuntimeActionResult;
  requestMoveChildItem(
    target: ChildItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  focusChild(target: ChildNodeAddress): RuntimeActionResult;
  blurChild(target: ChildNodeAddress): RuntimeActionResult;
  getLineageValidationSnapshot(scope: LineageFormScope): ValidationSnapshot;
  showLineageValidationErrors(scope: LineageFormScope): RuntimeActionResult;
  resetLineageTouched(scope: LineageFormScope): RuntimeActionResult;
  subscribe(listener: SnapshotListener<TData>): SubscribeResult;
  subscribeOperations(listener: OperationListener): SubscribeResult;
  subscribeWizardIntentions(listener: WizardIntentionListener): SubscribeResult;
  updateExternalState(update: ExternalStateUpdate<TData>): RuntimeActionResult;
  requestSetValue(path: DataPath, value: unknown): RuntimeActionResult;
  requestRemoveValue(path: DataPath): RuntimeActionResult;
  requestSetItemValue(
    target: CollectionNodeAddress,
    value: unknown,
  ): RuntimeActionResult;
  requestRemoveItemValue(target: CollectionNodeAddress): RuntimeActionResult;
  requestInsertItem(
    collectionPath: readonly string[],
    itemId: string,
    item: unknown,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  requestRemoveItem(address: CollectionItemAddress): RuntimeActionResult;
  requestMoveItem(
    address: CollectionItemAddress,
    placement: CollectionPlacement,
  ): RuntimeActionResult;
  focus(target: DataPath | CollectionNodeAddress): RuntimeActionResult;
  blur(target: DataPath | CollectionNodeAddress): RuntimeActionResult;
  resetTouched(scope?: FormScope): RuntimeActionResult;
  setValidationVisibility(
    visibility: ValidationVisibility,
  ): RuntimeActionResult;
  getValidationSnapshot(scope?: FormScope): ValidationSnapshot;
  showValidationErrors(scope: FormScope): RuntimeActionResult;
  hideValidationErrors(scopeId: string): RuntimeActionResult;
  retryAsyncValidation(): RuntimeActionResult;
  requestWizardPrevious(): WizardActionResult;
  requestWizardNext(): WizardActionResult;
  requestWizardComplete(): WizardActionResult;
  rejectWizardIntention(requestId: number): WizardActionResult;
  dispose(): RuntimeActionResult;
}
export type CreateControlledFormRuntimeResult<TData extends object> =
  | {
      readonly success: true;
      readonly runtime: FormRuntime<TData>;
      readonly diagnostics: readonly Diagnostic[];
    }
  | { readonly success: false; readonly diagnostics: readonly Diagnostic[] };
