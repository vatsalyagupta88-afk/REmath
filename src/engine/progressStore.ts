import { SKILL_NODES, arePrerequisitesMastered } from '../data/skillGraph';
import type {
  AttemptRecord,
  DiagnosticSession,
  LearnerState,
  NodeId,
  NodeProgress,
  PersistedState,
  PlayableNodeId,
} from '../types/curriculum';

const STORAGE_KEY = 'remath.v1.state';
const LEGACY_STORAGE_KEY = 'openmath.v1.state';
const DAY_MS = 24 * 60 * 60 * 1000;

export const SPEED_GATE_TARGET_MS = 20_000;

export function createEmptyNodeProgress(nodeId: NodeId): NodeProgress {
  return {
    nodeId,
    mastered: false,
    masteredAt: null,
    nextReviewAt: null,
    reviewIntervalDays: 1,
    learnerState: null,
    derivationCompleted: false,
    bossCompleted: false,
    speedGateBestMs: null,
    speedGateBestScore: null,
    flaggedRootWeakness: false,
    lastAttemptAt: null,
    drillsSolved: 0,
  };
}

export function createDefaultState(): PersistedState {
  const progress = Object.fromEntries(
    SKILL_NODES.map((n) => [n.id, createEmptyNodeProgress(n.id)])
  ) as Record<NodeId, NodeProgress>;

  return {
    version: 1,
    fontMode: 'default',
    progress,
    activeDiagnostic: null,
    attempts: [],
  };
}

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultState();
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const base = createDefaultState();
    if (parsed.progress) {
      for (const node of SKILL_NODES) {
        if (parsed.progress[node.id]) {
          base.progress[node.id] = {
            ...base.progress[node.id],
            ...parsed.progress[node.id],
          };
        }
      }
    }
    return {
      version: 1,
      fontMode: parsed.fontMode === 'atkinson' ? 'atkinson' : 'default',
      progress: base.progress,
      activeDiagnostic: parsed.activeDiagnostic ?? null,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts.slice(0, 500) : [],
    };
  } catch {
    return createDefaultState();
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function computeLearnerState(
  nodeId: NodeId,
  speedGateScore: number,
  elapsedMs: number,
  progress: Record<NodeId, NodeProgress>
): LearnerState {
  if (speedGateScore >= 3 && elapsedMs <= SPEED_GATE_TARGET_MS) {
    return 'fast';
  }
  const prereqsOk = arePrerequisitesMastered(nodeId, progress);
  if (!prereqsOk || speedGateScore <= 1) {
    return 'zero';
  }
  return 'rusty';
}

export function getNextReviewInterval(currentDays: number): number {
  if (currentDays < 3) return 3;
  if (currentDays < 7) return 7;
  return 14;
}

export function applyMastery(entry: NodeProgress, now = Date.now()): NodeProgress {
  const intervalDays = entry.mastered ? getNextReviewInterval(entry.reviewIntervalDays) : 1;
  return {
    ...entry,
    mastered: true,
    masteredAt: entry.masteredAt ?? now,
    nextReviewAt: now + intervalDays * DAY_MS,
    reviewIntervalDays: intervalDays,
    flaggedRootWeakness: false,
    lastAttemptAt: now,
  };
}

export function getDueReviewNodeIds(
  progress: Record<NodeId, NodeProgress>,
  now = Date.now()
): NodeId[] {
  return SKILL_NODES.filter((node) => {
    const p = progress[node.id];
    return p?.mastered && p.nextReviewAt !== null && p.nextReviewAt <= now;
  }).map((n) => n.id);
}

export function markAllMasteredDueForReview(
  progress: Record<NodeId, NodeProgress>
): Record<NodeId, NodeProgress> {
  const next = { ...progress };
  const past = Date.now() - 1000;
  for (const node of SKILL_NODES) {
    if (next[node.id]?.mastered) {
      next[node.id] = { ...next[node.id], nextReviewAt: past };
    }
  }
  return next;
}

export function setDiagnosticSession(
  state: PersistedState,
  session: DiagnosticSession | null
): PersistedState {
  const progress = { ...state.progress };
  if (session?.rootWeaknessNodeId && session.stage !== 'resolved') {
    const target = session.rootWeaknessNodeId;
    progress[target] = {
      ...progress[target],
      flaggedRootWeakness: true,
    };
  }
  if (session?.stage === 'resolved') {
    for (const rung of session.repairStack) {
      progress[rung.nodeId] = {
        ...progress[rung.nodeId],
        flaggedRootWeakness: false,
      };
    }
  }
  return {
    ...state,
    progress,
    activeDiagnostic: session,
  };
}

export interface ConceptAttemptStat {
  nodeId: PlayableNodeId;
  attempts: number;
  correct: number;
  accuracyPct: number;
  avgTimeMs: number;
  lastAttemptAt: number;
}

export interface CompiledAttemptStats {
  totalAttempts: number;
  correctCount: number;
  accuracyPct: number;
  avgTimePerQuestionMs: number;
  avgTimePerConceptMs: number;
  byConcept: ConceptAttemptStat[];
}

export function appendAttempt(
  state: PersistedState,
  record: Omit<AttemptRecord, 'id' | 'timestamp'>
): PersistedState {
  const entry: AttemptRecord = {
    ...record,
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
  };
  return {
    ...state,
    attempts: [entry, ...state.attempts].slice(0, 500),
  };
}

export function computeAttemptStats(attempts: AttemptRecord[]): CompiledAttemptStats {
  const totalAttempts = attempts.length;
  if (totalAttempts === 0) {
    return {
      totalAttempts: 0,
      correctCount: 0,
      accuracyPct: 0,
      avgTimePerQuestionMs: 0,
      avgTimePerConceptMs: 0,
      byConcept: [],
    };
  }

  let correctCount = 0;
  let totalTimeMs = 0;
  const groups = new Map<PlayableNodeId, { count: number; correct: number; timeMs: number; lastAt: number }>();

  for (const a of attempts) {
    if (a.correct) correctCount += 1;
    totalTimeMs += Math.max(0, a.elapsedMs);
    const cur = groups.get(a.nodeId) ?? { count: 0, correct: 0, timeMs: 0, lastAt: 0 };
    cur.count += 1;
    if (a.correct) cur.correct += 1;
    cur.timeMs += Math.max(0, a.elapsedMs);
    cur.lastAt = Math.max(cur.lastAt, a.timestamp);
    groups.set(a.nodeId, cur);
  }

  const byConcept: ConceptAttemptStat[] = Array.from(groups.entries())
    .map(([nodeId, g]) => ({
      nodeId,
      attempts: g.count,
      correct: g.correct,
      accuracyPct: Math.round((g.correct / g.count) * 100),
      avgTimeMs: Math.round(g.timeMs / g.count),
      lastAttemptAt: g.lastAt,
    }))
    .sort((a, b) => b.lastAttemptAt - a.lastAttemptAt);

  const avgTimePerQuestionMs = Math.round(totalTimeMs / totalAttempts);
  const avgTimePerConceptMs =
    byConcept.length > 0
      ? Math.round(byConcept.reduce((sum, c) => sum + c.avgTimeMs, 0) / byConcept.length)
      : 0;

  return {
    totalAttempts,
    correctCount,
    accuracyPct: Math.round((correctCount / totalAttempts) * 100),
    avgTimePerQuestionMs,
    avgTimePerConceptMs,
    byConcept,
  };
}
