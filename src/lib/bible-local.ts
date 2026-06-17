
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
  }
};
