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
  },
  {
    id: "territorial-dominance",
    title: "Territorial Dominance",
    subtitle: "Land & Sector Acquisition",
    description: "Establish unshakeable spiritual coordinates over your physical neighborhood and business sector.",
    icon: "🏰",
    color: "bg-amber-600",
    category: "WARFARE",
    steps: [
      {
        title: "Claiming the Soil",
        scripture: "Every place that the sole of your foot shall tread upon, that have I given unto you.",
        reference: "Joshua 1:3",
        decree: "I stand on this land and declare it Holy Ground. I claim every square inch of this territory for the Kingdom of God. No dark altar shall stand where I tread."
      },
      {
        title: "Boundary Security",
        scripture: "He hath blessed thy children within thee. He maketh peace in thy borders.",
        reference: "Psalm 147:13-14",
        decree: "I establish fire-walls around my borders. I forbid the entry of any spirit of lack, violence, or confusion into this sector. Peace is now the guardian of my gates."
      }
    ]
  },
  {
    id: "treasury-mobilization",
    title: "Treasury Mobilization",
    subtitle: "Wealth Transfer Protocol",
    description: "Activate the wealth of the wicked and open the gates of brass for institutional provision.",
    icon: "🏦",
    color: "bg-emerald-700",
    category: "FINANCE",
    steps: [
      {
        title: "Resource Call-In",
        scripture: "I call in resources from the north, south, east, and west.",
        reference: "2 Peter 1:3",
        decree: "I war for the releasing of finances and resources that belong to me. Everything prepared for me before the foundation of the world comes to me now without delay."
      },
      {
        title: "The Cyrus Anointing",
        scripture: "I will give thee the treasures of darkness, and hidden riches of secret places.",
        reference: "Isaiah 45:3",
        decree: "Jehovah-Jireh, loose the loins of kings! Command that the two-leaved gates be opened. Grant unto me the treasures of darkness and hidden riches of secret places."
      }
    ]
  },
  {
    id: "health-vitality-sync",
    title: "Divine Vitality",
    subtitle: "Biological Alignment",
    description: "Synchronize your physical cells with the life-force of the Holy Spirit.",
    icon: "⚡",
    color: "bg-red-500",
    category: "HEALTH",
    steps: [
      {
        title: "Cellular Restoration",
        scripture: "But if the Spirit of him that raised up Jesus from the dead dwell in you, he... shall also quicken your mortal bodies.",
        reference: "Romans 8:11",
        decree: "The same power that raised Christ from the dead is now flowing through my veins. Every cell, every organ, and every system in my body is quickened and restored to its original design."
      }
    ]
  },
  {
    id: "wisdom-counsel",
    title: "Wisdom & Counsel",
    subtitle: "Intelligence Gathering",
    description: "Access the hidden mysteries and strategic counsel of the Lord for complex decisions.",
    icon: "💎",
    color: "bg-blue-800",
    category: "WISDOM",
    steps: [
      {
        title: "Depth of Insight",
        scripture: "Call unto me, and I will answer thee, and show thee great and mighty things, which thou knowest not.",
        reference: "Jeremiah 33:3",
        decree: "I receive the Spirit of Wisdom and Revelation. My eyes are opened to see the hidden paths. I receive the tactical intelligence needed for this specific mission."
      }
    ]
  }
];

/**
 * Daily Mandate Cycle Logic
 * Provides Morning, Day, and Night prayers for the 10,000 Decree Mandate.
 */
export const getDailyMandate = (date: Date) => {
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  
  return {
    morning: {
      id: "morning-manna",
      title: "Morning Manna",
      time: "05:00 - 08:00",
      decree: "I activate my mantle for today's assignment. My signal is clear, my shield is up, and my path is directed by the Lord.",
      ref: "Lamentations 3:22"
    },
    day: {
      id: "noon-day-mastery",
      title: "Noon-Day Mastery",
      time: "12:00 - 14:00",
      decree: "I occupy and dominate my current sector. I am the head and not the tail. My business and labor are blessed by the King.",
      ref: "Deuteronomy 28:13"
    },
    night: {
      id: "night-watch",
      title: "Night Watch",
      time: "21:00 - 00:00",
      decree: "I secure my perimeter. My household is covered by the blood. I rest in the secret place of the Most High.",
      ref: "Psalm 91:1"
    }
  };
};
