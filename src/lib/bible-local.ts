/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for curated high-fidelity foundational chapters.
 * Includes native Chichewa (Buku Lopatulika) versions.
 * NOTE: Chapters not listed here are fetched dynamically from the Global Bible API.
 */

export interface LocalVerse {
  verse: number;
  text: string;
  ny?: string; // Native Chichewa/Nyanja translation
}

export const LOCAL_BIBLE_DATA: Record<string, Record<number, LocalVerse[]>> = {
  "Psalms": {
    23: [
      { verse: 1, text: "The Lord is my shepherd, I lack nothing.", ny: "Yehova ndiye m'busa wanga; sindidzasowa." },
      { verse: 2, text: "He makes me lie down in green pastures, He leads me beside quiet waters,", ny: "Andigonetsa m'busa wamtali; anditsogolera m'mbali mwa madzi odula." },
      { verse: 3, text: "He refreshes my soul. He guides me along the right paths for His name’s sake.", ny: "Anditsitsimutsa moyo wanga; anditsogolera m'mayendedwe a chilungamo chifukwa cha dzina lake." },
      { verse: 4, text: "Even though I walk through the darkest valley, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me.", ny: "Inde, ngakhale ndiyenda m'chigwa cha mthunzi wa imfa, sindidzaopa choipa; pakuti Inu muli ndi ine; ndodo yanu ndi mkwati wanu zindisangalatsa." },
      { verse: 5, text: "You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows.", ny: "Mundikonzeratabwa pamaso pa adani anga; mwadzoza mutu wanga ndi mafuta; chikho changa chisefukira." },
      { verse: 6, text: "Surely Your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever.", ny: "Zoonadi zabwino ndi chifundo zidzanditsata masiku onse a moyo wanga; ndipo ndidzakhala m'nyumba ya Yehova masiku onse." }
    ]
  },
  "Jude": {
    1: [
      { verse: 1, text: "Jude, a servant of Jesus Christ, and brother of James, to those who are called, sanctified by God the Father, and kept for Jesus Christ:", ny: "Yuda, mlongo wa Yesu Kristu, ndi mbale wa Yakobo, kwa iwo oitanidwa, okondedwa mwa Mulungu Atate, ndi osungidwa mwa Yesu Kristu:" },
      { verse: 2, text: "Mercy to you and peace and love be multiplied.", ny: "Chifundo kwa inu, ndi mtendere ndi chikondi zichuluke." },
      { verse: 3, text: "Beloved, while I was very eager to write to you about our common salvation, I was constrained to write to you exhorting you to contend earnestly for the faith which was once for all delivered to the saints.", ny: "Okondedwa, m'mene ndinali kuchita changu chachikulu chakukulemberani za chipulumutso chathu cha pamodzi, ndinanyengezeka kukulemberani, ndi kukudandaulirani kuti muyese kulimbika chifukwa cha chikhulupiriro chimene chinaperekedwa kamodzi kwa oyera mtima." },
      { verse: 4, text: "For there are certain men who crept in secretly, even those who were long ago written about for this condemnation: ungodly men, turning the grace of our God into indecency, and denying our only Master, God, and Lord, Jesus Christ.", ny: "Pakuti anthu ena analowa m'seri, amene analembedweratu kale chilango ichi, osapembedza, osanduliza chisomo cha Mulungu wathu chikhale chonyansa, ndi kukana Mbuye wathu mmodzi yekha ndi Ambuye, Yesu Kristu." },
      { verse: 5, text: "Now I desire to remind you, though you already know this, that the Lord, having saved a people out of the land of Egypt, afterwards destroyed those who didn’t believe.", ny: "Koma ndifuna kukukumbutsani, ngakhale mudziwa zonsezo kale, kuti Ambuye, m'mene adapulumutsa anthu m'dziko la Aigupto, pambuyo pake adawononga iwo osakhulupirira." },
      { verse: 6, text: "Angels who didn’t keep their first domain, but deserted their own dwelling place, he has kept in everlasting bonds under darkness for the judgment of the great day.", ny: "Ndi angelo amene sanasunga ufumu wawo, koma adasiya mokhalamo mwawo, adawasunga m'maunyolo amuyaya pansi pa mdima kufikira chiweruzo cha tsiku lalikulu." },
      { verse: 7, text: "Even as Sodom and Gomorrah, and the cities around them, having, in the same way as these, given themselves over to sexual immorality and gone after strange flesh, are set forth as an example, suffering the punishment of eternal fire.", ny: "Monga Sodomu ndi Gomora, ndi midzi yozungulira iwo, m'mene adadzipereka ku chigololo monga mwa iwo, ndi kutsata thupi lachilendo, aperekedwa monga chitsanzo, mwa kulandira chilango cha moto wosatha." },
      { verse: 8, text: "Yet in the same way, these also in their dreaming defile the flesh, despise authority, and slander celestial beings.", ny: "Momwemonso iwo amene m'kulota kwawo adetsa thupi, akana ulamuliro, ndi kunyoza maufumu." },
      { verse: 9, text: "But Michael the archangel, when contending with the devil and arguing about the body of Moses, dared not bring against him an abusive condemnation, but said, “The Lord rebuke you!”", ny: "Koma Mikayeli mkulu wa angelo, m'mene adakangana ndi mdyerekezi, natsutsana naye za thupi la Mose, sadatengeka kumnenera mawu onyoza, koma adati, Ambuye akudzudzule." },
      { verse: 10, text: "But these speak evil of whatever things they don’t know. What they understand naturally, like the creatures without reason, in these things they are destroyed.", ny: "Koma iwo anenera zoipa zinthu zimene sadziwa; koma zimene azizindikira monga mwa chilengedwe chawo, monga nyama zopanda nzeru, m'zozizo awonongeka." },
      { verse: 11, text: "Woe to them! For they went in the way of Cain, and ran riotously in the error of Balaam for hire, and perished in Korah’s rebellion.", ny: "Tsoka kwa iwo! Pakuti adayenda m'njira ya Kaini, nadzipereka chifukwa cha malipiro ku kulakwa kwa Balamu, nawonongeka m'kutsutsa kwa Kora." },
      { verse: 12, text: "These are hidden rocky reefs in your love feasts when they feast with you, shepherds who without fear feed themselves; clouds without water, carried along by winds; autumn trees without fruit, twice dead, plucked up by the roots;", ny: "Iwo amene ali monga banga pa maphwando anu a chikondi, akudya nanu osawopa, odzidyetsa okha; ali monga mitambo yopanda madzi, yotengeka ndi mphepo; monga mitengo yakumapeto yopanda zipatso, yakufa kawiri, yozulidwa;" },
      { verse: 13, text: "wild waves of the sea, foaming out their own shame; wandering stars, for whom the blackness of darkness has been reserved forever.", ny: "monga mafunde aukali a nyanja, ochita thovu la manyazi awo; monga nyenyezi zosochera, amene mdima wa bii wasungidwa kwa iwo mpaka muyaya." },
      { verse: 14, text: "About these also Enoch, the seventh from Adam, prophesied, saying, “Behold, the Lord came with ten thousands of his holy ones,", ny: "Ndipo Enoke, wachisanu ndi chiwiri kuchokera kwa Adamu, adaneneranso za iwo, nati, Taonani, Ambuye adadza ndi oyera ake zikwi khumi," },
      { verse: 15, text: "to execute judgment on all, and to convict all the ungodly of all their works of ungodliness which they have ungodly done, and of all the hard things which ungodly sinners have spoken against him.”", ny: "kuti achite chiweruzo pa onse, ndi kudzudzula onse osapembedza pa ntchito zawo zonse za kusapembedza zimene adachita mosapembedza, ndi pa mawu onse ouma amene ochimwa osapembedza adalankhula momutsutsana naye." },
      { verse: 16, text: "These are murmurers and complainers, walking after their lusts (and their mouth speaks proud things), showing respect of persons to gain advantage.", ny: "Iwo amene ali odandaula, odiira manyunyu, oyenda monga mwa zilakolako zawo; ndi pakamwa pawo palankhula mawu odzitama, nakopeka ndi nkhope za anthu chifukwa cha phindu." },
      { verse: 17, text: "But you, beloved, remember the words which have been spoken before by the apostles of our Lord Jesus Christ,", ny: "Koma inu, okondedwa, kumbukirani mawu amene adanenedwa kale ndi atumwi a Ambuye wathu Yesu Kristu;" },
      { verse: 18, text: "that they said to you, “In the last time there will be mockers, walking after their own ungodly lusts.”", ny: "m'mene adakuuzani kuti, Nthawi ya chimaliziro kudzakhala onyoza, oyenda monga mwa zilakolako zawo za kusapembedza." },
      { verse: 19, text: "These are they who cause divisions, and are sensual, not having the Spirit.", ny: "Iwo amene ali ogawanitsa, aumunthu, opanda Mzimu." },
      { verse: 20, text: "But you, beloved, building yourselves up on your most holy faith, praying in the Holy Spirit,", ny: "Koma inu, okondedwa, m'mene mudzimangirira nokha pa chikhulupiriro chanu choyera ndithu, ndi kupemphera mwa Mzimu Woyera," },
      { verse: 21, text: "keep yourselves in the love of God, looking for the mercy of our Lord Jesus Christ to eternal life.", ny: "dzipasulireni m'chikondi cha Mulungu, ndi kuyembekezera chifundo cha Ambuye wathu Yesu Kristu kufikira moyo wosatha." },
      { verse: 22, text: "On some have compassion, making a distinction,", ny: "Ndipo ena achitireni chifundo, iwo ogawanika mitima;" },
      { verse: 23, text: "and some save, snatching them out of the fire with fear, hating even the clothing stained by the flesh.", ny: "ndipo ena apulumutseni, mwa kuwalanda m'moto; ndipo ena achitireni chifundo mwamantha, ndi kudedwa ngakhale malaya odetsedwa ndi thupi." },
      { verse: 24, text: "Now to him who is able to keep them from stumbling, and to present you faultless before the presence of his glory in great joy,", ny: "Tsopano kwa Iye amene ali ndi mphamvu yakukusungani inu osagwira chopunthwitsa, ndi kukuimitsani inu pamaso pa ulemerero wake opanda banga ndi kusefukira kwa chimwemwe," },
      { verse: 25, text: "to God our Savior, who alone is wise, be glory and majesty, dominion and power, both now and forever. Amen.", ny: "koa Mulungu mmodzi yekha Mpulumutsi wathu, mwa Yesu Kristu Ambuye wathu, kukhale ulemerero, ndi ukulu, ndi mphamvu, ndi ulamuliro, kale lonse, ndi tsopano, ndi mpaka muyaya. Amen." }
    ]
  }
};
