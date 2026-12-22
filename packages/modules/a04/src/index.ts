import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type LinkedListNode = {
  id: string;
  value: number;
  nextId: string | null;
  prevId: string | null;
};

export type LinkedListState = {
  presetId: string;
  variant: 'singly' | 'doubly';
  nodes: LinkedListNode[];
  headId: string | null;
  tailId: string | null;
  lastTraversed: number[];
  nextIdSeq: number;
};

export type LinkedListAction =
  | { type: 'insert_head'; value: number }
  | { type: 'insert_tail'; value: number }
  | { type: 'insert_after'; targetValue: number; value: number }
  | { type: 'delete_head' }
  | { type: 'delete_tail' }
  | { type: 'delete_value'; value: number }
  | { type: 'traverse' };

const LIMITS: InputLimits = { maxItems: 12, maxSteps: 100, maxLength: 32, reasonKey: 'a04.err.limitReason' };

function linkNodes(values: number[], variant: 'singly' | 'doubly'): Pick<LinkedListState, 'nodes' | 'headId' | 'tailId' | 'nextIdSeq'> {
  const nodes: LinkedListNode[] = values.map((v, i) => ({
    id: `n${i + 1}`,
    value: v,
    nextId: i < values.length - 1 ? `n${i + 2}` : null,
    prevId: variant === 'doubly' && i > 0 ? `n${i}` : null,
  }));
  return {
    nodes,
    headId: nodes[0]?.id ?? null,
    tailId: nodes.at(-1)?.id ?? null,
    nextIdSeq: values.length + 1,
  };
}

function relink(nodes: LinkedListNode[], variant: 'singly' | 'doubly'): { nodes: LinkedListNode[]; headId: string | null; tailId: string | null } {
  const updated = nodes.map((n, i) => ({
    ...n,
    nextId: i < nodes.length - 1 ? nodes[i + 1]!.id : null,
    prevId: variant === 'doubly' && i > 0 ? nodes[i - 1]!.id : null,
  }));
  return { nodes: updated, headId: updated[0]?.id ?? null, tailId: updated.at(-1)?.id ?? null };
}

function buildPreset(presetId: string): LinkedListState {
  if (presetId === 'single-node') {
    return { presetId, variant: 'singly', ...linkNodes([7], 'singly'), lastTraversed: [] };
  }
  if (presetId === 'doubly-list') {
    return { presetId, variant: 'doubly', ...linkNodes([10, 20, 30], 'doubly'), lastTraversed: [] };
  }
  return { presetId: 'three-nodes', variant: 'singly', ...linkNodes([10, 20, 30], 'singly'), lastTraversed: [] };
}

export const A04_PRESETS: PresetDef<LinkedListState, LinkedListAction>[] = [
  {
    id: 'three-nodes',
    titleKey: 'a04.preset.threeNodes.title',
    descriptionKey: 'a04.preset.threeNodes.desc',
    seed: 1,
    guidedSteps: [{ type: 'insert_after', targetValue: 20, value: 25 }, { type: 'delete_head' }],
  },
  { id: 'single-node', titleKey: 'a04.preset.singleNode.title', descriptionKey: 'a04.preset.singleNode.desc', seed: 2 },
  { id: 'doubly-list', titleKey: 'a04.preset.doublyList.title', descriptionKey: 'a04.preset.doublyList.desc', seed: 3 },
];

