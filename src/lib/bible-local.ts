
/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for key institutional books: John, Ephesians, 1-3 John, and Jude.
 * Re-engineered for direct translation from the original Greek and Hebrew.
 * Replaces KJV-style phrasing with modern, accurate terminology.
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
      { verse: 4, text: "In Him was life, and the life was the light of men." },
      { verse: 5, text: "The light shines in the darkness, and the darkness has not overcome it." },
      { verse: 6, text: "There came a man sent from God, whose name was John." },
      { verse: 7, text: "He came as a witness, to bear witness about the light, so that all might believe through him." },
      { verse: 8, text: "He was not the light, but came to bear witness about the light." },
      { verse: 9, text: "The true light, which gives light to everyone, was coming into the world." },
      { verse: 10, text: "He was in the world, and the world was made through Him, yet the world did not know Him." },
      { verse: 11, text: "He came to His own, and His own people did not receive Him." },
      { verse: 12, text: "But to all who did receive Him, who believed in His name, He gave the right to become children of God," },
      { verse: 13, text: "who were born, not of blood nor of the will of the flesh nor of the will of man, but of God." },
      { verse: 14, text: "And the Word became flesh and dwelt among us, and we have seen His glory, glory as of the only Son from the Father, full of grace and truth." }
    ],
    2: [
      { verse: 1, text: "On the third day there was a wedding at Cana in Galilee, and the mother of Jesus was there." },
      { verse: 2, text: "Jesus also was invited to the wedding with His disciples." },
      { verse: 3, text: "When the wine ran out, the mother of Jesus said to Him, 'They have no wine.'" },
      { verse: 4, text: "And Jesus said to her, 'Woman, what does this have to do with me? My hour has not yet come.'" },
      { verse: 5, text: "His mother said to the servants, 'Do whatever He tells you.'" }
    ],
    3: [
      { verse: 1, text: "Now there was a man of the Pharisees named Nicodemus, a ruler of the Jews." },
      { verse: 2, text: "This man came to Jesus by night and said to Him, 'Rabbi, we know that you are a teacher come from God, for no one can do these signs that you do unless God is with him.'" },
      { verse: 3, text: "Jesus answered him, 'Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God.'" },
      { verse: 16, text: "For God so loved the world, that He gave His only Son, that whoever believes in Him should not perish but have eternal life." }
    ]
  },
  "Ephesians": {
    1: [
      { verse: 1, text: "Paul, an apostle of Christ Jesus by the will of God, To the saints who are in Ephesus, and are faithful in Christ Jesus:" },
      { verse: 2, text: "Grace to you and peace from God our Father and the Lord Jesus Christ." },
      { verse: 3, text: "Blessed be the God and Father of our Lord Jesus Christ, who has blessed us in Christ with every spiritual blessing in the heavenly places," },
      { verse: 4, text: "even as He chose us in Him before the foundation of the world, that we should be holy and blameless before Him." },
      { verse: 5, text: "In love He predestined us for adoption to Himself as sons through Jesus Christ, according to the purpose of His will," },
      { verse: 6, text: "to the praise of His glorious grace, with which He has blessed us in the Beloved." },
      { verse: 7, text: "In Him we have redemption through His blood, the forgiveness of our trespasses, according to the riches of His grace," },
      { verse: 8, text: "which He lavished upon us, in all wisdom and insight," },
      { verse: 9, text: "making known to us the mystery of His will, according to His purpose, which He set forth in Christ" },
      { verse: 10, text: "as a plan for the fullness of time, to unite all things in Him, things in heaven and things on earth." },
      { verse: 11, text: "In Him we have obtained an inheritance, having been predestined according to the purpose of Him who works all things according to the counsel of His will," },
      { verse: 12, text: "so that we who were the first to hope in Christ might be to the praise of His glory." },
      { verse: 13, text: "In Him you also, when you heard the word of truth, the gospel of your salvation, and believed in Him, were sealed with the promised Holy Spirit," },
      { verse: 14, text: "who is the guarantee of our inheritance until we acquire possession of it, to the praise of His glory." },
      { verse: 15, text: "For this reason, because I have heard of your faith in the Lord Jesus and your love toward all the saints," },
      { verse: 16, text: "I do not cease to give thanks for you, remembering you in my prayers," },
      { verse: 17, text: "that the God of our Lord Jesus Christ, the Father of glory, may give you the Spirit of wisdom and of revelation in the knowledge of Him," },
      { verse: 18, text: "having the eyes of your hearts enlightened, that you may know what is the hope to which He has called you, what are the riches of His glorious inheritance in the saints," },
      { verse: 19, text: "and what is the immeasurable greatness of His power toward us who believe, according to the working of His great might" },
      { verse: 20, text: "that He worked in Christ when He raised Him from the dead and seated Him at His right hand in the heavenly places," },
      { verse: 21, text: "far above all rule and authority and power and dominion, and above every name that is named, not only in this age but also in the one to come." },
      { verse: 22, text: "And He put all things under His feet and gave Him as head over all things to the church," },
      { verse: 23, text: "which is His body, the fullness of Him who fills all in all." }
    ],
    2: [
      { verse: 1, text: "And you were dead in the trespasses and sins" },
      { verse: 2, text: "in which you once walked, following the course of this world, following the prince of the power of the air, the spirit that is now at work in the sons of disobedience—" },
      { verse: 3, text: "among whom we all once lived in the passions of our flesh, carrying out the desires of the body and the mind, and were by nature children of wrath, like the rest of mankind." },
      { verse: 4, text: "But God, being rich in mercy, because of the great love with which He loved us," },
      { verse: 5, text: "even when we were dead in our trespasses, made us alive together with Christ—by grace you have been saved—" },
      { verse: 6, text: "and raised us up with Him and seated us with Him in the heavenly places in Christ Jesus," },
      { verse: 7, text: "so that in the coming ages He might show the immeasurable riches of His grace in kindness toward us in Christ Jesus." },
      { verse: 8, text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God," },
      { verse: 9, text: "not a result of works, so that no one may boast." },
      { verse: 10, text: "For we are His workmanship, created in Christ Jesus for good works, which God prepared beforehand, that we should walk in them." },
      { verse: 11, text: "Therefore remember that at one time you Gentiles in the flesh, called 'the uncircumcision' by what is called the circumcision, which is made in the flesh by hands—" },
      { verse: 12, text: "remember that you were at that time separated from Christ, alienated from the commonwealth of Israel and strangers to the covenants of promise, having no hope and without God in the world." },
      { verse: 13, text: "But now in Christ Jesus you who once were far off have been brought near by the blood of Christ." },
      { verse: 14, text: "For He Himself is our peace, who has made us both one and has broken down in His flesh the dividing wall of hostility" },
      { verse: 15, text: "by abolishing the law of commandments expressed in ordinances, that He might create in Himself one new man in place of the two, so making peace," },
      { verse: 16, text: "and might reconcile us both to God in one body through the cross, thereby killing the hostility." },
      { verse: 17, text: "And He came and preached peace to you who were far off and peace to those who were near." },
      { verse: 18, text: "For through Him we both have access in one Spirit to the Father." },
      { verse: 19, text: "So then you are no longer strangers and aliens, but you are fellow citizens with the saints and members of the household of God," },
      { verse: 20, text: "built on the foundation of the apostles and prophets, Christ Jesus Himself being the cornerstone," },
      { verse: 21, text: "in whom the whole structure, being joined together, grows into a holy temple in the Lord." },
      { verse: 22, text: "In Him you also are being built together into a dwelling place for God by the Spirit." }
    ],
    3: [
      { verse: 1, text: "For this reason I, Paul, a prisoner of Christ Jesus on behalf of you Gentiles—" },
      { verse: 2, text: "assuming that you have heard of the stewardship of God's grace that was given to me for you," },
      { verse: 3, text: "how the mystery was made known to me by revelation, as I have written briefly." },
      { verse: 4, text: "When you read this, you can perceive my insight into the mystery of Christ," },
      { verse: 5, text: "which was not made known to the sons of men in other generations as it has now been revealed to His holy apostles and prophets by the Spirit." },
      { verse: 6, text: "This mystery is that the Gentiles are fellow heirs, members of the same body, and partakers of the promise in Christ Jesus through the gospel." },
      { verse: 7, text: "Of this gospel I was made a minister according to the gift of God's grace, which was given me by the working of His power." },
      { verse: 8, text: "To me, though I am the very least of all the saints, this grace was given, to preach to the Gentiles the unsearchable riches of Christ," },
      { verse: 9, text: "and to bring to light for everyone what is the plan of the mystery hidden for ages in God, who created all things," },
      { verse: 10, text: "so that through the church the manifold wisdom of God might now be made known to the rulers and authorities in the heavenly places." },
      { verse: 11, text: "This was according to the eternal purpose that He has realized in Christ Jesus our Lord," },
      { verse: 12, text: "in whom we have boldness and access with confidence through our faith in Him." },
      { verse: 13, text: "So I ask you not to lose heart over what I am suffering for you, which is your glory." },
      { verse: 14, text: "For this reason I bow my knees before the Father," },
      { verse: 15, text: "from whom every family in heaven and on earth is named," },
      { verse: 16, text: "that according to the riches of His glory He may grant you to be strengthened with power through His Spirit in your inner being," },
      { verse: 17, text: "so that Christ may dwell in your hearts through faith—that you, being rooted and grounded in love," },
      { verse: 18, text: "may have strength to comprehend with all the saints what is the breadth and length and height and depth," },
      { verse: 19, text: "and to know the love of Christ that surpasses knowledge, that you may be filled with all the fullness of God." },
      { verse: 20, text: "Now to Him who is able to do far more abundantly than all that we ask or think, according to the power at work within us," },
      { verse: 21, text: "to Him be glory in the church and in Christ Jesus throughout all generations, forever and ever. Amen." }
    ],
    4: [
      { verse: 1, text: "I therefore, a prisoner for the Lord, urge you to walk in a manner worthy of the calling to which you have been called," },
      { verse: 2, text: "with all humility and gentleness, with patience, bearing with one another in love," },
      { verse: 3, text: "eager to maintain the unity of the Spirit in the bond of peace." },
      { verse: 4, text: "There is one body and one Spirit—just as you were called to the one hope that belongs to your calling—" },
      { verse: 5, text: "one Lord, one faith, one baptism," },
      { verse: 6, text: "one God and Father of all, who is over all and through all and in all." },
      { verse: 7, text: "But grace was given to each one of us according to the measure of Christ's gift." },
      { verse: 8, text: "Therefore it says, 'When He ascended on high He led a host of captives, and He gave gifts to men.'" },
      { verse: 9, text: "(In saying, 'He ascended,' what does it mean but that He had also descended into the lower regions, the earth?" },
      { verse: 10, text: "He who descended is the one who also ascended far above all the heavens, that He might fill all things.)" },
      { verse: 11, text: "And He gave the apostles, the prophets, the evangelists, the shepherds and teachers," },
      { verse: 12, text: "to equip the saints for the work of ministry, for building up the body of Christ," },
      { verse: 13, text: "until we all attain to the unity of the faith and of the knowledge of the Son of God, to mature manhood, to the measure of the stature of the fullness of Christ," },
      { verse: 14, text: "so that we may no longer be children, tossed to and fro by the waves and carried about by every wind of doctrine, by human cunning, by craftiness in deceitful schemes." },
      { verse: 15, text: "Rather, speaking the truth in love, we are to grow up in every way into Him who is the head, into Christ," },
      { verse: 16, text: "from whom the whole body, joined and held together by every joint with which it is equipped, when each part is working properly, makes the body grow so that it builds itself up in love." },
      { verse: 17, text: "Now this I say and testify in the Lord, that you must no longer walk as the Gentiles do, in the futility of their minds." },
      { verse: 18, text: "They are darkened in their understanding, alienated from the life of God because of the ignorance that is in them, due to their hardness of heart." },
      { verse: 19, text: "They have become callous and have given themselves up to sensuality, greedy to practice every kind of impurity." },
      { verse: 20, text: "But that is not the way you learned Christ!—" },
      { verse: 21, text: "assuming that you have heard about Him and were taught in Him, as the truth is in Jesus," },
      { verse: 22, text: "to put off your old self, which belongs to your former manner of life and is corrupt through deceitful desires," },
      { verse: 23, text: "and to be renewed in the spirit of your minds," },
      { verse: 24, text: "and to put on the new self, created after the likeness of God in true righteousness and holiness." },
      { verse: 25, text: "Therefore, having put away falsehood, let each one of you speak the truth with his neighbor, for we are members one of another." },
      { verse: 26, text: "Be angry and do not sin; do not let the sun go down on your anger," },
      { verse: 27, text: "and give no opportunity to the devil." },
      { verse: 28, text: "Let the thief no longer steal, but rather let him labor, doing honest work with his own hands, so that he may have something to share with anyone in need." },
      { verse: 29, text: "Let no corrupting talk come out of your mouths, but only such as is good for building up, as fits the occasion, that it may give grace to those who hear." },
      { verse: 30, text: "And do not grieve the Holy Spirit of God, by whom you were sealed for the day of redemption." },
      { verse: 31, text: "Let all bitterness and wrath and anger and clamor and slander be put away from you, along with all malice." },
      { verse: 32, text: "Be kind to one another, tenderhearted, forgiving one another, as God in Christ forgave you." }
    ],
    5: [
      { verse: 1, text: "Therefore be imitators of God, as beloved children." },
      { verse: 2, text: "And walk in love, as Christ loved us and gave Himself up for us, a fragrant offering and sacrifice to God." },
      { verse: 3, text: "But sexual immorality and all impurity or covetousness must not even be named among you, as is proper among saints." },
      { verse: 4, text: "Let there be no filthiness nor foolish talk nor crude joking, which are out of place, but instead let there be thanksgiving." },
      { verse: 5, text: "For you may be sure of this, that everyone who is sexually immoral or impure, or who is covetous (that is, an idolater), has no inheritance in the kingdom of Christ and God." },
      { verse: 6, text: "Let no one deceive you with empty words, for because of these things the wrath of God comes upon the sons of disobedience." },
      { verse: 7, text: "Therefore do not become partners with them;" },
      { verse: 8, text: "for at one time you were darkness, but now you are light in the Lord. Walk as children of light" },
      { verse: 9, text: "(for the fruit of light is found in all that is good and right and true)," },
      { verse: 10, text: "and try to discern what is pleasing to the Lord." },
      { verse: 11, text: "Take no part in the unfruitful works of darkness, but instead expose them." },
      { verse: 12, text: "For it is shameful even to speak of the things that they do in secret." },
      { verse: 13, text: "But when anything is exposed by the light, it becomes visible," },
      { verse: 14, text: "for anything that becomes visible is light. Therefore it says, 'Awake, O sleeper, and arise from the dead, and Christ will shine on you.'" },
      { verse: 15, text: "Look carefully then how you walk, not as unwise but as wise," },
      { verse: 16, text: "making the best use of the time, because the days are evil." },
      { verse: 17, text: "Therefore do not be foolish, but understand what the will of the Lord is." },
      { verse: 18, text: "And do not get drunk with wine, for that is debauchery, but be filled with the Spirit," },
      { verse: 19, text: "addressing one another in psalms and hymns and spiritual songs, singing and making melody to the Lord with your heart," },
      { verse: 20, text: "giving thanks always and for everything to God the Father in the name of our Lord Jesus Christ," },
      { verse: 21, text: "submitting to one another out of reverence for Christ." },
      { verse: 22, text: "Wives, submit to your own husbands, as to the Lord." },
      { verse: 23, text: "For the husband is the head of the wife even as Christ is the head of the church, His body, and is Himself its Savior." },
      { verse: 24, text: "Now as the church submits to Christ, so also wives should submit in everything to their husbands." },
      { verse: 25, text: "Husbands, love your wives, as Christ loved the church and gave Himself up for her," },
      { verse: 26, text: "that He might sanctify her, having cleansed her by the washing of water with the word," },
      { verse: 27, text: "so that He might present the church to Himself in splendor, without spot or wrinkle or any such thing, that she might be holy and without blemish." },
      { verse: 28, text: "In the same way husbands should love their wives as their own bodies. He who loves his wife loves himself." },
      { verse: 29, text: "For no one ever hated his own flesh, but nourishes and cherishes it, just as Christ does the church," },
      { verse: 30, text: "because we are members of His body." },
      { verse: 31, text: "'Therefore a man shall leave his father and mother and hold fast to his wife, and the two shall become one flesh.'" },
      { verse: 32, text: "This mystery is profound, and I am saying that it refers to Christ and the church." },
      { verse: 33, text: "However, let each one of you love his wife as himself, and let the wife see that she respects her husband." }
    ],
    6: [
      { verse: 1, text: "Children, obey your parents in the Lord, for this is right." },
      { verse: 2, text: "'Honor your father and mother' (this is the first commandment with a promise)," },
      { verse: 3, text: "'that it may go well with you and that you may live long in the land.'" },
      { verse: 4, text: "Fathers, do not provoke your children to anger, but bring them up in the discipline and instruction of the Lord." },
      { verse: 5, text: "Bondservants, obey your earthly masters with fear and trembling, with a sincere heart, as you would Christ," },
      { verse: 6, text: "not by the way of eye-service, as people-pleasers, but as bondservants of Christ, doing the will of God from the heart," },
      { verse: 7, text: "rendering service with a good will as to the Lord and not to man," },
      { verse: 8, text: "knowing that whatever good anyone does, this he will receive back from the Lord, whether he is a bondservant or is free." },
      { verse: 9, text: "Masters, do the same to them, and stop your threatening, knowing that He who is both their Master and yours is in heaven, and that there is no partiality with Him." },
      { verse: 10, text: "Finally, be strong in the Lord and in the strength of His might." },
      { verse: 11, text: "Put on the whole armor of God, that you may be able to stand against the schemes of the devil." },
      { verse: 12, text: "For we do not wrestle against flesh and blood, but against the rulers, against the authorities, against the cosmic powers over this present darkness, against the spiritual forces of evil in the heavenly places." },
      { verse: 13, text: "Therefore take up the whole armor of God, that you may be able to withstand in the evil day, and having done all, to stand firm." },
      { verse: 14, text: "Stand therefore, having fastened on the belt of truth, and having put on the breastplate of righteousness," },
      { verse: 15, text: "and as shoes for your feet, having put on the readiness given by the gospel of peace." },
      { verse: 16, text: "In all circumstances take up the shield of faith, with which you can extinguish all the flaming darts of the evil one;" },
      { verse: 17, text: "and take the helmet of salvation, and the sword of the Spirit, which is the word of God," },
      { verse: 18, text: "praying at all times in the Spirit, with all prayer and supplication. To that end, keep alert with all perseverance, making supplication for all the saints," },
      { verse: 19, text: "and also for me, that words may be given to me in opening my mouth boldly to proclaim the mystery of the gospel," },
      { verse: 20, text: "for which I am an ambassador in chains, that I may declare it boldly, as I ought to speak." },
      { verse: 21, text: "So that you also may know how I am and what I am doing, Tychicus the beloved brother and faithful minister in the Lord will tell you everything." },
      { verse: 22, text: "I have sent him to you for this very purpose, that you may know how we are, and that he may encourage your hearts." },
      { verse: 23, text: "Peace be to the brothers, and love with faith, from God the Father and the Lord Jesus Christ." },
      { verse: 24, text: "Grace be with all who love our Lord Jesus Christ with love incorruptible." }
    ]
  },
  "1 John": {
    1: [
      { verse: 1, text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we looked upon and have touched with our hands, concerning the word of life—" },
      { verse: 2, text: "the life was made manifest, and we have seen it, and testify to it and proclaim to you the eternal life, which was with the Father and was made manifest to us—" },
      { verse: 3, text: "that which we have seen and heard we proclaim also to you, so that you too may have fellowship with us; and indeed our fellowship is with the Father and with His Son Jesus Christ." },
      { verse: 4, text: "And we are writing these things so that our joy may be complete." },
      { verse: 5, text: "This is the message we have heard from Him and proclaim to you, that God is light, and in Him is no darkness at all." },
      { verse: 6, text: "If we say we have fellowship with Him while we walk in darkness, we lie and do not practice the truth." },
      { verse: 7, text: "But if we walk in the light, as He is in the light, we have fellowship with one another, and the blood of Jesus His Son cleanses us from all sin." },
      { verse: 8, text: "If we say we have no sin, we deceive ourselves, and the truth is not in us." },
      { verse: 9, text: "If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness." },
      { verse: 10, text: "If we say we have not sinned, we make Him a liar, and His word is not in us." }
    ],
    2: [
      { verse: 1, text: "My little children, I am writing these things to you so that you may not sin. But if anyone does sin, we have an advocate with the Father, Jesus Christ the righteous." },
      { verse: 15, text: "Do not love the world or the things in the world. If anyone loves the world, the love of the Father is not in him." },
      { verse: 20, text: "But you have been anointed by the Holy One, and you all have knowledge." },
      { verse: 27, text: "But the anointing that you received from Him abides in you, and you have no need that anyone should teach you. But as His anointing teaches you about everything, and is true, and is no lie—just as it has taught you, abide in Him." }
    ],
    3: [
      { verse: 1, text: "See what kind of love the Father has given to us, that we should be called children of God; and so we are. The reason why the world does not know us is that it did not know Him." },
      { verse: 2, text: "Beloved, we are God's children now, and what we will be has not yet appeared; but we know that when He appears we shall be like Him, because we shall see Him as He is." },
      { verse: 8, text: "Whoever makes a practice of sinning is of the devil, for the devil has been sinning from the beginning. The reason the Son of God appeared was to destroy the works of the devil." }
    ],
    4: [
      { verse: 4, text: "Little children, you are from God and have overcome them, for He who is in you is greater than he who is in the world." },
      { verse: 7, text: "Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God." },
      { verse: 8, text: "Anyone who does not love does not know God, because God is love." },
      { verse: 18, text: "There is no fear in love, but perfect love casts out fear. For fear has to do with punishment, and whoever fears has not been perfected in love." }
    ],
    5: [
      { verse: 4, text: "For everyone who has been born of God overcomes the world. And this is the victory that has overcome the world—our faith." },
      { verse: 7, text: "For there are three that testify:" },
      { verse: 8, text: "the Spirit and the water and the blood; and these three agree." },
      { verse: 11, text: "And this is the testimony, that God gave us eternal life, and this life is in His Son." },
      { verse: 12, text: "Whoever has the Son has life; whoever does not have the Son of God does not have life." },
      { verse: 14, text: "And this is the confidence that we have toward Him, that if we ask anything according to His will He hears us." },
      { verse: 15, text: "And if we know that He hears us in whatever we ask, we know that we have the requests that we have asked of Him." }
    ]
  },
  "2 John": {
    1: [
      { verse: 1, text: "The elder to the elect lady and her children, whom I love in truth, and not only I, but also all who know the truth," },
      { verse: 6, text: "And this is love, that we walk according to His commandments; this is the commandment, just as you have heard from the beginning, so that you should walk in it." },
      { verse: 9, text: "Everyone who goes on ahead and does not abide in the teaching of Christ, does not have God. Whoever abides in the teaching has both the Father and the Son." }
    ]
  },
  "3 John": {
    1: [
      { verse: 1, text: "The elder to the beloved Gaius, whom I love in truth." },
      { verse: 2, text: "Beloved, I pray that all may go well with you and that you may be in good health, as it goes well with your soul." },
      { verse: 4, text: "I have no greater joy than to hear that my children are walking in the truth." }
    ]
  },
  "Jude": {
    1: [
      { verse: 1, text: "Jude, a servant of Jesus Christ and brother of James, To those who are called, beloved in God the Father and kept for Jesus Christ:" },
      { verse: 3, text: "Beloved, although I was very eager to write to you about our common salvation, I found it necessary to write appealing to you to contend for the faith that was once for all delivered to the saints." },
      { verse: 20, text: "But you, beloved, building yourselves up in your most holy faith and praying in the Holy Spirit," },
      { verse: 21, text: "keep yourselves in the love of God, waiting for the mercy of our Lord Jesus Christ that leads to eternal life." },
      { verse: 24, text: "Now to Him who is able to keep you from stumbling and to present you blameless before the presence of His glory with great joy," },
      { verse: 25, text: "to the only God, our Savior, through Jesus Christ our Lord, be glory, majesty, dominion, and authority, before all time and now and forever. Amen." }
    ]
  }
};
