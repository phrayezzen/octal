import { useEffect, useRef, useCallback, useMemo } from 'react';

interface UseGameTimerOptions {
  initialTime: number;
  onTick?: (timeRemaining: number) => void;
  onComplete?: () => void;
  autoStart?: boolean;
}

interface UseGameTimerReturn {
  timeRemaining: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: (newTime?: number) => void;
  getElapsed: () => number;
}

export function useGameTimer({
  initialTime,
  onTick,
  onComplete,
  autoStart = false,
}: UseGameTimerOptions): UseGameTimerReturn {
  const timeRef = useRef(initialTime);
  const isRunningRef = useRef(autoStart);
  const intervalRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    if (!isRunningRef.current) return;

    timeRef.current -= 1;
    elapsedRef.current += 1;

    onTick?.(timeRef.current);

    if (timeRef.current <= 0) {
      clearTimer();
      isRunningRef.current = false;
      onComplete?.();
    }
  }, [onTick, onComplete, clearTimer]);

  const start = useCallback(() => {
    if (isRunningRef.current) return;

    isRunningRef.current = true;
    startTimeRef.current = Date.now();

    intervalRef.current = window.setInterval(tick, 1000);
  }, [tick]);

  const pause = useCallback(() => {
    if (!isRunningRef.current) return;

    isRunningRef.current = false;
    clearTimer();
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (isRunningRef.current) return;

    start();
  }, [start]);

  const reset = useCallback((newTime?: number) => {
    clearTimer();
    timeRef.current = newTime ?? initialTime;
    isRunningRef.current = false;
    elapsedRef.current = 0;
    startTimeRef.current = null;
  }, [initialTime, clearTimer]);

  const getElapsed = useCallback(() => {
    return elapsedRef.current;
  }, []);

  useEffect(() => {
    if (autoStart) {
      start();
    }

    return () => {
      clearTimer();
    };
  }, [autoStart, start, clearTimer]);

  return {
    timeRemaining: timeRef.current,
    isRunning: isRunningRef.current,
    start,
    pause,
    resume,
    reset,
    getElapsed,
  };
}

// Simple stopwatch for measuring question answer time
export function useStopwatch() {
  const startTimeRef = useRef<number | null>(null);

  const start = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const stop = useCallback((): number => {
    if (!startTimeRef.current) return 0;
    const elapsed = (Date.now() - startTimeRef.current) / 1000;
    startTimeRef.current = null;
    return elapsed;
  }, []);

  const reset = useCallback(() => {
    startTimeRef.current = null;
  }, []);

  const getElapsed = useCallback((): number => {
    if (!startTimeRef.current) return 0;
    return (Date.now() - startTimeRef.current) / 1000;
  }, []);

  return useMemo(
    () => ({ start, stop, reset, getElapsed }),
    [start, stop, reset, getElapsed]
  );
}