export const a04Simulator: Simulator<LinkedListState, LinkedListAction> = {
  id: 'A04',
  version: 1,
  limits: LIMITS,
  presets: A04_PRESETS,
  init: (presetId) => buildPreset(presetId),

  validate(state, action): string[] {
    if ((action.type === 'insert_head' || action.type === 'insert_tail' || action.type === 'insert_after') && state.nodes.length >= LIMITS.maxItems) {
      return ['a04.err.limitReason'];
    }
    if ((action.type === 'delete_head' || action.type === 'delete_tail' || action.type === 'delete_value') && state.nodes.length === 0) {
      return ['a04.err.emptyList'];
    }
    if (action.type === 'insert_after' && !state.nodes.some((n) => n.value === action.targetValue)) {
      return ['a04.err.notFound'];
    }
    if (action.type === 'delete_value' && !state.nodes.some((n) => n.value === action.value)) {
      return ['a04.err.notFound'];
    }
    return [];
  },

  apply(state, action): Step<LinkedListState> {
    const next = structuredClone(state);
    if (action.type === 'traverse') {
      next.lastTraversed = next.nodes.map((n) => n.value);
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.traverse',
        before: state,
        after: next,
        changed: ['lastTraversed'],
        unchanged: ['nodes', 'headId', 'tailId'],
        explanationKey: 'a04.exp.traverse',
        params: { count: next.nodes.length },
        highlights: ['linked-nodes'],
      };
    }

    if (action.type === 'insert_head') {
      const node: LinkedListNode = { id: `n${next.nextIdSeq++}`, value: action.value, nextId: null, prevId: null };
      Object.assign(next, relink([node, ...next.nodes], next.variant));
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.insertHead',
        before: state,
        after: next,
        changed: ['headId', 'nodes'],
        unchanged: ['tailId'],
        explanationKey: 'a04.exp.insert',
        params: { value: action.value },
        highlights: [node.id],
      };
    }

    if (action.type === 'insert_tail') {
      const node: LinkedListNode = { id: `n${next.nextIdSeq++}`, value: action.value, nextId: null, prevId: null };
      Object.assign(next, relink([...next.nodes, node], next.variant));
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.insertTail',
        before: state,
        after: next,
        changed: ['tailId', 'nodes'],
        unchanged: ['headId'],
        explanationKey: 'a04.exp.insert',
        params: { value: action.value },
        highlights: [node.id],
      };
    }

    if (action.type === 'insert_after') {
      const idx = next.nodes.findIndex((n) => n.value === action.targetValue);
      const node: LinkedListNode = { id: `n${next.nextIdSeq++}`, value: action.value, nextId: null, prevId: null };
      const arr = [...next.nodes.slice(0, idx + 1), node, ...next.nodes.slice(idx + 1)];
      Object.assign(next, relink(arr, next.variant));
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.insertAfter',
        before: state,
        after: next,
        changed: ['nodes'],
        unchanged: ['headId'],
        explanationKey: 'a04.exp.insertAfter',
        params: { value: action.value, target: action.targetValue },
        highlights: [node.id],
        predictionPromptKey: 'a04.pred.pointerRewire',
      };
    }

    if (action.type === 'delete_head') {
      const removed = next.nodes[0]!;
      Object.assign(next, relink(next.nodes.slice(1), next.variant));
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.deleteHead',
        before: state,
        after: next,
        changed: ['headId', 'nodes'],
        unchanged: [],
        explanationKey: 'a04.exp.delete',
        params: { value: removed.value },
        highlights: ['head'],
      };
    }

    if (action.type === 'delete_tail') {
      const removed = next.nodes.at(-1)!;
      Object.assign(next, relink(next.nodes.slice(0, -1), next.variant));
      return {
        id: '',
        index: 0,
        actionLabel: 'a04.act.deleteTail',
        before: state,
        after: next,
        changed: ['tailId', 'nodes'],
        unchanged: [],
        explanationKey: 'a04.exp.delete',
        params: { value: removed.value },
        highlights: ['tail'],
      };
    }

    // delete_value
    const idx = next.nodes.findIndex((n) => n.value === action.value);
    const arr = [...next.nodes.slice(0, idx), ...next.nodes.slice(idx + 1)];
    Object.assign(next, relink(arr, next.variant));
    return {
      id: '',
      index: 0,
      actionLabel: 'a04.act.deleteValue',
      before: state,
      after: next,
      changed: ['nodes'],
      unchanged: [],
      explanationKey: 'a04.exp.delete',
      params: { value: action.value },
      highlights: ['linked-nodes'],
    };
  },

  grade(state, challengeId): GradeResult {
    const vals = state.nodes.map((n) => n.value);
    if (challengeId === 'a04-ch-insert-middle') {
      const ok = vals.join(',') === '10,20,25,30';
      return ok ? { passed: true, feedbackKey: 'a04.grade.pass' } : { passed: false, feedbackKey: 'a04.grade.fail' };
    }
    if (challengeId === 'a04-ch-single-delete') {
      const ok = state.nodes.length === 0 && state.headId === null && state.tailId === null;
      return ok ? { passed: true, feedbackKey: 'a04.grade.pass' } : { passed: false, feedbackKey: 'a04.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a04.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      variant: state.variant,
      size: state.nodes.length,
      head: state.nodes[0]?.value ?? 'null',
      tail: state.nodes.at(-1)?.value ?? 'null',
      values: state.nodes.map((n) => n.value).join(' -> ') || 'empty',
    };
  },
};
