import { useState, useEffect } from "react";
import { Manga, Chapter } from "../types";

export interface MangaProgressData {
  pagesRead: number;
  totalPages: number;
  percentage: number;
  chaptersProgress: Record<string, { pagesRead: number; totalPages: number; percentage: number }>;
}

export function useMangaProgress(manga: Manga, customChaptersList: Chapter[] = []): MangaProgressData {
  const [progress, setProgress] = useState<MangaProgressData>({
    pagesRead: 0,
    totalPages: 0,
    percentage: 0,
    chaptersProgress: {},
  });

  // Create a stable key representing the custom chapters list to avoid infinite re-render cycles
  const customChaptersKey = (customChaptersList || []).map((ch) => ch.id).join(",");

  useEffect(() => {
    try {
      // 1. Get all chapters (combine standard + custom)
      let custom = customChaptersList;
      if (!custom || custom.length === 0) {
        const storedCustom = localStorage.getItem("manga-custom-chapters");
        if (storedCustom) {
          const parsed = JSON.parse(storedCustom);
          custom = parsed[manga.id] || [];
        }
      }
      const allChapters = [...manga.chapters, ...custom];
      
      // 2. Load history for fallback
      const historyRaw = localStorage.getItem("manga-history");
      const history = historyRaw ? JSON.parse(historyRaw) : [];

      let totalPagesAll = 0;
      let pagesReadAll = 0;
      const chProgress: Record<string, { pagesRead: number; totalPages: number; percentage: number }> = {};

      allChapters.forEach((ch) => {
        const chTotal = ch.pages.length;
        totalPagesAll += chTotal;

        // Check read-progress key first
        const progressVal = localStorage.getItem(`read-progress-${manga.id}-${ch.id}`);
        let chRead = 0;
        
        if (progressVal !== null) {
          const pageIdx = parseInt(progressVal, 10);
          if (pageIdx >= chTotal - 1) {
            chRead = chTotal;
          } else {
            chRead = Math.max(0, Math.min(pageIdx + 1, chTotal));
          }
        } else {
          // Fallback to history array
          const historyMatch = history.find((h: any) => h.mangaId === manga.id && h.chapterId === ch.id);
          if (historyMatch) {
            chRead = Math.max(0, Math.min(historyMatch.progressPage, chTotal));
          }
        }

        pagesReadAll += chRead;
        chProgress[ch.id] = {
          pagesRead: chRead,
          totalPages: chTotal,
          percentage: chTotal > 0 ? Math.round((chRead / chTotal) * 100) : 0,
        };
      });

      setProgress({
        pagesRead: pagesReadAll,
        totalPages: totalPagesAll,
        percentage: totalPagesAll > 0 ? Math.round((pagesReadAll / totalPagesAll) * 100) : 0,
        chaptersProgress: chProgress,
      });
    } catch (e) {
      console.error("Error calculating manga progress:", e);
    }
  }, [manga.id, customChaptersKey]);

  return progress;
}
