import { type ReactNode, useState, useEffect, useRef } from 'react';
import { GameLayout } from '../../components/layout/GameLayout';
import { PixelButton } from '../../components/ui/PixelButton';
import { ScoreCard } from '../../components/ui/ScoreCard';
import { useGameStore } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import type { GameId, GameResult, Difficulty } from '../../types/game';

interface GameWrapperProps {
  gameId: GameId;
  title: string;
  children: ReactNode;
  onBack: () => void;
  questionsPerRound?: number;
  timeLimit?: number;
  showTimer?: boolean;
}

export function GameWrapper({
  gameId,
  title,
  children,
  onBack,
  questionsPerRound = 20,
  timeLimit = 120,
  showTimer = true,
}: GameWrapperProps) {
  const {
    status,
    score,
    correctAnswers,
    totalQuestions,
    timeSpent,
    difficulty,
    setGame,
    setDifficulty,
    startGame,
    resetGame,
  } = useGameStore();

  const { recordGameResult } = useProgressStore();

  const [difficultySelected, setDifficultySelected] = useState(false);
  const hasRecordedRef = useRef(false);

  // Record result when game finishes (as effect, not during render)
  useEffect(() => {
    if (status === 'finished' && !hasRecordedRef.current) {
      if (score > 0 || correctAnswers > 0) {
        const result: GameResult = {
          gameId,
          score,
          totalQuestions,
          correctAnswers,
          timeSpent,
          timestamp: Date.now(),
          difficulty,
        };
        recordGameResult(result);
        hasRecordedRef.current = true;
      }
    }
  }, [status, gameId, score, totalQuestions, correctAnswers, timeSpent, difficulty, recordGameResult]);

  // Reset the ref when game resets
  useEffect(() => {
    if (status === 'idle') {
      hasRecordedRef.current = false;
    }
  }, [status]);

  const handleStart = () => {
    setGame(gameId);
    startGame(questionsPerRound, timeLimit);
    setDifficultySelected(true);
  };

  const handleSelectDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
  };

  const handlePlayAgain = () => {
    resetGame();
    setDifficultySelected(false);
  };

  const handleHome = () => {
    resetGame();
    onBack();
  };

  // Calculate max possible score
  const maxPossibleScore = questionsPerRound * (
    difficulty === 'hard' ? 300 : difficulty === 'medium' ? 225 : 150
  );

  // Pre-game difficulty selection screen
  if (status === 'idle' && !difficultySelected) {
    return (
      <GameLayout title={title} showTimer={false} showStats={false} onBack={onBack}>
        <div className="flex flex-col items-center gap-8">
          <h2 className="text-lg text-[#ffcd75]">{title}</h2>

          <div className="text-center text-sm text-[#f4f4f4] max-w-xs">
            <p>Select difficulty to begin</p>
          </div>

          <div className="flex flex-col gap-4">
            <PixelButton
              variant={difficulty === 'easy' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => handleSelectDifficulty('easy')}
              className="min-w-[200px]"
            >
              Easy
            </PixelButton>
            <PixelButton
              variant={difficulty === 'medium' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => handleSelectDifficulty('medium')}
              className="min-w-[200px]"
            >
              Medium
            </PixelButton>
            <PixelButton
              variant={difficulty === 'hard' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => handleSelectDifficulty('hard')}
              className="min-w-[200px]"
            >
              Hard
            </PixelButton>
          </div>

          <div className="text-xs text-[#566c86] text-center">
            {difficulty === 'easy' && 'Numbers 0-63 (up to 77₈)'}
            {difficulty === 'medium' && 'Numbers 64-511 (100₈-777₈)'}
            {difficulty === 'hard' && 'Numbers 512-4095 (1000₈-7777₈)'}
          </div>

          <PixelButton variant="primary" size="lg" onClick={handleStart}>
            Start Game
          </PixelButton>
        </div>
      </GameLayout>
    );
  }

  // Results screen
  if (status === 'finished') {
    const result: GameResult = {
      gameId,
      score,
      totalQuestions,
      correctAnswers,
      timeSpent,
      timestamp: Date.now(),
      difficulty,
    };

    return (
      <GameLayout title={title} showTimer={false} showStats={false}>
        <ScoreCard
          result={result}
          maxPossibleScore={maxPossibleScore}
          onPlayAgain={handlePlayAgain}
          onHome={handleHome}
        />
      </GameLayout>
    );
  }

  // Active game
  return (
    <GameLayout title={title} showTimer={showTimer} onBack={handleHome}>
      {children}
    </GameLayout>
  );
}
