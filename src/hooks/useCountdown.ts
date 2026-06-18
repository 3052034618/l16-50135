import { useState, useEffect, useRef, useCallback } from 'react';

interface UseCountdownReturn {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  reset: (newInitialSeconds?: number) => void;
}

export function useCountdown(
  initialSeconds: number,
  onComplete?: () => void
): UseCountdownReturn {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (totalSeconds <= 0) return;
    setIsRunning(true);
  }, [totalSeconds]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback((newInitialSeconds?: number) => {
    clearTimer();
    setIsRunning(false);
    setTotalSeconds(newInitialSeconds !== undefined ? newInitialSeconds : initialSeconds);
  }, [clearTimer, initialSeconds]);

  useEffect(() => {
    if (isRunning && totalSeconds > 0) {
      timerRef.current = setInterval(() => {
        setTotalSeconds((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            clearTimer();
            setIsRunning(false);
            onCompleteRef.current?.();
            return 0;
          }
          return next;
        });
      }, 1000);
    }

    return clearTimer;
  }, [isRunning, clearTimer]);

  useEffect(() => {
    return clearTimer;
  }, [clearTimer]);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds,
    isRunning,
    start,
    pause,
    reset,
  };
}

export default useCountdown;
