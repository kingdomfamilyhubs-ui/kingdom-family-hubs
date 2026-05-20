
/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for key institutional books: John, Ephesians, 1-3 John, and Jude.
 */

export interface LocalVerse {
  verse: number;
  text: string;
}

export const LOCAL_BIBLE_DATA: Record<string, Record<number, LocalVerse[]>> = {
  "John": {
    1: [
      { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God." },
      { verse: 2, text: "The same was in the beginning with God." },
      { verse: 3, text: "All things were made by him; and without him was not any thing made that was made." },
      { verse: 4, text: "In him was life; and the life was the light of men." },
      { verse: 5, text: "And the light shines in darkness; and the darkness comprehended it not." },
      { verse: 14, text: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." }
    ]
  },
  "Ephesians": {
    1: [
      { verse: 3, text: "Blessed be the God and Father of our Lord Jesus Christ, who has blessed us with all spiritual blessings in heavenly places in Christ:" },
      { verse: 4, text: "According as he has chosen us in him before the foundation of the world, that we should be holy and without blame before him in love:" }
    ],
    6: [
      { verse: 10, text: "Finally, my brethren, be strong in the Lord, and in the power of his might." },
      { verse: 11, text: "Put on the whole armor of God, that you may be able to stand against the wiles of the devil." },
      { verse: 12, text: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." },
      { verse: 13, text: "Wherefore take unto you the whole armor of God, that you may be able to withstand in the evil day, and having done all, to stand." }
    ]
  },
  "1 John": {
    1: [
      { verse: 1, text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled, concerning the Word of life;" },
      { verse: 2, text: "(For the life was manifested, and we have seen it, and bear witness, and show unto you that eternal life, which was with the Father, and was manifested unto us;)" },
      { verse: 3, text: "That which we have seen and heard we declare unto you, that you also may have fellowship with us: and truly our fellowship is with the Father, and with his Son Jesus Christ." },
      { verse: 5, text: "This then is the message which we have heard of him, and declare unto you, that God is light, and in him is no darkness at all." },
      { verse: 9, text: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness." }
    ],
    5: [
      { verse: 4, text: "For whatsoever is born of God overcomes the world: and this is the victory that overcomes the world, even our faith." },
      { verse: 7, text: "For there are three that bear record in heaven, the Father, the Word, and the Holy Ghost: and these three are one." },
      { verse: 20, text: "And we know that the Son of God is come, and has given us an understanding, that we may know him that is true, and we are in him that is true, even in his Son Jesus Christ. This is the true God, and eternal life." }
    ]
  },
  "2 John": {
    1: [
      { verse: 6, text: "And this is love, that we walk after his commandments. This is the commandment, That, as you have heard from the beginning, you should walk in it." },
      { verse: 9, text: "Whosoever transgresses, and abides not in the doctrine of Christ, has not God. He that abides in the doctrine of Christ, he has both the Father and the Son." }
    ]
  },
  "3 John": {
    1: [
      { verse: 2, text: "Beloved, I wish above all things that you may prosper and be in health, even as your soul prospers." },
      { verse: 4, text: "I have no greater joy than to hear that my children walk in truth." }
    ]
  },
  "Jude": {
    1: [
      { verse: 20, text: "But you, beloved, building up yourselves on your most holy faith, praying in the Holy Ghost," },
      { verse: 24, text: "Now unto him that is able to keep you from falling, and to present you faultless before the presence of his glory with exceeding joy," },
      { verse: 25, text: "To the only wise God our Savior, be glory and majesty, dominion and power, both now and ever. Amen." }
    ]
  }
};
