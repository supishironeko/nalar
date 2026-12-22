import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type ImageLayer = {
  instruction: string;
  createsFsLayer: boolean;
  cached: boolean;
  digest: string;
};

export type VirtualContainer = {
  id: string;
  imageId: string;
  running: boolean;
  volumeName: string | null;
  publishedPort: string | null;
  writableLayerFiles: Record<string, string>;
};

export type DockerState = {
  presetId: string;
  imageId: string;
  layers: ImageLayer[];
  volumes: Record<string, Record<string, string>>;
  containers: Record<string, VirtualContainer>;
  buildCount: number;
};

export type DockerAction =
  | { type: 'rebuild_image'; changedFile: 'server.js' | 'package.json' }
  | { type: 'run_container'; id: string; withVolume: boolean; publishPort?: string }
  | { type: 'write_files'; containerId: string }
  | { type: 'stop_container'; id: string }
  | { type: 'start_container'; id: string }
  | { type: 'remove_container'; id: string };

const LIMITS: InputLimits = { maxItems: 10, maxSteps: 80, maxLength: 64, reasonKey: 'f04.err.limitReason' };

function baseLayers(buildNum: number, cacheUntilIndex: number): ImageLayer[] {
  const defs: Array<{ instruction: string; createsFsLayer: boolean }> = [
    { instruction: 'FROM node:22-alpine', createsFsLayer: true },
    { instruction: 'WORKDIR /app', createsFsLayer: false },
    { instruction: 'COPY package.json .', createsFsLayer: true },
    { instruction: 'RUN npm ci', createsFsLayer: true },
    { instruction: 'COPY . .', createsFsLayer: true },
    { instruction: 'CMD ["node","server.js"]', createsFsLayer: false },
  ];
  return defs.map((d, i) => ({
    ...d,
    cached: buildNum > 1 && i <= cacheUntilIndex,
    digest: i <= cacheUntilIndex ? `L${i}-v1` : `L${i}-v${buildNum}`,
  }));
}

function initState(presetId: string): DockerState {
  return {
    presetId,
    imageId: 'img-app-v1',
    layers: baseLayers(1, 5),
    volumes: { datavol: {} },
    containers: {},
    buildCount: 1,
  };
}

export const F04_PRESETS: PresetDef<DockerState, DockerAction>[] = [
  {
    id: 'volume-persistence',
    titleKey: 'f04.preset.volume.title',
    descriptionKey: 'f04.preset.volume.desc',
    seed: 1,
    guidedSteps: [
      { type: 'run_container', id: 'c1', withVolume: true, publishPort: '8080:3000' },
      { type: 'write_files', containerId: 'c1' },
      { type: 'remove_container', id: 'c1' },
      { type: 'run_container', id: 'c2', withVolume: true },
    ],
  },
  { id: 'layer-cache', titleKey: 'f04.preset.cache.title', descriptionKey: 'f04.preset.cache.desc', seed: 2 },
];

