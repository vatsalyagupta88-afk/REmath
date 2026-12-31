import { getImmediateLowerNode, getPrerequisiteChain, getSkillNode } from '../data/skillGraph';
import type {
  DiagnosticSession,
  ErrorSignatureId,
  PlayableNodeId,
  RepairRung,
} from '../types/curriculum';
import { answersEqual, formatKatex, normalizeMathExpression, safeEvaluate } from './mathEngine';

export interface SignatureMatch {
  signature: ErrorSignatureId;
  targetNode: PlayableNodeId;
  skipDrop: boolean;
  label: string;
  message: string;
  repairExpression: string;
  repairExpected: string;
  widgetPayload: unknown;
}

interface CoreProbe {
  expression: string;
  katex?: string;
  expected: string;
  widgetPayload: unknown;
}

const NODE_PROBES: Record<PlayableNodeId, CoreProbe> = {
  'factors-hcf-lcm': {
    expression: '6',
    katex: '\\text{HCF}(12, 18)',
    expected: '6',
    widgetPayload: { rows: 6, cols: 8, splitCol: 2 },
  },
  decimals: {
    expression: '0.2 * 0.3',
    katex: '0.2 \\times 0.3',
    expected: '0.06',
    widgetPayload: { start: 2, hops: [5], target: 7, min: 0, max: 10, unitFloor: true, expr: '0.2 + 0.5' },
  },
  'direct-inverse-proportion': {
    expression: '(6 * 8) / 12',
    katex: '6\\text{ painters } 8\\text{ days} \\implies 12\\text{ painters} = ?',
    expected: '4',
    widgetPayload: { mode: 'percent', base: 100, pct1: 25, pct2: -20 },
  },
  'squares-cubes-roots': {
    expression: 'sqrt(576)',
    katex: '\\sqrt{576}',
    expected: '24',
    widgetPayload: { rows: 6, cols: 6, splitCol: 0 },
  },
  'algebraic-identities': {
    expression: '73^2 - 27^2',
    katex: '73^2 - 27^2',
    expected: '4600',
    widgetPayload: { rows: 8, cols: 8, splitCol: 5 },
  },
  'arithmetic-progressions': {
    expression: '5 + 9 * 4',
    katex: 'a_1=5,\\; d=4 \\implies a_{10}=?',
    expected: '41',
    widgetPayload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3 + 3 + 3' },
  },
  'linear-systems': {
    expression: '7',
    katex: 'x + y = 10,\\; x - y = 4 \\implies x = ?',
    expected: '7',
    widgetPayload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 },
  },
  'quadratic-equations': {
    expression: '4',
    katex: 'x^2 - 7x + 12 = 0 \\implies \\text{larger root } = ?',
    expected: '4',
    widgetPayload: { rows: 3, cols: 4, splitCol: 0 },
  },
  'coordinate-geometry': {
    expression: 'sqrt(4^2 + 3^2)',
    katex: 'd\\big((-2,-1),(2,2)\\big)',
    expected: '5',
    widgetPayload: { mode: 'points', x1: -2, y1: -1, x2: 2, y2: 2 },
  },
  'lines-angles': {
    expression: '180 - 65',
    katex: '\\text{Supplement of } 65^\\circ',
    expected: '115',
    widgetPayload: { mode: 'transversal', angle: 65 },
  },
  'triangles-similarity': {
    expression: '16 * (5/2)^2',
    katex: 's_1:s_2 = 2:5,\\; A_1=16 \\implies A_2=?',
    expected: '100',
    widgetPayload: { mode: 'geometry', base: 6, height: 3, apexX: 3 },
  },
  'circles-sectors': {
    expression: '(90/360) * (22/7) * 7^2',
    katex: '90^\\circ\\text{ sector, } r=7\\; (\\pi=22/7)',
    expected: '38.5',
    widgetPayload: { radius: 7, angle: 90 },
  },
  'surface-area-volume': {
    expression: '6 * 4 * 3',
    katex: 'V_{\\text{cuboid}}(6 \\times 4 \\times 3)',
    expected: '72',
    widgetPayload: { l: 6, w: 4, h: 3 },
  },
  trigonometry: {
    expression: '20 * 0.5',
    katex: '20 \\sin 30^\\circ',
    expected: '10',
    widgetPayload: { mode: 'trig', angle: 30 },
  },
  'median-mode': {
    expression: '14',
    katex: '\\text{Median}(10, 12, 14, 16, 98)',
    expected: '14',
    widgetPayload: { mode: 'average', weights: [10, 12, 14, 16, 98], fulcrum: 14 },
  },
  probability: {
    expression: '4 / 10',
    katex: '4\\text{ red},\\; 6\\text{ blue} \\implies P(\\text{red})',
    expected: '0.4',
    widgetPayload: { rows: 6, cols: 6, splitCol: 0 },
  },
  'number-systems': {
    expression: '7 - 3',
    katex: '(\\sqrt{7}+\\sqrt{3})(\\sqrt{7}-\\sqrt{3})',
    expected: '4',
    widgetPayload: { start: 0, hops: [1, 1], target: 2, min: -2, max: 4, unitFloor: false, expr: '1 < √2 < 2' },
  },
  'visual-geometry': {
    expression: '(10 * 6) / 2',
    katex: '\\text{Triangle } b=10,\\; h=6 \\implies \\text{Area}=?',
    expected: '30',
    widgetPayload: { mode: 'geometry', base: 10, height: 5, apexX: 4 },
  },
  'exponents-logs': {
    expression: '3',
    katex: '\\log_2(8)',
    expected: '3',
    widgetPayload: { mode: 'explog', base: 2, exp: 3 },
  },
  'balance-algebra': {
    expression: '4',
    katex: '3x + 2 = x + 10 \\implies x=?',
    expected: '4',
    widgetPayload: { mode: 'algebra', leftX: 3, leftC: 2, rightX: 1, rightC: 10, xVal: 4 },
  },
  'averages-seesaw': {
    expression: '(46 + 50 + 58 + 62) / 4',
    katex: '\\text{Mean of } 46, 50, 58, 62',
    expected: '54',
    widgetPayload: { mode: 'average', weights: [46, 50, 58, 62], fulcrum: 52 },
  },
  'ratios-percentages': {
    expression: '100 * 1.2 * 0.8',
    katex: '100 \\xrightarrow{+20\\%} \\cdot \\xrightarrow{-20\\%} ?',
    expected: '96',
    widgetPayload: { mode: 'percent', base: 100, pct1: 20, pct2: -20 },
  },
  'fractions-bar': {
    expression: '1/2 + 1/3',
    katex: '\\frac{1}{2} + \\frac{1}{3}',
    expected: '5/6',
    widgetPayload: { mode: 'fractions', numA: 1, denA: 2, numB: 1, denB: 3 },
  },
  bodmas: {
    expression: '10 - 2 * 3',
    expected: '4',
    widgetPayload: { expression: '10 - 2 * 3' },
  },
  multiplication: {
    expression: '6 * 14',
    expected: '84',
    widgetPayload: { rows: 6, cols: 14, splitCol: 10, targetRows: 6, targetCols: 14 },
  },
  'number-line': {
    expression: '3 - 7',
    expected: '-4',
    widgetPayload: { start: 3, hops: [-7], target: -4, min: -6, max: 6, unitFloor: false, expr: '3 - 7' },
  },
  'unit-floor': {
    expression: '1 + 1',
    expected: '2',
    widgetPayload: { start: 1, hops: [1], target: 2, min: 0, max: 6, unitFloor: true, expr: '1 + 1' },
  },
};

