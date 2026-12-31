import type { NodeId, NodeProgress, PlayableNodeId, SkillNode } from '../types/curriculum';

export const SKILL_NODES: SkillNode[] = [
  // NUMBERS & ARITHMETIC
  {
    id: 'unit-floor',
    title: 'Mental Anchors & 1 + 1',
    shortTitle: '1 + 1 & Complements',
    domain: 'numbers',
    previewTex: '198 + 47 = 245',
    tagline: 'Unit jumps, base-100 complements & compensation',
    widgetId: 'number-line-hopper',
    prerequisites: [],
    summary: 'Physical unit steps scaling into rapid base-100 complements and mental compensation.',
    oneLinerRule: 'Count spaces jumped—and shift both numbers to the nearest friendly ten or hundred.',
    sandboxPresets: [
      { label: '1 + 1', payload: { start: 1, hops: [1], target: 2, min: 0, max: 6, unitFloor: true, expr: '1 + 1' } },
      { label: '3 + 4', payload: { start: 3, hops: [4], target: 7, min: 0, max: 9, unitFloor: true, expr: '3 + 4' } },
      { label: '7 − 3', payload: { start: 7, hops: [-3], target: 4, min: 0, max: 9, unitFloor: true, expr: '7 - 3' } },
    ],
  },
  {
    id: 'number-line',
    title: 'Signed Numbers',
    shortTitle: 'Signed Numbers',
    domain: 'numbers',
    previewTex: '-8 - (-13) = 5',
    tagline: 'Crossing zero, chained signs & double negatives',
    widgetId: 'number-line-hopper',
    prerequisites: ['unit-floor'],
    summary: 'Directed jumps across zero so negative results, chained signs, and subtracting negatives become spatial.',
    oneLinerRule: 'Keep every sign glued to the number on its right; subtracting a negative reverses direction right.',
    sandboxPresets: [
      { label: '10 − 3 + 2', payload: { start: 10, hops: [-3, 2], target: 9, min: -2, max: 12, unitFloor: false, expr: '10 - 3 + 2' } },
      { label: '3 − 7', payload: { start: 3, hops: [-7], target: -4, min: -6, max: 6, unitFloor: false, expr: '3 - 7' } },
      { label: '−4 + 7', payload: { start: -4, hops: [7], target: 3, min: -6, max: 6, unitFloor: false, expr: '-4 + 7' } },
    ],
  },
  {
    id: 'multiplication',
    title: 'Multiplication & Factoring',
    shortTitle: 'Multiplication',
    domain: 'numbers',
    previewTex: '19 \\times 14 = 266',
    tagline: 'Area splitting, mental factoring & fast products',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['number-line'],
    summary: 'Partition and rearrange rectangles to turn awkward 2-digit products into effortless mental chunks.',
    oneLinerRule: 'Any product splits across addition or regroups factors without changing total area.',
    sandboxPresets: [
      { label: '6 × 14 split', payload: { rows: 6, cols: 14, splitCol: 10, targetRows: 6, targetCols: 14 } },
      { label: '7 × 13 split', payload: { rows: 7, cols: 13, splitCol: 10, targetRows: 7, targetCols: 13 } },
      { label: '4 × 8', payload: { rows: 4, cols: 8, splitCol: 4, targetRows: 4, targetCols: 8 } },
    ],
  },
  {
    id: 'bodmas',
    title: 'Order of Operations',
    shortTitle: 'BODMAS',
    domain: 'numbers',
    previewTex: '42 - 3(9 - 5)^2',
    tagline: 'Operator precedence, ties & nested brackets',
    widgetId: 'bodmas-bracket-builder',
    prerequisites: ['multiplication', 'number-line'],
    summary: 'Snap priority frames onto tightly bound terms before combining top-level shifts.',
    oneLinerRule: 'Brackets and powers first, then ×/÷ left-to-right, then +/− left-to-right.',
    sandboxPresets: [
      { label: '10 − 2 × 3', payload: { expression: '10 - 2 * 3' } },
      { label: '24 ÷ 6 × 2', payload: { expression: '24 / 6 * 2' } },
      { label: '24 − 3 × (6 − 2)', payload: { expression: '24 - 3 * (6 - 2)' } },
    ],
  },
  {
    id: 'factors-hcf-lcm',
    title: 'Factors, Primes, HCF & LCM',
    shortTitle: 'HCF & LCM',
    domain: 'numbers',
    previewTex: '\\text{HCF} \\times \\text{LCM} = a \\times b',
    tagline: 'Prime building blocks, divisibility & rhythm meets',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['multiplication'],
    summary: 'Tile rectangles with largest squares for HCF and align repeating step cycles for LCM.',
    oneLinerRule: 'HCF keeps the shared prime powers; LCM keeps the highest prime powers.',
    sandboxPresets: [
      { label: '6 × 8 (HCF 2)', payload: { rows: 6, cols: 8, splitCol: 2 } },
      { label: '4 × 6 (HCF 2)', payload: { rows: 4, cols: 6, splitCol: 2 } },
      { label: '6 × 12 (HCF 6)', payload: { rows: 6, cols: 12, splitCol: 6 } },
    ],
  },
  {
    id: 'fractions-bar',
    title: 'Fractions',
    shortTitle: 'Fractions',
    domain: 'numbers',
    previewTex: '\\frac{3}{4} + \\frac{5}{6} = \\frac{19}{12}',
    tagline: 'Common slices, cross-cancellation & division',
    widgetId: 'fraction-bar-slicer',
    prerequisites: ['factors-hcf-lcm', 'multiplication'],
    summary: 'Slice bars onto a shared grid so adding, cross-canceling, and dividing by a fraction click visually.',
    oneLinerRule: 'Match slice sizes to add or subtract; multiply by the reciprocal to count how many slices fit.',
    sandboxPresets: [
      { label: '1/2 + 1/3', payload: { mode: 'fractions', numA: 1, denA: 2, numB: 1, denB: 3 } },
      { label: '3/4 + 1/6', payload: { mode: 'fractions', numA: 3, denA: 4, numB: 1, denB: 6 } },
      { label: '2/3 + 3/4', payload: { mode: 'fractions', numA: 2, denA: 3, numB: 3, denB: 4 } },
    ],
  },
  {
    id: 'decimals',
    title: 'Decimals & Place Value',
    shortTitle: 'Decimals',
    domain: 'numbers',
    previewTex: '0.25 \\times 0.4 = 0.1',
    tagline: 'Base-10 zooming, decimal shifts & fraction bridges',
    widgetId: 'number-line-hopper',
    prerequisites: ['fractions-bar'],
    summary: 'Zoom base-10 intervals into tenths and hundredths so decimal multiplication and division never slip a place.',
    oneLinerRule: 'Every decimal shift is a clean power of 10—convert to fractions or count total decimal places.',
    sandboxPresets: [
      { label: '0 to 10 tenths', payload: { start: 2, hops: [5], target: 7, min: 0, max: 10, unitFloor: true, expr: '0.2 + 0.5' } },
      { label: '10 − 3 tenths', payload: { start: 10, hops: [-3], target: 7, min: 0, max: 10, unitFloor: true, expr: '1.0 - 0.3' } },
    ],
  },
  {
    id: 'ratios-percentages',
    title: 'Percentages & Ratios',
    shortTitle: 'Percentages',
    domain: 'numbers',
    previewTex: '+20\\% \\to -20\\% = -4\\%',
    tagline: 'Successive changes, base reversals & ratio splits',
    widgetId: 'ratio-percent-bar',
    prerequisites: ['fractions-bar', 'decimals'],
    summary: 'Scale linked bars to see why +20% then −20% loses 4%, and reverse discounts without algebra.',
    oneLinerRule: 'Every percentage scales its current base—never add successive percentages on different bases.',
    sandboxPresets: [
      { label: '+20% then −20%', payload: { mode: 'percent', base: 100, pct1: 20, pct2: -20 } },
      { label: '+25% then −20%', payload: { mode: 'percent', base: 200, pct1: 25, pct2: -20 } },
      { label: '15% of 240', payload: { mode: 'percent', base: 240, pct1: -85, pct2: 0 } },
    ],
  },
  {
    id: 'direct-inverse-proportion',
    title: 'Direct & Inverse Proportion',
    shortTitle: 'Proportion',
    domain: 'numbers',
    previewTex: 'x_1 y_1 = x_2 y_2',
    tagline: 'Time-work scaling, speed-time & unitary rates',
    widgetId: 'ratio-percent-bar',
    prerequisites: ['ratios-percentages'],
    summary: 'See when two quantities scale together (constant ratio) versus trade off (constant product).',
    oneLinerRule: 'Direct keeps y/x constant; inverse keeps x × y constant.',
    sandboxPresets: [
      { label: 'Double Workers', payload: { mode: 'percent', base: 100, pct1: 100, pct2: -50 } },
      { label: 'Speed +25%', payload: { mode: 'percent', base: 100, pct1: 25, pct2: -20 } },
    ],
  },
  {
    id: 'squares-cubes-roots',
    title: 'Squares, Cubes & Roots',
    shortTitle: 'Squares & Roots',
    domain: 'numbers',
    previewTex: '\\sqrt{576} = 24,\\; \\sqrt[3]{343} = 7',
    tagline: 'Perfect squares, last-digit checks & root bounds',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['multiplication', 'factors-hcf-lcm'],
    summary: 'Grow square tiles to pair prime factors and bracket any square or cube root in seconds.',
    oneLinerRule: 'A perfect square pairs every prime factor; a perfect cube triples every prime factor.',
    sandboxPresets: [
      { label: '6 × 6 = 36', payload: { rows: 6, cols: 6, splitCol: 0 } },
      { label: '8 × 8 = 64', payload: { rows: 8, cols: 8, splitCol: 0 } },
      { label: '5 × 5 = 25', payload: { rows: 5, cols: 5, splitCol: 0 } },
    ],
  },
  {
    id: 'number-systems',
    title: 'Rational & Irrational Numbers',
    shortTitle: 'Number Systems',
    domain: 'numbers',
    previewTex: '\\frac{1}{\\sqrt{5}-2} = \\sqrt{5}+2',
    tagline: 'Repeating decimals, surds & rationalising denominators',
    widgetId: 'number-line-hopper',
    prerequisites: ['decimals', 'squares-cubes-roots'],
    summary: 'Separate terminating/repeating rationals from endless non-repeating irrationals and simplify surds cleanly.',
    oneLinerRule: 'Rational numbers write as p/q; multiply surd denominators by their conjugate to clear roots.',
    sandboxPresets: [
      { label: 'Locate √2 ≈ 1.4', payload: { start: 0, hops: [1, 1], target: 2, min: -2, max: 4, unitFloor: false, expr: '1 < √2 < 2' } },
      { label: 'Locate √5 ≈ 2.2', payload: { start: 0, hops: [2], target: 2, min: -1, max: 5, unitFloor: false, expr: '2 < √5 < 3' } },
    ],
  },

  // ALGEBRA & PATTERNS
  {
    id: 'balance-algebra',
    title: 'Linear Equations',
    shortTitle: 'Linear Equations',
    domain: 'algebra',
    previewTex: '4(2x - 3) = 3x + 13',
    tagline: 'Symmetric balance, isolating x & structure',
    widgetId: 'balance-scale-algebra',
    prerequisites: ['bodmas', 'number-line'],
    summary: 'Strip mystery boxes and weights equally from both pans so equations stay level all the way to x.',
    oneLinerRule: 'Any operation applied identically to both sides preserves equality.',
    sandboxPresets: [
      { label: '3x + 2 = x + 10', payload: { mode: 'algebra', leftX: 3, leftC: 2, rightX: 1, rightC: 10, xVal: 4 } },
      { label: '4x + 1 = 2x + 11', payload: { mode: 'algebra', leftX: 4, leftC: 1, rightX: 2, rightC: 11, xVal: 5 } },
      { label: '2x + 5 = 17', payload: { mode: 'algebra', leftX: 2, leftC: 5, rightX: 0, rightC: 17, xVal: 6 } },
    ],
  },
  {
    id: 'algebraic-identities',
    title: 'Algebraic Identities',
    shortTitle: 'Identities',
    domain: 'algebra',
    previewTex: '(a + b)^2 = a^2 + 2ab + b^2',
    tagline: 'Area proofs for squares, cubes & fast factorisation',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['multiplication', 'balance-algebra'],
    summary: 'Split a square into four regions so the middle 2ab term is impossible to forget.',
    oneLinerRule: '(a + b)² adds two ab rectangles around a² and b²; a² − b² factors into (a − b)(a + b).',
    sandboxPresets: [
      { label: '(5 + 3)² split', payload: { rows: 8, cols: 8, splitCol: 5 } },
      { label: '(4 + 2)² split', payload: { rows: 6, cols: 6, splitCol: 4 } },
    ],
  },
  {
    id: 'linear-systems',
    title: 'Pair of Linear Equations',
    shortTitle: 'Linear Systems',
    domain: 'algebra',
    previewTex: 'x + y = 10,\\; 2x - y = 5',
    tagline: 'Intersecting lines, elimination & consistency',
    widgetId: 'coordinate-grid',
    prerequisites: ['balance-algebra', 'coordinate-geometry'],
    summary: 'Two linear equations are two straight lines—solving them finds the exact point where both lines cross.',
    oneLinerRule: 'Scale and add/subtract equations to cancel one variable, or read the intersection on the grid.',
    sandboxPresets: [
      { label: 'y=x+1 & y=−x+5', payload: { mode: 'lines', m1: 1, b1: 1, m2: -1, b2: 5 } },
      { label: 'y=2x−1 & y=x+2', payload: { mode: 'lines', m1: 2, b1: -1, m2: 1, b2: 2 } },
    ],
  },
  {
    id: 'quadratic-equations',
    title: 'Quadratic Equations',
    shortTitle: 'Quadratics',
    domain: 'algebra',
    previewTex: 'x^2 - 7x + 12 = 0',
    tagline: 'Factor pairs, completing the square & discriminant',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['algebraic-identities', 'balance-algebra'],
    summary: 'Match sum and product of roots, complete the geometric square, and read root counts from b² − 4ac.',
    oneLinerRule: 'If a product equals zero, at least one factor is zero; sum of roots = −b/a, product = c/a.',
    sandboxPresets: [
      { label: 'Split 12 = 3 × 4', payload: { rows: 3, cols: 4, splitCol: 0 } },
      { label: 'Split 18 = 3 × 6', payload: { rows: 3, cols: 6, splitCol: 0 } },
    ],
  },
  {
    id: 'arithmetic-progressions',
    title: 'Arithmetic Progressions',
    shortTitle: 'AP Sequences',
    domain: 'algebra',
    previewTex: 'S_n = \\frac{n}{2}(a + l)',
    tagline: 'Constant-step jumps, nth term & Gauss pairing',
    widgetId: 'number-line-hopper',
    prerequisites: ['number-line', 'balance-algebra'],
    summary: 'Track equal hops along a number line and pair first-plus-last terms to sum any AP instantly.',
    oneLinerRule: 'Each step adds constant d: aₙ = a + (n − 1)d, and sum = count × average of first and last.',
    sandboxPresets: [
      { label: '2, 5, 8, 11 (+3)', payload: { start: 2, hops: [3, 3, 3], target: 11, min: 0, max: 14, unitFloor: false, expr: '2 + 3 + 3 + 3' } },
      { label: '10, 7, 4, 1 (−3)', payload: { start: 10, hops: [-3, -3, -3], target: 1, min: -2, max: 12, unitFloor: false, expr: '10 - 3 - 3 - 3' } },
    ],
  },
  {
    id: 'exponents-logs',
    title: 'Exponents & Logarithms',
    shortTitle: 'Exponents & Logs',
    domain: 'algebra',
    previewTex: '27^{2/3} = 9 \\iff \\log_3(9) = 2',
    tagline: 'Growth curves, fractional powers & log laws',
    widgetId: 'exp-log-doubling-slider',
    prerequisites: ['multiplication', 'squares-cubes-roots'],
    summary: 'Scrub along the exponential curve forward to compound powers and backward to read logarithms.',
    oneLinerRule: 'Adding steps in the exponent multiplies the output; logarithms simply count the steps.',
    sandboxPresets: [
      { label: 'Base 2 (2^x)', payload: { mode: 'explog', base: 2, exp: 4 } },
      { label: 'Base 3 (3^x)', payload: { mode: 'explog', base: 3, exp: 3 } },
      { label: 'Fractional 2^2.5', payload: { mode: 'explog', base: 2, exp: 2.5 } },
    ],
  },

  // GEOMETRY & TRIGONOMETRY
  {
    id: 'lines-angles',
    title: 'Lines, Angles & Parallels',
    shortTitle: 'Lines & Angles',
    domain: 'geometry',
    previewTex: '\\alpha + \\beta = 180^\\circ',
    tagline: 'Transversals, alternate angles & linear pairs',
    widgetId: 'angle-transversal',
    prerequisites: ['balance-algebra'],
    summary: 'Rotate a transversal across parallel rails and watch all 8 angles lock into just two supplementary values.',
    oneLinerRule: 'A line crossing two parallels creates only two angle sizes—equal pairs and 180° supplementary pairs.',
    sandboxPresets: [
      { label: '60° / 120°', payload: { mode: 'transversal', angle: 60 } },
      { label: '45° / 135°', payload: { mode: 'transversal', angle: 45 } },
      { label: '75° / 105°', payload: { mode: 'transversal', angle: 75 } },
    ],
  },
  {
    id: 'visual-geometry',
    title: 'Visual Geometry & Pythagoras',
    shortTitle: 'Area & Pythagoras',
    domain: 'geometry',
    previewTex: 'A = \\tfrac{1}{2}bh,\\; a^2 + b^2 = c^2',
    tagline: 'Shear invariance, angle sums & Pythagoras',
    widgetId: 'draggable-visual-geometry',
    prerequisites: ['lines-angles', 'squares-cubes-roots'],
    summary: 'Shear triangles parallel to their base and inspect right-triangle squares to see why geometric areas stay invariant.',
    oneLinerRule: 'Sliding a vertex parallel to its base changes slant lengths without ever changing area.',
    sandboxPresets: [
      { label: 'Triangle Shear', payload: { mode: 'geometry', base: 10, height: 5, apexX: 5 } },
      { label: 'Obtuse Shear', payload: { mode: 'geometry', base: 8, height: 5, apexX: 11 } },
      { label: 'Right 6-8-10', payload: { mode: 'geometry', base: 8, height: 4, apexX: 0 } },
    ],
  },
  {
    id: 'triangles-similarity',
    title: 'Triangles: Congruence & Similarity',
    shortTitle: 'Similarity',
    domain: 'geometry',
    previewTex: '\\frac{A_1}{A_2} = \\left(\\frac{s_1}{s_2}\\right)^2',
    tagline: 'AA scaling, BPT ratios & shadow heights',
    widgetId: 'draggable-visual-geometry',
    prerequisites: ['visual-geometry', 'ratios-percentages'],
    summary: 'Scale triangles proportionally so matching angles lock side ratios and area scales as k².',
    oneLinerRule: 'Matching two angles guarantees identical shape: sides scale by k, areas scale by k².',
    sandboxPresets: [
      { label: 'Base 6, Height 3', payload: { mode: 'geometry', base: 6, height: 3, apexX: 3 } },
      { label: 'Scaled ×2 (12, 6)', payload: { mode: 'geometry', base: 12, height: 5, apexX: 6 } },
    ],
  },
  {
    id: 'coordinate-geometry',
    title: 'Coordinate Geometry',
    shortTitle: 'Coordinates',
    domain: 'geometry',
    previewTex: 'd = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2}',
    tagline: 'Grid distance, midpoints & section ratios',
    widgetId: 'coordinate-grid',
    prerequisites: ['number-line', 'visual-geometry'],
    summary: 'Drag points on the Cartesian plane to see the distance formula as a right triangle in disguise.',
    oneLinerRule: 'Distance is Pythagoras on Δx and Δy; midpoint is simply the average of x and y.',
    sandboxPresets: [
      { label: '3-4-5 Diagonal', payload: { mode: 'points', x1: -2, y1: -1, x2: 2, y2: 2 } },
      { label: 'Midpoint Check', payload: { mode: 'points', x1: -4, y1: 3, x2: 4, y2: -1 } },
    ],
  },
  {
    id: 'circles-sectors',
    title: 'Circles & Sectors',
    shortTitle: 'Circles',
    domain: 'geometry',
    previewTex: 'A_{\\text{sector}} = \\frac{\\theta}{360^\\circ}\\pi r^2',
    tagline: 'Circumference unroll, sector slices & tangent 90°',
    widgetId: 'circle-sector-slicer',
    prerequisites: ['visual-geometry', 'fractions-bar'],
    summary: 'Slice a circle into wedges and interleave them into a rectangle of πr × r, then scale any angle θ/360°.',
    oneLinerRule: 'A sector is just the fraction θ/360° of the whole circle’s circumference and area.',
    sandboxPresets: [
      { label: '90° Quarter', payload: { radius: 7, angle: 90, slices: 8 } },
      { label: '60° Sixth', payload: { radius: 6, angle: 60, slices: 12 } },
      { label: 'Full Circle', payload: { radius: 7, angle: 360, slices: 16 } },
    ],
  },
  {
    id: 'surface-area-volume',
    title: 'Surface Area & Volume',
    shortTitle: '3D Solids',
    domain: 'geometry',
    previewTex: 'V_{\\text{cone}} = \\tfrac{1}{3}\\pi r^2 h',
    tagline: 'Unfolding nets, layer stacking & k³ scaling',
    widgetId: 'solid-net-builder',
    prerequisites: ['visual-geometry', 'circles-sectors'],
    summary: 'Unfold 3D boxes into flat nets for surface area, and stack identical cross-section layers for volume.',
    oneLinerRule: 'Surface area wraps the 2D skin (scales as k²); volume fills the 3D interior (scales as k³).',
    sandboxPresets: [
      { label: 'Box 6×4×3', payload: { l: 6, w: 4, h: 3, unfold: 0 } },
      { label: 'Unfolded Net', payload: { l: 5, w: 4, h: 3, unfold: 1 } },
    ],
  },
  {
    id: 'trigonometry',
    title: 'Trigonometry & Heights',
    shortTitle: 'Trigonometry',
    domain: 'geometry',
    previewTex: '\\sin^2\\theta + \\cos^2\\theta = 1',
    tagline: 'Right-triangle ratios, 30°/45°/60° & elevation',
    widgetId: 'angle-transversal',
    prerequisites: ['triangles-similarity', 'visual-geometry'],
    summary: 'Tilt a fixed ladder to watch opposite/hypotenuse (sin) and adjacent/hypotenuse (cos) trade off smoothly.',
    oneLinerRule: 'Trig ratios depend ONLY on the angle θ—every right triangle with angle θ is similar.',
    sandboxPresets: [
      { label: '45° Wall (40 m)', payload: { mode: 'trig', sceneMode: 'full', angle: 45, distance: 40 } },
      { label: '30° Ladder (20 m)', payload: { mode: 'trig', sceneMode: 'ladder-30', angle: 30, ladderLen: 20 } },
      { label: '60° Tower (30 m)', payload: { mode: 'trig', sceneMode: 'full', angle: 60, distance: 30 } },
    ],
  },

  // DATA & PROBABILITY
  {
    id: 'averages-seesaw',
    title: 'Averages & Weighted Means',
    shortTitle: 'Averages',
    domain: 'data',
    previewTex: '\\bar{x} = x_0 + \\frac{\\sum d_i}{n}',
    tagline: 'Fulcrum balance, deviations & group shifts',
    widgetId: 'averages-seesaw',
    prerequisites: ['bodmas', 'multiplication'],
    summary: 'Slide the fulcrum under weighted values to compute averages by zeroing out signed deviations.',
    oneLinerRule: 'The mean is the exact fulcrum where left and right signed distances cancel to zero.',
    sandboxPresets: [
      { label: '46, 50, 58, 62', payload: { mode: 'average', weights: [46, 50, 58, 62], fulcrum: 52 } },
      { label: '72, 75, 81, 92', payload: { mode: 'average', weights: [72, 75, 81, 92], fulcrum: 78 } },
      { label: '10, 20, 90', payload: { mode: 'average', weights: [10, 20, 90], fulcrum: 35 } },
    ],
  },
  {
    id: 'median-mode',
    title: 'Median & Mode',
    shortTitle: 'Median & Mode',
    domain: 'data',
    previewTex: '\\text{Outlier } \\not\\to \\text{Median}',
    tagline: 'Middle rank, outlier immunity & modal peak',
    widgetId: 'averages-seesaw',
    prerequisites: ['averages-seesaw'],
    summary: 'Contrast the mean fulcrum with the middle-ranked median to see why one extreme outlier skews mean but leaves median untouched.',
    oneLinerRule: 'Sort first: median is the middle rank; mode is the most frequent value.',
    sandboxPresets: [
      { label: 'Outlier 10,12,14,16,98', payload: { mode: 'average', weights: [10, 12, 14, 16, 98], fulcrum: 14 } },
      { label: 'Balanced 20,24,28,32', payload: { mode: 'average', weights: [20, 24, 28, 32], fulcrum: 26 } },
    ],
  },
  {
    id: 'probability',
    title: 'Probability',
    shortTitle: 'Probability',
    domain: 'data',
    previewTex: 'P(E) + P(\\bar{E}) = 1',
    tagline: 'Sample-space grids, complements & independent events',
    widgetId: 'multiplication-area-grid',
    prerequisites: ['fractions-bar', 'ratios-percentages'],
    summary: 'Map every equally likely outcome onto a 2D grid so counting favorable cells and complements is visual.',
    oneLinerRule: 'Probability = favorable / total equally likely outcomes; P(at least one) = 1 − P(none).',
    sandboxPresets: [
      { label: '6 × 6 Two Dice', payload: { rows: 6, cols: 6, splitCol: 0 } },
      { label: '2 × 6 Coin & Die', payload: { rows: 2, cols: 6, splitCol: 0 } },
    ],
  },
];

