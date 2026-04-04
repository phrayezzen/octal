import { create } from 'zustand';
import type { GameState, GameId, Difficulty, Question } from '../types/game';

interface GameStore extends GameState {
  // Game config
  gameId: GameId | null;
  difficulty: Difficulty;
  questions: Question[];

  // Actions
  setGame: (gameId: GameId) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  startGame: (totalQuestions: number, timeLimit: number) => void;
  nextQuestion: () => void;
  answerQuestion: (answer: string, isCorrect: boolean, timeToAnswer: number) => void;
  addScore: (points: number) => void;
  tickTimer: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  finishGame: () => void;
  resetGame: () => void;
  setQuestions: (questions: Question[]) => void;
  getCurrentQuestion: () => Question | null;
}

const initialState: Omit<GameStore, 'setGame' | 'setDifficulty' | 'startGame' | 'nextQuestion' | 'answerQuestion' | 'addScore' | 'tickTimer' | 'pauseGame' | 'resumeGame' | 'finishGame' | 'resetGame' | 'setQuestions' | 'getCurrentQuestion'> = {
  gameId: null,
  difficulty: 'easy',
  questions: [],
  status: 'idle',
  currentQuestion: 0,
  totalQuestions: 0,
  score: 0,
  correctAnswers: 0,
  timeRemaining: 0,
  timeSpent: 0,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  setGame: (gameId: GameId) => {
    set({ gameId });
  },

  setDifficulty: (difficulty: Difficulty) => {
    set({ difficulty });
  },

  startGame: (totalQuestions: number, timeLimit: number) => {
    set({
      status: 'playing',
      currentQuestion: 1,
      totalQuestions,
      score: 0,
      correctAnswers: 0,
      timeRemaining: timeLimit,
      timeSpent: 0,
    });
  },

  nextQuestion: () => {
    const state = get();
    if (state.currentQuestion >= state.totalQuestions) {
      set({ status: 'finished' });
    } else {
      set({ currentQuestion: state.currentQuestion + 1 });
    }
  },

  answerQuestion: (answer: string, isCorrect: boolean, timeToAnswer: number) => {
    const state = get();
    const currentQ = state.questions[state.currentQuestion - 1];

    if (currentQ) {
      const updatedQuestion: Question = {
        ...currentQ,
        userAnswer: answer,
        isCorrect,
        timeToAnswer,
      };

      const newQuestions = [...state.questions];
      newQuestions[state.currentQuestion - 1] = updatedQuestion;

      set({
        questions: newQuestions,
        correctAnswers: isCorrect ? state.correctAnswers + 1 : state.correctAnswers,
      });
    }
  },

  addScore: (points: number) => {
    set((state) => ({ score: state.score + points }));
  },

  tickTimer: () => {
    const state = get();
    if (state.status !== 'playing') return;

    const newTimeRemaining = Math.max(0, state.timeRemaining - 1);
    const newTimeSpent = state.timeSpent + 1;

    if (newTimeRemaining === 0 && state.timeRemaining > 0) {
      set({
        timeRemaining: newTimeRemaining,
        timeSpent: newTimeSpent,
        status: 'finished',
      });
    } else {
      set({
        timeRemaining: newTimeRemaining,
        timeSpent: newTimeSpent,
      });
    }
  },

  pauseGame: () => {
    set({ status: 'paused' });
  },

  resumeGame: () => {
    set({ status: 'playing' });
  },

  finishGame: () => {
    set({ status: 'finished' });
  },

  resetGame: () => {
    set({
      status: 'idle',
      currentQuestion: 0,
      totalQuestions: 0,
      score: 0,
      correctAnswers: 0,
      timeRemaining: 0,
      timeSpent: 0,
      questions: [],
    });
  },

  setQuestions: (questions: Question[]) => {
    set({ questions });
  },

  getCurrentQuestion: () => {
    const state = get();
    if (state.currentQuestion < 1 || state.currentQuestion > state.questions.length) {
      return null;
    }
    return state.questions[state.currentQuestion - 1];
  },
}));
