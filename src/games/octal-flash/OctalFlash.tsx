import { useState, useEffect, useCallback } from 'react';
import { GameWrapper } from '../shared/GameWrapper';
import { GameContainer } from '../../components/layout/GameLayout';
import { NumberDisplay } from '../../components/ui/NumberDisplay';
import { NumPad, InputDisplay } from '../../components/ui/NumPad';
import { FeedbackPopup, ProgressBar } from '../shared/GameResults';
import { useGameStore } from '../../store/useGameStore';
import { useStopwatch } from '../shared/useGameTimer';
import {
  randomDecimalForDifficulty,
  decimalToOctal,
} from '../../utils/octal';
import { calculateQuestionScore } from '../../utils/scoring';
import { playCorrect, playIncorrect } from '../../utils/sound';
import type { Question } from '../../types/game';

interface OctalFlashProps {
  onBack: () => void;
}

export function OctalFlash({ onBack }: OctalFlashProps) {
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

  const [userInput, setUserInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [lastAnswer, setLastAnswer] = useState('');
  const [currentDecimal, setCurrentDecimal] = useState<number | null>(null);

  const stopwatch = useStopwatch();

  // Generate questions when game starts
  useEffect(() => {
    if (status === 'playing' && currentQuestion === 1) {
      const questions: Question[] = Array.from({ length: totalQuestions }, (_, i) => {
        const decimal = randomDecimalForDifficulty(difficulty);
        return {
          id: i + 1,
          prompt: String(decimal),
          correctAnswer: decimalToOctal(decimal),
        };
      });
      setQuestions(questions);
      stopwatch.start();
    }
  }, [status, currentQuestion, totalQuestions, difficulty, setQuestions, stopwatch]);

  // Update current decimal when question changes
  useEffect(() => {
    const question = getCurrentQuestion();
    if (question) {
      setCurrentDecimal(Number(question.prompt));
      setUserInput('');
      stopwatch.start();
    }
  }, [currentQuestion, getCurrentQuestion, stopwatch]);

  const handleSubmit = useCallback(() => {
    const question = getCurrentQuestion();
    if (!question || !userInput || showFeedback) return;

    const timeToAnswer = stopwatch.stop();
    const isCorrect = userInput === question.correctAnswer;

    setLastCorrect(isCorrect);
    setLastAnswer(question.correctAnswer);
    setShowFeedback(true);

    // Play sound
    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    // Record answer
    answerQuestion(userInput, isCorrect, timeToAnswer);

    // Add score
    if (isCorrect) {
      const points = calculateQuestionScore(true, timeToAnswer, difficulty);
      addScore(points);
    }

    // Move to next question after delay
    setTimeout(() => {
      setShowFeedback(false);
      setUserInput('');

      if (currentQuestion >= totalQuestions) {
        finishGame();
      } else {
        nextQuestion();
      }
    }, 800);
  }, [
    getCurrentQuestion,
    userInput,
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

  const handleDigit = useCallback((digit: string) => {
    if (showFeedback) return;
    setUserInput(prev => prev + digit);
  }, [showFeedback]);

  const handleClear = useCallback(() => {
    setUserInput('');
  }, []);

  // Keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing' || showFeedback) return;

      if (e.key >= '0' && e.key <= '7') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        setUserInput(prev => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        handleSubmit();
      } else if (e.key === 'Escape') {
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, showFeedback, handleDigit, handleSubmit, handleClear]);

  return (
    <GameWrapper
      gameId="octal-flash"
      title="Octal Flash"
      onBack={onBack}
      questionsPerRound={20}
      timeLimit={120}
    >
      {status === 'playing' && currentDecimal !== null && (
        <GameContainer>
          {/* Progress */}
          <ProgressBar current={currentQuestion} total={totalQuestions} />

          {/* Question: Show decimal number */}
          <div className="text-center my-8">
            <span className="text-xs text-[#566c86] block mb-2">
              Convert to Octal
            </span>
            <NumberDisplay size="xl" color="yellow">
              {currentDecimal}
              <sub className="text-lg ml-1 opacity-70">10</sub>
            </NumberDisplay>
          </div>

          {/* Answer input */}
          <div className="mb-6">
            <InputDisplay
              value={userInput}
              placeholder="?"
              subscript="₈"
            />
          </div>

          {/* Numpad */}
          <NumPad
            onDigit={handleDigit}
            onClear={handleClear}
            onSubmit={handleSubmit}
            octalOnly={true}
            disabled={showFeedback}
          />

          {/* Keyboard hint */}
          <p className="text-[10px] text-[#566c86] mt-4">
            Use keyboard 0-7, Enter to submit
          </p>

          {/* Feedback popup */}
          <FeedbackPopup
            isCorrect={lastCorrect}
            correctAnswer={lastAnswer}
            show={showFeedback}
          />
        </GameContainer>
      )}
    </GameWrapper>
  );
}
