import type { ReactNode } from 'react';
import { Timer } from '../ui/Timer';
import { QuickStats } from '../ui/ScoreCard';
import { useGameStore } from '../../store/useGameStore';

interface GameLayoutProps {
  children: ReactNode;
  title: string;
  showTimer?: boolean;
  showStats?: boolean;
  onBack?: () => void;
}

export function GameLayout({
  children,
  title,
  showTimer = true,
  showStats = true,
  onBack,
}: GameLayoutProps) {
  const {
    status,
    score,
    correctAnswers,
    currentQuestion,
    totalQuestions,
    timeRemaining,
    tickTimer,
  } = useGameStore();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-[#1a1c2c] border-b-4 border-[#566c86]">
        {onBack && (
          <button
            onClick={onBack}
            className="text-[#566c86] hover:text-[#f4f4f4] transition-colors"
          >
            <span className="text-lg">&lt;</span>
          </button>
        )}
        <h1 className="text-sm text-[#73eff7] flex-1 text-center">
          {title}
        </h1>
        <div className="w-6" /> {/* Spacer for balance */}
      </header>

      {/* Timer bar */}
      {showTimer && status === 'playing' && timeRemaining > 0 && (
        <div className="px-4 py-2 bg-[#1a1c2c]/80 border-b-2 border-[#566c86]/50">
          <Timer
            seconds={timeRemaining}
            isRunning={status === 'playing'}
            onTick={tickTimer}
          />
        </div>
      )}

      {/* Stats bar */}
      {showStats && status === 'playing' && (
        <QuickStats
          score={score}
          correctAnswers={correctAnswers}
          currentQuestion={currentQuestion}
          totalQuestions={totalQuestions}
        />
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        {children}
      </main>
    </div>
  );
}

interface GameContainerProps {
  children: ReactNode;
  className?: string;
}

export function GameContainer({ children, className = '' }: GameContainerProps) {
  return (
    <div
      className={`
        w-full
        max-w-md
        mx-auto
        flex
        flex-col
        items-center
        gap-6
        ${className}
      `}
    >
      {children}
    </div>
  );
}
