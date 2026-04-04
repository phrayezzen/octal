import { PixelButton } from '../components/ui/PixelButton';
import { RetroFrame, PixelPanel } from '../components/layout/RetroFrame';
import { NumberDisplay } from '../components/ui/NumberDisplay';
import { useProgressStore } from '../store/useProgressStore';
import { calculateBrainAge } from '../utils/scoring';
import type { GameId, GameResult } from '../types/game';

interface DailyTrainingPageProps {
  onStartGame: (gameId: GameId) => void;
  onBack: () => void;
}

const DAILY_GAMES: { id: GameId; name: string }[] = [
  { id: 'octal-flash', name: 'Octal Flash' },
  { id: 'decimal-decoder', name: 'Decimal Decoder' },
  { id: 'speed-recognition', name: 'Speed Recognition' },
];

export function DailyTrainingPage({ onStartGame, onBack }: DailyTrainingPageProps) {
  const { getTodayProgress, gameStats, markDailyComplete, dailyHistory } = useProgressStore();
  const todayProgress = getTodayProgress();

  // Get completed games for today
  const completedToday = todayProgress?.gamesPlayed ?? [];
  const allComplete = DAILY_GAMES.every(g => completedToday.includes(g.id));

  // Calculate brain age from recent scores
  const recentResults: GameResult[] = DAILY_GAMES.map(g => {
    const stats = gameStats[g.id];
    const lastScore = stats?.recentScores.slice(-1)[0] ?? 0;
    return {
      gameId: g.id,
      score: lastScore,
      totalQuestions: 20,
      correctAnswers: Math.round(lastScore / 100),
      timeSpent: 60,
      timestamp: Date.now(),
      difficulty: 'medium' as const,
    };
  }).filter(r => completedToday.includes(r.gameId));

  const brainAge = recentResults.length > 0 ? calculateBrainAge(recentResults) : null;

  // Get last 7 days of history
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date.toISOString().split('T')[0];
  });

  const handleFinishDaily = () => {
    markDailyComplete(completedToday);
  };

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Header */}
      <header className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="text-[#566c86] hover:text-[#f4f4f4] transition-colors mr-4"
        >
          <span className="text-lg">&lt;</span>
        </button>
        <h1 className="text-lg text-[#73eff7]">Daily Training</h1>
      </header>

      <div className="flex-1 flex flex-col items-center max-w-md mx-auto w-full">
        {/* Brain Age display */}
        {brainAge !== null && (
          <RetroFrame className="p-6 mb-6 w-full text-center">
            <span className="text-xs text-[#566c86] block mb-2">
              Today's Brain Age
            </span>
            <NumberDisplay size="xl" color={brainAge <= 30 ? 'green' : brainAge <= 50 ? 'cyan' : 'yellow'}>
              {brainAge}
            </NumberDisplay>
            <span className="text-xs text-[#566c86] block mt-2">
              {brainAge <= 25 && 'Incredible!'}
              {brainAge > 25 && brainAge <= 35 && 'Excellent!'}
              {brainAge > 35 && brainAge <= 45 && 'Great work!'}
              {brainAge > 45 && brainAge <= 55 && 'Keep practicing!'}
              {brainAge > 55 && 'Room to improve!'}
            </span>
          </RetroFrame>
        )}

        {/* Games list */}
        <div className="w-full space-y-3 mb-6">
          <h2 className="text-xs text-[#566c86] mb-2">Today's Training</h2>
          {DAILY_GAMES.map((game) => {
            const isComplete = completedToday.includes(game.id);
            return (
              <PixelPanel
                key={game.id}
                variant={isComplete ? 'inset' : 'raised'}
                className={`p-4 ${!isComplete ? 'cursor-pointer hover:translate-x-1 transition-transform' : ''}`}
                onClick={() => !isComplete && onStartGame(game.id)}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${isComplete ? 'text-[#566c86]' : 'text-[#f4f4f4]'}`}>
                    {game.name}
                  </span>
                  {isComplete ? (
                    <span className="text-[#38b764]">✓</span>
                  ) : (
                    <span className="text-[#566c86]">&gt;</span>
                  )}
                </div>
              </PixelPanel>
            );
          })}
        </div>

        {/* Complete button */}
        {allComplete && !todayProgress?.completed && (
          <PixelButton
            variant="success"
            size="lg"
            onClick={handleFinishDaily}
            className="mb-6"
          >
            Complete Daily
          </PixelButton>
        )}

        {todayProgress?.completed && (
          <div className="text-center mb-6">
            <span className="text-sm text-[#38b764]">
              Daily training complete!
            </span>
          </div>
        )}

        {/* Week calendar */}
        <RetroFrame className="p-4 w-full">
          <span className="text-[10px] text-[#566c86] block mb-3">This Week</span>
          <div className="flex justify-between">
            {last7Days.map((date) => {
              const dayProgress = dailyHistory[date];
              const dayName = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][new Date(date).getDay()];
              const isToday = date === new Date().toISOString().split('T')[0];

              return (
                <div
                  key={date}
                  className={`
                    w-8 h-10 flex flex-col items-center justify-center
                    ${isToday ? 'border-2 border-[#73eff7]' : ''}
                    ${dayProgress?.completed ? 'bg-[#38b764]/30' : 'bg-[#1a1c2c]'}
                  `}
                >
                  <span className="text-[8px] text-[#566c86]">{dayName}</span>
                  {dayProgress?.completed && (
                    <span className="text-xs text-[#38b764]">✓</span>
                  )}
                </div>
              );
            })}
          </div>
        </RetroFrame>
      </div>
    </div>
  );
}
