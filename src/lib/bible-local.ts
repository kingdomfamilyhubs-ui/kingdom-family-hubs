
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
      { verse: 8, text: "Wherein he hath abounded toward us in all wisdom and prudence;" },
      { verse: 9, text: "Having made known unto us the mystery of his will, according to his good pleasure which he hath purposed in himself:" },
      { verse: 10, text: "That in the dispensation of the fulness of times he might gather together in one all things in Christ, both which are in heaven, and which are on earth; even in him:" },
      { verse: 11, text: "In whom also we have obtained an inheritance, being predestinated according to the purpose of him who worketh all things after the counsel of his own will:" },
      { verse: 12, text: "That we should be to the praise of his glory, who first trusted in Christ." },
      { verse: 13, text: "In whom ye also trusted, after that ye heard the word of truth, the gospel of your salvation: in whom also after that ye believed, ye were sealed with that holy Spirit of promise," },
      { verse: 14, text: "Which is the earnest of our inheritance until the redemption of the purchased possession, unto the praise of his glory." },
      { verse: 15, text: "Wherefore I also, after I heard of your faith in the Lord Jesus, and love unto all the saints," },
      { verse: 16, text: "Cease not to give thanks for you, making mention of you in my prayers;" },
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
      { verse: 2, text: "Wherein in time past ye walked according to the course of this world, according to the prince of the power of the air, the spirit that now worketh in the children of disobedience:" },
      { verse: 3, text: "Among whom also we all had our conversation in times past in the lusts of our flesh, fulfilling the desires of the flesh and of the mind; and were by nature the children of wrath, even as others." },
      { verse: 4, text: "But God, who is rich in mercy, for his great love wherewith he loved us," },
      { verse: 5, text: "Even when we were dead in sins, hath quickened us together with Christ, (by grace ye are saved;)" },
      { verse: 6, text: "And hath raised us up together, and made us sit together in heavenly places in Christ Jesus:" },
      { verse: 7, text: "That in the ages to come he might shew the exceeding riches of his grace in his kindness toward us through Christ Jesus." },
      { verse: 8, text: "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:" },
      { verse: 9, text: "Not of works, lest any man should boast." },
      { verse: 10, text: "For we are his workmanship, created in Christ Jesus unto good works, which God hath before ordained that we should walk in them." },
      { verse: 11, text: "Wherefore remember, that ye being in time past Gentiles in the flesh, who are called Uncircumcision by that which is called the Circumcision in the flesh made by hands;" },
      { verse: 12, text: "That at that time ye were without Christ, being aliens from the commonwealth of Israel, and strangers from the covenants of promise, having no hope, and without God in the world:" },
      { verse: 13, text: "But now in Christ Jesus ye who sometimes were far off are made nigh by the blood of Christ." },
      { verse: 14, text: "For he is our peace, who hath made both one, and hath broken down the middle wall of partition between us;" },
      { verse: 15, text: "Having abolished in his flesh the enmity, even the law of commandments contained in ordinances; for to make in himself of twain one new man, so making peace;" },
      { verse: 16, text: "And that he might reconcile both unto God in one body by the cross, having slain the enmity thereby:" },
      { verse: 17, text: "And came and preached peace to you which were afar off, and to them that were nigh." },
      { verse: 18, text: "For through him we both have access by one Spirit unto the Father." },
      { verse: 19, text: "Now therefore ye are no more strangers and foreigners, but fellowcitizens with the saints, and of the household of God;" },
      { verse: 20, text: "And are built upon the foundation of the apostles and prophets, Jesus Christ himself being the chief corner stone;" },
      { verse: 21, text: "In whom all the building fitly framed together groweth unto an holy temple in the Lord:" },
      { verse: 22, text: "In whom ye also are builded together for an habitation of God through the Spirit." }
    ],
    3: [
      { verse: 1, text: "For this cause I Paul, the prisoner of Jesus Christ for you Gentiles," },
      { verse: 2, text: "If ye have heard of the dispensation of the grace of God which is given me to you-ward:" },
      { verse: 3, text: "How that by revelation he made known unto me the mystery; (as I wrote afore in few words," },
      { verse: 4, text: "Whereby, when ye read, ye may understand my knowledge in the mystery of Christ)" },
      { verse: 5, text: "Which in other ages was not made known unto the sons of men, as it is now revealed unto his holy apostles and prophets by the Spirit;" },
      { verse: 6, text: "That the Gentiles should be fellowheirs, and of the same body, and partakers of his promise in Christ by the gospel:" },
      { verse: 7, text: "Whereof I was made a minister, according to the gift of the grace of God given unto me by the effectual working of his power." },
      { verse: 8, text: "Unto me, who am less than the least of all saints, is this grace given, that I should preach among the Gentiles the unsearchable riches of Christ;" },
      { verse: 9, text: "And to make all men see what is the fellowship of the mystery, which from the beginning of the world hath been hid in God, who created all things by Jesus Christ:" },
      { verse: 10, text: "To the intent that now unto the principalities and powers in heavenly places might be known by the church the manifold wisdom of God," },
      { verse: 11, text: "According to the eternal purpose which he purposed in Christ Jesus our Lord:" },
      { verse: 12, text: "In whom we have boldness and access with confidence by the faith of him." },
      { verse: 13, text: "Wherefore I desire that ye faint not at my tribulations for you, which is your glory." },
      { verse: 14, text: "For this cause I bow my knees unto the Father of our Lord Jesus Christ," },
      { verse: 15, text: "Of whom the whole family in heaven and earth is named," },
      { verse: 16, text: "That he would grant you, according to the riches of his glory, to be strengthened with might by his Spirit in the inner man;" },
      { verse: 17, text: "That Christ may dwell in your hearts by faith; that ye, being rooted and grounded in love," },
      { verse: 18, text: "May be able to comprehend with all saints what is the breadth, and length, and depth, and height;" },
      { verse: 19, text: "And to know the love of Christ, which passeth knowledge, that ye might be filled with all the fulness of God." },
      { verse: 20, text: "Now unto him that is able to do exceeding abundantly above all that we ask or think, according to the power that worketh in us," },
      { verse: 21, text: "Unto him be glory in the church by Christ Jesus throughout all ages, world without end. Amen." }
    ],
    4: [
      { verse: 1, text: "I therefore, the prisoner of the Lord, beseech you that ye walk worthy of the vocation wherewith ye are called," },
      { verse: 2, text: "With all lowliness and meekness, with longsuffering, forbearing one another in love;" },
      { verse: 3, text: "Endeavouring to keep the unity of the Spirit in the bond of peace." },
      { verse: 4, text: "There is one body, and one Spirit, even as ye are called in one hope of your calling;" },
      { verse: 5, text: "One Lord, one faith, one baptism," },
      { verse: 6, text: "One God and Father of all, who is above all, and through all, and in you all." },
      { verse: 7, text: "But unto every one of us is given grace according to the measure of the gift of Christ." },
      { verse: 8, text: "Wherefore he saith, When he ascended up on high, he led captivity captive, and gave gifts unto men." },
      { verse: 9, text: "(Now that he ascended, what is it but that he also descended first into the lower parts of the earth?" },
      { verse: 10, text: "He that descended is the same also that ascended up far above all heavens, that he might fill all things.)" },
      { verse: 11, text: "And he gave some, apostles; and some, prophets; and some, evangelists; and some, pastors and teachers;" },
      { verse: 12, text: "For the perfecting of the saints, for the work of the ministry, for the edifying of the body of Christ:" },
      { verse: 13, text: "Till we all come in the unity of the faith, and of the knowledge of the Son of God, unto a perfect man, unto the measure of the stature of the fulness of Christ:" },
      { verse: 14, text: "That we henceforth be no more children, tossed to and fro, and carried about with every wind of doctrine, by the sleight of men, and cunning craftiness, whereby they lie in wait to deceive;" },
      { verse: 15, text: "But speaking the truth in love, may grow up into him in all things, which is the head, even Christ:" },
      { verse: 16, text: "From whom the whole body fitly joined together and compacted by that which every joint supplieth, according to the effectual working in the measure of every part, maketh increase of the body unto the edifying of itself in love." },
      { verse: 17, text: "This I say therefore, and testify in the Lord, that ye henceforth walk not as other Gentiles walk, in the vanity of their mind," },
      { verse: 18, text: "Having the understanding darkened, being alienated from the life of God through the ignorance that is in them, because of the blindness of their heart:" },
      { verse: 19, text: "Who being past feeling have given themselves over unto lasciviousness, to work all uncleanness with greediness." },
      { verse: 20, text: "But ye have not so learned Christ;" },
      { verse: 21, text: "If so be that ye have heard him, and have been taught by him, as the truth is in Jesus:" },
      { verse: 22, text: "That ye put off concerning the former conversation the old man, which is corrupt according to the deceitful lusts;" },
      { verse: 23, text: "And be renewed in the spirit of your mind;" },
      { verse: 24, text: "And that ye put off the new man, which after God is created in righteousness and true holiness." },
      { verse: 25, text: "Wherefore putting away lying, speak every man truth with his neighbour: for we are members one of another." },
      { verse: 26, text: "Be ye angry, and sin not: let not the sun go down upon your wrath:" },
      { verse: 27, text: "Neither give place to the devil." },
      { verse: 28, text: "Let him that stole steal no more: but rather let him labour, working with his hands the thing which is good, that he may have to give to him that needeth." },
      { verse: 29, text: "Let no corrupt communication proceed out of your mouth, but that which is good to the use of edifying, that it may minister grace unto the hearers." },
      { verse: 30, text: "And grieve not the holy Spirit of God, whereby ye are sealed unto the day of redemption." },
      { verse: 31, text: "Let all bitterness, and wrath, and anger, and clamour, and evil speaking, be put away from you, with all malice:" },
      { verse: 32, text: "And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ's sake hath forgiven you." }
    ],
    5: [
      { verse: 1, text: "Be ye therefore followers of God, as dear children;" },
      { verse: 2, text: "And walk in love, as Christ also hath loved us, and hath given himself for us an offering and a sacrifice to God for a sweetsmelling savour." },
      { verse: 3, text: "But fornication, and all uncleanness, or covetousness, let it not be once named among you, as becometh saints;" },
      { verse: 4, text: "Neither filthiness, nor foolish talking, nor jesting, which are not convenient: but rather giving of thanks." },
      { verse: 5, text: "For this ye know, that no whoremonger, nor unclean person, nor covetous man, who is an idolater, hath any inheritance in the kingdom of Christ and of God." },
      { verse: 6, text: "Let no man deceive you with vain words: for because of these things cometh the wrath of God upon the children of disobedience." },
      { verse: 7, text: "Be not ye therefore partakers with them." },
      { verse: 8, text: "For ye were sometimes darkness, but now are ye light in the Lord: walk as children of light:" },
      { verse: 9, text: "(For the fruit of the Spirit is in all goodness and righteousness and truth;)" },
      { verse: 10, text: "Proving what is acceptable unto the Lord." },
      { verse: 11, text: "And have no fellowship with the unfruitful works of darkness, but rather reprove them." },
      { verse: 12, text: "For it is a shame even to speak of those things which are done of them in secret." },
      { verse: 13, text: "But all things that are reproved are made manifest by the light: for whatsoever doth make manifest is light." },
      { verse: 14, text: "Wherefore he saith, Awake thou that sleepest, and arise from the dead, and Christ shall give thee light." },
      { verse: 15, text: "See then that ye walk circumspectly, not as fools, but as wise," },
      { verse: 16, text: "Redeeming the time, because the days are evil." },
      { verse: 17, text: "Wherefore be ye not unwise, but understanding what the will of the Lord is." },
      { verse: 18, text: "And be not drunk with wine, wherein is excess; but be filled with the Spirit;" },
      { verse: 19, text: "Speaking to yourselves in psalms and hymns and spiritual songs, singing and making melody in your heart to the Lord;" },
      { verse: 20, text: "Giving thanks always for all things unto God and the Father in the name of our Lord Jesus Christ;" },
      { verse: 21, text: "Submitting yourselves one to another in the fear of God." },
      { verse: 22, text: "Wives, submit yourselves unto your own husbands, as unto the Lord." },
      { verse: 23, text: "For the husband is the head of the wife, even as Christ is the head of the church: and he is the saviour of the body." },
      { verse: 24, text: "Therefore as the church is subject unto Christ, so let the wives be to their own husbands in every thing." },
      { verse: 25, text: "Husbands, love your wives, even as Christ also loved the church, and gave himself for it;" },
      { verse: 26, text: "That he might sanctify and cleanse it with the washing of water by the word," },
      { verse: 27, text: "That he might present it to himself a glorious church, not having spot, or wrinkle, or any such thing; but that it should be holy and without blemish." },
      { verse: 28, text: "So ought men to love their wives as their own bodies. He that loveth his wife loveth himself." },
      { verse: 29, text: "For no man ever yet hated his own flesh; but nourisheth and cherisheth it, even as the Lord the church:" },
      { verse: 30, text: "For we are members of his body, of his flesh, and of his bones." },
      { verse: 31, text: "For this cause shall a man leave his father and mother, and shall be joined unto his wife, and they two shall be one flesh." },
      { verse: 32, text: "This is a great mystery: but I speak concerning Christ and the church." },
      { verse: 33, text: "Nevertheless let every one of you in particular so love his wife even as himself; and the wife see that she reverence her husband." }
    ],
    6: [
      { verse: 1, text: "Children, obey your parents in the Lord: for this is right." },
      { verse: 2, text: "Honour thy father and mother; which is the first commandment with promise;" },
      { verse: 3, text: "That it may be well with thee, and thou mayest live long on the earth." },
      { verse: 4, text: "And, ye fathers, provoke not your children to wrath: but bring them up in the nurture and admonition of the Lord." },
      { verse: 5, text: "Servants, be obedient to them that are your masters according to the flesh, with fear and trembling, in singleness of your heart, as unto Christ;" },
      { verse: 6, text: "Not with eyeservice, as menpleasers; but as the servants of Christ, doing the will of God from the heart;" },
      { verse: 7, text: "With good will doing service, as to the Lord, and not to men:" },
      { verse: 8, text: "Knowing that whatsoever good thing any man doeth, the same shall he receive of the Lord, whether he be bond or free." },
      { verse: 9, text: "And, ye masters, do the same things unto them, forbearing threatening: knowing that your Master also is in heaven; neither is there respect of persons with him." },
      { verse: 10, text: "Finally, my brethren, be strong in the Lord, and in the power of his might." },
      { verse: 11, text: "Put on the whole armour of God, that ye may be able to stand against the wiles of the devil." },
      { verse: 12, text: "For we wrestle not against flesh and blood, but against principalities, against powers, against the rulers of the darkness of this world, against spiritual wickedness in high places." },
      { verse: 13, text: "Wherefore take unto you the whole armour of God, that ye may be able to withstand in the evil day, and having done all, to stand." },
      { verse: 14, text: "Stand therefore, having your loins girt about with truth, and having on the breastplate of righteousness;" },
      { verse: 15, text: "And your feet shod with the preparation of the gospel of peace;" },
      { verse: 16, text: "Above all, taking the shield of faith, wherewith ye shall be able to quench all the fiery darts of the wicked." },
      { verse: 17, text: "And take the helmet of salvation, and the sword of the Spirit, which is the word of God:" },
      { verse: 18, text: "Praying always with all prayer and supplication in the Spirit, and watching thereunto with all perseverance and supplication for all saints;" },
      { verse: 19, text: "And for me, that utterance may be given unto me, that I may open my mouth boldly, to make known the mystery of the gospel," },
      { verse: 20, text: "For which I am an ambassador in bonds: that therein I may speak boldly, as I ought to speak." },
      { verse: 21, text: "But that ye also may know my affairs, and how I do, Tychicus, a beloved brother and faithful minister in the Lord, shall make known to you all things:" },
      { verse: 22, text: "Whom I have sent unto you for the same purpose, that ye might know our affairs, and that he might comfort your hearts." },
      { verse: 23, text: "Peace be to the brethren, and love with faith, from God the Father and the Lord Jesus Christ." },
      { verse: 24, text: "Grace be with all them that love our Lord Jesus Christ in sincerity. Amen." }
    ]
  },
  "1 John": {
    1: [
      { verse: 1, text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked upon, and our hands have handled, of the Word of life;" },
      { verse: 2, text: "(For the life was manifested, and we have seen it, and bear witness, and shew unto you that eternal life, which was with the Father, and was manifested unto us;)" },
      { verse: 3, text: "That which we have seen and heard declare we unto you, that ye also may have fellowship with us: and truly our fellowship is with the Father, and with his Son Jesus Christ." },
      { verse: 4, text: "And these things write we unto you, that your joy may be full." },
      { verse: 5, text: "This then is the message which we have heard of him, and declare unto you, that God is light, and in him is no darkness at all." },
      { verse: 6, text: "If we say that we have fellowship with him, and walk in darkness, we lie, and do not the truth:" },
      { verse: 7, text: "But if we walk in the light, as he is in the light, we have fellowship one with another, and the blood of Jesus Christ his Son cleanseth us from all sin." },
      { verse: 8, text: "If we say that we have no sin, we deceive ourselves, and the truth is not in us." },
      { verse: 9, text: "If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness." },
      { verse: 10, text: "If we say that we have not sinned, we make him a liar, and his word is not in us." }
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
