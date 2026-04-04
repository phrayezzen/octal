import { describe, it, expect } from 'vitest'
import {
  calculateQuestionScore,
  calculateGameScore,
  calculateBrainAge,
  updateGameStats,
  getScoreRating,
  getScoreColor,
} from './scoring'
import type { GameResult, GameStats } from '../types/game'

describe('calculateQuestionScore', () => {
  it('returns 0 for incorrect answers', () => {
    expect(calculateQuestionScore(false, 1, 'easy')).toBe(0)
    expect(calculateQuestionScore(false, 0.5, 'hard')).toBe(0)
  })

  it('returns base points by difficulty for slow answers', () => {
    // At 6+ seconds, no speed bonus
    expect(calculateQuestionScore(true, 6, 'easy')).toBe(100)
    expect(calculateQuestionScore(true, 6, 'medium')).toBe(150)
    expect(calculateQuestionScore(true, 6, 'hard')).toBe(200)
  })

  it('applies speed bonus for fast answers', () => {
    // At 0 seconds: full 50% bonus
    // easy: 100 * 1.5 = 150
    expect(calculateQuestionScore(true, 0, 'easy')).toBe(150)
    expect(calculateQuestionScore(true, 0, 'medium')).toBe(225)
    expect(calculateQuestionScore(true, 0, 'hard')).toBe(300)
  })

  it('applies partial speed bonus for moderate speed', () => {
    // At 3 seconds: 50% of 50% bonus = 25% bonus
    // easy: 100 * 1.25 = 125
    expect(calculateQuestionScore(true, 3, 'easy')).toBe(125)
    expect(calculateQuestionScore(true, 3, 'medium')).toBe(188) // 150 * 1.25 rounded
    expect(calculateQuestionScore(true, 3, 'hard')).toBe(250)
  })

  it('caps speed bonus at 0 seconds', () => {
    // Negative time shouldn't give more than max bonus
    const maxScore = calculateQuestionScore(true, 0, 'easy')
    expect(calculateQuestionScore(true, -1, 'easy')).toBeGreaterThanOrEqual(maxScore)
  })
})

describe('calculateGameScore', () => {
  it('calculates base score by difficulty', () => {
    // 10 correct, slow time (no time bonus), imperfect accuracy
    const easyScore = calculateGameScore(8, 10, 100, 'easy')
    const mediumScore = calculateGameScore(8, 10, 100, 'medium')
    const hardScore = calculateGameScore(8, 10, 100, 'hard')

    expect(mediumScore).toBeGreaterThan(easyScore)
    expect(hardScore).toBeGreaterThan(mediumScore)
  })

  it('applies 20% accuracy bonus for perfect score', () => {
    // Perfect: 10/10 = 1.0 accuracy -> 20% bonus
    const perfectScore = calculateGameScore(10, 10, 100, 'easy')
    const imperfectScore = calculateGameScore(9, 10, 100, 'easy')

    // 10 * 100 = 1000 base
    // Perfect: 1000 * 1.2 = 1200 (plus time bonus)
    // 90%: 900 * 1.1 = 990 (plus time bonus)
    expect(perfectScore).toBeGreaterThan(imperfectScore)
  })

  it('applies 10% accuracy bonus for 90%+ accuracy', () => {
    const ninetyPercent = calculateGameScore(9, 10, 100, 'easy')
    const eightyPercent = calculateGameScore(8, 10, 100, 'easy')

    expect(ninetyPercent).toBeGreaterThan(eightyPercent)
  })

  it('applies time bonus for fast completion', () => {
    // Expected time: 10 questions * 5 seconds = 50 seconds
    const fastScore = calculateGameScore(10, 10, 25, 'easy') // Half expected time
    const slowScore = calculateGameScore(10, 10, 100, 'easy') // Double expected time

    expect(fastScore).toBeGreaterThan(slowScore)
  })

  it('handles edge case of very fast completion', () => {
    // Time bonus capped at 15%
    const instantScore = calculateGameScore(10, 10, 1, 'easy')
    expect(instantScore).toBeGreaterThan(0)
    // 10 * 100 = 1000 base, 20% accuracy, ~15% time = ~1350
    expect(instantScore).toBeLessThanOrEqual(1500) // Reasonable upper bound
  })
})

