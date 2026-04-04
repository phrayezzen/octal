import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Progress, GameResult, GameId, DailyProgress, GameStats } from '../types/game';
import { updateGameStats, calculateBrainAge } from '../utils/scoring';

interface ProgressStore extends Progress {
  // Actions
  recordGameResult: (result: GameResult) => void;
  getGameStats: (gameId: GameId) => GameStats | undefined;
  getTodayProgress: () => DailyProgress | undefined;
  markDailyComplete: (gamesPlayed: GameId[]) => void;
  updateStreak: () => void;
  resetProgress: () => void;
}

const getDateString = () => new Date().toISOString().split('T')[0];

const initialGameStats: GameStats = {
  timesPlayed: 0,
  bestScore: 0,
  averageScore: 0,
  recentScores: [],
  bestStreak: 0,
};

const initialState: Progress = {
  dailyHistory: {},
  currentStreak: 0,
  longestStreak: 0,
  gameStats: {
    'octal-flash': { ...initialGameStats },
    'decimal-decoder': { ...initialGameStats },
    'octal-arithmetic': { ...initialGameStats },
    'speed-recognition': { ...initialGameStats },
    'octal-memory': { ...initialGameStats },
  },
  lastPlayedDate: null,
};

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      recordGameResult: (result: GameResult) => {
        const state = get();
        const today = getDateString();

        // Update game-specific stats
        const currentStats = state.gameStats[result.gameId];
        const newStats = updateGameStats(currentStats, result);

        // Update today's progress
        const todayProgress = state.dailyHistory[today] ?? {
          date: today,
          completed: false,
          brainAge: 50,
          gamesPlayed: [],
        };

        const updatedGamesPlayed = todayProgress.gamesPlayed.includes(result.gameId)
          ? todayProgress.gamesPlayed
          : [...todayProgress.gamesPlayed, result.gameId];

        set({
          gameStats: {
            ...state.gameStats,
            [result.gameId]: newStats,
          },
          dailyHistory: {
            ...state.dailyHistory,
            [today]: {
              ...todayProgress,
              gamesPlayed: updatedGamesPlayed,
            },
          },
          lastPlayedDate: today,
        });

        // Update streak
        get().updateStreak();
      },

      getGameStats: (gameId: GameId) => {
        return get().gameStats[gameId];
      },

      getTodayProgress: () => {
        const today = getDateString();
        return get().dailyHistory[today];
      },

      markDailyComplete: (gamesPlayed: GameId[]) => {
        const today = getDateString();
        const state = get();

        // Get recent results for brain age calculation
        const recentResults: GameResult[] = gamesPlayed.map(gameId => {
          const stats = state.gameStats[gameId];
          return {
            gameId,
            score: stats?.recentScores.slice(-1)[0] ?? 0,
            totalQuestions: 20,
            correctAnswers: Math.round((stats?.recentScores.slice(-1)[0] ?? 0) / 100),
            timeSpent: 60,
            timestamp: Date.now(),
            difficulty: 'medium' as const,
          };
        });

        const brainAge = calculateBrainAge(recentResults);

        set({
          dailyHistory: {
            ...state.dailyHistory,
            [today]: {
              date: today,
              completed: true,
              brainAge,
              gamesPlayed,
            },
          },
        });

        // Update streak
        get().updateStreak();
      },

      updateStreak: () => {
        const state = get();
        const today = getDateString();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayString = yesterday.toISOString().split('T')[0];

        const todayProgress = state.dailyHistory[today];
        const yesterdayProgress = state.dailyHistory[yesterdayString];

        let newStreak = state.currentStreak;

        if (todayProgress?.completed) {
          // If we played today and have a streak from yesterday, continue it
          if (yesterdayProgress?.completed || state.lastPlayedDate === today) {
            // Already counting today
            if (state.lastPlayedDate !== today) {
              newStreak = state.currentStreak + 1;
            }
          } else if (state.lastPlayedDate === yesterdayString) {
            // Played yesterday, now playing today
            newStreak = state.currentStreak + 1;
          } else {
            // Starting fresh
            newStreak = 1;
          }
        }

        const newLongestStreak = Math.max(state.longestStreak, newStreak);

        set({
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
        });
      },

      resetProgress: () => {
        set(initialState);
      },
    }),
    {
      name: 'octal-brain-progress',
    }
  )
);
