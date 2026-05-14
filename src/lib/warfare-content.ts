
import { Bird, Crown, Anchor, Swords, Shield, Zap, Flame, Target, BookOpen, Globe } from "lucide-react";

/**
 * @fileOverview Spiritual Warfare Intelligence
 * Tactical data for the Three-Fold Force: Eagles (Air), Lions (Land), and Authorities (Marine).
 */

export interface WarfareModule {
  id: string;
  title: string;
  force: "AIR" | "LAND" | "MARINE";
  description: string;
  target: string;
  icon: any;
  color: string;
  weaponry: {
    name: string;
    scripture: string;
    description: string;
  }[];
  briefings: {
    title: string;
    content: string;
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
    objective: "To maintain aerial dominance by establishing unbroken intercessory signals and prophetic clarity.",
    weaponry: [
      { name: "Prophetic Decree", scripture: "Job 22:28", description: "The power to declare a thing and see it established in the heavens." },
      { name: "The Sword of the Spirit", scripture: "Hebrews 4:12", description: "Sharp discernment to divide soul and spirit, detecting high-level interference." },
      { name: "Atmospheric Praise", scripture: "Psalm 149:6", description: "A high-frequency signal that binds kings with chains and nobles with iron fetters." }
    ],
    briefings: [
      { title: "Principality Detection", content: "Learn to identify the shifting shadows in the spiritual climate of your territory." },
      { title: "Aerial Synchronization", content: "How to align your prayer signal with the Global Command frequency for maximum impact." },
      { title: "Dismantling High Altars", content: "Procedures for neutralizing dark spiritual nodes established in high-altitude influence." }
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
    objective: "To subdue the earth, ensuring every neighborhood hub operates under the authority of the King.",
    weaponry: [
      { name: "Territorial Boldness", scripture: "Proverbs 28:1", description: "The righteous are as bold as a lion to walk into any dark sector." },
      { name: "Stewardship Authority", scripture: "Genesis 1:28", description: "The mandate to occupy, multiply, and have dominion over the physical realm." },
      { name: "Institutional Integrity", scripture: "Psalm 15", description: "An unshakeable character shield that prevents systemic infiltration." }
    ],
    briefings: [
      { title: "Sector Governance", content: "Establishing the protocols of the Kingdom within your local compound or neighborhood." },
      { title: "Subduing the Earth", content: "Practical strategies for bringing physical systems into alignment with spiritual truth." },
      { title: "The Roar of Authority", content: "Utilizing the voice of leadership to shift community culture and silence opposition." }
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
    objective: "To neutralize deep-seated spiritual interference and secure the gates of the deep.",
    weaponry: [
      { name: "The Blood Covenant", scripture: "Revelation 12:11", description: "The ultimate seal that protects against deep-sea currents and ancient roots." },
      { name: "Mantle of Deliverance", scripture: "Obadiah 1:17", description: "The power to establish holiness and deliverance in Zion." },
      { name: "Strategic Silence", scripture: "Habakkuk 2:20", description: "Waiting on the Lord to detect deep-water movements in the enemy grid." }
    ],
    briefings: [
      { title: "Deep-Sea Intelligence", content: "Understanding the hidden movements within the marine spiritual dimensions." },
      { title: "Root Extraction", content: "Procedures for identifying and removing ancestral strongholds from the citizen dossier." },
      { title: "Securing the Gates", content: "How to maintain a spiritual shield around the entry points of your community." }
    ]
  }
};