export function getProbeForNode(nodeId: PlayableNodeId): CoreProbe {
  return NODE_PROBES[nodeId];
}

export function getNoiseStripProbe(expression: string, nodeId: PlayableNodeId): CoreProbe | null {
  const norm = normalizeMathExpression(expression);
  if (nodeId === 'bodmas' && (norm.includes('(') || norm.includes('^') || norm.length > 12)) {
    return NODE_PROBES.bodmas;
  }
  if (nodeId === 'multiplication') {
    const m = norm.match(/^(\d+)\s*\*\s*(\d+)$/);
    if (m && (Number(m[1]) >= 15 || Number(m[2]) >= 15)) {
      return {
        expression: '6 * 12',
        expected: '72',
        widgetPayload: { rows: 6, cols: 12, splitCol: 10, targetRows: 6, targetCols: 12 },
      };
    }
  }
  return null;
}

export function detectErrorSignature(
  expression: string,
  userAnswer: string,
  nodeId: PlayableNodeId
): SignatureMatch | null {
  const norm = normalizeMathExpression(expression);
  const cleanedAns = normalizeMathExpression(userAnswer).replace(/\s/g, '');
  let ansNum: number;
  try {
    ansNum = safeEvaluate(cleanedAns);
  } catch {
    return null;
  }

  // Fraction denominator addition: a/b + c/d = (a+c)/(b+d)
  const fracAdd = norm.match(/^\(?(\d+)\s*\/\s*(\d+)\)?\s*\+\s*\(?(\d+)\s*\/\s*(\d+)\)?$/);
  if (fracAdd) {
    const n1 = Number(fracAdd[1]);
    const d1 = Number(fracAdd[2]);
    const n2 = Number(fracAdd[3]);
    const d2 = Number(fracAdd[4]);
    if (Math.abs(ansNum - (n1 + n2) / (d1 + d2)) < 1e-4) {
      return {
        signature: 'fraction_add_denominators',
        targetNode: 'fractions-bar',
        skipDrop: true,
        label: 'Added Denominators Directly',
        message: `You combined ${n1}/${d1} + ${n2}/${d2} into ${n1 + n2}/${d1 + d2}. Slice widths must match before numerators add.`,
        repairExpression: `${n1}/${d1} + ${n2}/${d2}`,
        repairExpected: String(Math.round((n1 / d1 + n2 / d2) * 1e6) / 1e6),
        widgetPayload: { mode: 'fractions', numA: Math.min(n1, 8), denA: Math.min(d1, 8), numB: Math.min(n2, 8), denB: Math.min(d2, 8) },
      };
    }
  }

  // Canonical exact pattern: a - b * c
  const subMul = norm.match(/^(\d+)\s*-\s*(\d+)\s*\*\s*(\d+)$/);
  if (subMul) {
    const a = Number(subMul[1]);
    const b = Number(subMul[2]);
    const c = Number(subMul[3]);
    if (ansNum === (a - b) * c) {
      return {
        signature: 'left_to_right_trap',
        targetNode: 'bodmas',
        skipDrop: true,
        label: 'Left-to-Right Trap',
        message: `You computed (${a} − ${b}) × ${c} = ${ansNum}. Your × and − are fine — the gap is strictly Operator Priority.`,
        repairExpression: `${a} - ${b} * ${c}`,
        repairExpected: String(a - b * c),
        widgetPayload: { expression: `${a} - ${b} * ${c}` },
      };
    }
    if (ansNum === a - (b + c)) {
      return {
        signature: 'mul_as_add',
        targetNode: 'multiplication',
        skipDrop: false,
        label: 'Multiplication Read as Addition',
        message: `You treated ${b} × ${c} as ${b} + ${c} (= ${b + c}). Dropping straight to Multiplication.`,
        repairExpression: `${b} * ${c}`,
        repairExpected: String(b * c),
        widgetPayload: { rows: Math.min(8, b), cols: Math.min(14, c), splitCol: 0, targetRows: Math.min(8, b), targetCols: Math.min(14, c) },
      };
    }
  }

  // Bracketed pattern: a - b * (c - d)
  const brkMul = norm.match(/^(\d+)\s*-\s*(\d+)\s*\*\s*\(\s*(\d+)\s*-\s*(\d+)\s*\)$/);
  if (brkMul) {
    const a = Number(brkMul[1]);
    const b = Number(brkMul[2]);
    const c = Number(brkMul[3]);
    const d = Number(brkMul[4]);
    const inner = c - d;
    if (ansNum === (a - b) * inner) {
      return {
        signature: 'left_to_right_trap',
        targetNode: 'bodmas',
        skipDrop: true,
        label: 'Left-to-Right Trap',
        message: `Brackets were right (${c} − ${d} = ${inner}), then you subtracted ${a} − ${b} before multiplying.`,
        repairExpression: `${a} - ${b} * ${inner}`,
        repairExpected: String(a - b * inner),
        widgetPayload: { expression: `${a} - ${b} * ${inner}` },
      };
    }
    if (ansNum === a - (b + inner)) {
      return {
        signature: 'mul_as_add',
        targetNode: 'multiplication',
        skipDrop: false,
        label: 'Multiplication Read as Addition',
        message: `You evaluated ${b} × ${inner} as ${b} + ${inner}. Dropping straight to Multiplication.`,
        repairExpression: `${b} * ${inner}`,
        repairExpected: String(b * inner),
        widgetPayload: { rows: Math.min(8, b), cols: Math.min(14, inner), splitCol: 0, targetRows: Math.min(8, b), targetCols: Math.min(14, inner) },
      };
    }
  }

  // Pattern: a / b * c
  const divMul = norm.match(/^(\d+)\s*\/\s*(\d+)\s*\*\s*(\d+)$/);
  if (divMul) {
    const a = Number(divMul[1]);
    const b = Number(divMul[2]);
    const c = Number(divMul[3]);
    const wrong = Math.round((a / (b * c)) * 1e6) / 1e6;
    if (Math.abs(ansNum - wrong) < 1e-4) {
      return {
        signature: 'div_mul_order_trap',
        targetNode: 'bodmas',
        skipDrop: true,
        label: 'M-Before-D Myth',
        message: `You multiplied ${b} × ${c} before dividing. ÷ and × tie — always resolve left-to-right.`,
        repairExpression: `${a} / ${b} * ${c}`,
        repairExpected: String((a / b) * c),
        widgetPayload: { expression: `${a} / ${b} * ${c}` },
      };
    }
  }

  // Pattern: a - b + c
  const subAdd = norm.match(/^(\d+)\s*-\s*(\d+)\s*\+\s*(\d+)$/);
  if (subAdd) {
    const a = Number(subAdd[1]);
    const b = Number(subAdd[2]);
    const c = Number(subAdd[3]);
    if (ansNum === a - (b + c)) {
      return {
        signature: 'grouped_sub_add',
        targetNode: 'number-line',
        skipDrop: false,
        label: 'Grouped Addition After Minus',
        message: `You grouped ${b} + ${c} = ${b + c} before subtracting from ${a}. Dropping to Signed Numbers.`,
        repairExpression: `${a} - ${b} + ${c}`,
        repairExpected: String(a - b + c),
        widgetPayload: { start: a, hops: [-b, c], target: a - b + c, min: Math.min(-2, a - b - 2), max: a + 2, unitFloor: false, expr: `${a} - ${b} + ${c}` },
      };
    }
  }

  // Pattern: a - b where a < b
  const sub = norm.match(/^(\d+)\s*-\s*(\d+)$/);
  if (sub) {
    const a = Number(sub[1]);
    const b = Number(sub[2]);
    if (a < b && ansNum === b - a) {
      return {
        signature: 'flipped_subtraction',
        targetNode: 'number-line',
        skipDrop: false,
        label: 'Flipped Subtraction',
        message: `You reversed ${a} − ${b} into ${b} − ${a} = ${b - a}. Dropping to Signed Numbers (Crossing Zero).`,
        repairExpression: `${a} - ${b}`,
        repairExpected: String(a - b),
        widgetPayload: { start: a, hops: [-b], target: a - b, min: Math.min(-6, a - b - 2), max: Math.max(6, a + 2), unitFloor: false, expr: `${a} - ${b}` },
      };
    }
  }

  // Pattern: a * b
  const mul = norm.match(/^(\d+)\s*\*\s*(\d+)$/);
  if (mul) {
    const a = Number(mul[1]);
    const b = Number(mul[2]);
    if (ansNum === a + b) {
      return {
        signature: 'mul_as_add',
        targetNode: nodeId === 'multiplication' ? 'multiplication' : 'number-line',
        skipDrop: nodeId === 'multiplication',
        label: 'Repeated Groups vs. Addition',
        message: `You computed ${a} + ${b} instead of ${a} groups of ${b}.`,
        repairExpression: `${a} * ${b}`,
        repairExpected: String(a * b),
        widgetPayload: { rows: Math.min(a, 8), cols: Math.min(b, 14), splitCol: 0 },
      };
    }
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    if (big > 10 && big < 20 && ansNum === small * 10 + (big - 10)) {
      return {
        signature: 'distributive_partial_only',
        targetNode: 'multiplication',
        skipDrop: true,
        label: 'Partial Distribution',
        message: `You multiplied 10 × ${small} = ${10 * small}, then left ${big - 10} unmultiplied.`,
        repairExpression: `${small} * ${big}`,
        repairExpected: String(small * big),
        widgetPayload: { rows: Math.min(small, 8), cols: Math.min(big, 14), splitCol: 10 },
      };
    }
  }

  const add = norm.match(/^(\d+)\s*\+\s*(\d+)$/);
  if (add) {
    const a = Number(add[1]);
    const b = Number(add[2]);
    if (Math.abs(ansNum - (a + b)) === 1) {
      return {
        signature: 'unit_count_off',
        targetNode: 'unit-floor',
        skipDrop: false,
        label: 'Off-by-One Counting',
        message: 'Off by 1 unit — dropping to the 1 + 1 floor to check jumps vs. starting ticks.',
        repairExpression: `${a} + ${b}`,
        repairExpected: String(a + b),
        widgetPayload: { start: a, hops: [b], target: a + b, min: 0, max: Math.max(8, a + b + 2), unitFloor: true, expr: `${a} + ${b}` },
      };
    }
  }

  return null;
}

