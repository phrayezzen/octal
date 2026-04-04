import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useGameTimer, useStopwatch } from './useGameTimer'

/**
 * Note: useGameTimer uses refs for timeRemaining and isRunning to avoid
 * unnecessary re-renders. The returned object captures ref values at render
 * time, so we test behavior through callbacks (onTick, onComplete) rather
 * than checking returned values directly.
 */
describe('useGameTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('initialization', () => {
    it('initializes with the correct time', () => {
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60 })
      )

      // Initial render captures the initial value
      expect(result.current.timeRemaining).toBe(60)
    })

    it('does not tick without starting', () => {
      const onTick = vi.fn()
      renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(onTick).not.toHaveBeenCalled()
    })

    it('auto-starts when autoStart is true (via initial ref value)', () => {
      // autoStart=true sets isRunningRef to true during initialization
      // The useEffect then calls start(), but start() checks isRunningRef
      // and returns early since it's already "running".
      //
      // The actual interval is set up in the useEffect that calls start().
      // With fake timers, we need to ensure the effect has run.

      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, autoStart: true })
      )

      // The initial isRunningRef is set to autoStart value
      // This is captured in the returned object at render time
      expect(result.current.isRunning).toBe(true)
    })
  })

  describe('start', () => {
    it('starts the timer and begins ticking', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      expect(onTick).toHaveBeenCalledWith(59)
    })

    it('does not create multiple intervals if started twice', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      const tickCountAfterFirst = onTick.mock.calls.length

      // Try to start again - should be ignored
      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      // Should continue normally, not create a second interval
      expect(onTick.mock.calls.length).toBe(tickCountAfterFirst + 1)
    })
  })

  describe('ticking', () => {
    it('ticks at 1-second intervals', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      expect(onTick).toHaveBeenCalledTimes(1)
      expect(onTick).toHaveBeenCalledWith(59)
    })

    it('calls onTick with decreasing time values', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 10, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(onTick).toHaveBeenCalledTimes(5)
      expect(onTick).toHaveBeenNthCalledWith(1, 9)
      expect(onTick).toHaveBeenNthCalledWith(2, 8)
      expect(onTick).toHaveBeenNthCalledWith(3, 7)
      expect(onTick).toHaveBeenNthCalledWith(4, 6)
      expect(onTick).toHaveBeenNthCalledWith(5, 5)
    })
  })

  describe('onComplete', () => {
    it('fires when time reaches 0', () => {
      const onComplete = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 3, onComplete })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })
      expect(onComplete).not.toHaveBeenCalled()

      act(() => {
        vi.advanceTimersByTime(1000)
      })
      expect(onComplete).toHaveBeenCalledTimes(1)
    })

    it('stops ticking after completion', () => {
      const onTick = vi.fn()
      const onComplete = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 2, onTick, onComplete })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000) // Timer complete
      })

      const tickCount = onTick.mock.calls.length
      expect(onComplete).toHaveBeenCalled()

      act(() => {
        vi.advanceTimersByTime(3000) // Extra time
      })

      // Should not have ticked more
      expect(onTick.mock.calls.length).toBe(tickCount)
    })
  })

  describe('pause', () => {
    it('stops ticking when paused', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })
      expect(onTick).toHaveBeenCalledTimes(2)

      act(() => {
        result.current.pause()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })
      // Should still be 2, not 5
      expect(onTick).toHaveBeenCalledTimes(2)
    })

    it('preserves time value during pause', () => {
      const tickValues: number[] = []
      const onTick = vi.fn((time: number) => tickValues.push(time))
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000) // 58 remaining
      })

      act(() => {
        result.current.pause()
      })

      act(() => {
        vi.advanceTimersByTime(10000) // Lots of time passes
      })

      act(() => {
        result.current.resume()
      })

      act(() => {
        vi.advanceTimersByTime(1000) // Should continue from 58 -> 57
      })

      expect(tickValues).toContain(59)
      expect(tickValues).toContain(58)
      expect(tickValues).toContain(57)
    })
  })

  describe('resume', () => {
    it('resumes ticking after pause', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000) // 2 ticks
      })

      act(() => {
        result.current.pause()
      })

      act(() => {
        vi.advanceTimersByTime(5000) // No ticks during pause
      })

      act(() => {
        result.current.resume()
      })

      act(() => {
        vi.advanceTimersByTime(3000) // 3 more ticks
      })

      expect(onTick).toHaveBeenCalledTimes(5) // 2 + 3
    })

    it('ignores resume if already running (no duplicate intervals)', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000) // 1 tick
      })

      // Call resume while already running
      act(() => {
        result.current.resume()
      })

      act(() => {
        vi.advanceTimersByTime(1000) // Should still be 1 tick per second
      })

      expect(onTick).toHaveBeenCalledTimes(2)
    })
  })

  describe('reset', () => {
    it('stops ticking after reset', () => {
      const onTick = vi.fn()
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      const ticksBeforeReset = onTick.mock.calls.length

      act(() => {
        result.current.reset()
      })

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      // No new ticks after reset
      expect(onTick.mock.calls.length).toBe(ticksBeforeReset)
    })

    it('resets elapsed time', () => {
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60 })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(result.current.getElapsed()).toBe(5)

      act(() => {
        result.current.reset()
      })

      expect(result.current.getElapsed()).toBe(0)
    })

    it('allows restarting with reset time', () => {
      const tickValues: number[] = []
      const onTick = vi.fn((time: number) => tickValues.push(time))
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000) // 58 remaining
      })

      act(() => {
        result.current.reset(30) // Reset to 30
      })

      act(() => {
        result.current.start() // Start again
      })

      act(() => {
        vi.advanceTimersByTime(1000) // Should tick from 30 -> 29
      })

      expect(tickValues[tickValues.length - 1]).toBe(29)
    })

    it('uses initial time when reset called without argument', () => {
      const tickValues: number[] = []
      const onTick = vi.fn((time: number) => tickValues.push(time))
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60, onTick })
      )

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(50000) // Down to 10
      })

      act(() => {
        result.current.reset() // Reset to initial (60)
      })

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      expect(tickValues[tickValues.length - 1]).toBe(59)
    })
  })

  describe('getElapsed', () => {
    it('returns elapsed time in seconds', () => {
      const { result } = renderHook(() =>
        useGameTimer({ initialTime: 60 })
      )

      act(() => {
        result.current.start()
      })

      expect(result.current.getElapsed()).toBe(0)

      act(() => {
        vi.advanceTimersByTime(3000)
      })

      expect(result.current.getElapsed()).toBe(3)
    })
  })

  describe('cleanup', () => {
    it('clears interval on unmount (no memory leaks)', () => {
      const clearIntervalSpy = vi.spyOn(globalThis, 'clearInterval')

      const { result, unmount } = renderHook(() =>
        useGameTimer({ initialTime: 60 })
      )

      act(() => {
        result.current.start()
      })

      unmount()

      expect(clearIntervalSpy).toHaveBeenCalled()
      clearIntervalSpy.mockRestore()
    })
  })
})

