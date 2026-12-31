export type NodeId =
  | 'unit-floor'
  | 'number-line'
  | 'multiplication'
  | 'bodmas'
  | 'fractions-bar'
  | 'ratios-percentages'
  | 'averages-seesaw'
  | 'balance-algebra'
  | 'exponents-logs'
  | 'visual-geometry'
  // 17 NCERT Class 6–10 expansion topics
  | 'factors-hcf-lcm'
  | 'decimals'
  | 'direct-inverse-proportion'
  | 'squares-cubes-roots'
  | 'algebraic-identities'
  | 'arithmetic-progressions'
  | 'linear-systems'
  | 'quadratic-equations'
  | 'coordinate-geometry'
  | 'lines-angles'
  | 'triangles-similarity'
  | 'circles-sectors'
  | 'surface-area-volume'
  | 'trigonometry'
  | 'median-mode'
  | 'probability'
  | 'number-systems';

export type PlayableNodeId = NodeId;

export type TopicDomain = 'numbers' | 'algebra' | 'geometry' | 'data';

export type LearnerState = 'zero' | 'rusty' | 'fast';

export type DrillLevel = 0 | 1 | 2;

export type ErrorSignatureId =
  | 'left_to_right_trap'
  | 'mul_as_add'
  | 'grouped_sub_add'
  | 'flipped_subtraction'
  | 'div_mul_order_trap'
  | 'distributive_partial_only'
  | 'sign_direction_confusion'
  | 'unit_count_off'
  | 'bracket_clutter_error'
  | 'fraction_add_denominators'
  | 'percent_successive_add'
  | 'algebra_sign_transpose'
  | 'exponent_multiply_base';

export type WidgetMode = 'sandbox' | 'derivation' | 'bianshi' | 'boss';

export interface SkillNode {
  id: NodeId;
  title: string;
  shortTitle: string;
  domain: TopicDomain;
  previewTex: string;
  tagline: string;
  widgetId: string;
  prerequisites: NodeId[];
  summary: string;
  oneLinerRule: string;
  sandboxPresets?: { label: string; payload: unknown }[];
}

export interface DerivationStep {
  id: string;
  title: string;
  body: string;
  tex: string;
  progress: number;
}

export interface MisconceptionItem {
  id: string;
  title: string;
  wrongExampleTex: string;
  whyItBreaks: string;
  fixCue: string;
  proofWidgetId: string;
  proofPayload: unknown;
  proofCaption: string;
}

export interface ShortcutItem {
  id: string;
  title: string;
  ruleTex: string;
  whenToUse: string;
  exampleTex: string;
}

export interface TryFirstPuzzle {
  prompt: string;
  expressionTex: string;
  placeholder: string;
  expectedAnswer: string;
  correctInsight: string;
  commonTrapValue: string;
  commonTrapNote: string;
  widgetPayload: unknown;
}

export interface DebugBotChallenge {
  botName: string;
  problemTex: string;
  lines: { id: string; tex: string; explanation: string }[];
  brokenLineIndex: number;
  brokenReason: string;
  counterexamplePrompt: string;
  counterexampleOptions: { id: string; label: string; valueTex: string; isCorrect: boolean; note: string }[];
}

export interface ParsonsCard {
  id: string;
  tex: string;
  label: string;
  isDistractor?: boolean;
}

export interface ParsonsChallenge {
  prompt: string;
  cards: ParsonsCard[];
  correctOrderIds: string[];
  distractorId: string;
  distractorReason: string;
}

export interface ReverseSandboxChallenge {
  prompt: string;
  targetLabel: string;
  hint: string;
  widgetPayload: unknown;
}

export interface BossChallengeSet {
  debugBot: DebugBotChallenge;
  parsons: ParsonsChallenge;
  reverseSandbox: ReverseSandboxChallenge;
}

/**
 * One step of an interactive explanation. Stages run in order:
 * predict -> act -> explore -> reveal -> check. Only `reveal` is required.
 */
export interface ExplainBeat {
  id: string;
  title: string;
  say: string;
  sayTex?: string;
  predict?: {
    question: string;
    answer: string;
    placeholder?: string;
    traps?: { value: string; message: string }[];
  };
  act?: {
    instruction: string;
    widgetId: string;
    payload: unknown;
    outcomes?: { value: string; message: string; tone: 'warning' | 'success' }[];
  };
  explore?: {
    instruction: string;
    vars: { name: string; min: number; max: number; init: number }[];
    exprA: string;
    exprB: string;
    displayA: string;
    displayB: string;
    goal: 'equal';
    successMessage: string;
  };
  reveal: { text: string; tex?: string };
  check?: {
    question: string;
    options: { text: string; correct: boolean; feedback: string }[];
  };
}

