export type PracticeTimerReading = {
  remainingSeconds: number;
  expired: boolean;
  justExpired: boolean;
};

/** A deadline measures elapsed time even when browser callbacks are delayed. */
export function createPracticeTimer(durationSeconds: number) {
  if (!Number.isFinite(durationSeconds) || durationSeconds < 0)
    throw new RangeError("Practice duration must be a nonnegative number.");

  let remainingMs = durationSeconds * 1000;
  let deadline: number | null = null;
  let expirationReported = false;

  function read(now: number): PracticeTimerReading {
    if (!Number.isFinite(now)) throw new RangeError("Invalid clock time.");
    if (deadline !== null)
      remainingMs = Math.max(0, Math.min(remainingMs, deadline - now));
    const expired = remainingMs === 0;
    const justExpired = expired && !expirationReported;
    if (expired) expirationReported = true;
    return {
      remainingSeconds: Math.ceil(remainingMs / 1000),
      expired,
      justExpired,
    };
  }

  return {
    read,
    resume(now: number) {
      const reading = read(now);
      if (deadline === null && !reading.expired) deadline = now + remainingMs;
      return reading;
    },
    pause(now: number) {
      const reading = read(now);
      deadline = null;
      return reading;
    },
  };
}