const TOPOLOGICAL_ORDER: PlayableNodeId[] = [
  'unit-floor',
  'number-line',
  'multiplication',
  'bodmas',
  'factors-hcf-lcm',
  'fractions-bar',
  'decimals',
  'ratios-percentages',
  'direct-inverse-proportion',
  'squares-cubes-roots',
  'number-systems',
  'averages-seesaw',
  'median-mode',
  'probability',
  'balance-algebra',
  'algebraic-identities',
  'arithmetic-progressions',
  'quadratic-equations',
  'exponents-logs',
  'lines-angles',
  'visual-geometry',
  'triangles-similarity',
  'coordinate-geometry',
  'linear-systems',
  'circles-sectors',
  'surface-area-volume',
  'trigonometry',
];

function buildRepairStack(
  originNodeId: PlayableNodeId,
  originalExpression: string,
  originalExpected: string,
  rootWeakness: PlayableNodeId,
  customRootPayload?: unknown,
  customRootExpr?: string,
  customRootExpected?: string
): RepairRung[] {
  const stack: RepairRung[] = [];
  const rootProbe = getProbeForNode(rootWeakness);

  stack.push({
    nodeId: rootWeakness,
    label: `Repair: ${getSkillNode(rootWeakness).shortTitle}`,
    probeExpression: customRootExpr ?? rootProbe.expression,
    probeKatex: rootProbe.katex && !customRootExpr ? rootProbe.katex : formatKatex(customRootExpr ?? rootProbe.expression),
    expectedAnswer: customRootExpected ?? rootProbe.expected,
    widgetPayload: customRootPayload ?? rootProbe.widgetPayload,
    completed: false,
  });

  const rootIdx = TOPOLOGICAL_ORDER.indexOf(rootWeakness);
  const originIdx = TOPOLOGICAL_ORDER.indexOf(originNodeId);
  const originDeps = getPrerequisiteChain(originNodeId);

  for (let i = rootIdx + 1; i < originIdx; i++) {
    const mid = TOPOLOGICAL_ORDER[i];
    if (originDeps.includes(mid)) {
      const midProbe = getProbeForNode(mid);
      stack.push({
        nodeId: mid,
        label: `Climb: ${getSkillNode(mid).shortTitle}`,
        probeExpression: midProbe.expression,
        probeKatex: midProbe.katex ?? formatKatex(midProbe.expression),
        expectedAnswer: midProbe.expected,
        widgetPayload: midProbe.widgetPayload,
        completed: false,
      });
    }
  }

  if (rootWeakness !== originNodeId || normalizeMathExpression(customRootExpr ?? '') !== normalizeMathExpression(originalExpression)) {
    const origProbe = getProbeForNode(originNodeId);
    stack.push({
      nodeId: originNodeId,
      label: `Conquer Original: ${getSkillNode(originNodeId).shortTitle}`,
      probeExpression: originalExpression,
      probeKatex: formatKatex(originalExpression),
      expectedAnswer: originalExpected,
      widgetPayload: origProbe.widgetPayload,
      completed: false,
    });
  }

  return stack;
}