export interface FormulaSheetItem {
  label: string;
  tex: string;
  note?: string;
}

export interface GoDeeperItem {
  title: string;
  body: string;
  tex?: string;
}

export interface FormulaSheetData {
  formulas: FormulaSheetItem[];
  goDeeper: GoDeeperItem[];
  relatedNodeIds?: NodeId[];
}

export interface TopicContent {
  nodeId: PlayableNodeId;
  beats?: ExplainBeat[];
  formulaSheet?: FormulaSheetData;
  tryFirstPuzzle: TryFirstPuzzle;
  zeroWarmupNote: string;
  fastTrackSummary: string;
  derivationSteps: DerivationStep[];
  derivationPayload: unknown;
  misconceptions: MisconceptionItem[];
  shortcuts: ShortcutItem[];
  bossChallenges: BossChallengeSet;
}

export interface TrapSignature {
  signature: ErrorSignatureId;
  targetNode: PlayableNodeId;
  explanation: string;
  skipDrop?: boolean;
}

export interface DrillStep {
  tex: string;
  note: string;
}

export interface DrillQuestion {
  id: string;
  nodeId: PlayableNodeId;
  level: DrillLevel;
  templateId: string;
  prompt: string;
  expression: string;
  katex: string;
  expectedAnswer: string;
  inputHint?: string;
  steps: DrillStep[];
  nudge1Cue: string;
  nudge2Breakpoint: string;
  knownTraps: Record<string, TrapSignature>;
  isTwist?: boolean;
  sourceAttribution?: string;
  widgetPayload?: unknown;
}

export interface NodeProgress {
  nodeId: NodeId;
  mastered: boolean;
  masteredAt: number | null;
  nextReviewAt: number | null;
  reviewIntervalDays: number;
  learnerState: LearnerState | null;
  derivationCompleted: boolean;
  bossCompleted: boolean;
  speedGateBestMs: number | null;
  speedGateBestScore: number | null;
  flaggedRootWeakness: boolean;
  lastAttemptAt: number | null;
  drillsSolved: number;
}

export interface DescentTraceEntry {
  nodeId: PlayableNodeId;
  probeExpression: string;
  probeKatex: string;
  expectedAnswer: string;
  userAnswer?: string;
  status: 'testing' | 'passed' | 'failed';
  signature?: ErrorSignatureId;
  note?: string;
}

export interface RepairRung {
  nodeId: PlayableNodeId;
  label: string;
  probeExpression: string;
  probeKatex: string;
  expectedAnswer: string;
  widgetPayload?: unknown;
  completed: boolean;
}

export type DiagnosticStage =
  | 'noise_strip'
  | 'descending'
  | 'root_found'
  | 'repairing'
  | 'climbing'
  | 'resolved';

export interface DiagnosticSession {
  id: string;
  originNodeId: PlayableNodeId;
  originalExpression: string;
  originalKatex: string;
  originalExpectedAnswer: string;
  originalWrongAnswer?: string;
  stage: DiagnosticStage;
  noiseStripUsed: boolean;
  strippedExpression?: string;
  matchedSignature: ErrorSignatureId | null;
  signatureMessage: string | null;
  descentTrace: DescentTraceEntry[];
  greenFloorNodeId: PlayableNodeId | null;
  rootWeaknessNodeId: PlayableNodeId | null;
  repairStack: RepairRung[];
  activeRungIndex: number;
}

export type AppView = 'tree' | 'topic' | 'diagnostic' | 'attempts';

export interface AttemptRecord {
  id: string;
  nodeId: PlayableNodeId;
  kind: 'speed-check' | 'drill';
  prompt: string;
  expression: string;
  katex: string;
  userAnswer: string;
  expectedAnswer: string;
  correct: boolean;
  elapsedMs: number;
  timestamp: number;
}

export interface PersistedState {
  version: 1;
  fontMode: 'default' | 'atkinson';
  progress: Record<NodeId, NodeProgress>;
  activeDiagnostic: DiagnosticSession | null;
  attempts: AttemptRecord[];
}