describe('useStopwatch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('start and stop', () => {
    it('measures elapsed time correctly', () => {
      const { result } = renderHook(() => useStopwatch())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2500)
      })

      let elapsed: number = 0
      act(() => {
        elapsed = result.current.stop()
      })

      expect(elapsed).toBeCloseTo(2.5, 1)
    })
  })

  describe('getElapsed', () => {
    it('returns current elapsed time without stopping', () => {
      const { result } = renderHook(() => useStopwatch())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1500)
      })

      let elapsed: number = 0
      act(() => {
        elapsed = result.current.getElapsed()
      })

      expect(elapsed).toBeCloseTo(1.5, 1)

      // Should still be running
      act(() => {
        vi.advanceTimersByTime(1000)
      })

      act(() => {
        elapsed = result.current.getElapsed()
      })

      expect(elapsed).toBeCloseTo(2.5, 1)
    })

    it('returns 0 when not started', () => {
      const { result } = renderHook(() => useStopwatch())

      expect(result.current.getElapsed()).toBe(0)
    })
  })

  describe('reset', () => {
    it('clears the start time', () => {
      const { result } = renderHook(() => useStopwatch())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      act(() => {
        result.current.reset()
      })

      expect(result.current.getElapsed()).toBe(0)
    })
  })

  describe('stop', () => {
    it('returns 0 when called before start', () => {
      const { result } = renderHook(() => useStopwatch())

      let elapsed: number = 999
      act(() => {
        elapsed = result.current.stop()
      })

      expect(elapsed).toBe(0)
    })

    it('clears start time after stopping', () => {
      const { result } = renderHook(() => useStopwatch())

      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      act(() => {
        result.current.stop()
      })

      // After stop, getElapsed should return 0
      expect(result.current.getElapsed()).toBe(0)
    })
  })

  describe('multiple start/stop cycles', () => {
    it('handles multiple cycles correctly', () => {
      const { result } = renderHook(() => useStopwatch())

      // First cycle
      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(1000)
      })

      let elapsed1: number = 0
      act(() => {
        elapsed1 = result.current.stop()
      })

      expect(elapsed1).toBeCloseTo(1.0, 1)

      // Second cycle
      act(() => {
        result.current.start()
      })

      act(() => {
        vi.advanceTimersByTime(2000)
      })

      let elapsed2: number = 0
      act(() => {
        elapsed2 = result.current.stop()
      })

      expect(elapsed2).toBeCloseTo(2.0, 1)
    })
  })
})
