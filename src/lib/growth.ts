/**
 * @fileOverview Growth Profile Engine
 * Logic for calculating spiritual maturity scores and growth levels.
 * Updated to include Bible reading tracking.
 */

export type GrowthLevel = "Beginner" | "Growing" | "Committed" | "Leader";

export interface GrowthMetrics {
  prayerScore: number;
  studyScore: number;
  givingScore: number;
  attendanceScore: number;
  engagementScore: number;
  kidsScore: number;
  devotionScore: number;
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
  completedDevotionsCount: number;
  bibleReadingCount: number;
}): GrowthMetrics {
  // Spiritual Devotion (Prayer & Intercession)
  const prayerScore = Math.min((data.prayerRequestsCount * 3) + (data.intercessionCount * 2), 15);
  
  // Daily Synchronization (Devotions)
  const devotionScore = Math.min(data.completedDevotionsCount * 2, 15);
  
  // Mastery (Study & Academy & Bible Reading)
  // Bible reading adds up to 5 points (0.1 per chapter)
  const readingContribution = Math.min(data.bibleReadingCount * 0.1, 5);
  const studyScore = Math.min((data.completedCoursesCount * 10) + readingContribution, 20);
  
  // Stewardship (Giving & Finance)
  const givingScore = data.transactionsCount > 0 ? 20 : 0;
  
  // Presence (Attendance & Hub Activity)
  const attendanceScore = Math.min(data.attendanceCount * 5, 15);

  // Engagement (Community & Post activity)
  const engagementScore = Math.min(data.postsCount * 2, 5);

  // Kids Adventure Mastery
  const kidsScore = Math.min(data.kidsAdventuresCount * 5, 10);
  
  const rawTotal = prayerScore + studyScore + givingScore + attendanceScore + engagementScore + kidsScore + devotionScore;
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
    devotionScore,
    totalScore,
    level,
    levelIcon
  };
}
