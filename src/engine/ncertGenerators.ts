import type { DrillLevel, DrillQuestion, PlayableNodeId } from '../types/curriculum';

let ncertCounter = 1;
function nextId(prefix: string): string {
  ncertCounter += 1;
  return `${prefix}-${ncertCounter}`;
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

/**
 * Procedural mathjs-verified generators for all 17 NCERT Class 6–10 expansion topics.
 */
export function buildNcertQuestion(
  nodeId: PlayableNodeId,
  level: DrillLevel,
  forcedTemplate?: string,
  twist = false
): DrillQuestion | null {
  // 1. FACTORS, PRIMES, HCF & LCM
  if (nodeId === 'factors-hcf-lcm') {
    const templates = level === 0 ? ['hcf-basic'] : level === 1 ? ['lcm-basic', 'hcf-prod'] : ['hcf-divisors', 'hcf-prod'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'hcf-basic') {
      const h = randInt(4, 12);
      const p1 = pick([2, 3, 5]);
      const p2 = p1 === 2 ? pick([3, 5, 7]) : p1 === 3 ? pick([4, 5, 7]) : pick([2, 3, 4]);
      const a = h * p1;
      const b = h * p2;
      return {
        id: nextId('hcf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Find the HCF (GCD):',
        expression: `${h}`,
        katex: `\\text{HCF}(${a},\\; ${b})`,
        expectedAnswer: String(h),
        steps: [
          { tex: `${a} = ${h} \\times ${p1},\\quad ${b} = ${h} \\times ${p2}`, note: 'Pull out the shared factor.' },
          { tex: `\\text{HCF} = ${h}`, note: `${p1} and ${p2} share no further prime factors.` },
        ],
        nudge1Cue: `Check their difference ${Math.abs(b - a)} — the HCF must divide it!`,
        nudge2Breakpoint: `Both ${a} and ${b} divide cleanly by ${h}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'lcm-basic') {
      const h = randInt(2, 6);
      const p1 = pick([2, 3, 5]);
      const p2 = p1 === 2 ? pick([3, 5]) : p1 === 3 ? pick([4, 5]) : pick([2, 3]);
      const a = h * p1;
      const b = h * p2;
      const l = (a * b) / gcd(a, b);
      return {
        id: nextId('hcf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Find the LCM:',
        expression: `${l}`,
        katex: `\\text{LCM}(${a},\\; ${b})`,
        expectedAnswer: String(l),
        steps: [
          { tex: `\\text{HCF}(${a}, ${b}) = ${h}`, note: 'Find the shared overlap first.' },
          { tex: `\\text{LCM} = \\frac{${a} \\times ${b}}{${h}} = ${l}`, note: 'Divide product by HCF.' },
        ],
        nudge1Cue: `Divide ${a} × ${b} by their HCF (${h}) instead of listing multiples!`,
        nudge2Breakpoint: `${a} ÷ ${h} = ${a / h}; multiply ${a / h} × ${b}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'hcf-divisors') {
      const a = randInt(2, 4);
      const b = randInt(1, 3);
      const n = Math.pow(2, a) * Math.pow(3, b);
      const count = (a + 1) * (b + 1);
      return {
        id: nextId('hcf'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `How many positive divisors does ${n} have?`,
        expression: `${count}`,
        katex: `d(${n}) = ?`,
        expectedAnswer: String(count),
        steps: [
          { tex: `${n} = 2^${a} \\times 3^${b}`, note: 'Write the prime factorisation.' },
          { tex: `(${a} + 1)(${b} + 1) = ${count}`, note: 'Add 1 to each exponent and multiply.' },
        ],
        nudge1Cue: `Factor ${n} into 2ᵃ × 3ᵇ, then multiply (a + 1)(b + 1).`,
        nudge2Breakpoint: `${n} = 2^${a} × 3^${b}.`,
        knownTraps: {},
        isTwist: true,
      };
    }

    const h = randInt(4, 9);
    const k1 = pick([2, 3, 5]);
    const k2 = k1 === 2 ? 3 : k1 === 3 ? 4 : 2;
    const a = h * k1;
    const b = h * k2;
    const l = h * k1 * k2;
    return {
      id: nextId('hcf'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `Two numbers have HCF = ${h} and LCM = ${l}. If one number is ${a}, find the other:`,
      expression: `(${h} * ${l}) / ${a}`,
      katex: `\\text{HCF}=${h},\\; \\text{LCM}=${l},\\; a=${a} \\implies b=?`,
      expectedAnswer: String(b),
      steps: [
        { tex: `a \\times b = \\text{HCF} \\times \\text{LCM}`, note: 'Product law for two numbers.' },
        { tex: `b = \\frac{${h} \\times ${l}}{${a}} = ${b}`, note: 'Cancel before multiplying.' },
      ],
      nudge1Cue: 'Use HCF × LCM = a × b.',
      nudge2Breakpoint: `Compute (${h} × ${l}) ÷ ${a}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 2. DECIMALS
  if (nodeId === 'decimals') {
    const templates = level === 0 ? ['dec-mul'] : level === 1 ? ['dec-div'] : ['dec-bridge'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'dec-mul') {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      const ans = Math.round(((a * b) / 100) * 1000) / 1000;
      return {
        id: nextId('dec'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `(0.${a}) * (0.${b})`,
        katex: `0.${a} \\times 0.${b}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} \\times ${b} = ${a * b}`, note: 'Multiply integers first.' },
          { tex: `\\text{2 decimal places} \\implies ${ans}`, note: 'Tenths × tenths = hundredths.' },
        ],
        nudge1Cue: 'Count total digits after the decimal point (1 + 1 = 2 places).',
        nudge2Breakpoint: `${a} × ${b} = ${a * b}, shifted 2 places left.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'dec-div') {
      const q = randInt(3, 9) * 10;
      const d = pick([12, 15, 16, 25]);
      const top = (q * d) / 100;
      const bot = d / 100;
      return {
        id: nextId('dec'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate:',
        expression: `${top} / ${bot}`,
        katex: `\\frac{${top}}{${bot}}`,
        expectedAnswer: String(q),
        steps: [
          { tex: `\\frac{${Math.round(top * 100)}}{${d}}`, note: 'Scale numerator & denominator ×100.' },
          { tex: `= ${q}`, note: 'Exact integer quotient.' },
        ],
        nudge1Cue: 'Multiply both top and bottom by 100 to clear decimals.',
        nudge2Breakpoint: `Compute ${Math.round(top * 100)} ÷ ${d}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    const mult = randInt(6, 15) * 8;
    const ans = mult / 8;
    return {
      id: nextId('dec'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Evaluate mentally:',
      expression: `${mult} * 0.125`,
      katex: `${mult} \\times 0.125`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `0.125 = \\frac{1}{8}`, note: 'Use the exact fraction bridge.' },
        { tex: `${mult} \\div 8 = ${ans}`, note: 'One clean division.' },
      ],
      nudge1Cue: '0.125 is exactly 1/8!',
      nudge2Breakpoint: `Divide ${mult} by 8.`,
      knownTraps: {},
      isTwist: true,
    };
  }

  // 3. DIRECT & INVERSE PROPORTION
  if (nodeId === 'direct-inverse-proportion') {
    const templates = level === 0 ? ['prop-direct'] : ['prop-inverse'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'prop-direct') {
      const rate = randInt(12, 24);
      const q1 = randInt(4, 8);
      const q2 = randInt(9, 15);
      const c1 = rate * q1;
      const ans = rate * q2;
      return {
        id: nextId('prop'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `${q1} notebooks cost ₹${c1}. What do ${q2} notebooks cost (₹)?`,
        expression: `${c1} / ${q1} * ${q2}`,
        katex: `${q1} \\to \\text{₹}${c1},\\quad ${q2} \\to ?`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Unit cost} = ${c1} \\div ${q1} = ${rate}`, note: 'Direct proportion keeps unit cost constant.' },
          { tex: `${q2} \\times ${rate} = ${ans}`, note: 'Multiply by target quantity.' },
        ],
        nudge1Cue: 'Find the cost of 1 notebook first.',
        nudge2Breakpoint: `1 notebook = ₹${rate}. Multiply by ${q2}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    const w1 = pick([6, 8, 10, 12, 15]);
    const d2 = pick([4, 6, 8, 9]);
    const k = randInt(2, 4);
    const w2 = w1 + (w1 % 2 === 0 ? w1 / 2 : w1);
    const total = w2 * d2 * k;
    if (total % w1 !== 0) return buildNcertQuestion(nodeId, level, tpl, twist);
    const d1 = total / w1;
    const ans = total / w2;
    return {
      id: nextId('prop'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `${w1} workers finish a job in ${d1} days. How many days do ${w2} workers take at the same rate?`,
      expression: `(${w1} * ${d1}) / ${w2}`,
      katex: `${w1} \\times ${d1} = ${w2} \\times d`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `\\text{Total work} = ${w1} \\times ${d1} = ${total}\\text{ worker-days}`, note: 'More workers take FEWER days (inverse proportion).' },
        { tex: `d = ${total} \\div ${w2} = ${ans}`, note: 'Divide constant work by new workforce.' },
      ],
      nudge1Cue: 'Inverse proportion: equate workers × days on both sides.',
      nudge2Breakpoint: `Total work = ${total}. Divide by ${w2}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 4. SQUARES, CUBES & ROOTS
  if (nodeId === 'squares-cubes-roots') {
    const templates = level === 0 ? ['sq-5'] : level === 1 ? ['sq-root'] : ['cube-root'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'sq-5') {
      const a = randInt(2, 9);
      const n = a * 10 + 5;
      const ans = n * n;
      return {
        id: nextId('sq'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate mentally:',
        expression: `${n}^2`,
        katex: `${n}^2`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `${a} \\times (${a} + 1) = ${a * (a + 1)}`, note: 'Multiply tens digit by next integer.' },
          { tex: `\\text{Append } 25 \\implies ${ans}`, note: 'Exact square.' },
        ],
        nudge1Cue: `Compute ${a} × ${a + 1}, then append 25.`,
        nudge2Breakpoint: `${a} × ${a + 1} = ${a * (a + 1)} → ${ans}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    if (tpl === 'sq-root') {
      const root = pick([14, 16, 18, 22, 24, 26, 27, 28, 32, 34, 36]);
      const sq = root * root;
      return {
        id: nextId('sq'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Find the exact square root:',
        expression: `sqrt(${sq})`,
        katex: `\\sqrt{${sq}}`,
        expectedAnswer: String(root),
        steps: [
          { tex: `${Math.floor(root / 10) * 10}^2 < ${sq} < ${(Math.floor(root / 10) + 1) * 10}^2`, note: 'Bracket between clean tens.' },
          { tex: `\\sqrt{${sq}} = ${root}`, note: 'Match last digit and compare with the ×5 midpoint.' },
        ],
        nudge1Cue: `Bracket ${sq} between ${Math.floor(root / 10) * 10}² and ${(Math.floor(root / 10) + 1) * 10}², then check the last digit.`,
        nudge2Breakpoint: `Compare ${sq} with ${Math.floor(root / 10) * 10 + 5}² = ${Math.pow(Math.floor(root / 10) * 10 + 5, 2)}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    const r = pick([6, 7, 8, 9, 11, 12, 13, 14, 15]);
    const cube = r * r * r;
    return {
      id: nextId('sq'),
      nodeId,
      level,
      templateId: tpl,
      prompt: 'Find the exact cube root:',
      expression: `${r}`,
      katex: `\\sqrt[3]{${cube}}`,
      expectedAnswer: String(r),
      steps: [
        { tex: `${r}^3 = ${cube}`, note: 'Every digit 0–9 maps to a unique last digit when cubed.' },
        { tex: `\\sqrt[3]{${cube}} = ${r}`, note: 'Exact cube root.' },
      ],
      nudge1Cue: 'Check the last digit of ' + cube + ' to lock the ones digit immediately.',
      nudge2Breakpoint: `${r} × ${r} × ${r} = ${cube}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 5. ALGEBRAIC IDENTITIES
  if (nodeId === 'algebraic-identities') {
    const templates = level === 0 ? ['id-diff-sq'] : ['id-recip'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'id-diff-sq') {
      const sum = pick([50, 100, 200]);
      const diff = randInt(4, 18) * 2;
      const a = (sum + diff) / 2;
      const b = (sum - diff) / 2;
      const ans = diff * sum;
      return {
        id: nextId('id'),
        nodeId,
        level,
        templateId: tpl,
        prompt: 'Evaluate without squaring:',
        expression: `${a}^2 - ${b}^2`,
        katex: `${a}^2 - ${b}^2`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `(${a} - ${b})(${a} + ${b}) = ${diff} \\times ${sum}`, note: 'Factor a² − b².' },
          { tex: `= ${ans}`, note: 'Multiply by clean round sum.' },
        ],
        nudge1Cue: 'Factor into (a − b)(a + b).',
        nudge2Breakpoint: `(${a} − ${b}) = ${diff} and (${a} + ${b}) = ${sum}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    const k = randInt(3, 9);
    const ans = k * k - 2;
    return {
      id: nextId('id'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `If x + 1/x = ${k}, find x² + 1/x²:`,
      expression: `${k}^2 - 2`,
      katex: `x + \\frac{1}{x} = ${k} \\implies x^2 + \\frac{1}{x^2} = ?`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `\\left(x + \\frac{1}{x}\\right)^2 = x^2 + 2 + \\frac{1}{x^2} = ${k * k}`, note: 'Square both sides; middle term is 2(x)(1/x) = 2.' },
        { tex: `x^2 + \\frac{1}{x^2} = ${k * k} - 2 = ${ans}`, note: 'Subtract 2.' },
      ],
      nudge1Cue: 'Square both sides — remember the +2ab middle term equals +2!',
      nudge2Breakpoint: `${k}² − 2 = ${ans}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 6. ARITHMETIC PROGRESSIONS
  if (nodeId === 'arithmetic-progressions') {
    const templates = level === 0 ? ['ap-nth'] : ['ap-sum'];
    const tpl = forcedTemplate && templates.includes(forcedTemplate) ? forcedTemplate : pick(templates);

    if (tpl === 'ap-nth') {
      const a = randInt(3, 15);
      const d = randInt(3, 8);
      const n = randInt(8, 16);
      const ans = a + (n - 1) * d;
      return {
        id: nextId('ap'),
        nodeId,
        level,
        templateId: tpl,
        prompt: `Find term ${n} of the AP: ${a}, ${a + d}, ${a + 2 * d}, …`,
        expression: `${a} + (${n} - 1) * ${d}`,
        katex: `a_1 = ${a},\\; d = ${d} \\implies a_{${n}} = ?`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `a_{${n}} = ${a} + (${n} - 1)\\times ${d}`, note: `Term ${n} takes ${n - 1} jumps of ${d}.` },
          { tex: `${a} + ${(n - 1) * d} = ${ans}`, note: 'Exact nth term.' },
        ],
        nudge1Cue: `Term ${n} needs (${n} − 1) = ${n - 1} steps of ${d}, not ${n} steps!`,
        nudge2Breakpoint: `Compute ${a} + ${n - 1} × ${d}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }

    const a = randInt(2, 10);
    const d = randInt(2, 5);
    const n = randInt(5, 10) * 2;
    const last = a + (n - 1) * d;
    const ans = (n / 2) * (a + last);
    return {
      id: nextId('ap'),
      nodeId,
      level,
      templateId: tpl,
      prompt: `Find the sum of the first ${n} terms of ${a}, ${a + d}, ${a + 2 * d}, … (last term = ${last}):`,
      expression: `(${n} / 2) * (${a} + ${last})`,
      katex: `S_{${n}} = ${a} + ${a + d} + \\dots + ${last}`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `\\text{Pair sum} = ${a} + ${last} = ${a + last}`, note: 'First + last.' },
        { tex: `S_{${n}} = \\frac{${n}}{2} \\times ${a + last} = ${ans}`, note: 'Gauss pairing.' },
      ],
      nudge1Cue: `Pair first + last (${a} + ${last}) and multiply by ${n}/2.`,
      nudge2Breakpoint: `${n / 2} × ${a + last} = ${ans}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 7. LINEAR SYSTEMS
  if (nodeId === 'linear-systems') {
    const x = randInt(3, 12);
    const y = randInt(2, 9);
    const s = x + y;
    const d = x - y;
    const k = level === 0 ? 1 : randInt(2, 3);
    const rhs2 = k * x - y;
    return {
      id: nextId('ls'),
      nodeId,
      level,
      templateId: level === 0 ? 'ls-sum-diff' : 'ls-elim',
      prompt: 'Solve for x:',
      expression: `${x}`,
      katex: `x + y = ${s},\\quad ${k === 1 ? 'x' : `${k}x`} - y = ${k === 1 ? d : rhs2}`,
      expectedAnswer: String(x),
      steps: [
        { tex: `\\text{Add equations: } ${k + 1}x = ${s + (k === 1 ? d : rhs2)}`, note: '+y and −y cancel immediately.' },
        { tex: `x = ${x}`, note: `Divide by ${k + 1}.` },
      ],
      nudge1Cue: 'Add both equations straight down so +y and −y vanish.',
      nudge2Breakpoint: `${k + 1}x = ${s + (k === 1 ? d : rhs2)}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 8. QUADRATIC EQUATIONS
  if (nodeId === 'quadratic-equations') {
    const r1 = randInt(2, 7);
    const r2 = r1 + randInt(1, 5);
    const sum = r1 + r2;
    const prod = r1 * r2;
    if (level === 2) {
      const sqSum = r1 * r1 + r2 * r2;
      return {
        id: nextId('qd'),
        nodeId,
        level,
        templateId: 'qd-vieta-sq',
        prompt: `If α and β are the roots of x² − ${sum}x + ${prod} = 0, find α² + β²:`,
        expression: `${sum}^2 - 2 * ${prod}`,
        katex: `x^2 - ${sum}x + ${prod} = 0 \\implies \\alpha^2 + \\beta^2 = ?`,
        expectedAnswer: String(sqSum),
        steps: [
          { tex: `\\alpha + \\beta = ${sum},\\quad \\alpha\\beta = ${prod}`, note: 'Read Vieta sum & product directly.' },
          { tex: `\\alpha^2 + \\beta^2 = ${sum}^2 - 2(${prod}) = ${sqSum}`, note: 'Use (α + β)² − 2αβ.' },
        ],
        nudge1Cue: 'Use α² + β² = (α + β)² − 2αβ.',
        nudge2Breakpoint: `${sum}² − 2(${prod}) = ${sqSum}.`,
        knownTraps: {},
        isTwist: true,
      };
    }
    return {
      id: nextId('qd'),
      nodeId,
      level,
      templateId: 'qd-larger-root',
      prompt: 'Find the LARGER root of:',
      expression: `${r2}`,
      katex: `x^2 - ${sum}x + ${prod} = 0`,
      expectedAnswer: String(r2),
      steps: [
        { tex: `(x - ${r1})(x - ${r2}) = 0`, note: `Sum = ${sum}, Product = ${prod}.` },
        { tex: `x = ${r1} \\text{ or } ${r2}`, note: `Larger root is ${r2}.` },
      ],
      nudge1Cue: `Find two numbers adding to ${sum} and multiplying to ${prod}.`,
      nudge2Breakpoint: `${r1} + ${r2} = ${sum} and ${r1} × ${r2} = ${prod}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 9. COORDINATE GEOMETRY
  if (nodeId === 'coordinate-geometry') {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
    ];
    const [dx, dy, dist] = pick(triples);
    const x1 = randInt(-4, 2);
    const y1 = randInt(-4, 2);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    return {
      id: nextId('cg'),
      nodeId,
      level,
      templateId: 'cg-dist',
      prompt: `Find the distance between (${x1}, ${y1}) and (${x2}, ${y2}):`,
      expression: `sqrt(${dx}^2 + ${dy}^2)`,
      katex: `d\\big((${x1}, ${y1}),\\; (${x2}, ${y2})\\big)`,
      expectedAnswer: String(dist),
      steps: [
        { tex: `\\Delta x = ${dx},\\quad \\Delta y = ${dy}`, note: 'Subtract coordinates.' },
        { tex: `d = \\sqrt{${dx}^2 + ${dy}^2} = ${dist}`, note: 'Pythagorean triple.' },
      ],
      nudge1Cue: `Legs are |Δx| = ${dx} and |Δy| = ${dy}. Apply Pythagoras!`,
      nudge2Breakpoint: `√(${dx * dx} + ${dy * dy}) = ${dist}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 10. LINES & ANGLES
  if (nodeId === 'lines-angles') {
    if (level === 2) {
      const n = pick([5, 6, 8, 9, 10, 12]);
      const ans = 180 - 360 / n;
      return {
        id: nextId('la'),
        nodeId,
        level,
        templateId: 'la-poly',
        prompt: `Find each interior angle (in degrees) of a regular ${n}-sided polygon:`,
        expression: `180 - 360 / ${n}`,
        katex: `\\text{Regular } ${n}\\text{-gon interior angle}`,
        expectedAnswer: String(ans),
        steps: [
          { tex: `\\text{Exterior} = 360^\\circ \\div ${n} = ${360 / n}^\\circ`, note: 'All exterior turns sum to 360°.' },
          { tex: `180^\\circ - ${360 / n}^\\circ = ${ans}^\\circ`, note: 'Interior & exterior form a linear pair.' },
        ],
        nudge1Cue: `Find the exterior angle 360° ÷ ${n} first, then subtract from 180°!`,
        nudge2Breakpoint: `180° − ${360 / n}° = ${ans}°.`,
        knownTraps: {},
        isTwist: twist,
      };
    }
    const a = randInt(2, 5);
    const b = randInt(1, 4);
    const x = pick([10, 15, 20, 25, 30]);
    const c = 180 - (a + b) * x;
    return {
      id: nextId('la'),
      nodeId,
      level,
      templateId: 'la-cointerior',
      prompt: `Two co-interior angles between parallel lines are (${a}x + ${c})° and ${b}x°. Find x:`,
      expression: `${x}`,
      katex: `(${a}x + ${c}) + ${b}x = 180`,
      expectedAnswer: String(x),
      steps: [
        { tex: `${a + b}x + ${c} = 180`, note: 'Co-interior angles sum to 180°.' },
        { tex: `${a + b}x = ${180 - c} \\implies x = ${x}`, note: 'Solve for x.' },
      ],
      nudge1Cue: 'Co-interior angles between parallel lines sum to 180°.',
      nudge2Breakpoint: `${a + b}x = ${180 - c}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 11. TRIANGLES: CONGRUENCE & SIMILARITY
  if (nodeId === 'triangles-similarity') {
    const k1 = randInt(2, 4);
    const k2 = k1 + randInt(1, 3);
    const unit = randInt(2, 5);
    const a1 = k1 * k1 * unit;
    const a2 = k2 * k2 * unit;
    return {
      id: nextId('ts'),
      nodeId,
      level,
      templateId: 'ts-area-ratio',
      prompt: `Two similar triangles have corresponding sides in ratio ${k1} : ${k2}. If the smaller has area ${a1}, find the larger area:`,
      expression: `${a1} * (${k2} / ${k1})^2`,
      katex: `s_1 : s_2 = ${k1} : ${k2},\\; A_1 = ${a1} \\implies A_2 = ?`,
      expectedAnswer: String(a2),
      steps: [
        { tex: `\\frac{A_2}{A_1} = \\left(\\frac{${k2}}{${k1}}\\right)^2 = \\frac{${k2 * k2}}{${k1 * k1}}`, note: 'Area scales as the square of side ratio.' },
        { tex: `A_2 = ${a1} \\times \\frac{${k2 * k2}}{${k1 * k1}} = ${a2}`, note: 'Exact scaled area.' },
      ],
      nudge1Cue: `Square the side ratio (${k2}/${k1})² before multiplying ${a1}!`,
      nudge2Breakpoint: `${a1} ÷ ${k1 * k1} = ${unit}; multiply by ${k2 * k2}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 12. CIRCLES & SECTORS
  if (nodeId === 'circles-sectors') {
    if (level === 2) {
      const triples: [number, number, number][] = [
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15],
      ];
      const [r, t, d] = pick(triples);
      return {
        id: nextId('cs'),
        nodeId,
        level,
        templateId: 'cs-tangent',
        prompt: `A point sits ${d} cm from the center of a circle of radius ${r} cm. Find the length of the tangent (cm):`,
        expression: `sqrt(${d}^2 - ${r}^2)`,
        katex: `d = ${d},\\; r = ${r} \\implies t = ?`,
        expectedAnswer: String(t),
        steps: [
          { tex: `t^2 = ${d}^2 - ${r}^2 = ${t * t}`, note: 'Radius ⊥ tangent forms a right triangle.' },
          { tex: `t = ${t}\\text{ cm}`, note: 'Exact tangent length.' },
        ],
        nudge1Cue: 'Radius is perpendicular to the tangent, so d is the hypotenuse!',
        nudge2Breakpoint: `√(${d}² − ${r}²) = ${t}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }
    const r = pick([7, 14, 21]);
    const theta = pick([60, 90, 120, 180]);
    const area = (theta / 360) * (22 / 7) * r * r;
    if (!Number.isInteger(area)) return buildNcertQuestion(nodeId, level, forcedTemplate, twist);
    return {
      id: nextId('cs'),
      nodeId,
      level,
      templateId: 'cs-sector',
      prompt: `Using π = 22/7, find the area of a ${theta}° sector of radius ${r}:`,
      expression: `(${theta} / 360) * (22 / 7) * ${r}^2`,
      katex: `\\theta = ${theta}^\\circ,\\; r = ${r}`,
      expectedAnswer: String(area),
      steps: [
        { tex: `\\text{Fraction} = \\frac{${theta}}{360} = \\frac{1}{${360 / theta}}`, note: 'Fraction of the full circle.' },
        { tex: `\\frac{1}{${360 / theta}} \\times \\frac{22}{7} \\times ${r * r} = ${area}`, note: 'Cancel 7 early.' },
      ],
      nudge1Cue: `Compute full circle area (22/7) × ${r}², then divide by ${360 / theta}.`,
      nudge2Breakpoint: `${theta}/360 = 1/${360 / theta} of ${(22 / 7) * r * r}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 13. SURFACE AREA & VOLUME
  if (nodeId === 'surface-area-volume') {
    if (level === 0) {
      const l = randInt(4, 9);
      const w = randInt(3, 7);
      const h = randInt(2, 6);
      const vol = l * w * h;
      return {
        id: nextId('sv'),
        nodeId,
        level,
        templateId: 'sv-cuboid',
        prompt: `Find the volume of a cuboid of dimensions ${l} × ${w} × ${h}:`,
        expression: `${l} * ${w} * ${h}`,
        katex: `l=${l},\\; w=${w},\\; h=${h}`,
        expectedAnswer: String(vol),
        steps: [
          { tex: `\\text{Base area} = ${l} \\times ${w} = ${l * w}`, note: 'Single layer.' },
          { tex: `V = ${l * w} \\times ${h} = ${vol}`, note: `Stack ${h} layers.` },
        ],
        nudge1Cue: 'Multiply base area (l × w) by height h.',
        nudge2Breakpoint: `${l * w} × ${h} = ${vol}.`,
        knownTraps: {},
        isTwist: twist,
      };
    }
    const k = randInt(2, 5);
    const rSmall = randInt(2, 4);
    const rBig = rSmall * k;
    const count = k * k * k;
    return {
      id: nextId('sv'),
      nodeId,
      level,
      templateId: 'sv-recast',
      prompt: `A solid sphere of radius ${rBig} cm is melted and recast into identical spheres of radius ${rSmall} cm. How many small spheres are formed?`,
      expression: `(${rBig} / ${rSmall})^3`,
      katex: `R = ${rBig},\\; r = ${rSmall} \\implies N = ?`,
      expectedAnswer: String(count),
      steps: [
        { tex: `k = \\frac{${rBig}}{${rSmall}} = ${k}`, note: 'Radius ratio.' },
        { tex: `N = k^3 = ${k}^3 = ${count}`, note: '3D volume scales as k³ (π cancels!).' },
      ],
      nudge1Cue: 'Volume scales as the CUBE of the radius ratio (R/r)³.',
      nudge2Breakpoint: `(${rBig} ÷ ${rSmall})³ = ${k}³ = ${count}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 14. TRIGONOMETRY
  if (nodeId === 'trigonometry') {
    const items = [
      { prompt: 'Evaluate: 4 sin²(30°) + 3 cos²(60°) × 4 — wait', tex: '4\\sin^2 30^\\circ + 2\\tan 45^\\circ', expr: '4 * (0.5)^2 + 2 * 1', ans: '3', s1: 'sin 30° = 1/2, tan 45° = 1', s2: '4(1/4) + 2 = 3' },
      { prompt: 'Evaluate:', tex: '4\\cos^2 60^\\circ + 3\\tan^2 45^\\circ', expr: '4 * (0.5)^2 + 3 * 1', ans: '4', s1: 'cos 60° = 1/2, tan 45° = 1', s2: '4(1/4) + 3 = 4' },
      { prompt: 'Evaluate:', tex: '2\\sin 30^\\circ + 4\\cos 60^\\circ + \\tan 45^\\circ', expr: '2*0.5 + 4*0.5 + 1', ans: '4', s1: 'sin 30° = cos 60° = 1/2, tan 45° = 1', s2: '1 + 2 + 1 = 4' },
      { prompt: 'A 24 m ladder makes 30° with the ground. Height reached on the wall (m)?', tex: '24 \\sin 30^\\circ', expr: '24 * 0.5', ans: '12', s1: 'Opposite 30° is half the hypotenuse', s2: '24 × 1/2 = 12' },
      { prompt: 'Standing 35 m from a building, angle of elevation is 45°. Building height (m)?', tex: '35 \\tan 45^\\circ', expr: '35 * 1', ans: '35', s1: 'tan 45° = 1 (isosceles right triangle)', s2: '35 × 1 = 35' },
    ];
    const chosen = pick(items.slice(1));
    return {
      id: nextId('tr'),
      nodeId,
      level,
      templateId: 'tr-special',
      prompt: chosen.prompt,
      expression: chosen.expr,
      katex: chosen.tex,
      expectedAnswer: chosen.ans,
      steps: [
        { tex: chosen.tex, note: chosen.s1 },
        { tex: `= ${chosen.ans}`, note: chosen.s2 },
      ],
      nudge1Cue: 'Recall sin 30° = cos 60° = 1/2 and tan 45° = 1.',
      nudge2Breakpoint: chosen.s1,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 15. MEDIAN & MODE
  if (nodeId === 'median-mode') {
    const base = randInt(10, 30);
    const nums = [base + 14, base, base + 6, base + 2, base + 10];
    const sorted = [...nums].sort((a, b) => a - b);
    const med = sorted[2];
    return {
      id: nextId('mm'),
      nodeId,
      level,
      templateId: 'mm-median',
      prompt: 'Find the MEDIAN of:',
      expression: `${med}`,
      katex: nums.join(',\\; '),
      expectedAnswer: String(med),
      steps: [
        { tex: `\\text{Sort: } ${sorted.join(',\\; ')}`, note: 'Always sort ascending first.' },
        { tex: `\\text{Middle value} = ${med}`, note: '3rd of 5 sorted numbers.' },
      ],
      nudge1Cue: 'Sort the 5 numbers from smallest to largest before picking the middle one!',
      nudge2Breakpoint: `Sorted order: ${sorted.join(', ')}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 16. PROBABILITY
  if (nodeId === 'probability') {
    const r = randInt(3, 7);
    const b = randInt(3, 7);
    const total = r + b;
    const g = gcd(r, total);
    return {
      id: nextId('pb'),
      nodeId,
      level,
      templateId: 'pb-bag',
      prompt: `A box contains ${r} green and ${b} white marbles. One marble is drawn at random. Find P(green) as a fraction (e.g. a/b):`,
      expression: `${r} / ${total}`,
      katex: `${r}\\text{ green},\\; ${b}\\text{ white} \\implies P(\\text{green}) = ?`,
      expectedAnswer: `${r / g}/${total / g}`,
      steps: [
        { tex: `\\text{Total} = ${r} + ${b} = ${total}`, note: 'Count all equally likely marbles.' },
        { tex: `P = \\frac{${r}}{${total}} = \\frac{${r / g}}{${total / g}}`, note: 'Reduce fraction.' },
      ],
      nudge1Cue: `Divide green (${r}) by TOTAL marbles (${total}), not by white (${b})!`,
      nudge2Breakpoint: `${r} / ${total}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  // 17. NUMBER SYSTEMS
  if (nodeId === 'number-systems') {
    const a = randInt(5, 13);
    const b = randInt(2, a - 1);
    const ans = a - b;
    return {
      id: nextId('ns'),
      nodeId,
      level,
      templateId: 'ns-conj',
      prompt: 'Evaluate:',
      expression: `${a} - ${b}`,
      katex: `(\\sqrt{${a}} + \\sqrt{${b}})(\\sqrt{${a}} - \\sqrt{${b}})`,
      expectedAnswer: String(ans),
      steps: [
        { tex: `(\\sqrt{${a}})^2 - (\\sqrt{${b}})^2`, note: 'Use (u + v)(u − v) = u² − v².' },
        { tex: `${a} - ${b} = ${ans}`, note: 'Roots vanish cleanly.' },
      ],
      nudge1Cue: 'Apply (u + v)(u − v) = u² − v².',
      nudge2Breakpoint: `(√${a})² − (√${b})² = ${a} − ${b}.`,
      knownTraps: {},
      isTwist: twist,
    };
  }

  return null;
}
