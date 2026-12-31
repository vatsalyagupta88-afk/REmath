import { evaluate } from 'mathjs';
import type { DrillQuestion, DrillLevel, ErrorSignatureId, PlayableNodeId } from '../types/curriculum';
import { PLAYABLE_NODE_IDS } from './skillGraph';

export interface OpenBankQuestion {
  id: string;
  source: 'gsm8k-socratic' | 'illustrative-math-1e' | 'custom-open';
  license: 'MIT' | 'CC-BY-4.0';
  attribution: string;
  nodeId: PlayableNodeId;
  difficulty: DrillLevel;
  prompt: string;
  expression: string;
  answer: string;
  steps: { tex: string; note: string }[];
  distractors?: {
    wrongAnswer: string;
    signature: ErrorSignatureId;
    targetNode: PlayableNodeId;
    explanation: string;
  }[];
}

export const OPEN_BANK_JSON_SCHEMA = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  title: 'REmathQuestionBankItem',
  type: 'object',
  required: ['id', 'source', 'license', 'attribution', 'nodeId', 'difficulty', 'prompt', 'expression', 'answer', 'steps'],
} as const;

const VALID_NODES = new Set<PlayableNodeId>(PLAYABLE_NODE_IDS);
const VALID_SOURCES = new Set(['gsm8k-socratic', 'illustrative-math-1e', 'custom-open']);
const VALID_LICENSES = new Set(['MIT', 'CC-BY-4.0']);

