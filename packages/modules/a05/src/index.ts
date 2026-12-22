import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type TreeMode = 'binary-tree' | 'bst' | 'avl';

export type TreeNode = {
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
  height: number;
};

export type TreeState = {
  presetId: string;
  mode: TreeMode;
  root: TreeNode | null;
  lastRotation: 'none' | 'LL' | 'RR' | 'LR' | 'RL';
  rotationCount: number;
  lastTraversal: { kind: 'inorder' | 'preorder' | 'postorder' | 'levelorder'; values: number[] } | null;
  nodeCount: number;
};

export type TreeAction =
  | { type: 'insert'; value: number }
  | { type: 'delete'; value: number }
  | { type: 'traverse'; kind: 'inorder' | 'preorder' | 'postorder' | 'levelorder' }
  | { type: 'set_mode'; mode: TreeMode };

const LIMITS: InputLimits = { maxItems: 31, maxSteps: 120, maxLength: 32, reasonKey: 'a05.err.limitReason' };

export const treeHeight = (n: TreeNode | null): number => (n ? n.height : 0);
const balanceFactor = (n: TreeNode | null): number => (n ? treeHeight(n.left) - treeHeight(n.right) : 0);
const updateHeight = (n: TreeNode): TreeNode => ({
  ...n,
  height: 1 + Math.max(treeHeight(n.left), treeHeight(n.right)),
});

function rotateRight(y: TreeNode): TreeNode {
  const x = y.left!;
  const t2 = x.right;
  const newY = updateHeight({ ...y, left: t2 });
  return updateHeight({ ...x, right: newY });
}

function rotateLeft(x: TreeNode): TreeNode {
  const y = x.right!;
  const t2 = y.left;
  const newX = updateHeight({ ...x, right: t2 });
  return updateHeight({ ...y, left: newX });
}

export function containsValue(root: TreeNode | null, value: number): boolean {
  if (!root) return false;
  if (root.value === value) return true;
  return containsValue(root.left, value) || containsValue(root.right, value);
}

function insertLevelOrder(root: TreeNode | null, value: number): TreeNode {
  const fresh: TreeNode = { value, left: null, right: null, height: 1 };
  if (!root) return fresh;
  const cloned = structuredClone(root);
  const queue: TreeNode[] = [cloned];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (!cur.left) {
      cur.left = fresh;
      break;
    }
    queue.push(cur.left);
    if (!cur.right) {
      cur.right = fresh;
      break;
    }
    queue.push(cur.right);
  }
  const recompute = (n: TreeNode | null): TreeNode | null =>
    n ? updateHeight({ ...n, left: recompute(n.left), right: recompute(n.right) }) : null;
  return recompute(cloned)!;
}

function insertBstOrAvl(
  node: TreeNode | null,
  value: number,
  avl: boolean,
  rotRef: { rot: TreeState['lastRotation'] },
): TreeNode {
  if (!node) return { value, left: null, right: null, height: 1 };
  let cur: TreeNode;
  if (value < node.value) {
    cur = updateHeight({ ...node, left: insertBstOrAvl(node.left, value, avl, rotRef) });
  } else {
    cur = updateHeight({ ...node, right: insertBstOrAvl(node.right, value, avl, rotRef) });
  }
  if (!avl) return cur;

  const bf = balanceFactor(cur);
  if (bf > 1 && cur.left) {
    if (value < cur.left.value) {
      rotRef.rot = 'LL';
      return rotateRight(cur);
    }
    rotRef.rot = 'LR';
    return rotateRight(updateHeight({ ...cur, left: rotateLeft(cur.left) }));
  }
  if (bf < -1 && cur.right) {
    if (value > cur.right.value) {
      rotRef.rot = 'RR';
      return rotateLeft(cur);
    }
    rotRef.rot = 'RL';
    return rotateLeft(updateHeight({ ...cur, right: rotateRight(cur.right) }));
  }
  return cur;
}

function minNode(node: TreeNode): TreeNode {
  let cur = node;
  while (cur.left) cur = cur.left;
  return cur;
}

