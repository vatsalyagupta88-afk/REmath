import type { TopicContent } from '../../types/curriculum';

type Wave1Id =
  | 'factors-hcf-lcm'
  | 'decimals'
  | 'direct-inverse-proportion'
  | 'squares-cubes-roots'
  | 'algebraic-identities'
  | 'arithmetic-progressions'
  | 'median-mode'
  | 'number-systems';

export const NCERT_WAVE1_CONTENT: Record<Wave1Id, TopicContent> = {
  'factors-hcf-lcm': {
    nodeId: 'factors-hcf-lcm',
    zeroWarmupNote: 'Split the 6 × 8 grid into the largest possible equal squares to see HCF visually.',
    fastTrackSummary: 'Gate cleared. Use HCF × LCM = a × b and prime-power comparison on Level 2.',
    beats: [
      {
        id: 'hcf-b1',
        title: 'HCF = largest square tile that fits cleanly',
        say: 'You want to tile a 12 m × 18 m floor using identical square tiles with zero cutting.',
        predict: {
          question: 'What is the largest possible side length (m) of one square tile?',
          answer: '6',
          traps: [
            { value: '36', message: '36 is the LCM (bigger than the room!). A tile must divide BOTH 12 and 18.' },
            { value: '2', message: '2 × 2 tiles fit, but you can fit even larger 6 × 6 tiles.' },
          ],
        },
        reveal: {
          text: '12 = 2² × 3 and 18 = 2 × 3². Their shared prime overlap is 2¹ × 3¹ = 6.',
          tex: '\\text{HCF}(12, 18) = 2^1 \\times 3^1 = 6',
        },
      },
      {
        id: 'hcf-b2',
        title: 'LCM = when two rhythms sync up again',
        say: 'Bell A rings every 12 minutes; Bell B rings every 18 minutes. Both ring together at 9:00 AM.',
        predict: {
          question: 'After how many minutes do they ring together again?',
          answer: '36',
          traps: [{ value: '216', message: '12 × 18 = 216 works, but they meet much earlier at 36 minutes!' }],
        },
        reveal: {
          text: 'LCM takes the highest power of every prime present: 2² × 3² = 36.',
          tex: '\\text{LCM}(12, 18) = 2^2 \\times 3^2 = 36',
        },
      },
      {
        id: 'hcf-b3',
        title: 'The product invariant',
        say: 'Multiply HCF(12, 18) × LCM(12, 18) and compare with 12 × 18.',
        reveal: {
          text: 'HCF keeps min(powers) and LCM keeps max(powers). Since min + max = total, HCF × LCM ALWAYS equals a × b for any two positive integers.',
          tex: '\\text{HCF}(a,b) \\times \\text{LCM}(a,b) = a \\times b',
        },
        check: {
          question: 'Why does HCF(a, b) × LCM(a, b) = a × b hold for two numbers?',
          options: [
            { text: 'Because for every prime, min(p, q) + max(p, q) = p + q', correct: true, feedback: 'Exactly — every prime factor from a and b is counted once in either HCF or LCM.' },
            { text: 'It also works identically for three numbers a, b, c', correct: false, feedback: 'Careful! For 3 numbers, HCF × LCM ≠ a × b × c (test 2, 2, 2: 2 × 2 = 4 ≠ 8).' },
          ],
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Two-Number Product Rule', tex: '\\text{HCF}(a,b) \\times \\text{LCM}(a,b) = a \\times b' },
        { label: 'Prime-Power Method', tex: '\\text{HCF} = \\prod p^{\\min},\\quad \\text{LCM} = \\prod p^{\\max}' },
        { label: 'Divisibility by 3 & 9', tex: '3 \\mid n \\iff 3 \\mid \\text{digit sum}' },
        { label: 'Number of Divisors', tex: 'n = p^a q^b \\implies d(n) = (a+1)(b+1)' },
      ],
      goDeeper: [
        {
          title: 'Euclid’s subtraction shortcut for big HCFs',
          body: 'Any common divisor of a and b also divides (a − b). So HCF(105, 91) = HCF(91, 14) = HCF(14, 7) = 7 — zero factor trees needed!',
          tex: '\\text{HCF}(a, b) = \\text{HCF}(b, a \\bmod b)',
        },
      ],
      relatedNodeIds: ['multiplication', 'fractions-bar', 'squares-cubes-roots'],
    },
    tryFirstPuzzle: {
      prompt: 'HCF of two numbers is 6 and their LCM is 72. One number is 18. Find the other:',
      expressionTex: '\\text{HCF}=6,\\; \\text{LCM}=72,\\; a=18 \\implies b=?',
      placeholder: 'b',
      expectedAnswer: '24',
      correctInsight: 'b = (6 × 72) ÷ 18 = 6 × 4 = 24.',
      commonTrapValue: '12',
      commonTrapNote: 'Check HCF(18, 12) = 6, LCM(18, 12) = 36 ≠ 72.',
      widgetPayload: { rows: 6, cols: 8, splitCol: 2 },
    },
    derivationPayload: { rows: 6, cols: 8, splitCol: 2 },
    derivationSteps: [
      { id: 'h1', title: 'Factor into primes', body: 'Break each number into prime atoms.', tex: '12 = 2^2 \\cdot 3,\\; 18 = 2 \\cdot 3^2', progress: 0.33 },
      { id: 'h2', title: 'Overlap gives HCF', body: 'Shared prime powers form the largest common divisor.', tex: '\\text{HCF} = 6', progress: 0.66 },
      { id: 'h3', title: 'Union gives LCM', body: 'Highest prime powers form the first common multiple.', tex: '\\text{LCM} = 36', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'hcf-trap-1',
        title: 'Using HCF × LCM = a × b × c for three numbers',
        wrongExampleTex: '\\text{HCF}(2,2,2) \\times \\text{LCM}(2,2,2) \\stackrel{?}{=} 2 \\times 2 \\times 2',
        whyItBreaks: '2 × 2 = 4, not 8. The product law holds ONLY for pairs of numbers.',
        fixCue: 'Use prime powers directly whenever 3 or more numbers appear.',
        proofWidgetId: 'multiplication-area-grid',
        proofPayload: { rows: 2, cols: 6, splitCol: 2 },
        proofCaption: 'Pair prime powers cleanly rather than multiplying all three.',
      },
    ],
    shortcuts: [
      { id: 'hcf-sc-1', title: 'Difference Filter for HCF', ruleTex: '\\text{HCF}(a,b) \\mid (a - b)', whenToUse: 'Large close numbers like HCF(203, 217): 217 − 203 = 14 → check 7!', exampleTex: '\\text{HCF}(203, 217) = 7' },
      { id: 'hcf-sc-2', title: 'Coprime Shortcut', ruleTex: '\\text{HCF}=1 \\implies \\text{LCM}(a,b) = ab', whenToUse: 'Consecutive integers like 14 and 15 are always coprime.', exampleTex: '\\text{LCM}(14, 15) = 210' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Prime-Bot',
        problemTex: '\\text{Find LCM}(12, 18)',
        lines: [
          { id: 'l1', tex: '12 = 2^2 \\times 3,\\quad 18 = 2 \\times 3^2', explanation: 'Prime factorises both.' },
          { id: 'l2', tex: '\\text{LCM} = 2^3 \\times 3^3 = 216', explanation: 'Added exponents instead of taking max!' },
        ],
        brokenLineIndex: 1,
        brokenReason: 'Adding exponents computes 12 × 18 = 216. LCM takes the MAXIMUM exponent of each prime: 2² × 3² = 36.',
        counterexamplePrompt: 'Which simple pair breaks Prime-Bot’s exponent-adding rule?',
        counterexampleOptions: [
          { id: 'c1', label: 'LCM(4, 4)', valueTex: '\\text{LCM}(4,4)=4 \\text{ (bot gets 16)}', isCorrect: true, note: 'LCM of identical numbers is the number itself, never its square.' },
          { id: 'c2', label: 'LCM(2, 3)', valueTex: '6', isCorrect: false, note: 'Coprime pairs hide the bug.' },
          { id: 'c3', label: 'LCM(1, 5)', valueTex: '5', isCorrect: false, note: '1 hides the bug.' },
        ],
      },
      parsons: {
        prompt: 'Order the proof finding the second number when HCF = 8, LCM = 96, first number = 24:',
        cards: [
          { id: 'p1', tex: 'a \\times b = \\text{HCF} \\times \\text{LCM}', label: 'Product law' },
          { id: 'p2', tex: '24 \\times b = 8 \\times 96', label: 'Substitute' },
          { id: 'p3', tex: 'b = \\frac{8 \\times 96}{24} = 8 \\times 4 = 32', label: 'Cancel 96 ÷ 24' },
          { id: 'p4', tex: 'b = 96 - 24 = 72', label: 'Subtracted instead of divided', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'HCF and LCM relate multiplicatively, never by subtraction.',
      },
      reverseSandbox: {
        prompt: 'Build a 6 × 8 rectangle and split it at column 2 to show a clean HCF = 2 strip.',
        targetLabel: 'Build 6 × 8',
        hint: 'Set 6 rows, 8 columns, and slide Split to 2.',
        widgetPayload: { rows: 4, cols: 6, splitCol: 0, targetArea: 48, requireSplit: true },
      },
    },
  },

  decimals: {
    nodeId: 'decimals',
    zeroWarmupNote: 'Think of each decimal place as a clean fraction over 10, 100, or 1000.',
    fastTrackSummary: 'Gate cleared. Watch out for dividing by decimals smaller than 1 (it makes numbers LARGER!).',
    beats: [
      {
        id: 'dec-b1',
        title: 'Decimals are just base-10 fractions',
        say: 'Compute 0.2 × 0.3 mentally.',
        predict: {
          question: 'What is 0.2 × 0.3?',
          answer: '0.06',
          traps: [{ value: '0.6', message: '0.6 is bigger than 0.3! (2/10) × (3/10) = 6/100 = 0.06.' }],
        },
        reveal: {
          text: 'Multiplying tenths by tenths produces hundredths — count the total decimal places.',
          tex: '0.2 \\times 0.3 = \\frac{2}{10} \\times \\frac{3}{10} = \\frac{6}{100} = 0.06',
        },
      },
      {
        id: 'dec-b2',
        title: 'Dividing by a small decimal makes the answer BIGGER',
        say: 'A 6-meter ribbon is cut into 0.25-meter pieces.',
        predict: {
          question: 'How many pieces do you get?',
          answer: '24',
          traps: [{ value: '1.5', message: '1.5 is 6 × 0.25! Asking how many quarters fit in 6 meters gives 6 × 4 = 24.' }],
        },
        reveal: {
          text: 'Shift both decimal points right by the same power of 10 (×100): 6 ÷ 0.25 = 600 ÷ 25 = 24.',
          tex: '\\frac{6}{0.25} = \\frac{600}{25} = 24',
        },
      },
      {
        id: 'dec-b3',
        title: 'Comparing decimals by place value, not digit count',
        say: 'Which is larger: 0.4 or 0.385?',
        reveal: {
          text: 'Pad trailing zeros to align columns: 0.400 > 0.385. Tenths always beat hundredths.',
          tex: '0.4 = 0.400 > 0.385',
        },
        check: {
          question: 'Why does 12 ÷ 0.5 equal 24 instead of 6?',
          options: [
            { text: 'Because dividing by 1/2 counts how many halves fit inside 12 (24 halves)', correct: true, feedback: 'Spot on — dividing by any number between 0 and 1 scales the value up.' },
            { text: 'Because decimal division always doubles the number', correct: false, feedback: 'Only dividing by 0.5 doubles; dividing by 0.25 quadruples.' },
          ],
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Multiply Decimals', tex: '10^{-a} \\times 10^{-b} = 10^{-(a+b)}', note: 'Sum the decimal place counts.' },
        { label: 'Clear Divisor Decimal', tex: '\\frac{A}{B} = \\frac{A \\times 10^k}{B \\times 10^k}', note: 'Shift both top & bottom equally.' },
        { label: 'Fast Decimal-Fraction Bridges', tex: '0.125 = \\tfrac{1}{8},\\; 0.25 = \\tfrac{1}{4},\\; 0.75 = \\tfrac{3}{4}' },
      ],
      goDeeper: [
        {
          title: 'Which fractions terminate cleanly as decimals?',
          body: 'In reduced form p/q, a fraction terminates in base 10 ONLY if q has no prime factors other than 2 and 5 (the prime factors of 10). That’s why 1/8 = 0.125 terminates while 1/3 = 0.333… repeats forever.',
        },
      ],
      relatedNodeIds: ['fractions-bar', 'number-systems', 'ratios-percentages'],
    },
    tryFirstPuzzle: {
      prompt: 'Evaluate mentally:',
      expressionTex: '\\frac{4.8}{0.16}',
      placeholder: 'Value',
      expectedAnswer: '30',
      correctInsight: 'Shift both ×100: 480 ÷ 16 = 30.',
      commonTrapValue: '3',
      commonTrapNote: 'Shifted numerator ×10 and denominator ×100 — both must shift by ×100!',
      widgetPayload: { start: 2, hops: [5], target: 7, min: 0, max: 10, unitFloor: true, expr: '0.2 + 0.5' },
    },
    derivationPayload: { start: 2, hops: [5], target: 7, min: 0, max: 10, unitFloor: true, expr: '0.2 + 0.5' },
    derivationSteps: [
      { id: 'd1', title: 'Base-10 fractions', body: 'Every decimal place is a power of 1/10.', tex: '0.25 = \\frac{25}{100}', progress: 0.33 },
      { id: 'd2', title: 'Add place counts on ×', body: 'Tenths × tenths = hundredths.', tex: '0.2 \\times 0.3 = 0.06', progress: 0.66 },
      { id: 'd3', title: 'Scale both sides on ÷', body: 'Multiply numerator and denominator by 10ᵏ.', tex: '6 \\div 0.25 = 600 \\div 25 = 24', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'dec-trap-1',
        title: 'Thinking 0.3 × 0.3 = 0.9',
        wrongExampleTex: '0.3 \\times 0.3 \\stackrel{?}{=} 0.9',
        whyItBreaks: '0.3 is 3/10, so (3/10)² = 9/100 = 0.09 — squaring a number under 1 makes it SMALLER.',
        fixCue: 'Count total digits after the decimal point (1 + 1 = 2 places → 0.09).',
        proofWidgetId: 'fraction-bar-slicer',
        proofPayload: { mode: 'fractions', numA: 3, denA: 10, numB: 1, denB: 10 },
        proofCaption: 'Three tenths of three tenths is 9 hundredths (0.09), not 9 tenths.',
      },
    ],
    shortcuts: [
      { id: 'dec-sc-1', title: 'Fraction Bridge for 0.125 / 0.25', ruleTex: 'x \\times 0.125 = x \\div 8,\\quad x \\div 0.25 = 4x', whenToUse: 'Turn messy decimals into 1-step integer operations.', exampleTex: '64 \\times 0.125 = 64 \\div 8 = 8' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Dot-Bot',
        problemTex: '4.5 \\div 0.15',
        lines: [
          { id: 'l1', tex: '= 45 \\div 15', explanation: 'Shifted 4.5 by ×10 but 0.15 by ×100!' },
          { id: 'l2', tex: '= 3', explanation: 'Off by a factor of 10.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Both numerator and denominator must multiply by 100: 450 ÷ 15 = 30.',
        counterexamplePrompt: 'Quick sanity check on 4.5 ÷ 0.15:',
        counterexampleOptions: [
          { id: 'c1', label: '3 × 0.15 = 0.45 ≠ 4.5', valueTex: '30 \\times 0.15 = 4.5', isCorrect: true, note: 'Multiplying back catches place-value errors instantly.' },
          { id: 'c2', label: '4.5 > 0.15', valueTex: '4.5 > 0.15', isCorrect: false, note: 'Both 3 and 30 are > 1.' },
        ],
      },
      parsons: {
        prompt: 'Order the clean evaluation of 0.36 ÷ 0.04:',
        cards: [
          { id: 'p1', tex: '\\frac{0.36}{0.04} = \\frac{0.36 \\times 100}{0.04 \\times 100}', label: 'Scale both ×100' },
          { id: 'p2', tex: '= \\frac{36}{4}', label: 'Integer ratio' },
          { id: 'p3', tex: '= 9', label: 'Exact quotient' },
          { id: 'p4', tex: '= 0.09', label: 'Kept decimal places unnecessarily', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Equal decimal places in numerator and denominator cancel cleanly.',
      },
      reverseSandbox: {
        prompt: 'Move from 2 tenths to 7 tenths on the track.',
        targetLabel: 'Land on 7',
        hint: 'Drag the blue puck right by +5 tenths.',
        widgetPayload: { start: 2, hops: [], target: 7, min: 0, max: 10, unitFloor: true, expr: '0.2 + 0.5' },
      },
    },
  },

  'direct-inverse-proportion': {
    nodeId: 'direct-inverse-proportion',
    zeroWarmupNote: 'Ask first: if A doubles, does B double (direct) or halve (inverse)?',
    fastTrackSummary: 'Gate cleared. Use constant product x₁y₁ = x₂y₂ for workers, pipes, and speed-time.',
    beats: [
      {
        id: 'prop-b1',
        title: 'Direct vs. inverse: spot which invariant holds',
        say: '6 painters finish a hall in 8 days. Now 12 painters work at the same rate.',
        predict: {
          question: 'How many days do 12 painters take?',
          answer: '4',
          traps: [{ value: '16', message: '16 assumes more painters take MORE time! Twice the painters takes HALF the time.' }],
        },
        reveal: {
          text: 'Total work = painters × days = 48 painter-days is constant, so doubling painters halves days.',
          tex: 'x_1 y_1 = x_2 y_2 \\implies 6 \\times 8 = 12 \\times d \\implies d = 4',
        },
      },
      {
        id: 'prop-b2',
        title: 'Speed × Time = Constant Distance',
        say: 'Increasing your speed by 25% (×5/4) lets you cover the same route faster.',
        act: {
          instruction: 'See the linked bars: +25% speed pairs with −20% time to return to 100% distance.',
          widgetId: 'ratio-percent-bar',
          payload: { mode: 'percent', base: 100, pct1: 25, pct2: -20 },
        },
        reveal: {
          text: 'Because speed × time = distance, multiplying speed by 5/4 multiplies time by its reciprocal 4/5 (−20%).',
          tex: '\\left(\\frac{5}{4}v\\right)\\left(\\frac{4}{5}t\\right) = vt',
        },
      },
      {
        id: 'prop-b3',
        title: 'Direct proportion keeps the ratio constant',
        say: 'A car burns 9 L of fuel over 135 km. How many liters for 225 km at the same efficiency?',
        predict: {
          question: 'Liters needed?',
          answer: '15',
        },
        reveal: {
          text: 'Efficiency is 135 ÷ 9 = 15 km/L constant, so 225 ÷ 15 = 15 L.',
          tex: '\\frac{9}{135} = \\frac{L}{225} \\implies L = 15',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Direct Proportion', tex: '\\frac{y_1}{x_1} = \\frac{y_2}{x_2}', note: 'Cost vs quantity, distance vs time.' },
        { label: 'Inverse Proportion', tex: 'x_1 y_1 = x_2 y_2', note: 'Workers vs days, speed vs time.' },
        { label: 'Man-Days Work Law', tex: '\\frac{M_1 D_1 H_1}{W_1} = \\frac{M_2 D_2 H_2}{W_2}', note: 'Aptitude work-rate staple.' },
      ],
      goDeeper: [
        {
          title: 'Why cross-multiplying blindly breaks on inverse problems',
          body: 'Students trained to set up a/b = c/d on every word problem get 16 days for 12 painters. Always test the direction mentally ("more workers → fewer days") before writing the equation.',
        },
      ],
      relatedNodeIds: ['ratios-percentages', 'fractions-bar'],
    },
    tryFirstPuzzle: {
      prompt: '15 workers build a wall in 12 days. How many workers are needed to finish it in 9 days?',
      expressionTex: '15 \\times 12 = W \\times 9',
      placeholder: 'Workers',
      expectedAnswer: '20',
      correctInsight: 'Total work = 180 worker-days; 180 ÷ 9 = 20 workers.',
      commonTrapValue: '11.25',
      commonTrapNote: 'Used direct proportion — fewer days requires MORE workers!',
      widgetPayload: { mode: 'percent', base: 100, pct1: 25, pct2: -20 },
    },
    derivationPayload: { mode: 'percent', base: 100, pct1: 25, pct2: -20 },
    derivationSteps: [
      { id: 'pr1', title: 'Check direction', body: 'Does doubling A double or halve B?', tex: 'A\\uparrow \\implies B\\downarrow', progress: 0.33 },
      { id: 'pr2', title: 'Lock the invariant', body: 'Direct locks y/x; inverse locks xy.', tex: 'x_1 y_1 = x_2 y_2', progress: 0.66 },
      { id: 'pr3', title: 'Scale by reciprocal', body: 'If A scales by p/q, inverse B scales by q/p.', tex: '\\frac{5}{4} \\leftrightarrow \\frac{4}{5}', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'prop-trap-1',
        title: 'Using direct cross-multiplication on inverse work/speed problems',
        wrongExampleTex: '\\frac{6\\text{ men}}{8\\text{ days}} \\stackrel{?}{=} \\frac{12\\text{ men}}{d} \\implies d = 16',
        whyItBreaks: 'Doubling the workforce cannot double the time required.',
        fixCue: 'Equate total man-days: 6 × 8 = 12 × d → d = 4.',
        proofWidgetId: 'ratio-percent-bar',
        proofPayload: { mode: 'percent', base: 100, pct1: 100, pct2: -50 },
        proofCaption: 'Doubling (+100%) requires halving (−50%) to keep the product at 100.',
      },
    ],
    shortcuts: [
      { id: 'prop-sc-1', title: 'Reciprocal Speed-Time Flip', ruleTex: 'v \\times \\frac{a}{b} \\implies t \\times \\frac{b}{a}', whenToUse: 'Aptitude late/early arrival speed problems.', exampleTex: '\\text{Speed } \\times \\tfrac{3}{4} \\implies \\text{Time } \\times \\tfrac{4}{3} \\; (+\\tfrac{1}{3}\\text{ late})' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Rate-Bot',
        problemTex: '8\\text{ pumps drain a tank in } 6\\text{ hr}.\\text{ Time for } 12\\text{ pumps?}',
        lines: [
          { id: 'l1', tex: '\\frac{8}{6} = \\frac{12}{t}', explanation: 'Set up direct proportion instead of inverse!' },
          { id: 'l2', tex: 't = 9\\text{ hr}', explanation: 'Claims more pumps take longer.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Pumps × hours is constant (48 pump-hours), so 12 × t = 48 → t = 4 hr.',
        counterexamplePrompt: 'Why is 9 hr impossible?',
        counterexampleOptions: [
          { id: 'c1', label: '12 pumps > 8 pumps, so time must be < 6 hr', valueTex: '48 \\div 12 = 4\\text{ hr}', isCorrect: true, note: 'Direction check catches direct/inverse swaps immediately.' },
          { id: 'c2', label: '9 is odd', valueTex: '9', isCorrect: false, note: 'Parity isn’t the issue.' },
        ],
      },
      parsons: {
        prompt: 'Order the solution: 10 machines make a batch in 15 hr; time for 25 machines:',
        cards: [
          { id: 'p1', tex: '\\text{Total machine-hours} = 10 \\times 15 = 150', label: 'Constant product' },
          { id: 'p2', tex: '25 \\times t = 150', label: 'Inverse equation' },
          { id: 'p3', tex: 't = 150 \\div 25 = 6\\text{ hr}', label: 'Solve t' },
          { id: 'p4', tex: 't = 15 \\times \\frac{25}{10} = 37.5', label: 'Direct scaling error', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'More machines shrink the time.',
      },
      reverseSandbox: {
        prompt: 'Adjust Step 1 (+25%) and Step 2 so the product returns to exactly 100.',
        targetLabel: 'Return to 100',
        hint: 'Pair +25% with −20%.',
        widgetPayload: { mode: 'percent', base: 100, pct1: 25, pct2: -10, targetFinal: 100 },
      },
    },
  },

  'squares-cubes-roots': {
    nodeId: 'squares-cubes-roots',
    zeroWarmupNote: 'A perfect square builds an equal-sided grid; every prime factor appears an even number of times.',
    fastTrackSummary: 'Gate cleared. Use last-digit rules and bracketing to pull 3- and 4-digit roots mentally.',
    beats: [
      {
        id: 'sq-b1',
        title: 'Why perfect squares never end in 2, 3, 7, or 8',
        say: 'Square every single digit 0–9: the last digits are only 0, 1, 4, 9, 6, 5.',
        predict: {
          question: 'Can 4,287 be a perfect square? Enter 1 for Yes, 0 for No.',
          answer: '0',
        },
        reveal: {
          text: 'No digit squared ends in 7, so 4,287 is instantly ruled out without computing a single root.',
          tex: 'd^2 \\bmod 10 \\in \\{0, 1, 4, 5, 6, 9\\}',
        },
      },
      {
        id: 'sq-b2',
        title: 'Mental square root in 3 seconds',
        say: 'Find √576: 20² = 400 and 30² = 900, so it is in the 20s. Last digit 6 means 24 or 26.',
        predict: {
          question: 'Since 25² = 625 > 576, what is √576?',
          answer: '24',
          traps: [{ value: '26', message: '26² must be larger than 25² = 625, whereas 576 < 625!' }],
        },
        reveal: {
          text: 'Bracketing against 25² = 625 eliminates 26 immediately → √576 = 24.',
          tex: '20^2 < 576 < 25^2 \\implies \\sqrt{576} = 24',
        },
      },
      {
        id: 'sq-b3',
        title: 'Smallest multiplier to complete a square',
        say: '72 = 2³ × 3². One factor of 2 is left unpaired.',
        predict: {
          question: 'Smallest positive integer to multiply 72 by to make a perfect square?',
          answer: '2',
        },
        reveal: {
          text: '72 × 2 = 144 = 12². Every prime exponent is now even (2⁴ × 3²).',
          tex: '72 = 2^3 \\cdot 3^2 \\xrightarrow{\\times 2} 2^4 \\cdot 3^2 = 12^2',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Ending-in-5 Square Trick', tex: '(10a + 5)^2 = 100a(a+1) + 25', note: 'e.g. 35² = (3×4)25 = 1225.' },
        { label: 'Sum of First n Odd Numbers', tex: '1 + 3 + 5 + \\dots + (2n-1) = n^2' },
        { label: 'Consecutive Square Gap', tex: '(n+1)^2 - n^2 = 2n + 1', note: '21² = 20² + 41 = 441.' },
        { label: 'Cube Last Digits', tex: '2^3\\to 8,\\; 3^3\\to 7,\\; 7^3\\to 3,\\; 8^3\\to 2', note: 'Every digit 0–9 has a unique cube ending!' },
      ],
      goDeeper: [
        {
          title: 'Why cube roots of 6-digit cubes are even easier than square roots',
          body: 'Every digit 0–9 produces a UNIQUE last digit when cubed (no ambiguity like 4 vs 6!). So for ∛17576: ending in 6 fixes ones = 6; dropping the last 3 digits leaves 17 (between 2³=8 and 3³=27) → 26 instantly.',
        },
      ],
      relatedNodeIds: ['factors-hcf-lcm', 'exponents-logs', 'visual-geometry'],
    },
    tryFirstPuzzle: {
      prompt: 'Find the exact square root mentally:',
      expressionTex: '\\sqrt{1225}',
      placeholder: 'Root',
      expectedAnswer: '35',
      correctInsight: 'Ends in 25 → ones = 5; 12 = 3 × 4 → tens = 3 → 35.',
      commonTrapValue: '45',
      commonTrapNote: '45² = (4×5)25 = 2025.',
      widgetPayload: { rows: 6, cols: 6, splitCol: 0 },
    },
    derivationPayload: { rows: 6, cols: 6, splitCol: 0 },
    derivationSteps: [
      { id: 'sq1', title: 'Equal sides', body: 'A square has identical rows and columns.', tex: 'n \\times n = n^2', progress: 0.33 },
      { id: 'sq2', title: 'Even prime powers', body: 'Every prime factor splits equally between row and column.', tex: '36 = 2^2 \\cdot 3^2', progress: 0.66 },
      { id: 'sq3', title: 'Bracket roots', body: 'Use clean tens and ×5 anchors to narrow down.', tex: '20^2 < 576 < 25^2', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'sq-trap-1',
        title: 'Splitting √(a + b) as √a + √b',
        wrongExampleTex: '\\sqrt{9 + 16} \\stackrel{?}{=} \\sqrt{9} + \\sqrt{16} = 7',
        whyItBreaks: '√25 = 5, never 7. Square roots distribute over MULTIPLICATION, never addition.',
        fixCue: 'Add inside the root completely first: √(9 + 16) = √25 = 5.',
        proofWidgetId: 'multiplication-area-grid',
        proofPayload: { rows: 5, cols: 5, splitCol: 0 },
        proofCaption: 'Area 25 is a 5 × 5 square, far smaller than a 7 × 7 square (49).',
      },
    ],
    shortcuts: [
      { id: 'sq-sc-1', title: 'Squares Ending in 5', ruleTex: '(a5)^2 = [a(a+1)]25', whenToUse: 'Instant anchors for bracketing any square root.', exampleTex: '65^2 = (6 \\times 7)25 = 4225' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Root-Bot',
        problemTex: '\\sqrt{36 + 64}',
        lines: [
          { id: 'l1', tex: '= \\sqrt{36} + \\sqrt{64}', explanation: 'Split the square root over addition!' },
          { id: 'l2', tex: '= 6 + 8 = 14', explanation: 'Gets 14 instead of 10.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Roots do not distribute over +: √(36 + 64) = √100 = 10.',
        counterexamplePrompt: 'Which tiny pair breaks Root-Bot immediately?',
        counterexampleOptions: [
          { id: 'c1', label: '√(9 + 16) = 5 ≠ 7', valueTex: '5 \\neq 3 + 4', isCorrect: true, note: '3-4-5 triangle proves √(a² + b²) < a + b.' },
          { id: 'c2', label: '√(9 + 0) = 3', valueTex: '3', isCorrect: false, note: 'Zero hides the error.' },
        ],
      },
      parsons: {
        prompt: 'Order the mental root of √729:',
        cards: [
          { id: 'p1', tex: '25^2 = 625 < 729 < 30^2 = 900', label: 'Bracket between 25 and 30' },
          { id: 'p2', tex: '\\text{Ends in } 9 \\implies \\text{ones digit is } 3 \\text{ or } 7', label: 'Last-digit filter' },
          { id: 'p3', tex: '\\text{Only } 27 \\text{ lies between } 25 \\text{ and } 30', label: 'Exact root = 27' },
          { id: 'p4', tex: '729 \\div 2 = 364.5', label: 'Divided by 2 instead of taking root', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Square root undoes squaring, not doubling.',
      },
      reverseSandbox: {
        prompt: 'Build a 6 × 6 perfect square (area 36) with no split.',
        targetLabel: 'Build 6 × 6',
        hint: 'Set 6 rows and 6 columns.',
        widgetPayload: { rows: 4, cols: 5, splitCol: 0, targetArea: 36, requireSplit: false },
      },
    },
  },

  'algebraic-identities': {
    nodeId: 'algebraic-identities',
    zeroWarmupNote: 'Split an (a + b) square into 4 tiles so you see both ab rectangles around a² and b².',
    fastTrackSummary: 'Gate cleared. Use (a + b)² and a² − b² to crush mental arithmetic and x + 1/x aptitude problems.',
    beats: [
      {
        id: 'id-b1',
        title: 'Why (a + b)² ≠ a² + b²',
        say: 'Compare (5 + 3)² = 64 against 5² + 3² = 34. Where did the missing 30 tiles go?',
        predict: {
          question: 'How many tiles are missing between 5² + 3² and (5 + 3)²?',
          answer: '30',
        },
        reveal: {
          text: 'The two rectangular strips of size 5 × 3 (= 15 each) contribute 2ab = 30 tiles.',
          tex: '(a + b)^2 = a^2 + 2ab + b^2',
        },
      },
      {
        id: 'id-b2',
        title: 'The x + 1/x aptitude classic',
        say: 'Suppose x + 1/x = 5. Square both sides to find x² + 1/x² without ever finding x!',
        predict: {
          question: 'What is x² + 1/x²?',
          answer: '23',
          traps: [{ value: '25', message: 'You forgot the middle 2(x)(1/x) = 2! Subtract 2 from 25.' }],
        },
        reveal: {
          text: 'Because x · (1/x) = 1 cancels cleanly, (x + 1/x)² = x² + 2 + 1/x², so x² + 1/x² = 5² − 2 = 23.',
          tex: 'x^2 + \\frac{1}{x^2} = \\left(x + \\frac{1}{x}\\right)^2 - 2',
        },
      },
      {
        id: 'id-b3',
        title: 'Factoring a² − b² instantly',
        say: 'Compute 103² − 97² without squaring either number.',
        predict: {
          question: 'What is 103² − 97²?',
          answer: '1200',
        },
        reveal: {
          text: '(103 − 97)(103 + 97) = 6 × 200 = 1200 in two seconds.',
          tex: 'a^2 - b^2 = (a - b)(a + b)',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Square of Sum / Diff', tex: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2' },
        { label: 'Difference of Squares', tex: 'a^2 - b^2 = (a - b)(a + b)' },
        { label: 'Reciprocal Square Shortcut', tex: 'x + \\tfrac{1}{x} = k \\implies x^2 + \\tfrac{1}{x^2} = k^2 - 2' },
        { label: 'Cube Sum / Diff', tex: 'a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)' },
      ],
      goDeeper: [
        {
          title: 'Why the Freshman’s Dream (a + b)² = a² + b² is the #1 algebra bug',
          body: 'Exponents distribute over multiplication (ab)² = a²b², never over addition. Picture a square garden expanded by b meters on both sides: you add TWO side strips (2ab) plus a corner square (b²).',
        },
      ],
      relatedNodeIds: ['multiplication', 'quadratic-equations', 'squares-cubes-roots'],
    },
    tryFirstPuzzle: {
      prompt: 'Evaluate without squaring 73 or 27:',
      expressionTex: '73^2 - 27^2',
      placeholder: 'Value',
      expectedAnswer: '4600',
      correctInsight: '(73 − 27)(73 + 27) = 46 × 100 = 4600.',
      commonTrapValue: '2116',
      commonTrapNote: '2116 is (73 − 27)², not 73² − 27²!',
      widgetPayload: { rows: 8, cols: 8, splitCol: 5 },
    },
    derivationPayload: { rows: 8, cols: 8, splitCol: 5 },
    derivationSteps: [
      { id: 'id1', title: 'Split side into a + b', body: 'A square of side (a+b) splits into 4 tiles.', tex: 'a^2,\\; ab,\\; ab,\\; b^2', progress: 0.33 },
      { id: 'id2', title: 'Combine the two strips', body: 'Two identical ab rectangles create +2ab.', tex: '(a+b)^2 = a^2 + 2ab + b^2', progress: 0.66 },
      { id: 'id3', title: 'Factor differences', body: 'Cut b² out of a² and rearrange into (a−b)(a+b).', tex: 'a^2 - b^2 = (a-b)(a+b)', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'id-trap-1',
        title: 'Dropping the 2ab middle term',
        wrongExampleTex: '(x + 4)^2 \\stackrel{?}{=} x^2 + 16',
        whyItBreaks: 'At x = 2, (2 + 4)² = 36, while 2² + 16 = 20 — off by 2(2)(4) = 16!',
        fixCue: 'Always include ±2ab.',
        proofWidgetId: 'multiplication-area-grid',
        proofPayload: { rows: 6, cols: 6, splitCol: 4 },
        proofCaption: 'A 6 × 6 square split at 4 clearly contains 4×4, 2×2, AND two 4×2 strips.',
      },
    ],
    shortcuts: [
      { id: 'id-sc-1', title: 'x + 1/x Ladder', ruleTex: 'x + \\tfrac{1}{x} = k \\implies x^2 + \\tfrac{1}{x^2} = k^2 - 2,\\; x^3 + \\tfrac{1}{x^3} = k^3 - 3k', whenToUse: 'Instant SSC/CAT algebra questions.', exampleTex: 'k = 4 \\implies x^2 + 1/x^2 = 14,\\; x^3 + 1/x^3 = 52' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Id-Bot',
        problemTex: '(x - 5)^2',
        lines: [
          { id: 'l1', tex: '= x^2 - 25', explanation: 'Dropped −10x and got the sign of (−5)² wrong!' },
        ],
        brokenLineIndex: 0,
        brokenReason: '(x − 5)² = x² − 10x + 25. (−5)² is +25, and the cross-term is −10x.',
        counterexamplePrompt: 'Test x = 5 on Id-Bot’s answer vs the real expression:',
        counterexampleOptions: [
          { id: 'c1', label: 'At x = 5: (5−5)² = 0 (matches 25−25!), try x = 6: 1 ≠ 11', valueTex: '(6-5)^2 = 1 \\neq 36 - 25', isCorrect: true, note: 'Smart! x = 5 hides the error, x = 6 exposes it immediately.' },
          { id: 'c2', label: 'Try x = 5', valueTex: '0 = 0', isCorrect: false, note: 'Both give 0 at x = 5!' },
        ],
      },
      parsons: {
        prompt: 'Order the evaluation of 64² − 36²:',
        cards: [
          { id: 'p1', tex: '64^2 - 36^2 = (64 - 36)(64 + 36)', label: 'Factor difference of squares' },
          { id: 'p2', tex: '= 28 \\times 100', label: 'Clean sum to 100' },
          { id: 'p3', tex: '= 2800', label: 'Instant product' },
          { id: 'p4', tex: '= (64 - 36)^2 = 784', label: 'Confused a²−b² with (a−b)²', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'a² − b² ≠ (a − b)².',
      },
      reverseSandbox: {
        prompt: 'Build an 8 × 8 square split into 5 + 3 columns.',
        targetLabel: '8 × 8 split',
        hint: 'Set 8 rows, 8 cols, split = 5.',
        widgetPayload: { rows: 6, cols: 6, splitCol: 0, targetArea: 64, requireSplit: true },
      },
    },
  },

  'arithmetic-progressions': {
    nodeId: 'arithmetic-progressions',
    zeroWarmupNote: 'An AP is just equal-sized hops along a number line. The nth term takes (n − 1) hops from the start.',
    fastTrackSummary: 'Gate cleared. Use Gauss pairing S = n × average(first, last) to sum any AP in seconds.',
    beats: [
      {
        id: 'ap-b1',
        title: 'Why the nth term uses (n − 1)d, not nd',
        say: 'Start at 2 and hop +3 each step: 2, 5, 8, 11…',
        act: {
          instruction: 'Play the hops from 2 to see how many +3 jumps reach the 4th term (11).',
          widgetId: 'number-line-hopper',
          payload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3 + 3 + 3' },
        },
        reveal: {
          text: 'You already stand on term 1 (zero hops). Reaching term n takes exactly (n − 1) jumps of size d.',
          tex: 'a_n = a + (n - 1)d',
        },
      },
      {
        id: 'ap-b2',
        title: 'Gauss’s pairing trick for summing an AP',
        say: 'Sum 1 + 2 + 3 + … + 20 by pairing first + last (1 + 20 = 21, 2 + 19 = 21…).',
        predict: {
          question: 'What is 1 + 2 + … + 20?',
          answer: '210',
        },
        reveal: {
          text: 'Every symmetric pair sums to (first + last) = 21, and there are 20/2 = 10 pairs → 210.',
          tex: 'S_n = \\frac{n}{2}(a + l) = n \\times \\text{middle average}',
        },
      },
      {
        id: 'ap-b3',
        title: 'Middle term shortcut',
        say: 'Five consecutive odd numbers sum to 135.',
        predict: {
          question: 'What is the middle (3rd) number?',
          answer: '27',
        },
        reveal: {
          text: 'In any AP with odd count, the middle term equals the exact average: 135 ÷ 5 = 27.',
          tex: '\\text{Middle term} = \\frac{S_n}{n} = \\frac{135}{5} = 27',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'nth Term', tex: 'a_n = a + (n - 1)d' },
        { label: 'Number of Terms', tex: 'n = \\frac{l - a}{d} + 1', note: 'Fencepost +1 included!' },
        { label: 'Sum of n Terms', tex: 'S_n = \\frac{n}{2}(a + l) = \\frac{n}{2}[2a + (n-1)d]' },
        { label: 'First n Naturals', tex: '1 + 2 + \\dots + n = \\frac{n(n+1)}{2}' },
      ],
      goDeeper: [
        {
          title: 'Why the average of any AP is just (first + last)/2',
          body: 'Because terms are spaced symmetrically around the midpoint, every +kd above the center cancels −kd below the center on the averages seesaw.',
        },
      ],
      relatedNodeIds: ['unit-floor', 'number-line', 'averages-seesaw'],
    },
    tryFirstPuzzle: {
      prompt: 'Find the 12th term of 5, 9, 13, 17, …',
      expressionTex: 'a_1 = 5,\\; d = 4 \\implies a_{12} = ?',
      placeholder: '12th term',
      expectedAnswer: '49',
      correctInsight: '5 + 11 × 4 = 5 + 44 = 49.',
      commonTrapValue: '53',
      commonTrapNote: '5 + 12 × 4 = 53 jumps one step too far (that’s the 13th term!).',
      widgetPayload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3 + 3 + 3' },
    },
    derivationPayload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3 + 3 + 3' },
    derivationSteps: [
      { id: 'ap1', title: 'Equal step d', body: 'Every step adds constant d.', tex: 'a_n = a + (n-1)d', progress: 0.33 },
      { id: 'ap2', title: 'Symmetric pairs', body: 'First + last equals second + second-to-last.', tex: 'a + l = a_2 + a_{n-1}', progress: 0.66 },
      { id: 'ap3', title: 'Multiply by pairs', body: 'n/2 pairs of (a + l) give Sₙ.', tex: 'S_n = \\frac{n}{2}(a+l)', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'ap-trap-1',
        title: 'Using a + nd instead of a + (n − 1)d',
        wrongExampleTex: 'a_{10} \\stackrel{?}{=} a + 10d',
        whyItBreaks: 'At n = 1, a + 1d gives the 2nd term instead of the 1st term!',
        fixCue: 'Always plug n = 1 to sanity-check your formula.',
        proofWidgetId: 'number-line-hopper',
        proofPayload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '4th term = 3 hops' },
        proofCaption: 'Notice 3 hops from term 1 land on term 4 (11).',
      },
    ],
    shortcuts: [
      { id: 'ap-sc-1', title: 'Sum = Count × Average', ruleTex: 'S_n = n \\times \\frac{a + l}{2}', whenToUse: 'Faster and less error-prone than 2a + (n−1)d whenever first and last are known.', exampleTex: '10 + 12 + \\dots + 30 = 11 \\times 20 = 220' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Seq-Bot',
        problemTex: '\\text{How many multiples of 3 lie from 12 to 60 inclusive?}',
        lines: [
          { id: 'l1', tex: 'n = \\frac{60 - 12}{3} = 16', explanation: 'Forgot the +1 fencepost!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'From 3×4 to 3×20 is (20 − 4) + 1 = 17 multiples, not 16.',
        counterexamplePrompt: 'Test Seq-Bot on multiples of 3 from 3 to 6 inclusive:',
        counterexampleOptions: [
          { id: 'c1', label: '(6 − 3)/3 = 1, but {3, 6} has 2 numbers', valueTex: '\\frac{6-3}{3} + 1 = 2', isCorrect: true, note: 'Always add 1 when both ends are included.' },
          { id: 'c2', label: '6 ÷ 3 = 2', valueTex: '2', isCorrect: false, note: 'Only works starting at 3.' },
        ],
      },
      parsons: {
        prompt: 'Order the sum of 4 + 7 + 10 + … + 31:',
        cards: [
          { id: 'p1', tex: 'n = \\frac{31 - 4}{3} + 1 = 10\\text{ terms}', label: 'Count terms' },
          { id: 'p2', tex: '\\text{Pair sum } a + l = 4 + 31 = 35', label: 'First + last' },
          { id: 'p3', tex: 'S_{10} = \\frac{10}{2} \\times 35 = 175', label: 'Multiply by n/2' },
          { id: 'p4', tex: 'S = 10 \\times 31 = 310', label: 'Used last term instead of average', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Every term is not 31; the average term is (4 + 31)/2 = 17.5.',
      },
      reverseSandbox: {
        prompt: 'Start at 2 and land on 11 (the 4th term of AP with d = 3).',
        targetLabel: 'Land on 11',
        hint: 'Drag the puck right by 3 hops of 3 (+9 total) to 11.',
        widgetPayload: { start: 2, hops: [], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3(3)' },
      },
    },
  },

  'median-mode': {
    nodeId: 'median-mode',
    zeroWarmupNote: 'Watch how one huge outlier pulls the mean seesaw far right while leaving the middle-ranked median completely unchanged.',
    fastTrackSummary: 'Gate cleared. Always sort data first and remember the even-count midpoint rule.',
    beats: [
      {
        id: 'mm-b1',
        title: 'Why median ignores extreme outliers',
        say: 'Five startup salaries (in ₹L): 10, 12, 14, 16, 98. One founder makes 98.',
        predict: {
          question: 'What is the MEDIAN salary (₹L)?',
          answer: '14',
          traps: [{ value: '30', message: '30 is the MEAN — pulled way up by the single 98! The middle person makes 14.' }],
        },
        reveal: {
          text: 'Median only cares about rank order: 14 sits dead center with two below and two above, whether the top salary is 18 or 980.',
          tex: '\\text{Median} = 14 \\ll \\text{Mean} = 30',
        },
      },
      {
        id: 'mm-b2',
        title: 'Even number of values',
        say: 'Sorted scores: 62, 70, 78, 86.',
        predict: {
          question: 'What is the median?',
          answer: '74',
        },
        reveal: {
          text: 'With an even count, average the two middle values: (70 + 78)/2 = 74.',
          tex: '\\text{Median} = \\frac{x_{n/2} + x_{n/2 + 1}}{2}',
        },
      },
      {
        id: 'mm-b3',
        title: 'Mode = the tallest frequency peak',
        say: 'Shoe sizes sold today: 7, 8, 8, 9, 8, 10, 9. You can only restock one size.',
        predict: {
          question: 'Which size is the mode?',
          answer: '8',
        },
        reveal: {
          text: 'Mode picks the most frequent category — useful even for non-numeric data like sizes or colors.',
          tex: '\\text{Mode} = 8\\; (\\text{frequency } 3)',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Odd-n Median', tex: '\\text{Term at position } \\frac{n+1}{2}\\text{ (after sorting)}' },
        { label: 'Even-n Median', tex: '\\text{Average of } \\frac{n}{2}\\text{th and } \\left(\\frac{n}{2}+1\\right)\\text{th terms}' },
        { label: 'Empirical Relation', tex: '\\text{Mode} \\approx 3\\,\\text{Median} - 2\\,\\text{Mean}', note: 'Skewed unimodal distributions.' },
      ],
      goDeeper: [
        {
          title: 'Why governments report median income instead of mean income',
          body: 'Because a tiny fraction of billionaires lifts the arithmetic mean far above what a typical household earns, median income reflects the true middle of the distribution.',
        },
      ],
      relatedNodeIds: ['averages-seesaw', 'probability'],
    },
    tryFirstPuzzle: {
      prompt: 'Find the median of: 18, 9, 24, 12, 15, 20',
      expressionTex: '18,\\; 9,\\; 24,\\; 12,\\; 15,\\; 20',
      placeholder: 'Median',
      expectedAnswer: '16.5',
      correctInsight: 'Sorted: 9, 12, 15, 18, 20, 24 → (15 + 18)/2 = 16.5.',
      commonTrapValue: '18',
      commonTrapNote: 'Always sort the list BEFORE picking the middle!',
      widgetPayload: { mode: 'average', weights: [10, 12, 14, 16, 98], fulcrum: 14 },
    },
    derivationPayload: { mode: 'average', weights: [10, 12, 14, 16, 98], fulcrum: 30 },
    derivationSteps: [
      { id: 'mm1', title: 'Sort ascending', body: 'Rank values from smallest to largest.', tex: '9, 12, 15, 18, 20, 24', progress: 0.33 },
      { id: 'mm2', title: 'Locate middle rank', body: 'Odd n picks middle; even n averages the middle pair.', tex: '(15+18)/2 = 16.5', progress: 0.66 },
      { id: 'mm3', title: 'Contrast with mean', body: 'Outliers pull mean, never median.', tex: '\\text{Median} \\neq \\text{Mean}', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'mm-trap-1',
        title: 'Taking the middle element of an UNSORTED list',
        wrongExampleTex: '\\text{Median}(20, 5, 12) \\stackrel{?}{=} 5',
        whyItBreaks: '5 is the smallest value, not the middle value! Sorted: 5, 12, 20 → median is 12.',
        fixCue: 'Sort first — every single time.',
        proofWidgetId: 'averages-seesaw',
        proofPayload: { mode: 'average', weights: [5, 12, 20], fulcrum: 12 },
        proofCaption: 'Once sorted on the axis, 12 clearly sits in the middle.',
      },
    ],
    shortcuts: [
      { id: 'mm-sc-1', title: 'Empirical Mode Shortcut', ruleTex: '\\text{Mode} = 3\\,\\text{Median} - 2\\,\\text{Mean}', whenToUse: 'Classic Class 10 / aptitude question giving any two of mean, median, mode.', exampleTex: '\\text{Mean}=20,\\; \\text{Median}=22 \\implies \\text{Mode}=26' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Med-Bot',
        problemTex: '\\text{Median of } 30, 10, 50, 20, 40',
        lines: [
          { id: 'l1', tex: '\\text{Middle position is 3rd value} = 50', explanation: 'Forgot to sort the list first!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Sorted list is 10, 20, 30, 40, 50 → the true median is 30, not the maximum value 50.',
        counterexamplePrompt: 'Why can 50 never be the median of {10, 20, 30, 40, 50}?',
        counterexampleOptions: [
          { id: 'c1', label: '50 is the largest number — zero numbers sit above it', valueTex: '10, 20, \\mathbf{30}, 40, 50', isCorrect: true, note: 'Median must split the sorted list in half.' },
          { id: 'c2', label: '50 is even', valueTex: '50', isCorrect: false, note: 'Parity is irrelevant.' },
        ],
      },
      parsons: {
        prompt: 'Order the steps to find the median of 14, 8, 22, 10:',
        cards: [
          { id: 'p1', tex: '\\text{Sort: } 8, 10, 14, 22', label: 'Sort ascending' },
          { id: 'p2', tex: '\\text{Middle pair: } 10 \\text{ and } 14', label: 'Identify even middle pair' },
          { id: 'p3', tex: '\\text{Median} = (10 + 14)/2 = 12', label: 'Average the pair' },
          { id: 'p4', tex: '\\text{Median} = (8 + 22)/2 = 15', label: 'Averaged extremes instead of middle', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Averaging min and max gives midrange, not median.',
      },
      reverseSandbox: {
        prompt: 'Slide the fulcrum on [10, 12, 14, 16, 98] to find the MEAN (30) and compare it with the median (14).',
        targetLabel: 'Find mean = 30',
        hint: 'Notice how far right the single 98 drags the balance point.',
        widgetPayload: { mode: 'average', weights: [10, 12, 14, 16, 98], fulcrum: 14, targetFulcrum: 30 },
      },
    },
  },

  'number-systems': {
    nodeId: 'number-systems',
    zeroWarmupNote: 'Rational numbers write as p/q (terminating or repeating decimals); irrational surds like √2 never repeat.',
    fastTrackSummary: 'Gate cleared. Multiply denominators by their conjugate (a ∓ √b) to rationalise surds cleanly.',
    beats: [
      {
        id: 'ns-b1',
        title: 'Repeating decimals are secretly exact fractions',
        say: 'Let x = 0.777… Then 10x = 7.777…. Subtract x from 10x!',
        predict: {
          question: '9x = 7, so 0.777… equals 7 divided by what?',
          answer: '9',
        },
        reveal: {
          text: 'The infinite tail cancels identically: 10x − x = 9x = 7 → x = 7/9.',
          tex: '0.\\overline{7} = \\frac{7}{9},\\qquad 0.\\overline{ab} = \\frac{ab}{99}',
        },
      },
      {
        id: 'ns-b2',
        title: 'Why √2 cannot be written as p/q',
        say: 'If √2 = p/q in lowest terms, then p² = 2q², forcing BOTH p and q to be even — contradicting lowest terms!',
        reveal: {
          text: 'Irrational numbers live right on the number line (diagonal of a 1×1 square) yet never terminate or repeat.',
          tex: '\\sqrt{2} \\approx 1.41421356\\dots \\notin \\mathbb{Q}',
        },
      },
      {
        id: 'ns-b3',
        title: 'Conjugate rationalisation using a² − b²',
        say: 'Multiply top and bottom of 1 / (√5 − 2) by (√5 + 2).',
        predict: {
          question: 'What does the denominator (√5 − 2)(√5 + 2) collapse to?',
          answer: '1',
        },
        reveal: {
          text: '(√5)² − 2² = 5 − 4 = 1! The messy fraction collapses straight to √5 + 2.',
          tex: '\\frac{1}{\\sqrt{5} - 2} = \\frac{\\sqrt{5} + 2}{5 - 4} = \\sqrt{5} + 2',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Repeating Decimal', tex: '0.\\overline{d} = \\frac{d}{9},\\quad 0.\\overline{ab} = \\frac{ab}{99}' },
        { label: 'Conjugate Rationalisation', tex: '\\frac{1}{\\sqrt{a} - \\sqrt{b}} = \\frac{\\sqrt{a} + \\sqrt{b}}{a - b}' },
        { label: 'Surd Product / Quotient', tex: '\\sqrt{a}\\sqrt{b} = \\sqrt{ab},\\quad \\frac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\frac{a}{b}}' },
      ],
      goDeeper: [
        {
          title: 'Why 0.999… equals 1 exactly (not "almost 1")',
          body: 'Using the exact same algebra: x = 0.999… → 10x = 9.999… → 9x = 9 → x = 1. There is no real number sitting strictly between 0.999… and 1.',
        },
      ],
      relatedNodeIds: ['decimals', 'squares-cubes-roots', 'algebraic-identities'],
    },
    tryFirstPuzzle: {
      prompt: 'Evaluate cleanly: (√7 + √3)(√7 − √3)',
      expressionTex: '(\\sqrt{7} + \\sqrt{3})(\\sqrt{7} - \\sqrt{3})',
      placeholder: 'Value',
      expectedAnswer: '4',
      correctInsight: '(√7)² − (√3)² = 7 − 3 = 4.',
      commonTrapValue: '10',
      commonTrapNote: 'Added 7 + 3 instead of subtracting 7 − 3.',
      widgetPayload: { start: 0, hops: [1, 1], target: 2, min: -2, max: 4, unitFloor: false, expr: '1 < √2 < 2' },
    },
    derivationPayload: { start: 0, hops: [1, 1], target: 2, min: -2, max: 4, unitFloor: false, expr: '1 < √2 < 2' },
    derivationSteps: [
      { id: 'ns1', title: 'Rationals repeat', body: 'Every p/q either terminates or repeats.', tex: '0.\\overline{3} = 1/3', progress: 0.33 },
      { id: 'ns2', title: 'Irrationals fill the gaps', body: '√2, √3, π never repeat.', tex: '1 < \\sqrt{2} < 2', progress: 0.66 },
      { id: 'ns3', title: 'Conjugates clear roots', body: 'a² − b² turns surds into integers.', tex: '(\\sqrt{5}-2)(\\sqrt{5}+2)=1', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'ns-trap-1',
        title: 'Thinking π equals 22/7 exactly',
        wrongExampleTex: '\\pi \\stackrel{?}{=} \\frac{22}{7}',
        whyItBreaks: '22/7 = 3.142857… is a rational approximation; π = 3.141592… is irrational.',
        fixCue: 'Treat 22/7 strictly as a 2-decimal approximation for mensuration.',
        proofWidgetId: 'number-line-hopper',
        proofPayload: { start: 3, hops: [0], target: 3, min: 0, max: 5, unitFloor: false, expr: 'π ≈ 3.14159' },
        proofCaption: 'π sits slightly left of 22/7 ≈ 3.14286 on the real number line.',
      },
    ],
    shortcuts: [
      { id: 'ns-sc-1', title: 'Unit-Gap Conjugate Trick', ruleTex: 'a - b = 1 \\implies \\frac{1}{\\sqrt{a} - \\sqrt{b}} = \\sqrt{a} + \\sqrt{b}', whenToUse: 'Telescoping surd sums in aptitude exams!', exampleTex: '\\frac{1}{\\sqrt{3}-\\sqrt{2}} = \\sqrt{3} + \\sqrt{2}' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Surd-Bot',
        problemTex: '\\sqrt{2} + \\sqrt{8}',
        lines: [
          { id: 'l1', tex: '= \\sqrt{2 + 8} = \\sqrt{10}', explanation: 'Added inside the square roots!' },
        ],
        brokenLineIndex: 0,
        brokenReason: '√8 = 2√2, so √2 + 2√2 = 3√2 = √18, never √10.',
        counterexamplePrompt: 'Test Surd-Bot on √4 + √9:',
        counterexampleOptions: [
          { id: 'c1', label: '√4 + √9 = 2 + 3 = 5 ≠ √13', valueTex: '5 = \\sqrt{25} \\neq \\sqrt{13}', isCorrect: true, note: 'Pull out square factors to combine like surds.' },
          { id: 'c2', label: '√0 + √4 = 2', valueTex: '2', isCorrect: false, note: 'Zero hides the bug.' },
        ],
      },
      parsons: {
        prompt: 'Order the conversion of 0.444… into a fraction:',
        cards: [
          { id: 'p1', tex: 'x = 0.444\\dots \\implies 10x = 4.444\\dots', label: 'Shift decimal 1 place' },
          { id: 'p2', tex: '10x - x = 4 \\implies 9x = 4', label: 'Cancel infinite tail' },
          { id: 'p3', tex: 'x = \\frac{4}{9}', label: 'Exact fraction' },
          { id: 'p4', tex: 'x = \\frac{4}{10}', label: 'Ignored infinite tail', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: '4/10 is 0.4 exactly, smaller than 0.444…',
      },
      reverseSandbox: {
        prompt: 'Move from 0 to 2 on the number line to bracket √2 between 1 and 2.',
        targetLabel: 'Land on 2',
        hint: 'Drag the blue puck right to 2.',
        widgetPayload: { start: 0, hops: [], target: 2, min: -1, max: 4, unitFloor: false, expr: '1 < √2 < 2' },
      },
    },
  },
};