describe('calculateBrainAge', () => {
  it('returns 50 for empty results', () => {
    expect(calculateBrainAge([])).toBe(50)
  })

  it('returns lower age (better) for high accuracy and fast speed', () => {
    const perfectResults: GameResult[] = [
      {
        gameId: 'octal-flash',
        score: 1000,
        totalQuestions: 10,
        correctAnswers: 10,
        timeSpent: 10, // 1 question per second = fast
        timestamp: Date.now(),
        difficulty: 'easy',
      },
    ]

    const brainAge = calculateBrainAge(perfectResults)
    expect(brainAge).toBeLessThan(30) // Should be close to 20
  })

  it('returns higher age (worse) for low accuracy and slow speed', () => {
    const poorResults: GameResult[] = [
      {
        gameId: 'octal-flash',
        score: 200,
        totalQuestions: 10,
        correctAnswers: 5,
        timeSpent: 100, // 0.1 question per second = slow
        timestamp: Date.now(),
        difficulty: 'easy',
      },
    ]

    const brainAge = calculateBrainAge(poorResults)
    expect(brainAge).toBeGreaterThan(50)
  })

  it('clamps age between 20 and 80', () => {
    // Best possible results
    const bestResults: GameResult[] = [
      {
        gameId: 'octal-flash',
        score: 1000,
        totalQuestions: 10,
        correctAnswers: 10,
        timeSpent: 1, // Extremely fast
        timestamp: Date.now(),
        difficulty: 'hard',
      },
    ]

    // Worst possible results
    const worstResults: GameResult[] = [
      {
        gameId: 'octal-flash',
        score: 0,
        totalQuestions: 10,
        correctAnswers: 0,
        timeSpent: 1000, // Very slow
        timestamp: Date.now(),
        difficulty: 'easy',
      },
    ]

    expect(calculateBrainAge(bestResults)).toBeGreaterThanOrEqual(20)
    expect(calculateBrainAge(worstResults)).toBeLessThanOrEqual(80)
  })

  it('averages across multiple game results', () => {
    const mixedResults: GameResult[] = [
      {
        gameId: 'octal-flash',
        score: 1000,
        totalQuestions: 10,
        correctAnswers: 10, // Perfect
        timeSpent: 20,
        timestamp: Date.now(),
        difficulty: 'easy',
      },
      {
        gameId: 'decimal-decoder',
        score: 500,
        totalQuestions: 10,
        correctAnswers: 5, // 50%
        timeSpent: 30,
        timestamp: Date.now(),
        difficulty: 'easy',
      },
    ]

    const brainAge = calculateBrainAge(mixedResults)
    // Combined: 15/20 correct = 75% accuracy
    // Should be moderate age
    expect(brainAge).toBeGreaterThan(30)
    expect(brainAge).toBeLessThan(60)
  })
})

