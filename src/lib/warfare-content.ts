import { Bird, Crown, Anchor, Swords, Shield, Zap, Flame, Target, BookOpen, Globe, Activity, ShieldAlert, Cpu } from "lucide-react";

/**
 * @fileOverview Advanced Spiritual Warfare Intelligence
 * Elite tactical data for the Three-Fold Force: Eagles (Air), Lions (Land), and Authorities (Marine).
 */

export interface WarfareModule {
  id: string;
  title: string;
  force: "AIR" | "LAND" | "MARINE";
  description: string;
  target: string;
  icon: any;
  color: string;
  glowColor: string;
  specs: {
    forceStrength: number;
    intelAccuracy: number;
    armorIntegrity: number;
  };
  weaponry: {
    name: string;
    scripture: string;
    description: string;
    type: "OFFENSIVE" | "DEFENSIVE" | "STRATEGIC";
  }[];
  briefings: {
    title: string;
    content: string;
    level: "RESTRICTED" | "SECRET" | "TOP_SECRET";
  }[];
  specializedGear: {
    name: string;
    purpose: string;
    icon: any;
  }[];
  objective: string;
}

export const WARFARE_DATA: Record<string, WarfareModule> = {
  eagles: {
    id: "eagles",
    title: "Air Force: The Eagles",
    force: "AIR",
    description: "Commanding the spiritual dimensions and high places. The Eagles are trained to detect and dismantle principalities before they manifest on the earth.",
    target: "Forces in Heavenly Places (Ephesians 6:12)",
    icon: Bird,
    color: "bg-blue-600",
    glowColor: "shadow-blue-500/50",
    specs: { forceStrength: 92, intelAccuracy: 98, armorIntegrity: 85 },
    objective: "To maintain aerial dominance by establishing unbroken intercessory signals and prophetic clarity.",
    weaponry: [
      { name: "Prophetic Decree", scripture: "Job 22:28", description: "The power to declare a thing and see it established in the heavens.", type: "OFFENSIVE" },
      { name: "The Sword of the Spirit", scripture: "Hebrews 4:12", description: "Sharp discernment to divide soul and spirit, detecting high-level interference.", type: "STRATEGIC" },
      { name: "Atmospheric Praise", scripture: "Psalm 149:6", description: "A high-frequency signal that binds kings with chains and nobles with iron fetters.", type: "DEFENSIVE" }
    ],
    specializedGear: [
      { name: "Prophetic Lens", purpose: "Distant detection of demonic nodes.", icon: Target },
      { name: "Intercessory Shield", purpose: "Aura protection during high-altitude prayer.", icon: Shield }
    ],
    briefings: [
      { title: "Principality Detection", content: "Learn to identify the shifting shadows in the spiritual climate of your territory.", level: "SECRET" },
      { title: "Aerial Synchronization", content: "How to align your prayer signal with the Global Command frequency for maximum impact.", level: "TOP_SECRET" },
      { title: "Dismantling High Altars", content: "Procedures for neutralizing dark spiritual nodes established in high-altitude influence.", level: "RESTRICTED" }
    ]
  },
  lions: {
    id: "lions",
    title: "Land Force: The Lions",
    force: "LAND",
    description: "Dominating and subduing the earth. The Lions are the ground force responsible for territorial governance, community impact, and Kingdom culture establishment.",
    target: "Territorial Spirits & Earthly Systems",
    icon: Crown,
    color: "bg-amber-600",
    glowColor: "shadow-amber-500/50",
    specs: { forceStrength: 98, intelAccuracy: 88, armorIntegrity: 95 },
    objective: "To subdue the earth, ensuring every neighborhood hub operates under the authority of the King.",
    weaponry: [
      { name: "Territorial Boldness", scripture: "Proverbs 28:1", description: "The righteous are as bold as a lion to walk into any dark sector.", type: "OFFENSIVE" },
      { name: "Stewardship Authority", scripture: "Genesis 1:28", description: "The mandate to occupy, multiply, and have dominion over the physical realm.", type: "STRATEGIC" },
      { name: "Institutional Integrity", scripture: "Psalm 15", description: "An unshakeable character shield that prevents systemic infiltration.", type: "DEFENSIVE" }
    ],
    specializedGear: [
      { name: "Mantle of Dominion", purpose: "Territorial claiming and anchoring.", icon: Globe },
      { name: "Truth Girdle", purpose: "Core stability during physical confrontation.", icon: ShieldAlert }
    ],
    briefings: [
      { title: "Sector Governance", content: "Establishing the protocols of the Kingdom within your local compound or neighborhood.", level: "RESTRICTED" },
      { title: "Subduing the Earth", content: "Practical strategies for bringing physical systems into alignment with spiritual truth.", level: "SECRET" },
      { title: "The Roar of Authority", content: "Utilizing the voice of leadership to shift community culture and silence opposition.", level: "TOP_SECRET" }
    ]
  },
  authorities: {
    id: "authorities",
    title: "Marine Force: The Authorities",
    force: "MARINE",
    description: "Commanding the deep. The Authorities are specialized in subduing forces within the waters and dealing with deep spiritual roots and deliverance.",
    target: "Deep-Sea Entities & Ancestral Roots",
    icon: Anchor,
    color: "bg-cyan-700",
    glowColor: "shadow-cyan-500/50",
    specs: { forceStrength: 85, intelAccuracy: 92, armorIntegrity: 90 },
    objective: "To neutralize deep-seated spiritual interference and secure the gates of the deep.",
    weaponry: [
      { name: "The Blood Covenant", scripture: "Revelation 12:11", description: "The ultimate seal that protects against deep-sea currents and ancient roots.", type: "DEFENSIVE" },
      { name: "Mantle of Deliverance", scripture: "Obadiah 1:17", description: "The power to establish holiness and deliverance in Zion.", type: "OFFENSIVE" },
      { name: "Strategic Silence", scripture: "Habakkuk 2:20", description: "Waiting on the Lord to detect deep-water movements in the enemy grid.", type: "STRATEGIC" }
    ],
    specializedGear: [
      { name: "Deliverance Sensor", purpose: "Identifying ancestral blockage frequencies.", icon: Activity },
      { name: "Deep-Dive Respirator", purpose: "Extended immersion in spiritual research.", icon: Cpu }
    ],
    briefings: [
      { title: "Deep-Sea Intelligence", content: "Understanding the hidden movements within the marine spiritual dimensions.", level: "SECRET" },
      { title: "Root Extraction", content: "Procedures for identifying and removing ancestral strongholds from the citizen dossier.", level: "TOP_SECRET" },
      { title: "Securing the Gates", content: "How to maintain a spiritual shield around the entry points of your community.", level: "RESTRICTED" }
    ]
  }
};
