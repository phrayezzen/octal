import { useState, useEffect, useCallback } from 'react';
import { GameWrapper } from '../shared/GameWrapper';
import { GameContainer } from '../../components/layout/GameLayout';
import { NumberDisplay } from '../../components/ui/NumberDisplay';
import { NumPad, InputDisplay } from '../../components/ui/NumPad';
import { FeedbackPopup, ProgressBar } from '../shared/GameResults';
import { useGameStore } from '../../store/useGameStore';
import { useStopwatch } from '../shared/useGameTimer';
import {
  randomOctalForDifficulty,
  octalToDecimal,
} from '../../utils/octal';
import { calculateQuestionScore } from '../../utils/scoring';
import { playCorrect, playIncorrect } from '../../utils/sound';
import type { Question } from '../../types/game';

interface DecimalDecoderProps {
  onBack: () => void;
}

export function DecimalDecoder({ onBack }: DecimalDecoderProps) {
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
  const [currentOctal, setCurrentOctal] = useState<string | null>(null);

  const stopwatch = useStopwatch();

  // Generate questions when game starts
  useEffect(() => {
    if (status === 'playing' && currentQuestion === 1) {
      const questions: Question[] = Array.from({ length: totalQuestions }, (_, i) => {
        const octal = randomOctalForDifficulty(difficulty);
        const decimal = octalToDecimal(octal);
        return {
          id: i + 1,
          prompt: octal,
          correctAnswer: String(decimal),
        };
      });
      setQuestions(questions);
      stopwatch.start();
    }
  }, [status, currentQuestion, totalQuestions, difficulty, setQuestions, stopwatch]);

  // Update current octal when question changes
  useEffect(() => {
    const question = getCurrentQuestion();
    if (question) {
      setCurrentOctal(question.prompt);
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

    if (isCorrect) {
      playCorrect();
    } else {
      playIncorrect();
    }

    answerQuestion(userInput, isCorrect, timeToAnswer);

    if (isCorrect) {
      const points = calculateQuestionScore(true, timeToAnswer, difficulty);
      addScore(points);
    }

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

  // Keyboard input (allow 0-9 for decimal)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing' || showFeedback) return;

      if (e.key >= '0' && e.key <= '9') {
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
      gameId="decimal-decoder"
      title="Decimal Decoder"
      onBack={onBack}
      questionsPerRound={20}
      timeLimit={120}
    >
      {status === 'playing' && currentOctal !== null && (
        <GameContainer>
          <ProgressBar current={currentQuestion} total={totalQuestions} />

          <div className="text-center my-8">
            <span className="text-xs text-[#566c86] block mb-2">
              Convert to Decimal
            </span>
            <NumberDisplay size="xl" color="cyan">
              {currentOctal}
              <sub className="text-lg ml-1 opacity-70">8</sub>
            </NumberDisplay>
          </div>

          <div className="mb-6">
            <InputDisplay
              value={userInput}
              placeholder="?"
              subscript="₁₀"
            />
          </div>

          <NumPad
            onDigit={handleDigit}
            onClear={handleClear}
            onSubmit={handleSubmit}
            octalOnly={false}
            disabled={showFeedback}
          />

          <p className="text-[10px] text-[#566c86] mt-4">
            Use keyboard 0-9, Enter to submit
          </p>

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
