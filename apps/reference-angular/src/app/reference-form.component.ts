import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  ViewChild,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
  type ElementRef,
} from '@angular/core';
import {
  applyFormOperation,
  commitScopeToBaseline,
  compileFormDefinition,
  deriveSchemaDefaultCandidate,
  getFormChanges,
  type CompileFormDefinitionInput,
  type CompileFormResult,
  type Diagnostic,
  type FormOperation,
  type RuntimeActionResult,
  type ValidationVisibility,
  type WizardIntention,
} from '@rabassoft/schema-engine';
import {
  SchemaFormDirective,
  type AngularControlledFormConfig,
} from '@rabassoft/schema-engine-angular';
import {
  fixedValueControlStates,
  referenceScenarios,
  type ReferenceScenario,
  type ReferenceScopeConfirmationTarget,
  type ReferenceServiceValidation,
} from '@schema-engine-internal/reference-scenarios';

import { wizardText } from './reference-wizard-text.js';
import { InspectorPanelComponent } from './inspector-panel.component.js';
import { ReferenceCodeExampleComponent } from './reference-code-example.component.js';
import { referenceSnippets } from './generated/reference-snippets.js';
import { ReferenceJsonEditorComponent } from './reference-json-editor.component.js';
import { REFERENCE_SCHEMA_VALIDATOR } from './reference-validator.js';
import {
  AngularReferenceAsyncValidator,
  type AngularServiceRequestEvidence,
} from './reference-async-validator.js';
import {
  ReferenceTabsComponent,
  type ReferenceTab,
} from './reference-tabs.component.js';

export type OperationDecisionMode = 'confirm' | 'reject' | 'pending';
export type OperationHistoryStatus =
  'applied' | 'failed' | 'pending' | 'rejected';

export interface OperationHistoryEntry {
  readonly id: number;
  readonly operation: FormOperation;
  readonly status: OperationHistoryStatus;
  readonly diagnostics: readonly Diagnostic[];
}

interface ScenarioSelection {
  readonly scenario: ReferenceScenario;
  readonly compilation: CompileFormResult;
}

type ScopeCandidateState =
  | {
      readonly status: 'available';
      readonly targetId: string;
      readonly label: string;
      readonly value: Readonly<object>;
      readonly changed: boolean;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly status: 'unconfirmable';
      readonly targetId: string;
      readonly label: string;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly status: 'accepted';
      readonly targetId: string;
      readonly label: string;
      readonly value: Readonly<object>;
      readonly changed: boolean;
      readonly diagnostics: readonly Diagnostic[];
    };

type DefaultCandidateState =
  | {
      readonly status: 'available';
      readonly value: Readonly<object>;
      readonly diagnostics: readonly Diagnostic[];
    }
  | {
      readonly status: 'accepted' | 'cancelled' | 'no-effect' | 'failed';
      readonly diagnostics: readonly Diagnostic[];
    };

interface AppliedConfiguration {
  readonly input: CompileFormDefinitionInput;
  readonly schemaText: string;
  readonly uiSchemaText: string;
}

export type ConfigurationDraftStatus =
  'unvalidated' | 'invalid-json' | 'compile-failed' | 'valid';

export interface ConfigurationSyntaxIssue {
  readonly document: 'schema' | 'ui-schema';
  readonly message: 'Invalid JSON syntax.';
}

export interface ConfigurationDraftResult {
  readonly status: ConfigurationDraftStatus;
  readonly syntaxIssues: readonly ConfigurationSyntaxIssue[];
  readonly diagnostics: readonly Diagnostic[];
}

type Navigation = Exclude<WizardIntention, { readonly kind: 'complete' }>;

type TransitionAction =
  | { readonly kind: 'apply' | 'restore' }
  | { readonly kind: 'switch'; readonly target: ReferenceScenario };

type Transition = TransitionAction & {
  readonly key: symbol;
  readonly trigger: HTMLElement | undefined;
  readonly losses: string;
};

type DraftEvaluation =
  | {
      readonly success: false;
      readonly result: ConfigurationDraftResult;
    }
  | {
      readonly success: true;
      readonly result: ConfigurationDraftResult;
      readonly configuration: AppliedConfiguration;
      readonly compilation: Extract<CompileFormResult, { success: true }>;
    };

const initialScenario = referenceScenarios[0];
if (initialScenario === undefined) {
  throw new Error('The reference catalog must contain an initial scenario.');
}

const initialConfiguration = prepareConfiguration(initialScenario.compileInput);
const initialActiveConfiguration = prepareConfiguration(
  initialConfiguration.input,
);
const initialCompilation = compileFormDefinition(
  initialActiveConfiguration.input,
);

const snippetEntries = Object.freeze([
  Object.freeze({
    id: 'application-signals',
    label: 'Application signals excerpt',
    language: 'typescript' as const,
    purpose:
      'Defines the application-owned value, baseline, locale, visibility and decision state that drives the controlled form.',
    responsibility:
      'The application remains the source of truth. Signals are shell state; the runtime observes complete roots but does not own them.',
    source: referenceSnippets['application-signals'],
  }),
  Object.freeze({
    id: 'operation-decisions',
    label: 'Operation decisions excerpt',
    language: 'typescript' as const,
    purpose:
      'Handles immediate and deferred decisions for edits and wizard navigation.',
    responsibility:
      'The application owns pending edits. It reads the active navigation request from the wizard and confirms or rejects that exact request.',
    source: referenceSnippets['operation-decisions'],
  }),
  Object.freeze({
    id: 'controlled-form-template',
    label: 'Controlled form template excerpt',
    language: 'html' as const,
    purpose:
      'Connects the Angular directive to the current normalized configuration and exposes operation and diagnostic outputs.',
    responsibility:
      'The template is only the integration boundary. Persistence, submission and application-state mutation stay outside the directive.',
    source: referenceSnippets['controlled-form-template'],
  }),
]);

type ConfigurationTabId = 'schema' | 'ui-schema';
type EvidenceTabId = 'state' | 'definition' | 'runtime' | 'diagnostics';
type IntegrationTabId = (typeof snippetEntries)[number]['id'];

const configurationTabs = Object.freeze<readonly ReferenceTab[]>([
  Object.freeze({ id: 'schema', label: 'Schema' }),
  Object.freeze({ id: 'ui-schema', label: 'UI Schema' }),
]);

const evidenceTabs = Object.freeze<readonly ReferenceTab[]>([
  Object.freeze({ id: 'state', label: 'State' }),
  Object.freeze({ id: 'definition', label: 'Definition' }),
  Object.freeze({ id: 'runtime', label: 'Runtime' }),
  Object.freeze({ id: 'diagnostics', label: 'Diagnostics' }),
]);

const integrationTabs = Object.freeze<readonly ReferenceTab[]>(
  snippetEntries.map(({ id, label }) => Object.freeze({ id, label })),
);

