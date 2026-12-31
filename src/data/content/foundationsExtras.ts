import type { ExplainBeat, FormulaSheetData } from '../../types/curriculum';

type Core10Id =
  | 'unit-floor'
  | 'number-line'
  | 'multiplication'
  | 'bodmas'
  | 'fractions-bar'
  | 'ratios-percentages'
  | 'averages-seesaw'
  | 'balance-algebra'
  | 'exponents-logs'
  | 'visual-geometry';

export const CORE_10_EXTRAS: Record<Core10Id, { beats?: ExplainBeat[]; formulaSheet: FormulaSheetData }> = {
  'unit-floor': {
    beats: [
      {
        id: 'uf-b1',
        title: 'Ticks vs. jumps',
        say: 'You read pages 14 through 29 inclusive of a book.',
        predict: {
          question: 'How many pages did you read?',
          answer: '16',
          traps: [{ value: '15', message: '29 − 14 = 15 counts the gaps between pages, dropping page 14 itself.' }],
        },
        reveal: {
          text: 'Subtraction measures distance (jumps), not endpoints. Whenever both endpoints count, add 1.',
          tex: '\\text{Inclusive count} = (b - a) + 1 = (29 - 14) + 1 = 16',
        },
      },
      {
        id: 'uf-b2',
        title: 'Move the puck, count the arcs',
        say: 'Starting at 2, move right 4 spaces on the unit track.',
        act: {
          instruction: 'Drag the blue marker from 2 to land on 6.',
          widgetId: 'number-line-hopper',
          payload: { start: 2, hops: [], target: 6, min: 0, max: 8, unitFloor: true, expr: '2 + 4' },
        },
        reveal: {
          text: 'Standing on 2 already accounts for 2 units. Every +1 arc adds one fresh block.',
          tex: '2 + 4 = 6',
        },
      },
      {
        id: 'uf-b3',
        title: 'Constant-sum shift',
        say: 'Mental speed comes from shifting units between addends so one hits a clean hundred.',
        explore: {
          instruction: 'Test shifting k units between a and b — watch the sum stay locked.',
          vars: [
            { name: 'a', min: 10, max: 30, init: 19 },
            { name: 'b', min: 5, max: 20, init: 14 },
            { name: 'k', min: -5, max: 5, init: 1 },
          ],
          exprA: 'a + b',
          exprB: '(a + k) + (b - k)',
          displayA: '{a} + {b}',
          displayB: '({a}+{k}) + ({b}−{k})',
          goal: 'equal',
          successMessage: 'Always identical — shift any amount k to make one number round.',
        },
        reveal: {
          text: '198 + 47 becomes 200 + 45 = 245 instantly with zero carrying.',
          tex: 'a + b = (a + k) + (b - k)',
        },
      },
      {
        id: 'uf-b4',
        title: 'All from 9, last from 10',
        say: 'Compute 1000 − 364 without borrowing across zeros.',
        predict: {
          question: 'What is 1000 − 364?',
          answer: '636',
          traps: [{ value: '646', message: 'You forgot the tens borrow! Split 1000 into 999 + 1 first.' }],
        },
        reveal: {
          text: 'Writing 1000 as 999 + 1 eliminates every borrow: (9−3)(9−6)(10−4) = 636.',
          tex: '1000 - 364 = (999 - 364) + 1 = 635 + 1 = 636',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Inclusive Count', tex: 'N = (b - a) + 1', note: 'Pages, dates, and list indices.' },
        { label: 'Constant-Sum Shift', tex: 'a + b = (a + k) + (b - k)', note: 'Round one addend to 100/1000.' },
        { label: 'Constant-Difference Shift', tex: 'a - b = (a + k) - (b + k)', note: 'Shift both numbers equally.' },
        { label: 'Complement to 10ⁿ', tex: '1000 - abc = (9-a)(9-b)(10-c)', note: 'Zero borrowing errors.' },
      ],
      goDeeper: [
        {
          title: 'Why fencepost errors show up in coding and exams',
          body: 'In both software loops (0-indexed vs 1-indexed) and aptitude calendars ("Monday through Friday"), confusing intervals with endpoints causes off-by-one bugs. Always test with a tiny pair like 1 to 2 (2 items, difference 1).',
        },
      ],
      relatedNodeIds: ['number-line', 'arithmetic-progressions'],
    },
  },

  'number-line': {
    beats: [
      {
        id: 'nl-b1',
        title: 'Crossing zero is just walking further left',
        say: 'The temperature at dusk is 3°C. Overnight it drops by 7°C.',
        predict: {
          question: 'What is the morning temperature (°C)?',
          answer: '-4',
          traps: [{ value: '4', message: 'You flipped 3 − 7 into 7 − 3 and dropped the minus sign.' }],
        },
        act: {
          instruction: 'Drag the blue marker from +3 across zero to −4.',
          widgetId: 'number-line-hopper',
          payload: { start: 3, hops: [-7], target: -4, min: -6, max: 6, unitFloor: false, expr: '3 - 7' },
        },
        reveal: {
          text: 'The first 3 degrees bring you to 0; the remaining 4 degrees continue into the negative side.',
          tex: '3 - 7 = (3 - 3) - 4 = -4',
        },
      },
      {
        id: 'nl-b2',
        title: 'Each sign is glued to its own number',
        say: 'A wallet has ₹10. You spend ₹3, then find ₹2.',
        predict: {
          question: 'How much do you have now?',
          answer: '9',
          traps: [{ value: '5', message: '5 means you grouped 3 + 2 = 5 first, treating the +2 you found as spent!' }],
        },
        reveal: {
          text: 'The minus sign belongs only to 3. The +2 still points right.',
          tex: '10 - 3 + 2 = (+10) + (-3) + (+2) = 9',
        },
      },
      {
        id: 'nl-b3',
        title: 'Why −(−b) = +b',
        say: 'Your account is at −₹8 (₹8 debt). The bank cancels a ₹13 fee (−₹13 removed).',
        predict: {
          question: 'What is your new balance?',
          answer: '5',
          traps: [{ value: '-21', message: 'Removing a negative charge moves your balance UP, not deeper into debt.' }],
        },
        reveal: {
          text: 'Taking away a negative reverses direction right: subtracting −13 is identical to adding +13.',
          tex: '-8 - (-13) = -8 + 13 = +5',
        },
        check: {
          question: 'Why does a − (−b) equal a + b?',
          options: [
            { text: 'Two minuses always make a plus for any reason', correct: false, feedback: 'Watch out: −3 − 5 has two minuses and equals −8! Context matters.' },
            { text: 'Subtracting reverses direction; reversing a left-pointing (−b) points it right (+b)', correct: true, feedback: 'Exactly — removing a negative shifts your position right.' },
            { text: 'Because negative numbers cannot be subtracted', correct: false, feedback: 'They can — they just shift right.' },
          ],
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Crossing Zero', tex: 'a - b = -(b - a)\\quad (b > a)' },
        { label: 'Double Negative', tex: 'a - (-b) = a + b', note: 'Removing a debt adds value.' },
        { label: 'Bucket Grouping', tex: 'a - b + c - d = (a + c) - (b + d)', note: 'Sum positives and negatives separately.' },
        { label: 'Absolute Distance', tex: '|a - b| = |b - a| \\ge 0', note: 'Always non-negative.' },
      ],
      goDeeper: [
        {
          title: 'Why (−) × (−) = (+) is forced by distributivity',
          body: 'We need 0 = (−1) × 0 = (−1) × (1 + (−1)) = (−1)(1) + (−1)(−1) = −1 + (−1)(−1). The only number you can add to −1 to get 0 is +1!',
          tex: '(-1)(1 - 1) = 0 \\implies -1 + (-1)(-1) = 0 \\implies (-1)(-1) = +1',
        },
      ],
      relatedNodeIds: ['unit-floor', 'bodmas', 'coordinate-geometry'],
    },
  },

  multiplication: {
    beats: [
      {
        id: 'mul-b1',
        title: 'Multiplication is rectangle area',
        say: 'An auditorium has 6 rows of 14 chairs. Split each row into 10 aisle seats + 4 side seats.',
        predict: {
          question: 'How many chairs in total?',
          answer: '84',
          traps: [{ value: '64', message: 'You multiplied 6 × 10 = 60 and left the 4 unmultiplied! All 6 rows have 4 side seats.' }],
        },
        act: {
          instruction: 'Use the Split slider on the 6 × 14 grid to separate 10 and 4.',
          widgetId: 'multiplication-area-grid',
          payload: { rows: 6, cols: 14, splitCol: 10, targetRows: 6, targetCols: 14 },
        },
        reveal: {
          text: 'Slicing a rectangle vertically keeps the full height on both halves.',
          tex: '6 \\times 14 = 6(10 + 4) = 60 + 24 = 84',
        },
      },
      {
        id: 'mul-b2',
        title: 'Near-round subtraction',
        say: 'What is 19 × 7? Think of 20 rows of 7, then remove 1 row.',
        predict: {
          question: 'What is 19 × 7?',
          answer: '133',
          traps: [{ value: '139', message: 'You subtracted 1 instead of 1 × 7!' }],
        },
        reveal: {
          text: 'Overshooting to a round ten and subtracting one strip is faster and safer than column multiplication.',
          tex: '19 \\times 7 = (20 - 1) \\times 7 = 140 - 7 = 133',
        },
      },
      {
        id: 'mul-b3',
        title: 'Symmetric products shave off a tiny square',
        say: 'Compare 50 × 50 against 52 × 48.',
        explore: {
          instruction: 'Move m and d — notice (m + d)(m − d) always equals m² − d².',
          vars: [
            { name: 'm', min: 10, max: 50, init: 20 },
            { name: 'd', min: 0, max: 9, init: 3 },
          ],
          exprA: '(m + d) * (m - d)',
          exprB: 'm * m - d * d',
          displayA: '({m}+{d})×({m}−{d})',
          displayB: '{m}² − {d}²',
          goal: 'equal',
          successMessage: 'Always equal — turning a square into a rectangle always loses d².',
        },
        reveal: {
          text: '52 × 48 = 50² − 2² = 2500 − 4 = 2496 in two seconds.',
          tex: '(m + d)(m - d) = m^2 - d^2',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Distributive Split', tex: 'a(b + c) = ab + ac' },
        { label: 'Factor Stealing (×25)', tex: '25 \\times 4k = 100k', note: 'And 125 × 8k = 1000k.' },
        { label: 'Halve & Double', tex: 'a \\times b = (2a) \\times (b/2)', note: 'Great when a ends in 5 and b is even.' },
        { label: 'Symmetric Product', tex: '(m+d)(m-d) = m^2 - d^2', note: 'e.g. 52 × 48 = 2496.' },
      ],
      goDeeper: [
        {
          title: 'Why constant perimeter does NOT mean constant area',
          body: '50×50, 52×48, and 99×1 all share perimeter 200, yet their areas are 2500, 2496, and 99. A square always encloses the maximum possible area for a fixed perimeter.',
        },
      ],
      relatedNodeIds: ['factors-hcf-lcm', 'algebraic-identities', 'squares-cubes-roots'],
    },
  },

  bodmas: {
    // BODMAS already has its 8 custom beats in topicContent.ts — add its Formula Sheet & Go Deeper!
    formulaSheet: {
      formulas: [
        { label: 'Precedence Ladder', tex: '(\\;) \\to x^n \\to (\\times, \\div) \\to (+, -)', note: 'Resolve equal ranks strictly left-to-right.' },
        { label: 'Implicit Fraction Bar', tex: '\\frac{A}{B} \\equiv (A) \\div (B)', note: 'Simplify top and bottom completely first.' },
        { label: 'Exponent Binding', tex: 'k \\cdot a^2 = k(a^2) \\neq (ka)^2', note: 'Powers bind tighter than multipliers.' },
        { label: 'Term Fencing', tex: 'a - bc + d/e = a - (bc) + (d/e)', note: 'Split at top-level + and −.' },
      ],
      goDeeper: [
        {
          title: 'Why 6 ÷ 2(1 + 2) goes viral on the internet',
          body: 'Once (1 + 2) becomes 3, the expression is 6 ÷ 2 × 3. Modern calculators and standard conventions treat ÷ and × as equal rank left-to-right → 3 × 3 = 9. Some older physics texts treat juxtaposed 2(3) as tighter. In real mathematics, nobody writes ÷ in ambiguous chains — use a fraction bar!',
          tex: '\\frac{6}{2}(1+2) = 9 \\quad \\text{vs.} \\quad \\frac{6}{2(1+2)} = 1',
        },
      ],
      relatedNodeIds: ['multiplication', 'number-line', 'balance-algebra'],
    },
  },

  'fractions-bar': {
    beats: [
      {
        id: 'fr-b1',
        title: 'You can’t add mismatched slices',
        say: 'You eat 1/2 of a bar, then 1/3 of an identical bar.',
        predict: {
          question: 'Total fraction eaten (like a/b)?',
          answer: '5/6',
          traps: [{ value: '2/5', message: '2/5 is 0.4 — smaller than the 1/2 (0.5) you started with! Adding denominators shrinks the slices.' }],
        },
        act: {
          instruction: 'Click Overlay Common Grid to slice both bars into sixths.',
          widgetId: 'fraction-bar-slicer',
          payload: { mode: 'fractions', numA: 1, denA: 2, numB: 1, denB: 3 },
        },
        reveal: {
          text: 'Slicing onto the least common grid makes every piece identical: 3/6 + 2/6 = 5/6.',
          tex: '\\frac{1}{2} + \\frac{1}{3} = \\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}',
        },
      },
      {
        id: 'fr-b2',
        title: 'What fraction division actually asks',
        say: 'How many 3/8-cup scoops fit inside 3/4 of a cup?',
        predict: {
          question: 'How many scoops?',
          answer: '2',
          traps: [{ value: '1/2', message: 'You flipped the first fraction instead of the divisor!' }],
        },
        reveal: {
          text: '3/4 is 6/8, which holds exactly 2 scoops of 3/8. That’s why dividing by b/c multiplies by its reciprocal c/b.',
          tex: '\\frac{3}{4} \\div \\frac{3}{8} = \\frac{3}{4} \\times \\frac{8}{3} = 2',
        },
      },
      {
        id: 'fr-b3',
        title: 'Chaining "of the remainder"',
        say: 'A tank holds 60 L. You drain 1/3, then drain 1/4 of what remains.',
        predict: {
          question: 'How many liters are left?',
          answer: '30',
          traps: [{ value: '25', message: '25 subtracts 1/3 + 1/4 of the original 60, ignoring "of the remainder".' }],
        },
        reveal: {
          text: 'Multiply what REMAINS at each step: 60 × (2/3) × (3/4) = 60 × (1/2) = 30 L.',
          tex: 'T \\times \\left(1 - \\frac{1}{3}\\right)\\left(1 - \\frac{1}{4}\\right) = T \\times \\frac{2}{3} \\times \\frac{3}{4} = \\frac{T}{2}',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Common Denominator', tex: '\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}' },
        { label: 'Division (Reciprocal)', tex: '\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}' },
        { label: 'Retention Chain', tex: '\\text{Left} = T\\left(1 - \\frac{1}{a}\\right)\\left(1 - \\frac{1}{b}\\right)' },
        { label: 'Combined Work Rate', tex: '\\frac{1}{T} = \\frac{1}{t_1} + \\frac{1}{t_2} \\implies T = \\frac{t_1 t_2}{t_1 + t_2}' },
      ],
      goDeeper: [
        {
          title: 'Why cross-canceling before multiplying saves huge time',
          body: 'In (18/35) × (25/27), multiplying straight gives 450/945, which is painful to reduce. Canceling 9 from (18, 27) and 5 from (25, 35) yields (2/7) × (5/3) = 10/21 instantly.',
        },
      ],
      relatedNodeIds: ['factors-hcf-lcm', 'decimals', 'ratios-percentages'],
    },
  },

  'ratios-percentages': {
    beats: [
      {
        id: 'pct-b1',
        title: 'Why +20% and −20% don’t cancel',
        say: 'A ₹100 item rises by 20%, then goes on a 20% off sale.',
        predict: {
          question: 'What is the final price (₹)?',
          answer: '96',
          placeholder: '₹',
          traps: [{ value: '100', message: 'The 20% cut applies to the higher ₹120 base (−₹24), not the original ₹100!' }],
        },
        act: {
          instruction: 'Check the linked bars for +20% then −20% on base 100.',
          widgetId: 'ratio-percent-bar',
          payload: { mode: 'percent', base: 100, pct1: 20, pct2: -20 },
        },
        reveal: {
          text: 'Successive percentages multiply their scale factors: 1.20 × 0.80 = 0.96 (a 4% net loss).',
          tex: '100 \\times 1.20 \\times 0.80 = 96 \\quad (-p^2/100\\%)',
        },
      },
      {
        id: 'pct-b2',
        title: 'Reversing a percentage change',
        say: 'After a 20% drop, a stock sits at ₹80.',
        predict: {
          question: 'By what % must it rise from ₹80 to return to ₹100?',
          answer: '25',
          traps: [{ value: '20', message: '+20% of ₹80 is only +₹16, landing at ₹96!' }],
        },
        reveal: {
          text: 'Dropping by 1/5 (−20%) shrinks the base to 4/5, so recovering requires +1/4 (+25%).',
          tex: '-\\frac{1}{n} \\iff +\\frac{1}{n-1}',
        },
      },
      {
        id: 'pct-b3',
        title: 'Percent symmetry',
        say: 'Need 36% of 25 mentally? Flip it.',
        explore: {
          instruction: 'Move a and b — a% of b ALWAYS equals b% of a.',
          vars: [
            { name: 'a', min: 10, max: 80, init: 36 },
            { name: 'b', min: 10, max: 80, init: 25 },
          ],
          exprA: '(a / 100) * b',
          exprB: '(b / 100) * a',
          displayA: '{a}% of {b}',
          displayB: '{b}% of {a}',
          goal: 'equal',
          successMessage: 'Identical! 25% of 36 is just 36 ÷ 4 = 9.',
        },
        reveal: {
          text: 'Because (a × b)/100 = (b × a)/100, always put the friendlier number as the percentage.',
          tex: 'a\\% \\text{ of } b = b\\% \\text{ of } a',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Successive % Formula', tex: '\\text{Net }\\% = a + b + \\frac{ab}{100}' },
        { label: 'Symmetric ±p% Loss', tex: '+p\\% \\text{ then } -p\\% = -\\frac{p^2}{100}\\%' },
        { label: 'Base Reversal', tex: '\\text{Original} = \\frac{\\text{Final}}{1 \\pm r}' },
        { label: 'Reciprocal Table', tex: '\\tfrac{1}{4}=25\\%,\\; \\tfrac{1}{5}=20\\%,\\; \\tfrac{1}{6}=16.67\\%,\\; \\tfrac{1}{8}=12.5\\%' },
      ],
      goDeeper: [
        {
          title: 'Why the order of successive discounts doesn’t matter',
          body: '20% off followed by 10% off multiplies by 0.8 × 0.9 = 0.72. Taking 10% off first then 20% off multiplies by 0.9 × 0.8 = 0.72. Multiplication commutes!',
        },
      ],
      relatedNodeIds: ['fractions-bar', 'direct-inverse-proportion', 'averages-seesaw'],
    },
  },

  'averages-seesaw': {
    beats: [
      {
        id: 'avg-b1',
        title: 'The mean is a physical balance point',
        say: 'Four test scores sit on a seesaw: 46, 50, 58, 62.',
        act: {
          instruction: 'Slide the blue fulcrum until the beam levels out (sum of deviations = 0).',
          widgetId: 'averages-seesaw',
          payload: { mode: 'average', weights: [46, 50, 58, 62], fulcrum: 50, targetFulcrum: 54 },
        },
        reveal: {
          text: 'At 54, left offsets (−8, −4 = −12) cancel right offsets (+4, +8 = +12) to zero.',
          tex: '\\sum (x_i - \\bar{x}) = 0',
        },
      },
      {
        id: 'avg-b2',
        title: 'The round-trip speed trap',
        say: 'Drive 60 km at 30 km/h and return 60 km at 60 km/h.',
        predict: {
          question: 'Average speed for the whole trip (km/h)?',
          answer: '40',
          traps: [{ value: '45', message: 'You spent 2 hours at 30 km/h and only 1 hour at 60 km/h — time weights pull the mean toward 30!' }],
        },
        reveal: {
          text: 'Average speed = Total Distance ÷ Total Time = 120 km ÷ 3 hr = 40 km/h.',
          tex: 'v_{\\text{avg}} = \\frac{2 v_1 v_2}{v_1 + v_2} = \\frac{2(30)(60)}{90} = 40',
        },
      },
      {
        id: 'avg-b3',
        title: 'Lifting an existing average',
        say: 'After 6 tests your average is 78. You want your average after test 7 to reach 80.',
        predict: {
          question: 'What score do you need on test 7?',
          answer: '92',
          traps: [{ value: '82', message: '82 only lifts test 7 and one old test; all 6 previous tests need +2 each!' }],
        },
        reveal: {
          text: 'Score 80 for yourself PLUS +2 for each of the 6 previous tests: 80 + 12 = 92.',
          tex: 'x_{\\text{new}} = 80 + 6(80 - 78) = 92',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Assumed-Mean Shift', tex: '\\bar{x} = A + \\frac{\\sum (x_i - A)}{n}' },
        { label: 'Weighted Mean', tex: '\\bar{x} = \\frac{n_1\\bar{x}_1 + n_2\\bar{x}_2}{n_1 + n_2}' },
        { label: 'Equal-Distance Avg Speed', tex: 'v_{\\text{avg}} = \\frac{2 v_1 v_2}{v_1 + v_2}' },
        { label: 'New Entrant Score', tex: 'x_{\\text{new}} = \\bar{x}_{\\text{new}} + n(\\bar{x}_{\\text{new}} - \\bar{x}_{\\text{old}})' },
      ],
      goDeeper: [
        {
          title: 'Why harmonic mean is always ≤ arithmetic mean',
          body: 'Because you always spend MORE time traveling at the slower speed over equal distances, the time-weighted average is strictly pulled toward the slower rate.',
        },
      ],
      relatedNodeIds: ['median-mode', 'ratios-percentages'],
    },
  },

  'balance-algebra': {
    beats: [
      {
        id: 'alg-b1',
        title: 'An equation is a level scale',
        say: 'Three mystery x-boxes plus 2 weights balance one x-box plus 10 weights.',
        act: {
          instruction: 'Use the symmetric buttons to isolate a single x without tilting the scale.',
          widgetId: 'balance-scale-algebra',
          payload: { mode: 'algebra', leftX: 3, leftC: 2, rightX: 1, rightC: 10, xVal: 4 },
        },
        reveal: {
          text: 'Removing x from both sides leaves 2x + 2 = 10; removing 2 leaves 2x = 8; halving gives x = 4.',
          tex: '3x + 2 = x + 10 \\implies 2x = 8 \\implies x = 4',
        },
      },
      {
        id: 'alg-b2',
        title: 'Watch negative multipliers outside brackets',
        say: 'Solve 18 − 2(x − 5) = 12.',
        predict: {
          question: 'What is x?',
          answer: '8',
          traps: [{ value: '-2', message: '−2 × (−5) is +10, not −10! Plugging x = −2 back gives 32 ≠ 12.' }],
        },
        reveal: {
          text: 'Distribute the minus sign with the 2: 18 − 2x + 10 = 12 → 2x = 16 → x = 8.',
          tex: '18 - 2(x - 5) = 18 - 2x + 10 = 12 \\implies x = 8',
        },
      },
      {
        id: 'alg-b3',
        title: 'Spot structure before grinding',
        say: 'If 3x − 4 = 11, find 9x − 12 + 5 without solving for x.',
        predict: {
          question: 'What is 9x − 12 + 5?',
          answer: '38',
        },
        reveal: {
          text: '9x − 12 is literally 3(3x − 4) = 3(11) = 33. Add 5 to get 38.',
          tex: '3(3x - 4) + 5 = 3(11) + 5 = 38',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Balance Principle', tex: 'A = B \\iff A \\pm k = B \\pm k,\\; kA = kB' },
        { label: 'Negative Distribution', tex: 'a - k(x - b) = a - kx + kb' },
        { label: 'Clear Fractions First', tex: '\\frac{ax+b}{c} = d \\implies ax + b = cd' },
        { label: 'Block Substitution', tex: 'ax+b=k \\implies m(ax+b)+c = mk+c' },
      ],
      goDeeper: [
        {
          title: 'Why "moving across = flips the sign" is just shorthand',
          body: 'Nothing magically jumps across an equals sign. Adding +7 to both sides of x − 7 = 12 cancels the −7 on the left and leaves +7 on the right.',
        },
      ],
      relatedNodeIds: ['bodmas', 'linear-systems', 'quadratic-equations'],
    },
  },

  'exponents-logs': {
    beats: [
      {
        id: 'el-b1',
        title: 'Why b⁰ = 1 and b⁻ⁿ is a fraction',
        say: 'Each step left on the base-2 curve divides by 2: 8 → 4 → 2 → 1 → 1/2 → 1/4.',
        act: {
          instruction: 'Slide Exponent Steps down to 0 and watch y pass cleanly through 1.',
          widgetId: 'exp-log-doubling-slider',
          payload: { mode: 'explog', base: 2, exp: 3, targetVal: 1 },
        },
        reveal: {
          text: 'Zero steps means you never multiplied by b, leaving the multiplicative identity 1. Negative steps divide.',
          tex: 'b^0 = 1,\\qquad b^{-n} = \\frac{1}{b^n}',
        },
      },
      {
        id: 'el-b2',
        title: 'Fractional exponents: root first, power second',
        say: 'Evaluate 27^(2/3) mentally.',
        predict: {
          question: 'What is 27^(2/3)?',
          answer: '9',
          traps: [{ value: '18', message: '18 is 27 × 2/3. The /3 in the exponent means cube root (3), then square it!' }],
        },
        reveal: {
          text: 'Taking the denominator root first shrinks 27 → 3 before squaring 3² = 9.',
          tex: '27^{2/3} = (\\sqrt[3]{27})^2 = 3^2 = 9',
        },
      },
      {
        id: 'el-b3',
        title: 'Logarithms count multiplicative steps',
        say: 'log₆(4) and log₆(9) are ugly decimals alone, yet their sum is an exact integer.',
        predict: {
          question: 'What is log₆(4) + log₆(9)?',
          answer: '2',
        },
        reveal: {
          text: 'Adding step-counts multiplies the outputs: log₆(4 × 9) = log₆(36) = 2.',
          tex: '\\log_b(u) + \\log_b(v) = \\log_b(uv)',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Product / Quotient Laws', tex: 'b^m b^n = b^{m+n},\\quad \\frac{b^m}{b^n} = b^{m-n}' },
        { label: 'Power & Fractional Root', tex: '(b^m)^n = b^{mn},\\quad b^{m/n} = (\\sqrt[n]{b})^m' },
        { label: 'Logarithm Definition', tex: 'b^x = y \\iff \\log_b(y) = x' },
        { label: 'Log Laws', tex: '\\log(uv)=\\log u + \\log v,\\quad \\log(u^k)=k\\log u' },
      ],
      goDeeper: [
        {
          title: 'Why logarithms turn multiplication into addition',
          body: 'Before electronic calculators, astronomers and engineers multiplied 8-digit numbers by looking up their logs, adding them, and looking up the antilog. Every log law is just an exponent law read backwards.',
        },
      ],
      relatedNodeIds: ['squares-cubes-roots', 'multiplication', 'number-systems'],
    },
  },

  'visual-geometry': {
    beats: [
      {
        id: 'geo-b1',
        title: 'Shearing never changes area',
        say: 'Slide the top vertex of the triangle along the parallel rail — watch slant sides stretch while area stays frozen.',
        act: {
          instruction: 'Drag the blue apex far left or right and watch Area stay locked.',
          widgetId: 'draggable-visual-geometry',
          payload: { mode: 'geometry', base: 10, height: 4, apexX: 2 },
        },
        reveal: {
          text: 'Every thin horizontal slice simply shifts sideways like a deck of cards. Only base × perpendicular height matters.',
          tex: 'A_{\\triangle} = \\frac{1}{2} b h_{\\perp}',
        },
      },
      {
        id: 'geo-b2',
        title: '2D area scales as k²',
        say: 'Every side of a triangle is tripled (×3).',
        predict: {
          question: 'By what factor does its area multiply?',
          answer: '9',
          traps: [{ value: '3', message: 'Perimeter is 1D (×3). Area is 2D — both base and height triple, so 3 × 3 = 9!' }],
        },
        reveal: {
          text: 'Scaling lengths by k multiplies areas by k² and volumes by k³.',
          tex: 'A_{\\text{new}} = k^2 A_0',
        },
      },
      {
        id: 'geo-b3',
        title: 'Fast Pythagorean leg finding',
        say: 'A rectangle has width 5 and diagonal 13.',
        predict: {
          question: 'What is its area?',
          answer: '60',
          traps: [{ value: '65', message: '13 is the slanted diagonal, not the length! Find length = √(13² − 5²) = 12 first.' }],
        },
        reveal: {
          text: 'Difference of squares finds legs mentally: √(13² − 5²) = √(8 × 18) = √144 = 12, so Area = 5 × 12 = 60.',
          tex: 'b = \\sqrt{c^2 - a^2} = \\sqrt{(c-a)(c+a)}',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Triangle & Parallelogram', tex: 'A_{\\triangle} = \\tfrac{1}{2}bh_{\\perp},\\quad A_{\\square} = bh_{\\perp}' },
        { label: 'Pythagoras & Triples', tex: 'a^2 + b^2 = c^2 \\; (3,4,5;\\; 5,12,13;\\; 8,15,17)' },
        { label: 'Exterior Angle', tex: '\\angle C_{\\text{ext}} = \\angle A + \\angle B' },
        { label: 'Similarity Scaling', tex: 'L \\propto k,\\quad A \\propto k^2,\\quad V \\propto k^3' },
      ],
      goDeeper: [
        {
          title: 'Cavalieri’s Principle',
          body: 'Any two 2D shapes with equal cross-sectional widths at every height have identical area — even curved ones! That same principle generalizes directly to 3D volumes of slanted cylinders and cones.',
        },
      ],
      relatedNodeIds: ['lines-angles', 'triangles-similarity', 'coordinate-geometry', 'surface-area-volume'],
    },
  },
};