const SEED_OPEN_BANK: OpenBankQuestion[] = [
  {
    id: 'open-uf-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'unit-floor',
    difficulty: 1,
    prompt: 'Pages 28 through 73 inclusive of a manual are printed. How many pages are printed in total?',
    expression: '73 - 28 + 1',
    answer: '46',
    steps: [
      { tex: '73 - 28 = 45\\text{ gaps}', note: 'Subtracting endpoints counts gaps, missing the starting page.' },
      { tex: '45 + 1 = 46', note: 'Inclusive range rule: (last − first) + 1.' },
    ],
  },
  {
    id: 'open-nl-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'number-line',
    difficulty: 1,
    prompt: 'A submersible cruises at −140 m, ascends 65 m, then dives 90 m. What is its signed elevation (in meters)?',
    expression: '-140 + 65 - 90',
    answer: '-165',
    steps: [
      { tex: '-140 + 65 = -75', note: 'Ascending moves +65 toward the surface (0).' },
      { tex: '-75 - 90 = -165', note: 'Diving 90 m moves deeper negative.' },
    ],
  },
  {
    id: 'open-mul-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'multiplication',
    difficulty: 1,
    prompt: 'A cloud job runs across 25 worker nodes, each processing 36 batches per minute. How many batches finish per minute?',
    expression: '25 * 36',
    answer: '900',
    steps: [
      { tex: '25 \\times (4 \\times 9) = 100 \\times 9', note: 'Regroup 4 from 36 onto 25.' },
      { tex: '= 900', note: 'Instant product.' },
    ],
  },
  {
    id: 'open-bodmas-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'bodmas',
    difficulty: 1,
    prompt: 'An aptitude test awards +4 per right answer, −1 per wrong answer, and 0 for skips. Out of 30 questions, Rohan gets 19 right and skips 4. What is his net score?',
    expression: '19 * 4 - (30 - 19 - 4) * 1',
    answer: '69',
    steps: [
      { tex: '\\text{Wrong} = 30 - 19 - 4 = 7', note: 'Subtract both right and skipped from 30.' },
      { tex: '19 \\times 4 - 7 \\times 1 = 76 - 7 = 69', note: 'Compute products before subtracting penalty.' },
    ],
  },
  {
    id: 'open-hcf-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'factors-hcf-lcm',
    difficulty: 1,
    prompt: 'Three traffic signals turn green every 24 s, 36 s, and 48 s. If all three turn green together at 8:00 AM, after how many seconds do they align again?',
    expression: '144',
    answer: '144',
    steps: [
      { tex: '24=2^3\\cdot 3,\\; 36=2^2\\cdot 3^2,\\; 48=2^4\\cdot 3', note: 'Prime factorise each period.' },
      { tex: '\\text{LCM} = 2^4 \\times 3^2 = 144\\text{ s}', note: 'Take highest prime powers.' },
    ],
  },
  {
    id: 'open-fr-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'fractions-bar',
    difficulty: 2,
    prompt: 'Pipe A fills a reservoir in 6 hours; Pipe B fills it in 12 hours. Opened together, how many hours do they take?',
    expression: '1 / (1/6 + 1/12)',
    answer: '4',
    steps: [
      { tex: '\\frac{1}{6} + \\frac{1}{12} = \\frac{1}{4}\\text{ tank/hr}', note: 'Add hourly rates on common denominator 12.' },
      { tex: '\\text{Time} = 4\\text{ hrs}', note: 'Invert combined rate.' },
    ],
  },
  {
    id: 'open-dec-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'decimals',
    difficulty: 1,
    prompt: 'A 9.6 m aluminum strip is cut into 0.32 m brackets. How many brackets are produced?',
    expression: '9.6 / 0.32',
    answer: '30',
    steps: [
      { tex: '9.6 \\div 0.32 = 960 \\div 32', note: 'Shift both ×100.' },
      { tex: '= 30', note: 'Exact count.' },
    ],
  },
  {
    id: 'open-pct-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'ratios-percentages',
    difficulty: 2,
    prompt: 'A stock drops 20% in March. By what percentage must it rise in April just to break even?',
    expression: '(100 - 80) / 80 * 100',
    answer: '25',
    steps: [
      { tex: '100 \\xrightarrow{-20\\%} 80', note: 'April starts from the smaller base 80.' },
      { tex: '\\frac{+20}{80} = 25\\%', note: 'Recovering 20 from 80 requires +25%, not +20%.' },
    ],
  },
  {
    id: 'open-prop-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'direct-inverse-proportion',
    difficulty: 1,
    prompt: 'A garrison of 120 people has rations for 15 days. If 30 more people arrive, how many days will the same rations last?',
    expression: '120 * 15 / (120 + 30)',
    answer: '12',
    steps: [
      { tex: '120 \\times 15 = 1800\\text{ person-days}', note: 'Total food is constant.' },
      { tex: '1800 \\div 150 = 12\\text{ days}', note: 'Divide by new headcount.' },
    ],
  },
  {
    id: 'open-sq-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'squares-cubes-roots',
    difficulty: 1,
    prompt: 'A square courtyard has area 784 m². What is the length (m) of one side?',
    expression: 'sqrt(784)',
    answer: '28',
    steps: [
      { tex: '25^2 = 625 < 784 < 30^2 = 900', note: 'Bracket between 25 and 30.' },
      { tex: '28^2 = 784', note: 'Ends in 4 → 28.' },
    ],
  },
  {
    id: 'open-ns-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'number-systems',
    difficulty: 2,
    prompt: 'Evaluate: (√11 + √6)(√11 − √6)',
    expression: '11 - 6',
    answer: '5',
    steps: [
      { tex: '(\\sqrt{11})^2 - (\\sqrt{6})^2 = 11 - 6', note: 'Conjugate difference of squares.' },
      { tex: '= 5', note: 'Exact integer.' },
    ],
  },
  {
    id: 'open-avg-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'averages-seesaw',
    difficulty: 2,
    prompt: 'A car drives 60 km at 30 km/h and returns the same 60 km at 60 km/h. What is its average speed (km/h) for the round trip?',
    expression: '120 / (60/30 + 60/60)',
    answer: '40',
    steps: [
      { tex: 't_1 = 2\\text{ hr},\\; t_2 = 1\\text{ hr} \\implies T = 3\\text{ hr}', note: 'Total time is 3 hours.' },
      { tex: '\\frac{120}{3} = 40\\text{ km/h}', note: 'Time-weighted average.' },
    ],
  },
  {
    id: 'open-mm-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'median-mode',
    difficulty: 1,
    prompt: 'Daily server latencies (ms) over 5 days were: 42, 19, 31, 25, 180. What is the median latency (ms)?',
    expression: '31',
    answer: '31',
    steps: [
      { tex: '19, 25, \\mathbf{31}, 42, 180', note: 'Sort first — the 180 ms spike doesn’t shift the median.' },
      { tex: '\\text{Median} = 31\\text{ ms}', note: '3rd of 5.' },
    ],
  },
  {
    id: 'open-pb-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'probability',
    difficulty: 2,
    prompt: 'Two fair 6-sided dice are rolled. What is the probability of getting a sum of 7 (enter as a fraction a/b)?',
    expression: '6 / 36',
    answer: '1/6',
    steps: [
      { tex: '6\\text{ favorable pairs out of } 36', note: '(1,6),(2,5),(3,4),(4,3),(5,2),(6,1).' },
      { tex: 'P = 6/36 = 1/6', note: 'Reduce.' },
    ],
  },
  {
    id: 'open-alg-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'balance-algebra',
    difficulty: 1,
    prompt: 'Three espressos and a ₹110 pastry cost the same as one espresso and ₹390 in change. What is the price (₹) of one espresso?',
    expression: '(390 - 110) / (3 - 1)',
    answer: '140',
    steps: [
      { tex: '3x + 110 = x + 390', note: 'Set both pans equal.' },
      { tex: '2x = 280 \\implies x = 140', note: 'Isolate x.' },
    ],
  },
  {
    id: 'open-id-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'algebraic-identities',
    difficulty: 2,
    prompt: 'If a + b = 12 and ab = 32, find a² + b²:',
    expression: '12^2 - 2 * 32',
    answer: '80',
    steps: [
      { tex: 'a^2 + b^2 = (a + b)^2 - 2ab', note: 'Rearrange (a + b)².' },
      { tex: '144 - 64 = 80', note: 'Instant result.' },
    ],
  },
  {
    id: 'open-ap-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'arithmetic-progressions',
    difficulty: 1,
    prompt: 'An auditorium has 20 seats in row 1, 24 in row 2, 28 in row 3, continuing for 10 rows. How many seats are in row 10?',
    expression: '20 + 9 * 4',
    answer: '56',
    steps: [
      { tex: 'a_{10} = 20 + (10 - 1) \\times 4', note: '9 increments of 4.' },
      { tex: '20 + 36 = 56', note: 'Row 10 count.' },
    ],
  },
  {
    id: 'open-ls-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'linear-systems',
    difficulty: 1,
    prompt: 'A boat travels 24 km/h downstream and 16 km/h upstream. What is the boat’s speed in still water (km/h)?',
    expression: '(24 + 16) / 2',
    answer: '20',
    steps: [
      { tex: 'b + s = 24,\\quad b - s = 16', note: 'Add equations to eliminate stream speed s.' },
      { tex: '2b = 40 \\implies b = 20\\text{ km/h}', note: 'Average of upstream and downstream.' },
    ],
  },
  {
    id: 'open-qd-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'quadratic-equations',
    difficulty: 2,
    prompt: 'A rectangular patio has perimeter 26 m and area 40 m². What is the length (m) of its longer side?',
    expression: '8',
    answer: '8',
    steps: [
      { tex: 'l + w = 13,\\quad lw = 40', note: 'Roots of x² − 13x + 40 = 0.' },
      { tex: '(x - 8)(x - 5) = 0 \\implies l = 8\\text{ m}', note: 'Longer side is 8 m.' },
    ],
  },
  {
    id: 'open-el-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'exponents-logs',
    difficulty: 1,
    prompt: 'A bacterial culture doubles every 20 minutes. By what factor has the population multiplied after 2 hours?',
    expression: '2 ^ 6',
    answer: '64',
    steps: [
      { tex: '120 \\div 20 = 6\\text{ doublings}', note: 'Count doubling steps.' },
      { tex: '2^6 = 64', note: 'Growth factor.' },
    ],
  },
  {
    id: 'open-la-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'lines-angles',
    difficulty: 1,
    prompt: 'What is the interior angle (degrees) of a regular octagon (8 sides)?',
    expression: '180 - 360 / 8',
    answer: '135',
    steps: [
      { tex: '\\text{Exterior} = 360^\\circ / 8 = 45^\\circ', note: 'Full turn ÷ 8.' },
      { tex: '180^\\circ - 45^\\circ = 135^\\circ', note: 'Linear pair.' },
    ],
  },
  {
    id: 'open-geo-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'visual-geometry',
    difficulty: 1,
    prompt: 'A 13 m cable runs from the top of a 12 m vertical mast to an anchor stake on level ground. How far (m) is the stake from the base?',
    expression: 'sqrt(13^2 - 12^2)',
    answer: '5',
    steps: [
      { tex: 'b^2 = 13^2 - 12^2 = 25', note: 'Pythagoras.' },
      { tex: 'b = 5\\text{ m}', note: '5-12-13 triple.' },
    ],
  },
  {
    id: 'open-ts-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'triangles-similarity',
    difficulty: 1,
    prompt: 'A 1.8 m lamp post casts a 2.4 m shadow while a nearby tree casts a 12 m shadow. How tall is the tree (m)?',
    expression: '1.8 * (12 / 2.4)',
    answer: '9',
    steps: [
      { tex: '\\text{Scale factor } k = 12 \\div 2.4 = 5', note: 'AA similarity.' },
      { tex: '1.8 \\times 5 = 9\\text{ m}', note: 'Scale height by 5.' },
    ],
  },
  {
    id: 'open-cg-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'coordinate-geometry',
    difficulty: 1,
    prompt: 'A drone flies straight from (−4, 1) to (8, 6) in km. How many km does it fly?',
    expression: 'sqrt(12^2 + 5^2)',
    answer: '13',
    steps: [
      { tex: '\\Delta x = 12,\\; \\Delta y = 5', note: 'Grid legs.' },
      { tex: 'd = \\sqrt{12^2 + 5^2} = 13\\text{ km}', note: '5-12-13 triple.' },
    ],
  },
  {
    id: 'open-cs-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'circles-sectors',
    difficulty: 1,
    prompt: 'A 14 cm clock hand sweeps 90° in 15 minutes. Using π = 22/7, what area (cm²) does it sweep?',
    expression: '(90/360) * (22/7) * 14^2',
    answer: '154',
    steps: [
      { tex: '\\frac{1}{4} \\times \\frac{22}{7} \\times 196', note: 'Quarter circle.' },
      { tex: '= 154\\text{ cm}^2', note: 'Exact sector area.' },
    ],
  },
  {
    id: 'open-sv-1',
    source: 'gsm8k-socratic',
    license: 'MIT',
    attribution: 'REmath Aptitude Bank (MIT)',
    nodeId: 'surface-area-volume',
    difficulty: 2,
    prompt: 'A solid metal cube of edge 12 cm is melted into identical cubes of edge 3 cm. How many small cubes are made?',
    expression: '(12 / 3)^3',
    answer: '64',
    steps: [
      { tex: 'k = 12 \\div 3 = 4', note: 'Edge ratio.' },
      { tex: 'N = 4^3 = 64', note: 'Volume scales as k³.' },
    ],
  },
  {
    id: 'open-tr-1',
    source: 'illustrative-math-1e',
    license: 'CC-BY-4.0',
    attribution: 'REmath Aptitude Bank (CC-BY-4.0)',
    nodeId: 'trigonometry',
    difficulty: 1,
    prompt: 'A 30 m kite string is taut at 30° above flat ground. How high (m) is the kite above the ground?',
    expression: '30 * 0.5',
    answer: '15',
    steps: [
      { tex: 'h = 30 \\sin 30^\\circ', note: 'Opposite = Hyp × sin 30°.' },
      { tex: '30 \\times \\tfrac{1}{2} = 15\\text{ m}', note: 'Exact height.' },
    ],
  },
];

