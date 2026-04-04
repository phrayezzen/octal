import type { GameResult } from '../../types/game';
import { getScoreRating, getScoreColor } from '../../utils/scoring';
import { PixelButton } from './PixelButton';

interface ScoreCardProps {
  result: GameResult;
  maxPossibleScore: number;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function ScoreCard({
  result,
  maxPossibleScore,
  onPlayAgain,
  onHome,
}: ScoreCardProps) {
  const rating = getScoreRating(result.score, maxPossibleScore);
  const colorClass = getScoreColor(result.score, maxPossibleScore);
  const accuracy = Math.round((result.correctAnswers / result.totalQuestions) * 100);

  return (
    <div className="flex flex-col items-center gap-6 p-8 bg-[#1a1c2c] border-4 border-[#566c86]">
      <h2 className="text-xl text-[#ffcd75] drop-shadow-[2px_2px_0_#1a1c2c]">
        {rating}
      </h2>

      <div className="flex flex-col items-center gap-2">
        <span className="text-xs text-[#566c86]">SCORE</span>
        <span className={`text-4xl ${colorClass}`}>
          {result.score.toLocaleString()}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-8 text-center">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-[#566c86]">CORRECT</span>
          <span className="text-lg text-[#38b764]">
            {result.correctAnswers}/{result.totalQuestions}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-[#566c86]">ACCURACY</span>
          <span className="text-lg text-[#73eff7]">{accuracy}%</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-[#566c86]">TIME</span>
          <span className="text-lg text-[#f4f4f4]">
            {Math.floor(result.timeSpent / 60)}:{(result.timeSpent % 60).toString().padStart(2, '0')}
          </span>
        </div>
      </div>

      <div className="flex gap-4 mt-4">
        <PixelButton variant="primary" onClick={onPlayAgain}>
          Play Again
        </PixelButton>
        <PixelButton variant="secondary" onClick={onHome}>
          Home
        </PixelButton>
      </div>
    </div>
  );
}

interface QuickStatsProps {
  score: number;
  correctAnswers: number;
  currentQuestion: number;
  totalQuestions: number;
}

export function QuickStats({
  score,
  correctAnswers,
  currentQuestion,
  totalQuestions,
}: QuickStatsProps) {
  return (
    <div className="flex justify-between items-center w-full px-4 py-2 bg-[#1a1c2c]/50">
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#566c86]">SCORE</span>
        <span className="text-sm text-[#ffcd75]">{score}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#566c86]">Q</span>
        <span className="text-sm text-[#f4f4f4]">
          {currentQuestion}/{totalQuestions}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] text-[#566c86]">STREAK</span>
        <span className="text-sm text-[#38b764]">{correctAnswers}</span>
      </div>
    </div>
  );
}
