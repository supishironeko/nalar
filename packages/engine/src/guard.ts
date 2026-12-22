export class SimulationCancelledError extends Error {
  constructor(message = 'Simulation cancelled') {
    super(message);
    this.name = 'SimulationCancelledError';
  }
}

export class OperationLimitError extends Error {
  readonly limit: number;
  constructor(limit: number) {
    super(`Operation budget exceeded (${limit})`);
    this.name = 'OperationLimitError';
    this.limit = limit;
  }
}

export type ExecutionGuard = {
  /** Increments operation count and throws if cancelled or over budget. */
  tick(cost?: number): void;
  readonly count: number;
  readonly limit: number;
  readonly cancelled: boolean;
};

export function createExecutionGuard(limit: number, signal?: AbortSignal): ExecutionGuard {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('Execution limit must be a positive integer');
  }
  let count = 0;

  return {
    tick(cost = 1): void {
      if (signal?.aborted) throw new SimulationCancelledError();
      count += cost;
      if (count > limit) throw new OperationLimitError(limit);
    },
    get count() {
      return count;
    },
    get limit() {
      return limit;
    },
    get cancelled() {
      return Boolean(signal?.aborted);
    },
  };
}
