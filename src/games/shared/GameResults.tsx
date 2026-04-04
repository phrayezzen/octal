import type { Question } from '../../types/game';

interface GameResultsDetailProps {
  questions: Question[];
  showCorrectAnswers?: boolean;
}

export function GameResultsDetail({
  questions,
  showCorrectAnswers = true,
}: GameResultsDetailProps) {
  const correctCount = questions.filter(q => q.isCorrect).length;
  const incorrectQuestions = questions.filter(q => !q.isCorrect);

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-4">
        <span className="text-sm text-[#566c86]">
          {correctCount}/{questions.length} correct
        </span>
      </div>

      {showCorrectAnswers && incorrectQuestions.length > 0 && (
        <div className="bg-[#1a1c2c] border-2 border-[#566c86] p-4">
          <h3 className="text-xs text-[#b13e53] mb-3">Mistakes to Review</h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {incorrectQuestions.map((q) => (
              <div
                key={q.id}
                className="flex justify-between items-center text-xs py-1 border-b border-[#566c86]/30"
              >
                <span className="text-[#f4f4f4]">{q.prompt}</span>
                <div className="flex gap-2">
                  <span className="text-[#b13e53] line-through">
                    {q.userAnswer || '—'}
                  </span>
                  <span className="text-[#38b764]">{q.correctAnswer}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface ProgressBarProps {
  current: number;
  total: number;
  className?: string;
}

export function ProgressBar({ current, total, className = '' }: ProgressBarProps) {
  const percentage = Math.min(100, (current / total) * 100);

  return (
    <div className={`w-full h-4 bg-[#1a1c2c] border-2 border-[#566c86] ${className}`}>
      <div
        className="h-full bg-[#41a6f6] transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}

interface FeedbackPopupProps {
  isCorrect: boolean;
  correctAnswer?: string;
  show: boolean;
}

export function FeedbackPopup({ isCorrect, correctAnswer, show }: FeedbackPopupProps) {
  if (!show) return null;

  return (
    <div
      className={`
        fixed
        inset-0
        flex
        items-center
        justify-center
        pointer-events-none
        z-50
      `}
    >
      <div
        className={`
          font-['Press_Start_2P']
          text-4xl
          p-8
          ${isCorrect ? 'text-[#38b764]' : 'text-[#b13e53]'}
          animate-[fadeInUp_0.3s_ease-out]
        `}
      >
        {isCorrect ? '✓' : '✗'}
        {!isCorrect && correctAnswer && (
          <div className="text-lg mt-2 text-[#f4f4f4]">
            Answer: {correctAnswer}
          </div>
        )}
      </div>
    </div>
  );
}
