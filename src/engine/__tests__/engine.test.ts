import { describe, expect, it } from 'vitest';
import {
  answersEqual,
  buildQuestion,
  generateIsomorphicTwin,
  generateSpeedGateSet,
  safeEvaluate,
} from '../mathEngine';
import {
  beginRepairStack,
  completeCurrentRepairRung,
  detectErrorSignature,
  startDiagnosticSession,
  submitDiagnosticProbeAnswer,
} from '../diagnosticEngine';
import {
  appendAttempt,
  computeAttemptStats,
  computeLearnerState,
  createDefaultState,
} from '../progressStore';
import { PLAYABLE_NODE_IDS, isNodeUnlocked } from '../../data/skillGraph';
import { TOPIC_CONTENT } from '../../data/topicContent';
import {
  adaptOpenQuestionToDrill,
  getOpenBankQuestionsForNode,
  loadOpenBankJson,
  validateOpenQuestion,
} from '../../data/openBankAdapter';
import type { DrillLevel } from '../../types/curriculum';

describe('mathEngine procedural generators across all 27 open topics', () => {
  const levels: DrillLevel[] = [0, 1, 2];

  it('unlocks all 27 topics with zero tier locks, interactive beats, and formula sheets', () => {
    const state = createDefaultState();
    expect(PLAYABLE_NODE_IDS).toHaveLength(27);
    for (const nodeId of PLAYABLE_NODE_IDS) {
      expect(isNodeUnlocked(nodeId, state.progress)).toBe(true);
      expect(TOPIC_CONTENT[nodeId]).toBeDefined();
      expect(TOPIC_CONTENT[nodeId].beats?.length).toBeGreaterThanOrEqual(2);
      expect(TOPIC_CONTENT[nodeId].formulaSheet?.formulas.length).toBeGreaterThanOrEqual(3);
      expect(TOPIC_CONTENT[nodeId].formulaSheet?.goDeeper.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('produces valid mathjs-verified answers across all 10 topics and 3 levels', () => {
    for (const nodeId of PLAYABLE_NODE_IDS) {
      for (const level of levels) {
        for (let i = 0; i < 6; i++) {
          const q = buildQuestion(nodeId, level);
          expect(q.nodeId).toBe(nodeId);
          expect(q.level).toBe(level);
          expect(q.steps.length).toBeGreaterThanOrEqual(2);
          const evaluated = safeEvaluate(q.expression);
          expect(answersEqual(String(evaluated), q.expectedAnswer)).toBe(true);
        }
      }
    }
  });

  it('generates isomorphic twins with distinct numbers', () => {
    const base = buildQuestion('bodmas', 1, { templateId: 'b-power-bracket' });
    const twin = generateIsomorphicTwin(base);
    expect(twin.templateId).toBe(base.templateId);
    expect(twin.expression).not.toBe(base.expression);
  });

  it('generates 3-question Speed Gate sets for all 10 topics', () => {
    for (const nodeId of PLAYABLE_NODE_IDS) {
      const set = generateSpeedGateSet(nodeId);
      expect(set).toHaveLength(3);
    }
  });
});

describe('diagnosticEngine recursive root-cause engine', () => {
  it('routes canonical and fraction error signatures instantly', () => {
    const s1 = detectErrorSignature('10 - 2 * 3', '24', 'bodmas');
    expect(s1?.signature).toBe('left_to_right_trap');
    expect(s1?.targetNode).toBe('bodmas');
    expect(s1?.skipDrop).toBe(true);

    const s2 = detectErrorSignature('10 - 2 * 3', '5', 'bodmas');
    expect(s2?.signature).toBe('mul_as_add');
    expect(s2?.targetNode).toBe('multiplication');

    const s3 = detectErrorSignature('10 - 3 + 2', '5', 'bodmas');
    expect(s3?.signature).toBe('grouped_sub_add');
    expect(s3?.targetNode).toBe('number-line');

    const s4 = detectErrorSignature('3 - 7', '4', 'number-line');
    expect(s4?.signature).toBe('flipped_subtraction');
    expect(s4?.targetNode).toBe('number-line');

    const s5 = detectErrorSignature('(1/2) + (1/3)', '2/5', 'fractions-bar');
    expect(s5?.signature).toBe('fraction_add_denominators');
    expect(s5?.targetNode).toBe('fractions-bar');
  });

  it('descends from Algebra through BODMAS & Multiplication down to First Green Floor and climbs back', () => {
    let s = startDiagnosticSession({
      originNodeId: 'balance-algebra',
      originalExpression: '4',
      originalExpectedAnswer: '4',
    });
    expect(s.stage).toBe('descending');
    expect(s.descentTrace[s.descentTrace.length - 1].nodeId).toBe('bodmas');

    // Fail BODMAS -> descends to multiplication
    s = submitDiagnosticProbeAnswer(s, '99');
    expect(s.descentTrace[s.descentTrace.length - 1].nodeId).toBe('multiplication');

    // Pass multiplication (6 * 14 = 84) -> FIRST GREEN FLOOR! Stops descending immediately.
    s = submitDiagnosticProbeAnswer(s, '84');
    expect(s.stage).toBe('root_found');
    expect(s.greenFloorNodeId).toBe('multiplication');
    expect(s.rootWeaknessNodeId).toBe('bodmas');

    s = beginRepairStack(s);
    while (s.stage !== 'resolved') {
      s = completeCurrentRepairRung(s);
    }
    expect(s.stage).toBe('resolved');
    expect(s.repairStack.every((r) => r.completed)).toBe(true);
  });
});

describe('progressStore & openBankAdapter', () => {
  it('assigns fast, rusty, and zero accurately using the 20s Speed Gate rule', () => {
    const state = createDefaultState();
    expect(computeLearnerState('exponents-logs', 3, 14500, state.progress)).toBe('fast');
    expect(computeLearnerState('exponents-logs', 2, 18000, state.progress)).toBe('zero');
  });

  it('exposes aptitude open-bank questions across all 10 topics and validates JSON imports', () => {
    for (const nodeId of PLAYABLE_NODE_IDS) {
      expect(getOpenBankQuestionsForNode(nodeId).length).toBeGreaterThan(0);
    }
    const sample = {
      id: 'test-open-2',
      source: 'gsm8k-socratic',
      license: 'MIT',
      attribution: 'Unit test synthetic item',
      nodeId: 'ratios-percentages',
      difficulty: 2,
      prompt: 'After a 25% markup and 20% discount on 500, what is the final price?',
      expression: '500 * 1.25 * 0.8',
      answer: '500',
      steps: [{ tex: '500 \\times 1 = 500', note: '5/4 × 4/5 = 1.' }],
    };
    expect(validateOpenQuestion(sample)).toBe(true);
    expect(adaptOpenQuestionToDrill(sample as Parameters<typeof adaptOpenQuestionToDrill>[0]).expectedAnswer).toBe('500');
    expect(loadOpenBankJson(JSON.stringify([sample])).imported).toBe(1);
  });

  it('tracks attempts and computes average time per question and per concept', () => {
    let state = createDefaultState();
    state = appendAttempt(state, {
      nodeId: 'bodmas',
      kind: 'speed-check',
      prompt: 'Evaluate',
      expression: '10 - 2 * 3',
      katex: '10 - 2 \\times 3',
      userAnswer: '4',
      expectedAnswer: '4',
      correct: true,
      elapsedMs: 4000,
    });
    state = appendAttempt(state, {
      nodeId: 'bodmas',
      kind: 'drill',
      prompt: 'Evaluate',
      expression: '12 - 3 * 2',
      katex: '12 - 3 \\times 2',
      userAnswer: '18',
      expectedAnswer: '6',
      correct: false,
      elapsedMs: 6000,
    });
    state = appendAttempt(state, {
      nodeId: 'trigonometry',
      kind: 'drill',
      prompt: 'Find sin 30',
      expression: '0.5',
      katex: '\\sin 30^\\circ',
      userAnswer: '0.5',
      expectedAnswer: '0.5',
      correct: true,
      elapsedMs: 11000,
    });

    const stats = computeAttemptStats(state.attempts);
    expect(stats.totalAttempts).toBe(3);
    expect(stats.correctCount).toBe(2);
    expect(stats.accuracyPct).toBe(67);
    expect(stats.avgTimePerQuestionMs).toBe(7000); // (4000 + 6000 + 11000) / 3
    // bodmas avg = 5000ms, trigonometry avg = 11000ms -> mean across concepts = 8000ms
    expect(stats.avgTimePerConceptMs).toBe(8000);
    const bodmasStat = stats.byConcept.find((c) => c.nodeId === 'bodmas');
    expect(bodmasStat?.avgTimeMs).toBe(5000);
    expect(bodmasStat?.accuracyPct).toBe(50);
  });
});
