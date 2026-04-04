import { PixelButton } from '../components/ui/PixelButton';
import { RetroFrame } from '../components/layout/RetroFrame';
import { useProgressStore } from '../store/useProgressStore';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { currentStreak, longestStreak, getTodayProgress } = useProgressStore();
  const todayProgress = getTodayProgress();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Title */}
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-4xl text-[#ffcd75] mb-2 drop-shadow-[4px_4px_0_#1a1c2c]">
          OCTAL BRAIN
        </h1>
        <p className="text-xs sm:text-sm text-[#73eff7]">
          Train your base-8 thinking
        </p>
      </div>

      {/* Stats panel */}
      <RetroFrame className="mb-8 p-4 w-full max-w-xs">
        <div className="flex justify-around text-center">
          <div>
            <span className="text-[10px] text-[#566c86] block">STREAK</span>
            <span className="text-xl text-[#38b764]">{currentStreak}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#566c86] block">BEST</span>
            <span className="text-xl text-[#ffcd75]">{longestStreak}</span>
          </div>
          <div>
            <span className="text-[10px] text-[#566c86] block">TODAY</span>
            <span className="text-xl text-[#73eff7]">
              {todayProgress?.gamesPlayed.length ?? 0}
            </span>
          </div>
        </div>
      </RetroFrame>

      {/* Menu buttons */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <PixelButton
          variant="primary"
          size="lg"
          onClick={() => onNavigate('daily')}
          className="w-full"
        >
          Daily Training
        </PixelButton>

        <PixelButton
          variant="secondary"
          size="lg"
          onClick={() => onNavigate('quick')}
          className="w-full"
        >
          Quick Play
        </PixelButton>

        <PixelButton
          variant="secondary"
          size="lg"
          onClick={() => onNavigate('stats')}
          className="w-full"
        >
          Stats
        </PixelButton>
      </div>

      {/* Octal art */}
      <div className="mt-12 text-center">
        <div className="text-[10px] text-[#566c86] space-y-1">
          <p>┌─────────────────┐</p>
          <p>│ 10₁₀ = 12₈      │</p>
          <p>│ 64₁₀ = 100₈     │</p>
          <p>│ 255₁₀ = 377₈    │</p>
          <p>└─────────────────┘</p>
        </div>
      </div>

      {/* Version */}
      <div className="mt-8 text-[8px] text-[#566c86]">
        v1.0.0
      </div>
    </div>
  );
}
