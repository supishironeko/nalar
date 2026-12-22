import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type StageStatus = 'pending' | 'passed' | 'failed' | 'skipped' | 'waiting_approval' | 'rejected';

export type PipelineRun = {
  runId: number;
  commitLabel: string;
  artifactDigest: string | null;
  stages: Record<'trigger' | 'lint' | 'test' | 'build' | 'artifact' | 'approval' | 'deploy', StageStatus>;
};

export type CicdState = {
  presetId: string;
  testsWillPass: boolean;
  approvalGranted: boolean;
  productionVersion: string;
  productionDigest: string;
  knownArtifacts: Record<string, string>;
  runs: PipelineRun[];
  nextRunId: number;
};

export type CicdAction =
  | { type: 'run_pipeline'; commitLabel?: string }
  | { type: 'fix_tests' }
  | { type: 'set_approval'; granted: boolean }
  | { type: 'rollback'; targetVersion: string };

const LIMITS: InputLimits = { maxItems: 20, maxSteps: 60, maxLength: 64, reasonKey: 'f03.err.limitReason' };

function initState(presetId: string): CicdState {
  return {
    presetId,
    testsWillPass: presetId !== 'failing-test',
    approvalGranted: true,
    productionVersion: 'v1',
    productionDigest: 'sha256:art-v1-stable',
    knownArtifacts: { v1: 'sha256:art-v1-stable' },
    runs: [],
    nextRunId: 1,
  };
}

export const F03_PRESETS: PresetDef<CicdState, CicdAction>[] = [
  {
    id: 'failing-test',
    titleKey: 'f03.preset.failingTest.title',
    descriptionKey: 'f03.preset.failingTest.desc',
    seed: 1,
    guidedSteps: [
      { type: 'run_pipeline', commitLabel: 'feat: broken test' },
      { type: 'fix_tests' },
      { type: 'run_pipeline', commitLabel: 'fix: unit tests pass' },
    ],
  },
  { id: 'rollback-ready', titleKey: 'f03.preset.rollback.title', descriptionKey: 'f03.preset.rollback.desc', seed: 2 },
];

export const f03Simulator: Simulator<CicdState, CicdAction> = {
  id: 'F03',
  version: 1,
  limits: LIMITS,
  presets: F03_PRESETS,
  init: (presetId) => initState(presetId),

  validate(state, action): string[] {
    if (action.type === 'rollback' && !Object.hasOwn(state.knownArtifacts, action.targetVersion)) {
      return ['f03.err.unknownArtifact'];
    }
    return [];
  },

  apply(state, action): Step<CicdState> {
    const next = structuredClone(state);
    if (action.type === 'fix_tests') {
      next.testsWillPass = true;
      return {
        id: '',
        index: 0,
        actionLabel: 'f03.act.fixTests',
        before: state,
        after: next,
        changed: ['testsWillPass'],
        unchanged: ['productionVersion'],
        explanationKey: 'f03.exp.fixedTests',
        params: {},
        highlights: ['pipeline'],
      };
    }

    if (action.type === 'set_approval') {
      next.approvalGranted = action.granted;
      return {
        id: '',
        index: 0,
        actionLabel: 'f03.act.approval',
        before: state,
        after: next,
        changed: ['approvalGranted'],
        unchanged: ['productionVersion'],
        explanationKey: 'f03.exp.approvalSet',
        params: { granted: action.granted ? 'yes' : 'no' },
        highlights: ['pipeline'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'rollback') {
      next.productionVersion = action.targetVersion;
      next.productionDigest = next.knownArtifacts[action.targetVersion]!;
      return {
        id: '',
        index: 0,
        actionLabel: 'f03.act.rollback',
        before: state,
        after: next,
        changed: ['productionVersion', 'productionDigest'],
        unchanged: ['runs'],
        explanationKey: 'f03.exp.rollback',
        params: { version: action.targetVersion, digest: next.productionDigest },
        highlights: ['production'],
      };
    }

    // run_pipeline
    const runId = next.nextRunId++;
    const label = action.commitLabel ?? `commit #${runId}`;
    if (!next.testsWillPass) {
      const run: PipelineRun = {
        runId,
        commitLabel: label,
        artifactDigest: null,
        stages: {
          trigger: 'passed',
          lint: 'passed',
          test: 'failed',
          build: 'skipped',
          artifact: 'skipped',
          approval: 'skipped',
          deploy: 'skipped',
        },
      };
      next.runs.push(run);
      return {
        id: '',
        index: 0,
        actionLabel: 'f03.act.run',
        before: state,
        after: next,
        changed: ['runs'],
        unchanged: ['productionVersion'],
        explanationKey: 'f03.exp.blockedByTest',
        params: { runId, version: next.productionVersion },
        highlights: ['stage-test'],
        predictionPromptKey: 'f03.pred.testFailBlocks',
      };
    }

    const version = `v${Object.keys(next.knownArtifacts).length + 1}`;
    const digest = `sha256:art-${version}-run${runId}`;
    next.knownArtifacts[version] = digest;

    if (!next.approvalGranted) {
      const run: PipelineRun = {
        runId,
        commitLabel: label,
        artifactDigest: digest,
        stages: {
          trigger: 'passed',
          lint: 'passed',
          test: 'passed',
          build: 'passed',
          artifact: 'passed',
          approval: 'rejected',
          deploy: 'skipped',
        },
      };
      next.runs.push(run);
      return {
        id: '',
        index: 0,
        actionLabel: 'f03.act.run',
        before: state,
        after: next,
        changed: ['runs'],
        unchanged: ['productionVersion'],
        explanationKey: 'f03.exp.blockedByApproval',
        params: { runId, version: next.productionVersion },
        highlights: ['stage-approval'],
      };
    }

    const run: PipelineRun = {
      runId,
      commitLabel: label,
      artifactDigest: digest,
      stages: {
        trigger: 'passed',
        lint: 'passed',
        test: 'passed',
        build: 'passed',
        artifact: 'passed',
        approval: 'passed',
        deploy: 'passed',
      },
    };
    next.runs.push(run);
    next.productionVersion = version;
    next.productionDigest = digest;
    return {
      id: '',
      index: 0,
      actionLabel: 'f03.act.run',
      before: state,
      after: next,
      changed: ['runs', 'productionVersion'],
      unchanged: [],
      explanationKey: 'f03.exp.deployed',
      params: { runId, version, digest },
      highlights: ['stage-deploy'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f03-ch-gate-and-fix') {
      const hadFail = state.runs.some((r) => r.stages.test === 'failed' && r.stages.deploy === 'skipped');
      const hadPass = state.runs.some((r) => r.stages.deploy === 'passed');
      return hadFail && hadPass && state.runs.length >= 2 && state.productionVersion !== 'v1'
        ? { passed: true, feedbackKey: 'f03.grade.pass' }
        : { passed: false, feedbackKey: 'f03.grade.fail' };
    }
    if (challengeId === 'f03-ch-rollback') {
      const deployedV2 = Object.hasOwn(state.knownArtifacts, 'v2');
      return deployedV2 && state.productionVersion === 'v1' && state.productionDigest === 'sha256:art-v1-stable'
        ? { passed: true, feedbackKey: 'f03.grade.pass' }
        : { passed: false, feedbackKey: 'f03.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f03.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      productionVersion: state.productionVersion,
      productionDigest: state.productionDigest,
      runCount: state.runs.length,
      testsWillPass: state.testsWillPass ? 'yes' : 'no',
    };
  },
};