export const SKILL_NODE_MAP: Record<NodeId, SkillNode> = Object.fromEntries(
  SKILL_NODES.map((n) => [n.id, n])
) as Record<NodeId, SkillNode>;

export const PLAYABLE_NODE_IDS: PlayableNodeId[] = SKILL_NODES.map((n) => n.id);

export function isPlayableNode(nodeId: NodeId): nodeId is PlayableNodeId {
  return Boolean(SKILL_NODE_MAP[nodeId]);
}

export function getSkillNode(nodeId: NodeId): SkillNode {
  return SKILL_NODE_MAP[nodeId];
}

export function getPrerequisites(nodeId: NodeId): SkillNode[] {
  return SKILL_NODE_MAP[nodeId].prerequisites.map((id) => SKILL_NODE_MAP[id]);
}

export function getDependents(nodeId: NodeId): SkillNode[] {
  return SKILL_NODES.filter((n) => n.prerequisites.includes(nodeId));
}

export function getPrerequisiteChain(nodeId: NodeId): PlayableNodeId[] {
  const visited = new Set<NodeId>();
  const result: PlayableNodeId[] = [];

  const dfs = (current: NodeId) => {
    const node = SKILL_NODE_MAP[current];
    for (const prereq of node.prerequisites) {
      if (!visited.has(prereq)) {
        visited.add(prereq);
        result.push(prereq);
        dfs(prereq);
      }
    }
  };

  dfs(nodeId);
  return result;
}

export function getImmediateLowerNode(nodeId: PlayableNodeId): PlayableNodeId | null {
  const prereqs = SKILL_NODE_MAP[nodeId].prerequisites;
  if (prereqs.length === 0) return null;
  return prereqs[0];
}

export function isNodeUnlocked(
  _nodeId: NodeId,
  _progress?: Record<NodeId, NodeProgress>
): boolean {
  return true;
}

export function arePrerequisitesMastered(
  nodeId: NodeId,
  progress: Record<NodeId, NodeProgress>
): boolean {
  const node = SKILL_NODE_MAP[nodeId];
  if (node.prerequisites.length === 0) return true;
  return node.prerequisites.every((pid) => progress[pid]?.mastered);
}
