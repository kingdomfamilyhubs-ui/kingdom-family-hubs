/**
 * @fileOverview Institutional Interactive Prayer Protocols
 * Authoritative intercessory tracks for strategic Kingdom engagement.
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
  category: "WARFARE" | "FINANCE" | "FAMILY" | "MANTLE";
  steps: PrayerStep[];
}

export const PRAYER_PROTOCOLS: PrayerProtocol[] = [
  {
    id: "territorial-dominion",
    title: "Territorial Dominion",
    subtitle: "Clearing the Grid",
    description: "A mandate to neutralize dark spiritual nodes and establish Kingdom authority over your physical sector.",
    icon: "🏰",
    color: "bg-red-600",
    category: "WARFARE",
    steps: [
      {
        title: "Establishing the Perimeter",
        scripture: "Every place that the sole of your foot shall tread upon, that have I given unto you.",
        reference: "Joshua 1:3",
        decree: "I declare that this territory is established under the authority of the King of Kings. I claim the ground beneath my feet for the mandate of GIFsGC."
      },
      {
        title: "Binding Interference",
        scripture: "No weapon that is formed against thee shall prosper.",
        reference: "Isaiah 54:17",
        decree: "I bind every spiritual frequency that is not aligned with the Holy Spirit. I silence the voice of the stranger in this sector."
      },
      {
        title: "Releasing the Glory",
        scripture: "For the earth shall be filled with the knowledge of the glory of the Lord.",
        reference: "Habakkuk 2:14",
        decree: "I release the glory of God over this neighborhood. Let the knowledge of His presence saturate every household."
      }
    ]
  },
  {
    id: "financial-openings",
    title: "Financial Openings",
    subtitle: "Treasury Mobilization",
    description: "Protocols to break through economic blockages and synchronize your stewardship with Kingdom abundance.",
    icon: "💰",
    color: "bg-emerald-600",
    category: "FINANCE",
    steps: [
      {
        title: "Breaking the Scarcity Signal",
        scripture: "But my God shall supply all your need according to his riches in glory by Christ Jesus.",
        reference: "Philippians 4:19",
        decree: "I terminate the signal of lack and scarcity. I synchronize my finances with the unsearchable riches of Christ."
      },
      {
        title: "Activating the Tithe Shield",
        scripture: "And I will rebuke the devourer for your sakes.",
        reference: "Malachi 3:11",
        decree: "Because I am a faithful steward, I command the devourer to cease all activity against my resources. My storehouse is protected."
      },
      {
        title: "Calling Forth Provision",
        scripture: "The Lord shall command the blessing upon thee in thy storehouses.",
        reference: "Deuteronomy 28:8",
        decree: "I call forth strategic financial coordinates and opportunities. I receive the mantle of the wealthy place."
      }
    ]
  },
  {
    id: "family-shield",
    title: "Family Shield",
    subtitle: "Hub Stabilization",
    description: "Securing the home coordinate and protecting the legacy of every GIFGC family unit.",
    icon: "🏠",
    color: "bg-blue-600",
    category: "FAMILY",
    steps: [
      {
        title: "Blood Line Security",
        scripture: "And the blood shall be to you for a token upon the houses where ye are.",
        reference: "Exodus 12:13",
        decree: "I apply the blood of Jesus over my doorposts. My children and spouse are shielded from every plague and plague-carrier."
      },
      {
        title: "Unity Frequency",
        scripture: "Behold, how good and how pleasant it is for brethren to dwell together in unity!",
        reference: "Psalm 133:1",
        decree: "I command the frequency of unity to prevail in my home. Every root of discord is extracted now in Jesus' name."
      },
      {
        title: "Generation Transfer",
        scripture: "I will pour my spirit upon thy seed, and my blessing upon thine offspring.",
        reference: "Isaiah 44:3",
        decree: "I declare that my offspring are taught of the Lord. Great is the peace and the purpose of my children."
      }
    ]
  },
  {
    id: "mantle-activation",
    title: "Mantle Activation",
    subtitle: "Identity Synchronization",
    description: "Advanced protocols for those seeking to sharpen their Five Fold alignment and spiritual giftings.",
    icon: "👑",
    color: "bg-amber-600",
    category: "MANTLE",
    steps: [
      {
        title: "Discerning the Call",
        scripture: "Before I formed thee in the belly I knew thee; and before thou camest forth out of the womb I sanctified thee.",
        reference: "Jeremiah 1:5",
        decree: "I sync my heart with the original blueprint of my creation. I refuse to live in the generic; I activate my specific mandate."
      },
      {
        title: "Receiving the Impartation",
        scripture: "For I long to see you, that I may impart unto you some spiritual gift.",
        reference: "Romans 1:11",
        decree: "I open my spirit to receive the impartation of the High Command. I honor the mantle over this house and draw from its grace."
      },
      {
        title: "Polishing the Weaponry",
        scripture: "Neglect not the gift that is in thee.",
        reference: "1 Timothy 4:14",
        decree: "I sharpen my discernment. I exercise my faith. I commit to the rigorous training needed to master my Kingdom assignment."
      }
    ]
  }
];