function deleteBstOrAvl(node: TreeNode | null, value: number, avl: boolean): TreeNode | null {
  if (!node) return null;
  let cur: TreeNode | null = node;
  if (value < node.value) {
    cur = updateHeight({ ...node, left: deleteBstOrAvl(node.left, value, avl) });
  } else if (value > node.value) {
    cur = updateHeight({ ...node, right: deleteBstOrAvl(node.right, value, avl) });
  } else {
    if (!node.left) return node.right;
    if (!node.right) return node.left;
    const succ = minNode(node.right);
    cur = updateHeight({
      ...node,
      value: succ.value,
      right: deleteBstOrAvl(node.right, succ.value, avl),
    });
  }
  if (!avl || !cur) return cur;

  const bf = balanceFactor(cur);
  if (bf > 1 && cur.left) {
    if (balanceFactor(cur.left) >= 0) return rotateRight(cur);
    return rotateRight(updateHeight({ ...cur, left: rotateLeft(cur.left) }));
  }
  if (bf < -1 && cur.right) {
    if (balanceFactor(cur.right) <= 0) return rotateLeft(cur);
    return rotateLeft(updateHeight({ ...cur, right: rotateRight(cur.right) }));
  }
  return cur;
}

export function traverseTree(root: TreeNode | null, kind: 'inorder' | 'preorder' | 'postorder' | 'levelorder'): number[] {
  const out: number[] = [];
  if (!root) return out;
  if (kind === 'levelorder') {
    const q: TreeNode[] = [root];
    while (q.length > 0) {
      const n = q.shift()!;
      out.push(n.value);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
    return out;
  }
  const walk = (n: TreeNode | null) => {
    if (!n) return;
    if (kind === 'preorder') out.push(n.value);
    walk(n.left);
    if (kind === 'inorder') out.push(n.value);
    walk(n.right);
    if (kind === 'postorder') out.push(n.value);
  };
  walk(root);
  return out;
}

function countNodes(root: TreeNode | null): number {
  return root ? 1 + countNodes(root.left) + countNodes(root.right) : 0;
}

function buildFromValues(presetId: string, mode: TreeMode, values: number[]): TreeState {
  let root: TreeNode | null = null;
  let rotationCount = 0;
  let lastRotation: TreeState['lastRotation'] = 'none';
  for (const v of values) {
    const rotRef: { rot: TreeState['lastRotation'] } = { rot: 'none' };
    root = mode === 'binary-tree' ? insertLevelOrder(root, v) : insertBstOrAvl(root, v, mode === 'avl', rotRef);
    if (rotRef.rot !== 'none') {
      rotationCount += 1;
      lastRotation = rotRef.rot;
    }
  }
  return {
    presetId,
    mode,
    root,
    lastRotation,
    rotationCount,
    lastTraversal: null,
    nodeCount: countNodes(root),
  };
}

export const A05_PRESETS: PresetDef<TreeState, TreeAction>[] = [
  {
    id: 'avl-empty',
    titleKey: 'a05.preset.avlEmpty.title',
    descriptionKey: 'a05.preset.avlEmpty.desc',
    seed: 1,
    guidedSteps: [{ type: 'insert', value: 30 }, { type: 'insert', value: 20 }, { type: 'insert', value: 10 }],
  },
  { id: 'bst-balanced', titleKey: 'a05.preset.bstBalanced.title', descriptionKey: 'a05.preset.bstBalanced.desc', seed: 2 },
  { id: 'bst-skewed', titleKey: 'a05.preset.bstSkewed.title', descriptionKey: 'a05.preset.bstSkewed.desc', seed: 3 },
];

export const a05Simulator: Simulator<TreeState, TreeAction> = {
  id: 'A05',
  version: 1,
  limits: LIMITS,
  presets: A05_PRESETS,

  init(presetId): TreeState {
    if (presetId === 'bst-balanced') return buildFromValues(presetId, 'bst', [50, 30, 70, 20, 40, 60, 80]);
    if (presetId === 'bst-skewed') return buildFromValues(presetId, 'bst', [30, 20, 10]);
    return buildFromValues('avl-empty', 'avl', []);
  },

  validate(state, action): string[] {
    if (action.type === 'insert') {
      if (!Number.isInteger(action.value)) return ['a05.err.invalidValue'];
      if (state.nodeCount >= LIMITS.maxItems) return ['a05.err.limitReason'];
      if (containsValue(state.root, action.value)) return ['a05.err.duplicate'];
    }
    if (action.type === 'delete') {
      if (!containsValue(state.root, action.value)) return ['a05.err.notFound'];
    }
    return [];
  },

  apply(state, action): Step<TreeState> {
    if (action.type === 'set_mode') {
      const after = buildFromValues(state.presetId, action.mode, []);
      return {
        id: '',
        index: 0,
        actionLabel: 'a05.act.setMode',
        before: state,
        after,
        changed: ['mode', 'root'],
        unchanged: [],
        explanationKey: 'a05.exp.setMode',
        params: { mode: action.mode },
        highlights: ['tree'],
        isSimulatorControl: true,
      };
    }

    if (action.type === 'traverse') {
      const values = traverseTree(state.root, action.kind);
      const after: TreeState = { ...state, lastTraversal: { kind: action.kind, values } };
      return {
        id: '',
        index: 0,
        actionLabel: 'a05.act.traverse',
        before: state,
        after,
        changed: ['lastTraversal'],
        unchanged: ['root'],
        explanationKey: 'a05.exp.traverse',
        params: { kind: action.kind, order: values.join(', ') },
        highlights: ['tree'],
      };
    }

    if (action.type === 'insert') {
      const rotRef: { rot: TreeState['lastRotation'] } = { rot: 'none' };
      const root =
        state.mode === 'binary-tree'
          ? insertLevelOrder(state.root, action.value)
          : insertBstOrAvl(state.root, action.value, state.mode === 'avl', rotRef);
      const after: TreeState = {
        ...state,
        root,
        lastRotation: rotRef.rot,
        rotationCount: state.rotationCount + (rotRef.rot !== 'none' ? 1 : 0),
        nodeCount: countNodes(root),
      };
      return {
        id: '',
        index: 0,
        actionLabel: 'a05.act.insert',
        before: state,
        after,
        changed: rotRef.rot !== 'none' ? ['root', 'rotation'] : ['root'],
        unchanged: ['mode'],
        explanationKey: rotRef.rot !== 'none' ? 'a05.exp.rotate' : 'a05.exp.insert',
        params: { value: action.value, rotation: rotRef.rot, root: root.value },
        highlights: ['tree'],
        predictionPromptKey: rotRef.rot !== 'none' ? 'a05.pred.avlRoot' : undefined,
      };
    }

    // delete
    const root = deleteBstOrAvl(state.root, action.value, state.mode === 'avl');
    const after: TreeState = { ...state, root, lastRotation: 'none', nodeCount: countNodes(root) };
    return {
      id: '',
      index: 0,
      actionLabel: 'a05.act.delete',
      before: state,
      after,
      changed: ['root'],
      unchanged: ['mode'],
      explanationKey: 'a05.exp.delete',
      params: { value: action.value },
      highlights: ['tree'],
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'a05-ch-avl-ll') {
      const pre = traverseTree(state.root, 'preorder');
      const ok = state.mode === 'avl' && state.root?.value === 20 && pre.join(',') === '20,10,30';
      return ok ? { passed: true, feedbackKey: 'a05.grade.pass' } : { passed: false, feedbackKey: 'a05.grade.fail' };
    }
    if (challengeId === 'a05-ch-delete-two-children') {
      const inorder = traverseTree(state.root, 'inorder');
      const ok = state.root?.value === 60 && inorder.join(',') === '20,30,40,60,70,80';
      return ok ? { passed: true, feedbackKey: 'a05.grade.pass' } : { passed: false, feedbackKey: 'a05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'a05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      mode: state.mode,
      root: state.root?.value ?? 'empty',
      height: treeHeight(state.root),
      nodeCount: state.nodeCount,
      lastRotation: state.lastRotation,
    };
  },
};
