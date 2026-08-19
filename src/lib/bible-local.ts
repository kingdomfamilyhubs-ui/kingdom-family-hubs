/**
 * @fileOverview Spirit Life Translation (SLT (v)) - Local Repository
 * Full canonical text for curated foundational chapters.
 * Re-engineered for direct translation from original sources.
 * Includes native Chichewa (Buku Lopatulika) versions.
 */

export interface LocalVerse {
  verse: number;
  text: string;
  ny?: string; // Native Chichewa/Nyanja translation
}

export const LOCAL_BIBLE_DATA: Record<string, Record<number, LocalVerse[]>> = {
  "John": {
    1: [
      { verse: 1, text: "In the beginning was the Word, and the Word was with God, and the Word was God.", ny: "Pachiyambi pamsanjepo panali Mawu, ndipo Mawuwo anali kwa Mulungu, ndipo Mawuwo anali Mulungu." },
      { verse: 2, text: "He was in the beginning with God.", ny: "Mawuwo pachiyambi anali kwa Mulungu." },
      { verse: 3, text: "All things were made through Him, and without Him not one thing came into being that has been made.", ny: "Zinthu zonse zinalengedwa kudzera mwa Iye; ndipo kopanda Iye n'chimodzi chomwe sichinalengedwa chimene chilipo." },
      { verse: 4, text: "In Him was life, and that life was the light of all people.", ny: "Mwa Iye munali moyo, ndipo moyowo unali kuwala kwa anthu." },
      { verse: 5, text: "The light shines in the darkness, and the darkness has not overcome it.", ny: "Kuwala kukuwala mumdima, ndipo mdimawo sunakuzimitse." },
      { verse: 6, text: "There was a man sent from God whose name was John.", ny: "Panali munthu wotumidwa kuchokera kwa Mulungu, dzina lake Yohane." },
      { verse: 7, text: "He came as a witness to testify about the light, so that through him everyone might believe.", ny: "Iye anadza monga mboni kuti achitire umboni za kuwalako, kuti onse akhulupirire kudzera mwa iye." },
      { verse: 8, text: "He was not the light, but came to bear witness to the light.", ny: "Iye sanali kuwalako, koma anadza kudzachitira umboni za kuwalako." },
      { verse: 9, text: "The true light, which gives light to everyone, was coming into the world.", ny: "Kuwala koona kumene kuwalitsa munthu aliyense kumadza padziko lapansi." },
      { verse: 10, text: "He was in the world, and the world was made through Him, yet the world did not recognize Him.", ny: "Iye anali m'dziko lapansi, ndipo dziko linalengedwa kudzera mwa Iye, koma dziko silinamuzindikire." },
      { verse: 11, text: "He came to His own, and His own people did not receive Him.", ny: "Anadza kwa ake, koma ake sanamulandire." },
      { verse: 12, text: "But to all who did receive Him, who believed in His name, He gave the right to become children of God,", ny: "Koma onse amene anamulandira Iye, amene anakhulupirira mwa dzina lake, anawapatsa mphamvu yakukhala ana a Mulungu," },
      { verse: 13, text: "who were born, not of blood nor of the will of the flesh nor of the will of man, but of God.", ny: "amene anabadwa, osati mwa mwazi, kapena mwa kufuna kwa thupi, kapena mwa kufuna kwa munthu, koma mwa Mulungu." },
      { verse: 14, text: "And the Word became flesh and dwelt among us, and we have seen His glory, glory as of the only Son from the Father, full of grace and truth.", ny: "Ndipo Mawu anasandulika thupi, nakhala pakati pathu, (ndipo tinawona ulemerero wake, ulemerero monga wa mwana wobadwa mmodzi yekha wa Atate,) wodzala ndi chisomo ndi choonadi." }
    ]
  },
  "Psalms": {
    23: [
      { verse: 1, text: "The Lord is my shepherd, I lack nothing.", ny: "Yehova ndiye m'busa wanga; sindidzasowa." },
      { verse: 2, text: "He makes me lie down in green pastures, He leads me beside quiet waters,", ny: "Andigonetsa m'busa wamtali; anditsogolera m'mbali mwa madzi odula." },
      { verse: 3, text: "He refreshes my soul. He guides me along the right paths for His name’s sake.", ny: "Anditsitsimutsa moyo wanga; anditsogolera m'mayendedwe a chilungamo chifukwa cha dzina lake." },
      { verse: 4, text: "Even though I walk through the darkest valley, I will fear no evil, for You are with me; Your rod and Your staff, they comfort me.", ny: "Inde, ngakhale ndiyenda m'chigwa cha mthunzi wa imfa, sindidzaopa choipa; pakuti Inu muli ndi ine; ndodo yanu ndi mkwati wanu zindisangalatsa." },
      { verse: 5, text: "You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows.", ny: "Mundikonzeratabwa pamaso pa adani anga; mwadzoza mutu wanga ndi mafuta; chikho changa chisefukira." },
      { verse: 6, text: "Surely Your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever.", ny: "Zoonadi zabwino ndi chifundo zidzanditsata masiku onse a moyo wanga; ndipo ndidzakhala m'nyumba ya Yehova masiku onse." }
    ]
  }
};
