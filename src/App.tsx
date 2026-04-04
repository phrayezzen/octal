import { useState, useCallback } from 'react';
import { HomePage } from './pages/HomePage';
import { QuickPlayPage } from './pages/QuickPlayPage';
import { DailyTrainingPage } from './pages/DailyTrainingPage';
import { StatsPage } from './pages/StatsPage';
import { OctalFlash } from './games/octal-flash/OctalFlash';
import { DecimalDecoder } from './games/decimal-decoder/DecimalDecoder';
import { OctalArithmetic } from './games/octal-arithmetic/OctalArithmetic';
import { SpeedRecognition } from './games/speed-recognition/SpeedRecognition';
import { OctalMemory } from './games/octal-memory/OctalMemory';
import { useGameStore } from './store/useGameStore';
import type { GameId } from './types/game';

type Page = 'home' | 'quick' | 'daily' | 'stats' | 'game';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [returnTo, setReturnTo] = useState<Page>('home');

  const { resetGame } = useGameStore();

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page as Page);
  }, []);

  const handleStartGame = useCallback((gameId: GameId, from: Page = 'quick') => {
    setActiveGame(gameId);
    setReturnTo(from);
    setCurrentPage('game');
  }, []);

  const handleBackFromGame = useCallback(() => {
    resetGame();
    setActiveGame(null);
    setCurrentPage(returnTo);
  }, [returnTo, resetGame]);

  const handleBack = useCallback(() => {
    setCurrentPage('home');
  }, []);

  // Render active game
  if (currentPage === 'game' && activeGame) {
    const gameComponents: Record<GameId, React.ReactElement> = {
      'octal-flash': <OctalFlash onBack={handleBackFromGame} />,
      'decimal-decoder': <DecimalDecoder onBack={handleBackFromGame} />,
      'octal-arithmetic': <OctalArithmetic onBack={handleBackFromGame} />,
      'speed-recognition': <SpeedRecognition onBack={handleBackFromGame} />,
      'octal-memory': <OctalMemory onBack={handleBackFromGame} />,
    };

    return gameComponents[activeGame];
  }

  // Render pages
  switch (currentPage) {
    case 'home':
      return <HomePage onNavigate={handleNavigate} />;

    case 'quick':
      return (
        <QuickPlayPage
          onSelectGame={(gameId) => handleStartGame(gameId, 'quick')}
          onBack={handleBack}
        />
      );

    case 'daily':
      return (
        <DailyTrainingPage
          onStartGame={(gameId) => handleStartGame(gameId, 'daily')}
          onBack={handleBack}
        />
      );

    case 'stats':
      return <StatsPage onBack={handleBack} />;

    default:
      return <HomePage onNavigate={handleNavigate} />;
  }
}

export default App;