export const f04Simulator: Simulator<DockerState, DockerAction> = {
  id: 'F04',
  version: 1,
  limits: LIMITS,
  presets: F04_PRESETS,
  init: (presetId) => initState(presetId),

  validate(state, action): string[] {
    if ((action.type === 'write_files' && !state.containers[action.containerId]) ||
        ((action.type === 'stop_container' || action.type === 'start_container' || action.type === 'remove_container') && !state.containers[action.id])) {
      return ['f04.err.containerNotFound'];
    }
    return [];
  },

  apply(state, action): Step<DockerState> {
    const next = structuredClone(state);
    if (action.type === 'rebuild_image') {
      next.buildCount += 1;
      // server.js only invalidates COPY . . (idx 4); package.json invalidates COPY package.json (idx 2) and RUN npm ci (idx 3)
      const cacheUntil = action.changedFile === 'server.js' ? 3 : 1;
      next.layers = baseLayers(next.buildCount, cacheUntil);
      next.imageId = `img-app-v${next.buildCount}`;
      return {
        id: '',
        index: 0,
        actionLabel: 'f04.act.rebuild',
        before: state,
        after: next,
        changed: ['layers', 'imageId'],
        unchanged: ['volumes', 'containers'],
        explanationKey: 'f04.exp.rebuilt',
        params: { file: action.changedFile, cachedCount: next.layers.filter((l) => l.cached).length },
        highlights: ['container-layers'],
      };
    }

    if (action.type === 'run_container') {
      next.containers[action.id] = {
        id: action.id,
        imageId: next.imageId,
        running: true,
        volumeName: action.withVolume ? 'datavol' : null,
        publishedPort: action.publishPort ?? null,
        writableLayerFiles: {},
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'f04.act.run',
        before: state,
        after: next,
        changed: [`container:${action.id}`],
        unchanged: ['layers'],
        explanationKey: 'f04.exp.containerStarted',
        params: { id: action.id, volume: action.withVolume ? 'datavol' : 'none' },
        highlights: ['container-layers'],
      };
    }

    if (action.type === 'write_files') {
      const c = next.containers[action.containerId]!;
      c.writableLayerFiles['/app/tmp/log.txt'] = 'runtime log (ephemeral)';
      if (c.volumeName) {
        next.volumes[c.volumeName] = { ...next.volumes[c.volumeName], '/data/db.txt': 'persisted db record' };
      } else {
        c.writableLayerFiles['/data/db.txt'] = 'ephemeral db record';
      }
      return {
        id: '',
        index: 0,
        actionLabel: 'f04.act.write',
        before: state,
        after: next,
        changed: ['writableLayerFiles', 'volumes'],
        unchanged: ['layers'],
        explanationKey: 'f04.exp.wroteFiles',
        params: { id: action.containerId },
        highlights: ['volumes'],
        predictionPromptKey: 'f04.pred.afterRemove',
      };
    }

    if (action.type === 'stop_container') {
      next.containers[action.id]!.running = false;
      return {
        id: '',
        index: 0,
        actionLabel: 'f04.act.stop',
        before: state,
        after: next,
        changed: [`container:${action.id}`],
        unchanged: ['volumes', 'layers'],
        explanationKey: 'f04.exp.stopped',
        params: { id: action.id },
        highlights: ['container-layers'],
      };
    }

    if (action.type === 'start_container') {
      next.containers[action.id]!.running = true;
      return {
        id: '',
        index: 0,
        actionLabel: 'f04.act.start',
        before: state,
        after: next,
        changed: [`container:${action.id}`],
        unchanged: ['volumes', 'layers'],
        explanationKey: 'f04.exp.started',
        params: { id: action.id },
        highlights: ['container-layers'],
      };
    }

    // remove_container: writable layer disappears, named volume survives!
    delete next.containers[action.id];
    return {
      id: '',
      index: 0,
      actionLabel: 'f04.act.remove',
      before: state,
      after: next,
      changed: ['containers'],
      unchanged: ['volumes', 'layers'],
      explanationKey: 'f04.exp.removed',
      params: { id: action.id },
      highlights: ['volumes'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'f04-ch-volume-survives') {
      const c1Gone = !state.containers.c1;
      const c2Attached = state.containers.c2?.volumeName === 'datavol';
      const dbSurvived = Boolean(state.volumes.datavol?.['/data/db.txt']);
      return c1Gone && c2Attached && dbSurvived
        ? { passed: true, feedbackKey: 'f04.grade.pass' }
        : { passed: false, feedbackKey: 'f04.grade.fail' };
    }
    if (challengeId === 'f04-ch-layer-cache') {
      const npmCiCached = state.layers[3]?.cached === true && state.layers[4]?.cached === false;
      return npmCiCached
        ? { passed: true, feedbackKey: 'f04.grade.pass' }
        : { passed: false, feedbackKey: 'f04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'f04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      imageId: state.imageId,
      containers: Object.keys(state.containers).length,
      volumeFiles: Object.keys(state.volumes.datavol ?? {}).length,
    };
  },
};
