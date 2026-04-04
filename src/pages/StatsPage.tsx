import { PixelButton } from '../components/ui/PixelButton';
import { RetroFrame, PixelPanel } from '../components/layout/RetroFrame';
import { NumberDisplay } from '../components/ui/NumberDisplay';
import { useProgressStore } from '../store/useProgressStore';
import type { GameId } from '../types/game';

interface StatsPageProps {
  onBack: () => void;
}

const GAME_NAMES: Record<GameId, string> = {
  'octal-flash': 'Octal Flash',
  'decimal-decoder': 'Decimal Decoder',
  'octal-arithmetic': 'Octal Math',
  'speed-recognition': 'Speed Recognition',
  'octal-memory': 'Octal Memory',
};

export function StatsPage({ onBack }: StatsPageProps) {
  const {
    gameStats,
    currentStreak,
    longestStreak,
    dailyHistory,
    resetProgress,
  } = useProgressStore();

  // Calculate total games played
  const totalGames = Object.values(gameStats).reduce(
    (sum, stats) => sum + stats.timesPlayed,
    0
  );

  // Get recent brain ages
  const recentBrainAges = Object.values(dailyHistory)
    .filter(d => d.completed)
    .map(d => d.brainAge)
    .slice(-7);

  const avgBrainAge = recentBrainAges.length > 0
    ? Math.round(recentBrainAges.reduce((a, b) => a + b, 0) / recentBrainAges.length)
    : null;

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
      resetProgress();
    }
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
        <h1 className="text-lg text-[#73eff7]">Statistics</h1>
      </header>

      <div className="flex-1 flex flex-col max-w-md mx-auto w-full">
        {/* Overview stats */}
        <RetroFrame className="p-4 mb-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <span className="text-[10px] text-[#566c86] block">TOTAL GAMES</span>
              <NumberDisplay size="md" color="cyan">
                {totalGames}
              </NumberDisplay>
            </div>
            <div>
              <span className="text-[10px] text-[#566c86] block">STREAK</span>
              <NumberDisplay size="md" color="green">
                {currentStreak}
              </NumberDisplay>
            </div>
            <div>
              <span className="text-[10px] text-[#566c86] block">BEST STREAK</span>
              <NumberDisplay size="md" color="yellow">
                {longestStreak}
              </NumberDisplay>
            </div>
          </div>
        </RetroFrame>

        {/* Average brain age */}
        {avgBrainAge !== null && (
          <RetroFrame className="p-4 mb-6 text-center">
            <span className="text-[10px] text-[#566c86] block mb-1">
              AVG BRAIN AGE (7 DAYS)
            </span>
            <NumberDisplay size="lg" color={avgBrainAge <= 35 ? 'green' : 'cyan'}>
              {avgBrainAge}
            </NumberDisplay>
          </RetroFrame>
        )}

        {/* Per-game stats */}
        <h2 className="text-xs text-[#566c86] mb-3">Game Statistics</h2>
        <div className="space-y-3 mb-6">
          {(Object.entries(gameStats) as [GameId, typeof gameStats[GameId]][]).map(([gameId, stats]) => (
            <PixelPanel key={gameId} variant="inset" className="p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-[#f4f4f4]">{GAME_NAMES[gameId]}</span>
                <span className="text-[10px] text-[#566c86]">
                  {stats.timesPlayed} plays
                </span>
              </div>
              <div className="flex justify-between text-[10px]">
                <div>
                  <span className="text-[#566c86]">Best: </span>
                  <span className="text-[#ffcd75]">{stats.bestScore}</span>
                </div>
                <div>
                  <span className="text-[#566c86]">Avg: </span>
                  <span className="text-[#73eff7]">{stats.averageScore}</span>
                </div>
              </div>
              {/* Mini sparkline of recent scores */}
              {stats.recentScores.length > 1 && (
                <div className="flex gap-1 mt-2 h-4">
                  {stats.recentScores.slice(-10).map((score, i) => {
                    const maxScore = Math.max(...stats.recentScores);
                    const height = maxScore > 0 ? (score / maxScore) * 100 : 0;
                    return (
                      <div
                        key={i}
                        className="flex-1 bg-[#1a1c2c] flex items-end"
                      >
                        <div
                          className="w-full bg-[#41a6f6]"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </PixelPanel>
          ))}
        </div>

        {/* Reset button */}
        <div className="mt-auto pt-6 text-center">
          <PixelButton variant="danger" size="sm" onClick={handleReset}>
            Reset Progress
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
