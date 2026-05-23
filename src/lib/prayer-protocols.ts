/**
 * @fileOverview Institutional Interactive Prayer Protocols
 * Authoritative intercessory tracks for strategic Kingdom engagement.
 * Expanded with Legislative Decrees and Apostolic Mandates.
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
      },
      {
        title: "Divine Protocol",
        scripture: "Let all things be done decently and in order.",
        reference: "1 Corinthians 14:40",
        decree: "I speak that God’s anointing destroys every yoke in my life and that my soul, spirit, and body now function in order according to divine systems of protocol."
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
      },
      {
        title: "Angelic Employment",
        scripture: "Bless the Lord, ye his angels, that excel in strength, that do his commandments.",
        reference: "Psalm 103:20",
        decree: "I dispossess master spirits and employ Michael and the angelic host to handle any satanic contentions. Angels now excel in strength to marshal and protect my personage and property."
      },
      {
        title: "Muster the Arsenal",
        scripture: "The Lord is a man of war: the Lord is his name.",
        reference: "Exodus 15:3",
        decree: "Jehovah-Gibbor, contend with those who contend with me. Clothe Yourself in Your garments of war. Gather Your weaponry and ammunition from Your divine arsenal to overthrow the chariots of the enemy."
      }
    ]
  },
  {
    id: "generational-liberation",
    title: "Generational Liberation",
    subtitle: "DNA Synchronization",
    description: "Sever unholy alliances and cleanse the biological and spiritual DNA from inherited cycles.",
    icon: "🧬",
    color: "bg-indigo-600",
    category: "FAMILY",
    steps: [
      {
        title: "Severing soul ties",
        scripture: "The Spirit of the Lord God is upon me... to bind up the brokenhearted, to proclaim liberty to the captives.",
        reference: "Isaiah 61:1",
        decree: "I am liberated from generational alliances, soul ties, and spirits of inheritance. I sever them by the sword of the Lord, the blood, and the Spirit."
      },
      {
        title: "DNA Freedom",
        scripture: "The Lord thy God hath chosen thee to be a special people unto himself.",
        reference: "Deuteronomy 7:6",
        decree: "I speak to my DNA and declare that I am free from all influences passed down from one generation to another—biologically, socially, or spiritually. Father, perfect those things concerning me."
      },
      {
        title: "The Prayer Shield",
        scripture: "For I, saith the Lord, will be unto her a wall of fire round about, and will be the glory in the midst of her.",
        reference: "Zechariah 2:5",
        decree: "I decree that a prayer shield, fire walls, and a bloodline form hedges of protection around me, making it impossible for the enemy to track or trace me in the spirit."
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
      },
      {
        title: "Strangers and Walls",
        scripture: "The sons of strangers shall build up thy walls, and their kings shall minister unto me.",
        reference: "Isaiah 60:10",
        decree: "I shall be enlarged as the abundance of the sea is converted unto me. I increase in substance and prosper in the land of my assignment as an ambassador of God."
      },
      {
        title: "Prosperity Seals",
        scripture: "The Lord shall command the blessing upon thee in thy storehouses.",
        reference: "Deuteronomy 28:8",
        decree: "I release upon my life the Jabez, Abrahamic, and Jacobian anointings for wealth and prosperity, so that God’s name alone is glorified. I am daily loaded with benefits."
      }
    ]
  },
  {
    id: "chronos-alignment",
    title: "Chronos Alignment",
    subtitle: "Times and Seasons Protocol",
    description: "Synchronize your movements with the divine timetable and discern the cycles of God.",
    icon: "⏳",
    color: "bg-amber-600",
    category: "MANTLE",
    steps: [
      {
        title: "Discernment of Times",
        scripture: "And of the children of Issachar, which were men that had understanding of the times.",
        reference: "1 Chronicles 12:32",
        decree: "I function under the anointing of the sons of Issachar. God gives me the divine ability to accurately discern my times and seasons. My ears are in tune with the frequency of the Spirit."
      },
      {
        title: "Timetable Security",
        scripture: "My times are in thy hand: deliver me from the hand of mine enemies.",
        reference: "Psalm 31:15",
        decree: "I prohibit the alteration and changing of any time or laws concerning my life and ministry. I move synchronized to the orchestrated movements of God."
      }
    ]
  }
];
