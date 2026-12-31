import React, { useEffect, useMemo, useState } from 'react';
import { PLAYABLE_NODE_IDS } from './data/skillGraph';
import {
  appendAttempt,
  applyMastery,
  computeAttemptStats,
  createDefaultState,
  getDueReviewNodeIds,
  loadPersistedState,
  markAllMasteredDueForReview,
  savePersistedState,
  setDiagnosticSession,
} from './engine/progressStore';
import { startDiagnosticSession, startDropOneLevel } from './engine/diagnosticEngine';
import type {
  AppView,
  AttemptRecord,
  DiagnosticSession,
  LearnerState,
  PersistedState,
  PlayableNodeId,
} from './types/curriculum';
import { Header } from './components/Header';
import { SkillTreeView } from './components/SkillTreeView';
import { TopicPlayer } from './components/TopicPlayer';
import { DiagnosticFlow } from './components/DiagnosticFlow';
import { AttemptsView } from './components/AttemptsView';
import { SpacedReviewModal } from './components/SpacedReviewModal';

export const App: React.FC = () => {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [view, setView] = useState<AppView>('tree');
  const [activeNodeId, setActiveNodeId] = useState<PlayableNodeId>('bodmas');
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-font-mode',
      state.fontMode === 'atkinson' ? 'atkinson' : 'default'
    );
  }, [state.fontMode]);

  const dueReviewIds = useMemo(() => getDueReviewNodeIds(state.progress), [state.progress]);
  const masteredNodeIds = useMemo(
    () => PLAYABLE_NODE_IDS.filter((id) => state.progress[id]?.mastered),
    [state.progress]
  );
  const attemptStats = useMemo(() => computeAttemptStats(state.attempts), [state.attempts]);
  const activeConceptAvgMs = useMemo(() => {
    const found = attemptStats.byConcept.find((c) => c.nodeId === activeNodeId);
    return found ? found.avgTimeMs : null;
  }, [attemptStats, activeNodeId]);

  const handleRecordAttempt = (record: Omit<AttemptRecord, 'id' | 'timestamp'>) => {
    setState((prev) => appendAttempt(prev, record));
  };

  const handleClearAttempts = () => {
    if (typeof window !== 'undefined' && !window.confirm('Clear all recorded attempt history?')) {
      return;
    }
    setState((prev) => ({ ...prev, attempts: [] }));
  };

  const openNode = (nodeId: PlayableNodeId) => {
    setActiveNodeId(nodeId);
    setView('topic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGateComplete = (
    nodeId: PlayableNodeId,
    result: { score: number; elapsedMs: number; assignedState: LearnerState }
  ) => {
    setState((prev) => {
      const current = prev.progress[nodeId];
      const nextEntry = {
        ...current,
        learnerState: result.assignedState,
        speedGateBestScore: Math.max(current.speedGateBestScore ?? 0, result.score),
        speedGateBestMs:
          current.speedGateBestMs === null
            ? result.elapsedMs
            : Math.min(current.speedGateBestMs, result.elapsedMs),
        lastAttemptAt: Date.now(),
      };
      const updated = result.assignedState === 'fast' ? applyMastery(nextEntry) : nextEntry;
      return {
        ...prev,
        progress: { ...prev.progress, [nodeId]: updated },
      };
    });
  };

  const handleCompleteDerivation = (nodeId: PlayableNodeId) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [nodeId]: { ...prev.progress[nodeId], derivationCompleted: true, lastAttemptAt: Date.now() },
      },
    }));
  };

  const handleDrillSolved = (nodeId: PlayableNodeId) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [nodeId]: {
          ...prev.progress[nodeId],
          drillsSolved: prev.progress[nodeId].drillsSolved + 1,
          lastAttemptAt: Date.now(),
        },
      },
    }));
  };

  const handleCompleteBoss = (nodeId: PlayableNodeId) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [nodeId]: applyMastery({
          ...prev.progress[nodeId],
          bossCompleted: true,
        }),
      },
    }));
  };

  const handleDropOneLevel = (nodeId: PlayableNodeId) => {
    const session = startDropOneLevel(nodeId);
    setState((prev) => setDiagnosticSession(prev, session));
    setView('diagnostic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchDiagnostic = (payload: {
    originNodeId: PlayableNodeId;
    originalExpression: string;
    originalExpectedAnswer: string;
    wrongAnswer?: string;
  }) => {
    const session = startDiagnosticSession(payload);
    setState((prev) => setDiagnosticSession(prev, session));
    setView('diagnostic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateDiagnostic = (next: DiagnosticSession | null) => {
    setState((prev) => setDiagnosticSession(prev, next));
  };

  const handleCompleteReview = (nodeId: PlayableNodeId) => {
    setState((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        [nodeId]: applyMastery(prev.progress[nodeId]),
      },
    }));
  };

  const handleSimulateDue = () => {
    setState((prev) => ({
      ...prev,
      progress: markAllMasteredDueForReview(prev.progress),
    }));
  };

  const handleToggleFontMode = () => {
    setState((prev) => ({
      ...prev,
      fontMode: prev.fontMode === 'atkinson' ? 'default' : 'atkinson',
    }));
  };

  const handleResetProgress = () => {
    if (typeof window !== 'undefined' && !window.confirm('Reset all local mastery progress?')) {
      return;
    }
    setState(createDefaultState());
    setView('tree');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <Header
        view={view}
        onNavigate={setView}
        dueReviewCount={dueReviewIds.length}
        onOpenReview={() => setReviewOpen(true)}
        fontMode={state.fontMode}
        onToggleFontMode={handleToggleFontMode}
        onResetProgress={handleResetProgress}
        masteredCount={masteredNodeIds.length}
        totalPlayable={PLAYABLE_NODE_IDS.length}
        attemptCount={state.attempts.length}
      />

      <main className="flex-1 pb-16">
        {view === 'tree' && (
          <SkillTreeView
            progress={state.progress}
            dueReviewIds={dueReviewIds}
            onOpenNode={openNode}
            onStartDiagnosticLab={() => {
              setView('diagnostic');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'topic' && (
          <TopicPlayer
            nodeId={activeNodeId}
            progress={state.progress}
            conceptAvgMs={activeConceptAvgMs}
            activeDiagnostic={state.activeDiagnostic}
            onBackToTree={() => setView('tree')}
            onOpenNode={openNode}
            onDropOneLevel={handleDropOneLevel}
            onOpenDiagnostic={handleLaunchDiagnostic}
            onResumeRepairStack={() => setView('diagnostic')}
            onRecordAttempt={handleRecordAttempt}
            onGateComplete={handleGateComplete}
            onCompleteDerivation={handleCompleteDerivation}
            onDrillSolved={handleDrillSolved}
            onCompleteBoss={handleCompleteBoss}
          />
        )}

        {view === 'diagnostic' && (
          <DiagnosticFlow
            session={state.activeDiagnostic}
            onUpdateSession={handleUpdateDiagnostic}
            onOpenNode={openNode}
          />
        )}

        {view === 'attempts' && (
          <AttemptsView
            attempts={state.attempts}
            progress={state.progress}
            onOpenNode={openNode}
            onOpenTopics={() => setView('tree')}
            onClearAttempts={handleClearAttempts}
          />
        )}
      </main>

      {reviewOpen && (
        <SpacedReviewModal
          dueNodeIds={dueReviewIds}
          masteredNodeIds={masteredNodeIds}
          onClose={() => setReviewOpen(false)}
          onCompleteReview={handleCompleteReview}
          onSimulateDue={handleSimulateDue}
        />
      )}
    </div>
  );
};

export default App;
