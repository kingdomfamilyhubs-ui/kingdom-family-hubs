'use server';

/**
 * @fileOverview Institutional Bible Dispatch Gateway
 * Handles server-side synchronization with global scripture APIs.
 * Bypasses client-side CORS and network interference.
 * UPDATED: Normalizes Chichewa (ny) to high-fidelity English for AI processing.
 * REFINED: Hardened error handling to ensure canonical completion.
 */

export async function fetchVersesAction(book: string, chapter: number, translation: string) {
  console.log(`[BIBLE_GATEWAY] Fetching: ${book} ${chapter} (${translation})`);
  
  try {
    // API coordinate normalization
    // If ny, slt, kids-ny, niv or nkjv is requested, we fetch 'web' (World English Bible) 
    // as the source signal for dynamic UI display/translation where applicable.
    const apiTranslation = (translation === 'ny' || translation === 'slt' || translation === 'kids-ny' || translation === 'nkjv' || translation === 'niv') ? 'web' : translation;
    const encodedBook = encodeURIComponent(book).replace(/%20/g, '+');
    const url = `https://bible-api.com/${encodedBook}+${chapter}?translation=${apiTranslation}`;
    
    const response = await fetch(url, {
      next: { revalidate: 86400 } // Cache for 24 hours on the server
    });

    if (!response.ok) {
      console.error(`[BIBLE_GATEWAY_ERR] Grid refused signal: ${response.status} ${response.statusText}`);
      return { success: false, error: `Grid refused signal: ${response.statusText}` };
    }

    const data = await response.json();
    
    if (!data.verses || data.verses.length === 0) {
      return { success: false, error: "Zero verses detected at these coordinates." };
    }

    // Ensure every verse has its canonical ID attached
    const enriched = data.verses.map((v: any) => ({
      ...v,
      book_id: book,
      chapter: chapter
    }));

    return { 
      success: true, 
      data: enriched 
    };
  } catch (e: any) {
    console.error("[BIBLE_GATEWAY_CRITICAL] Transmission failed:", e);
    return { success: false, error: "Network protocol interference." };
  }
}

export async function searchVersesAction(query: string) {
  console.log(`[BIBLE_GATEWAY] Searching keywords: ${query}`);
  
  try {
    const url = `https://api.biblesupersearch.com/search?text=${encodeURIComponent(query)}&translation=web`;
    const response = await fetch(url);

    if (!response.ok) {
      return { success: false, error: "Search signal lost." };
    }

    const data = await response.json();
    
    // Normalize format for the institutional UI
    if (data.results && Array.isArray(data.results)) {
      const formatted = data.results.map((r: any) => ({
        book_id: r.book_name, // Map for unique key generation
        book_name: r.book_name,
        chapter: r.chapter,
        verse: r.verse,
        text: r.text
      }));
      return { success: true, data: formatted };
    }

    return { success: true, data: [] };
  } catch (e: any) {
    console.error("[BIBLE_GATEWAY_CRITICAL] Search failed:", e);
    return { success: false, error: "Search signal interrupted." };
  }
}