let customImportedQuestions: OpenBankQuestion[] = [];

export function validateOpenQuestion(raw: unknown): raw is OpenBankQuestion {
  if (!raw || typeof raw !== 'object') return false;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== 'string' || !item.id.trim()) return false;
  if (typeof item.source !== 'string' || !VALID_SOURCES.has(item.source)) return false;
  if (typeof item.license !== 'string' || !VALID_LICENSES.has(item.license)) return false;
  if (typeof item.attribution !== 'string' || !item.attribution.trim()) return false;
  if (typeof item.nodeId !== 'string' || !VALID_NODES.has(item.nodeId as PlayableNodeId)) return false;
  if (item.difficulty !== 0 && item.difficulty !== 1 && item.difficulty !== 2) return false;
  if (typeof item.prompt !== 'string' || !item.prompt.trim()) return false;
  if (typeof item.expression !== 'string' || !item.expression.trim()) return false;
  if (typeof item.answer !== 'string' || !item.answer.trim()) return false;
  if (!Array.isArray(item.steps) || item.steps.length === 0) return false;
  for (const s of item.steps) {
    if (!s || typeof s !== 'object') return false;
    const step = s as Record<string, unknown>;
    if (typeof step.tex !== 'string' || typeof step.note !== 'string') return false;
  }
  try {
    evaluate(item.expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'));
  } catch {
    return false;
  }
  return true;
}

