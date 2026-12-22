/**
 * Cancellable playback controller so route changes never leave dangling timers.
 */
export type PlaybackController = {
  start(onTick: () => boolean): void;
  pause(): void;
  setIntervalMs(ms: number): void;
  dispose(): void;
  readonly isPlaying: boolean;
  readonly intervalMs: number;
};

export function createPlaybackController(initialIntervalMs = 700): PlaybackController {
  let intervalMs = Math.max(50, Math.min(5000, Math.round(initialIntervalMs)));
  let timer: ReturnType<typeof setTimeout> | null = null;
  let playing = false;
  let disposed = false;
  let activeTick: (() => boolean) | null = null;

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function scheduleNext(): void {
    if (!playing || disposed || !activeTick) return;
    clearTimer();
    timer = setTimeout(() => {
      timer = null;
      if (!playing || disposed || !activeTick) return;
      const shouldContinue = activeTick();
      if (shouldContinue && playing && !disposed) {
        scheduleNext();
      } else {
        playing = false;
      }
    }, intervalMs);
  }

  function start(onTick: () => boolean): void {
    if (disposed) return;
    activeTick = onTick;
    playing = true;
    scheduleNext();
  }

  function pause(): void {
    playing = false;
    clearTimer();
  }

  function setIntervalMs(ms: number): void {
    intervalMs = Math.max(50, Math.min(5000, Math.round(ms)));
    if (playing && !disposed) {
      scheduleNext();
    }
  }

  function dispose(): void {
    disposed = true;
    playing = false;
    activeTick = null;
    clearTimer();
  }

  return {
    start,
    pause,
    setIntervalMs,
    dispose,
    get isPlaying() {
      return playing;
    },
    get intervalMs() {
      return intervalMs;
    },
  };
}
