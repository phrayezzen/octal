import { useState, useEffect, useCallback, useRef } from 'react';
import { GameWrapper } from '../shared/GameWrapper';
import { GameContainer } from '../../components/layout/GameLayout';
import { NumberDisplay } from '../../components/ui/NumberDisplay';
import { PixelButton } from '../../components/ui/PixelButton';
import { FeedbackPopup, ProgressBar } from '../shared/GameResults';
import { useGameStore } from '../../store/useGameStore';
import { useStopwatch } from '../shared/useGameTimer';
import { generateOctalSequence } from '../../utils/octal';
import { calculateQuestionScore } from '../../utils/scoring';
import { playCorrect, playIncorrect, playClick } from '../../utils/sound';
import type { Question, Difficulty } from '../../types/game';

interface OctalMemoryProps {
  onBack: () => void;
}

// Sequence length based on difficulty
const SEQUENCE_LENGTHS: Record<Difficulty, [number, number]> = {
  easy: [3, 4],
  medium: [4, 5],
  hard: [5, 7],
};

export function OctalMemory({ onBack }: OctalMemoryProps) {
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

  const [phase, setPhase] = useState<'showing' | 'input' | 'feedback'>('showing');
  const [showingIndex, setShowingIndex] = useState(0);
  const [sequence, setSequence] = useState<string[]>([]);
  const [userSequence, setUserSequence] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);

  const stopwatch = useStopwatch();
  const showTimeoutRef = useRef<number | null>(null);

  // Generate questions when game starts
  useEffect(() => {
    if (status === 'playing' && currentQuestion === 1) {
      const [minLen, maxLen] = SEQUENCE_LENGTHS[difficulty];
      const questions: Question[] = Array.from({ length: 10 }, (_, i) => {
        const len = Math.floor(Math.random() * (maxLen - minLen + 1)) + minLen;
        const seq = generateOctalSequence(len, difficulty);
        return {
          id: i + 1,
          prompt: seq.join(','),
          correctAnswer: seq.join(','),
        };
      });
      setQuestions(questions);
    }
  }, [status, currentQuestion, difficulty, setQuestions]);

  // Setup sequence display for each question
  useEffect(() => {
    const question = getCurrentQuestion();
    if (!question || status !== 'playing') return;

    const seq = question.prompt.split(',');
    setSequence(seq);
    setUserSequence([]);
    setPhase('showing');
    setShowingIndex(0);
    setShowFeedback(false);
  }, [currentQuestion, getCurrentQuestion, status]);

  // Animate sequence display
  useEffect(() => {
    if (phase !== 'showing' || sequence.length === 0) return;

    if (showingIndex < sequence.length) {
      showTimeoutRef.current = window.setTimeout(() => {
        setShowingIndex(prev => prev + 1);
      }, 1000);
    } else {
      // Done showing, move to input phase
      showTimeoutRef.current = window.setTimeout(() => {
        setPhase('input');
        stopwatch.start();
      }, 500);
    }

    return () => {
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
    };
  }, [phase, showingIndex, sequence.length, stopwatch]);

  const handleNumberSelect = useCallback((num: string) => {
    if (phase !== 'input') return;

    playClick();
    const newUserSequence = [...userSequence, num];
    setUserSequence(newUserSequence);

    // Check if sequence is complete
    if (newUserSequence.length === sequence.length) {
      const timeToAnswer = stopwatch.stop();
      const isCorrect = newUserSequence.join(',') === sequence.join(',');

      setLastCorrect(isCorrect);
      setShowFeedback(true);
      setPhase('feedback');

      if (isCorrect) {
        playCorrect();
      } else {
        playIncorrect();
      }

      answerQuestion(newUserSequence.join(','), isCorrect, timeToAnswer);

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
      }, 1200);
    }
  }, [
    phase,
    userSequence,
    sequence,
    stopwatch,
    answerQuestion,
    addScore,
    difficulty,
    currentQuestion,
    totalQuestions,
    finishGame,
    nextQuestion,
  ]);

  const handleClear = useCallback(() => {
    if (phase !== 'input') return;
    setUserSequence([]);
  }, [phase]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'input') return;

      if (e.key >= '0' && e.key <= '7') {
        handleNumberSelect(e.key);
      } else if (e.key === 'Backspace') {
        setUserSequence(prev => prev.slice(0, -1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, handleNumberSelect]);

  // Generate number buttons 0-7
  const numberButtons = ['0', '1', '2', '3', '4', '5', '6', '7'];

  return (
    <GameWrapper
      gameId="octal-memory"
      title="Octal Memory"
      onBack={onBack}
      questionsPerRound={10}
      timeLimit={0}
      showTimer={false}
    >
      {status === 'playing' && (
        <GameContainer>
          <ProgressBar current={currentQuestion} total={10} />

          <div className="text-center my-6">
            <span className="text-xs text-[#566c86] block mb-2">
              {phase === 'showing' && 'Memorize the sequence!'}
              {phase === 'input' && 'Recreate the sequence'}
              {phase === 'feedback' && (lastCorrect ? 'Correct!' : 'Not quite...')}
            </span>

            {/* Sequence display area */}
            <div className="min-h-[80px] flex items-center justify-center gap-2 flex-wrap">
              {phase === 'showing' && (
                <>
                  {sequence.slice(0, showingIndex).map((num, i) => (
                    <NumberDisplay key={i} size="lg" color="cyan">
                      {num}
                    </NumberDisplay>
                  ))}
                  {showingIndex < sequence.length && (
                    <div className="w-16 h-16 border-4 border-dashed border-[#566c86] animate-pulse" />
                  )}
                </>
              )}

              {phase === 'input' && (
                <>
                  {userSequence.map((num, i) => (
                    <NumberDisplay key={i} size="lg" color="green">
                      {num}
                    </NumberDisplay>
                  ))}
                  {Array.from({ length: sequence.length - userSequence.length }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="w-12 h-12 border-2 border-[#566c86] flex items-center justify-center text-[#566c86]"
                    >
                      ?
                    </div>
                  ))}
                </>
              )}

              {phase === 'feedback' && (
                <div className="flex gap-2 flex-wrap justify-center">
                  {sequence.map((num, i) => {
                    const userNum = userSequence[i];
                    const isMatch = userNum === num;
                    return (
                      <div key={i} className="flex flex-col items-center">
                        <NumberDisplay
                          size="md"
                          color={isMatch ? 'green' : 'red'}
                        >
                          {num}
                        </NumberDisplay>
                        {!isMatch && userNum && (
                          <span className="text-xs text-[#b13e53] line-through">
                            {userNum}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Input buttons */}
          {phase === 'input' && (
            <div className="mt-4">
              <div className="grid grid-cols-4 gap-2 max-w-[280px] mx-auto">
                {numberButtons.map((num) => (
                  <PixelButton
                    key={num}
                    variant="secondary"
                    onClick={() => handleNumberSelect(num)}
                  >
                    {num}
                  </PixelButton>
                ))}
              </div>
              <div className="mt-4 flex justify-center">
                <PixelButton variant="danger" size="sm" onClick={handleClear}>
                  Clear
                </PixelButton>
              </div>
            </div>
          )}

          <div className="mt-6 text-xs text-[#566c86]">
            <p>Remember: Octal uses only 0-7</p>
          </div>

          <FeedbackPopup
            isCorrect={lastCorrect}
            show={showFeedback}
          />
        </GameContainer>
      )}
    </GameWrapper>
  );
}