export function startDiagnosticSession(params: {
  originNodeId: PlayableNodeId;
  originalExpression: string;
  originalExpectedAnswer: string;
  wrongAnswer?: string;
}): DiagnosticSession {
  const { originNodeId, originalExpression, originalExpectedAnswer, wrongAnswer } = params;
  const id = `diag-${Date.now()}`;

  if (wrongAnswer && wrongAnswer.trim()) {
    const sig = detectErrorSignature(originalExpression, wrongAnswer, originNodeId);
    if (sig) {
      const stack = buildRepairStack(
        originNodeId,
        originalExpression,
        originalExpectedAnswer,
        sig.targetNode,
        sig.widgetPayload,
        sig.repairExpression,
        sig.repairExpected
      );
      return {
        id,
        originNodeId,
        originalExpression,
        originalKatex: formatKatex(originalExpression),
        originalExpectedAnswer,
        originalWrongAnswer: wrongAnswer,
        stage: 'root_found',
        noiseStripUsed: false,
        matchedSignature: sig.signature,
        signatureMessage: sig.message,
        descentTrace: [
          {
            nodeId: originNodeId,
            probeExpression: originalExpression,
            probeKatex: formatKatex(originalExpression),
            expectedAnswer: originalExpectedAnswer,
            userAnswer: wrongAnswer,
            status: 'failed',
            signature: sig.signature,
            note: sig.label,
          },
        ],
        greenFloorNodeId: null,
        rootWeaknessNodeId: sig.targetNode,
        repairStack: stack,
        activeRungIndex: 0,
      };
    }
  }

  const stripped = getNoiseStripProbe(originalExpression, originNodeId);
  if (stripped) {
    return {
      id,
      originNodeId,
      originalExpression,
      originalKatex: formatKatex(originalExpression),
      originalExpectedAnswer,
      originalWrongAnswer: wrongAnswer,
      stage: 'noise_strip',
      noiseStripUsed: true,
      strippedExpression: stripped.expression,
      matchedSignature: null,
      signatureMessage: null,
      descentTrace: [
        {
          nodeId: originNodeId,
          probeExpression: stripped.expression,
          probeKatex: stripped.katex ?? formatKatex(stripped.expression),
          expectedAnswer: stripped.expected,
          status: 'testing',
          note: 'Core probe without outer clutter.',
        },
      ],
      greenFloorNodeId: null,
      rootWeaknessNodeId: null,
      repairStack: [],
      activeRungIndex: 0,
    };
  }

  const lower = getImmediateLowerNode(originNodeId);
  if (!lower) {
    const stack = buildRepairStack(originNodeId, originalExpression, originalExpectedAnswer, originNodeId);
    return {
      id,
      originNodeId,
      originalExpression,
      originalKatex: formatKatex(originalExpression),
      originalExpectedAnswer,
      originalWrongAnswer: wrongAnswer,
      stage: 'root_found',
      noiseStripUsed: false,
      matchedSignature: null,
      signatureMessage: 'At the 1 + 1 floor — rebuilding directly.',
      descentTrace: [],
      greenFloorNodeId: null,
      rootWeaknessNodeId: originNodeId,
      repairStack: stack,
      activeRungIndex: 0,
    };
  }

  const lowerProbe = getProbeForNode(lower);
  return {
    id,
    originNodeId,
    originalExpression,
    originalKatex: formatKatex(originalExpression),
    originalExpectedAnswer,
    originalWrongAnswer: wrongAnswer,
    stage: 'descending',
    noiseStripUsed: false,
    matchedSignature: null,
    signatureMessage: null,
    descentTrace: [
      {
        nodeId: originNodeId,
        probeExpression: originalExpression,
        probeKatex: formatKatex(originalExpression),
        expectedAnswer: originalExpectedAnswer,
        userAnswer: wrongAnswer,
        status: 'failed',
      },
      {
        nodeId: lower,
        probeExpression: lowerProbe.expression,
        probeKatex: lowerProbe.katex ?? formatKatex(lowerProbe.expression),
        expectedAnswer: lowerProbe.expected,
        status: 'testing',
      },
    ],
    greenFloorNodeId: null,
    rootWeaknessNodeId: null,
    repairStack: [],
    activeRungIndex: 0,
  };
}

