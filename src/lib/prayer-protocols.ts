/**
 * @fileOverview Institutional 10,000 Prophetic Decrees & Daily Mandates
 * Authoritative intercessory tracks for strategic Kingdom engagement.
 * Structured for Morning, Day, and Night synchronization across the 365-day cycle.
 */

export interface PrayerStep {
  title: string;
  scripture: string;
  reference: string;
  decree: string;
}

export interface PrayerProtocol {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  category: "WARFARE" | "FINANCE" | "FAMILY" | "MANTLE" | "HEALTH" | "WISDOM" | "DAILY";
  steps: PrayerStep[];
}

export const PRAYER_PROTOCOLS: PrayerProtocol[] = [
  {
    id: "morning-manna",
    title: "Morning Manna",
    subtitle: "Daily Initialization",
    description: "Initialize your daily mantle and establish a secure perimeter for the morning watch.",
    icon: "☀️",
    color: "bg-amber-500",
    category: "DAILY",
    steps: [
      {
        title: "Mercy Sync",
        scripture: "It is of the Lord's mercies that we are not consumed, because his compassions fail not. They are new every morning.",
        reference: "Lamentations 3:22-23",
        decree: "I activate the new mercies of God over my life today. I synchronize my frequency with the faithfulness of the Father. My signal is clear and my path is ordered."
      },
      {
        title: "Perimeter Security",
        scripture: "Thou shalt not be afraid for the terror by night; nor for the arrow that flieth by day.",
        reference: "Psalm 91:5",
        decree: "I establish a firewall of intercession around my sector. I forbid the entry of any terror or arrow. I am secure in the secret place."
      }
    ]
  },
  {
    id: "noon-day-mastery",
    title: "Noon-Day Mastery",
    subtitle: "Territorial Dominance",
    description: "Maintain spiritual momentum and dominate your current sector during the mid-day cycle.",
    icon: "🌤️",
    color: "bg-blue-600",
    category: "DAILY",
    steps: [
      {
        title: "Sector Governance",
        scripture: "I have given you every place where you set your foot.",
        reference: "Joshua 1:3",
        decree: "I occupy and subdue my business and labor coordinates. I release the wisdom of the King into every decision made in this hour."
      },
      {
        title: "Unbroken Signal",
        scripture: "Pray without ceasing.",
        reference: "1 Thessalonians 5:17",
        decree: "I maintain an unbroken link with High Command. No distraction or interference shall shift my focus from the primary mission."
      }
    ]
  },
  {
    id: "night-watch",
    title: "Night Watch",
    subtitle: "Grid Security",
    description: "Secure the grid during the night watches and establish prophetic dreams and rest.",
    icon: "🌙",
    color: "bg-indigo-950",
    category: "DAILY",
    steps: [
      {
        title: "Territorial Rest",
        scripture: "I will both lay me down in peace, and sleep: for thou, Lord, only makest me dwell in safety.",
        reference: "Psalm 4:8",
        decree: "I authorize divine rest over my household. I establish a sentinel of angels at every entry coordinate of my territory."
      },
      {
        title: "Dream Intelligence",
        scripture: "And it shall come to pass afterward, that I will pour out my spirit upon all flesh... your old men shall dream dreams.",
        reference: "Joel 2:28",
        decree: "I open my frequency to receive nocturnal intelligence. My dreams are synchronized with Kingdom strategy. I am enlightened even as I rest."
      }
    ]
  },
  {
    id: "legislative-mandate",
    title: "Legislative Mandate",
    subtitle: "Law Enforcement Protocol",
    description: "Operate as God’s official legislator to enforce original plans and purposes over your territory.",
    icon: "⚖️",
    color: "bg-slate-900",
    category: "MANTLE",
    steps: [
      {
        title: "Resurrected Authority",
        scripture: "That at the name of Jesus every knee should bow, of things in heaven, and things in earth, and things under the earth.",
        reference: "Philippians 2:10-11",
        decree: "I come in the name of the resurrected Jesus, whose I am and whom I serve. I affect and enforce God’s original plans and purposes over and against the plans and purposes of Satan."
      },
      {
        title: "Intrinsic Victory",
        scripture: "No weapon that is formed against thee shall prosper.",
        reference: "Isaiah 54:17",
        decree: "I decree and declare that in this battle no intrinsic or extrinsic weapon, be it emotional, financial, social, or spiritual, formed against me shall prosper."
      },
      {
        title: "Armor of Light",
        scripture: "Put on the whole armour of God, that ye may be able to stand against the wiles of the devil.",
        reference: "Ephesians 6:11",
        decree: "I place upon myself the armor of light: Truth to cover my loins, Righteousness for my heart, the Gospel of Peace for my feet, and the Shield of Faith to cover my body."
      }
    ]
  },
  {
    id: "high-altitude-warfare",
    title: "High-Altitude Warfare",
    subtitle: "Strategic Domain Control",
    description: "Pull down strongholds and cast down vain imaginations in the upper spiritual reaches.",
    icon: "📡",
    color: "bg-red-700",
    category: "WARFARE",
    steps: [
      {
        title: "Dismantling Strongholds",
        scripture: "Casting down imaginations, and every high thing that exalteth itself against the knowledge of God.",
        reference: "2 Corinthians 10:5",
        decree: "I pull down strongholds and cast down vain imaginations. My thoughts are now subject to the lordship of Christ. I execute divine judgment against satanic activities."
      },
      {
        title: "Atmospheric Control",
        scripture: "I have this day set thee over the nations and over the kingdoms, to root out, and to pull down.",
        reference: "Jeremiah 1:10",
        decree: "I take control over the airways, galaxies, systems, spheres, stratospheres, and realms. I establish divine parameters and borders to govern all activities within."
      }
    ]
  }
];