@Component({
  selector: 'reference-form',
  standalone: true,
  imports: [
    SchemaFormDirective,
    InspectorPanelComponent,
    ReferenceCodeExampleComponent,
    ReferenceJsonEditorComponent,
    ReferenceTabsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let shown = editGeneration();
    <section
      class="reference-workspace"
      aria-labelledby="reference-scenario-heading"
    >
      <header class="reference-card scenario-card">
        <details class="card-disclosure" open>
          <summary class="collapsible-card-summary">
            <h2 class="eyebrow" id="reference-scenario-heading">
              Reference scenario
            </h2>
          </summary>
          <div class="collapsible-card-content scenario-card-content">
            <nav class="scenario-navigation" aria-label="Reference scenarios">
              <label for="scenario-selector">Scenario</label>
              <select
                id="scenario-selector"
                aria-describedby="scenario-summary"
                [value]="selectedScenario().id"
                (change)="selectFromEvent($event)"
              >
                @for (scenario of scenarios; track scenario.id) {
                  <option [value]="scenario.id">{{ scenario.title }}</option>
                }
              </select>
              @for (request of scenarioRequests(); track request.key) {
                <section
                  #transitionPrompt
                  class="configuration-confirmation"
                  role="alertdialog"
                  aria-modal="false"
                  aria-labelledby="scenario-switch-heading"
                  aria-describedby="scenario-switch-description"
                  (keydown.escape)="cancelTransition(request)"
                >
                  <h4 id="scenario-switch-heading">
                    Switch to {{ request.target.title }}?
                  </h4>
                  <p id="scenario-switch-description">
                    Switching resets the current form, local baseline,
                    configuration and history. {{ request.losses }}
                  </p>
                  <div class="button-row">
                    <button type="button" (click)="cancelTransition(request)">
                      Keep current scenario
                    </button>
                    <button type="button" (click)="confirmTransition(request)">
                      Switch scenario
                    </button>
                  </div>
                </section>
              }
              <p id="scenario-summary">{{ selectedScenario().summary }}</p>
              <div class="explanation-grid">
                @for (entry of selectedScenario().explanation; track entry.id) {
                  <article>
                    <h3>{{ entry.title }}</h3>
                    <p>{{ entry.body }}</p>
                  </article>
                }
              </div>
            </nav>

            <p
              class="state-pill"
              role="status"
              aria-live="polite"
              data-testid="reference-state"
            >
              <span>{{ dirty() ? 'Modified' : 'Matches baseline' }}</span>
              <span>locale {{ locale() }}</span>
              <span>{{ validationVisibility() }} validation</span>
              <span>{{ pendingDecisionCount() }} pending</span>
            </p>
          </div>
        </details>
      </header>

      <div class="consumer-workspace">
        <section
          class="reference-card consumer-card"
          aria-labelledby="interactive-consumer-heading"
        >
          <details class="card-disclosure" open>
            <summary class="collapsible-card-summary">
              <h2 class="eyebrow" id="interactive-consumer-heading">
                Interactive consumer
              </h2>
            </summary>
            <div class="collapsible-card-content">
              <section
                class="workspace-panel preview-workspace"
                aria-labelledby="form-preview-heading"
              >
                <section
                  class="application-controls"
                  aria-labelledby="application-controls-heading"
                >
                  <div>
                    <h4 id="application-controls-heading">
                      Application controls
                    </h4>
                    <p class="scope-guidance">
                      Commit baseline saves in memory. Close keeps the saved
                      document. Reset discards form edits and decisions but
                      keeps the applied configuration and configuration drafts.
                    </p>
                  </div>
                  <div class="button-row">
                    <button type="button" (click)="resetScenario()">
                      Reset scenario
                    </button>
                    <button
                      type="button"
                      [disabled]="!canSave()"
                      (click)="commitBaseline()"
                    >
                      Commit baseline
                    </button>
                    <button
                      type="button"
                      [disabled]="!closed() && !canClose()"
                      (click)="closed() ? reopenEditor() : closeEditor()"
                    >
                      {{ closed() ? 'Reopen editor' : 'Close editor' }}
                    </button>
                    @if (selectedScenario().id === 'identified-sections') {
                      <button
                        type="button"
                        [disabled]="closed()"
                        (click)="rebuildIdentifiedEditor()"
                      >
                        Rebuild identified editor
                      </button>
                    }
                    <button
                      type="button"
                      [attr.aria-pressed]="locale() === 'en'"
                      (click)="setLocale('en')"
                    >
                      Locale en
                    </button>
                    <button
                      type="button"
                      [attr.aria-pressed]="locale() === 'es'"
                      (click)="setLocale('es')"
                    >
                      Locale es
                    </button>
                    <button
                      type="button"
                      [attr.aria-pressed]="validationVisibility() === 'touched'"
                      (click)="setValidationVisibility('touched')"
                    >
                      Touched issues
                    </button>
                    <button
                      type="button"
                      [attr.aria-pressed]="validationVisibility() === 'all'"
                      (click)="setValidationVisibility('all')"
                    >
                      All issues
                    </button>
                  </div>
                  <div
                    class="scope-guidance"
                    role="status"
                    data-testid="editing-status"
                  >
                    <p>{{ readiness() }}</p>
                    <p>
                      Pending decisions: {{ pendingDecisionCount() }} · Numeric
                      fields awaiting confirmation:
                      {{ pendingPaths().length }} · Input errors:
                      {{ inputErrors().length }}
                    </p>
                    @if (pendingNavigation()) {
                      <p>Navigation pending. {{ navigationLabel() }}</p>
                    }
                    @for (path of pendingPaths(); track $index) {
                      <p>Waiting for {{ path.join('.') }}</p>
                    }
                    @for (error of inputErrors(); track $index) {
                      <p>Check {{ error.path.join('.') }}</p>
                    }
                  </div>
                </section>

                <div class="preview-heading">
                  <div>
                    <h4 id="form-preview-heading">Form preview</h4>
                  </div>
                  <fieldset class="decision-control" [disabled]="closed()">
                    <legend>
                      Operation decision{{
                        runtimeSnapshot()?.wizard ? ' and navigation' : ''
                      }}
                    </legend>
                    <button
                      type="button"
                      data-testid="decision-confirm"
                      [attr.aria-pressed]="decisionMode() === 'confirm'"
                      (click)="setDecisionMode('confirm')"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      data-testid="decision-reject"
                      [attr.aria-pressed]="decisionMode() === 'reject'"
                      (click)="setDecisionMode('reject')"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      data-testid="decision-pending"
                      [attr.aria-pressed]="decisionMode() === 'pending'"
                      (click)="setDecisionMode('pending')"
                    >
                      Pending
                    </button>
                  </fieldset>
                </div>

                @if (selectedScenario().id === 'stable-team') {
                  <fieldset class="collection-controls" [disabled]="closed()">
                    <legend>Team collection controls</legend>
                    <div class="field-grid">
                      <label for="team-item-id">New member ID</label>
                      <input
                        id="team-item-id"
                        [value]="collectionDraftId()"
                        (input)="
                          shown === editGeneration() &&
                            updateCollectionDraftId($event)
                        "
                      />
                      <label for="team-item-name">New member name</label>
                      <input
                        id="team-item-name"
                        [value]="collectionDraftName()"
                        (input)="
                          shown === editGeneration() &&
                            updateCollectionDraftName($event)
                        "
                      />
                    </div>
                    <div class="button-row">
                      <button
                        type="button"
                        (click)="
                          shown === editGeneration() && insertTeamMember()
                        "
                      >
                        Insert member at end
                      </button>
                      <button
                        type="button"
                        [disabled]="teamMembers().length < 2"
                        (click)="
                          shown === editGeneration() &&
                            moveFirstTeamMemberLater()
                        "
                      >
                        Move first member after second
                      </button>
                      <button
                        type="button"
                        [disabled]="teamMembers().length === 0"
                        (click)="
                          shown === editGeneration() && removeLastTeamMember()
                        "
                      >
                        Remove last member
                      </button>
                    </div>
                  </fieldset>
                }

                @if (selectedScenario().id === 'identified-sections') {
                  <fieldset class="collection-controls" [disabled]="closed()">
                    <legend>Identified section controls</legend>
                    <button
                      type="button"
                      (click)="
                        shown === editGeneration() && insertExampleSection()
                      "
                    >
                      Insert example section
                    </button>
                    @for (section of identifiedSections(); track section.id) {
                      <button
                        type="button"
                        (click)="
                          shown === editGeneration() &&
                            insertExampleField(section.id)
                        "
                      >
                        Insert example field in {{ section.name }} ({{
                          section.id
                        }})
                      </button>
                    }
                  </fieldset>
                }

                @if (selectedScenario().id === 'fixed-values') {
                  <fieldset class="collection-controls" [disabled]="closed()">
                    <legend>Fixed value controls</legend>
                    <div class="button-row">
                      @for (control of fixedValueControls; track control.id) {
                        <button
                          type="button"
                          [attr.data-testid]="'fixed-control-' + control.id"
                          (click)="
                            shown === editGeneration() &&
                              replaceValue(control.value)
                          "
                        >
                          {{ control.label }}
                        </button>
                      }
                    </div>
                  </fieldset>
                }

                @if (selectedScenario().serviceValidation; as service) {
                  <fieldset
                    [disabled]="closed()"
                    class="collection-controls service-validation-controls"
                    data-testid="service-validation-controls"
                  >
                    <legend>{{ service.labels.heading }}</legend>
                    <p class="scope-guidance">
                      This is a fake application service. The buttons settle
                      validation work; they never change the form value.
                    </p>
                    <ul class="control-legend">
                      <li>
                        <strong>pending</strong>: waiting for the application
                      </li>
                      <li>
                        <strong>resolved-valid / resolved-invalid</strong>:
                        completed with or without a validation issue
                      </li>
                      <li>
                        <strong>cancelled</strong>: replaced by a newer value;
                        <strong>rejected / threw</strong>: service failure
                      </li>
                    </ul>
                    <p
                      role="status"
                      aria-live="polite"
                      data-testid="async-validation-state"
                    >
                      {{ asyncValidationStatus() }}
                    </p>
                    <div class="button-row">
                      <button
                        type="button"
                        [disabled]="!hasPendingServiceRequest()"
                        (click)="
                          shown === editGeneration() &&
                            resolveServiceValidation(true)
                        "
                      >
                        {{ service.labels.settleValid }}
                      </button>
                      <button
                        type="button"
                        [disabled]="!hasPendingServiceRequest()"
                        (click)="
                          shown === editGeneration() &&
                            resolveServiceValidation(false)
                        "
                      >
                        {{ service.labels.settleInvalid }}
                      </button>
                      <button
                        type="button"
                        [disabled]="!hasPendingServiceRequest()"
                        (click)="
                          shown === editGeneration() &&
                            rejectServiceValidation()
                        "
                      >
                        {{ service.labels.reject }}
                      </button>
                      <button
                        type="button"
                        (click)="
                          shown === editGeneration() && throwOnNextValidation()
                        "
                      >
                        {{ service.labels.throwNext }}
                      </button>
                      <button
                        type="button"
                        (click)="
                          shown === editGeneration() && retryAsyncValidation()
                        "
                      >
                        {{ service.labels.retry }}
                      </button>
                    </div>
                    <reference-inspector-panel
                      label="Service request evidence"
                      testId="inspector-service-requests"
                      [expanded]="true"
                      [value]="serviceRequestEvidence()"
                    />
                  </fieldset>
                }

                @if (selectedScenario().scopeConfirmation; as confirmation) {
                  <fieldset
                    [disabled]="closed()"
                    class="collection-controls scope-confirmation-controls"
                    data-testid="scope-confirmation-controls"
                  >
                    <legend>{{ confirmation.labels.heading }}</legend>
                    <p class="scope-guidance">
                      {{ confirmation.labels.guidance }}
                    </p>
                    <div class="button-row">
                      @for (target of confirmation.targets; track target.id) {
                        <button
                          type="button"
                          [attr.data-testid]="'prepare-scope-' + target.id"
                          (click)="
                            shown === editGeneration() &&
                              prepareScopeCandidate(target)
                          "
                        >
                          {{ target.label }}
                        </button>
                      }
                      <button
                        type="button"
                        data-testid="accept-scope-candidate"
                        [disabled]="
                          scopeCandidate()?.status !== 'available' ||
                          !!pendingNavigation()
                        "
                        (click)="
                          shown === editGeneration() && acceptScopeCandidate()
                        "
                      >
                        {{ confirmation.labels.accept }}
                      </button>
                    </div>
                    <p
                      role="status"
                      aria-live="polite"
                      data-testid="scope-candidate-status"
                    >
                      {{ scopeCandidateStatus() }}
                    </p>
                    <reference-inspector-panel
                      label="Prepared baseline candidate"
                      testId="inspector-scope-candidate"
                      [expanded]="true"
                      [value]="scopeCandidate()"
                    />
                  </fieldset>
                }

                @if (selectedScenario().schemaDefaults; as defaults) {
                  <fieldset
                    [disabled]="closed()"
                    class="collection-controls schema-default-controls"
                    data-testid="schema-default-controls"
                  >
                    <legend>{{ defaults.labels.heading }}</legend>
                    <p class="scope-guidance">{{ defaults.labels.guidance }}</p>
                    <div class="button-row">
                      <button
                        type="button"
                        data-testid="derive-default-candidate"
                        (click)="
                          shown === editGeneration() && deriveDefaultCandidate()
                        "
                      >
                        {{ defaults.labels.derive }}
                      </button>
                      <button
                        type="button"
                        data-testid="cancel-default-candidate"
                        [disabled]="defaultCandidate()?.status !== 'available'"
                        (click)="
                          shown === editGeneration() && cancelDefaultCandidate()
                        "
                      >
                        {{ defaults.labels.cancel }}
                      </button>
                      <button
                        type="button"
                        data-testid="accept-default-candidate"
                        [disabled]="defaultCandidate()?.status !== 'available'"
                        (click)="
                          shown === editGeneration() && acceptDefaultCandidate()
                        "
                      >
                        {{ defaults.labels.accept }}
                      </button>
                    </div>
                    <p
                      role="status"
                      aria-live="polite"
                      data-testid="default-candidate-status"
                    >
                      {{ defaultCandidateStatus() }}
                    </p>
                    <reference-inspector-panel
                      label="Prepared schema-default candidate"
                      testId="inspector-default-candidate"
                      [expanded]="true"
                      [value]="defaultCandidate()"
                    />
                  </fieldset>
                }

                <div
                  #preview
                  class="form-surface"
                  (input)="shown === editGeneration() && dismissTransition()"
                >
                  @for (mount of formMounts(); track mount.epoch) {
                    <!-- reference-snippet:start controlled-form-template -->
                    <form
                      aria-label="Selected schema form"
                      #editor="schemaForm"
                      [schemaForm]="mount.config"
                      (submit)="$event.preventDefault()"
                      (schemaOperation)="
                        handleOperation($event, editor, mount.generation)
                      "
                      (schemaWizardIntention)="
                        handleWizardIntention($event, editor, mount.generation)
                      "
                      (schemaDiagnostics)="
                        recordRuntimeDiagnostics($event, mount.generation)
                      "
                    ></form>
                    <!-- reference-snippet:end controlled-form-template -->
                  } @empty {
                    @if (closed()) {
                      <p>Editor closed. Reopen to continue editing.</p>
                    } @else {
                      <p role="alert">
                        The selected scenario could not be compiled.
                      </p>
                    }
                  }
                </div>

                @for (request of navigationRequests(); track request) {
                  <section
                    class="pending-card"
                    aria-labelledby="navigation-heading"
                    data-testid="pending-navigation"
                  >
                    <h4 id="navigation-heading">Pending navigation</h4>
                    <p id="navigation-route">{{ navigationLabel() }}</p>
                    <div class="button-row">
                      <button
                        #navigationConfirm
                        type="button"
                        aria-describedby="navigation-route"
                        (click)="resolveNavigation(request, 'confirm')"
                      >
                        Confirm navigation
                      </button>
                      <button
                        type="button"
                        aria-describedby="navigation-route"
                        (click)="
                          resolveNavigation(
                            request,
                            'reject',
                            $event.currentTarget
                          )
                        "
                      >
                        Reject navigation
                      </button>
                    </div>
                  </section>
                }
                @if (pendingEntries().length > 0) {
                  <section
                    class="pending-card"
                    aria-labelledby="pending-heading"
                    data-testid="pending-list"
                  >
                    <h4 id="pending-heading">Pending intentions</h4>
                    @for (entry of pendingEntries(); track entry.id) {
                      <p>
                        {{ entry.operation.type }}
                        <button
                          type="button"
                          [attr.aria-label]="
                            'Confirm pending operation ' +
                            entry.id +
                            ': ' +
                            entry.operation.type
                          "
                          (click)="resolvePending(entry, 'confirm')"
                        >
                          Confirm pending
                        </button>
                        <button
                          type="button"
                          [attr.aria-label]="
                            'Reject pending operation ' +
                            entry.id +
                            ': ' +
                            entry.operation.type
                          "
                          (click)="resolvePending(entry, 'reject')"
                        >
                          Reject pending
                        </button>
                      </p>
                    }
                  </section>
                }
              </section>
            </div>
          </details>
        </section>

        <section
          class="reference-card tool-card tool-card--configuration schema-workspace"
          aria-labelledby="schemas-heading"
        >
          <details class="card-disclosure" open>
            <summary class="collapsible-card-summary">
              <h2 class="eyebrow" id="schemas-heading">Schemas</h2>
            </summary>
            <div class="collapsible-card-content">
              <div class="schema-heading">
                <p>
                  Edit, validate and apply JSON Schema and UI Schema while the
                  form preview remains visible alongside.
                </p>
              </div>
              <div
                #configurationStatus
                class="configuration-status"
                aria-live="polite"
                tabindex="-1"
              >
                <span
                  class="status-badge"
                  [attr.data-status]="draftResult().status"
                >
                  {{ draftStatusLabel() }}
                </span>
                @if (draftModified()) {
                  <span>Modified draft</span>
                } @else {
                  <span>Matches applied configuration</span>
                }
              </div>
              <p class="scope-guidance">
                Cancel restores only the last applied editor text. Restore
                reinstalls the scenario's original configuration and resets the
                form and shell state.
              </p>

              <div class="tab-interface tab-interface--configuration">
                <reference-tabs
                  tabSetId="configuration"
                  label="Schema documents"
                  [tabs]="configurationTabs"
                  [activeId]="configurationTab()"
                  (activeIdChange)="setConfigurationTab($event)"
                />

                @for (epoch of [runtimeEpoch()]; track epoch) {
                  @switch (configurationTab()) {
                    @case ('schema') {
                      <section
                        class="tab-panel"
                        id="configuration-panel-schema"
                        role="tabpanel"
                        aria-labelledby="configuration-tab-schema"
                        tabindex="0"
                      >
                        <h4>JSON Schema draft</h4>
                        <p id="schema-editor-help">
                          Edit JSON, then validate or apply the complete
                          configuration.
                        </p>
                        <reference-json-editor
                          #schemaEditor
                          label="JSON Schema editor"
                          instructionsId="schema-editor-help"
                          [value]="schemaDraft()"
                          (valueChange)="
                            epoch === runtimeEpoch() &&
                              updateSchemaDraft($event)
                          "
                        />
                      </section>
                    }
                    @case ('ui-schema') {
                      <section
                        class="tab-panel"
                        id="configuration-panel-ui-schema"
                        role="tabpanel"
                        aria-labelledby="configuration-tab-ui-schema"
                        tabindex="0"
                      >
                        <h4>UI Schema draft</h4>
                        <p id="ui-schema-editor-help">
                          Presentation metadata is compiled together with the
                          current JSON Schema draft.
                        </p>
                        <reference-json-editor
                          #uiSchemaEditor
                          label="UI Schema editor"
                          instructionsId="ui-schema-editor-help"
                          [value]="uiSchemaDraft()"
                          (valueChange)="
                            epoch === runtimeEpoch() &&
                              updateUiSchemaDraft($event)
                          "
                        />
                      </section>
                    }
                  }
                }
              </div>
              <div class="button-row configuration-actions">
                <button type="button" (click)="validateConfiguration()">
                  Validate
                </button>
                <button
                  type="button"
                  [disabled]="!draftModified()"
                  (click)="applyConfiguration($event.currentTarget)"
                >
                  Apply
                </button>
                <button
                  type="button"
                  [disabled]="!draftModified()"
                  (click)="cancelConfigurationChanges()"
                >
                  Cancel edits
                </button>
                <button
                  type="button"
                  [disabled]="!canRestoreOriginalConfiguration()"
                  (click)="restoreScenarioConfiguration($event.currentTarget)"
                >
                  Restore original
                </button>
              </div>
              @for (request of configurationRequests(); track request.key) {
                <section
                  #transitionPrompt
                  (keydown.escape)="cancelTransition(request)"
                  class="configuration-confirmation"
                  role="alertdialog"
                  aria-labelledby="configuration-confirmation-heading"
                  aria-describedby="configuration-confirmation-description"
                  aria-modal="false"
                  tabindex="-1"
                >
                  <h4 id="configuration-confirmation-heading">
                    Confirm configuration reset
                  </h4>
                  <p id="configuration-confirmation-description">
                    @if (request.kind === 'apply') {
                      Applying this configuration will reset the form value,
                      baseline, operation history and shell controls.
                    } @else {
                      Restoring the original configuration resets the form,
                      local baseline, operation history and both configuration
                      editors.
                    }
                    {{ request.losses }}
                  </p>
                  <div class="button-row">
                    <button type="button" (click)="confirmTransition(request)">
                      Confirm configuration
                    </button>
                    <button type="button" (click)="cancelTransition(request)">
                      Keep current configuration
                    </button>
                  </div>
                </section>
              }

              @if (
                draftResult().syntaxIssues.length > 0 ||
                draftResult().diagnostics.length > 0
              ) {
                <section
                  class="draft-diagnostics"
                  aria-labelledby="draft-diagnostics-heading"
                >
                  <h4 id="draft-diagnostics-heading">
                    Configuration diagnostics
                  </h4>
                  <ol>
                    @for (
                      issue of draftResult().syntaxIssues;
                      track issue.document
                    ) {
                      <li class="diagnostic-row diagnostic-row--error">
                        <span class="diagnostic-severity">Error</span>
                        <code>JSON syntax</code>
                        <span>{{ issue.message }}</span>
                        <button
                          type="button"
                          (click)="focusConfigurationDocument(issue.document)"
                        >
                          Focus
                          {{
                            issue.document === 'schema'
                              ? 'JSON Schema'
                              : 'UI Schema'
                          }}
                          editor
                        </button>
                      </li>
                    }
                    @for (
                      diagnostic of draftResult().diagnostics;
                      track $index
                    ) {
                      <li
                        class="diagnostic-row"
                        [class.diagnostic-row--error]="
                          diagnostic.severity === 'error'
                        "
                        [class.diagnostic-row--warning]="
                          diagnostic.severity === 'warning'
                        "
                      >
                        <span class="diagnostic-severity">
                          {{ diagnostic.severity }}
                        </span>
                        <code>{{ diagnostic.code }}</code>
                        <span>{{ diagnosticMessage(diagnostic) }}</span>
                        @if (diagnostic.documentPath; as path) {
                          <span>Document path {{ formatPath(path) }}</span>
                        }
                        @if (diagnostic.dataPath; as path) {
                          <span>Data path {{ formatPath(path) }}</span>
                        }
                        @if (diagnostic.source !== 'runtime') {
                          <button
                            type="button"
                            (click)="
                              focusConfigurationDocument(diagnostic.source)
                            "
                          >
                            Focus {{ diagnostic.source }} editor
                          </button>
                        }
                      </li>
                    }
                  </ol>
                </section>
              }
            </div>
          </details>
        </section>
      </div>

      <section
        class="reference-card tool-card tool-card--evidence"
        aria-labelledby="observable-evidence-heading"
      >
        <details class="card-disclosure" open>
          <summary class="collapsible-card-summary">
            <h2 class="eyebrow" id="observable-evidence-heading">
              Observable evidence
            </h2>
          </summary>
          <div class="collapsible-card-content">
            <div class="tab-interface tab-interface--evidence">
              <reference-tabs
                tabSetId="evidence"
                label="Evidence views"
                [tabs]="evidenceTabs"
                [activeId]="evidenceTab()"
                (activeIdChange)="setEvidenceTab($event)"
              />

              @switch (evidenceTab()) {
                @case ('state') {
                  <section
                    class="tab-panel"
                    id="evidence-panel-state"
                    role="tabpanel"
                    aria-labelledby="evidence-tab-state"
                    tabindex="0"
                  >
                    <reference-inspector-panel
                      label="Value"
                      testId="inspector-value"
                      [expanded]="true"
                      [value]="value()"
                    />
                    <reference-inspector-panel
                      label="Baseline value"
                      testId="inspector-baseline"
                      [value]="baselineValue()"
                    />
                    <reference-inspector-panel
                      label="Editing state"
                      testId="inspector-editing"
                      [value]="editingState()"
                    />
                  </section>
                }
                @case ('definition') {
                  <section
                    class="tab-panel"
                    id="evidence-panel-definition"
                    role="tabpanel"
                    aria-labelledby="evidence-tab-definition"
                    tabindex="0"
                  >
                    <reference-inspector-panel
                      label="Normalized definition"
                      testId="inspector-definition"
                      [value]="definition()"
                    />
                  </section>
                }
                @case ('runtime') {
                  <section
                    class="tab-panel"
                    id="evidence-panel-runtime"
                    role="tabpanel"
                    aria-labelledby="evidence-tab-runtime"
                    tabindex="0"
                  >
                    <reference-inspector-panel
                      label="Runtime snapshot"
                      testId="inspector-snapshot"
                      [value]="runtimeSnapshot()"
                    />
                    <reference-inspector-panel
                      label="Operation history"
                      testId="inspector-history"
                      [value]="history()"
                    />
                  </section>
                }
                @case ('diagnostics') {
                  <section
                    class="tab-panel diagnostics-panel"
                    id="evidence-panel-diagnostics"
                    role="tabpanel"
                    aria-labelledby="evidence-tab-diagnostics"
                    tabindex="0"
                  >
                    <reference-inspector-panel
                      label="Compiler diagnostics"
                      testId="inspector-compiler-diagnostics"
                      [value]="compilerDiagnostics()"
                    />
                    <reference-inspector-panel
                      label="Runtime diagnostics"
                      testId="inspector-runtime-diagnostics"
                      [value]="runtimeDiagnostics()"
                    />
                    <reference-inspector-panel
                      label="JSON Schema validation issues"
                      testId="inspector-issues"
                      [value]="validationIssues()"
                    />
                    @if (activeConfigurationDiffersFromOriginal()) {
                      <p class="validation-caveat" role="note">
                        The active configuration differs from the scenario
                        original. These issues come from the active Draft
                        2020-12 schema through the reusable synchronous Ajv
                        integration.
                      </p>
                    }
                  </section>
                }
              }
            </div>
          </div>
        </details>
      </section>

      <section
        class="reference-card tool-card tool-card--integration"
        aria-labelledby="integration-heading"
        data-testid="integration-panel"
      >
        <details class="card-disclosure" open>
          <summary class="collapsible-card-summary">
            <h2 class="eyebrow" id="integration-heading">Integration</h2>
          </summary>
          <div class="collapsible-card-content integration-panel">
            <h4 id="snippets-heading">Build-checked integration excerpts</h4>
            <p>
              These excerpts are generated from marked regions in the compiled
              reference-form source. Read them in order to follow the controlled
              integration from application-owned state, through operation
              decisions, to the Angular template boundary.
            </p>
            <ol class="integration-flow" aria-label="Angular integration flow">
              <li>
                <strong>Own state:</strong> keep value and baseline in the
                application.
              </li>
              <li>
                <strong>Decide operations:</strong> confirm, reject or defer
                every request.
              </li>
              <li>
                <strong>Bind the form:</strong> pass configuration in and
                receive events out.
              </li>
            </ol>
            <reference-tabs
              tabSetId="integration"
              label="Integration examples"
              [tabs]="integrationTabs"
              [activeId]="integrationTab()"
              (activeIdChange)="setIntegrationTab($event)"
            />
            @defer {
              @for (snippet of snippets; track snippet.id) {
                <article
                  class="integration-snippet"
                  [id]="'integration-panel-' + snippet.id"
                  role="tabpanel"
                  [attr.aria-labelledby]="'integration-tab-' + snippet.id"
                  [hidden]="snippet.id !== integrationTab()"
                  [attr.data-testid]="'snippet-' + snippet.id"
                  tabindex="0"
                >
                  <h5>{{ snippet.label }}</h5>
                  <dl class="snippet-explanation">
                    <dt>What it demonstrates</dt>
                    <dd>{{ snippet.purpose }}</dd>
                    <dt>Application responsibility</dt>
                    <dd>{{ snippet.responsibility }}</dd>
                  </dl>
                  <reference-code-example
                    [label]="snippet.label"
                    [language]="snippet.language"
                    [source]="snippet.source"
                  />
                </article>
              }
            } @placeholder {
              <p>Loading highlighted integration excerpts…</p>
            }
          </div>
        </details>
      </section>
    </section>
  `,
})
export class ReferenceFormComponent {
  readonly fixedValueControls = fixedValueControlStates;
  private readonly injector = inject(Injector);
  private readonly validator = inject(REFERENCE_SCHEMA_VALIDATOR);
  readonly scenarios = referenceScenarios;
  readonly snippets = snippetEntries;
  readonly configurationTabs = configurationTabs;
  readonly evidenceTabs = evidenceTabs;
  readonly integrationTabs = integrationTabs;
  // reference-snippet:start application-signals
  private readonly selectionState = signal<ScenarioSelection>(
    Object.freeze({
      scenario: initialScenario,
      compilation: initialCompilation,
    }),
  );
  private readonly valueState = signal<Readonly<object>>(
    initialScenario.initialState.value,
  );
  private readonly baselineValueState = signal<Readonly<object>>(
    initialScenario.initialState.baselineValue,
  );
  private readonly localeState = signal(initialScenario.initialState.locale);
  private readonly visibilityState = signal<ValidationVisibility>(
    initialScenario.initialState.validationVisibility,
  );
  private readonly decisionModeState = signal<OperationDecisionMode>('confirm');
  private readonly historyState = signal<readonly OperationHistoryEntry[]>(
    Object.freeze([]),
  );
  private readonly runtimeDiagnosticsState = signal<readonly Diagnostic[]>(
    Object.freeze([]),
  );
  private readonly serviceRequestEvidenceState = signal<
    readonly AngularServiceRequestEvidence[]
  >(Object.freeze([]));
  private readonly asyncValidatorState = signal<
    AngularReferenceAsyncValidator | undefined
  >(undefined);
  private readonly scopeCandidateState = signal<
    ScopeCandidateState | undefined
  >(undefined);
  private readonly defaultCandidateState = signal<
    DefaultCandidateState | undefined
  >(undefined);
  readonly closed = signal(false);
  // reference-snippet:end application-signals
  private readonly formState = signal<SchemaFormDirective<object> | undefined>(
    undefined,
  );
  private readonly collectionDraftIdState = signal('new-member');
  private readonly collectionDraftNameState = signal('New member');
  private nextSectionId = 1;
  private nextFieldId = 1;
  private readonly activeConfigurationState = signal<AppliedConfiguration>(
    initialActiveConfiguration,
  );
  private readonly originalConfigurationState =
    signal<AppliedConfiguration>(initialConfiguration);
  private readonly schemaDraftState = signal(
    initialActiveConfiguration.schemaText,
  );
  private readonly uiSchemaDraftState = signal(
    initialActiveConfiguration.uiSchemaText,
  );
  private readonly draftResultState =
    signal<ConfigurationDraftResult>(emptyDraftResult());
  private readonly runtimeEpochState = signal(0);
  // Reset invalidates earlier outputs without remounting tabs or accordions.
  protected readonly editGeneration = signal(0);
  private readonly configurationTabState = signal<ConfigurationTabId>('schema');
  private readonly evidenceTabState = signal<EvidenceTabId>('state');
  private readonly integrationTabState = signal<IntegrationTabId>(
    'application-signals',
  );
  private nextHistoryId = 1;

  readonly selectedScenario = computed(() => this.selectionState().scenario);
  readonly compilation = computed(() => this.selectionState().compilation);
  readonly compilerDiagnostics = computed(() => this.compilation().diagnostics);
  readonly definition = computed(() => {
    const compilation = this.compilation();
    return compilation.success ? compilation.definition : undefined;
  });
  readonly value = this.valueState.asReadonly();
  readonly baselineValue = this.baselineValueState.asReadonly();
  readonly locale = this.localeState.asReadonly();
  readonly validationVisibility = this.visibilityState.asReadonly();
  readonly decisionMode = this.decisionModeState.asReadonly();
  readonly history = this.historyState.asReadonly();
  readonly runtimeDiagnostics = this.runtimeDiagnosticsState.asReadonly();
  readonly serviceRequestEvidence =
    this.serviceRequestEvidenceState.asReadonly();
  readonly scopeCandidate = this.scopeCandidateState.asReadonly();
  readonly defaultCandidate = this.defaultCandidateState.asReadonly();
  readonly collectionDraftId = this.collectionDraftIdState.asReadonly();
  readonly collectionDraftName = this.collectionDraftNameState.asReadonly();
  readonly activeCompileInput = computed(
    () => this.activeConfigurationState().input,
  );
  readonly schemaDraft = this.schemaDraftState.asReadonly();
  readonly uiSchemaDraft = this.uiSchemaDraftState.asReadonly();
  readonly draftResult = this.draftResultState.asReadonly();
  readonly runtimeEpoch = this.runtimeEpochState.asReadonly();
  readonly configurationTab = this.configurationTabState.asReadonly();
  readonly evidenceTab = this.evidenceTabState.asReadonly();
  readonly integrationTab = this.integrationTabState.asReadonly();
  readonly draftModified = computed(() => {
    const active = this.activeConfigurationState();
    return (
      this.schemaDraft() !== active.schemaText ||
      this.uiSchemaDraft() !== active.uiSchemaText
    );
  });
  readonly activeConfigurationDiffersFromOriginal = computed(() => {
    const original = this.originalConfigurationState();
    const active = this.activeConfigurationState();
    return (
      active.schemaText !== original.schemaText ||
      active.uiSchemaText !== original.uiSchemaText
    );
  });
  readonly canRestoreOriginalConfiguration = computed(() => {
    const original = this.originalConfigurationState();
    const active = this.activeConfigurationState();
    return (
      active.schemaText !== original.schemaText ||
      active.uiSchemaText !== original.uiSchemaText ||
      this.schemaDraft() !== original.schemaText ||
      this.uiSchemaDraft() !== original.uiSchemaText
    );
  });
  readonly draftStatusLabel = computed(() => {
    switch (this.draftResult().status) {
      case 'unvalidated':
        return 'Not validated';
      case 'invalid-json':
        return 'Invalid JSON';
      case 'compile-failed':
        return 'Compilation failed';
      case 'valid':
        return 'Valid';
    }
  });
  readonly teamMembers = computed(() => readTeamMembers(this.value()));
  readonly identifiedSections = computed(() =>
    readIdentifiedSections(this.value()),
  );
  readonly pendingEntries = computed(() =>
    Object.freeze(this.history().filter(({ status }) => status === 'pending')),
  );
  readonly dirty = computed(() =>
    this.documentsDiffer(this.baselineValue(), this.value()),
  );

  private documentsDiffer(
    baselineValue: Readonly<object>,
    value: Readonly<object>,
  ): boolean {
    if (value === baselineValue) return false;
    const definition = this.definition();
    if (!definition) return true;
    const report = getFormChanges({ definition, value, baselineValue });
    return !report.complete || report.hasChanges;
  }
  readonly validationIssues = computed(
    () =>
      this.validator.validate(this.activeCompileInput().schema, this.value())
        .issues,
  );
  readonly formConfig = computed<
    AngularControlledFormConfig<object> | undefined
  >(() => {
    const selection = this.selectionState();
    if (!selection.compilation.success) return undefined;
    const asyncValidator = this.asyncValidatorState()?.validator;
    const root = selection.compilation.definition.presentation[0];
    return Object.freeze({
      formId: `reference-${selection.scenario.id}`,
      definition: selection.compilation.definition,
      schema: this.activeCompileInput().schema,
      value: this.value(),
      baselineValue: this.baselineValue(),
      locale: this.locale(),
      validator: this.validator,
      ...(asyncValidator === undefined ? {} : { asyncValidator }),
      ...(root?.kind === 'wizard'
        ? { wizardState: { selectedStepId: root.steps[0]?.id ?? '' } }
        : {}),
      validationVisibility: this.validationVisibility(),
    });
  });
  readonly formMounts = computed(() => {
    const config = this.formConfig();
    if (config === undefined || this.closed()) return Object.freeze([]);
    return Object.freeze([
      Object.freeze({
        epoch: this.runtimeEpoch(),
        generation: this.editGeneration(),
        config,
      }),
    ]);
  });
  readonly runtimeSnapshot = computed(() => this.formDirective?.snapshot());
  readonly asyncValidationStatus = computed(() => {
    const state = this.runtimeSnapshot()?.asyncValidation;
    if (state === undefined)
      return 'Asynchronous validation is not configured.';
    if (state.status === 'blocked') return 'Blocked by synchronous validation.';
    if (state.status === 'pending')
      return `Generation ${state.generation} pending.`;
    if (state.status === 'failed') {
      return `Generation ${state.generation} failed: ${state.reason}.`;
    }
    return `Generation ${state.generation} settled ${state.valid ? 'valid' : 'invalid'}.`;
  });
  readonly hasPendingServiceRequest = computed(() =>
    this.serviceRequestEvidence().some(({ status }) => status === 'pending'),
  );
  readonly scopeCandidateStatus = computed(() => {
    const candidate = this.scopeCandidate();
    if (candidate === undefined) return 'No baseline candidate prepared.';
    if (candidate.status === 'unconfirmable') {
      return `${candidate.label}: unconfirmable; baseline and dirty state are unchanged.`;
    }
    if (candidate.status === 'accepted') {
      return `${candidate.label}: baseline updated; form Value intentionally stayed unchanged and unrelated edits remain dirty.`;
    }
    return `${candidate.label}: candidate prepared; baseline and dirty state are unchanged until acceptance.`;
  });
  readonly defaultCandidateStatus = computed(() => {
    const candidate = this.defaultCandidate();
    if (candidate === undefined) return 'No schema-default candidate derived.';
    if (candidate.status === 'available') {
      return 'Candidate derived; controlled value and operation history are unchanged.';
    }
    if (candidate.status === 'accepted') {
      return 'Candidate explicitly accepted as the application-owned value.';
    }
    if (candidate.status === 'cancelled') {
      return 'Candidate cancelled; controlled value remains unchanged.';
    }
    if (candidate.status === 'no-effect') {
      return 'Derivation has no effect because every supported default path is present.';
    }
    return 'Candidate derivation failed; controlled value remains unchanged.';
  });

  @ViewChild(SchemaFormDirective)
  private get formDirective(): SchemaFormDirective<object> | undefined {
    return this.formState();
  }

  private set formDirective(value: SchemaFormDirective<object> | undefined) {
    this.formState.set(value);
  }

  @ViewChild('schemaEditor')
  private schemaEditor?: ReferenceJsonEditorComponent;

  @ViewChild('uiSchemaEditor')
  private uiSchemaEditor?: ReferenceJsonEditorComponent;

  @ViewChild('preview')
  private preview?: ElementRef<HTMLElement>;

  @ViewChild('navigationConfirm')
  private navigationConfirm?: ElementRef<HTMLButtonElement>;

  @ViewChild('transitionPrompt')
  private transitionPrompt?: ElementRef<HTMLElement>;

  @ViewChild('configurationStatus')
  private configurationStatus?: ElementRef<HTMLElement>;

  selectScenario(id: string, trigger?: HTMLSelectElement): void {
    const target = this.scenarios.find((scenario) => scenario.id === id);
    this.dismissTransition();
    if (!target || target === this.selectedScenario()) return;
    if (this.requestTransition({ kind: 'switch', target }, trigger)) return;
    this.loadScenario(target);
  }

  loadScenario(scenario: ReferenceScenario): void {
    if (this.formDirective?.unresolvedRefusals().length) return;
    this.installAsyncValidator(scenario.serviceValidation);
    const original = prepareConfiguration(scenario.compileInput);
    const configuration = prepareConfiguration(original.input);
    const compilation = compileFormDefinition(configuration.input);
    this.selectionState.set(Object.freeze({ scenario, compilation }));
    this.originalConfigurationState.set(original);
    this.activeConfigurationState.set(configuration);
    this.schemaDraftState.set(configuration.schemaText);
    this.uiSchemaDraftState.set(configuration.uiSchemaText);
    this.draftResultState.set(emptyDraftResult());
    this.dismissTransition();
    this.remountPreview();
    this.resetApplicationState(scenario);
  }

  resetScenario(): void {
    const navigation = this.pendingNavigation();
    if (navigation)
      this.formDirective?.rejectWizardIntention(navigation.requestId);
    this.formDirective?.discardPendingInput();
    this.installAsyncValidator(this.selectedScenario().serviceValidation);
    this.resetApplicationState(this.selectedScenario());
  }

  rebuildIdentifiedEditor(): void {
    this.editGeneration.update((generation) => generation + 1);
    this.remountPreview();
  }

  prepareScopeCandidate(target: ReferenceScopeConfirmationTarget): void {
    const definition = this.definition();
    if (definition === undefined) return;
    const result = commitScopeToBaseline(
      definition,
      this.baselineValue(),
      this.value(),
      target.scope,
    );
    this.scopeCandidateState.set(
      result.success
        ? Object.freeze({
            status: 'available',
            targetId: target.id,
            label: target.label,
            value: result.value,
            changed: result.changed,
            diagnostics: result.diagnostics,
          })
        : Object.freeze({
            status: 'unconfirmable',
            targetId: target.id,
            label: target.label,
            diagnostics: result.diagnostics,
          }),
    );
  }

  acceptScopeCandidate(): void {
    if (this.closed() || this.pendingNavigation()) return;
    const candidate = this.scopeCandidate();
    if (candidate?.status !== 'available') return;
    this.baselineValueState.set(candidate.value);
    this.scopeCandidateState.set(
      Object.freeze({
        status: 'accepted',
        targetId: candidate.targetId,
        label: candidate.label,
        value: candidate.value,
        changed: candidate.changed,
        diagnostics: candidate.diagnostics,
      }),
    );
  }

  deriveDefaultCandidate(): void {
    const result = deriveSchemaDefaultCandidate(
      this.activeCompileInput().schema,
      this.value(),
    );
    this.defaultCandidateState.set(
      result.success
        ? result.changed
          ? Object.freeze({
              status: 'available',
              value: result.value,
              diagnostics: result.diagnostics,
            })
          : Object.freeze({
              status: 'no-effect',
              diagnostics: result.diagnostics,
            })
        : Object.freeze({
            status: 'failed',
            diagnostics: result.diagnostics,
          }),
    );
  }

  cancelDefaultCandidate(): void {
    const candidate = this.defaultCandidate();
    if (candidate?.status !== 'available') return;
    this.defaultCandidateState.set(
      Object.freeze({
        status: 'cancelled',
        diagnostics: candidate.diagnostics,
      }),
    );
  }

  acceptDefaultCandidate(): void {
    if (this.closed()) return;
    const candidate = this.defaultCandidate();
    if (candidate?.status !== 'available') return;
    this.valueState.set(candidate.value);
    this.defaultCandidateState.set(
      Object.freeze({
        status: 'accepted',
        diagnostics: candidate.diagnostics,
      }),
    );
  }

  replaceValue(value: Readonly<object>): void {
    if (this.closed()) return;
    this.valueState.set(value);
  }

  setLocale(locale: string): void {
    this.localeState.set(locale);
  }

  setValidationVisibility(visibility: ValidationVisibility): void {
    this.visibilityState.set(visibility);
  }

  setDecisionMode(mode: OperationDecisionMode): void {
    this.decisionModeState.set(mode);
  }

  resolveServiceValidation(valid: boolean): void {
    this.asyncValidatorState()?.resolveCurrent(valid);
  }

  resolveServiceRequest(
    request: AngularServiceRequestEvidence,
    valid: boolean,
  ): boolean {
    return this.asyncValidatorState()?.resolveRequest(request, valid) ?? false;
  }

  rejectServiceValidation(): void {
    this.asyncValidatorState()?.rejectCurrent();
  }

  throwOnNextValidation(): void {
    this.asyncValidatorState()?.throwOnNextRequest();
  }

  retryAsyncValidation(): RuntimeActionResult | undefined {
    return this.formDirective?.retryAsyncValidation();
  }

  setConfigurationTab(id: string): void {
    if (isConfigurationTabId(id)) this.configurationTabState.set(id);
  }

  setEvidenceTab(id: string): void {
    if (isEvidenceTabId(id)) this.evidenceTabState.set(id);
  }

  setIntegrationTab(id: string): void {
    if (isIntegrationTabId(id)) this.integrationTabState.set(id);
  }

  updateSchemaDraft(value: string): void {
    this.schemaDraftState.set(value);
    this.invalidateDraftResult();
  }

  updateUiSchemaDraft(value: string): void {
    this.uiSchemaDraftState.set(value);
    this.invalidateDraftResult();
  }

  private evaluateConfiguration(): DraftEvaluation {
    const evaluation = evaluateDraft(
      this.schemaDraft(),
      this.uiSchemaDraft(),
      this.activeCompileInput(),
    );
    this.draftResultState.set(evaluation.result);
    return evaluation;
  }

  validateConfiguration(): boolean {
    return this.evaluateConfiguration().success;
  }

  applyConfiguration(trigger?: EventTarget | null): boolean {
    this.dismissTransition();
    const evaluation = this.evaluateConfiguration();
    if (!evaluation.success) return false;
    if (this.requestTransition({ kind: 'apply' }, trigger)) return false;
    this.installConfiguration(evaluation.configuration, evaluation.compilation);
    return true;
  }

  cancelConfigurationChanges(): void {
    const active = this.activeConfigurationState();
    this.schemaDraftState.set(active.schemaText);
    this.uiSchemaDraftState.set(active.uiSchemaText);
    this.draftResultState.set(emptyDraftResult());
    this.dismissTransition();
  }

  restoreScenarioConfiguration(trigger?: EventTarget | null): void {
    if (!this.canRestoreOriginalConfiguration()) return;
    this.requestTransition({ kind: 'restore' }, trigger);
  }

  confirmTransition(request: Transition): boolean {
    if (request !== this.pendingTransition()) return false;
    this.dismissTransition();
    if (this.formDirective?.unresolvedRefusals().length) return false;
    if (request.kind === 'switch') {
      this.loadScenario(request.target);
      this.returnTransitionFocus(request);
      return true;
    }
    if (request.kind === 'apply') {
      const evaluation = this.evaluateConfiguration();
      if (!evaluation.success) return false;
      this.installConfiguration(
        evaluation.configuration,
        evaluation.compilation,
      );
      return true;
    }

    const original = this.originalConfigurationState();
    const restored = prepareConfiguration(original.input);
    const compilation = compileFormDefinition(restored.input);
    if (!compilation.success) {
      this.draftResultState.set(
        Object.freeze({
          status: 'compile-failed',
          syntaxIssues: Object.freeze([]),
          diagnostics: compilation.diagnostics,
        }),
      );
      return false;
    }
    this.installConfiguration(restored, compilation);
    return true;
  }

  cancelTransition(request: Transition): void {
    if (request !== this.pendingTransition()) return;
    this.dismissTransition();
    this.returnTransitionFocus(request);
  }

  protected focusConfigurationDocument(document: 'schema' | 'ui-schema'): void {
    this.configurationTabState.set(document);
    afterNextRender(
      () => {
        if (document === 'schema') this.schemaEditor?.focus();
        else this.uiSchemaEditor?.focus();
      },
      { injector: this.injector },
    );
  }

  protected diagnosticMessage(diagnostic: Diagnostic): string {
    return diagnostic.fallbackMessage ?? 'No fallback message provided.';
  }

  protected formatPath(path: readonly (string | number)[]): string {
    return JSON.stringify(path);
  }

  // reference-snippet:start operation-decisions
  handleOperation(
    operation: FormOperation,
    editor?: SchemaFormDirective<object>,
    generation = this.editGeneration(),
  ): void {
    if (this.closed() || generation !== this.editGeneration()) {
      editor?.rejectOperation(operation, { nativeText: true });
      return;
    }
    const mode = this.decisionMode();
    if (mode === 'pending') {
      this.appendHistory(operation, 'pending', []);
      return;
    }
    if (mode === 'reject') {
      this.appendHistory(operation, 'rejected', []);
      editor?.rejectOperation(operation, { nativeText: true });
      return;
    }
    if (editor) {
      const result = editor.applyOperation(operation, this.valueState);
      this.appendHistory(
        operation,
        result.success ? 'applied' : 'failed',
        result.diagnostics,
      );
      return;
    }
    const definition = this.definition();
    if (!definition) return;
    const applied = applyFormOperation(definition, this.value(), operation);
    if (applied.success) this.valueState.set(applied.value);
    this.appendHistory(
      operation,
      applied.success ? 'applied' : 'failed',
      applied.diagnostics,
    );
  }

  readonly pendingNavigation = computed(
    () => this.runtimeSnapshot()?.wizard?.pendingIntention,
  );
  readonly navigationRequests = computed(() => {
    const current = this.pendingNavigation();
    return current ? [current] : [];
  });
  readonly pendingDecisionCount = computed(
    () => this.pendingEntries().length + this.navigationRequests().length,
  );

  protected readonly navigationLabel = computed(() => {
    const request = this.pendingNavigation();
    const root = this.definition()?.presentation[0];
    if (!request || root?.kind !== 'wizard') return '';
    const locale = this.locale();
    const labels = root.steps.map((step) => wizardText(step.label, locale));
    const label = (id: string) => {
      const index = root.steps.findIndex((step) => step.id === id);
      const text = labels[index] ?? id;
      return labels.indexOf(text) === labels.lastIndexOf(text)
        ? text
        : text + ' (' + (index + 1) + ')';
    };
    return (
      label(request.fromStepId) +
      (locale === 'es' ? ' a ' : ' to ') +
      label(request.toStepId)
    );
  });

  handleWizardIntention(
    intention: WizardIntention,
    editor: SchemaFormDirective<object>,
    generation: number,
  ): void {
    if (intention.kind === 'complete') return;
    if (
      this.closed() ||
      generation !== this.editGeneration() ||
      editor !== this.formDirective
    ) {
      // Reset can reuse this runtime before Angular refreshes the old view.
      if (editor.snapshot()?.wizard?.pendingIntention === intention)
        editor.rejectWizardIntention(intention.requestId);
      return;
    }
    const mode = this.decisionMode();
    if (mode !== 'pending') {
      this.resolveNavigation(intention, mode);
      return;
    }
    const preview = this.preview?.nativeElement;
    const trigger = preview?.ownerDocument.activeElement;
    if (
      trigger?.matches('.schema-wizard-controls button') &&
      preview?.contains(trigger)
    ) {
      afterNextRender(
        () => {
          if (
            this.pendingNavigation() === intention &&
            !this.pendingTransition()
          )
            this.focusAfterDecision(
              trigger,
              this.navigationConfirm?.nativeElement,
            );
        },
        { injector: this.injector },
      );
    }
  }

  resolveNavigation(
    request: Navigation,
    decision: 'confirm' | 'reject',
    trigger?: EventTarget | null,
  ): boolean {
    const editor = this.formDirective;
    // IDs restart on remount. A decision belongs to one live request only.
    if (!editor || this.closed() || request !== this.pendingNavigation())
      return false;
    if (decision === 'confirm') {
      // A new document invalidates Next when the binding catches up.
      if (request.kind === 'next' && editor.snapshot()?.value !== this.value())
        return false;
      return editor.confirmWizardSelection({
        requestId: request.requestId,
        selectedStepId: request.toStepId,
      }).success;
    }
    const result = editor.rejectWizardIntention(request.requestId);
    if (result.success && trigger instanceof HTMLElement) {
      const generation = this.editGeneration();
      afterNextRender(
        () => {
          if (
            generation !== this.editGeneration() ||
            editor !== this.formDirective ||
            this.pendingNavigation() ||
            this.pendingTransition() ||
            this.runtimeSnapshot()?.wizard?.selectedStepId !==
              request.fromStepId
          )
            return;
          this.focusAfterDecision(
            trigger,
            this.preview?.nativeElement.querySelector<HTMLElement>(
              '.schema-wizard-step:not([hidden]) h3',
            ),
          );
        },
        { injector: this.injector },
      );
    }
    return result.success;
  }

  private focusAfterDecision(
    trigger: Element,
    target?: HTMLElement | null,
  ): void {
    const doc = trigger.ownerDocument;
    if (doc.activeElement === trigger || doc.activeElement === doc.body)
      target?.focus();
  }

  resolvePending(
    entry: OperationHistoryEntry,
    decision: 'confirm' | 'reject',
  ): void {
    // IDs restart on reset. Only the original live entry can settle.
    if (!this.pendingEntries().includes(entry)) return;
    if (decision === 'reject') {
      // A late veto may synchronously dispatch the next edit.
      this.replaceHistory(entry.id, 'rejected', []);
      this.formDirective?.rejectPendingOperation(entry.operation);
      return;
    }
    const definition = this.definition();
    if (definition === undefined) return;
    const applied = applyFormOperation(
      definition,
      this.value(),
      entry.operation,
    );
    if (applied.success) this.valueState.set(applied.value);
    this.replaceHistory(
      entry.id,
      applied.success ? 'applied' : 'failed',
      applied.diagnostics,
    );
    if (!applied.success)
      this.formDirective?.rejectPendingOperation(entry.operation);
  }

  readonly pendingPaths = computed(
    () => this.formDirective?.pendingEdits() ?? [],
  );
  readonly inputErrors = computed(
    () => this.formDirective?.parseErrors() ?? [],
  );
  readonly saveBlocker = computed(() => {
    if (this.closed()) return 'Editor closed.';
    const snapshot = this.runtimeSnapshot();
    if (!snapshot || !this.formConfig()) return 'Editor unavailable.';
    if (this.inputErrors().length)
      return 'Correct the input errors before saving.';
    const refused = this.formDirective?.unresolvedRefusals();
    if (refused?.length)
      return (
        'Edit refused in ' +
        refused.map((path) => path.join('.')).join(', ') +
        '. Correct the value or leave the field to restore the accepted value.'
      );
    if (this.pendingNavigation())
      return 'Resolve pending navigation before saving.';
    if (this.pendingEntries().length || this.formDirective?.hasPendingInput())
      return 'Resolve pending edits before saving.';
    if (
      snapshot.value !== this.value() ||
      this.formDirective?.schemaForm() !== this.formConfig()
    )
      return 'Updating the editor.';
    if (snapshot.asyncValidation?.status === 'pending')
      return 'Waiting for validation.';
    if (snapshot.asyncValidation?.status === 'failed')
      return 'Retry validation before saving.';
    if (!snapshot.valid) return 'Resolve validation issues before saving.';
    return null;
  });
  readonly canSave = computed(() => this.saveBlocker() === null);
  readonly canClose = computed(() => this.canSave() && !this.dirty());
  readonly readiness = computed(
    () =>
      this.saveBlocker() ??
      (this.dirty() ? 'Commit baseline before closing.' : 'Ready to close.'),
  );

  commitBaseline(): void {
    if (this.canSave()) this.baselineValueState.set(this.value());
  }

  closeEditor(): void {
    if (this.canClose()) this.closed.set(true);
  }

  reopenEditor(): void {
    this.closed.set(false);
  }
  // reference-snippet:end operation-decisions

  readonly editingState = computed(() => ({
    pendingDecisions: this.pendingEntries().map((entry) => entry.id),
    pendingNavigation: this.pendingNavigation(),
    pendingEdits: this.pendingPaths(),
    parseErrors: this.inputErrors(),
    canSave: this.canSave(),
    canClose: this.canClose(),
    status: this.readiness(),
  }));

  insertTeamMember(): void {
    const id = this.collectionDraftId().trim();
    const name = this.collectionDraftName().trim();
    if (id.length === 0 || name.length === 0) return;
    this.formDirective?.requestInsertItem(
      ['team'],
      id,
      { id, name, role: 'Member' },
      { kind: 'end' },
    );
  }

  insertExampleSection(): void {
    const existing = new Set(
      this.identifiedSections().map((section) => section.id),
    );
    let id: string;
    do {
      id = `section-${this.nextSectionId++}`;
    } while (existing.has(id));
    this.formDirective?.requestInsertItem(
      ['sections'],
      id,
      { id, name: `Section ${id.slice('section-'.length)}`, fields: [] },
      { kind: 'end' },
    );
  }

  insertExampleField(parentItemId: string): void {
    const sections = this.identifiedSections();
    if (!sections.some((section) => section.id === parentItemId)) return;
    const existing = new Set(sections.flatMap((section) => section.fieldIds));
    let id: string;
    do {
      id = `field-${this.nextFieldId++}`;
    } while (existing.has(id));
    this.formDirective?.requestInsertChildItem(
      {
        kind: 'child-collection',
        parentCollectionPath: ['sections'],
        parentItemId,
        relativePath: ['fields'],
      },
      id,
      { id, label: `Field ${id.slice('field-'.length)}`, help: '' },
      { kind: 'end' },
    );
  }

  moveFirstTeamMemberLater(): void {
    const [first, second] = this.teamMembers();
    if (first === undefined || second === undefined) return;
    this.formDirective?.requestMoveItem(
      { collectionPath: ['team'], itemId: first.id },
      { kind: 'after', itemId: second.id },
    );
  }

  removeLastTeamMember(): void {
    const last = this.teamMembers().at(-1);
    if (last === undefined) return;
    this.formDirective?.requestRemoveItem({
      collectionPath: ['team'],
      itemId: last.id,
    });
  }

  recordRuntimeDiagnostics(
    diagnostics: readonly Diagnostic[],
    generation: number,
  ): void {
    if (this.closed() || generation !== this.editGeneration()) return;
    this.runtimeDiagnosticsState.set(Object.freeze([...diagnostics]));
  }

  protected selectFromEvent(event: Event): void {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement)) return;
    const destination = target.value;
    // The browser has changed the select, but the owner has not switched yet.
    target.value = this.selectedScenario().id;
    this.selectScenario(destination, target);
  }

  protected updateCollectionDraftId(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.collectionDraftIdState.set(target.value);
    }
  }

  protected updateCollectionDraftName(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.collectionDraftNameState.set(target.value);
    }
  }

  private appendHistory(
    operation: FormOperation,
    status: OperationHistoryStatus,
    diagnostics: readonly Diagnostic[],
  ): void {
    const entry = Object.freeze({
      id: this.nextHistoryId,
      operation,
      status,
      diagnostics: Object.freeze([...diagnostics]),
    });
    this.nextHistoryId += 1;
    this.historyState.update((history) => Object.freeze([...history, entry]));
  }

  private replaceHistory(
    id: number,
    status: OperationHistoryStatus,
    diagnostics: readonly Diagnostic[],
  ): void {
    this.historyState.update((history) =>
      Object.freeze(
        history.map((entry) =>
          entry.id === id
            ? Object.freeze({
                ...entry,
                status,
                diagnostics: Object.freeze([...diagnostics]),
              })
            : entry,
        ),
      ),
    );
  }

  private clearOperationState(): void {
    this.historyState.set(Object.freeze([]));
    this.runtimeDiagnosticsState.set(Object.freeze([]));
    this.nextHistoryId = 1;
  }

  private invalidateDraftResult(): void {
    this.draftResultState.set(emptyDraftResult());
    this.dismissTransition();
  }

  // Tie each decision to its source. Raw input can change without an operation,
  // so the preview's input event dismisses the prompt as well.
  private readonly transitionState = linkedSignal<Transition | undefined>(
    () => {
      this.editGeneration();
      this.pendingNavigation();
      this.history();
      this.value();
      this.baselineValue();
      this.collectionDraftId();
      this.collectionDraftName();
      this.closed();
      return undefined;
    },
  );
  readonly pendingTransition = this.transitionState.asReadonly();
  readonly scenarioRequests = computed(() => {
    const request = this.pendingTransition();
    return request?.kind === 'switch' ? [request] : [];
  });
  readonly configurationRequests = computed(() => {
    const request = this.pendingTransition();
    return request && request.kind !== 'switch' ? [request] : [];
  });

  protected dismissTransition(): void {
    this.transitionState.set(undefined);
  }

  private readonly formLosses = computed(() => {
    const losses: string[] = [];
    const initial = this.selectedScenario().initialState;
    if (this.documentsDiffer(initial.value, this.value()))
      losses.push('form changes');
    if (this.documentsDiffer(initial.baselineValue, this.baselineValue()))
      losses.push('saved baseline changes');
    if (this.inputErrors().length)
      losses.push(
        'unparsed input in ' +
          this.inputErrors()
            .map((error) => error.path.join('.'))
            .join(', '),
      );
    if (this.pendingPaths().length)
      losses.push(
        'numeric edits awaiting confirmation in ' +
          this.pendingPaths()
            .map((path) => path.join('.'))
            .join(', '),
      );
    else if (this.formDirective?.hasPendingInput())
      losses.push('input awaiting delivery');
    if (this.pendingEntries().length)
      losses.push('pending operation decisions');
    if (this.pendingNavigation()) losses.push('pending wizard navigation');
    if (
      this.collectionDraftId() !== 'new-member' ||
      this.collectionDraftName() !== 'New member'
    )
      losses.push('new team member details');
    return losses;
  });

  private requestTransition(
    action: TransitionAction,
    trigger?: EventTarget | null,
  ): boolean {
    // Opening the prompt would blur the editor and clear the refusal.
    if (this.formDirective?.unresolvedRefusals().length) return true;
    const losses = [...this.formLosses()];
    if (action.kind !== 'apply') {
      const active = this.activeConfigurationState();
      if (this.schemaDraft() !== active.schemaText)
        losses.push('unapplied JSON Schema text');
      if (this.uiSchemaDraft() !== active.uiSchemaText)
        losses.push('unapplied UI Schema text');
      if (this.activeConfigurationDiffersFromOriginal())
        losses.push('custom configuration');
    }
    const resetHistory =
      action.kind === 'apply' && (this.dirty() || this.history().length > 0);
    if (!losses.length && !resetHistory && action.kind !== 'restore')
      return false;
    const request = {
      ...action,
      key: Symbol(action.kind),
      trigger: trigger instanceof HTMLElement ? trigger : undefined,
      losses: losses.length ? 'You will lose ' + losses.join(', ') + '.' : '',
    };
    this.transitionState.set(request);
    afterNextRender(
      () => {
        if (request === this.pendingTransition())
          this.transitionPrompt?.nativeElement
            .querySelector<HTMLElement>('button')
            ?.focus();
      },
      { injector: this.injector },
    );
    return true;
  }

  private returnTransitionFocus(request: Transition): void {
    afterNextRender(
      () => {
        if (!this.pendingTransition()) request.trigger?.focus();
      },
      { injector: this.injector },
    );
  }

  private focusConfigurationStatusAfterRender(): void {
    afterNextRender(() => this.configurationStatus?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  private installConfiguration(
    configuration: AppliedConfiguration,
    compilation: Extract<CompileFormResult, { success: true }>,
  ): void {
    this.activeConfigurationState.set(configuration);
    this.selectionState.update((selection) =>
      Object.freeze({ ...selection, compilation }),
    );
    this.schemaDraftState.set(configuration.schemaText);
    this.uiSchemaDraftState.set(configuration.uiSchemaText);
    this.draftResultState.set(
      Object.freeze({
        status: 'valid',
        syntaxIssues: Object.freeze([]),
        diagnostics: compilation.diagnostics,
      }),
    );
    this.dismissTransition();
    this.installAsyncValidator(this.selectedScenario().serviceValidation);
    this.remountPreview();
    this.resetApplicationState(this.selectedScenario());
    this.focusConfigurationStatusAfterRender();
  }

  private remountPreview(): void {
    // The old view still exists until Angular renders. Stop reading its
    // pending paths and errors as soon as its owner changes.
    this.formState.set(undefined);
    this.runtimeEpochState.update((epoch) => epoch + 1);
  }

  private resetApplicationState(scenario: ReferenceScenario): void {
    this.editGeneration.update((generation) => generation + 1);
    this.closed.set(false);
    this.valueState.set(scenario.initialState.value);
    this.baselineValueState.set(scenario.initialState.baselineValue);
    this.localeState.set(scenario.initialState.locale);
    this.visibilityState.set(scenario.initialState.validationVisibility);
    this.decisionModeState.set('confirm');
    this.collectionDraftIdState.set('new-member');
    this.collectionDraftNameState.set('New member');
    this.scopeCandidateState.set(undefined);
    this.defaultCandidateState.set(undefined);
    this.clearOperationState();
  }

  private installAsyncValidator(
    definition: ReferenceServiceValidation | undefined,
  ): void {
    this.serviceRequestEvidenceState.set(Object.freeze([]));
    if (definition === undefined) {
      this.asyncValidatorState.set(undefined);
      return;
    }
    const controller = new AngularReferenceAsyncValidator(
      definition,
      (evidence) => {
        if (this.asyncValidatorState() === controller) {
          this.serviceRequestEvidenceState.set(evidence);
        }
      },
    );
    this.asyncValidatorState.set(controller);
  }
}

interface TeamMember {
  readonly id: string;
}

function readTeamMembers(value: Readonly<object>): readonly TeamMember[] {
  const team = (value as { readonly team?: unknown }).team;
  if (!isUnknownArray(team)) return Object.freeze([]);
  return Object.freeze(
    team.filter(
      (member): member is TeamMember =>
        typeof member === 'object' &&
        member !== null &&
        'id' in member &&
        typeof member.id === 'string',
    ),
  );
}

interface IdentifiedSection {
  readonly id: string;
  readonly name: string;
  readonly fieldIds: readonly string[];
}

function readIdentifiedSections(
  value: Readonly<object>,
): readonly IdentifiedSection[] {
  const sections = (value as { readonly sections?: unknown }).sections;
  if (!isUnknownArray(sections)) return [];
  return sections.flatMap((section) => {
    if (
      typeof section !== 'object' ||
      section === null ||
      !('id' in section) ||
      typeof section.id !== 'string'
    )
      return [];
    const name =
      'name' in section &&
      typeof section.name === 'string' &&
      section.name.trim()
        ? section.name
        : section.id;
    const fields =
      'fields' in section && isUnknownArray(section.fields)
        ? section.fields
        : [];
    const fieldIds = fields.flatMap((field) =>
      typeof field === 'object' &&
      field !== null &&
      'id' in field &&
      typeof field.id === 'string'
        ? [field.id]
        : [],
    );
    return [{ id: section.id, name, fieldIds }];
  });
}

function isUnknownArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

function isConfigurationTabId(value: string): value is ConfigurationTabId {
  return value === 'schema' || value === 'ui-schema';
}

function isEvidenceTabId(value: string): value is EvidenceTabId {
  return (
    value === 'state' ||
    value === 'definition' ||
    value === 'runtime' ||
    value === 'diagnostics'
  );
}

function isIntegrationTabId(value: string): value is IntegrationTabId {
  return snippetEntries.some(({ id }) => id === value);
}

function prepareConfiguration(
  input: CompileFormDefinitionInput,
): AppliedConfiguration {
  const copiedInput = JSON.parse(
    formatJson(input),
  ) as CompileFormDefinitionInput;
  const schemaText = formatJson(copiedInput.schema);
  const uiSchemaText = formatJson(copiedInput.uiSchema ?? {});
  return Object.freeze({
    input: freezeJson({
      ...copiedInput,
      schema: JSON.parse(schemaText) as unknown,
      uiSchema: JSON.parse(uiSchemaText) as unknown,
    }),
    schemaText,
    uiSchemaText,
  });
}

function formatJson(value: unknown): string {
  const serialized = JSON.stringify(value, undefined, 2);
  if (serialized === undefined) {
    throw new Error('Reference configuration must be JSON serializable.');
  }
  return serialized;
}

function emptyDraftResult(): ConfigurationDraftResult {
  return Object.freeze({
    status: 'unvalidated',
    syntaxIssues: Object.freeze([]),
    diagnostics: Object.freeze([]),
  });
}

function evaluateDraft(
  schemaText: string,
  uiSchemaText: string,
  baseInput: CompileFormDefinitionInput,
): DraftEvaluation {
  const syntaxIssues: ConfigurationSyntaxIssue[] = [];
  let schema: unknown;
  let uiSchema: unknown;
  try {
    schema = JSON.parse(schemaText) as unknown;
  } catch {
    syntaxIssues.push(
      Object.freeze({
        document: 'schema',
        message: 'Invalid JSON syntax.',
      }),
    );
  }
  try {
    uiSchema = JSON.parse(uiSchemaText) as unknown;
  } catch {
    syntaxIssues.push(
      Object.freeze({
        document: 'ui-schema',
        message: 'Invalid JSON syntax.',
      }),
    );
  }

  if (syntaxIssues.length > 0) {
    return Object.freeze({
      success: false,
      result: Object.freeze({
        status: 'invalid-json',
        syntaxIssues: Object.freeze(syntaxIssues),
        diagnostics: Object.freeze([]),
      }),
    });
  }

  const input = freezeJson({ ...baseInput, schema, uiSchema });
  const compilation = compileFormDefinition(input);
  if (!compilation.success) {
    return Object.freeze({
      success: false,
      result: Object.freeze({
        status: 'compile-failed',
        syntaxIssues: Object.freeze([]),
        diagnostics: compilation.diagnostics,
      }),
    });
  }
  const configuration = Object.freeze({
    input,
    schemaText,
    uiSchemaText,
  });
  return Object.freeze({
    success: true,
    configuration,
    compilation,
    result: Object.freeze({
      status: 'valid',
      syntaxIssues: Object.freeze([]),
      diagnostics: compilation.diagnostics,
    }),
  });
}

function freezeJson<T>(value: T): T {
  if (typeof value !== 'object' || value === null || Object.isFrozen(value)) {
    return value;
  }
  if (Array.isArray(value)) {
    for (const entry of value) freezeJson(entry);
  } else {
    for (const entry of Object.values(value)) freezeJson(entry);
  }
  return Object.freeze(value);
}
