import type { GameResult, GameStats, Difficulty } from '../types/game';

/**
 * Calculate score for a single question based on correctness and speed.
 */
export function calculateQuestionScore(
  isCorrect: boolean,
  timeToAnswer: number, // in seconds
  difficulty: Difficulty
): number {
  if (!isCorrect) return 0;

  const basePoints: Record<Difficulty, number> = {
    easy: 100,
    medium: 150,
    hard: 200,
  };

  const base = basePoints[difficulty];

  // Speed bonus: up to 50% extra for fast answers (under 3 seconds)
  const speedBonus = Math.max(0, 1 - timeToAnswer / 6) * 0.5;

  return Math.round(base * (1 + speedBonus));
}

/**
 * Calculate the final score for a game session.
 */
export function calculateGameScore(
  correctAnswers: number,
  totalQuestions: number,
  totalTime: number, // in seconds
  difficulty: Difficulty
): number {
  const accuracy = correctAnswers / totalQuestions;
  const baseScore = correctAnswers * (difficulty === 'hard' ? 200 : difficulty === 'medium' ? 150 : 100);

  // Accuracy bonus: perfect score gets 20% bonus
  const accuracyBonus = accuracy === 1 ? 0.2 : accuracy >= 0.9 ? 0.1 : 0;

  // Time bonus: faster completion gets up to 15% bonus
  const expectedTime = totalQuestions * 5; // 5 seconds per question average
  const timeRatio = Math.min(1, expectedTime / Math.max(totalTime, 1));
  const timeBonus = timeRatio * 0.15;

  return Math.round(baseScore * (1 + accuracyBonus + timeBonus));
}

/**
 * Calculate "Brain Age" based on game performance.
 * Lower is better (like real brain age tests).
 * Range: 20 (best) to 80 (needs practice)
 */
export function calculateBrainAge(results: GameResult[]): number {
  if (results.length === 0) return 50; // Default middle age

  // Calculate average accuracy across all games
  const totalCorrect = results.reduce((sum, r) => sum + r.correctAnswers, 0);
  const totalQuestions = results.reduce((sum, r) => sum + r.totalQuestions, 0);
  const avgAccuracy = totalCorrect / totalQuestions;

  // Calculate average speed (questions per second)
  const totalTime = results.reduce((sum, r) => sum + r.timeSpent, 0);
  const avgSpeed = totalQuestions / Math.max(totalTime, 1);

  // Combine accuracy and speed into brain age
  // Perfect accuracy (1.0) + fast speed (>0.5 q/s) = age 20
  // Poor accuracy (0.5) + slow speed (<0.2 q/s) = age 80

  const accuracyScore = avgAccuracy; // 0-1
  const speedScore = Math.min(1, avgSpeed / 0.5); // 0-1, capped at 0.5 q/s

  // Weight accuracy more heavily (70%) than speed (30%)
  const combinedScore = accuracyScore * 0.7 + speedScore * 0.3;

  // Map to age range: 1.0 -> 20, 0.0 -> 80
  const brainAge = Math.round(80 - combinedScore * 60);

  return Math.max(20, Math.min(80, brainAge));
}

/**
 * Update game stats with a new result.
 */
export function updateGameStats(
  currentStats: GameStats | undefined,
  result: GameResult
): GameStats {
  const defaultStats: GameStats = {
    timesPlayed: 0,
    bestScore: 0,
    averageScore: 0,
    recentScores: [],
    bestStreak: 0,
  };

  const stats = currentStats ?? defaultStats;

  const newTimesPlayed = stats.timesPlayed + 1;
  const newBestScore = Math.max(stats.bestScore, result.score);

  // Keep last 10 scores
  const newRecentScores = [...stats.recentScores, result.score].slice(-10);

  // Calculate new average
  const newAverage =
    newRecentScores.reduce((a, b) => a + b, 0) / newRecentScores.length;

  return {
    timesPlayed: newTimesPlayed,
    bestScore: newBestScore,
    averageScore: Math.round(newAverage),
    recentScores: newRecentScores,
    bestStreak: stats.bestStreak, // Updated elsewhere based on correct answers
  };
}

/**
 * Get a rating label based on score percentage.
 */
export function getScoreRating(score: number, maxPossible: number): string {
  const percentage = score / maxPossible;

  if (percentage >= 0.95) return 'Perfect!';
  if (percentage >= 0.85) return 'Excellent!';
  if (percentage >= 0.70) return 'Great!';
  if (percentage >= 0.50) return 'Good';
  if (percentage >= 0.30) return 'Keep Practicing';
  return 'Try Again';
}

/**
 * Get a color class based on score percentage.
 */
export function getScoreColor(score: number, maxPossible: number): string {
  const percentage = score / maxPossible;

  if (percentage >= 0.85) return 'text-[#38b764]'; // Green
  if (percentage >= 0.60) return 'text-[#ffcd75]'; // Yellow
  return 'text-[#b13e53]'; // Red
}
