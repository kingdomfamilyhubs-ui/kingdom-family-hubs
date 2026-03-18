
/**
 * @fileOverview Growth Profile Engine
 * Logic for calculating spiritual maturity scores and growth levels.
 */

export type GrowthLevel = "Beginner" | "Growing" | "Committed" | "Leader";

export interface GrowthMetrics {
  prayerScore: number;
  studyScore: number;
  givingScore: number;
  attendanceScore: number;
  totalScore: number;
  level: GrowthLevel;
  levelIcon: string;
}

/**
 * Calculates spiritual growth metrics based on grid activity.
 */
export function calculateGrowth(data: {
  completedCoursesCount: number;
  prayerRequestsCount: number;
  transactionsCount: number;
  attendanceCount: number;
}): GrowthMetrics {
  // Prayer: 5 points per request, max 25
  const prayerScore = Math.min(data.prayerRequestsCount * 5, 25);
  
  // Study: 10 points per course, max 25
  const studyScore = Math.min(data.completedCoursesCount * 10, 25);
  
  // Giving: 25 points if any transactions exist
  const givingScore = data.transactionsCount > 0 ? 25 : 0;
  
  // Attendance: 5 points per attendance, max 25
  const attendanceScore = Math.min(data.attendanceCount * 5, 25);
  
  const totalScore = prayerScore + studyScore + givingScore + attendanceScore;
  
  let level: GrowthLevel = "Beginner";
  let levelIcon = "🌱";
  
  if (totalScore > 80) {
    level = "Leader";
    levelIcon = "👑";
  } else if (totalScore > 60) {
    level = "Committed";
    levelIcon = "🔥";
  } else if (totalScore > 30) {
    level = "Growing";
    levelIcon = "🌿";
  }
  
  return {
    prayerScore,
    studyScore,
    givingScore,
    attendanceScore,
    totalScore,
    level,
    levelIcon
  };
}