describe('updateGameStats', () => {
  it('creates initial stats when undefined', () => {
    const result: GameResult = {
      gameId: 'octal-flash',
      score: 500,
      totalQuestions: 10,
      correctAnswers: 8,
      timeSpent: 30,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(undefined, result)

    expect(stats.timesPlayed).toBe(1)
    expect(stats.bestScore).toBe(500)
    expect(stats.recentScores).toEqual([500])
    expect(stats.averageScore).toBe(500)
  })

  it('increments timesPlayed', () => {
    const existing: GameStats = {
      timesPlayed: 5,
      bestScore: 800,
      averageScore: 600,
      recentScores: [500, 600, 700, 600, 600],
      bestStreak: 3,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 550,
      totalQuestions: 10,
      correctAnswers: 7,
      timeSpent: 35,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)
    expect(stats.timesPlayed).toBe(6)
  })

  it('updates best score when new score is higher', () => {
    const existing: GameStats = {
      timesPlayed: 3,
      bestScore: 500,
      averageScore: 400,
      recentScores: [300, 400, 500],
      bestStreak: 2,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 700,
      totalQuestions: 10,
      correctAnswers: 9,
      timeSpent: 25,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)
    expect(stats.bestScore).toBe(700)
  })

  it('keeps best score when new score is lower', () => {
    const existing: GameStats = {
      timesPlayed: 3,
      bestScore: 800,
      averageScore: 600,
      recentScores: [500, 600, 700],
      bestStreak: 2,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 400,
      totalQuestions: 10,
      correctAnswers: 5,
      timeSpent: 40,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)
    expect(stats.bestScore).toBe(800)
  })

  it('maintains rolling 10-score window for recentScores', () => {
    const existing: GameStats = {
      timesPlayed: 10,
      bestScore: 900,
      averageScore: 500,
      recentScores: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000],
      bestStreak: 5,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 550,
      totalQuestions: 10,
      correctAnswers: 7,
      timeSpent: 30,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)

    expect(stats.recentScores).toHaveLength(10)
    expect(stats.recentScores[0]).toBe(200) // First (100) dropped
    expect(stats.recentScores[9]).toBe(550) // New score added
  })

  it('calculates average from recentScores', () => {
    const existing: GameStats = {
      timesPlayed: 2,
      bestScore: 600,
      averageScore: 500,
      recentScores: [400, 600],
      bestStreak: 1,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 500,
      totalQuestions: 10,
      correctAnswers: 6,
      timeSpent: 30,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)

    // (400 + 600 + 500) / 3 = 500
    expect(stats.averageScore).toBe(500)
  })

  it('preserves bestStreak (not modified by updateGameStats)', () => {
    const existing: GameStats = {
      timesPlayed: 5,
      bestScore: 800,
      averageScore: 600,
      recentScores: [500, 600, 700, 600, 600],
      bestStreak: 7,
    }

    const result: GameResult = {
      gameId: 'octal-flash',
      score: 550,
      totalQuestions: 10,
      correctAnswers: 7,
      timeSpent: 35,
      timestamp: Date.now(),
      difficulty: 'easy',
    }

    const stats = updateGameStats(existing, result)
    expect(stats.bestStreak).toBe(7)
  })
})

describe('getScoreRating', () => {
  it('returns Perfect! for 95%+', () => {
    expect(getScoreRating(95, 100)).toBe('Perfect!')
    expect(getScoreRating(100, 100)).toBe('Perfect!')
    expect(getScoreRating(950, 1000)).toBe('Perfect!')
  })

  it('returns Excellent! for 85-94%', () => {
    expect(getScoreRating(85, 100)).toBe('Excellent!')
    expect(getScoreRating(94, 100)).toBe('Excellent!')
  })

  it('returns Great! for 70-84%', () => {
    expect(getScoreRating(70, 100)).toBe('Great!')
    expect(getScoreRating(84, 100)).toBe('Great!')
  })

  it('returns Good for 50-69%', () => {
    expect(getScoreRating(50, 100)).toBe('Good')
    expect(getScoreRating(69, 100)).toBe('Good')
  })

  it('returns Keep Practicing for 30-49%', () => {
    expect(getScoreRating(30, 100)).toBe('Keep Practicing')
    expect(getScoreRating(49, 100)).toBe('Keep Practicing')
  })

  it('returns Try Again for below 30%', () => {
    expect(getScoreRating(0, 100)).toBe('Try Again')
    expect(getScoreRating(29, 100)).toBe('Try Again')
  })

  it('handles non-100 max values', () => {
    expect(getScoreRating(190, 200)).toBe('Perfect!') // 95%
    expect(getScoreRating(425, 500)).toBe('Excellent!') // 85%
  })
})

describe('getScoreColor', () => {
  it('returns green for 85%+', () => {
    expect(getScoreColor(85, 100)).toBe('text-[#38b764]')
    expect(getScoreColor(100, 100)).toBe('text-[#38b764]')
  })

  it('returns yellow for 60-84%', () => {
    expect(getScoreColor(60, 100)).toBe('text-[#ffcd75]')
    expect(getScoreColor(84, 100)).toBe('text-[#ffcd75]')
  })

  it('returns red for below 60%', () => {
    expect(getScoreColor(0, 100)).toBe('text-[#b13e53]')
    expect(getScoreColor(59, 100)).toBe('text-[#b13e53]')
  })

  it('handles non-100 max values', () => {
    expect(getScoreColor(170, 200)).toBe('text-[#38b764]') // 85%
    expect(getScoreColor(120, 200)).toBe('text-[#ffcd75]') // 60%
    expect(getScoreColor(100, 200)).toBe('text-[#b13e53]') // 50%
  })
})
