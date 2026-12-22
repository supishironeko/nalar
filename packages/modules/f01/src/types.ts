export type GitCommit = {
  id: string;
  parents: string[];
  message: string;
  files: Record<string, string>;
  order: number;
};

export type GitHead =
  | { type: 'branch'; name: string }
  | { type: 'detached'; commitId: string };

export type ConflictFile = {
  path: string;
  base: string;
  ours: string;
  theirs: string;
  oursLabel: string;
  theirsLabel: string;
};

export type MergeState = {
  targetBranch: string;
  targetCommitId: string;
  conflicts: Record<string, ConflictFile>;
};

export type RebaseState = {
  ontoBranch: string;
  ontoCommitId: string;
  originalBranch: string;
  originalHead: string;
  remainingCommitIds: string[];
  replayedHead: string;
  conflicts: Record<string, ConflictFile>;
};

export type TerminalEntry = {
  command: string;
  output: string;
  isError: boolean;
};

export type GitRemote = {
  name: string;
  configured: boolean;
  branches: Record<string, string>;
  commits: Record<string, GitCommit>;
};

export type GitState = {
  initialized: boolean;
  presetId: string;
  workingTree: Record<string, string>;
  staging: Record<string, string>;
  commits: Record<string, GitCommit>;
  branches: Record<string, string | null>;
  head: GitHead;
  remote: GitRemote;
  remoteTracking: Record<string, string>;
  mergeState: MergeState | null;
  rebaseState: RebaseState | null;
  selectedFile: string | null;
  terminalHistory: TerminalEntry[];
  nextCommitSeq: number;
};

export type GitAction =
  | { type: 'command'; raw: string }
  | { type: 'edit_file'; path: string; content: string }
  | { type: 'create_file'; path: string; content: string }
  | { type: 'delete_file'; path: string }
  | { type: 'resolve_conflict'; path: string; content: string };

export type FileDiffLine = {
  kind: 'context' | 'add' | 'remove';
  text: string;
};

export type FileDiff = {
  path: string;
  status: 'added' | 'modified' | 'deleted';
  lines: FileDiffLine[];
};

export type GitFileStatus = {
  path: string;
  staged: 'added' | 'modified' | 'deleted' | 'unchanged';
  unstaged: 'untracked' | 'modified' | 'deleted' | 'unchanged';
  conflicted: boolean;
};
