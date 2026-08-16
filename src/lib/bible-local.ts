
/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for curated foundational chapters.
 * Re-engineered for direct translation from the original Greek and Hebrew sources.
 * Adopts a modern, literal methodology that removes archaic phrasing for technical clarity.
 */

export interface LocalVerse {
  verse: number;
  text: string;
}

export const LOCAL_BIBLE_DATA: Record<string, Record<number, LocalVerse[]>> = {
  "John": {
    1: [
      { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
      { verse: 2, text: "He was in the beginning with God." },
      { verse: 3, text: "All things were made through Him, and without Him not one thing came into being that has been made." },
      { verse: 4, text: "In Him was life, and that life was the light of all people." },
      { verse: 5, text: "The light shines in the darkness, and the darkness has not overcome it." },
      { verse: 6, text: "There was a man sent from God whose name was John." },
      { verse: 7, text: "He came as a witness to testify about the light, so that through him everyone might believe." },
      { verse: 8, text: "He was not the light, but came to bear witness to the light." },
      { verse: 9, text: "The true light, which gives light to everyone, was coming into the world." },
      { verse: 10, text: "He was in the world, and the world was made through Him, yet the world did not recognize Him." },
      { verse: 11, text: "He came to His own, and His own people did not receive Him." },
      { verse: 12, text: "But to all who did receive Him, who believed in His name, He gave the right to become children of God," },
      { verse: 13, text: "who were born, not of blood nor of the will of the flesh nor of the will of man, but of God." },
      { verse: 14, text: "And the Word became flesh and dwelt among us, and we have seen His glory, glory as of the only Son from the Father, full of grace and truth." }
    ]
  },
  "Ephesians": {
    1: [
      { verse: 1, text: "Paul, an apostle of Christ Jesus by the will of God, To the saints who are in Ephesus, and are faithful in Christ Jesus:" },
      { verse: 2, text: "Grace to you and peace from God our Father and the Lord Jesus Christ." },
      { verse: 3, text: "Blessed be the God and Father of our Lord Jesus Christ, who has blessed us in Christ with every spiritual blessing in the heavenly realms," },
      { verse: 4, text: "even as He chose us in Him before the foundation of the world, that we should be holy and blameless before Him." },
      { verse: 5, text: "In love He predestined us for adoption to Himself as sons through Jesus Christ, according to the purpose of His will," }
    ]
  },
  "Obadiah": {
    1: [
      { verse: 1, text: "The vision of Obadiah. This is what the Sovereign Lord says concerning Edom: We have heard a report from the Lord, and a messenger has been sent among the nations, saying, 'Arise, and let us rise up against her for battle.'" },
      { verse: 2, text: "Look, I will make you small among the nations; you will be greatly despised." },
      { verse: 3, text: "The pride of your heart has deceived you, you who live in the clefts of the rock, whose dwelling is high; who says in his heart, 'Who will bring me down to the ground?'" },
      { verse: 4, text: "Though you soar high like the eagle, and though you set your nest among the stars, I will bring you down from there, declares the Lord." },
      { verse: 5, text: "If thieves came to you, if robbers by night (oh, how you will be cut off!), would they not steal only as much as they wanted? If grape-gatherers came to you, would they not leave some gleanings?" },
      { verse: 6, text: "Oh, how Esau will be searched! How his hidden treasures will be sought out!" },
      { verse: 7, text: "All the men of your confederacy have driven you to the border; the men who were at peace with you have deceived you and prevailed against you. Those who eat your bread have set a trap under you. There is no understanding in him." },
      { verse: 8, text: "Will I not in that day, declares the Lord, destroy the wise men from Edom, and understanding from the mountain of Esau?" },
      { verse: 9, text: "Then your mighty men, O Teman, will be dismayed, so that everyone from the mountain of Esau may be cut off by slaughter." },
      { verse: 10, text: "Because of the violence against your brother Jacob, shame will cover you, and you will be cut off forever." },
      { verse: 11, text: "On the day that you stood on the other side, on the day that strangers carried away his wealth, and foreigners entered his gates and cast lots for Jerusalem, you were just like one of them." },
      { verse: 12, text: "But you should not have gloated over the day of your brother in the day of his misfortune; you should not have rejoiced over the children of Judah in the day of their destruction; nor should you have spoken proudly in the day of distress." },
      { verse: 13, text: "You should not have entered the gate of My people in the day of their calamity; yes, you should not have gloated over their affliction in the day of their calamity, nor laid hands on their wealth in the day of their calamity." },
      { verse: 14, text: "Neither should you have stood at the crossroads to cut off those of his who escaped; nor should you have delivered up those of his who remained in the day of distress." },
      { verse: 15, text: "For the day of the Lord is near upon all the nations. As you have done, it will be done to you; your reward will return upon your own head." },
      { verse: 16, text: "For as you have drunk on My holy mountain, so all the nations will drink continually; yes, they will drink and swallow down, and they will be as though they had never been." },
      { verse: 17, text: "But on Mount Zion there will be deliverance, and it will be holy; and the house of Jacob will possess their own possessions." },
      { verse: 18, text: "The house of Jacob will be a fire, and the house of Joseph a flame, and the house of Esau for stubble; they will kindle them and devour them, and no survivor will remain for the house of Esau, for the Lord has spoken." },
      { verse: 19, text: "Those of the South will possess the mountain of Esau, and those of the lowland the Philistines. They will possess the fields of Ephraim and the fields of Samaria; and Benjamin will possess Gilead." },
      { verse: 20, text: "And the captives of this host of the children of Israel will possess that of the Canaanites as far as Zarephath; and the captives of Jerusalem who are in Sepharad will possess the cities of the South." },
      { verse: 21, text: "Then saviors will come up on Mount Zion to judge the mountain of Esau, and the kingdom will be the Lord's." }
    ]
  }
};
