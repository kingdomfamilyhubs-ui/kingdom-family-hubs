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
  }
};
