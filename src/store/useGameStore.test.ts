import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from './useGameStore'
import type { Question } from '../types/game'

describe('useGameStore', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame()
  })

  describe('initial state', () => {
    it('starts with idle status', () => {
      const state = useGameStore.getState()
      expect(state.status).toBe('idle')
    })

    it('has zero values for counters', () => {
      const state = useGameStore.getState()
      expect(state.currentQuestion).toBe(0)
      expect(state.totalQuestions).toBe(0)
      expect(state.score).toBe(0)
      expect(state.correctAnswers).toBe(0)
      expect(state.timeRemaining).toBe(0)
      expect(state.timeSpent).toBe(0)
    })

    it('has empty questions array', () => {
      const state = useGameStore.getState()
      expect(state.questions).toEqual([])
    })

    it('has default difficulty of easy', () => {
      const state = useGameStore.getState()
      expect(state.difficulty).toBe('easy')
    })
  })

  describe('setGame', () => {
    it('sets the game id', () => {
      useGameStore.getState().setGame('octal-flash')
      expect(useGameStore.getState().gameId).toBe('octal-flash')
    })
  })

  describe('setDifficulty', () => {
    it('sets the difficulty', () => {
      useGameStore.getState().setDifficulty('hard')
      expect(useGameStore.getState().difficulty).toBe('hard')
    })
  })

  describe('startGame', () => {
    it('sets status to playing', () => {
      useGameStore.getState().startGame(10, 60)
      expect(useGameStore.getState().status).toBe('playing')
    })

    it('sets currentQuestion to 1', () => {
      useGameStore.getState().startGame(10, 60)
      expect(useGameStore.getState().currentQuestion).toBe(1)
    })

    it('sets totalQuestions correctly', () => {
      useGameStore.getState().startGame(15, 60)
      expect(useGameStore.getState().totalQuestions).toBe(15)
    })

    it('sets timeRemaining correctly', () => {
      useGameStore.getState().startGame(10, 90)
      expect(useGameStore.getState().timeRemaining).toBe(90)
    })

    it('resets score and correctAnswers', () => {
      // First add some score
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().addScore(500)

      // Start a new game
      useGameStore.getState().startGame(10, 60)

      expect(useGameStore.getState().score).toBe(0)
      expect(useGameStore.getState().correctAnswers).toBe(0)
    })

    it('resets timeSpent to 0', () => {
      useGameStore.getState().startGame(10, 60)
      expect(useGameStore.getState().timeSpent).toBe(0)
    })
  })

  describe('nextQuestion', () => {
    it('increments currentQuestion', () => {
      useGameStore.getState().startGame(10, 60)
      expect(useGameStore.getState().currentQuestion).toBe(1)

      useGameStore.getState().nextQuestion()
      expect(useGameStore.getState().currentQuestion).toBe(2)

      useGameStore.getState().nextQuestion()
      expect(useGameStore.getState().currentQuestion).toBe(3)
    })

    it('auto-finishes when currentQuestion >= totalQuestions', () => {
      useGameStore.getState().startGame(3, 60)
      expect(useGameStore.getState().currentQuestion).toBe(1)

      useGameStore.getState().nextQuestion() // 2
      expect(useGameStore.getState().status).toBe('playing')

      useGameStore.getState().nextQuestion() // 3
      expect(useGameStore.getState().status).toBe('playing')

      useGameStore.getState().nextQuestion() // >= 3, should finish
      expect(useGameStore.getState().status).toBe('finished')
    })
  })

  describe('answerQuestion', () => {
    const mockQuestions: Question[] = [
      { id: 1, prompt: 'Q1', correctAnswer: '10' },
      { id: 2, prompt: 'Q2', correctAnswer: '20' },
      { id: 3, prompt: 'Q3', correctAnswer: '30' },
    ]

    beforeEach(() => {
      useGameStore.getState().setQuestions(mockQuestions)
      useGameStore.getState().startGame(3, 60)
    })

    it('updates the question with user answer', () => {
      useGameStore.getState().answerQuestion('10', true, 2.5)

      const questions = useGameStore.getState().questions
      expect(questions[0].userAnswer).toBe('10')
    })

    it('updates the question with isCorrect flag', () => {
      useGameStore.getState().answerQuestion('10', true, 2.5)

      const questions = useGameStore.getState().questions
      expect(questions[0].isCorrect).toBe(true)
    })

    it('updates the question with timeToAnswer', () => {
      useGameStore.getState().answerQuestion('10', true, 2.5)

      const questions = useGameStore.getState().questions
      expect(questions[0].timeToAnswer).toBe(2.5)
    })

    it('increments correctAnswers when answer is correct', () => {
      expect(useGameStore.getState().correctAnswers).toBe(0)

      useGameStore.getState().answerQuestion('10', true, 2.5)
      expect(useGameStore.getState().correctAnswers).toBe(1)

      useGameStore.getState().nextQuestion()
      useGameStore.getState().answerQuestion('20', true, 3.0)
      expect(useGameStore.getState().correctAnswers).toBe(2)
    })

    it('does not increment correctAnswers when answer is wrong', () => {
      useGameStore.getState().answerQuestion('wrong', false, 2.5)
      expect(useGameStore.getState().correctAnswers).toBe(0)
    })

    it('handles answering subsequent questions', () => {
      useGameStore.getState().answerQuestion('10', true, 2.0)
      useGameStore.getState().nextQuestion()
      useGameStore.getState().answerQuestion('wrong', false, 3.0)
      useGameStore.getState().nextQuestion()
      useGameStore.getState().answerQuestion('30', true, 1.5)

      const questions = useGameStore.getState().questions
      expect(questions[0].isCorrect).toBe(true)
      expect(questions[1].isCorrect).toBe(false)
      expect(questions[2].isCorrect).toBe(true)
      expect(useGameStore.getState().correctAnswers).toBe(2)
    })
  })

  describe('addScore', () => {
    it('adds points to score', () => {
      useGameStore.getState().addScore(100)
      expect(useGameStore.getState().score).toBe(100)

      useGameStore.getState().addScore(50)
      expect(useGameStore.getState().score).toBe(150)
    })
  })

  describe('tickTimer', () => {
    it('only ticks when status is playing', () => {
      // Idle state - should not tick
      useGameStore.setState({ timeRemaining: 60 })
      useGameStore.getState().tickTimer()
      expect(useGameStore.getState().timeRemaining).toBe(60)

      // Playing state - should tick
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().tickTimer()
      expect(useGameStore.getState().timeRemaining).toBe(59)
    })

    it('does not tick when paused', () => {
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().pauseGame()

      useGameStore.getState().tickTimer()
      expect(useGameStore.getState().timeRemaining).toBe(60)
    })

    it('increments timeSpent', () => {
      useGameStore.getState().startGame(10, 60)
      expect(useGameStore.getState().timeSpent).toBe(0)

      useGameStore.getState().tickTimer()
      expect(useGameStore.getState().timeSpent).toBe(1)

      useGameStore.getState().tickTimer()
      expect(useGameStore.getState().timeSpent).toBe(2)
    })

    it('auto-finishes when time reaches 0', () => {
      useGameStore.getState().startGame(10, 2)

      useGameStore.getState().tickTimer() // 1 remaining
      expect(useGameStore.getState().status).toBe('playing')
      expect(useGameStore.getState().timeRemaining).toBe(1)

      useGameStore.getState().tickTimer() // 0 remaining
      expect(useGameStore.getState().status).toBe('finished')
      expect(useGameStore.getState().timeRemaining).toBe(0)
    })

    it('does not go below 0', () => {
      useGameStore.getState().startGame(10, 1)
      useGameStore.getState().tickTimer()
      useGameStore.getState().tickTimer() // Extra tick should not go negative

      expect(useGameStore.getState().timeRemaining).toBe(0)
    })
  })

  describe('pauseGame', () => {
    it('sets status to paused', () => {
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().pauseGame()
      expect(useGameStore.getState().status).toBe('paused')
    })
  })

  describe('resumeGame', () => {
    it('sets status back to playing', () => {
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().pauseGame()
      expect(useGameStore.getState().status).toBe('paused')

      useGameStore.getState().resumeGame()
      expect(useGameStore.getState().status).toBe('playing')
    })
  })

  describe('finishGame', () => {
    it('sets status to finished', () => {
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().finishGame()
      expect(useGameStore.getState().status).toBe('finished')
    })
  })

  describe('resetGame', () => {
    it('returns all values to initial state', () => {
      // Set up a game with various state
      useGameStore.getState().setGame('octal-flash')
      useGameStore.getState().setDifficulty('hard')
      useGameStore.getState().setQuestions([
        { id: 1, prompt: 'Q1', correctAnswer: '10' },
      ])
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().addScore(500)
      useGameStore.getState().tickTimer()

      // Reset
      useGameStore.getState().resetGame()

      const state = useGameStore.getState()
      expect(state.status).toBe('idle')
      expect(state.currentQuestion).toBe(0)
      expect(state.totalQuestions).toBe(0)
      expect(state.score).toBe(0)
      expect(state.correctAnswers).toBe(0)
      expect(state.timeRemaining).toBe(0)
      expect(state.timeSpent).toBe(0)
      expect(state.questions).toEqual([])
    })

    it('preserves gameId and difficulty after reset', () => {
      useGameStore.getState().setGame('octal-flash')
      useGameStore.getState().setDifficulty('hard')
      useGameStore.getState().startGame(10, 60)
      useGameStore.getState().resetGame()

      // gameId and difficulty are NOT reset (they're config, not state)
      expect(useGameStore.getState().gameId).toBe('octal-flash')
      expect(useGameStore.getState().difficulty).toBe('hard')
    })
  })

  describe('setQuestions', () => {
    it('sets the questions array', () => {
      const questions: Question[] = [
        { id: 1, prompt: 'What is 10₈?', correctAnswer: '8' },
        { id: 2, prompt: 'What is 20₈?', correctAnswer: '16' },
      ]

      useGameStore.getState().setQuestions(questions)
      expect(useGameStore.getState().questions).toEqual(questions)
    })
  })

  describe('getCurrentQuestion', () => {
    const mockQuestions: Question[] = [
      { id: 1, prompt: 'Q1', correctAnswer: '10' },
      { id: 2, prompt: 'Q2', correctAnswer: '20' },
      { id: 3, prompt: 'Q3', correctAnswer: '30' },
    ]

    beforeEach(() => {
      useGameStore.getState().setQuestions(mockQuestions)
    })

    it('returns null when currentQuestion is 0 (idle)', () => {
      expect(useGameStore.getState().getCurrentQuestion()).toBeNull()
    })

    it('returns the current question during gameplay', () => {
      useGameStore.getState().startGame(3, 60)

      const q1 = useGameStore.getState().getCurrentQuestion()
      expect(q1?.id).toBe(1)
      expect(q1?.prompt).toBe('Q1')

      useGameStore.getState().nextQuestion()
      const q2 = useGameStore.getState().getCurrentQuestion()
      expect(q2?.id).toBe(2)
    })

    it('returns null for invalid indices', () => {
      useGameStore.getState().startGame(3, 60)

      // Manually set an invalid index
      useGameStore.setState({ currentQuestion: 100 })
      expect(useGameStore.getState().getCurrentQuestion()).toBeNull()

      useGameStore.setState({ currentQuestion: -1 })
      expect(useGameStore.getState().getCurrentQuestion()).toBeNull()
    })

    it('returns null when questions array is empty', () => {
      useGameStore.getState().setQuestions([])
      useGameStore.getState().startGame(3, 60)
      expect(useGameStore.getState().getCurrentQuestion()).toBeNull()
    })
  })
})