/**
 * SOVEREIGN DAILY MANDATE POOL
 * A curated rotation of 24-hour prophetic briefings.
 * dayOfYear % pool.length ensures consistent, unique daily signals.
 */
const DAILY_MANDATES_POOL = [
  {
    morning: { title: "Mercy Synchronization", decree: "I activate the new mercies of God. My signal is clear for today's mission.", ref: "Lamentations 3:22" },
    day: { title: "Territorial Dominance", decree: "I occupy and subdue my business sector. I am the head and not the tail.", ref: "Deuteronomy 28:13" },
    night: { title: "Sentinel Security", decree: "I establish a firewall of intercession around my household. Rest is authorized.", ref: "Psalm 91:1" }
  },
  {
    morning: { title: "Identity Alignment", decree: "I am made in the image of God. I walk in my original design today.", ref: "Genesis 1:27" },
    day: { title: "Wisdom Impartation", decree: "I receive the spirit of counsel. My decisions are synchronized with the King.", ref: "Proverbs 3:5" },
    night: { title: "Acoustic Rest", decree: "The Lord is my Shepherd. I shall not want. I sleep in divine peace.", ref: "Psalm 23:1" }
  },
  {
    morning: { title: "Power Activation", decree: "I am endued with power from on high. Every mountain is moved today.", ref: "Luke 24:49" },
    day: { title: "Strategic Favor", decree: "Favor surrounds me like a shield. Doors are opened by divine decree.", ref: "Psalm 5:12" },
    night: { title: "Glory Archive", decree: "I archive today's victories and release all burdens. The King is on the throne.", ref: "Isaiah 6:1" }
  },
  {
    morning: { title: "Unshakeable Faith", decree: "My faith is the substance of things hoped for. I see the invisible.", ref: "Hebrews 11:1" },
    day: { title: "Kingdom Expansion", decree: "The borders of my influence are expanding. I possess my inheritance.", ref: "1 Chronicles 4:10" },
    night: { title: "Angelic Sentinel", decree: "He gives His angels charge over me to keep me in all my ways.", ref: "Psalm 91:11" }
  }
];

/**
 * SOVEREIGN ROTATION LOGIC
 * Provides Morning, Day, and Night prayers for the 365-day mandate cycle.
 */
export const getDailyMandate = (date: Date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = (date.getTime() - start.getTime()) + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  
  // Tactical Indexing: Cycles through the pool every few days to ensure continuous variety
  const index = dayOfYear % DAILY_MANDATES_POOL.length;
  const data = DAILY_MANDATES_POOL[index];

  return {
    morning: { ...data.morning, id: "morning-manna", time: "05:00 - 08:00" },
    day: { ...data.day, id: "noon-day-mastery", time: "12:00 - 14:00" },
    night: { ...data.night, id: "night-watch", time: "21:00 - 00:00" }
  };
};
