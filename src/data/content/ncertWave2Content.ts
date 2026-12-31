import type { TopicContent } from '../../types/curriculum';

type Wave2Id =
  | 'linear-systems'
  | 'quadratic-equations'
  | 'coordinate-geometry'
  | 'lines-angles'
  | 'triangles-similarity'
  | 'circles-sectors'
  | 'surface-area-volume'
  | 'trigonometry'
  | 'probability';

export const NCERT_WAVE2_CONTENT: Record<Wave2Id, TopicContent> = {
  'linear-systems': {
    nodeId: 'linear-systems',
    zeroWarmupNote: 'Adjust the intercepts on the grid to watch how two non-parallel lines lock onto one unique intersection (x, y).',
    fastTrackSummary: 'Gate cleared. Use rapid elimination (add/subtract equations) and slope ratios for parallel/coincident checks.',
    beats: [
      {
        id: 'ls-b1',
        title: 'Two equations = two lines crossing',
        say: 'Two numbers sum to 10 (x + y = 10) and differ by 4 (x − y = 4).',
        predict: {
          question: 'What is the larger number x?',
          answer: '7',
        },
        reveal: {
          text: 'Adding both equations cancels y instantly: 2x = 14 → x = 7, y = 3.',
          tex: '(x+y) + (x-y) = 10 + 4 \\implies 2x = 14 \\implies x = 7',
        },
      },
      {
        id: 'ls-b2',
        title: 'See the crossing on the grid',
        say: 'y = x + 1 and y = −x + 5 cross at one exact coordinate pair.',
        act: {
          instruction: 'Inspect the green intersection point (2, 3) and slide the intercepts to see it move.',
          widgetId: 'coordinate-grid',
          payload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 },
        },
        reveal: {
          text: 'The intersection (2, 3) is the ONLY point satisfying both lines at once.',
          tex: 'x + 1 = -x + 5 \\implies 2x = 4 \\implies (2, 3)',
        },
      },
      {
        id: 'ls-b3',
        title: 'When there is NO solution',
        say: 'Compare 2x + 3y = 7 and 4x + 6y = 20. They share the exact same slope (−2/3) but different intercepts.',
        reveal: {
          text: 'Parallel lines never intersect → 0 solutions (inconsistent system).',
          tex: '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2} \\implies \\text{No solution}',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Unique Solution', tex: '\\frac{a_1}{a_2} \\neq \\frac{b_1}{b_2}', note: 'Lines intersect once.' },
        { label: 'No Solution (Parallel)', tex: '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} \\neq \\frac{c_1}{c_2}' },
        { label: 'Infinite Solutions', tex: '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2}', note: 'Same line scaled.' },
        { label: 'Sum & Difference Shortcut', tex: 'x = \\frac{S + D}{2},\\quad y = \\frac{S - D}{2}' },
      ],
      goDeeper: [
        {
          title: 'Why elimination always works without changing the intersection',
          body: 'Adding a multiple of one equation to another creates a brand-new line that STILL passes through the exact same crossing point (x₀, y₀), just rotated until it is vertical (x = const) or horizontal (y = const)!',
        },
      ],
      relatedNodeIds: ['balance-algebra', 'coordinate-geometry'],
    },
    tryFirstPuzzle: {
      prompt: 'Solve for x: x + y = 14 and 2x − y = 7',
      expressionTex: 'x + y = 14,\\quad 2x - y = 7',
      placeholder: 'x',
      expectedAnswer: '7',
      correctInsight: 'Add both equations: 3x = 21 → x = 7.',
      commonTrapValue: '21',
      commonTrapNote: 'Forgot to divide 3x = 21 by 3.',
      widgetPayload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 },
    },
    derivationPayload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 },
    derivationSteps: [
      { id: 'ls1', title: 'Match one coefficient', body: 'Scale an equation so x or y matches.', tex: 'x+y=10,\\; x-y=4', progress: 0.33 },
      { id: 'ls2', title: 'Eliminate', body: 'Add or subtract to cancel one variable.', tex: '2x = 14 \\implies x = 7', progress: 0.66 },
      { id: 'ls3', title: 'Back-substitute', body: 'Plug x back to get y.', tex: '7 + y = 10 \\implies y = 3', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'ls-trap-1',
        title: 'Forgetting to multiply the right-hand side when scaling an equation',
        wrongExampleTex: 'x + 2y = 5 \\xrightarrow{\\times 3} 3x + 6y \\stackrel{?}{=} 5',
        whyItBreaks: 'Scaling only the left side tilts the balance scale.',
        fixCue: 'Multiply EVERY term including the constant: 3x + 6y = 15.',
        proofWidgetId: 'coordinate-grid',
        proofPayload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 },
        proofCaption: 'Changing the constant shifts the line to a different crossing point.',
      },
    ],
    shortcuts: [
      { id: 'ls-sc-1', title: 'Instant Sum-Diff Split', ruleTex: 'x+y=S,\\; x-y=D \\implies x = \\frac{S+D}{2}', whenToUse: 'Boat upstream/downstream & age aptitude classics.', exampleTex: 'x+y=22,\\; x-y=6 \\implies x = 14,\\; y = 8' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Sys-Bot',
        problemTex: '2x + y = 9,\\; x + y = 5',
        lines: [
          { id: 'l1', tex: '(2x + y) + (x + y) = 14 \\implies 3x = 14', explanation: 'Added +y and +y and pretended they canceled!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Same signs (+y and +y) must be SUBTRACTED to cancel: (2x + y) − (x + y) = 9 − 5 → x = 4.',
        counterexamplePrompt: 'Which operation cancels +y and +y?',
        counterexampleOptions: [
          { id: 'c1', label: 'Subtract Eq 2 from Eq 1', valueTex: 'x = 9 - 5 = 4', isCorrect: true, note: 'Same signs subtract; opposite signs add.' },
          { id: 'c2', label: 'Add Eq 1 and Eq 2', valueTex: '3x + 2y = 14', isCorrect: false, note: 'That doubles y instead of canceling it.' },
        ],
      },
      parsons: {
        prompt: 'Order the elimination for 3x + 2y = 16 and x − 2y = 0:',
        cards: [
          { id: 'p1', tex: '\\text{Add equations: } 4x = 16', label: 'Opposite ±2y cancels' },
          { id: 'p2', tex: 'x = 4', label: 'Divide by 4' },
          { id: 'p3', tex: '4 - 2y = 0 \\implies y = 2', label: 'Substitute into Eq 2' },
          { id: 'p4', tex: '2x = 16 \\implies x = 8', label: 'Subtracted x instead of adding', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Adding 3x + x gives 4x, not 2x.',
      },
      reverseSandbox: {
        prompt: 'Slide the intercepts of Line 1 and Line 2 so they intersect at (2, 4).',
        targetLabel: 'Cross at (2, 4)',
        hint: 'For y = x + b₁ to pass through (2, 4), b₁ = 2; for y = −x + b₂, b₂ = 6.',
        widgetPayload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5, targetX: 2, targetY: 4 },
      },
    },
  },

  'quadratic-equations': {
    nodeId: 'quadratic-equations',
    zeroWarmupNote: 'When (x − r₁)(x − r₂) = 0, expanding gives x² − (r₁ + r₂)x + r₁r₂ = 0: sum and product of roots sit right in front of you!',
    fastTrackSummary: 'Gate cleared. Use Vieta’s sum/product relations and discriminant Δ = b² − 4ac for instant root checks.',
    beats: [
      {
        id: 'qd-b1',
        title: 'Why zero on the right side is magic',
        say: 'Solve x² − 7x + 12 = 0 by finding two numbers that add to 7 and multiply to 12.',
        predict: {
          question: 'What is the LARGER root?',
          answer: '4',
          traps: [{ value: '-4', message: '(x − 3)(x − 4) = 0 sets x = +3 and x = +4!' }],
        },
        reveal: {
          text: 'Only zero has the Zero-Product Property: if A × B = 0, then A = 0 or B = 0.',
          tex: '(x - 3)(x - 4) = 0 \\implies x = 3 \\text{ or } 4',
        },
      },
      {
        id: 'qd-b2',
        title: 'Completing the square derives the quadratic formula',
        say: 'For x² + 6x = 7, add (6/2)² = 9 to both sides to make a clean square (x + 3)² = 16.',
        predict: {
          question: 'What is the POSITIVE root of (x + 3)² = 16?',
          answer: '1',
        },
        reveal: {
          text: 'x + 3 = ±4 gives x = 1 or x = −7. Doing this once on ax² + bx + c = 0 produces the universal quadratic formula!',
          tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
        },
      },
      {
        id: 'qd-b3',
        title: 'Discriminant Δ = b² − 4ac counts real roots',
        say: 'For x² − 4x + 4 = 0, Δ = (−4)² − 4(1)(4) = 0.',
        reveal: {
          text: 'Δ > 0 gives 2 distinct real roots; Δ = 0 gives 1 repeated root; Δ < 0 has no real roots.',
          tex: '\\Delta = b^2 - 4ac',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Quadratic Formula', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
        { label: 'Vieta’s Sum & Product', tex: '\\alpha + \\beta = -\\frac{b}{a},\\quad \\alpha\\beta = \\frac{c}{a}' },
        { label: 'Discriminant', tex: '\\Delta = b^2 - 4ac', note: '>0: 2 roots · =0: 1 root · <0: none.' },
      ],
      goDeeper: [
        {
          title: 'Never divide both sides of x² = 5x by x!',
          body: 'Dividing by x silently assumes x ≠ 0 and deletes the valid root x = 0. Always move terms to one side and factor: x(x − 5) = 0 → x = 0 or 5.',
        },
      ],
      relatedNodeIds: ['algebraic-identities', 'balance-algebra'],
    },
    tryFirstPuzzle: {
      prompt: 'Sum of the roots of 2x² − 10x + 9 = 0:',
      expressionTex: '2x^2 - 10x + 9 = 0 \\implies \\alpha + \\beta = ?',
      placeholder: 'Sum',
      expectedAnswer: '5',
      correctInsight: '−b/a = −(−10)/2 = 5 (zero need to solve for the ugly roots!).',
      commonTrapValue: '-5',
      commonTrapNote: 'Sum of roots is −b/a, so −(−10)/2 = +5.',
      widgetPayload: { rows: 3, cols: 4, splitCol: 0 },
    },
    derivationPayload: { rows: 3, cols: 4, splitCol: 0 },
    derivationSteps: [
      { id: 'q1', title: 'Set to zero', body: 'Move all terms to one side.', tex: 'ax^2 + bx + c = 0', progress: 0.33 },
      { id: 'q2', title: 'Factor or complete square', body: 'Match sum = −b/a, product = c/a.', tex: '(x - r_1)(x - r_2) = 0', progress: 0.66 },
      { id: 'q3', title: 'Read roots', body: 'Set each factor to zero.', tex: 'x = r_1,\\; r_2', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'qd-trap-1',
        title: 'Dividing x² = 6x by x and losing x = 0',
        wrongExampleTex: 'x^2 = 6x \\xrightarrow{\\div x} x = 6\\; (\\text{lost } x = 0!)',
        whyItBreaks: '0² = 6(0) is true, so 0 is a valid solution.',
        fixCue: 'Factor instead: x(x − 6) = 0 → x = 0 or 6.',
        proofWidgetId: 'multiplication-area-grid',
        proofPayload: { rows: 3, cols: 4, splitCol: 0 },
        proofCaption: 'Zero area happens whenever EITHER rows = 0 OR cols = 0.',
      },
    ],
    shortcuts: [
      { id: 'qd-sc-1', title: 'Instant Vieta Sum/Product', ruleTex: '\\alpha + \\beta = -\\frac{b}{a},\\quad \\alpha\\beta = \\frac{c}{a}', whenToUse: 'Finding α² + β² = (α+β)² − 2αβ without solving the quadratic.', exampleTex: 'x^2 - 5x + 3 = 0 \\implies \\alpha^2 + \\beta^2 = 25 - 6 = 19' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Quad-Bot',
        problemTex: '(x - 2)(x - 5) = 6',
        lines: [
          { id: 'l1', tex: 'x - 2 = 6 \\text{ or } x - 5 = 6', explanation: 'Applied Zero-Product Property when RHS is 6, NOT 0!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Only ZERO forces one factor to vanish! Expand and move 6 over: x² − 7x + 4 = 0.',
        counterexamplePrompt: 'Plug Quad-Bot’s x = 8 back into (x − 2)(x − 5):',
        counterexampleOptions: [
          { id: 'c1', label: '(8 − 2)(8 − 5) = 6 × 3 = 18 ≠ 6', valueTex: '18 \\neq 6', isCorrect: true, note: 'Zero-product works ONLY when the right side is 0.' },
          { id: 'c2', label: '8 > 5', valueTex: '8', isCorrect: false, note: 'Size isn’t the contradiction.' },
        ],
      },
      parsons: {
        prompt: 'Order solving x² − 5x + 6 = 0:',
        cards: [
          { id: 'p1', tex: '\\text{Find pair with sum } 5, \\text{ product } 6: (2, 3)', label: 'Match Vieta pair' },
          { id: 'p2', tex: '(x - 2)(x - 3) = 0', label: 'Factor' },
          { id: 'p3', tex: 'x = 2 \\text{ or } x = 3', label: 'Zero-product roots' },
          { id: 'p4', tex: 'x = -2 \\text{ or } x = -3', label: 'Flipped root signs', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Plug x = −2: 4 + 10 + 6 = 20 ≠ 0.',
      },
      reverseSandbox: {
        prompt: 'Build a rectangle of area 12 whose sides sum to 7 (roots of x² − 7x + 12 = 0).',
        targetLabel: 'Build 3 × 4',
        hint: 'Set 3 rows and 4 columns.',
        widgetPayload: { rows: 2, cols: 5, splitCol: 0, targetArea: 12, requireSplit: false },
      },
    },
  },

  'coordinate-geometry': {
    nodeId: 'coordinate-geometry',
    zeroWarmupNote: 'Drag points A and B on the plane — the distance formula is literally Pythagoras on the horizontal and vertical gaps.',
    fastTrackSummary: 'Gate cleared. Use Δx/Δy triples for instant distances and average coordinates for midpoints.',
    beats: [
      {
        id: 'cg-b1',
        title: 'Distance is just Pythagoras on the grid',
        say: 'Point A sits at (−2, −1) and Point B sits at (2, 2).',
        act: {
          instruction: 'Check the dashed horizontal leg Δx = 4 and vertical leg Δy = 3 on the grid.',
          widgetId: 'coordinate-grid',
          payload: { mode: 'points', x1: -2, y1: -1, x2: 2, y2: 2 },
        },
        reveal: {
          text: 'The legs are 4 and 3, forming a 3-4-5 right triangle with hypotenuse 5.',
          tex: 'd = \\sqrt{(2 - (-2))^2 + (2 - (-1))^2} = \\sqrt{4^2 + 3^2} = 5',
        },
      },
      {
        id: 'cg-b2',
        title: 'Midpoint = average of x and average of y',
        say: 'Find the midpoint between (−4, 3) and (6, −1).',
        predict: {
          question: 'What is the x-coordinate of the midpoint?',
          answer: '1',
          traps: [{ value: '5', message: 'You subtracted (6 − (−4))/2 instead of averaging (−4 + 6)/2 = 1!' }],
        },
        reveal: {
          text: 'Midpoint averages both coordinates: ((−4+6)/2, (3−1)/2) = (1, 1).',
          tex: 'M = \\left(\\frac{x_1+x_2}{2},\\; \\frac{y_1+y_2}{2}\\right)',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Distance Formula', tex: 'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}' },
        { label: 'Midpoint Formula', tex: 'M = \\left(\\frac{x_1+x_2}{2},\\; \\frac{y_1+y_2}{2}\\right)' },
        { label: 'Section Formula (m : n)', tex: 'P = \\left(\\frac{mx_2+nx_1}{m+n},\\; \\frac{my_2+ny_1}{m+n}\\right)' },
        { label: 'Slope of a Line', tex: 'm = \\frac{y_2 - y_1}{x_2 - x_1}' },
      ],
      goDeeper: [
        {
          title: 'Why the section formula is just a weighted average',
          body: 'Dividing segment AB in ratio m : n places P closer to B when m > n — notice m multiplies B’s coordinate x₂ and n multiplies A’s coordinate x₁, just like the weighted averages seesaw!',
        },
      ],
      relatedNodeIds: ['visual-geometry', 'linear-systems', 'number-line'],
    },
    tryFirstPuzzle: {
      prompt: 'Distance between (−3, 4) and (5, −2):',
      expressionTex: '(-3, 4) \\text{ to } (5, -2)',
      placeholder: 'Distance',
      expectedAnswer: '10',
      correctInsight: 'Δx = 8, Δy = −6 → 6-8-10 right triangle → distance 10.',
      commonTrapValue: '14',
      commonTrapNote: '14 adds |Δx| + |Δy| (walking along city blocks instead of the straight diagonal!).',
      widgetPayload: { mode: 'points', x1: -2, y1: -1, x2: 2, y2: 2 },
    },
    derivationPayload: { mode: 'points', x1: -2, y1: -1, x2: 2, y2: 2 },
    derivationSteps: [
      { id: 'c1', title: 'Measure Δx and Δy', body: 'Subtract coordinates along each axis.', tex: '\\Delta x = 4,\\; \\Delta y = 3', progress: 0.33 },
      { id: 'c2', title: 'Apply Pythagoras', body: 'Straight distance is the hypotenuse.', tex: 'd = \\sqrt{4^2 + 3^2} = 5', progress: 0.66 },
      { id: 'c3', title: 'Average for midpoint', body: 'Halfway in x and halfway in y.', tex: 'M = (\\bar{x}, \\bar{y})', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'cg-trap-1',
        title: 'Subtracting coordinates for Midpoint instead of adding',
        wrongExampleTex: 'M((-2, 0), (6, 0)) \\stackrel{?}{=} \\frac{6 - (-2)}{2} = 4',
        whyItBreaks: '4 is half the LENGTH (radius), not the position! The midpoint of −2 and 6 is +2.',
        fixCue: 'Midpoint = AVERAGE (add ÷ 2); Distance uses DIFFERENCE (subtract).',
        proofWidgetId: 'coordinate-grid',
        proofPayload: { mode: 'points', x1: -2, y1: 0, x2: 6, y2: 0 },
        proofCaption: 'The green midpoint sits right on (2, 0), halfway between −2 and 6.',
      },
    ],
    shortcuts: [
      { id: 'cg-sc-1', title: 'Centroid of a Triangle', ruleTex: 'G = \\left(\\frac{x_1+x_2+x_3}{3},\\; \\frac{y_1+y_2+y_3}{3}\\right)', whenToUse: 'Instant balance center of any 3 vertices.', exampleTex: '(0,0), (6,0), (0,9) \\implies G = (2, 3)' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Grid-Bot',
        problemTex: '\\text{Distance from } (-3, 0) \\text{ to } (1, 3)',
        lines: [
          { id: 'l1', tex: '\\Delta x = 1 - 3 = -2,\\; \\Delta y = 3', explanation: 'Wrote 1 − 3 instead of 1 − (−3) = 4!' },
          { id: 'l2', tex: 'd = \\sqrt{4 + 9} = \\sqrt{13}', explanation: 'Wrong horizontal leg.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'From −3 to +1 crosses zero for a total horizontal jump of 4, giving a 3-4-5 triangle (d = 5).',
        counterexamplePrompt: 'How far apart are −3 and +1 on the x-axis?',
        counterexampleOptions: [
          { id: 'c1', label: '4 units (1 − (−3) = 4)', valueTex: 'd = \\sqrt{4^2 + 3^2} = 5', isCorrect: true, note: 'Always keep double negatives when subtracting coordinates.' },
          { id: 'c2', label: '2 units', valueTex: '2', isCorrect: false, note: 'That’s the distance from +1 to +3.' },
        ],
      },
      parsons: {
        prompt: 'Order finding the distance from (1, −2) to (7, 6):',
        cards: [
          { id: 'p1', tex: '\\Delta x = 7 - 1 = 6,\\quad \\Delta y = 6 - (-2) = 8', label: 'Compute legs' },
          { id: 'p2', tex: 'd = \\sqrt{6^2 + 8^2} = \\sqrt{100}', label: 'Pythagoras' },
          { id: 'p3', tex: 'd = 10', label: 'Exact distance' },
          { id: 'p4', tex: 'd = 6 + 8 = 14', label: 'Added legs without Pythagoras', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Straight-line distance is shorter than walking both legs.',
      },
      reverseSandbox: {
        prompt: 'Drag points A and B on the coordinate grid until the distance d equals exactly 5.',
        targetLabel: 'Set d = 5',
        hint: 'Make |Δx| = 4 and |Δy| = 3 (or 5 and 0).',
        widgetPayload: { mode: 'points', x1: 0, y1: 0, x2: 2, y2: 1, targetDist: 5 },
      },
    },
  },

  'lines-angles': {
    nodeId: 'lines-angles',
    zeroWarmupNote: 'Rotate the blue transversal — all 8 angles on two parallel lines collapse into just θ and 180° − θ.',
    fastTrackSummary: 'Gate cleared. Spot Z-shapes (alternate interior) and C-shapes (co-interior sum 180°) instantly.',
    beats: [
      {
        id: 'la-b1',
        title: 'Only two angle sizes exist on parallel rails',
        say: 'Rotate the transversal across two parallel lines and watch all acute angles stay identical while all obtuse angles stay 180° − θ.',
        act: {
          instruction: 'Rotate θ to 65° and verify its supplement locks to 115°.',
          widgetId: 'angle-transversal',
          payload: { mode: 'transversal', angle: 50, targetAngle: 65 },
        },
        reveal: {
          text: 'Corresponding and alternate interior angles are equal; co-interior angles sum to 180°.',
          tex: '\\alpha + \\beta = 180^\\circ',
        },
      },
      {
        id: 'la-b2',
        title: 'Why a triangle’s angles ALWAYS sum to 180°',
        say: 'Draw a line through the top vertex parallel to the base. Alternate interior angles copy both base angles right onto that straight line!',
        predict: {
          question: 'A triangle has angles 48° and 67°. What is the third angle?',
          answer: '65',
        },
        reveal: {
          text: 'The three angles sit flush along a straight 180° line: 180° − (48° + 67°) = 65°.',
          tex: '\\angle A + \\angle B + \\angle C = 180^\\circ',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Linear Pair / Co-interior', tex: '\\alpha + \\beta = 180^\\circ' },
        { label: 'Complementary Pair', tex: '\\alpha + \\beta = 90^\\circ' },
        { label: 'n-gon Interior Sum', tex: '(n - 2) \\times 180^\\circ', note: 'Triangle = 180°, Quad = 360°, Pentagon = 540°.' },
        { label: 'Polygon Exterior Sum', tex: '\\sum \\text{ext} = 360^\\circ', note: 'Always 360° for every convex polygon!' },
      ],
      goDeeper: [
        {
          title: 'Why exterior angles of ANY polygon always sum to 360°',
          body: 'Imagine walking once all the way around a convex polygon. At each corner you turn by the exterior angle. When you return facing the original direction, you have completed exactly one full 360° spin!',
        },
      ],
      relatedNodeIds: ['visual-geometry', 'triangles-similarity', 'trigonometry'],
    },
    tryFirstPuzzle: {
      prompt: 'Co-interior angles between parallel lines are (3x + 10)° and (2x + 20)°. Find x:',
      expressionTex: '(3x + 10) + (2x + 20) = 180',
      placeholder: 'x',
      expectedAnswer: '30',
      correctInsight: '5x + 30 = 180 → 5x = 150 → x = 30.',
      commonTrapValue: '10',
      commonTrapNote: 'Co-interior angles SUM to 180° — they are NOT equal unless both are 90°!',
      widgetPayload: { mode: 'transversal', angle: 60 },
    },
    derivationPayload: { mode: 'transversal', angle: 60 },
    derivationSteps: [
      { id: 'la1', title: 'Straight line = 180°', body: 'Adjacent angles on a line sum to 180°.', tex: '\\alpha + \\beta = 180^\\circ', progress: 0.33 },
      { id: 'la2', title: 'Parallel translation', body: 'Shifting a line preserves every angle.', tex: '\\angle 1 = \\angle 5', progress: 0.66 },
      { id: 'la3', title: 'Polygon angles', body: 'Split an n-gon into (n−2) triangles.', tex: '(n-2)\\times 180^\\circ', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'la-trap-1',
        title: 'Setting co-interior angles EQUAL instead of summing to 180°',
        wrongExampleTex: '60^\\circ \\text{ and } 120^\\circ \\text{ are NOT equal!}',
        whyItBreaks: 'One is acute and the other is obtuse; together they span a straight 180° line.',
        fixCue: 'Z-shape (alternate) → equal; C-shape (co-interior) → sum to 180°.',
        proofWidgetId: 'angle-transversal',
        proofPayload: { mode: 'transversal', angle: 60 },
        proofCaption: 'Notice 60° and 120° sit on the same side between the parallel rails.',
      },
    ],
    shortcuts: [
      { id: 'la-sc-1', title: 'Regular n-gon Interior Angle', ruleTex: '180^\\circ - \\frac{360^\\circ}{n}', whenToUse: 'Instant interior angle of any regular polygon via its exterior angle.', exampleTex: '\\text{Octagon: } 180^\\circ - 45^\\circ = 135^\\circ' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Ang-Bot',
        problemTex: '\\text{Each interior angle of a regular hexagon?}',
        lines: [
          { id: 'l1', tex: '360^\\circ \\div 6 = 60^\\circ', explanation: 'Computed the EXTERIOR angle and stopped!' },
        ],
        brokenLineIndex: 0,
        brokenReason: '360° ÷ 6 = 60° is each exterior turn; each interior angle is 180° − 60° = 120°.',
        counterexamplePrompt: 'Sanity check on a regular hexagon:',
        counterexampleOptions: [
          { id: 'c1', label: 'A hexagon’s corners are wider than 90°, so 180° − 60° = 120°', valueTex: '120^\\circ', isCorrect: true, note: 'Always subtract 360°/n from 180° for interior angles.' },
          { id: 'c2', label: '60° × 6 = 360°', valueTex: '360^\\circ', isCorrect: false, note: '360° is the exterior sum, not interior.' },
        ],
      },
      parsons: {
        prompt: 'Order finding each interior angle of a regular pentagon (n = 5):',
        cards: [
          { id: 'p1', tex: '\\text{Exterior angle} = 360^\\circ \\div 5 = 72^\\circ', label: 'Divide full spin by 5' },
          { id: 'p2', tex: '\\text{Interior angle} = 180^\\circ - 72^\\circ', label: 'Linear pair supplement' },
          { id: 'p3', tex: '= 108^\\circ', label: 'Exact corner angle' },
          { id: 'p4', tex: '= 360^\\circ - 72^\\circ = 288^\\circ', label: 'Subtracted from 360° instead of 180°', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Interior and exterior angles form a 180° straight line.',
      },
      reverseSandbox: {
        prompt: 'Rotate the transversal until the acute angle is 55° (so its supplement is 125°).',
        targetLabel: 'Set θ = 55°',
        hint: 'Slide θ to 55°.',
        widgetPayload: { mode: 'transversal', angle: 80, targetAngle: 55 },
      },
    },
  },

  'triangles-similarity': {
    nodeId: 'triangles-similarity',
    zeroWarmupNote: 'Similar triangles are exact zoom copies: identical angles lock every side ratio to k and area ratio to k².',
    fastTrackSummary: 'Gate cleared. Use AA similarity for shadow/height problems and k² for area ratios.',
    beats: [
      {
        id: 'ts-b1',
        title: 'Matching two angles forces identical shape (AA)',
        say: 'A 1.5 m pole casts a 2 m shadow. Nearby, a building casts a 24 m shadow at the same instant.',
        predict: {
          question: 'How tall is the building (m)?',
          answer: '18',
        },
        reveal: {
          text: 'Same sun angle + 90° ground = AA similarity! Shadow scaled ×12 (2 → 24), so height scales ×12: 1.5 × 12 = 18 m.',
          tex: '\\frac{h}{1.5} = \\frac{24}{2} = 12 \\implies h = 18\\text{ m}',
        },
      },
      {
        id: 'ts-b2',
        title: 'Area ratio = (side ratio)²',
        say: 'Two similar triangles have matching bases in ratio 2 : 5. The smaller has area 16 cm².',
        predict: {
          question: 'What is the area of the larger triangle (cm²)?',
          answer: '100',
          traps: [{ value: '40', message: '40 scaled by 5/2 instead of (5/2)² = 25/4!' }],
        },
        reveal: {
          text: 'Area scales quadratically: 16 × (5/2)² = 16 × 25/4 = 100 cm².',
          tex: '\\frac{A_2}{A_1} = \\left(\\frac{5}{2}\\right)^2 = \\frac{25}{4}',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Similarity Tests', tex: '\\text{AA},\\quad \\text{SSS (proportional)},\\quad \\text{SAS}' },
        { label: 'Basic Proportionality (Thales)', tex: 'DE \\parallel BC \\implies \\frac{AD}{DB} = \\frac{AE}{EC}' },
        { label: 'Area Scaling Law', tex: '\\frac{\\text{Area}_1}{\\text{Area}_2} = \\left(\\frac{s_1}{s_2}\\right)^2' },
      ],
      goDeeper: [
        {
          title: 'Why SSA is NOT a valid congruence test',
          body: 'Knowing two sides and a non-included angle leaves the opposite side free to swing like a pendulum and hit the base at TWO different triangles (one acute, one obtuse).',
        },
      ],
      relatedNodeIds: ['visual-geometry', 'trigonometry', 'lines-angles'],
    },
    tryFirstPuzzle: {
      prompt: 'Similar triangles have areas 9 cm² and 49 cm². If a side of the smaller is 6 cm, find the corresponding side of the larger:',
      expressionTex: '\\frac{A_1}{A_2} = \\frac{9}{49},\\; s_1 = 6 \\implies s_2 = ?',
      placeholder: 'Side',
      expectedAnswer: '14',
      correctInsight: 'Side ratio = √(9/49) = 3/7 → s₂ = 6 × (7/3) = 14 cm.',
      commonTrapValue: '32.67',
      commonTrapNote: 'Take the SQUARE ROOT of the area ratio to get the side ratio!',
      widgetPayload: { mode: 'geometry', base: 6, height: 3, apexX: 3 },
    },
    derivationPayload: { mode: 'geometry', base: 6, height: 3, apexX: 3 },
    derivationSteps: [
      { id: 'ts1', title: 'Equal angles', body: 'Two matching angles lock the third.', tex: '\\angle A = \\angle P,\\; \\angle B = \\angle Q', progress: 0.33 },
      { id: 'ts2', title: 'Scale factor k', body: 'Every linear side multiplies by k.', tex: 's_2 = k s_1', progress: 0.66 },
      { id: 'ts3', title: 'Area scales as k²', body: 'Base × height multiplies by k × k.', tex: 'A_2 = k^2 A_1', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'ts-trap-1',
        title: 'Using part/part instead of part/whole for parallel bases',
        wrongExampleTex: 'AD=2,\\; DB=3 \\implies \\frac{DE}{BC} \\stackrel{?}{=} \\frac{2}{3}',
        whyItBreaks: 'Triangle ADE is similar to whole triangle ABC (side AD + DB = 5), so DE/BC = 2/5, never 2/3!',
        fixCue: 'Side segments use AD/DB, but parallel bases ALWAYS use AD/AB (part/whole).',
        proofWidgetId: 'draggable-visual-geometry',
        proofPayload: { mode: 'geometry', base: 10, height: 5, apexX: 5 },
        proofCaption: 'The small top triangle compares against the ENTIRE large triangle.',
      },
    ],
    shortcuts: [
      { id: 'ts-sc-1', title: 'Area-to-Side Square Root', ruleTex: '\\frac{s_1}{s_2} = \\sqrt{\\frac{A_1}{A_2}}', whenToUse: 'Instant conversion between area ratios and side/perimeter ratios.', exampleTex: 'A_1:A_2 = 16:25 \\implies P_1:P_2 = 4:5' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Sim-Bot',
        problemTex: 'DE \\parallel BC,\\; AD = 3,\\; DB = 6,\\; BC = 15.\\text{ Find } DE.',
        lines: [
          { id: 'l1', tex: '\\frac{DE}{15} = \\frac{AD}{DB} = \\frac{3}{6} = \\frac{1}{2}', explanation: 'Used part/part (3/6) instead of part/whole (3/9)!' },
          { id: 'l2', tex: 'DE = 7.5', explanation: 'True answer is 5.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'The full side AB is 3 + 6 = 9, so DE/15 = 3/9 = 1/3 → DE = 5.',
        counterexamplePrompt: 'What is the full side AB of triangle ABC?',
        counterexampleOptions: [
          { id: 'c1', label: 'AB = 3 + 6 = 9, so DE/15 = 3/9 → DE = 5', valueTex: 'DE = 5', isCorrect: true, note: 'Parallel bases always compare small triangle to WHOLE triangle.' },
          { id: 'c2', label: 'AB = 6', valueTex: '6', isCorrect: false, note: '6 is only the bottom segment DB.' },
        ],
      },
      parsons: {
        prompt: 'Order finding the height of a tower casting a 30 m shadow beside a 2 m stick casting a 3 m shadow:',
        cards: [
          { id: 'p1', tex: '\\text{Triangles are similar by AA (sun angle + 90°)}', label: 'Establish similarity' },
          { id: 'p2', tex: '\\frac{h}{2} = \\frac{30}{3} = 10', label: 'Match side ratios' },
          { id: 'p3', tex: 'h = 20\\text{ m}', label: 'Scale stick height' },
          { id: 'p4', tex: 'h = 30 - 3 + 2 = 29', label: 'Added difference instead of ratio', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'Similarity preserves RATIOS, never differences.',
      },
      reverseSandbox: {
        prompt: 'Set base = 12 and height = 4 to build a triangle scaled ×2 from (6, 2) with area 24.',
        targetLabel: 'Area = 24',
        hint: 'Set base = 12, height = 4.',
        widgetPayload: { mode: 'geometry', base: 6, height: 3, apexX: 3, targetArea: 24 },
      },
    },
  },

  'circles-sectors': {
    nodeId: 'circles-sectors',
    zeroWarmupNote: 'Slide the central angle θ — every sector is literally the fraction θ/360° of the whole circle.',
    fastTrackSummary: 'Gate cleared. Remember tangent ⊥ radius (90° right triangle) and θ/360° scaling for arcs & sectors.',
    beats: [
      {
        id: 'cs-b1',
        title: 'A sector is just a fraction of 360°',
        say: 'A pizza of radius 7 cm (Area = 154 cm² using π ≈ 22/7) is sliced at 90°.',
        act: {
          instruction: 'Set r = 7 and θ = 90° on the circle slicer to see the quarter-circle area.',
          widgetId: 'circle-sector-slicer',
          payload: { radius: 7, angle: 60, targetAngle: 90 },
        },
        reveal: {
          text: '90°/360° = 1/4, so sector area = 154/4 = 38.5 cm² and arc length = 44/4 = 11 cm.',
          tex: 'A_{\\text{sector}} = \\frac{\\theta}{360^\\circ}\\pi r^2',
        },
      },
      {
        id: 'cs-b2',
        title: 'Tangent meets radius at 90°',
        say: 'A point P sits 13 cm from the center of a circle of radius 5 cm. A tangent runs from P to touch the circle at T.',
        predict: {
          question: 'What is the length of tangent PT (cm)?',
          answer: '12',
        },
        reveal: {
          text: 'Because OT ⊥ PT, triangle OTP is right-angled with hypotenuse OP = 13 and leg OT = 5 → PT = 12 cm.',
          tex: 'PT = \\sqrt{OP^2 - r^2} = \\sqrt{13^2 - 5^2} = 12',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Circumference & Area', tex: 'C = 2\\pi r,\\quad A = \\pi r^2' },
        { label: 'Arc Length & Sector Area', tex: 'L = \\frac{\\theta}{360^\\circ}2\\pi r,\\quad A = \\frac{\\theta}{360^\\circ}\\pi r^2 = \\frac{1}{2}Lr' },
        { label: 'Tangent Length', tex: 'PT = \\sqrt{d^2 - r^2}', note: 'Radius ⊥ tangent at contact point.' },
        { label: 'Inscribed Angle Theorem', tex: '\\angle_{\\text{center}} = 2\\angle_{\\text{circumference}}', note: 'Angle in a semicircle is always 90°!' },
      ],
      goDeeper: [
        {
          title: 'Why Sector Area = ½ × Arc Length × Radius',
          body: 'Slice a sector into tiny razor-thin wedges. Each wedge looks like a tiny triangle of height r and base dL, so summing all of them gives ½(Σ dL)r = ½Lr — just like a triangle!',
        },
      ],
      relatedNodeIds: ['visual-geometry', 'surface-area-volume', 'fractions-bar'],
    },
    tryFirstPuzzle: {
      prompt: 'Using π = 22/7, find the area of a 60° sector of radius 21 cm (exact integer):',
      expressionTex: '\\frac{60}{360} \\times \\frac{22}{7} \\times 21^2',
      placeholder: 'Area',
      expectedAnswer: '231',
      correctInsight: '(1/6) × (22/7) × 441 = (1/6) × 22 × 63 = 11 × 21 = 231.',
      commonTrapValue: '1386',
      commonTrapNote: '1386 is the full 360° circle — divide by 6 for 60°!',
      widgetPayload: { radius: 7, angle: 60 },
    },
    derivationPayload: { radius: 7, angle: 90 },
    derivationSteps: [
      { id: 'cs1', title: 'Full circle', body: 'C = 2πr and A = πr².', tex: 'A = \\pi r^2', progress: 0.33 },
      { id: 'cs2', title: 'Scale by θ/360°', body: 'Every central angle takes that exact fraction.', tex: '\\frac{\\theta}{360^\\circ}\\pi r^2', progress: 0.66 },
      { id: 'cs3', title: 'Tangent right angle', body: 'Radius is perpendicular to tangent.', tex: 'r^2 + t^2 = d^2', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'cs-trap-1',
        title: 'Forgetting the two straight radii in a sector’s perimeter',
        wrongExampleTex: '\\text{Perimeter of 90° sector} \\stackrel{?}{=} \\frac{1}{4}(2\\pi r)',
        whyItBreaks: 'That’s only the curved arc! Walking all the way around a pizza slice includes the two straight radius edges (+2r).',
        fixCue: 'Sector perimeter = Arc length + 2r.',
        proofWidgetId: 'circle-sector-slicer',
        proofPayload: { radius: 7, angle: 90 },
        proofCaption: 'Look at the blue outline: one curved arc PLUS two straight radii.',
      },
    ],
    shortcuts: [
      { id: 'cs-sc-1', title: 'r = 7 Magic Numbers', ruleTex: 'r = 7 \\implies C = 44,\\; A = 154', whenToUse: 'Scale r = 7k → C = 44k, A = 154k² instantly!', exampleTex: 'r = 14\\; (k=2) \\implies C = 88,\\; A = 616' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Arc-Bot',
        problemTex: '\\text{Perimeter of a semicircle of radius 7 (}\\pi=22/7\\text{)}',
        lines: [
          { id: 'l1', tex: 'P = \\frac{1}{2}(2\\pi r) = \\frac{22}{7} \\times 7 = 22', explanation: 'Forgot the straight diameter closing the semicircle!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Semicircle perimeter = curved half (22) + straight diameter (14) = 36.',
        counterexamplePrompt: 'What closes the bottom edge of a semicircle?',
        counterexampleOptions: [
          { id: 'c1', label: 'The straight diameter 2r = 14 → 22 + 14 = 36', valueTex: '\\pi r + 2r = 36', isCorrect: true, note: 'Always add the diameter for semicircle perimeter.' },
          { id: 'c2', label: 'Nothing', valueTex: '22', isCorrect: false, note: 'That leaves an open curve.' },
        ],
      },
      parsons: {
        prompt: 'Order finding the tangent length from a point 10 cm from the center of a circle of radius 6 cm:',
        cards: [
          { id: 'p1', tex: '\\text{Radius } \\perp \\text{ tangent } \\implies \\text{right triangle}', label: '90° at contact' },
          { id: 'p2', tex: 't^2 = 10^2 - 6^2 = 64', label: 'Pythagoras' },
          { id: 'p3', tex: 't = 8\\text{ cm}', label: 'Take root' },
          { id: 'p4', tex: 't = 10 - 6 = 4', label: 'Subtracted instead of Pythagoras', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: '4 cm is the gap from P to the nearest point on the circle, not the tangent.',
      },
      reverseSandbox: {
        prompt: 'Slide the central angle θ to 120° (exactly 1/3 of the circle).',
        targetLabel: 'Set θ = 120°',
        hint: 'Drag the Central Angle slider to 120°.',
        widgetPayload: { radius: 7, angle: 60, targetAngle: 120 },
      },
    },
  },

  'surface-area-volume': {
    nodeId: 'surface-area-volume',
    zeroWarmupNote: 'Surface area counts the 6 flat net faces (2D skin); volume stacks h identical base layers (3D interior).',
    fastTrackSummary: 'Gate cleared. Remember cone = 1/3 cylinder, sphere = 4/3 πr³, and 3D volume scales as k³.',
    beats: [
      {
        id: 'sv-b1',
        title: 'Volume = Base Area × Height (layer stacking)',
        say: 'A cuboid has base 6 × 4 (= 24 unit cubes per layer) and height 3 layers.',
        act: {
          instruction: 'Adjust l, w, h on the net widget and watch both Surface Area and Volume update.',
          widgetId: 'solid-net-builder',
          payload: { l: 6, w: 4, h: 3 },
        },
        reveal: {
          text: 'Every prism and cylinder obeys V = Base Area × Height; every pyramid and cone is exactly 1/3 of its enclosing prism/cylinder!',
          tex: 'V_{\\text{prism}} = B \\cdot h,\\qquad V_{\\text{cone}} = \\frac{1}{3}\\pi r^2 h',
        },
      },
      {
        id: 'sv-b2',
        title: 'Doubling dimensions multiplies volume by 8 (2³)',
        say: 'You melt a solid cube of side 6 cm and recast it into tiny cubes of side 2 cm.',
        predict: {
          question: 'How many small 2 cm cubes do you get?',
          answer: '27',
          traps: [{ value: '3', message: '3 cubes fit along ONE edge — 3 × 3 × 3 = 27 fit in 3D!' }],
        },
        reveal: {
          text: 'Volume stays conserved during melting/recasting: (6/2)³ = 3³ = 27 small cubes.',
          tex: 'N = \\left(\\frac{R}{r}\\right)^3 = 3^3 = 27',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Cuboid', tex: 'SA = 2(lw + wh + hl),\\quad V = lwh' },
        { label: 'Cylinder', tex: 'CSA = 2\\pi rh,\\quad V = \\pi r^2 h' },
        { label: 'Cone', tex: 'CSA = \\pi r\\ell\\; (\\ell=\\sqrt{r^2+h^2}),\\quad V = \\tfrac{1}{3}\\pi r^2 h' },
        { label: 'Sphere', tex: 'SA = 4\\pi r^2,\\quad V = \\tfrac{4}{3}\\pi r^3' },
      ],
      goDeeper: [
        {
          title: 'Archimedes’ Tombstone: Cone : Hemisphere : Cylinder = 1 : 2 : 3',
          body: 'For the same radius r and height h = r, a cone has volume (1/3)πr³, a hemisphere has (2/3)πr³, and a cylinder has (3/3)πr³ — an exact 1 : 2 : 3 ratio!',
        },
      ],
      relatedNodeIds: ['circles-sectors', 'visual-geometry', 'squares-cubes-roots'],
    },
    tryFirstPuzzle: {
      prompt: 'A cone and cylinder share the same radius and height. If the cylinder holds 96 L, how many liters does the cone hold?',
      expressionTex: 'V_{\\text{cone}} = \\frac{1}{3} V_{\\text{cyl}}',
      placeholder: 'Liters',
      expectedAnswer: '32',
      correctInsight: '96 ÷ 3 = 32 L.',
      commonTrapValue: '48',
      commonTrapNote: 'Triangles are 1/2 of rectangles in 2D, but cones/pyramids are 1/3 of cylinders/prisms in 3D!',
      widgetPayload: { l: 6, w: 4, h: 3 },
    },
    derivationPayload: { l: 6, w: 4, h: 3 },
    derivationSteps: [
      { id: 'sv1', title: 'Unfold into 2D net', body: 'Sum all 6 face rectangles for SA.', tex: '2(lw+wh+hl)', progress: 0.33 },
      { id: 'sv2', title: 'Stack layers for V', body: 'Multiply base area by height.', tex: 'V = B \\times h', progress: 0.66 },
      { id: 'sv3', title: 'Recasting conserves V', body: 'Count = V_big ÷ V_small = k³.', tex: 'N = k^3', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'sv-trap-1',
        title: 'Using height h instead of slant height ℓ for Cone Curved Surface Area',
        wrongExampleTex: 'CSA_{\\text{cone}} \\stackrel{?}{=} \\pi r h',
        whyItBreaks: 'The slanted skin of a cone is longer than its vertical axis h.',
        fixCue: 'Compute ℓ = √(r² + h²) first, then CSA = πrℓ.',
        proofWidgetId: 'solid-net-builder',
        proofPayload: { l: 6, w: 4, h: 3 },
        proofCaption: 'Surface area always measures the actual outer skin faces.',
      },
    ],
    shortcuts: [
      { id: 'sv-sc-1', title: '3D Melting Ratio', ruleTex: 'N_{\\text{spheres}} = \\left(\\frac{R}{r}\\right)^3', whenToUse: 'Skip π completely when recasting identical shapes!', exampleTex: 'R = 6,\\; r = 2 \\implies N = 3^3 = 27' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Vol-Bot',
        problemTex: '\\text{Double radius of a sphere: volume multiplies by?}',
        lines: [
          { id: 'l1', tex: 'V \\propto r^2 \\implies 2^2 = 4', explanation: 'Used 2D surface-area scaling instead of 3D volume scaling!' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'Surface area multiplies by 2² = 4, but volume is 3D (r³) so it multiplies by 2³ = 8.',
        counterexamplePrompt: 'Compare V(r=1) vs V(r=2):',
        counterexampleOptions: [
          { id: 'c1', label: '2³ = 8 times larger', valueTex: '\\frac{\\frac{4}{3}\\pi(2^3)}{\\frac{4}{3}\\pi(1^3)} = 8', isCorrect: true, note: 'Volume always scales as the cube of linear scale factor.' },
          { id: 'c2', label: '2 times larger', valueTex: '2', isCorrect: false, note: 'That’s circumference/diameter.' },
        ],
      },
      parsons: {
        prompt: 'Order finding the number of 3 cm cubes melted from a 9 cm cube:',
        cards: [
          { id: 'p1', tex: '\\text{Scale ratio } k = 9 \\div 3 = 3', label: 'Edge ratio' },
          { id: 'p2', tex: '\\text{Volume scales as } k^3 = 3^3', label: '3D cube law' },
          { id: 'p3', tex: 'N = 27\\text{ cubes}', label: 'Exact count' },
          { id: 'p4', tex: 'N = 3^2 = 9\\text{ cubes}', label: '2D area ratio', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: '9 cubes only cover the bottom 1-cube-thick layer!',
      },
      reverseSandbox: {
        prompt: 'Adjust l, w, h sliders to build a cuboid with exact Volume = 48.',
        targetLabel: 'Build V = 48',
        hint: 'Try 6 × 4 × 2 or 4 × 4 × 3.',
        widgetPayload: { l: 5, w: 3, h: 2, targetVol: 48 },
      },
    },
  },

  trigonometry: {
    nodeId: 'trigonometry',
    zeroWarmupNote: 'Stand on the left looking up at the wall. Hover or tap sin, cos, or tan to glow the exact two sides each ratio compares.',
    fastTrackSummary: 'Gate cleared. Use the wall highlighter below to review 30°/45°/60° and heights & distances.',
    beats: [
      {
        id: 'tr-b1',
        title: 'First, forget sin & cos — just name the 3 sides from where YOU stand',
        say: 'Imagine standing on flat ground looking up at the top of a building wall. Your eyes, the base of the wall, and the top of the wall form a right triangle.',
        act: {
          instruction: 'Look at the glowing blue line on the picture and tap its matching name (3 quick clicks):',
          widgetId: 'angle-transversal',
          payload: { mode: 'trig', sceneMode: 'label-sides', angle: 40, distance: 40 },
        },
        reveal: {
          text: 'Every side gets its name from YOUR angle θ: the Wall straight across from you is Opposite, the Floor touching your feet is Adjacent, and the slanted Sightline is the Hypotenuse.',
          tex: '\\text{Wall} = \\text{Opposite},\\quad \\text{Floor} = \\text{Adjacent},\\quad \\text{Sightline} = \\text{Hypotenuse}',
        },
      },
      {
        id: 'tr-b2',
        title: 'Walk farther back — watch what refuses to change',
        say: 'Suppose your look-up angle stays frozen at 35°. If you walk twice as far back from the wall, the wall has to be twice as tall to stay on your sightline.',
        act: {
          instruction: 'Drag the Distance From Wall slider back and forth and watch the green ratio box stay completely frozen:',
          widgetId: 'angle-transversal',
          payload: { mode: 'trig', sceneMode: 'scale-ratio', angle: 35, distance: 25 },
        },
        reveal: {
          text: 'Even though both Wall and Floor grow when you walk back, their ratio (Wall ÷ Floor) NEVER changes as long as your angle stays 35°. That single insight is the entire reason trigonometry exists.',
          tex: '\\text{Same angle } \\theta \\implies \\frac{\\text{Wall}}{\\text{Floor}} = \\text{constant}',
        },
      },
      {
        id: 'tr-b3',
        title: 'Now earn the 3 names: sin, cos, and tan',
        say: 'With 3 sides, there are only 3 basic pairs you can divide. Mathematicians gave those 3 pairs short 3-letter names so we don’t have to say "Wall divided by Floor" every time.',
        act: {
          instruction: 'Tap all 3 ratio cards (sin θ, cos θ, tan θ) to see which two sides glow blue (top) and amber (bottom) on the wall picture:',
          widgetId: 'angle-transversal',
          payload: { mode: 'trig', sceneMode: 'ratio-highlight', angle: 40, distance: 40 },
        },
        reveal: {
          text: 'That’s ALL sin, cos, and tan are: nicknames for dividing two sides of the wall picture.',
          tex: '\\sin\\theta = \\frac{\\text{Wall (Opp)}}{\\text{Sightline (Hyp)}},\\quad \\cos\\theta = \\frac{\\text{Floor (Adj)}}{\\text{Sightline (Hyp)}},\\quad \\tan\\theta = \\frac{\\text{Wall (Opp)}}{\\text{Floor (Adj)}}',
        },
      },
      {
        id: 'tr-b4',
        title: 'The 45° Square Secret (no table needed)',
        say: 'Now look at the "40 m away looking up at 45°" problem. Why is the wall height instant?',
        act: {
          instruction: 'Slide the Look-Up Angle to 45° and watch the green dashed square snap into place:',
          widgetId: 'angle-transversal',
          payload: { mode: 'trig', sceneMode: 'wall-45', angle: 30, distance: 40, targetAngle: 45 },
        },
        reveal: {
          text: 'At 45°, the triangle is literally HALF A SQUARE — so the Wall MUST equal the Floor! Standing 40 m away at 45° means the wall is 40 m tall (tan 45° = 40 ÷ 40 = 1).',
          tex: '\\tan 45^\\circ = \\frac{\\text{Wall}}{\\text{Floor}} = 1 \\implies \\text{Wall} = \\text{Floor} = 40\\text{ m}',
        },
      },
      {
        id: 'tr-b5',
        title: 'Your turn on a 45° wall',
        say: 'You stand 35 m away from a tower and tilt your eyes up at 45° to see the roof.',
        predict: {
          question: 'How tall is the tower (m)?',
          answer: '35',
          placeholder: 'm',
          traps: [{ value: '70', message: 'At 45° the wall and floor form two equal sides of a square — they match 1-to-1!' }],
        },
        reveal: {
          text: 'Wall = Floor × tan 45° = 35 × 1 = 35 m. No calculator, no memorizing.',
          tex: 'h = 35 \\times \\tan 45^\\circ = 35\\text{ m}',
        },
      },
      {
        id: 'tr-b6',
        title: 'The 30° Ladder Secret (half an equilateral triangle)',
        say: 'Now lean a 20 m ladder against a wall at 30° to the ground. Which two sides are involved? The Ladder (Hypotenuse = 20 m) and the Wall (Opposite = ?).',
        act: {
          instruction: 'Tap sin θ on the ladder scene below — notice it glows the exact two sides (Wall ÷ Ladder) and reads 1/2!',
          widgetId: 'angle-transversal',
          payload: { mode: 'trig', sceneMode: 'ladder-30', angle: 30, ladderLen: 20 },
        },
        predict: {
          question: 'If a 20 m ladder leans at 30° and Wall ÷ Ladder = 1/2, how high up the wall (m) does it reach?',
          answer: '10',
          placeholder: 'm',
        },
        reveal: {
          text: 'A 30° right triangle is half of a 60°-60°-60° equilateral triangle, so the side opposite 30° is ALWAYS exactly half the hypotenuse: 20 × (1/2) = 10 m.',
          tex: '\\sin 30^\\circ = \\frac{1}{2} \\implies \\text{Wall} = 20 \\times \\frac{1}{2} = 10\\text{ m}',
        },
      },
      {
        id: 'tr-b7',
        title: 'Why sin²θ + cos²θ = 1 is just Pythagoras on the wall',
        say: 'On any right triangle, Wall² + Floor² = Sightline². Divide every term by Sightline²!',
        reveal: {
          text: '(Wall / Sightline)² + (Floor / Sightline)² = 1 — which is literally sin²θ + cos²θ = 1 for every angle θ.',
          tex: '\\left(\\frac{\\text{Wall}}{\\text{Sightline}}\\right)^2 + \\left(\\frac{\\text{Floor}}{\\text{Sightline}}\\right)^2 = 1 \\implies \\sin^2\\theta + \\cos^2\\theta = 1',
        },
        check: {
          question: 'You know your distance along the FLOOR (50 m) and the angle θ, and you want the WALL height. Which ratio connects Wall and Floor?',
          options: [
            { text: 'sin θ (Wall ÷ Sightline)', correct: false, feedback: 'You don’t know the slanted Sightline length yet!' },
            { text: 'cos θ (Floor ÷ Sightline)', correct: false, feedback: 'cos θ doesn’t include the Wall you are trying to find.' },
            { text: 'tan θ (Wall ÷ Floor)', correct: true, feedback: 'Exactly! tan θ connects the Floor you know directly to the Wall you want.' },
          ],
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Core Ratios', tex: '\\sin\\theta = \\frac{O}{H},\\; \\cos\\theta = \\frac{A}{H},\\; \\tan\\theta = \\frac{O}{A} = \\frac{\\sin\\theta}{\\cos\\theta}' },
        { label: 'Pythagorean Identities', tex: '\\sin^2\\theta + \\cos^2\\theta = 1,\\quad 1 + \\tan^2\\theta = \\sec^2\\theta' },
        { label: 'Special Angles', tex: '30^\\circ: (1, \\sqrt{3}, 2)\\;\\mid\\; 45^\\circ: (1, 1, \\sqrt{2})\\;\\mid\\; 60^\\circ: (\\sqrt{3}, 1, 2)' },
        { label: 'Complementary Pair', tex: '\\sin(90^\\circ - \\theta) = \\cos\\theta' },
      ],
      goDeeper: [
        {
          title: 'You only need TWO triangles to remember the entire 0°–90° trig table',
          body: 'Cut a 1×1 square along its diagonal for 45° (legs 1, 1, hyp √2). Cut an equilateral triangle of side 2 in half for 30°/60° (sides 1, √3, 2). Every single exam trig value reads straight off those two shapes.',
        },
      ],
      relatedNodeIds: ['triangles-similarity', 'visual-geometry', 'lines-angles'],
    },
    tryFirstPuzzle: {
      prompt: 'A 20 m ladder leans against a wall at 30° to the ground. How high up the wall (m) does it reach?',
      expressionTex: '20 \\sin 30^\\circ',
      placeholder: 'Height',
      expectedAnswer: '10',
      correctInsight: 'sin 30° = 1/2 → 20 × (1/2) = 10 m.',
      commonTrapValue: '17.3',
      commonTrapNote: '17.3 is the horizontal base (20 cos 30°); vertical height uses sin 30° = 1/2.',
      widgetPayload: { mode: 'trig', angle: 30 },
    },
    derivationPayload: { mode: 'trig', angle: 30 },
    derivationSteps: [
      { id: 't1', title: 'Similar right triangles', body: 'Same angle θ locks all ratios.', tex: 'O/H = \\sin\\theta', progress: 0.33 },
      { id: 't2', title: 'Pythagoras identity', body: 'Unit ladder proves sin² + cos² = 1.', tex: '\\sin^2\\theta + \\cos^2\\theta = 1', progress: 0.66 },
      { id: 't3', title: 'Elevation = tan θ', body: 'Height = distance × tan θ.', tex: 'h = d\\tan\\theta', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'tr-trap-1',
        title: 'Thinking sin(30° + 30°) = sin 30° + sin 30°',
        wrongExampleTex: '\\sin 60^\\circ \\stackrel{?}{=} \\sin 30^\\circ + \\sin 30^\\circ = 1',
        whyItBreaks: 'sin 60° = √3/2 ≈ 0.866, NOT 1 (sin 90° = 1). Trig functions are curved, never linear!',
        fixCue: 'Never distribute sin/cos/tan over addition.',
        proofWidgetId: 'angle-transversal',
        proofPayload: { mode: 'trig', angle: 60 },
        proofCaption: 'At 60°, sin θ reads 0.87 (√3/2), not 1.00.',
      },
    ],
    shortcuts: [
      { id: 'tr-sc-1', title: '30°–60°–90° Ratio Lock', ruleTex: '1 : \\sqrt{3} : 2', whenToUse: 'Instant heights & distances without writing equations.', exampleTex: '\\text{Hyp } = 16 \\implies \\text{opp } 30^\\circ = 8,\\; \\text{opp } 60^\\circ = 8\\sqrt{3}' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Trig-Bot',
        problemTex: '\\sin\\theta = \\frac{3}{5}.\\text{ Find } \\tan\\theta.',
        lines: [
          { id: 'l1', tex: '\\text{Opp} = 3,\\; \\text{Hyp} = 5 \\implies \\text{Adj} = 4', explanation: 'Uses 3-4-5 triple.' },
          { id: 'l2', tex: '\\tan\\theta = \\frac{4}{3}', explanation: 'Flipped Adj/Opp instead of Opp/Adj!' },
        ],
        brokenLineIndex: 1,
        brokenReason: 'tan θ = Opposite / Adjacent = 3/4 (4/3 is cot θ).',
        counterexamplePrompt: 'Which ratio defines tan θ?',
        counterexampleOptions: [
          { id: 'c1', label: 'Opp / Adj = 3/4', valueTex: '\\tan\\theta = \\frac{3}{4}', isCorrect: true, note: 'SOH-CAH-TOA: Tan = Opposite over Adjacent.' },
          { id: 'c2', label: 'Hyp / Opp = 5/3', valueTex: '5/3', isCorrect: false, note: 'That’s cosec θ.' },
        ],
      },
      parsons: {
        prompt: 'Order finding cos θ given sin θ = 5/13 (acute θ):',
        cards: [
          { id: 'p1', tex: '\\cos^2\\theta = 1 - \\sin^2\\theta = 1 - \\frac{25}{169}', label: 'Pythagorean identity' },
          { id: 'p2', tex: '= \\frac{144}{169}', label: 'Subtract fractions' },
          { id: 'p3', tex: '\\cos\\theta = \\frac{12}{13}', label: 'Take positive root' },
          { id: 'p4', tex: '\\cos\\theta = 1 - \\frac{5}{13} = \\frac{8}{13}', label: 'Forgot to square before subtracting', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: 'It is sin² + cos² = 1, never sin + cos = 1.',
      },
      reverseSandbox: {
        prompt: 'Tilt the triangle until tan θ = 1 (exact 45° isosceles right triangle).',
        targetLabel: 'Set θ = 45°',
        hint: 'Slide θ to 45°.',
        widgetPayload: { mode: 'trig', angle: 25, targetAngle: 45 },
      },
    },
  },

  probability: {
    nodeId: 'probability',
    zeroWarmupNote: 'Think of two dice as a 6 × 6 grid of 36 equally likely cells — probability simply counts favorable cells ÷ total cells.',
    fastTrackSummary: 'Gate cleared. Use the complement trick P(at least one) = 1 − P(none) on multi-step problems.',
    beats: [
      {
        id: 'pb-b1',
        title: 'Why rolling a sum of 7 is 6× likelier than rolling 2',
        say: 'Two fair dice have 6 × 6 = 36 equally likely ordered pairs. Only (1,1) sums to 2, while (1,6),(2,5),(3,4),(4,3),(5,2),(6,1) sum to 7!',
        predict: {
          question: 'Out of 36 outcomes, how many sum to 7?',
          answer: '6',
        },
        reveal: {
          text: 'P(sum = 7) = 6/36 = 1/6. Always count ordered equally-likely cells, never just distinct sums!',
          tex: 'P(\\text{sum} = 7) = \\frac{6}{36} = \\frac{1}{6}',
        },
      },
      {
        id: 'pb-b2',
        title: 'The "At Least One" complement superpower',
        say: 'You toss a fair coin 3 times. What is P(at least one Head)?',
        predict: {
          question: 'Enter exact fraction (e.g. 7/8):',
          answer: '7/8',
          traps: [{ value: '3/8', message: '3/8 is P(EXACTLY one Head). Only TTT fails "at least one"!' }],
        },
        reveal: {
          text: 'Instead of counting 1, 2, or 3 Heads, flip it: P(no Heads) = (1/2)³ = 1/8 → P(at least one) = 1 − 1/8 = 7/8.',
          tex: 'P(\\ge 1) = 1 - P(\\text{none}) = 1 - \\frac{1}{8} = \\frac{7}{8}',
        },
      },
    ],
    formulaSheet: {
      formulas: [
        { label: 'Classical Probability', tex: 'P(E) = \\frac{\\text{Favorable equally likely outcomes}}{\\text{Total outcomes}}' },
        { label: 'Complement Rule', tex: 'P(\\bar{E}) = 1 - P(E),\\quad P(\\ge 1) = 1 - P(0)' },
        { label: 'Independent Events (AND)', tex: 'P(A \\cap B) = P(A) \\times P(B)' },
        { label: 'Addition Rule (OR)', tex: 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B)' },
      ],
      goDeeper: [
        {
          title: 'The Gambler’s Fallacy',
          body: 'After 5 Heads in a row on a fair coin, the probability of Heads on toss 6 is STILL 1/2 — coins have no memory. What was unlikely (1/64) was predicting 6 Heads BEFORE starting.',
        },
      ],
      relatedNodeIds: ['fractions-bar', 'ratios-percentages', 'median-mode'],
    },
    tryFirstPuzzle: {
      prompt: 'A bag holds 4 red and 6 blue balls. One ball is drawn. P(red) as a decimal or fraction:',
      expressionTex: '\\frac{4}{4 + 6}',
      placeholder: 'P(red)',
      expectedAnswer: '0.4',
      correctInsight: '4 / 10 = 2/5 = 0.4.',
      commonTrapValue: '4/6',
      commonTrapNote: '4/6 is odds (red : blue), not probability (red / TOTAL = 4/10)!',
      widgetPayload: { rows: 6, cols: 6, splitCol: 0 },
    },
    derivationPayload: { rows: 6, cols: 6, splitCol: 0 },
    derivationSteps: [
      { id: 'pb1', title: 'List equal outcomes', body: '6 × 6 grid gives 36 pairs.', tex: 'N = 36', progress: 0.33 },
      { id: 'pb2', title: 'Divide favorable by total', body: '0 ≤ P(E) ≤ 1 always.', tex: 'P(E) = n(E)/n(S)', progress: 0.66 },
      { id: 'pb3', title: 'Use 1 − P(none)', body: 'Invert "at least one" questions.', tex: '1 - P(\\bar{E})', progress: 1 },
    ],
    misconceptions: [
      {
        id: 'pb-trap-1',
        title: 'Adding probabilities of independent events instead of multiplying',
        wrongExampleTex: 'P(\\text{two Heads}) \\stackrel{?}{=} \\frac{1}{2} + \\frac{1}{2} = 1',
        whyItBreaks: 'Getting two Heads in a row is NOT guaranteed (probability 1)! Multiply: (1/2)(1/2) = 1/4.',
        fixCue: 'AND (both happen) multiplies; mutually exclusive OR adds.',
        proofWidgetId: 'multiplication-area-grid',
        proofPayload: { rows: 2, cols: 2, splitCol: 0 },
        proofCaption: 'Only 1 cell out of the 2 × 2 = 4 outcome grid is (H, H).',
      },
    ],
    shortcuts: [
      { id: 'pb-sc-1', title: 'At-Least-One Flip', ruleTex: 'P(\\text{at least one}) = 1 - P(\\text{none})', whenToUse: 'Saves 80% of casework on dice, coins, and defect problems.', exampleTex: '2\\text{ dice, at least one } 6: 1 - (5/6)^2 = 11/36' },
    ],
    bossChallenges: {
      debugBot: {
        botName: 'Dice-Bot',
        problemTex: '\\text{Roll two dice. } P(\\text{sum } = 2)?',
        lines: [
          { id: 'l1', tex: '\\text{Possible sums are 2 through 12 (11 sums)}', explanation: 'Treats all 11 sums as equally likely!' },
          { id: 'l2', tex: 'P(\\text{sum}=2) = 1/11', explanation: 'True probability is 1/36.' },
        ],
        brokenLineIndex: 0,
        brokenReason: 'The 11 sums are NOT equally likely — (1,1) happens 1 way out of 36 ordered pairs, so P = 1/36.',
        counterexamplePrompt: 'How many ordered pairs exist on two 6-sided dice?',
        counterexampleOptions: [
          { id: 'c1', label: '6 × 6 = 36 equally likely pairs → P = 1/36', valueTex: '1/36', isCorrect: true, note: 'Always count equally likely atomic outcomes.' },
          { id: 'c2', label: '11 pairs', valueTex: '1/11', isCorrect: false, note: '11 is the count of distinct sums, not equally likely pairs.' },
        ],
      },
      parsons: {
        prompt: 'Order finding P(at least one 6) when rolling two fair dice:',
        cards: [
          { id: 'p1', tex: 'P(\\text{no 6 on one die}) = \\frac{5}{6}', label: 'Single miss' },
          { id: 'p2', tex: 'P(\\text{no 6 on both}) = \\frac{5}{6} \\times \\frac{5}{6} = \\frac{25}{36}', label: 'Independent AND' },
          { id: 'p3', tex: 'P(\\ge 1\\text{ six}) = 1 - \\frac{25}{36} = \\frac{11}{36}', label: 'Complement' },
          { id: 'p4', tex: 'P = \\frac{1}{6} + \\frac{1}{6} = \\frac{12}{36}', label: 'Double-counted (6,6)', isDistractor: true },
        ],
        correctOrderIds: ['p1', 'p2', 'p3'],
        distractorId: 'p4',
        distractorReason: '1/6 + 1/6 counts the outcome (6, 6) twice — subtracting 1/36 gives 11/36.',
      },
      reverseSandbox: {
        prompt: 'Build the 6 × 6 two-dice sample space grid (36 cells).',
        targetLabel: 'Build 6 × 6',
        hint: 'Set 6 rows and 6 columns.',
        widgetPayload: { rows: 4, cols: 5, splitCol: 0, targetArea: 36, requireSplit: false },
      },
    },
  },
};
