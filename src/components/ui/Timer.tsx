import { useEffect, useRef } from 'react';

interface TimerProps {
  seconds: number;
  onTick?: () => void;
  isRunning: boolean;
  showWarning?: boolean;
  warningThreshold?: number;
  className?: string;
}

export function Timer({
  seconds,
  onTick,
  isRunning,
  showWarning = true,
  warningThreshold = 10,
  className = '',
}: TimerProps) {
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      tickRef.current = window.setInterval(() => {
        onTick?.();
      }, 1000);
    }

    return () => {
      if (tickRef.current) {
        clearInterval(tickRef.current);
      }
    };
  }, [isRunning, seconds > 0, onTick]);

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const timeString = `${minutes}:${secs.toString().padStart(2, '0')}`;

  const isLow = showWarning && seconds <= warningThreshold && seconds > 0;
  const isVeryLow = showWarning && seconds <= 5 && seconds > 0;

  return (
    <div
      className={`
        font-['Press_Start_2P']
        text-xl
        ${isVeryLow ? 'text-[#b13e53] animate-pulse' : isLow ? 'text-[#ffcd75]' : 'text-[#f4f4f4]'}
        transition-colors
        duration-200
        ${className}
      `}
    >
      <span className="text-[10px] text-[#566c86] mr-2">TIME</span>
      {timeString}
    </div>
  );
}

interface CountdownTimerProps {
  initialSeconds: number;
  onComplete: () => void;
  isRunning: boolean;
  className?: string;
}

export function CountdownTimer({
  initialSeconds,
  onComplete,
  isRunning,
  className = '',
}: CountdownTimerProps) {
  const secondsRef = useRef(initialSeconds);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    secondsRef.current = initialSeconds;
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning) {
      if (tickRef.current) {
        clearInterval(tickRef.current);
      }
      return;
    }

    tickRef.current = window.setInterval(() => {
      secondsRef.current -= 1;
      if (secondsRef.current <= 0) {
        if (tickRef.current) {
          clearInterval(tickRef.current);
        }
        onComplete();
      }
    }, 1000);

    return () => {
      if (tickRef.current) {
        clearInterval(tickRef.current);
      }
    };
  }, [isRunning, onComplete]);

  return (
    <div
      className={`
        font-['Press_Start_2P']
        text-4xl
        text-[#73eff7]
        ${className}
      `}
    >
      {secondsRef.current}
    </div>
  );
}
