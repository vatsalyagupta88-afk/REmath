import { evaluate } from 'mathjs';
import type { DrillLevel, DrillQuestion, PlayableNodeId } from '../types/curriculum';
import { buildNcertQuestion } from './ncertGenerators';

let qCounter = 1;
function nextId(prefix: string): string {
  qCounter += 1;
  return `${prefix}-${qCounter}`;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[randInt(0, items.length - 1)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function normalizeMathExpression(expr: string): string {
  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/%/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatKatex(expr: string): string {
  return expr
    .replace(/\*/g, '\\times ')
    .replace(/\//g, '\\div ')
    .replace(/−/g, '-');
}

export function safeEvaluate(expr: string): number {
  const normalized = normalizeMathExpression(expr);
  const val = evaluate(normalized);
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new Error(`Expression did not evaluate to a finite number: ${expr}`);
  }
  return Math.round(val * 1e9) / 1e9;
}

export function answersEqual(userInput: string, expected: string): boolean {
  const cleanedUser = normalizeMathExpression(userInput).replace(/\s/g, '');
  const cleanedExpected = normalizeMathExpression(expected).replace(/\s/g, '');
  if (!cleanedUser) return false;
  if (cleanedUser === cleanedExpected) return true;
  try {
    const u = safeEvaluate(cleanedUser);
    const e = safeEvaluate(cleanedExpected);
    return Math.abs(u - e) < 1e-4;
  } catch {
    return false;
  }
}

export function buildQuestion(
  nodeId: PlayableNodeId,
  level: DrillLevel,
  options?: { templateId?: string; excludeExpr?: string; twist?: boolean }
): DrillQuestion {
  const maxTries = 14;
  for (let i = 0; i < maxTries; i++) {
    const q = createCandidate(nodeId, level, options?.templateId, Boolean(options?.twist));
    if (!options?.excludeExpr || normalizeMathExpression(q.expression) !== normalizeMathExpression(options.excludeExpr)) {
      return q;
    }
  }
  return createCandidate(nodeId, level, options?.templateId, Boolean(options?.twist));
}

export function generateIsomorphicTwin(previous: DrillQuestion): DrillQuestion {
  return buildQuestion(previous.nodeId, previous.level, {
    templateId: previous.templateId,
    excludeExpr: previous.expression,
  });
}

function createCandidate(
  nodeId: PlayableNodeId,
  level: DrillLevel,
  forcedTemplate?: string,
  twist = false
): DrillQuestion {
  const ncertQ = buildNcertQuestion(nodeId, level, forcedTemplate, twist);
  if (ncertQ) return ncertQ;

  // 1. UNIT FLOOR & MENTAL COMPLEMENTS
  if (nodeId === 'unit-floor') {
    const templates =
      level === 0
        ? ['uf-core', 'uf-chain3']
        : level === 1
        ? ['uf-comp100', 'uf-near-hundred']
        : ['uf-cancel-chain', 'uf-missing-comp'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'uf-core') {
      const a = randInt(2, 8);
      const b = randInt(2, 7);
      const ans = a + b;
      return {
        id: nextId('uf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${a} + ${b}`,
        katex: `${a} + ${b}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} + ${10 - a} = 10`, note: a + b > 10 ? `Bridge to 10 first (+${10 - a}).` : `Start at ${a}.` },
          { tex: `${a} + ${b} = ${ans}`, note: `Land at ${ans}.` },
        ],
        nudge1Cue: `Count spaces jumped forward from ${a}, not the starting tick.`,
        nudge2Breakpoint: a + b > 10 ? `Add ${10 - a} to hit 10, then add the remaining ${b - (10 - a)}.` : `Take ${b} unit steps right from ${a}.`,
        knownTraps: {
          [String(ans - 1)]: {
            signature: 'unit_count_off',
            targetNode: 'unit-floor',
            explanation: 'Off by 1 (counted the starting position as jump 1).',
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'uf-chain3') {
      const a = randInt(12, 24);
      const b = randInt(5, 9);
      const c = randInt(6, 11);
      const expr = `${a} - ${b} + ${c}`;
      const ans = a - b + c;
      return {
        id: nextId('uf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: expr,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} - ${b} = ${a - b}`, note: 'Step left first.' },
          { tex: `${a - b} + ${c} = ${ans}`, note: 'Step right from the intermediate value.' },
        ],
        nudge1Cue: `Evaluate left-to-right: (${a} − ${b}) first, then + ${c}.`,
        nudge2Breakpoint: `${a} − ${b} = ${a - b}. Now add ${c}.`,
        knownTraps: {
          [String(a - (b + c))]: {
            signature: 'grouped_sub_add',
            targetNode: 'number-line',
            explanation: `Grouped ${b} + ${c} inside the subtraction.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'uf-comp100') {
      const base = pick([100, 1000]);
      const sub = base === 100 ? randInt(23, 87) : randInt(134, 867);
      if (sub % 10 === 0) return createCandidate(nodeId, level, tpl, twist);
      const ans = base - sub;
      return {
        id: nextId('uf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `${base} - ${sub}`,
        katex: `${base} - ${sub}`,
        expectedAnswer: String(ans),
        steps: [
          {
            tex: base === 100 ? `(99 - ${sub}) + 1` : `(999 - ${sub}) + 1`,
            note: 'All digits from 9, last digit from 10 — zero borrowing errors.',
          },
          { tex: `= ${ans}`, note: `Exact complement to ${base}.` },
        ],
        nudge1Cue: 'Watch the middle/tens borrow — the digits before the ones place must sum to 9, not 10.',
        nudge2Breakpoint: `Split ${base} into ${base - 1} + 1: compute (${base - 1} − ${sub}) + 1.`,
        knownTraps: {
          [String(ans + 10)]: {
            signature: 'unit_count_off',
            targetNode: 'unit-floor',
            explanation: 'Forgot the borrow from the tens column (off by 10).',
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'uf-near-hundred') {
      const hundreds = randInt(2, 6) * 100;
      const offset = randInt(2, 4);
      const near = hundreds - offset;
      const add = randInt(36, 88);
      const ans = near + add;
      return {
        id: nextId('uf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${near} + ${add}`,
        katex: `${near} + ${add}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${near} + ${offset}) + (${add} - ${offset})`, note: `Shift ${offset} units to round ${near} up to ${hundreds}.` },
          { tex: `${hundreds} + ${add - offset} = ${ans}`, note: 'Instant sum without carrying.' },
        ],
        nudge1Cue: `${near} is just ${offset} shy of ${hundreds} — borrow ${offset} from ${add}.`,
        nudge2Breakpoint: `Rewrite as ${hundreds} + (${add} − ${offset}).`,
        knownTraps: {
          [String(hundreds + add + offset)]: {
            signature: 'sign_direction_confusion',
            targetNode: 'unit-floor',
            explanation: `Added ${offset} to both numbers instead of compensating.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'uf-cancel-chain') {
      const anchor = randInt(37, 89);
      const a = randInt(24, 65);
      const b = randInt(15, 45);
      const expr = `${anchor} + ${a} - ${anchor} + ${b}`;
      const ans = a + b;
      return {
        id: nextId('uf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: expr,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${anchor} - ${anchor}) + ${a} + ${b}`, note: 'Pair opposite terms before grinding arithmetic.' },
          { tex: `${a} + ${b} = ${ans}`, note: 'Only one clean sum remains.' },
        ],
        nudge1Cue: 'Scan the whole line before adding left-to-right — two terms cancel outright.',
        nudge2Breakpoint: `+${anchor} and −${anchor} sum to 0, leaving ${a} + ${b}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // uf-missing-comp
    const start = randInt(140, 260);
    const bonus = randInt(25, 55);
    const miss = randInt(45, 95);
    const target = start - miss + bonus;
    return {
      id: nextId('uf'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Find the missing value:',
      expression: `${start} + ${bonus} - ${target}`,
      katex: `${start} - \\square + ${bonus} = ${target}`,
      expectedAnswer: String(miss),
      steps: [
        { tex: `${start + bonus} - \\square = ${target}`, note: `Combine known positives: ${start} + ${bonus} = ${start + bonus}.` },
        { tex: `\\square = ${start + bonus} - ${target} = ${miss}`, note: 'Measure the drop to the target.' },
      ],
      nudge1Cue: `Combine ${start} + ${bonus} first so only one subtraction remains.`,
      nudge2Breakpoint: `${start + bonus} − □ = ${target} means □ = ${start + bonus} − ${target}.`,
      knownTraps: {
        [String(start - bonus - target)]: {
          signature: 'grouped_sub_add',
          targetNode: 'number-line',
          explanation: `Subtracted ${bonus} from ${start} instead of adding it.`,
        },
      },
      isTwist: true,
    };
  }

  // 2. SIGNED NUMBERS & NUMBER LINE
  if (nodeId === 'number-line') {
    const templates =
      level === 0
        ? ['nl-cross-zero', 'nl-neg-add']
        : level === 1
        ? ['nl-double-neg', 'nl-four-chain']
        : ['nl-missing-signed', 'nl-abs-dist'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'nl-cross-zero') {
      const a = randInt(4, 14);
      const b = a + randInt(5, 16);
      const expr = `${a} - ${b}`;
      const ans = a - b;
      return {
        id: nextId('nl'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: expr,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} - ${a} = 0`, note: `First ${a} steps left reach 0.` },
          { tex: `0 - ${b - a} = ${ans}`, note: `${b - a} steps left past zero give ${ans}.` },
        ],
        nudge1Cue: `You are moving ${b} units left from +${a}, which crosses 0 into negatives.`,
        nudge2Breakpoint: `Magnitude beyond zero is ${b} − ${a} = ${b - a}, with a negative sign.`,
        knownTraps: {
          [String(b - a)]: {
            signature: 'flipped_subtraction',
            targetNode: 'number-line',
            explanation: `Computed ${b} − ${a} and dropped the negative sign.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'nl-neg-add') {
      const a = randInt(8, 22);
      const b = randInt(5, 25);
      if (a === b) return createCandidate(nodeId, level, tpl, twist);
      const expr = `-${a} + ${b}`;
      const ans = -a + b;
      return {
        id: nextId('nl'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: expr,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Start at } -${a},\\text{ move right } +${b}`, note: 'Opposite signs compete — take the difference of magnitudes.' },
          { tex: `${b > a ? '+' : '-'}(|${b} - ${a}|) = ${ans}`, note: `Larger magnitude (${Math.max(a, b)}) sets the sign.` },
        ],
        nudge1Cue: `Start at −${a} and walk RIGHT by ${b} units (toward zero, not further left).`,
        nudge2Breakpoint: `Compare distances from zero: ${b} right vs ${a} left.`,
        knownTraps: {
          [String(-(a + b))]: {
            signature: 'sign_direction_confusion',
            targetNode: 'number-line',
            explanation: `Added magnitudes as −(${a} + ${b}) instead of walking right from −${a}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'nl-double-neg') {
      const a = randInt(7, 19);
      const b = randInt(9, 24);
      const c = randInt(4, 14);
      const expr = `-${a} - (-${b}) - ${c}`;
      const ans = -a + b - c;
      return {
        id: nextId('nl'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `-${a} - (-${b}) - ${c}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `-${a} + ${b} - ${c}`, note: `Subtracting −${b} reverses direction to +${b}.` },
          { tex: `${-a + b} - ${c} = ${ans}`, note: 'Complete the final shift left.' },
        ],
        nudge1Cue: `Removing a debt of ${b} (−(−${b})) moves you RIGHT by +${b}.`,
        nudge2Breakpoint: `Rewrite −(−${b}) as +${b}: compute −${a} + ${b} − ${c}.`,
        knownTraps: {
          [String(-a - b - c)]: {
            signature: 'sign_direction_confusion',
            targetNode: 'number-line',
            explanation: `Treated −(−${b}) as −${b} instead of +${b}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'nl-four-chain') {
      const a = randInt(14, 28);
      const b = randInt(18, 32);
      const c = randInt(7, 16);
      const d = randInt(5, 15);
      const expr = `${a} - ${b} + ${c} - ${d}`;
      const ans = a - b + c - d;
      return {
        id: nextId('nl'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: expr,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${a} + ${c}) - (${b} + ${d})`, note: 'Group all right-jumps (+) and all left-jumps (−).' },
          { tex: `${a + c} - ${b + d} = ${ans}`, note: 'Single clean comparison.' },
        ],
        nudge1Cue: 'Glue each sign to the number after it: sum positives together and negatives together.',
        nudge2Breakpoint: `Positives: ${a} + ${c} = ${a + c}. Negatives: −${b} − ${d} = −${b + d}.`,
        knownTraps: {
          [String(a - (b + c) - d)]: {
            signature: 'grouped_sub_add',
            targetNode: 'number-line',
            explanation: `Pulled +${c} inside the subtraction after ${b}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'nl-abs-dist') {
      const a = randInt(8, 19);
      const b = randInt(6, 17);
      const c = randInt(10, 22);
      const dist = a + b;
      const ans = dist - c;
      return {
        id: nextId('nl'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `abs(-${a} - ${b}) - ${c}`,
        katex: `|-${a} - ${b}| - ${c}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `|-${a + b}| - ${c} = ${dist} - ${c}`, note: 'Absolute value measures non-negative distance from 0.' },
          { tex: `${dist} - ${c} = ${ans}`, note: 'Now subtract outside the bars.' },
        ],
        nudge1Cue: `Compute inside the bars first: −${a} − ${b} = −${dist}, then take its positive magnitude.`,
        nudge2Breakpoint: `|−${dist}| = ${dist}. Finish with ${dist} − ${c}.`,
        knownTraps: {
          [String(Math.abs(a - b) - c)]: {
            signature: 'sign_direction_confusion',
            targetNode: 'number-line',
            explanation: `Computed |−${a} + ${b}| instead of |−${a} − ${b}|.`,
          },
        },
        isTwist: twist,
      };
    }

    // nl-missing-signed
    const a = randInt(6, 15);
    const target = randInt(3, 12);
    const miss = -(a + target);
    return {
      id: nextId('nl'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Find the signed value in the box:',
      expression: `-${a} - ${target}`,
      katex: `-${a} - (\\square) = ${target}`,
      expectedAnswer: String(miss),
      steps: [
        { tex: `-(\\square) = ${target} + ${a} = ${a + target}`, note: `Moving from −${a} up to +${target} requires +${a + target}.` },
        { tex: `\\square = ${miss}`, note: `Subtracting (${miss}) produces +${a + target}.` },
      ],
      nudge1Cue: `Look at the minus sign in front of the box: to move right from −${a} to +${target}, what sign must □ have?`,
      nudge2Breakpoint: `−${a} + ${a + target} = ${target}, so −(□) = +${a + target}.`,
      knownTraps: {
        [String(a + target)]: {
          signature: 'sign_direction_confusion',
          targetNode: 'number-line',
          explanation: 'Found the right magnitude, but missed the minus sign before the box.',
        },
      },
      isTwist: true,
    };
  }

  // 3. MULTIPLICATION & FACTORING
  if (nodeId === 'multiplication') {
    const templates =
      level === 0
        ? ['mul-split-2d', 'mul-near-20']
        : level === 1
        ? ['mul-25-trick', 'mul-halve-double']
        : ['mul-common-factor', 'mul-diff-squares', 'mul-missing-factor'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'mul-split-2d') {
      const a = randInt(6, 9);
      const b = randInt(13, 18);
      const ans = a * b;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${a} * ${b}`,
        katex: `${a} \\times ${b}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a}(10 + ${b - 10}) = ${a * 10} + ${a * (b - 10)}`, note: 'Partition into tens and ones.' },
          { tex: `= ${ans}`, note: 'Add both sub-areas.' },
        ],
        nudge1Cue: `Split ${b} into 10 + ${b - 10} and scale both parts by ${a}.`,
        nudge2Breakpoint: `${a} × 10 = ${a * 10} and ${a} × ${b - 10} = ${a * (b - 10)}.`,
        knownTraps: {
          [String(a * 10 + (b - 10))]: {
            signature: 'distributive_partial_only',
            targetNode: 'multiplication',
            explanation: `Forgot to multiply ${b - 10} by ${a}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'mul-near-20') {
      const near = pick([19, 29, 39, 49]);
      const ceil = near + 1;
      const k = randInt(6, 14);
      const ans = near * k;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `${near} * ${k}`,
        katex: `${near} \\times ${k}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${ceil} - 1) \\times ${k} = ${ceil * k} - ${k}`, note: `Round ${near} up to ${ceil}, then shave off one ${k}.` },
          { tex: `= ${ans}`, note: 'Zero column-multiplication needed.' },
        ],
        nudge1Cue: `Think of ${near} as (${ceil} − 1) rather than multiplying digit-by-digit.`,
        nudge2Breakpoint: `${ceil} × ${k} = ${ceil * k}. Subtract ${k} once.`,
        knownTraps: {
          [String(ceil * k - 1)]: {
            signature: 'distributive_partial_only',
            targetNode: 'multiplication',
            explanation: `Subtracted 1 instead of 1 × ${k}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'mul-25-trick') {
      const q = randInt(6, 24);
      const fourMult = q * 4;
      const ans = 25 * fourMult;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `25 * ${fourMult}`,
        katex: `25 \\times ${fourMult}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `25 \\times (4 \\times ${q}) = (25 \\times 4) \\times ${q}`, note: 'Peel a factor of 4 to pair with 25 = 100.' },
          { tex: `100 \\times ${q} = ${ans}`, note: 'Instant multiplication by 100.' },
        ],
        nudge1Cue: `25 × 4 = 100. Factor 4 out of ${fourMult}!`,
        nudge2Breakpoint: `${fourMult} ÷ 4 = ${q}, so 25 × ${fourMult} = 100 × ${q}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'mul-halve-double') {
      const odd5 = pick([15, 35, 45]);
      const halfK = randInt(6, 16);
      const even = halfK * 2;
      const ans = odd5 * even;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${odd5} * ${even}`,
        katex: `${odd5} \\times ${even}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${odd5} \\times 2) \\times (${even} \\div 2) = ${odd5 * 2} \\times ${halfK}`, note: 'Double the 5-ending factor and halve the even factor.' },
          { tex: `= ${ans}`, note: 'Clean tens multiplication.' },
        ],
        nudge1Cue: `Double ${odd5} to ${odd5 * 2} and halve ${even} to ${halfK} — the rectangle's area stays identical.`,
        nudge2Breakpoint: `Compute ${odd5 * 2} × ${halfK}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'mul-common-factor') {
      const common = randInt(17, 47);
      const p1 = pick([13, 14, 16, 17, 18]);
      const targetSum = pick([20, 30, 100]);
      const p2 = targetSum - p1;
      const expr = `${common} * ${p1} + ${common} * ${p2}`;
      const ans = common * targetSum;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate without grinding both products:',
        expression: expr,
        katex: `${common} \\times ${p1} + ${common} \\times ${p2}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${common} \\times (${p1} + ${p2})`, note: 'Join the two rectangles along their shared height.' },
          { tex: `${common} \\times ${targetSum} = ${ans}`, note: 'Multiply once by a clean round number.' },
        ],
        nudge1Cue: `Both terms share ${common} — factor it out instead of multiplying twice.`,
        nudge2Breakpoint: `${p1} + ${p2} = ${targetSum}. Now multiply ${common} × ${targetSum}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'mul-diff-squares') {
      const mid = pick([30, 40, 50, 60, 100]);
      const d = randInt(2, 6);
      const a = mid + d;
      const b = mid - d;
      const ans = a * b;
      return {
        id: nextId('mul'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `${a} * ${b}`,
        katex: `${a} \\times ${b}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${mid} + ${d})(${mid} - ${d}) = ${mid}^2 - ${d}^2`, note: `Symmetric around ${mid}.` },
          { tex: `${mid * mid} - ${d * d} = ${ans}`, note: 'Subtract the tiny corner square.' },
        ],
        nudge1Cue: `Notice ${a} and ${b} sit symmetrically ±${d} around ${mid}.`,
        nudge2Breakpoint: `Use (${mid} + ${d})(${mid} − ${d}) = ${mid * mid} − ${d * d}.`,
        knownTraps: {
          [String(mid * mid)]: {
            signature: 'distributive_partial_only',
            targetNode: 'multiplication',
            explanation: `Averaged to ${mid}² = ${mid * mid} and forgot to subtract ${d}² = ${d * d}.`,
          },
        },
        isTwist: twist,
      };
    }

    // mul-missing-factor
    const factor = randInt(12, 18);
    const miss = randInt(13, 19);
    const prod = factor * miss;
    return {
      id: nextId('mul'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Find the missing factor:',
      expression: `${prod} / ${factor}`,
      katex: `${factor} \\times \\square = ${prod}`,
      expectedAnswer: String(miss),
      steps: [
        { tex: `${factor} \\times 10 = ${factor * 10}`, note: `Peel off 10 columns (${prod} − ${factor * 10} = ${prod - factor * 10} left).` },
        { tex: `10 + ${(prod - factor * 10) / factor} = ${miss}`, note: `Divide remainder ${prod - factor * 10} by ${factor}.` },
      ],
      nudge1Cue: `Subtract ${factor} × 10 = ${factor * 10} from ${prod} first.`,
      nudge2Breakpoint: `Remaining area is ${prod - factor * 10}. How many ${factor}s fit in ${prod - factor * 10}?`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 4. BODMAS & ORDER OF OPERATIONS
  if (nodeId === 'bodmas') {
    const templates =
      level === 0
        ? ['b-sub-mul', 'b-div-mul-tie']
        : level === 1
        ? ['b-power-bracket', 'b-ambiguous-aptitude', 'b-neg-div']
        : ['b-missing-nested', 'b-fraction-bar'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'b-sub-mul') {
      const a = randInt(18, 42);
      const b = randInt(3, 7);
      const c = randInt(4, 8);
      const expr = `${a} - ${b} * ${c}`;
      const ans = a - b * c;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `${a} - ${b} \\times ${c}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${b} \\times ${c} = ${b * c}`, note: 'Collapse the product first.' },
          { tex: `${a} - ${b * c} = ${ans}`, note: 'Complete the subtraction.' },
        ],
        nudge1Cue: `${b} × ${c} is bound as a single term — do not subtract ${b} from ${a} first.`,
        nudge2Breakpoint: `Replace ${b} × ${c} with ${b * c}, then compute ${a} − ${b * c}.`,
        knownTraps: {
          [String((a - b) * c)]: {
            signature: 'left_to_right_trap',
            targetNode: 'bodmas',
            explanation: `Subtracted ${a} − ${b} before multiplying by ${c}.`,
            skipDrop: true,
          },
          [String(a - (b + c))]: {
            signature: 'mul_as_add',
            targetNode: 'multiplication',
            explanation: `Computed ${b} × ${c} as ${b} + ${c}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'b-div-mul-tie') {
      const q = randInt(3, 8);
      const d = randInt(3, 7);
      const a = q * d;
      const m = randInt(2, 5);
      const tail = randInt(4, 15);
      const expr = `${a} / ${d} * ${m} - ${tail}`;
      const ans = q * m - tail;
      const wrongMD = Math.round((a / (d * m) - tail) * 100) / 100;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `${a} \\div ${d} \\times ${m} - ${tail}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} \\div ${d} = ${q}`, note: '÷ and × share equal rank — resolve left-to-right.' },
          { tex: `${q} \\times ${m} - ${tail} = ${q * m} - ${tail} = ${ans}`, note: 'Scale, then subtract.' },
        ],
        nudge1Cue: 'Multiplication does NOT outrank division — resolve equal-tier ÷ and × left-to-right.',
        nudge2Breakpoint: `${a} ÷ ${d} = ${q} comes first, then ${q} × ${m} − ${tail}.`,
        knownTraps: {
          [String(wrongMD)]: {
            signature: 'div_mul_order_trap',
            targetNode: 'bodmas',
            explanation: `Multiplied ${d} × ${m} before dividing ${a}.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'b-power-bracket') {
      const hi = randInt(6, 10);
      const lo = hi - randInt(2, 4);
      const diff = hi - lo;
      const k = randInt(2, 4);
      const base = randInt(25, 65);
      const expr = `${base} - ${k} * (${hi} - ${lo}) ^ 2`;
      const ans = base - k * diff * diff;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `${base} - ${k}(${hi} - ${lo})^2`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${hi} - ${lo})^2 = ${diff}^2 = ${diff * diff}`, note: 'Bracket first, then square BEFORE multiplying by ' + k + '.' },
          { tex: `${base} - ${k} \\times ${diff * diff} = ${base} - ${k * diff * diff} = ${ans}`, note: 'Scale, then subtract.' },
        ],
        nudge1Cue: `Exponents bind tighter than multiplication: square (${diff}) before multiplying by ${k}.`,
        nudge2Breakpoint: `(${hi} − ${lo})² = ${diff * diff}. Multiply by ${k} (= ${k * diff * diff}), then subtract from ${base}.`,
        knownTraps: {
          [String(base - Math.pow(k * diff, 2))]: {
            signature: 'left_to_right_trap',
            targetNode: 'bodmas',
            explanation: `Multiplied ${k} × ${diff} before squaring — the exponent applies only to (${hi} − ${lo}).`,
            skipDrop: true,
          },
          [String((base - k) * diff * diff)]: {
            signature: 'left_to_right_trap',
            targetNode: 'bodmas',
            explanation: `Subtracted ${base} − ${k} first.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'b-ambiguous-aptitude') {
      const q = randInt(4, 9);
      const d = randInt(3, 6);
      const a = q * d;
      const hi = randInt(6, 11);
      const lo = hi - randInt(2, 4);
      const diff = hi - lo;
      const expr = `${a} / ${d} * (${hi} - ${lo})`;
      const ans = q * diff;
      const viralTrap = Math.round((a / (d * diff)) * 100) / 100;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `${a} \\div ${d} \\times (${hi} - ${lo})`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} \\div ${d} \\times ${diff}`, note: `Clearing (${hi} − ${lo}) leaves standard ÷ and × at equal rank.` },
          { tex: `${q} \\times ${diff} = ${ans}`, note: 'Left-to-right across ÷ and ×.' },
        ],
        nudge1Cue: `Once (${hi} − ${lo}) becomes ${diff}, ÷ and × sit at the same priority level.`,
        nudge2Breakpoint: `Compute (${a} ÷ ${d}) = ${q} first, then multiply by ${diff}.`,
        knownTraps: {
          [String(viralTrap)]: {
            signature: 'div_mul_order_trap',
            targetNode: 'bodmas',
            explanation: `Multiplied ${d} × ${diff} before dividing ${a}.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'b-neg-div') {
      const base = randInt(15, 35);
      const d = randInt(2, 5);
      const q = randInt(3, 6);
      const neg = d * q;
      const m = randInt(2, 4);
      const expr = `${base} - (-${neg}) / ${d} * ${m}`;
      const ans = base + q * m;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `${base} - (-${neg}) \\div ${d} \\times ${m}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(-${neg}) \\div ${d} \\times ${m} = -${q} \\times ${m} = -${q * m}`, note: 'Evaluate the ÷ and × term with its negative sign.' },
          { tex: `${base} - (-${q * m}) = ${base} + ${q * m} = ${ans}`, note: 'Subtracting a negative adds.' },
        ],
        nudge1Cue: `Evaluate (−${neg}) ÷ ${d} × ${m} completely before combining with ${base} − (...).`,
        nudge2Breakpoint: `(−${neg}) ÷ ${d} × ${m} = −${q * m}, so ${base} − (−${q * m}) = ${base} + ${q * m}.`,
        knownTraps: {
          [String(base - q * m)]: {
            signature: 'sign_direction_confusion',
            targetNode: 'number-line',
            explanation: 'Dropped one minus sign instead of canceling −(−...).',
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'b-fraction-bar') {
      const d = randInt(3, 5);
      const q = randInt(3, 6);
      const exp = pick([2, 3]);
      const denBase = 2;
      const denVal = Math.pow(denBase, exp);
      // Adjust topA so numVal is cleanly divisible by denVal
      const cleanNum = denVal * randInt(3, 7);
      const adjustedTopA = cleanNum + q;
      const expr = `(${adjustedTopA} - ${d * q} / ${d}) / (${denBase} ^ ${exp})`;
      const ans = cleanNum / denVal;
      return {
        id: nextId('b'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `\\frac{${adjustedTopA} - ${d * q} \\div ${d}}{${denBase}^${exp}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Numerator: } ${adjustedTopA} - ${q} = ${cleanNum}`, note: 'A fraction bar acts as implicit brackets around top and bottom.' },
          { tex: `\\frac{${cleanNum}}{${denVal}} = ${ans}`, note: `Divide by ${denBase}^${exp} = ${denVal}.` },
        ],
        nudge1Cue: 'A horizontal fraction bar groups the entire numerator and entire denominator separately.',
        nudge2Breakpoint: `Top = ${adjustedTopA} − (${d * q} ÷ ${d}) = ${cleanNum}; Bottom = ${denVal}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // b-missing-nested
    const k = randInt(3, 6);
    const offset = randInt(2, 5);
    const innerVal = randInt(3, 7);
    const miss = innerVal + offset;
    const start = k * innerVal + randInt(12, 30);
    const target = start - k * innerVal;
    return {
      id: nextId('b'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Solve for the missing number:',
      expression: `(${start} - ${target}) / ${k} + ${offset}`,
      katex: `${start} - ${k}(\\square - ${offset}) = ${target}`,
      expectedAnswer: String(miss),
      steps: [
        { tex: `${k}(\\square - ${offset}) = ${start} - ${target} = ${start - target}`, note: 'Isolate the entire scaled bracket as one chunk.' },
        { tex: `\\square - ${offset} = ${innerVal} \\implies \\square = ${miss}`, note: `Divide by ${k}, then add ${offset}.` },
      ],
      nudge1Cue: `Do not expand if you don't need to — ask what ${k}(□ − ${offset}) as a whole must equal.`,
      nudge2Breakpoint: `${start} − ${start - target} = ${target}, so (□ − ${offset}) = ${(start - target) / k}.`,
      knownTraps: {
        [String(innerVal - offset)]: {
          signature: 'sign_direction_confusion',
          targetNode: 'number-line',
          explanation: `Subtracted ${offset} at the end instead of adding ${offset}.`,
        },
      },
      isTwist: true,
    };
  }

  // 5. FRACTIONS
  if (nodeId === 'fractions-bar') {
    const templates =
      level === 0
        ? ['fr-add-decimal', 'fr-cross-cancel']
        : level === 1
        ? ['fr-divide', 'fr-of-total']
        : ['fr-continued', 'fr-missing-num'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'fr-add-decimal') {
      const pairs: [number, number, number, number][] = [
        [3, 4, 1, 2],
        [3, 5, 3, 10],
        [7, 8, 3, 8],
        [4, 5, 7, 10],
        [5, 4, 3, 4],
      ];
      const [n1, d1, n2, d2] = pick(pairs);
      const expr = `(${n1}/${d1}) + (${n2}/${d2})`;
      const ans = safeEvaluate(expr);
      return {
        id: nextId('fr'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate (fraction like a/b or exact decimal):',
        expression: expr,
        katex: `\\frac{${n1}}{${d1}} + \\frac{${n2}}{${d2}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Match slice denominator} \\to \\frac{${n1 * (Math.max(d1, d2) / d1)} + ${n2 * (Math.max(d1, d2) / d2)}}{${Math.max(d1, d2)}}`, note: 'Never add denominators directly.' },
          { tex: `= ${ans}`, note: 'Simplify.' },
        ],
        nudge1Cue: 'Slice both fractions to the same denominator before combining numerators.',
        nudge2Breakpoint: `Common denominator is ${Math.max(d1, d2)}.`,
        knownTraps: {
          [String(Math.round(((n1 + n2) / (d1 + d2)) * 1e6) / 1e6)]: {
            signature: 'fraction_add_denominators',
            targetNode: 'fractions-bar',
            explanation: 'Added numerators AND added denominators directly.',
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'fr-cross-cancel') {
      const a = randInt(2, 5);
      const b = randInt(3, 7);
      const k1 = randInt(2, 5);
      const k2 = randInt(2, 5);
      // (a*k1 / b*k2) * (b*k2 / a) = k1
      const n1 = a * k1;
      const d1 = b * k2;
      const n2 = b * k2;
      const d2 = a;
      const expr = `(${n1}/${d1}) * (${n2}/${d2})`;
      return {
        id: nextId('fr'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate by canceling common factors first:',
        expression: expr,
        katex: `\\frac{${n1}}{${d1}} \\times \\frac{${n2}}{${d2}}`,
        expectedAnswer: String(k1),
        steps: [
          { tex: `\\frac{${a} \\times ${k1}}{\\cancel{${d1}}} \\times \\frac{\\cancel{${n2}}}{${a}}`, note: 'Cancel diagonal common factors before multiplying.' },
          { tex: `\\frac{${a} \\times ${k1}}{${a}} = ${k1}`, note: 'Reduces straight to an integer.' },
        ],
        nudge1Cue: 'Look diagonally — never multiply huge numerators when factors cancel clean across.',
        nudge2Breakpoint: `${d1} cancels ${n2}, and ${n1} ÷ ${d2} = ${k1}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'fr-divide') {
      const k = randInt(2, 6);
      const num = randInt(2, 5);
      const den = randInt(3, 7);
      const n1 = num * k;
      const d1 = den;
      const n2 = num;
      const d2 = den * 2;
      const ans = k * 2;
      const expr = `(${n1}/${d1}) / (${n2}/${d2})`;
      return {
        id: nextId('fr'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: expr,
        katex: `\\frac{${n1}}{${d1}} \\div \\frac{${n2}}{${d2}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\frac{${n1}}{${d1}} \\times \\frac{${d2}}{${n2}}`, note: 'Dividing asks how many slices fit — multiply by the reciprocal.' },
          { tex: `(${n1} \\div ${n2}) \\times (${d2} \\div ${d1}) = ${k} \\times 2 = ${ans}`, note: 'Cross-cancel cleanly.' },
        ],
        nudge1Cue: `Flip the divisor (${n2}/${d2} → ${d2}/${n2}) and cross-cancel.`,
        nudge2Breakpoint: `(${n1}/${d1}) × (${d2}/${n2}) = (${n1}/${n2}) × (${d2}/${d1}).`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'fr-of-total') {
      const den1 = pick([3, 4, 5]);
      const den2 = pick([4, 5, 6]);
      const unit = randInt(3, 7);
      const total = den1 * den2 * unit;
      const rem1 = total - total / den1;
      const ans = rem1 - rem1 / den2;
      return {
        id: nextId('fr'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `A tank holds ${total} L. First 1/${den1} is drained, then 1/${den2} of the REMAINDER is drained. How many liters are left?`,
        expression: `${total} * (1 - 1/${den1}) * (1 - 1/${den2})`,
        katex: `${total} \\times \\frac{${den1 - 1}}{${den1}} \\times \\frac{${den2 - 1}}{${den2}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{After 1st drain: } ${total} \\times \\frac{${den1 - 1}}{${den1}} = ${rem1}`, note: `Keep ${den1 - 1}/${den1} of ${total}.` },
          { tex: `\\text{After 2nd drain: } ${rem1} \\times \\frac{${den2 - 1}}{${den2}} = ${ans}`, note: `Apply 1/${den2} to the remainder ${rem1}, not ${total}.` },
        ],
        nudge1Cue: 'Notice "of the remainder" — chain retention fractions instead of adding 1/' + den1 + ' + 1/' + den2 + '.',
        nudge2Breakpoint: `Remaining after step 1 is ${rem1} L. Now keep ${den2 - 1}/${den2} of ${rem1}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'fr-continued') {
      const n = randInt(2, 6);
      // (n + 1) / (1 + 1/n) = n
      const top = n + 1;
      const expr = `${top} / (1 + 1/${n})`;
      return {
        id: nextId('fr'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Simplify completely:',
        expression: expr,
        katex: `\\frac{${top}}{1 + \\frac{1}{${n}}}`,
        expectedAnswer: String(n),
        steps: [
          { tex: `1 + \\frac{1}{${n}} = \\frac{${n + 1}}{${n}}`, note: 'Collapse the bottom sum into a single fraction.' },
          { tex: `${top} \\div \\frac{${top}}{${n}} = ${top} \\times \\frac{${n}}{${top}} = ${n}`, note: 'Invert and cancel.' },
        ],
        nudge1Cue: `Rewrite the denominator 1 + 1/${n} as a single improper fraction first.`,
        nudge2Breakpoint: `Denominator = ${top}/${n}. Now compute ${top} ÷ (${top}/${n}).`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // fr-missing-num
    const den = 12;
    const addQuarter = randInt(1, 2); // 1/4 or 2/4
    const miss = randInt(2, 7);
    const totalNum = miss + addQuarter * 3;
    const g = gcd(totalNum, den);
    return {
      id: nextId('fr'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Find the missing numerator:',
      expression: `${totalNum} - ${addQuarter * 3}`,
      katex: `\\frac{\\square}{12} + \\frac{${addQuarter}}{4} = \\frac{${totalNum / g}}{${den / g}}`,
      expectedAnswer: String(miss),
      steps: [
        { tex: `\\frac{${addQuarter}}{4} = \\frac{${addQuarter * 3}}{12},\\quad \\frac{${totalNum / g}}{${den / g}} = \\frac{${totalNum}}{12}`, note: 'Convert every term to twelfths.' },
        { tex: `\\square = ${totalNum} - ${addQuarter * 3} = ${miss}`, note: 'Subtract numerators on the shared grid.' },
      ],
      nudge1Cue: 'Express every fraction over denominator 12 so the numerators compare directly.',
      nudge2Breakpoint: `${addQuarter}/4 = ${addQuarter * 3}/12 and the right side is ${totalNum}/12.`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 6. PERCENTAGES & RATIOS
  if (nodeId === 'ratios-percentages') {
    const templates =
      level === 0
        ? ['pct-clean', 'ratio-share']
        : level === 1
        ? ['pct-successive', 'pct-reverse-base']
        : ['pct-net-change', 'ratio-shift'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'pct-clean') {
      const pct = pick([15, 35, 45, 75]);
      const base = pick([160, 240, 320, 480]);
      const ans = (pct * base) / 100;
      return {
        id: nextId('pct'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `${pct} * ${base} / 100`,
        katex: `${pct}\\% \\text{ of } ${base}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `10\\% = ${base / 10},\\; 5\\% = ${base / 20}`, note: 'Anchor on 10% and 5% blocks.' },
          { tex: `${pct}\\% \\text{ of } ${base} = ${ans}`, note: 'Combine clean chunks.' },
        ],
        nudge1Cue: `Swap or split: 10% of ${base} is ${base / 10}, and 5% is half of that (${base / 20}).`,
        nudge2Breakpoint: `Build ${pct}% from multiples of 10% (${base / 10}) and 5% (${base / 20}).`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'ratio-share') {
      const r1 = randInt(2, 5);
      const r2 = randInt(3, 7);
      if (r1 === r2) return createCandidate(nodeId, level, tpl, twist);
      const unit = randInt(12, 30);
      const total = (r1 + r2) * unit;
      const larger = Math.max(r1, r2) * unit;
      return {
        id: nextId('pct'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `${total} is split in the ratio ${r1} : ${r2}. What is the LARGER share?`,
        expression: `${total} * ${Math.max(r1, r2)} / (${r1} + ${r2})`,
        katex: `\\text{Total } ${total},\\quad ${r1} : ${r2}`,
        expectedAnswer: String(larger),
        steps: [
          { tex: `${r1} + ${r2} = ${r1 + r2}\\text{ total parts} \\implies 1\\text{ part} = ${unit}`, note: 'Divide total by sum of ratio parts.' },
          { tex: `${Math.max(r1, r2)} \\times ${unit} = ${larger}`, note: 'Scale the larger part.' },
        ],
        nudge1Cue: `Count total parts (${r1} + ${r2} = ${r1 + r2}) before dividing ${total}.`,
        nudge2Breakpoint: `1 part = ${total} ÷ ${r1 + r2} = ${unit}. Multiply by ${Math.max(r1, r2)}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'pct-successive') {
      const p = pick([10, 20, 25, 30]);
      const base = pick([200, 400, 500, 1000]);
      const after1 = base * (1 + p / 100);
      const ans = after1 * (1 - p / 100);
      return {
        id: nextId('pct'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `A value of ${base} increases by ${p}%, then decreases by ${p}%. What is the final value?`,
        expression: `${base} * (1 + ${p}/100) * (1 - ${p}/100)`,
        katex: `${base} \\xrightarrow{+${p}\\%} \\cdot \\xrightarrow{-${p}\\%} ?`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${base} \\times ${1 + p / 100} = ${after1}`, note: `First +${p}% raises the base to ${after1}.` },
          { tex: `${after1} \\times ${1 - p / 100} = ${ans}`, note: `−${p}% applies to the larger ${after1}, so it drops below ${base}!` },
        ],
        nudge1Cue: `The second ${p}% cut applies to ${after1}, NOT to ${base} — they do not cancel back to ${base}!`,
        nudge2Breakpoint: `After +${p}% you have ${after1}. Subtract ${p}% of ${after1} (= ${(after1 * p) / 100}).`,
        knownTraps: {
          [String(base)]: {
            signature: 'percent_successive_add',
            targetNode: 'ratios-percentages',
            explanation: `Assumed +${p}% and −${p}% cancel to 0%, ignoring that −${p}% acts on a larger base.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'pct-reverse-base') {
      const disc = pick([15, 20, 25, 30]);
      const orig = randInt(3, 9) * 100;
      const sale = (orig * (100 - disc)) / 100;
      return {
        id: nextId('pct'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `After a ${disc}% discount, a monitor sells for ${sale}. What was the original price?`,
        expression: `${sale} / (1 - ${disc}/100)`,
        katex: `\\text{Original} \\times ${100 - disc}\\% = ${sale}`,
        expectedAnswer: String(orig),
        steps: [
          { tex: `${100 - disc}\\% \\text{ of Original} = ${sale}`, note: `${sale} represents ${100 - disc}% of the original base.` },
          { tex: `\\text{Original} = \\frac{${sale}}{${(100 - disc) / 100}} = ${orig}`, note: 'Scale back up to 100%.' },
        ],
        nudge1Cue: `Do NOT add ${disc}% of ${sale} onto ${sale} — ${sale} is ${100 - disc}% of the unknown original!`,
        nudge2Breakpoint: `If ${100 - disc}% = ${sale}, find 10% (or 5%) first, then scale to 100%.`,
        knownTraps: {
          [String(Math.round(sale * (1 + disc / 100)))]: {
            signature: 'percent_successive_add',
            targetNode: 'ratios-percentages',
            explanation: `Computed +${disc}% of the discounted price ${sale} instead of reversing ${100 - disc}%.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'pct-net-change') {
      const up = pick([25, 40, 50]);
      const down = pick([20, 30]);
      const net = up - down - (up * down) / 100;
      return {
        id: nextId('pct'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `A store marks prices up by ${up}%, then runs a ${down}% off sale. What is the net percentage change (enter signed number, e.g. 5 or -2)?`,
        expression: `${up} - ${down} - (${up} * ${down}) / 100`,
        katex: `+${up}\\% \\text{ followed by } -${down}\\%`,
        expectedAnswer: String(net),
        steps: [
          { tex: `100 \\to ${100 + up} \\to ${(100 + up) * (1 - down / 100)}`, note: 'Test on a clean 100 base.' },
          { tex: `\\text{Net change} = ${net}\\%`, note: `Formula: a + b + ab/100 = ${up} − ${down} − ${(up * down) / 100} = ${net}%.` },
        ],
        nudge1Cue: `Start with a dummy price of 100: apply +${up}%, then take ${down}% off that new number.`,
        nudge2Breakpoint: `100 becomes ${100 + up}. Subtract ${down}% of ${100 + up} (= ${((100 + up) * down) / 100}).`,
        knownTraps: {
          [String(up - down)]: {
            signature: 'percent_successive_add',
            targetNode: 'ratios-percentages',
            explanation: `Simply subtracted ${up} − ${down} = ${up - down}% without accounting for the cross-term.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    // ratio-shift
    const unit = randInt(6, 15);
    const b = 5 * unit;
    const added = 2 * unit;
    return {
      id: nextId('pct'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `Two tanks A and B hold water in ratio 3 : 5. Adding ${added} L to tank A makes both tanks equal. How many liters did tank B hold?`,
      expression: `${added} / 2 * 5`,
      katex: `A : B = 3 : 5,\\quad A + ${added} = B`,
      expectedAnswer: String(b),
      steps: [
        { tex: `5\\text{ parts} - 3\\text{ parts} = 2\\text{ parts} = ${added}\\text{ L}`, note: 'The gap between A and B is 2 ratio parts.' },
        { tex: `1\\text{ part} = ${unit}\\text{ L} \\implies B = 5 \\times ${unit} = ${b}\\text{ L}`, note: 'Scale 5 parts.' },
      ],
      nudge1Cue: `In ratio units, B is 2 parts ahead of A (5 − 3 = 2 parts), and ${added} L closes that exact gap.`,
      nudge2Breakpoint: `2 parts = ${added} L, so 1 part = ${unit} L. Tank B has 5 parts.`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 7. AVERAGES & WEIGHTED MEANS
  if (nodeId === 'averages-seesaw') {
    const templates =
      level === 0
        ? ['avg-deviation']
        : level === 1
        ? ['avg-weighted']
        : ['avg-new-entrant', 'avg-misread-fix'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'avg-deviation') {
      const anchor = randInt(6, 14) * 10;
      const d1 = -randInt(3, 8);
      const d2 = -randInt(1, 5);
      const d3 = randInt(4, 9);
      // pick d4 so sum of 4 deviations is divisible by 4
      const rem = (((-(d1 + d2 + d3)) % 4) + 4) % 4;
      const d4 = randInt(2, 6) * 4 + rem;
      const nums = [anchor + d1, anchor + d2, anchor + d3, anchor + d4];
      const sum = nums.reduce((a, b) => a + b, 0);
      const ans = sum / 4;
      return {
        id: nextId('avg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Find the mean using deviation from a friendly anchor (no long addition):',
        expression: `(${nums.join(' + ')}) / 4`,
        katex: `\\text{Mean of } ${nums.join(',\\; ')}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Anchor } ${anchor}: \\text{deviations } ${[d1, d2, d3, d4].map((d) => (d >= 0 ? `+${d}` : d)).join(', ')}`, note: 'Measure signed distance from ' + anchor + '.' },
          { tex: `${anchor} + \\frac{${d1 + d2 + d3 + d4}}{4} = ${ans}`, note: 'Shift the fulcrum by average deviation.' },
        ],
        nudge1Cue: `Pick ${anchor} as a temporary fulcrum and average only the tiny signed offsets from ${anchor}.`,
        nudge2Breakpoint: `Offsets from ${anchor} sum to ${d1 + d2 + d3 + d4}. Divide by 4 and add to ${anchor}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'avg-weighted') {
      const n1 = pick([10, 15, 20]);
      const n2 = pick([20, 30]);
      if (n1 === n2) return createCandidate(nodeId, level, tpl, twist);
      const g = gcd(n1, n2);
      const w1 = n1 / g;
      const w2 = n2 / g;
      const step = (w1 + w2) * randInt(2, 5);
      const avg1 = randInt(50, 75);
      const avg2 = avg1 + step;
      const ans = (n1 * avg1 + n2 * avg2) / (n1 + n2);
      return {
        id: nextId('avg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `Section A (${n1} students) averages ${avg1}; Section B (${n2} students) averages ${avg2}. What is the combined average?`,
        expression: `(${n1} * ${avg1} + ${n2} * ${avg2}) / (${n1} + ${n2})`,
        katex: `(${n1} \\text{ at } ${avg1}) \\;\\&\\; (${n2} \\text{ at } ${avg2})`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Weight ratio } ${n1}:${n2} = ${w1}:${w2}`, note: 'Only the ratio of group sizes matters!' },
          { tex: `${avg1} + \\frac{${w2}}{${w1 + w2}}(${avg2 - avg1}) = ${ans}`, note: 'Fulcrum sits closer to the heavier group.' },
        ],
        nudge1Cue: `The groups have unequal sizes (${w1} : ${w2}), so the balance point cannot sit dead-center at ${(avg1 + avg2) / 2}.`,
        nudge2Breakpoint: `Reduce weights to ${w1} : ${w2} and compute (${w1}×${avg1} + ${w2}×${avg2}) ÷ ${w1 + w2}.`,
        knownTraps: {
          [String((avg1 + avg2) / 2)]: {
            signature: 'mul_as_add',
            targetNode: 'averages-seesaw',
            explanation: 'Took the unweighted midpoint of the two averages, ignoring group sizes.',
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'avg-new-entrant') {
      const n = randInt(5, 9);
      const oldAvg = randInt(68, 86);
      const bump = randInt(2, 4);
      const newAvg = oldAvg + bump;
      const needed = newAvg + n * bump;
      return {
        id: nextId('avg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `Across ${n} innings a batter averages ${oldAvg}. What score in inning ${n + 1} raises the overall average to ${newAvg}?`,
        expression: `${newAvg} + ${n} * ${bump}`,
        katex: `${n}\\text{ tests at } ${oldAvg} \\xrightarrow{\\text{test } ${n + 1}} \\text{avg } ${newAvg}`,
        expectedAnswer: String(needed),
        steps: [
          { tex: `\\text{Base } ${newAvg} + (${n} \\times +${bump})`, note: `The new score must cover ${newAvg} for itself PLUS lift each of the ${n} old scores by +${bump}.` },
          { tex: `${newAvg} + ${n * bump} = ${needed}`, note: 'Zero big multiplications needed.' },
        ],
        nudge1Cue: `To lift all ${n + 1} scores to ${newAvg}, the new score needs ${newAvg} for itself plus +${bump} for each of the ${n} previous scores.`,
        nudge2Breakpoint: `Compute ${newAvg} + (${n} × ${bump}).`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // avg-misread-fix
    const count = pick([10, 12, 15, 20]);
    const wrongAvg = randInt(55, 78);
    const delta = count * randInt(2, 4);
    const wrongRead = randInt(24, 48);
    const trueRead = wrongRead + delta;
    const ans = wrongAvg + delta / count;
    return {
      id: nextId('avg'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `The mean of ${count} readings was computed as ${wrongAvg}, but one value of ${trueRead} was misread as ${wrongRead}. What is the true mean?`,
      expression: `${wrongAvg} + (${trueRead} - ${wrongRead}) / ${count}`,
      katex: `\\bar{x}_{\\text{old}} = ${wrongAvg},\\quad ${wrongRead} \\to ${trueRead}\\; (n=${count})`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `\\Delta = +${trueRead - wrongRead}`, note: `Total sum rises by ${delta}.` },
        { tex: `${wrongAvg} + \\frac{${delta}}{${count}} = ${ans}`, note: `Spread +${delta} evenly across ${count} items.` },
      ],
      nudge1Cue: `Don't multiply ${count} × ${wrongAvg} — just spread the correction (${trueRead} − ${wrongRead}) across ${count} items!`,
      nudge2Breakpoint: `Correction = +${delta}. Divide ${delta} by ${count} and add to ${wrongAvg}.`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 8. LINEAR ALGEBRA
  if (nodeId === 'balance-algebra') {
    const templates =
      level === 0
        ? ['alg-two-step']
        : level === 1
        ? ['alg-both-sides', 'alg-dist-neg']
        : ['alg-frac-eq', 'alg-structure'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'alg-two-step') {
      const a = randInt(3, 8);
      const x = randInt(-5, 9);
      if (x === 0 || x === 1) return createCandidate(nodeId, level, tpl, twist);
      const b = randInt(4, 15);
      const rhs = a * x - b;
      return {
        id: nextId('alg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Solve for x:',
        expression: `(${rhs} + ${b}) / ${a}`,
        katex: `${a}x - ${b} = ${rhs}`,
        expectedAnswer: String(x),
        steps: [
          { tex: `${a}x = ${rhs} + ${b} = ${rhs + b}`, note: `Add ${b} to both pans.` },
          { tex: `x = \\frac{${rhs + b}}{${a}} = ${x}`, note: `Divide both pans by ${a}.` },
        ],
        nudge1Cue: `Undo −${b} first by adding ${b} to both sides.`,
        nudge2Breakpoint: `${a}x = ${rhs + b}. Now divide by ${a}.`,
        knownTraps: {
          [String(Math.round(((rhs - b) / a) * 100) / 100)]: {
            signature: 'algebra_sign_transpose',
            targetNode: 'number-line',
            explanation: `Subtracted ${b} instead of adding ${b} when moving across =.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'alg-both-sides') {
      const x = randInt(2, 9);
      const k = randInt(2, 5);
      const innerA = 2;
      const innerB = randInt(2, 6);
      const rightX = randInt(2, k * innerA - 2);
      const lhsVal = k * (innerA * x - innerB);
      const rightC = lhsVal - rightX * x;
      const signC = rightC >= 0 ? `+ ${rightC}` : `- ${Math.abs(rightC)}`;
      return {
        id: nextId('alg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Solve for x:',
        expression: `${x}`,
        katex: `${k}(${innerA}x - ${innerB}) = ${rightX}x ${signC}`,
        expectedAnswer: String(x),
        steps: [
          { tex: `${k * innerA}x - ${k * innerB} = ${rightX}x ${signC}`, note: `Distribute ${k} across BOTH terms inside parentheses.` },
          { tex: `${k * innerA - rightX}x = ${rightC + k * innerB} \\implies x = ${x}`, note: 'Collect x on the left and constants on the right.' },
        ],
        nudge1Cue: `Distribute ${k} to both ${innerA}x and −${innerB} before collecting x terms.`,
        nudge2Breakpoint: `${k * innerA}x − ${k * innerB} = ${rightX}x ${signC} → ${k * innerA - rightX}x = ${rightC + k * innerB}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'alg-dist-neg') {
      const x = randInt(-4, 8);
      const a = randInt(12, 25);
      const k = randInt(2, 4);
      const b = randInt(3, 7);
      // a - k(x - b) = rhs
      const rhs = a - k * (x - b);
      return {
        id: nextId('alg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Solve for x:',
        expression: `${x}`,
        katex: `${a} - ${k}(x - ${b}) = ${rhs}`,
        expectedAnswer: String(x),
        steps: [
          { tex: `${a} - ${k}x + ${k * b} = ${rhs}`, note: `Watch the sign: −${k} × (−${b}) = +${k * b}!` },
          { tex: `${k}x = ${a + k * b - rhs} \\implies x = ${x}`, note: 'Isolate x.' },
        ],
        nudge1Cue: `Watch the negative multiplier: −${k} distributed over (x − ${b}) flips −${b} into +${k * b}!`,
        nudge2Breakpoint: `Or keep the bracket intact: ${k}(x − ${b}) = ${a} − ${rhs} = ${a - rhs}.`,
        knownTraps: {
          [String(Math.round(((a - k * b - rhs) / k) * 100) / 100)]: {
            signature: 'sign_direction_confusion',
            targetNode: 'number-line',
            explanation: `Expanded −${k}(x − ${b}) as −${k}x − ${k * b} instead of −${k}x + ${k * b}.`,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'alg-frac-eq') {
      const x = randInt(3, 11);
      const den = pick([3, 4, 5]);
      const a = den - 1; // so a*x + c = den*(x - k) => x = c + den*k
      const k = randInt(1, 4);
      const c = x - den * k;
      const signC = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      return {
        id: nextId('alg'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Solve for x:',
        expression: `${x}`,
        katex: `\\frac{${a}x ${signC}}{${den}} = x - ${k}`,
        expectedAnswer: String(x),
        steps: [
          { tex: `${a}x ${signC} = ${den}(x - ${k}) = ${den}x - ${den * k}`, note: `Multiply both sides by ${den} to clear the denominator.` },
          { tex: `x = ${x}`, note: `Subtract ${a}x and add ${den * k} to both sides.` },
        ],
        nudge1Cue: `Clear the fraction immediately by multiplying both sides by ${den}.`,
        nudge2Breakpoint: `${a}x ${signC} = ${den}x − ${den * k}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // alg-structure (aptitude classic: find 6x - 9 given 2x - 3 = 7 without grinding fractions!)
    const k = randInt(3, 5);
    const a = randInt(3, 7);
    const b = randInt(2, 6);
    const val = randInt(5, 13);
    const extra = randInt(4, 12);
    const ans = k * val + extra;
    return {
      id: nextId('alg'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `If ${a}x − ${b} = ${val}, find the value of ${k * a}x − ${k * b} + ${extra}:`,
      expression: `${k} * ${val} + ${extra}`,
      katex: `${a}x - ${b} = ${val} \\implies ${k * a}x - ${k * b} + ${extra} = ?`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `${k * a}x - ${k * b} = ${k}(${a}x - ${b}) = ${k} \\times ${val} = ${k * val}`, note: 'Spot the whole block instead of solving for an ugly fraction x!' },
        { tex: `${k * val} + ${extra} = ${ans}`, note: `Add ${extra}.` },
      ],
      nudge1Cue: `Don't solve for x as a fraction — notice ${k * a}x − ${k * b} is simply ${k} times (${a}x − ${b})!`,
      nudge2Breakpoint: `Replace (${k * a}x − ${k * b}) directly with ${k} × ${val} = ${k * val}.`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 9. EXPONENTS & LOGARITHMS
  if (nodeId === 'exponents-logs') {
    const templates =
      level === 0
        ? ['el-basic-log', 'el-pow-diff']
        : level === 1
        ? ['el-frac-pow', 'el-exp-laws']
        : ['el-log-sum', 'el-exp-eq'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'el-basic-log') {
      const pairs: [number, number][] = [
        [2, 5],
        [2, 6],
        [3, 4],
        [5, 3],
        [4, 3],
      ];
      const [base, exp] = pick(pairs);
      const val = Math.pow(base, exp);
      return {
        id: nextId('el'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${exp}`,
        katex: `\\log_{${base}}(${val})`,
        expectedAnswer: String(exp),
        steps: [
          { tex: `${base}^x = ${val}`, note: `"How many times must you multiply by ${base} to reach ${val}?"` },
          { tex: `${base}^${exp} = ${val} \\implies x = ${exp}`, note: `${exp} growth steps.` },
        ],
        nudge1Cue: `Ask: ${base} raised to what power equals ${val}?`,
        nudge2Breakpoint: `Count powers of ${base}: ${base}, ${base * base}, ${base * base * base}... until ${val}.`,
        knownTraps: {
          [String(val / base)]: {
            signature: 'exponent_multiply_base',
            targetNode: 'exponents-logs',
            explanation: `Divided ${val} ÷ ${base} instead of counting multiplicative powers of ${base}.`,
            skipDrop: true,
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'el-pow-diff') {
      const e1 = randInt(4, 6);
      const e2 = randInt(2, 4);
      const ans = Math.pow(2, e1) - Math.pow(3, e2);
      return {
        id: nextId('el'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `2^${e1} - 3^${e2}`,
        katex: `2^${e1} - 3^${e2}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `2^${e1} = ${Math.pow(2, e1)},\\quad 3^${e2} = ${Math.pow(3, e2)}`, note: 'Evaluate each exponential growth tower.' },
          { tex: `${Math.pow(2, e1)} - ${Math.pow(3, e2)} = ${ans}`, note: 'Subtract.' },
        ],
        nudge1Cue: `Remember 2^${e1} means ${e1} factors of 2 multiplied together, NOT 2 × ${e1}.`,
        nudge2Breakpoint: `2^${e1} = ${Math.pow(2, e1)} and 3^${e2} = ${Math.pow(3, e2)}.`,
        knownTraps: {
          [String(2 * e1 - 3 * e2)]: {
            signature: 'exponent_multiply_base',
            targetNode: 'multiplication',
            explanation: 'Multiplied base × exponent instead of repeated multiplication.',
          },
        },
        isTwist: twist,
      };
    }

    if (tpl === 'el-frac-pow') {
      const triples: [number, number, number, number][] = [
        [8, 2, 3, 4],
        [27, 2, 3, 9],
        [16, 3, 4, 8],
        [32, 3, 5, 8],
        [64, 2, 3, 16],
        [81, 3, 4, 27],
      ];
      const [base, num, den, ans] = pick(triples);
      const root = Math.round(Math.pow(base, 1 / den));
      return {
        id: nextId('el'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${ans}`,
        katex: `${base}^{${num}/${den}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${base}^{1/${den}})^${num} = ${root}^${num}`, note: `Take the ${den}-th root FIRST to keep numbers tiny.` },
          { tex: `${root}^${num} = ${ans}`, note: `Raise ${root} to power ${num}.` },
        ],
        nudge1Cue: `Denominator ${den} in the exponent means ${den}-th root; numerator ${num} means power ${num}. Root first!`,
        nudge2Breakpoint: `The ${den}-th root of ${base} is ${root}. Now compute ${root}^${num}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'el-exp-laws') {
      const base = pick([2, 3, 5]);
      const a = randInt(5, 8);
      const b = -randInt(2, 3);
      const c = a + b - randInt(2, 3);
      const netExp = a + b - c;
      const ans = Math.pow(base, netExp);
      return {
        id: nextId('el'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${ans}`,
        katex: `\\frac{${base}^${a} \\times ${base}^{${b}}}{${base}^${c}}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${base}^{${a} + (${b}) - ${c}} = ${base}^${netExp}`, note: 'Add exponents when multiplying same base; subtract when dividing.' },
          { tex: `${base}^${netExp} = ${ans}`, note: 'Evaluate the small remaining power.' },
        ],
        nudge1Cue: `Combine exponents on base ${base} before computing any huge numbers!`,
        nudge2Breakpoint: `Net exponent = ${a} + (${b}) − ${c} = ${netExp}. Compute ${base}^${netExp}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'el-log-sum') {
      // e.g. log_6(4) + log_6(9) = log_6(36) = 2, or log_12(8) + log_12(18) = log_12(144) = 2
      const combos: [number, number, number, number][] = [
        [6, 4, 9, 2],
        [6, 12, 18, 3],
        [10, 25, 4, 2],
        [10, 50, 20, 3],
        [12, 8, 18, 2],
      ];
      const [base, u, v, ans] = pick(combos);
      return {
        id: nextId('el'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate cleanly using log laws:',
        expression: `${ans}`,
        katex: `\\log_{${base}}(${u}) + \\log_{${base}}(${v})`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\log_{${base}}(${u} \\times ${v}) = \\log_{${base}}(${u * v})`, note: 'Adding step-counts corresponds to multiplying the quantities.' },
          { tex: `\\log_{${base}}(${base}^${ans}) = ${ans}`, note: `${base}^${ans} = ${u * v}.` },
        ],
        nudge1Cue: `Neither log is a clean integer alone — combine them via log(A) + log(B) = log(A × B)!`,
        nudge2Breakpoint: `${u} × ${v} = ${u * v}. What power of ${base} equals ${u * v}?`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    // el-exp-eq: e.g. 4^(x - 1) = 32 -> 2^(2x - 2) = 2^5 or clean integer x: 8^(x - 1) = 64 -> x = 3, 9^(x - 1) = 27^(2) -> 2x-2 = 6 -> x=4
    const eqs: { tex: string; x: number; note1: string; note2: string }[] = [
      { tex: '4^{x - 1} = 64', x: 4, note1: 'Rewrite in base 4 (or base 2): 64 = 4³.', note2: 'x − 1 = 3 ⇒ x = 4.' },
      { tex: '9^{x - 1} = 27^2', x: 4, note1: 'Common base 3: (3²)^(x−1) = (3³)² ⇒ 3^(2x−2) = 3⁶.', note2: '2x − 2 = 6 ⇒ x = 4.' },
      { tex: '8^{x - 2} = 16', x: 10 / 3, note1: '', note2: '' },
      { tex: '2^{2x - 3} = 32', x: 4, note1: '32 = 2⁵, so equate exponents.', note2: '2x − 3 = 5 ⇒ x = 4.' },
      { tex: '3^{2x - 1} = 243', x: 3, note1: '243 = 3⁵, so equate exponents.', note2: '2x − 1 = 5 ⇒ x = 3.' },
      { tex: '4^{x + 1} = 8^2', x: 2, note1: 'Common base 2: 2^(2x+2) = 2⁶.', note2: '2x + 2 = 6 ⇒ x = 2.' },
    ].filter((item) => Number.isInteger(item.x));
    const chosen = pick(eqs);
    return {
      id: nextId('el'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Solve for x:',
      expression: `${chosen.x}`,
      katex: chosen.tex,
      expectedAnswer: String(chosen.x),
      steps: [
        { tex: `\\text{Match prime base}`, note: chosen.note1 },
        { tex: `x = ${chosen.x}`, note: chosen.note2 },
      ],
      nudge1Cue: 'Express both sides as powers of the same prime base (2 or 3), then set exponents equal.',
      nudge2Breakpoint: chosen.note1,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 10. VISUAL GEOMETRY
  const templates =
    level === 0
      ? ['geo-shear-area', 'geo-ext-angle']
      : level === 1
      ? ['geo-pythagoras', 'geo-parallelogram-alt']
      : ['geo-scale-factor', 'geo-rect-diag'];
  const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

  if (tpl === 'geo-shear-area') {
    const b = randInt(8, 18);
    const h = randInt(3, 9) * 2;
    const slant = h + randInt(3, 6);
    const ans = (b * h) / 2;
    return {
      id: nextId('geo'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `An obtuse triangle has base ${b}, slant side ${slant}, and perpendicular altitude ${h}. What is its area?`,
      expression: `(${b} * ${h}) / 2`,
      katex: `b = ${b},\\; h_{\\perp} = ${h}\\; (\\text{slant} = ${slant})`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `A = \\tfrac{1}{2} \\times b \\times h_{\\perp}`, note: `Ignore the slant side ${slant} — shearing proves only perpendicular height matters.` },
        { tex: `\\tfrac{1}{2} \\times ${b} \\times ${h} = ${ans}`, note: 'Half the enclosing rectangle.' },
      ],
      nudge1Cue: `The slant side (${slant}) is a distractor — area depends strictly on base × perpendicular altitude.`,
      nudge2Breakpoint: `Compute ½ × ${b} × ${h}.`,
      knownTraps: {
        [String(b * h)]: {
          signature: 'distributive_partial_only',
          targetNode: 'visual-geometry',
          explanation: 'Computed base × height for the full parallelogram/rectangle without halving.',
          skipDrop: true,
        },
      },
      isTwist: twist,
    };
  }

  if (tpl === 'geo-ext-angle') {
    const a = randInt(38, 72);
    const b = randInt(44, 76);
    const ext = a + b;
    return {
      id: nextId('geo'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `Two interior angles of a triangle measure ${a}° and ${b}°. What is the exterior angle at the third vertex?`,
      expression: `${a} + ${b}`,
      katex: `\\angle A = ${a}^\\circ,\\; \\angle B = ${b}^\\circ \\implies \\angle C_{\\text{ext}} = ?`,
      expectedAnswer: String(ext),
      steps: [
        { tex: `\\angle C_{\\text{ext}} = \\angle A + \\angle B`, note: 'Both the exterior angle and (A + B) are supplements to interior angle C!' },
        { tex: `${a}^\\circ + ${b}^\\circ = ${ext}^\\circ`, note: 'Direct sum without subtracting from 180° twice.' },
      ],
      nudge1Cue: 'An exterior angle equals the sum of the two remote interior angles directly.',
      nudge2Breakpoint: `Add ${a}° + ${b}°.`,
      knownTraps: {
        [String(180 - (a + b))]: {
          signature: 'flipped_subtraction',
          targetNode: 'visual-geometry',
          explanation: 'Found the third INTERIOR angle instead of the exterior angle.',
          skipDrop: true,
        },
      },
      isTwist: twist,
    };
  }

  if (tpl === 'geo-pythagoras') {
    const triples: [number, number, number][] = [
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
      [7, 24, 25],
      [12, 16, 20],
    ];
    const [a, b, c] = pick(triples);
    const findLeg = randInt(0, 1) === 1;
    if (findLeg) {
      return {
        id: nextId('geo'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `A right triangle has hypotenuse ${c} and one leg ${a}. Find the other leg:`,
        expression: `sqrt(${c}^2 - ${a}^2)`,
        katex: `a = ${a},\\; c = ${c} \\implies b = ?`,
        expectedAnswer: String(b),
        steps: [
          { tex: `b^2 = c^2 - a^2 = (${c} - ${a})(${c} + ${a}) = ${(c - a) * (c + a)}`, note: 'Difference of squares makes mental roots fast!' },
          { tex: `b = \\sqrt{${b * b}} = ${b}`, note: 'Take the square root.' },
        ],
        nudge1Cue: `Hypotenuse ${c} is the longest side — subtract ${c}² − ${a}² (or factor (${c}−${a})(${c}+${a})).`,
        nudge2Breakpoint: `(${c} − ${a})(${c} + ${a}) = ${c - a} × ${c + a} = ${b * b}. Take √${b * b}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }
    return {
      id: nextId('geo'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `A right triangle has legs ${a} and ${b}. Find the hypotenuse:`,
      expression: `sqrt(${a}^2 + ${b}^2)`,
      katex: `a = ${a},\\; b = ${b} \\implies c = ?`,
      expectedAnswer: String(c),
      steps: [
        { tex: `c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`, note: 'Sum of leg squares equals hypotenuse square.' },
        { tex: `c = ${c}`, note: 'Recognize the scaled Pythagorean triple.' },
      ],
      nudge1Cue: `Check for a scaled (3,4,5), (5,12,13), or (8,15,17) triple!`,
      nudge2Breakpoint: `${a}² + ${b}² = ${c * c}, so c = √${c * c}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  if (tpl === 'geo-parallelogram-alt') {
    // Equating area two ways: b1 * h1 = b2 * h2
    const h2 = randInt(6, 12);
    const k = randInt(2, 3);
    const b2 = randInt(5, 9);
    const b1 = b2 * k;
    const h1 = h2 / k;
    if (!Number.isInteger(h1)) return createCandidate(nodeId, level, tpl, twist);
    return {
      id: nextId('geo'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `A parallelogram has adjacent sides ${b1} and ${b2}. The altitude to side ${b1} is ${h1}. Find the altitude to side ${b2}:`,
      expression: `(${b1} * ${h1}) / ${b2}`,
      katex: `A = ${b1} \\times ${h1} = ${b2} \\times h_2`,
      expectedAnswer: String(h2),
      steps: [
        { tex: `\\text{Area} = ${b1} \\times ${h1} = ${b1 * h1}`, note: 'Compute invariant area from the first base-height pair.' },
        { tex: `h_2 = \\frac{${b1 * h1}}{${b2}} = ${h2}`, note: 'Same parallelogram, same area on the shorter base!' },
      ],
      nudge1Cue: 'Express the parallelogram’s area in two different ways — it is the exact same shape!',
      nudge2Breakpoint: `${b1} × ${h1} = ${b2} × h₂ → divide ${b1 * h1} by ${b2}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  if (tpl === 'geo-scale-factor') {
    const k = randInt(2, 5);
    const origArea = randInt(12, 30);
    const ans = origArea * k * k;
    return {
      id: nextId('geo'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `A polygon has area ${origArea}. If every side length is multiplied by ${k}, what is the new area?`,
      expression: `${origArea} * ${k}^2`,
      katex: `\\text{Sides } \\times ${k},\\; A_0 = ${origArea} \\implies A_{\\text{new}} = ?`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `\\text{Area scales as } k^2 = ${k}^2 = ${k * k}`, note: 'Both base AND height scale by ' + k + '.' },
        { tex: `${origArea} \\times ${k * k} = ${ans}`, note: 'Multiply original area by k².' },
      ],
      nudge1Cue: `Length is 1D (×${k}), but area is 2D — both width and height scale by ${k}!`,
      nudge2Breakpoint: `Area multiplier is ${k}² = ${k * k}. Multiply ${origArea} × ${k * k}.`,
      knownTraps: {
        [String(origArea * k)]: {
          signature: 'exponent_multiply_base',
          targetNode: 'multiplication',
          explanation: `Multiplied area by ${k} instead of ${k}² = ${k * k}.`,
        },
      },
      isTwist: twist,
    };
  }

  // geo-rect-diag: Perimeter + Diagonal or Area from Diagonal & Side
  const triples: [number, number, number][] = [
    [6, 8, 10],
    [5, 12, 13],
    [8, 15, 17],
    [9, 12, 15],
  ];
  const [w, l, diag] = pick(triples);
  const area = w * l;
  return {
    id: nextId('geo'),
    nodeId,
    level,
    templateId: tpl,
    prompt: `A rectangle has width ${w} and diagonal ${diag}. What is its area?`,
    expression: `${w} * sqrt(${diag}^2 - ${w}^2)`,
    katex: `w = ${w},\\; d = ${diag} \\implies \\text{Area} = ?`,
    expectedAnswer: String(area),
    steps: [
      { tex: `l = \\sqrt{${diag}^2 - ${w}^2} = ${l}`, note: 'Use the right triangle formed by width, length, and diagonal.' },
      { tex: `\\text{Area} = ${w} \\times ${l} = ${area}`, note: 'Now multiply width × length (do NOT use width × diagonal!).' },
    ],
    nudge1Cue: `The diagonal (${diag}) is NOT the length — use Pythagoras first to find the missing side!`,
    nudge2Breakpoint: `Length = √(${diag}² − ${w}²) = ${l}. Area = ${w} × ${l}.`,
    knownTraps: {
      [String(w * diag)]: {
        signature: 'distributive_partial_only',
        targetNode: 'visual-geometry',
        explanation: `Multiplied width × diagonal (${w} × ${diag}) instead of width × length.`,
        skipDrop: true,
      },
    },
    isTwist: true,
  };
}

export function generateSpeedGateSet(nodeId: PlayableNodeId): DrillQuestion[] {
  return [
    buildQuestion(nodeId, 0),
    buildQuestion(nodeId, 1),
    buildQuestion(nodeId, 1),
  ];
}

export function generateSpacedTwistQuestion(nodeId: PlayableNodeId): DrillQuestion {
  return buildQuestion(nodeId, 2, { twist: true });
}
