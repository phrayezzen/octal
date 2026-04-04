import { useState, useEffect, useCallback, useRef } from 'react';
import { GameWrapper } from '../shared/GameWrapper';
import { GameContainer } from '../../components/layout/GameLayout';
import { NumberDisplay } from '../../components/ui/NumberDisplay';
import { PixelButton } from '../../components/ui/PixelButton';
import { FeedbackPopup, ProgressBar } from '../shared/GameResults';
import { useGameStore } from '../../store/useGameStore';
import { useStopwatch } from '../shared/useGameTimer';
import { generateMaybeOctal } from '../../utils/octal';
import { calculateQuestionScore } from '../../utils/scoring';
import { playCorrect, playIncorrect } from '../../utils/sound';
import type { Question, Difficulty } from '../../types/game';

interface SpeedRecognitionProps {
  onBack: () => void;
}

// Flash duration based on difficulty (in ms)
const FLASH_DURATIONS: Record<Difficulty, number> = {
  easy: 2000,
  medium: 1000,
  hard: 500,
};

export function SpeedRecognition({ onBack }: SpeedRecognitionProps) {
  const {
    status,
    currentQuestion,
    totalQuestions,
    difficulty,
    setQuestions,
    getCurrentQuestion,
    answerQuestion,
    addScore,
    nextQuestion,
    finishGame,
  } = useGameStore();

  const [showNumber, setShowNumber] = useState(false);
  const [showChoices, setShowChoices] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [currentValue, setCurrentValue] = useState<string>('');
  const [isValidOctal, setIsValidOctal] = useState(false);

  const stopwatch = useStopwatch();
  const flashTimeoutRef = useRef<number | null>(null);

  // Generate questions when game starts
  useEffect(() => {
    if (status === 'playing' && currentQuestion === 1) {
      const questions: Question[] = Array.from({ length: totalQuestions }, (_, i) => {
        const { value, isValid } = generateMaybeOctal(0.5);
        return {
          id: i + 1,
          prompt: value,
          correctAnswer: isValid ? 'valid' : 'invalid',
        };
      });
      setQuestions(questions);
    }
  }, [status, currentQuestion, totalQuestions, setQuestions]);

  // Show flash for each question
  useEffect(() => {
    const question = getCurrentQuestion();
    if (!question || status !== 'playing') return;

    // Setup new question
    setCurrentValue(question.prompt);
    setIsValidOctal(question.correctAnswer === 'valid');
    setShowNumber(true);
    setShowChoices(false);
    setShowFeedback(false);

    // Hide number after flash duration
    flashTimeoutRef.current = window.setTimeout(() => {
      setShowNumber(false);
      setShowChoices(true);
      stopwatch.start();
    }, FLASH_DURATIONS[difficulty]);

    return () => {
      if (flashTimeoutRef.current) {
        clearTimeout(flashTimeoutRef.current);
      }
    };
  }, [currentQuestion, getCurrentQuestion, status, difficulty, stopwatch]);

  const handleAnswer = useCallback((answer: 'valid' | 'invalid') => {
    const question = getCurrentQuestion();
    if (!question || showFeedback) return;

    const timeToAnswer = stopwatch.stop();
    const isCorrect = answer === question.correctAnswer;

    setLastCorrect(isCorrect);
    setShowFeedback(true);
    setShowChoices(false);

    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    answerQuestion(answer, isCorrect, timeToAnswer);

    if (isCorrect) {
      const points = calculateQuestionScore(true, timeToAnswer, difficulty);
      addScore(points);
    }

    setTimeout(() => {
      setShowFeedback(false);

      if (currentQuestion >= totalQuestions) {
        finishGame();
      } else {
        nextQuestion();
      }
    }, 800);
  }, [
    getCurrentQuestion,
    showFeedback,
    stopwatch,
    answerQuestion,
    addScore,
    difficulty,
    currentQuestion,
    totalQuestions,
    finishGame,
    nextQuestion,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showChoices || showFeedback) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handleAnswer('valid');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handleAnswer('invalid');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showChoices, showFeedback, handleAnswer]);

  return (
    <GameWrapper
      gameId="speed-recognition"
      title="Speed Recognition"
      onBack={onBack}
      questionsPerRound={25}
      timeLimit={0} // No overall time limit
      showTimer={false}
    >
      {status === 'playing' && (
        <GameContainer>
          <ProgressBar current={currentQuestion} total={totalQuestions} />

          <div className="text-center my-8">
            <span className="text-xs text-[#566c86] block mb-2">
              {showNumber ? 'Remember this number!' : 'Is it valid octal?'}
            </span>

            {showNumber && (
              <NumberDisplay size="xl" color="cyan">
                {currentValue}
              </NumberDisplay>
            )}

            {!showNumber && !showChoices && !showFeedback && (
              <div className="text-2xl text-[#566c86]">...</div>
            )}
          </div>

          {showChoices && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm text-[#f4f4f4] mb-4">
                Did the number contain only 0-7?
              </p>
              <div className="flex gap-4">
                <PixelButton
                  variant="success"
                  size="lg"
                  onClick={() => handleAnswer('valid')}
                >
                  Yes (A)
                </PixelButton>
                <PixelButton
                  variant="danger"
                  size="lg"
                  onClick={() => handleAnswer('invalid')}
                >
                  No (D)
                </PixelButton>
              </div>
            </div>
          )}

          <div className="mt-8 text-xs text-[#566c86]">
            <p>Valid octal: digits 0-7 only</p>
            <p>Invalid: contains 8 or 9</p>
          </div>

          <FeedbackPopup
            isCorrect={lastCorrect}
            correctAnswer={isValidOctal ? 'Valid (0-7)' : 'Invalid (has 8 or 9)'}
            show={showFeedback}
          />
        </GameContainer>
      )}
    </GameWrapper>
  );
}
