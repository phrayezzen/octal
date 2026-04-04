import { useState, useEffect, useCallback } from 'react';
import { GameWrapper } from '../shared/GameWrapper';
import { GameContainer } from '../../components/layout/GameLayout';
import { NumberDisplay } from '../../components/ui/NumberDisplay';
import { NumPad, InputDisplay } from '../../components/ui/NumPad';
import { PixelButton } from '../../components/ui/PixelButton';
import { FeedbackPopup, ProgressBar } from '../shared/GameResults';
import { useGameStore } from '../../store/useGameStore';
import { useStopwatch } from '../shared/useGameTimer';
import { generateArithmeticProblem } from '../../utils/octal';
import { calculateQuestionScore } from '../../utils/scoring';
import { playCorrect, playIncorrect } from '../../utils/sound';
import type { Question, ArithmeticMode } from '../../types/game';

interface OctalArithmeticProps {
  onBack: () => void;
}

export function OctalArithmetic({ onBack }: OctalArithmeticProps) {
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
    resetGame,
  } = useGameStore();

  const [userInput, setUserInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [lastAnswer, setLastAnswer] = useState('');
  const [arithmeticMode, setArithmeticMode] = useState<ArithmeticMode>('mixed');
  const [modeSelected, setModeSelected] = useState(false);

  const stopwatch = useStopwatch();

  // Generate questions when game starts
  useEffect(() => {
    if (status === 'playing' && currentQuestion === 1) {
      const questions: Question[] = Array.from({ length: totalQuestions }, (_, i) => {
        const problem = generateArithmeticProblem(difficulty, arithmeticMode);
        return {
          id: i + 1,
          prompt: `${problem.a} ${problem.operator} ${problem.b}`,
          correctAnswer: problem.answer,
        };
      });
      setQuestions(questions);
      stopwatch.start();
    }
  }, [status, currentQuestion, totalQuestions, difficulty, arithmeticMode, setQuestions, stopwatch]);

  // Reset input when question changes
  useEffect(() => {
    if (getCurrentQuestion()) {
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

  // Mode selection screen (before difficulty)
  if (!modeSelected) {
    return (
      <GameWrapper
        gameId="octal-arithmetic"
        title="Octal Arithmetic"
        onBack={onBack}
        questionsPerRound={15}
        timeLimit={180}
      >
        <GameContainer>
          <h2 className="text-lg text-[#ffcd75] mb-6">Select Mode</h2>

          <div className="flex flex-col gap-4 w-full max-w-[200px]">
            <PixelButton
              variant={arithmeticMode === 'add' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => setArithmeticMode('add')}
            >
              Addition +
            </PixelButton>
            <PixelButton
              variant={arithmeticMode === 'subtract' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => setArithmeticMode('subtract')}
            >
              Subtract -
            </PixelButton>
            <PixelButton
              variant={arithmeticMode === 'mixed' ? 'success' : 'secondary'}
              size="lg"
              onClick={() => setArithmeticMode('mixed')}
            >
              Mixed +/-
            </PixelButton>
          </div>

          <PixelButton
            variant="primary"
            size="lg"
            className="mt-8"
            onClick={() => setModeSelected(true)}
          >
            Continue
          </PixelButton>
        </GameContainer>
      </GameWrapper>
    );
  }

  const currentQ = getCurrentQuestion();

  return (
    <GameWrapper
      gameId="octal-arithmetic"
      title="Octal Arithmetic"
      onBack={() => {
        setModeSelected(false);
        resetGame();
        onBack();
      }}
      questionsPerRound={15}
      timeLimit={180}
    >
      {status === 'playing' && currentQ && (
        <GameContainer>
          <ProgressBar current={currentQuestion} total={totalQuestions} />

          <div className="text-center my-8">
            <span className="text-xs text-[#566c86] block mb-2">
              Solve in Octal
            </span>
            <NumberDisplay size="lg" color="yellow">
              {currentQ.prompt}
              <sub className="text-sm ml-1 opacity-70">8</sub>
            </NumberDisplay>
          </div>

          <div className="mb-6">
            <InputDisplay
              value={userInput}
              placeholder="?"
              subscript="₈"
            />
          </div>

          <NumPad
            onDigit={handleDigit}
            onClear={handleClear}
            onSubmit={handleSubmit}
            octalOnly={true}
            disabled={showFeedback}
          />

          <p className="text-[10px] text-[#566c86] mt-4">
            All values are in octal (base 8)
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
