/**
 * @fileOverview Institutional Daily Devotional Library
 * Authoritative spiritual coordinates for Morning, Afternoon, and Evening synchronization.
 */

export interface DevotionalSegment {
  id: "morning" | "afternoon" | "evening";
  title: string;
  subtitle: string;
  verse: string;
  reference: string;
  message: string;
  focus: string;
}

export const DAILY_DEVOTIONALS: Record<string, DevotionalSegment> = {
  morning: {
    id: "morning",
    title: "Morning Manna",
    subtitle: "Initializing Daily Mandate",
    verse: "It is of the Lord's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
    reference: "Lamentations 3:22-23",
    message: "Begin your day by synchronizing your heart with the faithfulness of God. His mercies are a fresh signal, established to secure your steps and provide the intelligence needed for today's territorial assignments. Acknowledge His presence before engaging any earthly systems.",
    focus: "Mantle Activation"
  },
  afternoon: {
    id: "afternoon",
    title: "Afternoon Alignment",
    subtitle: "Mid-Cycle Strategic Shift",
    verse: "Jesus saith unto them, My meat is to do the will of him that sent me, and to finish his work.",
    reference: "John 4:34",
    message: "In the heat of the day, maintain your focus on the primary assignment. Your strength is sustained not by earthly success, but by the completion of the Father's will. Take this coordinate to reset any drifting signals and realign your activities with the Kingdom mandate.",
    focus: "Mission Persistence"
  },
  evening: {
    id: "evening",
    title: "Evening Encounter",
    subtitle: "Territorial Rest & Archiving",
    verse: "I will both lay me down in peace, and sleep: for thou, Lord, only makest me dwell in safety.",
    reference: "Psalm 4:8",
    message: "As the sun sets, enter the secret place of the Most High. Review the tactical victories and challenges of the day, then release them into His hands. Secure your perimeter with prayer and rest in the assurance that the Lord's shield remains active over your household during the night watch.",
    focus: "Shield Security"
  }
};
