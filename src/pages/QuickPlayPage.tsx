import { RetroFrame, PixelPanel } from '../components/layout/RetroFrame';
import type { GameId } from '../types/game';

interface QuickPlayPageProps {
  onSelectGame: (gameId: GameId) => void;
  onBack: () => void;
}

interface GameOption {
  id: GameId;
  name: string;
  description: string;
  icon: string;
}

const games: GameOption[] = [
  {
    id: 'octal-flash',
    name: 'Octal Flash',
    description: 'Decimal → Octal',
    icon: '→8',
  },
  {
    id: 'decimal-decoder',
    name: 'Decimal Decoder',
    description: 'Octal → Decimal',
    icon: '→10',
  },
  {
    id: 'octal-arithmetic',
    name: 'Octal Math',
    description: 'Add & subtract in base 8',
    icon: '+-',
  },
  {
    id: 'speed-recognition',
    name: 'Speed Recognition',
    description: 'Spot valid octal numbers',
    icon: '?!',
  },
  {
    id: 'octal-memory',
    name: 'Octal Memory',
    description: 'Memorize number sequences',
    icon: '••',
  },
];

export function QuickPlayPage({ onSelectGame, onBack }: QuickPlayPageProps) {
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
        <h1 className="text-lg text-[#73eff7]">Quick Play</h1>
      </header>

      {/* Game list */}
      <div className="flex-1 flex flex-col gap-4 max-w-md mx-auto w-full">
        {games.map((game) => (
          <PixelPanel
            key={game.id}
            variant="raised"
            className="p-4 cursor-pointer hover:translate-x-1 transition-transform"
            onClick={() => onSelectGame(game.id)}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#1a1c2c] border-2 border-[#566c86] flex items-center justify-center text-xl text-[#73eff7]">
                {game.icon}
              </div>
              <div className="flex-1">
                <h3 className="text-sm text-[#f4f4f4]">{game.name}</h3>
                <p className="text-[10px] text-[#566c86]">{game.description}</p>
              </div>
              <span className="text-[#566c86]">&gt;</span>
            </div>
          </PixelPanel>
        ))}
      </div>

      {/* Tip */}
      <RetroFrame className="mt-6 p-3 max-w-md mx-auto w-full">
        <p className="text-[10px] text-[#566c86] text-center">
          Tip: Octal digits are 0-7. There is no 8 or 9!
        </p>
      </RetroFrame>
    </div>
  );
}
