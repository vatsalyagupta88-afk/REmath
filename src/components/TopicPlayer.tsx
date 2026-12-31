import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { gsap, motionDuration } from '../lib/gsapSetup';
import { getSkillNode } from '../data/skillGraph';
import { TOPIC_CONTENT } from '../data/topicContent';
import { getProbeForNode } from '../engine/diagnosticEngine';
import type {
  AttemptRecord,
  DiagnosticSession,
  LearnerState,
  NodeId,
  NodeProgress,
  PlayableNodeId,
} from '../types/curriculum';
import { SpeedGateBlock } from './blocks/SpeedGateBlock';
import { SandboxBlock } from './blocks/SandboxBlock';
import { DerivationBlock } from './blocks/DerivationBlock';
import { ExplainFlow } from './blocks/ExplainFlow';
import { MisconceptionBlock } from './blocks/MisconceptionBlock';
import { DrillsAndShortcutsBlock } from './blocks/DrillsAndShortcutsBlock';
import { BossCheckBlock } from './blocks/BossCheckBlock';

interface TopicPlayerProps {
  nodeId: PlayableNodeId;
  progress: Record<NodeId, NodeProgress>;
  conceptAvgMs: number | null;
  activeDiagnostic: DiagnosticSession | null;
  onBackToTree: () => void;
  onOpenNode: (nodeId: PlayableNodeId) => void;
  onDropOneLevel: (nodeId: PlayableNodeId) => void;
  onOpenDiagnostic: (payload: {
    originNodeId: PlayableNodeId;
    originalExpression: string;
    originalExpectedAnswer: string;
    wrongAnswer?: string;
  }) => void;
  onResumeRepairStack: () => void;
  onRecordAttempt: (record: Omit<AttemptRecord, 'id' | 'timestamp'>) => void;
  onGateComplete: (
    nodeId: PlayableNodeId,
    result: { score: number; elapsedMs: number; assignedState: LearnerState }
  ) => void;
  onCompleteDerivation: (nodeId: PlayableNodeId) => void;
  onDrillSolved: (nodeId: PlayableNodeId) => void;
  onCompleteBoss: (nodeId: PlayableNodeId) => void;
}

export const TopicPlayer: React.FC<TopicPlayerProps> = ({
  nodeId,
  progress,
  conceptAvgMs,
  activeDiagnostic,
  onBackToTree,
  onOpenNode,
  onDropOneLevel,
  onOpenDiagnostic,
  onResumeRepairStack,
  onRecordAttempt,
  onGateComplete,
  onCompleteDerivation,
  onDrillSolved,
  onCompleteBoss,
}) => {
  const node = getSkillNode(nodeId);
  const content = TOPIC_CONTENT[nodeId];
  const nodeProgress = progress[nodeId];
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.children,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: motionDuration(0.36),
          stagger: 0.045,
          ease: 'power3.out',
        }
      );
    }, el);
    return () => ctx.revert();
  }, [nodeId]);

  const defaultDiagPayload = () => {
    if (nodeId === 'bodmas') {
      return { originNodeId: nodeId, originalExpression: '24 - 3 * (6 - 2)', originalExpectedAnswer: '12' };
    }
    const probe = getProbeForNode(nodeId);
    return { originNodeId: nodeId, originalExpression: probe.expression, originalExpectedAnswer: probe.expected };
  };

  return (
    <div ref={wrapRef} className="mx-auto max-w-4xl px-4 py-8 sm:px-6 flex flex-col gap-5">
      {activeDiagnostic && activeDiagnostic.stage !== 'resolved' && (
        <div className="rounded-xl border-l-[3px] border-[var(--color-warning)] bg-[var(--color-warning-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[var(--ink-primary)]">
            <strong className="text-[var(--color-warning)]">⚠ Repair in progress:</strong>{' '}
            Climbing back to <strong className="math-num">{activeDiagnostic.originalExpression.replace(/\*/g, '×').replace(/-/g, '−')}</strong>
          </div>
          <button
            type="button"
            onClick={onResumeRepairStack}
            className="hit-target inline-flex items-center gap-1 rounded-lg border border-[var(--color-warning)]/40 bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer hover:border-[var(--color-accent)]"
          >
            Resume <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1.5 pb-2">
        <button
          type="button"
          onClick={onBackToTree}
          className="w-fit inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Topics
        </button>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
          {node.title}
        </h1>
        <p className="prose-measure text-sm text-[var(--ink-secondary)]">{node.oneLinerRule}</p>
      </div>

      <SpeedGateBlock
        nodeId={nodeId}
        progress={progress}
        conceptAvgMs={conceptAvgMs}
        onOpenNode={onOpenNode}
        onDropOneLevel={() => onDropOneLevel(nodeId)}
        onOpenDiagnostic={() => onOpenDiagnostic(defaultDiagPayload())}
        onRecordAttempt={onRecordAttempt}
        onGateComplete={(res) => onGateComplete(nodeId, res)}
      />

      <SandboxBlock
        nodeId={nodeId}
        content={content}
        learnerState={nodeProgress.learnerState}
      />

      {content.beats && content.beats.length > 0 ? (
        <ExplainFlow
          beats={content.beats}
          formulaSheet={content.formulaSheet}
          completed={nodeProgress.derivationCompleted}
          onComplete={() => onCompleteDerivation(nodeId)}
          onOpenNode={onOpenNode}
        />
      ) : (
        <DerivationBlock
          nodeId={nodeId}
          content={content}
          derivationCompleted={nodeProgress.derivationCompleted}
          onCompleteDerivation={() => onCompleteDerivation(nodeId)}
        />
      )}

      <MisconceptionBlock content={content} />

      <DrillsAndShortcutsBlock
        nodeId={nodeId}
        content={content}
        derivationCompleted={nodeProgress.derivationCompleted}
        learnerState={nodeProgress.learnerState}
        onDrillSolved={() => onDrillSolved(nodeId)}
        onRecordAttempt={onRecordAttempt}
        onLaunchDiagnostic={(payload) => onOpenDiagnostic(payload)}
      />

      <BossCheckBlock
        nodeId={nodeId}
        content={content}
        bossCompleted={nodeProgress.bossCompleted}
        onCompleteBoss={() => onCompleteBoss(nodeId)}
      />
    </div>
  );
};