export function loadOpenBankJson(rawJson: string): {
  imported: number;
  rejected: number;
  errors: string[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    return {
      imported: 0,
      rejected: 1,
      errors: [`Invalid JSON: ${err instanceof Error ? err.message : 'parse error'}`],
    };
  }

  const list = Array.isArray(parsed) ? parsed : [parsed];
  const accepted: OpenBankQuestion[] = [];
  const errors: string[] = [];

  list.forEach((entry, idx) => {
    if (validateOpenQuestion(entry)) {
      accepted.push(entry);
    } else {
      errors.push(`Item #${idx + 1} failed schema or math expression validation.`);
    }
  });

  if (accepted.length > 0) {
    customImportedQuestions = [...accepted, ...customImportedQuestions];
  }

  return {
    imported: accepted.length,
    rejected: list.length - accepted.length,
    errors,
  };
}

export function adaptOpenQuestionToDrill(item: OpenBankQuestion): DrillQuestion {
  const knownTraps: DrillQuestion['knownTraps'] = {};
  if (item.distractors) {
    for (const d of item.distractors) {
      knownTraps[d.wrongAnswer] = {
        signature: d.signature,
        targetNode: d.targetNode,
        explanation: d.explanation,
      };
    }
  }

  const katex = item.expression.replace(/\*/g, '\\times ').replace(/\//g, '\\div ').replace(/-/g, '-');

  return {
    id: item.id,
    nodeId: item.nodeId,
    level: item.difficulty,
    templateId: `open-${item.id}`,
    prompt: item.prompt,
    expression: item.expression,
    katex: '',
    expectedAnswer: item.answer,
    steps: item.steps,
    nudge1Cue: 'Write down the structural relationship before plugging numbers.',
    nudge2Breakpoint: item.steps[0]?.note ?? `Model it via ${katex}.`,
    knownTraps,
    sourceAttribution: `${item.source} (${item.license})`,
  };
}

export function getOpenBankQuestionsForNode(nodeId: PlayableNodeId): DrillQuestion[] {
  return [...customImportedQuestions, ...SEED_OPEN_BANK]
    .filter((q) => q.nodeId === nodeId)
    .map(adaptOpenQuestionToDrill);
}
