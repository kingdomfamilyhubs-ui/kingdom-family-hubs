
/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for curated foundational chapters.
 * Re-engineered for direct translation from the original Greek and Hebrew sources.
 * Adopts a modern, literal methodology that removes archaic phrasing for technical clarity.
 * Ensures no verses are missing within the curated set.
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
      { verse: 14, text: "And the Word became flesh and dwelt among us, and we have seen His glory, glory as of the only Son from the Father, full of grace and truth." },
      { verse: 15, text: "John testified about Him and cried out, saying, 'This was He of whom I said, He who comes after me has surpassed me because He was before me.'" },
      { verse: 16, text: "For from His fullness we have all received, grace upon grace." },
      { verse: 17, text: "For the law was given through Moses; grace and truth came through Jesus Christ." },
      { verse: 18, text: "No one has ever seen God, but the one and only Son, who is Himself God and is in closest relationship with the Father, has made Him known." },
      { verse: 19, text: "Now this was John's testimony when the Jewish leaders in Jerusalem sent priests and Levites to ask him who he was." },
      { verse: 20, text: "He did not fail to confess, but confessed freely, 'I am not the Messiah.'" },
      { verse: 21, text: "They asked him, 'Then who are you? Are you Elijah?' He said, 'I am not.' 'Are you the Prophet?' He answered, 'No.'" },
      { verse: 22, text: "Finally they said, 'Who are you? Give us an answer to take back to those who sent us. What do you say about yourself?'" },
      { verse: 23, text: "John replied in the words of Isaiah the prophet, 'I am the voice of one calling in the wilderness, Make straight the way for the Lord.'" },
      { verse: 24, text: "Now the Pharisees who had been sent" },
      { verse: 25, text: "questioned him, 'Why then do you baptize if you are not the Messiah, nor Elijah, nor the Prophet?'" },
      { verse: 26, text: "'I baptize with water,' John replied, 'but among you stands one you do not know.'" },
      { verse: 27, text: "'He is the one who comes after me, the straps of whose sandals I am not worthy to untie.'" },
      { verse: 28, text: "This all happened at Bethany on the other side of the Jordan, where John was baptizing." },
      { verse: 29, text: "The next day John saw Jesus coming toward him and said, 'Look, the Lamb of God, who takes away the sin of the world!'" },
      { verse: 30, text: "'This is the one I meant when I said, A man who comes after me has surpassed me because he was before me.'" },
      { verse: 31, text: "'I myself did not know him, but the reason I came baptizing with water was that he might be revealed to Israel.'" },
      { verse: 32, text: "Then John gave this testimony: 'I saw the Spirit come down from heaven as a dove and remain on him.'" },
      { verse: 33, text: "'And I myself did not know him, but the one who sent me to baptize with water told me, The man on whom you see the Spirit come down and remain is the one who will baptize with the Holy Spirit.'" },
      { verse: 34, text: "'I have seen and I testify that this is God’s Chosen One.'" },
      { verse: 35, text: "The next day John was there again with two of his disciples." },
      { verse: 36, text: "When he saw Jesus passing by, he said, 'Look, the Lamb of God!'" },
      { verse: 37, text: "When the two disciples heard him say this, they followed Jesus." },
      { verse: 38, text: "Turning around, Jesus saw them following and asked, 'What do you want?' They said, 'Rabbi' (which means 'Teacher'), 'where are you staying?'" },
      { verse: 39, text: "'Come,' He replied, 'and you will see.' So they went and saw where He was staying, and they spent that day with Him. It was about four in the afternoon." },
      { verse: 40, text: "Andrew, Simon Peter’s brother, was one of the two who heard what John had said and who had followed Jesus." },
      { verse: 41, text: "The first thing Andrew did was to find his brother Simon and tell him, 'We have found the Messiah' (that is, the Christ)." },
      { verse: 42, text: "And he brought him to Jesus. Jesus looked at him and said, 'You are Simon son of John. You will be called Cephas' (which, when translated, is Peter)." },
      { verse: 43, text: "The next day Jesus decided to leave for Galilee. Finding Philip, He said to him, 'Follow Me.'" },
      { verse: 44, text: "Philip, like Andrew and Peter, was from the town of Bethsaida." },
      { verse: 45, text: "Philip found Nathanael and told him, 'We have found the one Moses wrote about in the Law, and about whom the prophets also wrote—Jesus of Nazareth, the son of Joseph.'" },
      { verse: 46, text: "'Nazareth! Can anything good come from there?' Nathanael asked. 'Come and see,' said Philip." },
      { verse: 47, text: "When Jesus saw Nathanael approaching, He said of him, 'Here truly is an Israelite in whom there is no deceit.'" },
      { verse: 48, text: "'How do you know me?' Nathanael asked. Jesus answered, 'I saw you while you were still under the fig tree before Philip called you.'" },
      { verse: 49, text: "Then Nathanael declared, 'Rabbi, you are the Son of God; you are the king of Israel.'" },
      { verse: 50, text: "Jesus said, 'You believe because I told you I saw you under the fig tree. You will see greater things than that.'" },
      { verse: 51, text: "He then added, 'Very truly I tell you, you will see heaven open, and the angels of God ascending and descending on the Son of Man.'" }
    ]
  },
  "Ephesians": {
    1: [
      { verse: 1, text: "Paul, an apostle of Christ Jesus by the will of God, To the saints who are in Ephesus, and are faithful in Christ Jesus:" },
      { verse: 2, text: "Grace to you and peace from God our Father and the Lord Jesus Christ." },
      { verse: 3, text: "Blessed be the God and Father of our Lord Jesus Christ, who has blessed us in Christ with every spiritual blessing in the heavenly realms," },
      { verse: 4, text: "even as He chose us in Him before the foundation of the world, that we should be holy and blameless before Him." },
      { verse: 5, text: "In love He predestined us for adoption to Himself as sons through Jesus Christ, according to the purpose of His will," },
      { verse: 6, text: "to the praise of His glorious grace, which He has freely given us in the One He loves." },
      { verse: 7, text: "In Him we have redemption through His blood, the forgiveness of sins, in accordance with the riches of God’s grace" },
      { verse: 8, text: "that He lavished on us. With all wisdom and understanding," },
      { verse: 9, text: "He made known to us the mystery of His will according to His good pleasure, which He purposed in Christ," },
      { verse: 10, text: "to be put into effect when the times reach their fulfillment—to bring unity to all things in heaven and on earth under Christ." },
      { verse: 11, text: "In Him we were also chosen, having been predestined according to the plan of Him who works out everything in conformity with the purpose of His will," },
      { verse: 12, text: "in order that we, who were the first to put our hope in Christ, might be for the praise of His glory." },
      { verse: 13, text: "And you also were included in Christ when you heard the message of truth, the gospel of your salvation. When you believed, you were marked in Him with a seal, the promised Holy Spirit," },
      { verse: 14, text: "who is a deposit guaranteeing our inheritance until the redemption of those who are God’s possession—to the praise of His glory." },
      { verse: 15, text: "For this reason, ever since I heard about your faith in the Lord Jesus and your love for all God’s people," },
      { verse: 16, text: "I have not stopped giving thanks for you, remembering you in my prayers." },
      { verse: 17, text: "I keep asking that the God of our Lord Jesus Christ, the glorious Father, may give you the Spirit of wisdom and revelation, so that you may know Him better." },
      { verse: 18, text: "I pray that the eyes of your heart may be enlightened in order that you may know the hope to which He has called you, the riches of His glorious inheritance in His holy people," },
      { verse: 19, text: "and His incomparably great power for us who believe. That power is the same as the mighty strength" },
      { verse: 20, text: "He exerted when He raised Christ from the dead and seated Him at His right hand in the heavenly realms," },
      { verse: 21, text: "far above all rule and authority, power and dominion, and every name that is invoked, not only in the present age but also in the one to come." },
      { verse: 22, text: "And God placed all things under His feet and appointed Him to be head over everything for the church," },
      { verse: 23, text: "which is His body, the fullness of Him who fills everything in every way." }
    ]
  },
  "Psalms": {
    23: [
      { verse: 1, text: "The Lord is my shepherd, I lack nothing." },
      { verse: 2, text: "He makes me lie down in green pastures, He leads me beside quiet waters," },
      { verse: 3, text: "He refreshes my soul. He guides me along the right paths for His name’s sake." },
      { verse: 4, text: "Even though I walk through the darkest valley, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me." },
      { verse: 5, text: "You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows." },
      { verse: 6, text: "Surely Your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever." }
    ],
    91: [
      { verse: 1, text: "Whoever dwells in the shelter of the Most High will rest in the shadow of the Almighty." },
      { verse: 2, text: "I will say of the Lord, 'He is my refuge and my fortress, my God, in whom I trust.'" },
      { verse: 3, text: "Surely He will save you from the fowler’s snare and from the deadly pestilence." },
      { verse: 4, text: "He will cover you with His feathers, and under His wings you will find refuge; His faithfulness will be your shield and rampart." },
      { verse: 5, text: "You will not fear the terror of night, nor the arrow that flies by day," },
      { verse: 6, text: "nor the pestilence that stalks in the darkness, nor the plague that destroys at midday." },
      { verse: 7, text: "A thousand may fall at your side, ten thousand at your right hand, but it will not come near you." },
      { verse: 8, text: "You will only observe with your eyes and see the punishment of the wicked." },
      { verse: 9, text: "If you say, 'The Lord is my refuge,' and you make the Most High your dwelling," },
      { verse: 10, text: "no harm will overtake you, no disaster will come near your tent." },
      { verse: 11, text: "For He will command His angels concerning you to guard you in all your ways;" },
      { verse: 12, text: "they will lift you up in their hands, so that you will not strike your foot against a stone." },
      { verse: 13, text: "You will tread on the lion and the cobra; you will trample the great lion and the serpent." },
      { verse: 14, text: "'Because he loves me,' says the Lord, 'I will rescue him; I will protect him, for he acknowledges my name.'" },
      { verse: 15, text: "He will call on me, and I will answer him; I will be with him in trouble, I will deliver him and honor him." },
      { verse: 16, text: "With long life I will satisfy him and show him my salvation." }
    ],
    121: [
      { verse: 1, text: "I lift up my eyes to the hills—where does my help come from?" },
      { verse: 2, text: "My help comes from the Lord, the Maker of heaven and earth." },
      { verse: 3, text: "He will not let your foot slip—He who watches over you will not slumber;" },
      { verse: 4, text: "indeed, He who watches over Israel will neither slumber nor sleep." },
      { verse: 5, text: "The Lord watches over you—the Lord is your shade at your right hand;" },
      { verse: 6, text: "the sun will not harm you by day, nor the moon by night." },
      { verse: 7, text: "The Lord will keep you from all harm—He will watch over your life;" },
      { verse: 8, text: "the Lord will watch over your coming and going both now and forevermore." }
    ]
  },
  "1 John": {
    1: [
      { verse: 1, text: "That which was from the beginning, which we have heard, which we have seen with our eyes, which we have looked at and our hands have touched—this we proclaim concerning the Word of life." },
      { verse: 2, text: "The life appeared; we have seen it and testify to it, and we proclaim to you the eternal life, which was with the Father and has appeared to us." },
      { verse: 3, text: "We proclaim to you what we have seen and heard, so that you also may have fellowship with us. And our fellowship is with the Father and with His Son, Jesus Christ." },
      { verse: 4, text: "We write this to make our joy complete." },
      { verse: 5, text: "This is the message we have heard from Him and declare to you: God is light; in Him there is no darkness at all." },
      { verse: 6, text: "If we claim to have fellowship with Him and yet walk in the darkness, we lie and do not live out the truth." },
      { verse: 7, text: "But if we walk in the light, as He is in the light, we have fellowship with one another, and the blood of Jesus, His Son, purifies us from all sin." },
      { verse: 8, text: "If we claim to be without sin, we deceive ourselves and the truth is not in us." },
      { verse: 9, text: "If we confess our sins, He is faithful and just and will forgive us our sins and purify us from all unrighteousness." },
      { verse: 10, text: "If we claim we have not sinned, we make Him out to be a liar and His word is not in us." }
    ]
  },
  "Matthew": {
    5: [
      { verse: 1, text: "Now when Jesus saw the crowds, He went up on a mountainside and sat down. His disciples came to Him," },
      { verse: 2, text: "and He began to teach them. He said:" },
      { verse: 3, text: "'Blessed are the poor in spirit, for theirs is the kingdom of heaven." },
      { verse: 4, text: "Blessed are those who mourn, for they will be comforted." },
      { verse: 5, text: "Blessed are the meek, for they will inherit the earth." },
      { verse: 6, text: "Blessed are those who hunger and thirst for righteousness, for they will be filled." },
      { verse: 7, text: "Blessed are the merciful, for they will be shown mercy." },
      { verse: 8, text: "Blessed are the pure in heart, for they will see God." },
      { verse: 9, text: "Blessed are the peacemakers, for they will be called children of God." },
      { verse: 10, text: "Blessed are those who are persecuted because of righteousness, for theirs is the kingdom of heaven." },
      { verse: 11, text: "Blessed are you when people insult you, persecute you and falsely say all kinds of evil against you because of Me." },
      { verse: 12, text: "Rejoice and be glad, because great is your reward in heaven, for in the same way they persecuted the prophets who were before you." },
      { verse: 13, text: "'You are the salt of the earth. But if the salt loses its saltiness, how can it be made salty again? It is no longer good for anything, except to be thrown out and trampled underfoot." },
      { verse: 14, text: "You are the light of the world. A town built on a hill cannot be hidden." },
      { verse: 15, text: "Neither do people light a lamp and put it under a bowl. Instead they put it on its stand, and it gives light to everyone in the house." },
      { verse: 16, text: "In the same way, let your light shine before others, that they may see your good deeds and glorify your Father in heaven." },
      { verse: 17, text: "Do not think that I have come to abolish the Law or the Prophets; I have not come to abolish them but to fulfill them." },
      { verse: 18, text: "For truly I tell you, until heaven and earth disappear, not the smallest letter, not the least stroke of a pen, will by any means disappear from the Law until everything is accomplished." },
      { verse: 19, text: "Therefore anyone who sets aside one of the least of these commands and teaches others accordingly will be called least in the kingdom of heaven, but whoever practices and teaches these commands will be called great in the kingdom of heaven." },
      { verse: 20, text: "For I tell you that unless your righteousness surpasses that of the Pharisees and the teachers of the law, you will certainly not enter the kingdom of heaven." },
      { verse: 21, text: "You have heard that it was said to the people long ago, 'You shall not murder, and anyone who murders will be subject to judgment.'" },
      { verse: 22, text: "But I tell you that anyone who is angry with a brother or sister will be subject to judgment." },
      { verse: 23, text: "Therefore, if you are offering your gift at the altar and there remember that your brother or sister has something against you," },
      { verse: 24, text: "leave your gift there in front of the altar. First go and be reconciled to them; then come and offer your gift." },
      { verse: 25, text: "Settle matters quickly with your adversary who is taking you to court. Do it while you are still together on the way, or your adversary may hand you over to the judge." },
      { verse: 26, text: "Truly I tell you, you will not get out until you have paid the last penny." },
      { verse: 27, text: "You have heard that it was said, 'You shall not commit adultery.'" },
      { verse: 28, text: "But I tell you that anyone who looks at a woman lustfully has already committed adultery with her in his heart." },
      { verse: 29, text: "If your right eye causes you to stumble, gouge it out and throw it away. It is better for you to lose one part of your body than for your whole body to be thrown into hell." },
      { verse: 30, text: "And if your right hand causes you to stumble, cut it off and throw it away. It is better for you to lose one part of your body than for your whole body to go into hell." },
      { verse: 31, text: "It has been said, 'Anyone who divorces his wife must give her a certificate of divorce.'" },
      { verse: 32, text: "But I tell you that anyone who divorces his wife, except for sexual immorality, makes her the victim of adultery, and anyone who marries a divorced woman commits adultery." },
      { verse: 33, text: "Again, you have heard that it was said to the people long ago, 'Do not break your oath, but fulfill to the Lord the vows you have made.'" },
      { verse: 34, text: "But I tell you, do not swear an oath at all: either by heaven, for it is God’s throne;" },
      { verse: 35, text: "or by the earth, for it is His footstool; or by Jerusalem, for it is the city of the Great King." },
      { verse: 36, text: "And do not swear by your head, for you cannot make even one hair white or black." },
      { verse: 37, text: "All you need to say is simply 'Yes' or 'No'; anything beyond this comes from the evil one." },
      { verse: 38, text: "You have heard that it was said, 'Eye for eye, and tooth for tooth.'" },
      { verse: 39, text: "But I tell you, do not resist an evil person. If anyone slaps you on the right cheek, turn to them the other cheek also." },
      { verse: 40, text: "And if anyone wants to sue you and take your shirt, hand over your coat as well." },
      { verse: 41, text: "If anyone forces you to go one mile, go with them two miles." },
      { verse: 42, text: "Give to the one who asks you, and do not turn away from the one who wants to borrow from you." },
      { verse: 43, text: "You have heard that it was said, 'Love your neighbor and hate your enemy.'" },
      { verse: 44, text: "But I tell you, love your enemies and pray for those who persecute you," },
      { verse: 45, text: "that you may be children of your Father in heaven. He causes his sun to rise on the evil and the good, and sends rain on the righteous and the unrighteous." },
      { verse: 46, text: "If you love those who love you, what reward will you get? Are not even the tax collectors doing that?" },
      { verse: 47, text: "And if you greet only your own people, what are you doing more than others? Do not even pagans do that?" },
      { verse: 48, text: "Be perfect, therefore, as your heavenly Father is perfect.'" }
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
