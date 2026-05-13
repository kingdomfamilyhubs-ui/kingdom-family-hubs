
/**
 * @fileOverview Growth Profile Engine
 * Logic for calculating spiritual maturity scores and growth levels.
 * Updated to include Kids Ministry Adventures.
 */

export type GrowthLevel = "Beginner" | "Growing" | "Committed" | "Leader";

export interface GrowthMetrics {
  prayerScore: number;
  studyScore: number;
  givingScore: number;
  attendanceScore: number;
  engagementScore: number;
  kidsScore: number;
  totalScore: number;
  level: GrowthLevel;
  levelIcon: string;
}

/**
 * Calculates spiritual growth metrics based on real-time grid activity.
 */
export function calculateGrowth(data: {
  completedCoursesCount: number;
  prayerRequestsCount: number;
  intercessionCount: number;
  transactionsCount: number;
  attendanceCount: number;
  postsCount: number;
  kidsAdventuresCount: number;
}): GrowthMetrics {
  // Spiritual Devotion (Prayer & Intercession)
  const prayerScore = Math.min((data.prayerRequestsCount * 3) + (data.intercessionCount * 2), 20);
  
  // Mastery (Study & Academy)
  const studyScore = Math.min(data.completedCoursesCount * 10, 25);
  
  // Stewardship (Giving & Finance)
  const givingScore = data.transactionsCount > 0 ? 25 : 0;
  
  // Presence (Attendance & Hub Activity)
  const attendanceScore = Math.min(data.attendanceCount * 5, 20);

  // Engagement (Community & Post activity)
  const engagementScore = Math.min(data.postsCount * 2, 10);

  // Kids Adventure Mastery (The next generation)
  const kidsScore = Math.min(data.kidsAdventuresCount * 5, 20);
  
  const rawTotal = prayerScore + studyScore + givingScore + attendanceScore + engagementScore + kidsScore;
  const totalScore = Math.min(rawTotal, 100);
  
  let level: GrowthLevel = "Beginner";
  let levelIcon = "🌱";
  
  if (totalScore > 85) {
    level = "Leader";
    levelIcon = "👑";
  } else if (totalScore > 65) {
    level = "Committed";
    levelIcon = "🔥";
  } else if (totalScore > 35) {
    level = "Growing";
    levelIcon = "🌿";
  }
  
  return {
    prayerScore,
    studyScore,
    givingScore,
    attendanceScore,
    engagementScore,
    kidsScore,
    totalScore,
    level,
    levelIcon
  };
}