export function startDropOneLevel(
  currentNodeId: PlayableNodeId,
  originalExpression?: string,
  originalExpectedAnswer?: string
): DiagnosticSession {
  const lower = getImmediateLowerNode(currentNodeId) ?? 'unit-floor';
  const currentProbe = getProbeForNode(currentNodeId);
  const expr = originalExpression ?? currentProbe.expression;
  const expected = originalExpectedAnswer ?? currentProbe.expected;
  const lowerProbe = getProbeForNode(lower);

  const stack = buildRepairStack(
    currentNodeId,
    expr,
    expected,
    lower,
    lowerProbe.widgetPayload,
    lowerProbe.expression,
    lowerProbe.expected
  );

  return {
    id: `drop-${Date.now()}`,
    originNodeId: currentNodeId,
    originalExpression: expr,
    originalKatex: currentProbe.katex && !originalExpression ? currentProbe.katex : formatKatex(expr),
    originalExpectedAnswer: expected,
    stage: 'repairing',
    noiseStripUsed: false,
    matchedSignature: null,
    signatureMessage: `Dropped down 1 level to ${getSkillNode(lower).shortTitle}.`,
    descentTrace: [
      {
        nodeId: currentNodeId,
        probeExpression: expr,
        probeKatex: currentProbe.katex && !originalExpression ? currentProbe.katex : formatKatex(expr),
        expectedAnswer: expected,
        status: 'failed',
      },
      {
        nodeId: lower,
        probeExpression: lowerProbe.expression,
        probeKatex: lowerProbe.katex ?? formatKatex(lowerProbe.expression),
        expectedAnswer: lowerProbe.expected,
        status: 'testing',
      },
    ],
    greenFloorNodeId: null,
    rootWeaknessNodeId: lower,
    repairStack: stack,
    activeRungIndex: 0,
  };
}

