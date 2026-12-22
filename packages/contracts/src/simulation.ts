import type { MessageParams } from './locale.ts';
import type { ModuleContent } from './content.ts';
import type { ModuleId } from './modules.ts';

/**
 * One visible cause and effect. `before` and `after` are immutable snapshots: `apply` must
 * return a new state and leave its input untouched, or stepping back will show wrong data.
 */
export type Step<S> = {
  id: string;
  /** Zero-based position in the history. */
  index: number;
  /** Message key of the action the learner took. */
  actionLabel: string;
  before: S;
  after: S;
  /** State paths that differ, e.g. `index.html@staging`. */
  changed: string[];
  /** State paths worth pointing out because they stayed the same. */
  unchanged: string[];
  explanationKey: string;
  params: MessageParams;
  /** Renderer element IDs to emphasise. */
  highlights: string[];
  /** One-based line in `ModuleContent.pseudocode`. */
  pseudocodeLine?: number;
  phase?: string;
  /** When present, the UI asks for a prediction before revealing this step. */
  predictionPromptKey?: string;
  /** True when the action belongs to the simulator and has no equivalent in the real system. */
  isSimulatorControl?: boolean;
};

export type GradeResult = {
  passed: boolean;
  feedbackKey: string;
  params?: MessageParams;
  /** Message keys, one per criterion that is not met yet. */
  details?: string[];
};

export type PresetDef<S, A> = {
  id: string;
  titleKey: string;
  descriptionKey: string;
  seed: number;
  initialState?: S;
  /** Present on the guided demo. */
  guidedSteps?: A[];
};

export type InputLimits = {
  maxItems: number;
  maxSteps: number;
  /** Longest free-text input, in UTF-16 code units. */
  maxLength: number;
  /** Message key that tells the learner why the limit exists. */
  reasonKey: string;
};

/**
 * A pure, deterministic simulation engine. No DOM, clock, network or `Math.random`:
 * the same preset, seed and actions always produce the same steps.
 */
export type Simulator<S, A> = {
  id: ModuleId;
  /** Increase when saved parameters or step meaning change. */
  version: number;
  limits: InputLimits;
  presets: PresetDef<S, A>[];
  init(presetId: string, seed: number): S;
  /** Message keys for every problem. An empty array means `apply` may be called. */
  validate(state: S, action: A): string[];
  apply(state: S, action: A): Step<S>;
  /** Judges the final state, never the exact sequence of actions. */
  grade(state: S, challengeId: string): GradeResult;
  /** Text equivalent of the canvas for tables and screen readers. */
  summarizeState(state: S): Record<string, string | number>;
  /** Shareable parameters only: never free text, code or personal data. */
  serializeParams?(state: S): Record<string, string>;
  /** Input comes from a URL, so treat it as untrusted. Returns null when invalid. */
  deserializeParams?(params: Record<string, string>): S | null;
};

/** What `packages/modules/<id>` and `packages/content/<id>` provide together, loaded on demand. */
export type ModuleBundle<S, A> = {
  simulator: Simulator<S, A>;
  content: ModuleContent;
};
export type ModuleLoader<S, A> = () => Promise<ModuleBundle<S, A>>;

export function isSeed(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff;
}
