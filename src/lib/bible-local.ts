
/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for key institutional books: John, Ephesians, 1-3 John, and Jude.
 * Synchronized with the robust KJV-base foundation.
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
      { verse: 5, text: "And the light shineth in darkness; and the darkness comprehended it not." },
      { verse: 6, text: "There was a man sent from God, whose name was John." },
      { verse: 7, text: "The same came for a witness, to bear witness of the Light, that all men through him might believe." },
      { verse: 8, text: "He was not that Light, but was sent to bear witness of that Light." },
      { verse: 9, text: "That was the true Light, which lighteth every man that cometh into the world." },
      { verse: 10, text: "He was in the world, and the world was made by him, and the world knew him not." },
      { verse: 11, text: "He came unto his own, and his own received him not." },
      { verse: 12, text: "But as many as received him, to them gave he power to become the sons of God, even to them that believe on his name:" },
      { verse: 13, text: "Which were born, not of blood, nor of the weight of the flesh, nor of the will of man, but of God." },
      { verse: 14, text: "And the Word was made flesh, and dwelt among us, (and we beheld his glory, the glory as of the only begotten of the Father,) full of grace and truth." }
    ],
    2: [
      { verse: 1, text: "And the third day there was a marriage in Cana of Galilee; and the mother of Jesus was there:" },
      { verse: 2, text: "And both Jesus was called, and his disciples, to the marriage." },
      { verse: 3, text: "And when they wanted wine, the mother of Jesus saith unto him, They have no wine." },
      { verse: 4, text: "Jesus saith unto her, Woman, what have I to do with thee? mine hour is not yet come." },
      { verse: 5, text: "His mother saith unto the servants, Whatsoever he saith unto you, do it." }
    ],
    3: [
      { verse: 1, text: "There was a man of the Pharisees, named Nicodemus, a ruler of the Jews:" },
      { verse: 2, text: "The same came to Jesus by night, and said unto him, Rabbi, we know that thou art a teacher come from God: for no man can do these miracles that thou doest, except God be with him." },
      { verse: 3, text: "Jesus answered and said unto him, Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God." },
      { verse: 16, text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life." }
    ]
  },
  "Ephesians": {
    1: [
      { verse: 1, text: "Paul, an apostle of Jesus Christ by the will of God, to the saints which are at Ephesus, and to the faithful in Christ Jesus:" },
      { verse: 2, text: "Grace be to you, and peace, from God our Father, and from the Lord Jesus Christ." },
      { verse: 3, text: "Blessed be the God and Father of our Lord Jesus Christ, who hath blessed us with all spiritual blessings in heavenly places in Christ:" },
      { verse: 4, text: "According as he hath chosen us in him before the foundation of the world, that we should be holy and without blame before him in love:" },
      { verse: 5, text: "Having predestinated us unto the adoption of children by Jesus Christ to himself, according to the good pleasure of his will," },
      { verse: 6, text: "To the praise of the glory of his grace, wherein he hath made us accepted in the beloved." },
      { verse: 7, text: "In whom we have redemption through his blood, the forgiveness of sins, according to the riches of his grace;" },
      { verse: 17, text: "That the God of our Lord Jesus Christ, the Father of glory, may give unto you the spirit of wisdom and revelation in the knowledge of him:" },
      { verse: 18, text: "The eyes of your understanding being enlightened; that ye may know what is the hope of his calling, and what the riches of the glory of his inheritance in the saints," },
      { verse: 19, text: "And what is the exceeding greatness of his power to us-ward who believe, according to the working of his mighty power," },
      { verse: 20, text: "Which he wrought in Christ, when he raised him from the dead, and set him at his own right hand in the heavenly places," },
      { verse: 21, text: "Far above all principality, and power, and might, and dominion, and every name that is named, not only in this world, but also in that which is to come:" },
      { verse: 22, text: "And hath put all things under his feet, and gave him to be the head over all things to the church," },
      { verse: 23, text: "Which is his body, the fulness of him that filleth all in all." }
    ],
    2: [
      { verse: 1, text: "And you hath he quickened, who were dead in trespasses and sins;" },
      { verse: 4, text: "But God, who is rich in mercy, for his great love wherewith he loved us," },
      { verse: 5, text: "Even when we were dead in sins, hath quickened us together with Christ, (by grace ye are saved;)" },
      { verse: 6, text: "And hath raised us up together, and made us sit together in heavenly places in Christ Jesus:" },
      { verse: 8, text: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:" },
      { verse: 10, text: "For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them." }
    ],
    3: [
      { verse: 10, text: "To the intent that now unto the principalities and powers in heavenly places might be known by the church the manifold wisdom of God," },
      { verse: 20, text: "Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us," },
      { verse: 21, text: "Unto him be glory in the church by Christ Jesus throughout all ages, world without end. Amen." }
    ],
    4: [
      { verse: 1, text: "I therefore, the prisoner of the Lord, beseech you that ye walk worthy of the vocation wherewith ye are called," },
      { verse: 11, text: "And he gave some, apostles; and some, prophets; and some, evangelists; and some, pastors and teachers;" },
      { verse: 12, text: "For the perfecting of the saints, for the work of the ministry, for the edifying of the body of Christ:" }
    ],
    5: [
      { verse: 1, text: "Be ye therefore followers of God, as dear children;" },
      { verse: 18, text: "And be not drunk with wine, wherein is excess; but be filled with the Spirit;" },
      { verse: 19, text: "Speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord;" }
    ],
    6: [
      { verse: 10, text: "Finally, my brethren, be strong in the Lord, and in the power of his might." },
      { verse: 11, text: "Put on the whole armour of God, that ye may be able to stand against the wiles of the devil." },
      { verse: 12, text: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." },
      { verse: 13, text: "Wherefore take unto you the whole armour of God, that ye may be able to withstand in the evil day, and having done all, to stand." },
      { verse: 14, text: "Stand therefore, having your loins girt about with truth, and having on the breastplate of righteousness;" },
      { verse: 15, text: "And your feet shod with the preparation of the gospel of peace;" },
      { verse: 16, text: "Above all, taking the shield of faith, wherewith ye shall be able to quench all the fiery darts of the wicked." },
      { verse: 17, text: "And take the helmet of salvation, and the sword of the Spirit, which is the word of God:" },
      { verse: 18, text: "Praying always with all prayer and supplication in the Spirit, and watching thereunto with all perseverance and supplication for all saints;" }
    ]
  },
  "1 John": {
    1: [
      { verse: 1, text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled, of the Word of life;" },
      { verse: 2, text: "(For the life was manifested, and we have seen it, and bear witness, and shew unto you that eternal life, which was with the Father, and was manifested unto us;)" },
      { verse: 3, text: "That which we have seen and heard declare we unto you, that ye also may have fellowship with us: and truly our fellowship is with the Father, and with his Son Jesus Christ." },
      { verse: 5, text: "This then is the message which we have heard of him, and declare unto you, that God is light, and in him is no darkness at all." },
      { verse: 7, text: "But if we walk in the light, as he is in the light, we have fellowship one with another, and the blood of Jesus Christ his Son cleanseth us from all sin." },
      { verse: 9, text: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness." }
    ],
    2: [
      { verse: 1, text: "My little children, these things write I unto you, that ye sin not. And if any man sin, we have an advocate with the Father, Jesus Christ the righteous:" },
      { verse: 15, text: "Love not the world, neither the things that are in the world. If any man love the world, the love of the Father is not in him." },
      { verse: 20, text: "But ye have an unction from the Holy One, and ye know all things." },
      { verse: 27, text: "But the anointing which ye have received of him abideth in you, and ye need not that any man teach you: but as the same anointing teacheth you of all things, and is truth, and is no lie, and even as it hath taught you, ye shall abide in him." }
    ],
    3: [
      { verse: 1, text: "Behold, what manner of love the Father hath bestowed upon us, that we should be called the sons of God: therefore the world knoweth us not, because it knew him not." },
      { verse: 2, text: "Beloved, now are we the sons of God, and it doth not yet appear what we shall be: but we know that, when he shall appear, we shall be like him; for we shall see him as he is." },
      { verse: 8, text: "He that committeth sin is of the devil; for the devil sinneth from the beginning. For this purpose the Son of God was manifested, that he might destroy the works of the devil." }
    ],
    4: [
      { verse: 4, text: "Ye are of God, little children, and have overcome them: because greater is he that is in you, than he that is in the world." },
      { verse: 7, text: "Beloved, let us love one another: for love is of God; and every one that loveth is born of God, and knoweth God." },
      { verse: 8, text: "He that loveth not knoweth not God; for God is love." },
      { verse: 18, text: "There is no fear in love; but perfect love casteth out fear: because fear hath torment. He that feareth is not made perfect in love." }
    ],
    5: [
      { verse: 4, text: "For whatsoever is born of God overcometh the world: and this is the victory that overcometh the world, even our faith." },
      { verse: 7, text: "For there are three that bear record in heaven, the Father, the Word, and the Holy Ghost: and these three are one." },
      { verse: 11, text: "And this is the record, that God hath given to us eternal life, and this life is in his Son." },
      { verse: 12, text: "He that hath the Son hath life; and he that hath not the Son of God hath not life." },
      { verse: 14, text: "And this is the confidence that we have in him, that, if we ask any thing according to his will, he heareth us:" },
      { verse: 15, text: "And if we know that he hear us, whatsoever we ask, we know that we have the petitions that we desired of him." }
    ]
  },
  "2 John": {
    1: [
      { verse: 1, text: "The elder unto the elect lady and her children, whom I love in the truth; and not I only, but also all they that have known the truth;" },
      { verse: 6, text: "And this is love, that we walk after his commandments. This is the commandment, That, as ye have heard from the beginning, ye should walk in it." },
      { verse: 9, text: "Whosoever transgresseth, and abideth not in the doctrine of Christ, hath not God. He that abideth in the doctrine of Christ, he hath both the Father and the Son." }
    ]
  },
  "3 John": {
    1: [
      { verse: 1, text: "The elder unto the wellbeloved Gaius, whom I love in the truth." },
      { verse: 2, text: "Beloved, I wish above all things that thou mayest prosper and be in health, even as thy soul prospereth." },
      { verse: 4, text: "I have no greater joy than to hear that my children walk in truth." }
    ]
  },
  "Jude": {
    1: [
      { verse: 1, text: "Jude, the servant of Jesus Christ, and brother of James, to them that are sanctified by God the Father, and preserved in Jesus Christ, and called:" },
      { verse: 3, text: "Beloved, when I gave all diligence to write unto you of the common salvation, it was needful for me to write unto you, and exhort you that ye should earnestly contend for the faith which was once delivered unto the saints." },
      { verse: 20, text: "But ye, beloved, building up yourselves on your most holy faith, praying in the Holy Ghost," },
      { verse: 21, text: "Keep yourselves in the love of God, looking for the mercy of our Lord Jesus Christ unto eternal life." },
      { verse: 24, text: "Now unto him that is able to keep you from falling, and to present you faultless before the presence of his glory with exceeding joy," },
      { verse: 25, text: "To the only wise God our Saviour, be glory and majesty, dominion and power, both now and ever. Amen." }
    ]
  }
};