export function submitDiagnosticProbeAnswer(
  session: DiagnosticSession,
  userAnswer: string
): DiagnosticSession {
  const trace = [...session.descentTrace];
  const activeIdx = trace.findIndex((t) => t.status === 'testing');
  if (activeIdx === -1) return session;

  const active = trace[activeIdx];
  const passed = answersEqual(userAnswer, active.expectedAnswer);
  const sig = !passed ? detectErrorSignature(active.probeExpression, userAnswer, active.nodeId) : null;

  trace[activeIdx] = {
    ...active,
    userAnswer,
    status: passed ? 'passed' : 'failed',
    signature: sig?.signature,
    note: sig?.label ?? active.note,
  };

  if (session.stage === 'noise_strip') {
    if (passed) {
      const stack = buildRepairStack(
        session.originNodeId,
        session.originalExpression,
        session.originalExpectedAnswer,
        session.originNodeId
      );
      return {
        ...session,
        stage: 'root_found',
        descentTrace: trace,
        greenFloorNodeId: active.nodeId,
        rootWeaknessNodeId: session.originNodeId,
        signatureMessage: 'Core rule passed — only the outer bracket clutter tripped you.',
        repairStack: stack,
        activeRungIndex: 0,
      };
    }

    if (sig) {
      const stack = buildRepairStack(
        session.originNodeId,
        session.originalExpression,
        session.originalExpectedAnswer,
        sig.targetNode,
        sig.widgetPayload,
        sig.repairExpression,
        sig.repairExpected
      );
      return {
        ...session,
        stage: 'root_found',
        descentTrace: trace,
        matchedSignature: sig.signature,
        signatureMessage: sig.message,
        rootWeaknessNodeId: sig.targetNode,
        repairStack: stack,
        activeRungIndex: 0,
      };
    }

    const nextLower = getImmediateLowerNode(session.originNodeId);
    if (!nextLower) {
      const stack = buildRepairStack(session.originNodeId, session.originalExpression, session.originalExpectedAnswer, session.originNodeId);
      return {
        ...session,
        stage: 'root_found',
        descentTrace: trace,
        rootWeaknessNodeId: session.originNodeId,
        repairStack: stack,
        activeRungIndex: 0,
      };
    }
    const lowerProbe = getProbeForNode(nextLower);
    trace.push({
      nodeId: nextLower,
      probeExpression: lowerProbe.expression,
      probeKatex: lowerProbe.katex ?? formatKatex(lowerProbe.expression),
      expectedAnswer: lowerProbe.expected,
      status: 'testing',
    });
    return {
      ...session,
      stage: 'descending',
      descentTrace: trace,
    };
  }

  // First Green Floor Rule
  if (passed) {
    const failedAbove = [...trace]
      .slice(0, activeIdx)
      .reverse()
      .find((entry) => entry.status === 'failed');
    const rootNode = failedAbove?.nodeId ?? session.originNodeId;
    const stack = buildRepairStack(
      session.originNodeId,
      session.originalExpression,
      session.originalExpectedAnswer,
      rootNode
    );
    return {
      ...session,
      stage: 'root_found',
      descentTrace: trace,
      greenFloorNodeId: active.nodeId,
      rootWeaknessNodeId: rootNode,
      signatureMessage: `First Green Floor hit at ${getSkillNode(active.nodeId).shortTitle} (✓). Exact root gap: ${getSkillNode(rootNode).shortTitle}.`,
      repairStack: stack,
      activeRungIndex: 0,
    };
  }

  if (sig && !sig.skipDrop && sig.targetNode !== active.nodeId) {
    const stack = buildRepairStack(
      session.originNodeId,
      session.originalExpression,
      session.originalExpectedAnswer,
      sig.targetNode,
      sig.widgetPayload,
      sig.repairExpression,
      sig.repairExpected
    );
    return {
      ...session,
      stage: 'root_found',
      descentTrace: trace,
      matchedSignature: sig.signature,
      signatureMessage: sig.message,
      rootWeaknessNodeId: sig.targetNode,
      repairStack: stack,
      activeRungIndex: 0,
    };
  }

  const nextLower = getImmediateLowerNode(active.nodeId);
  if (!nextLower) {
    const stack = buildRepairStack(
      session.originNodeId,
      session.originalExpression,
      session.originalExpectedAnswer,
      active.nodeId
    );
    return {
      ...session,
      stage: 'root_found',
      descentTrace: trace,
      greenFloorNodeId: null,
      rootWeaknessNodeId: active.nodeId,
      signatureMessage: 'Reached the 1 + 1 floor — rebuilding upward from physical units.',
      repairStack: stack,
      activeRungIndex: 0,
    };
  }

  const lowerProbe = getProbeForNode(nextLower);
  trace.push({
    nodeId: nextLower,
    probeExpression: lowerProbe.expression,
    probeKatex: lowerProbe.katex ?? formatKatex(lowerProbe.expression),
    expectedAnswer: lowerProbe.expected,
    status: 'testing',
  });
  return {
    ...session,
    stage: 'descending',
    descentTrace: trace,
  };
}

export function beginRepairStack(session: DiagnosticSession): DiagnosticSession {
  return {
    ...session,
    stage: 'repairing',
    activeRungIndex: 0,
  };
}

export function completeCurrentRepairRung(session: DiagnosticSession): DiagnosticSession {
  const stack = session.repairStack.map((r, i) =>
    i === session.activeRungIndex ? { ...r, completed: true } : r
  );
  const nextIdx = session.activeRungIndex + 1;
  if (nextIdx >= stack.length) {
    return {
      ...session,
      stage: 'resolved',
      repairStack: stack,
      activeRungIndex: stack.length - 1,
    };
  }
  return {
    ...session,
    stage: 'climbing',
    repairStack: stack,
    activeRungIndex: nextIdx,
  };
}
