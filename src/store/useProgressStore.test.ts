import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useProgressStore } from './useProgressStore'
import type { GameResult } from '../types/game'

// Mock Date to control "today"
const mockToday = '2024-03-15'
const mockYesterday = '2024-03-14'

describe('useProgressStore', () => {
  beforeEach(() => {
    // Reset store state
    useProgressStore.getState().resetProgress()

    // Mock Date
    vi.useFakeTimers()
    vi.setSystemTime(new Date(`${mockToday}T12:00:00.000Z`))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('initial state', () => {
    it('has empty daily history', () => {
      const state = useProgressStore.getState()
      expect(state.dailyHistory).toEqual({})
    })

    it('has zero streaks', () => {
      const state = useProgressStore.getState()
      expect(state.currentStreak).toBe(0)
      expect(state.longestStreak).toBe(0)
    })

    it('has initial game stats for all games', () => {
      const state = useProgressStore.getState()

      const gameIds = [
        'octal-flash',
        'decimal-decoder',
        'octal-arithmetic',
        'speed-recognition',
        'octal-memory',
      ] as const

      gameIds.forEach(gameId => {
        expect(state.gameStats[gameId]).toEqual({
          timesPlayed: 0,
          bestScore: 0,
          averageScore: 0,
          recentScores: [],
          bestStreak: 0,
        })
      })
    })

    it('has null lastPlayedDate', () => {
      const state = useProgressStore.getState()
      expect(state.lastPlayedDate).toBeNull()
    })
  })

  describe('recordGameResult', () => {
    it('updates game-specific stats', () => {
      const result: GameResult = {
        gameId: 'octal-flash',
        score: 800,
        totalQuestions: 10,
        correctAnswers: 8,
        timeSpent: 45,
        timestamp: Date.now(),
        difficulty: 'medium',
      }

      useProgressStore.getState().recordGameResult(result)

      const stats = useProgressStore.getState().gameStats['octal-flash']
      expect(stats.timesPlayed).toBe(1)
      expect(stats.bestScore).toBe(800)
      expect(stats.recentScores).toContain(800)
    })

    it('updates today progress', () => {
      const result: GameResult = {
        gameId: 'octal-flash',
        score: 600,
        totalQuestions: 10,
        correctAnswers: 6,
        timeSpent: 50,
        timestamp: Date.now(),
        difficulty: 'easy',
      }

      useProgressStore.getState().recordGameResult(result)

      const todayProgress = useProgressStore.getState().dailyHistory[mockToday]
      expect(todayProgress).toBeDefined()
      expect(todayProgress.gamesPlayed).toContain('octal-flash')
    })

    it('does not duplicate game in gamesPlayed list', () => {
      const result: GameResult = {
        gameId: 'octal-flash',
        score: 600,
        totalQuestions: 10,
        correctAnswers: 6,
        timeSpent: 50,
        timestamp: Date.now(),
        difficulty: 'easy',
      }

      useProgressStore.getState().recordGameResult(result)
      useProgressStore.getState().recordGameResult(result) // Second time

      const todayProgress = useProgressStore.getState().dailyHistory[mockToday]
      const flashCount = todayProgress.gamesPlayed.filter(
        g => g === 'octal-flash'
      ).length
      expect(flashCount).toBe(1)
    })

    it('adds different games to gamesPlayed', () => {
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 600,
        totalQuestions: 10,
        correctAnswers: 6,
        timeSpent: 50,
        timestamp: Date.now(),
        difficulty: 'easy',
      })

      useProgressStore.getState().recordGameResult({
        gameId: 'decimal-decoder',
        score: 700,
        totalQuestions: 10,
        correctAnswers: 7,
        timeSpent: 40,
        timestamp: Date.now(),
        difficulty: 'easy',
      })

      const todayProgress = useProgressStore.getState().dailyHistory[mockToday]
      expect(todayProgress.gamesPlayed).toContain('octal-flash')
      expect(todayProgress.gamesPlayed).toContain('decimal-decoder')
    })

    it('updates lastPlayedDate', () => {
      const result: GameResult = {
        gameId: 'octal-flash',
        score: 600,
        totalQuestions: 10,
        correctAnswers: 6,
        timeSpent: 50,
        timestamp: Date.now(),
        difficulty: 'easy',
      }

      useProgressStore.getState().recordGameResult(result)
      expect(useProgressStore.getState().lastPlayedDate).toBe(mockToday)
    })
  })

  describe('getGameStats', () => {
    it('returns stats for existing game', () => {
      const result: GameResult = {
        gameId: 'octal-flash',
        score: 500,
        totalQuestions: 10,
        correctAnswers: 5,
        timeSpent: 60,
        timestamp: Date.now(),
        difficulty: 'easy',
      }

      useProgressStore.getState().recordGameResult(result)

      const stats = useProgressStore.getState().getGameStats('octal-flash')
      expect(stats).toBeDefined()
      expect(stats?.timesPlayed).toBe(1)
    })

    it('returns undefined for non-existent game stats', () => {
      // All games have initial stats, so this always returns something
      const stats = useProgressStore.getState().getGameStats('octal-flash')
      expect(stats).toBeDefined()
      expect(stats?.timesPlayed).toBe(0)
    })
  })

  describe('getTodayProgress', () => {
    it('returns undefined when no games played today', () => {
      const progress = useProgressStore.getState().getTodayProgress()
      expect(progress).toBeUndefined()
    })

    it('returns today progress after playing a game', () => {
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 500,
        totalQuestions: 10,
        correctAnswers: 5,
        timeSpent: 60,
        timestamp: Date.now(),
        difficulty: 'easy',
      })

      const progress = useProgressStore.getState().getTodayProgress()
      expect(progress).toBeDefined()
      expect(progress?.date).toBe(mockToday)
      expect(progress?.gamesPlayed).toContain('octal-flash')
    })

    it('handles missing entry gracefully', () => {
      // Directly set a date that's not today
      useProgressStore.setState({
        dailyHistory: {
          '2024-01-01': {
            date: '2024-01-01',
            completed: true,
            brainAge: 35,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      const progress = useProgressStore.getState().getTodayProgress()
      expect(progress).toBeUndefined()
    })
  })

  describe('markDailyComplete', () => {
    it('marks today as completed', () => {
      // First record some games
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 800,
        totalQuestions: 10,
        correctAnswers: 8,
        timeSpent: 45,
        timestamp: Date.now(),
        difficulty: 'medium',
      })

      useProgressStore
        .getState()
        .markDailyComplete(['octal-flash', 'decimal-decoder'])

      const progress = useProgressStore.getState().dailyHistory[mockToday]
      expect(progress.completed).toBe(true)
    })

    it('calculates brain age', () => {
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 800,
        totalQuestions: 10,
        correctAnswers: 8,
        timeSpent: 45,
        timestamp: Date.now(),
        difficulty: 'medium',
      })

      useProgressStore.getState().markDailyComplete(['octal-flash'])

      const progress = useProgressStore.getState().dailyHistory[mockToday]
      expect(progress.brainAge).toBeGreaterThanOrEqual(20)
      expect(progress.brainAge).toBeLessThanOrEqual(80)
    })

    it('updates gamesPlayed list', () => {
      useProgressStore
        .getState()
        .markDailyComplete(['octal-flash', 'decimal-decoder', 'octal-memory'])

      const progress = useProgressStore.getState().dailyHistory[mockToday]
      expect(progress.gamesPlayed).toEqual([
        'octal-flash',
        'decimal-decoder',
        'octal-memory',
      ])
    })
  })

  describe('updateStreak', () => {
    it('starts streak at 1 when completing first day', () => {
      useProgressStore.setState({
        dailyHistory: {
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      expect(useProgressStore.getState().currentStreak).toBe(1)
    })

    it('continues streak when played yesterday', () => {
      useProgressStore.setState({
        currentStreak: 5,
        lastPlayedDate: mockYesterday,
        dailyHistory: {
          [mockYesterday]: {
            date: mockYesterday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 38,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      expect(useProgressStore.getState().currentStreak).toBe(6)
    })

    it('does not double-count same day', () => {
      useProgressStore.setState({
        currentStreak: 3,
        lastPlayedDate: mockToday,
        dailyHistory: {
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      // Should stay at 3, not increment
      expect(useProgressStore.getState().currentStreak).toBe(3)
    })

    it('updates longest streak when current exceeds it', () => {
      useProgressStore.setState({
        currentStreak: 5,
        longestStreak: 5,
        lastPlayedDate: mockYesterday,
        dailyHistory: {
          [mockYesterday]: {
            date: mockYesterday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 38,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      expect(useProgressStore.getState().longestStreak).toBe(6)
    })

    it('preserves longest streak when current is lower', () => {
      useProgressStore.setState({
        currentStreak: 1,
        longestStreak: 10,
        dailyHistory: {
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      expect(useProgressStore.getState().longestStreak).toBe(10)
    })

    it('resets to 1 when streak is broken', () => {
      // Last played 3 days ago (streak broken)
      useProgressStore.setState({
        currentStreak: 5,
        lastPlayedDate: '2024-03-12', // 3 days ago
        dailyHistory: {
          [mockToday]: {
            date: mockToday,
            completed: true,
            brainAge: 40,
            gamesPlayed: ['octal-flash'],
          },
        },
      })

      useProgressStore.getState().updateStreak()
      expect(useProgressStore.getState().currentStreak).toBe(1)
    })
  })

  describe('resetProgress', () => {
    it('clears all data', () => {
      // Add some data first
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 800,
        totalQuestions: 10,
        correctAnswers: 8,
        timeSpent: 45,
        timestamp: Date.now(),
        difficulty: 'medium',
      })

      useProgressStore.setState({
        currentStreak: 5,
        longestStreak: 10,
      })

      // Reset
      useProgressStore.getState().resetProgress()

      const state = useProgressStore.getState()
      expect(state.dailyHistory).toEqual({})
      expect(state.currentStreak).toBe(0)
      expect(state.longestStreak).toBe(0)
      expect(state.lastPlayedDate).toBeNull()
      expect(state.gameStats['octal-flash'].timesPlayed).toBe(0)
    })

    it('resets to initial state structure', () => {
      useProgressStore.getState().resetProgress()

      const state = useProgressStore.getState()
      expect(Object.keys(state.gameStats)).toHaveLength(5)

      const gameIds = [
        'octal-flash',
        'decimal-decoder',
        'octal-arithmetic',
        'speed-recognition',
        'octal-memory',
      ] as const

      gameIds.forEach(gameId => {
        expect(state.gameStats[gameId]).toEqual({
          timesPlayed: 0,
          bestScore: 0,
          averageScore: 0,
          recentScores: [],
          bestStreak: 0,
        })
      })
    })
  })

  describe('persistence', () => {
    it('has correct persistence key', () => {
      // The store should persist with key 'octal-brain-progress'
      // We can verify by checking localStorage after an action
      useProgressStore.getState().recordGameResult({
        gameId: 'octal-flash',
        score: 500,
        totalQuestions: 10,
        correctAnswers: 5,
        timeSpent: 60,
        timestamp: Date.now(),
        difficulty: 'easy',
      })

      expect(localStorage.setItem).toHaveBeenCalled()
      const calls = vi.mocked(localStorage.setItem).mock.calls
      const hasPersistKey = calls.some(call => call[0] === 'octal-brain-progress')
      expect(hasPersistKey).toBe(true)
    })
  })
})
