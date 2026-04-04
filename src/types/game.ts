export type GameId =
  | 'octal-flash'
  | 'decimal-decoder'
  | 'octal-arithmetic'
  | 'speed-recognition'
  | 'octal-memory';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type ArithmeticMode = 'add' | 'subtract' | 'mixed';

export interface GameConfig {
  id: GameId;
  name: string;
  description: string;
  icon: string;
  questionsPerRound: number;
  timeLimit: number; // in seconds, 0 = no limit
}

export interface GameResult {
  gameId: GameId;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number; // in seconds
  timestamp: number;
  difficulty: Difficulty;
}

export interface GameState {
  status: 'idle' | 'playing' | 'paused' | 'finished';
  currentQuestion: number;
  totalQuestions: number;
  score: number;
  correctAnswers: number;
  timeRemaining: number;
  timeSpent: number;
}

export interface Question {
  id: number;
  prompt: string;
  correctAnswer: string;
  userAnswer?: string;
  isCorrect?: boolean;
  timeToAnswer?: number;
}

export interface GameStats {
  timesPlayed: number;
  bestScore: number;
  averageScore: number;
  recentScores: number[];
  bestStreak: number;
}

export interface DailyProgress {
  date: string; // YYYY-MM-DD
  completed: boolean;
  brainAge: number;
  gamesPlayed: GameId[];
}

export interface Progress {
  dailyHistory: Record<string, DailyProgress>;
  currentStreak: number;
  longestStreak: number;
  gameStats: Record<GameId, GameStats>;
  lastPlayedDate: string | null;
}
