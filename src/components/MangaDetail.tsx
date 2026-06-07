import React, { useState, useEffect } from "react";
import { Manga, LibraryItem, Chapter } from "../types";
import { CURATED_MANGAS } from "../data";
import MangaCoverSVG from "./MangaCoverSVG";
import { Language, LANGUAGES } from "../lib/translation";
import { 
  ArrowLeft, Star, Heart, Bookmark, Eye, 
  Trash2, Send, Calendar, CheckSquare, MessageSquare,
  CheckCircle2, GitCompare, Download, WifiOff, RefreshCw,
  Link, Check
} from "lucide-react";
import { useMangaProgress } from "../hooks/useMangaProgress";

// Synchronous helper to fetch complete reader progression for any manga dynamically
function getMangaCompareProgress(manga: Manga) {
  try {
    let custom: Chapter[] = [];
    const storedCustom = localStorage.getItem("manga-custom-chapters");
    if (storedCustom) {
      const parsed = JSON.parse(storedCustom);
      custom = parsed[manga.id] || [];
    }
    const allChapters = [...manga.chapters, ...custom];
    const historyRaw = localStorage.getItem("manga-history");
    const history = historyRaw ? JSON.parse(historyRaw) : [];

    let totalPagesAll = 0;
    let pagesReadAll = 0;

    allChapters.forEach((ch) => {
      const chTotal = ch.pages.length;
      totalPagesAll += chTotal;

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
        const historyMatch = history.find((h: any) => h.mangaId === manga.id && h.chapterId === ch.id);
        if (historyMatch) {
          chRead = Math.max(0, Math.min(historyMatch.progressPage, chTotal));
        }
      }
      pagesReadAll += chRead;
    });

    return {
      pagesRead: pagesReadAll,
      totalPages: totalPagesAll,
      percentage: totalPagesAll > 0 ? Math.round((pagesReadAll / totalPagesAll) * 100) : 0,
      totalChapters: allChapters.length
    };
  } catch (e) {
    return {
      pagesRead: 0,
      totalPages: 0,
      percentage: 0,
      totalChapters: manga.chapters.length
    };
  }
}

interface MangaDetailProps {
  manga: Manga;
  libraryItems: LibraryItem[];
  customChapters: Chapter[];
  onBack: () => void;
  onReadChapter: (chapterId: string) => void;
  onSaveLibraryItem: (item: LibraryItem) => void;
  onRemoveLibraryItem: (mangaId: string) => void;
  isOffline?: boolean;
  lang: string;
  isTranslating: boolean;
  onTranslateManga: (mangaId: string, targetLang: any) => void;
}

export default function MangaDetail({
  manga,
  libraryItems,
  customChapters,
  onBack,
  onReadChapter,
  onSaveLibraryItem,
  onRemoveLibraryItem,
  isOffline = false,
  lang,
  isTranslating,
  onTranslateManga
}: MangaDetailProps) {
  // Query self library entry
  const libraryEntry = libraryItems.find(i => i.mangaId === manga.id);
  const progress = useMangaProgress(manga, customChapters);

  // Offline caching states
  const [downloadedChapters, setDownloadedChapters] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem("manga-downloaded-chapters");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [downloadingChapterId, setDownloadingChapterId] = useState<string | null>(null);

  const handleDownloadChapter = async (e: React.MouseEvent, ch: Chapter) => {
    e.stopPropagation(); // Stop opening the reader
    if (downloadingChapterId || downloadedChapters.includes(ch.id)) return;

    setDownloadingChapterId(ch.id);

    try {
      if ("caches" in window) {
        const cache = await caches.open("mangaverse-cache-v1");

        const promises = ch.pages.map(async (page) => {
          const imageUrl = page.imageUrl || `https://picsum.photos/800/1200?${page.pageNumber}`;
          try {
            // we use no-cors to store opaque cross-origin resources
            const response = await fetch(imageUrl, { mode: "no-cors" });
            await cache.put(imageUrl, response);
          } catch (err) {
            console.warn("Could not pre-fetch chapter image URL:", imageUrl, err);
          }
        });
        await Promise.all(promises);
      }

      const nextList = [...downloadedChapters, ch.id];
      setDownloadedChapters(nextList);
      localStorage.setItem("manga-downloaded-chapters", JSON.stringify(nextList));
    } catch (err) {
      console.error("Local caching error inside chapters downloads:", err);
    } finally {
      setDownloadingChapterId(null);
    }
  };



  // States for sharing link copies
  const [copiedShare, setCopiedShare] = useState(false);

  const handleCopyShareLink = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}#manga=${manga.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShare(true);
    } catch (err) {
      console.error("Clipboard permission denied or unavailable:", err);
    }
  };

  useEffect(() => {
    if (copiedShare) {
      const timer = setTimeout(() => {
        setCopiedShare(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [copiedShare]);

  // States for user log updates
  const [usrStatus, setUsrStatus] = useState<"reading" | "completed" | "planned" | "favorite" | "none">("none");
  const [usrRating, setUsrRating] = useState<number>(10);
  const [usrNotes, setUsrNotes] = useState<string>("");
  const [showLogDialog, setShowLogDialog] = useState(false);

  // States & selectors for Side-by-Side compare deck
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [manga1Id, setManga1Id] = useState<string>(manga.id);
  const [manga2Id, setManga2Id] = useState<string>("");

  useEffect(() => {
    setManga1Id(manga.id);
    const firstOther = CURATED_MANGAS.find((m) => m.id !== manga.id) || manga;
    setManga2Id(firstOther.id);
  }, [manga.id]);

  const manga1 = CURATED_MANGAS.find((m) => m.id === manga1Id) || manga;
  const manga2 = CURATED_MANGAS.find((m) => m.id === manga2Id) || CURATED_MANGAS.find((m) => m.id !== manga.id) || manga;

  const m1Progress = getMangaCompareProgress(manga1);
  const m2Progress = getMangaCompareProgress(manga2);

  const m1LibraryEntry = libraryItems.find((i) => i.mangaId === manga1.id);
  const m2LibraryEntry = libraryItems.find((i) => i.mangaId === manga2.id);

  // Load log states if user already bookmarked this item
  useEffect(() => {
    if (libraryEntry) {
      setUsrStatus(libraryEntry.status);
      setUsrRating(libraryEntry.rating || 10);
      setUsrNotes(libraryEntry.notes || "");
    } else {
      setUsrStatus("none");
      setUsrRating(10);
      setUsrNotes("");
    }
  }, [libraryEntry, manga.id]);

  const handleUpdateStatus = (status: "reading" | "completed" | "planned" | "favorite") => {
    const newItem: LibraryItem = {
      mangaId: manga.id,
      status,
      addedAt: libraryEntry?.addedAt || Date.now(),
      rating: usrRating,
      notes: usrNotes
    };
    onSaveLibraryItem(newItem);
    setUsrStatus(status);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (usrStatus === "none") {
      // Default tag status to reading if reviewer writes note
      handleUpdateStatus("reading");
    }
    const newItem: LibraryItem = {
      mangaId: manga.id,
      status: usrStatus === "none" ? "reading" : usrStatus,
      addedAt: libraryEntry?.addedAt || Date.now(),
      rating: usrRating,
      notes: usrNotes
    };
    onSaveLibraryItem(newItem);
    setShowLogDialog(false);
  };

  const handleRemove = () => {
    onRemoveLibraryItem(manga.id);
    setUsrStatus("none");
    setUsrNotes("");
    setShowLogDialog(false);
  };

  // Merge static chapters and any AI generated custom storyboard folders
  const allChapters = [...manga.chapters, ...customChapters];

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 text-stone-100 flex flex-col gap-6 animate-fade-in relative pb-16">
      
      {/* Back and Compare navigation row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          id="detail-back-button"
          onClick={onBack}
          className="flex items-center gap-1.5 py-2 px-4 bg-stone-900 border border-stone-850 hover:border-amber-500/30 text-xs font-bold text-stone-300 rounded-xl transition-all cursor-pointer shadow hover:-translate-x-0.5"
        >
          <ArrowLeft className="w-4 h-4" />
          BACK TO CATALOG
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Copy Share Link Button */}
          <button
            id="copy-share-link"
            onClick={handleCopyShareLink}
            className={`flex items-center gap-1.5 py-2 px-4 border text-xs font-bold rounded-xl transition-all cursor-pointer shadow active:scale-[0.98] ${
              copiedShare 
                ? "bg-emerald-500/10 border-emerald-500/35 text-emerald-400"
                : "bg-stone-900 border-stone-850 hover:border-amber-500/30 text-stone-300 hover:text-amber-400"
            }`}
            title="Copy shareable recommendation link to clipboard"
          >
            {copiedShare ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                COPIED LINK!
              </>
            ) : (
              <>
                <Link className="w-4 h-4 text-stone-400 group-hover:text-amber-400" />
                COPY LINK
              </>
            )}
          </button>

          <button
            onClick={() => {
              const firstOther = CURATED_MANGAS.find((m) => m.id !== manga.id) || manga;
              setManga1Id(manga.id);
              setManga2Id(firstOther.id);
              setShowCompareModal(true);
            }}
            className="flex items-center gap-1.5 py-2 px-4 bg-stone-900 border border-stone-850 hover:border-amber-500/30 hover:bg-stone-805 text-xs font-bold text-amber-400 rounded-xl transition-all cursor-pointer shadow active:scale-[0.98]"
          >
            <GitCompare className="w-4 h-4 text-amber-500 animate-pulse" />
            COMPARE SERIES
          </button>
        </div>
      </div>

      {/* Styled Top Epic Header Layout Banner Card */}
      <section className="relative rounded-2xl border border-stone-850 bg-stone-900 overflow-hidden shadow-xl">
        {/* Colorful dynamic banner backdrop */}
        <div className={`absolute top-0 inset-x-0 h-40 bg-gradient-to-r ${manga.bannerColor} opacity-70 blur-xs`} />
        <div className="absolute top-0 inset-x-0 h-42 bg-gradient-to-t from-stone-900 via-stone-900/45 to-transparent" />

        <div className="relative pt-20 px-5 pb-6 flex flex-col md:flex-row gap-6 items-start">
          {/* Main big cover art */}
          <div className="w-32 md:w-44 aspect-[3/4] bg-stone-950 rounded-xl overflow-hidden shadow-2xl border-2 border-stone-800 shrink-0 self-center md:self-auto relative -mt-8 md:-mt-12 group">
            <MangaCoverSVG id={manga.id} title={manga.title} coverUrl={manga.coverUrl} />
          </div>

          {/* Details header metadata details info */}
          <div className="flex-1 flex flex-col gap-3 text-center md:text-left min-w-0 font-sans">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-500 text-stone-950 px-2 py-0.5 rounded font-mono">
                {manga.status}
              </span>
              <span className="text-[10px] font-mono text-stone-400 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-855">
                {manga.releaseYear} EDITION
              </span>
            </div>

            <h1 className="text-xl md:text-3xl font-black text-stone-50 tracking-tight leading-tight uppercase">
              {manga.title}
            </h1>
            
            <p className="text-[11.5px] text-amber-500 font-mono italic -mt-1 font-semibold leading-relaxed">
              {manga.originalTitle}
            </p>

            <span className="text-xs text-stone-400 font-medium">
              Created by <strong className="text-stone-100 font-bold">{manga.author}</strong> (Writer) • <strong className="text-stone-300 font-bold">{manga.artist}</strong> (Art)
            </span>

            {/* Custom static lists rating indicators */}
            <div className="flex items-center justify-center md:justify-start gap-4 text-xs font-mono py-1">
              <div className="flex items-center gap-1 text-amber-400">
                <Star className="w-4 h-4 fill-amber-500 stroke-amber-500" />
                <span className="font-extrabold text-sm">{manga.rating.toFixed(2)}</span>
                <span className="text-[10px] text-stone-500">/10 (Global Score)</span>
              </div>
            </div>

            {/* Genre labels pills stacking */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 mt-1">
              {manga.genres.map((g) => (
                <span key={g} className="px-2.5 py-0.5 bg-stone-950 text-stone-300 border border-stone-850 rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono">
                  {g}
                </span>
              ))}
            </div>

            {/* Reading progress ticker */}
            {progress.pagesRead > 0 && (
              <div className="mt-3 bg-stone-950/85 border border-stone-850/65 rounded-xl p-3 max-w-sm w-full self-center md:self-auto shadow-inner animate-fade-in text-left">
                <div className="flex justify-between items-center text-[11px] font-mono mb-1.5 text-stone-300">
                  <span className="font-bold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    My Progress: {progress.pagesRead}/{progress.totalPages} Pages
                  </span>
                  <span className="font-black text-amber-400 text-[11px]">{progress.percentage}%</span>
                </div>
                <div className="w-full bg-stone-905 h-1.5 rounded-full overflow-hidden border border-stone-850/40">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full transition-all duration-700" 
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main core two columns container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left pane: description, bookshelf widgets */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          {/* Synopses */}
          <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 md:p-6 shadow-md">
            <h2 className="text-xs font-bold font-mono text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-1.5 border-b border-stone-850 pb-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              Synopsis Summary
            </h2>

            {lang !== "en" && (
              <div className="mb-4 bg-indigo-950/20 border border-indigo-500/10 rounded-xl p-3 flex flex-all flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in shadow-inner">
                <div className="flex items-center gap-2">
                  <RefreshCw className={`w-4 h-4 text-indigo-400 shrink-0 ${isTranslating ? "animate-spin" : ""}`} />
                  <div>
                    <span className="text-[11px] uppercase font-bold tracking-wider text-indigo-300 font-mono block">
                      Gemini AI Live Localization
                    </span>
                    <span className="text-[10px] text-stone-400 block -mt-0.5">
                      Instantly translate all chapter speech balloons, sound effects & synopsis text!
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onTranslateManga(manga.id, lang as any)}
                  disabled={isTranslating}
                  className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-550 disabled:bg-stone-850 disabled:text-stone-500 text-[10px] font-mono font-black tracking-wider uppercase text-stone-100 rounded-lg transition-all cursor-pointer shadow active:scale-95"
                >
                  {isTranslating ? (
                    <>
                      <div className="w-3 h-3 border-2 border-stone-300 border-t-transparent rounded-full animate-spin" />
                      <span>Translating...</span>
                    </>
                  ) : (
                    <span>Translate to {LANGUAGES.find(l => l.code === lang)?.nativeName}</span>
                  )}
                </button>
              </div>
            )}

            <p className="text-xs leading-relaxed text-stone-300 font-sans">
              {manga.synopsis}
            </p>
          </div>

          {/* Chapters checklist rows */}
          <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 md:p-6 shadow-md">
            <div className="flex items-center justify-between border-b border-stone-850 pb-2.5 mb-4">
              <h2 className="text-xs font-bold font-mono text-stone-400 uppercase tracking-widest flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-amber-500" />
                Available Chapters ({allChapters.length})
              </h2>
              <span className="text-[10px] text-stone-500 font-mono">
                Click a title row to launch continuous scroll reader
              </span>
            </div>

            {allChapters.length === 0 ? (
              <p className="text-center text-xs text-stone-500 italic py-6">No chapters added under directories yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {allChapters.map((ch) => {
                  const isCustom = ch.id.startsWith("custom-");
                  const chProg = progress.chaptersProgress[ch.id] || { pagesRead: 0, totalPages: ch.pages.length, percentage: 0 };
                  
                  return (
                    <div
                      key={ch.id}
                      onClick={() => onReadChapter(ch.id)}
                      className="group bg-stone-950 hover:bg-stone-850/60 border border-stone-850/60 p-3 rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-colors duration-150 active:scale-[0.99]"
                    >
                      <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-amber-400 font-mono tracking-tight bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                              CH. {ch.chapterNumber}
                            </span>
                            {isCustom && (
                              <span className="text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono font-black uppercase tracking-widest animate-pulse">
                                AI STORYBOARD DRAFT
                              </span>
                            )}
                          </div>
                          <h3 className="text-xs font-bold text-stone-100 group-hover:text-amber-400 transition-colors mt-2">
                            {ch.title}
                          </h3>
                        </div>

                        {/* Chapter dynamic reading progress indicators */}
                        {chProg.pagesRead > 0 && (
                          <div className="flex items-center gap-2 bg-stone-900 border border-stone-850/40 py-1.5 px-2.5 rounded-lg shrink-0 w-fit font-mono self-start sm:self-auto">
                            {chProg.pagesRead === chProg.totalPages ? (
                              <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-black">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                                <span>COMPLETED</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-start sm:items-end gap-0.5">
                                <span className="text-[10px] text-amber-400 font-extrabold uppercase">
                                  {chProg.pagesRead}/{chProg.totalPages} PAGES READ
                                </span>
                                <div className="w-16 bg-stone-950 h-1 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-amber-500 h-full rounded-full"
                                    style={{ width: `${chProg.percentage}%` }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Download Mode or Offline cache flags */}
                        {downloadedChapters.includes(ch.id) || isCustom ? (
                          <div 
                            className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 shadow-sm select-none"
                            title="Fully cached for offline continuous reading"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span className="hidden sm:inline">OFFLINE READY</span>
                          </div>
                        ) : downloadingChapterId === ch.id ? (
                          <div className="p-1.5 bg-stone-900 text-amber-400 rounded-lg text-[10px] font-mono flex items-center gap-1 font-bold select-none">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span className="hidden sm:inline">CACHING...</span>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => handleDownloadChapter(e, ch)}
                            disabled={isOffline}
                            className={`p-1.5 rounded-lg text-stone-400 hover:text-amber-400 active:scale-95 transition-all flex items-center gap-1 border ${
                              isOffline 
                                ? "bg-stone-950 border-stone-900/40 opacity-40 cursor-not-allowed"
                                : "bg-stone-900 border-stone-800 hover:bg-stone-850 hover:border-amber-500/35 cursor-pointer"
                            }`}
                            title={isOffline ? "Requires connection to cache illustrations" : "Pre-cache all panels for offline reading"}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline text-[9px] font-mono uppercase font-black tracking-wider">Download</span>
                          </button>
                        )}

                        <button className="p-2 bg-stone-900 group-hover:bg-amber-500 group-hover:text-stone-950 rounded-lg text-stone-400 transition-all shadow shrink-0 self-center">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Right pane: user bookmarks configurations and personal reviewer notes */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          {/* Configure bookshelf tag */}
          <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 shadow-md flex flex-col gap-4">
            <h2 className="text-xs font-bold font-mono text-stone-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-stone-850 pb-2">
              <Bookmark className="w-4 h-4 text-emerald-500" />
              Bookshelf Tracker
            </h2>

            {/* Selection row loops */}
            <div className="flex flex-col gap-2">
              <button
                onClick={() => handleUpdateStatus("reading")}
                className={`w-full py-2 px-3 text-xs font-bold rounded-xl border transition-all text-left flex items-center justify-between ${
                  usrStatus === "reading"
                    ? "bg-emerald-500 text-stone-950 font-black border-emerald-400 shadow-md scale-102"
                    : "bg-stone-950 text-stone-400 border-stone-850 hover:bg-stone-850 hover:text-stone-200"
                }`}
              >
                <span>Currently Reading 📖</span>
                {usrStatus === "reading" && <Star className="w-3.5 h-3.5 fill-stone-950 stroke-stone-950" />}
              </button>

              <button
                onClick={() => handleUpdateStatus("completed")}
                className={`w-full py-2 px-3 text-xs font-bold rounded-xl border transition-all text-left flex items-center justify-between ${
                  usrStatus === "completed"
                    ? "bg-blue-500 text-stone-950 font-black border-blue-400 shadow-md scale-102"
                    : "bg-stone-950 text-stone-400 border-stone-850 hover:bg-stone-850 hover:text-stone-200"
                }`}
              >
                <span>Completed Read 🎓</span>
                {usrStatus === "completed" && <Star className="w-3.5 h-3.5 fill-stone-950 stroke-stone-950" />}
              </button>

              <button
                onClick={() => handleUpdateStatus("planned")}
                className={`w-full py-2 px-3 text-xs font-bold rounded-xl border transition-all text-left flex items-center justify-between ${
                  usrStatus === "planned"
                    ? "bg-amber-500 text-stone-950 font-black border-amber-400 shadow-md scale-102"
                    : "bg-stone-950 text-stone-400 border-stone-850 hover:bg-stone-850 hover:text-stone-200"
                }`}
              >
                <span>Plan to Read ⏳</span>
                {usrStatus === "planned" && <Star className="w-3.5 h-3.5 fill-stone-950 stroke-stone-950" />}
              </button>

              <button
                onClick={() => handleUpdateStatus("favorite")}
                className={`w-full py-2 px-3 text-xs font-bold rounded-xl border transition-all text-left flex items-center justify-between ${
                  usrStatus === "favorite"
                    ? "bg-pink-500 text-stone-950 font-black border-pink-400 shadow-md scale-102"
                    : "bg-stone-950 text-stone-400 border-stone-850 hover:bg-stone-850 hover:text-stone-200"
                }`}
              >
                <span>Favorite List ❤️</span>
                {usrStatus === "favorite" && <Star className="w-3.5 h-3.5 fill-stone-950 stroke-stone-950" />}
              </button>
            </div>

            {usrStatus !== "none" && (
              <button
                onClick={handleRemove}
                className="w-full py-2 text-xs font-mono font-bold text-rose-400 hover:text-rose-300 transition-colors border border-rose-500/10 hover:border-rose-500/20 bg-rose-500/[0.02] rounded-xl flex items-center justify-center gap-1.5 mt-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
                REMOVE FROM SHELF
              </button>
            )}
          </div>

          {/* Personal log notes */}
          <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 shadow-md flex flex-col gap-3">
            <h2 className="text-xs font-bold font-mono text-stone-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-stone-850 pb-2">
              <MessageSquare className="w-4 h-4 text-purple-500" />
              My Notes & Log Score
            </h2>

            {libraryEntry ? (
              <div className="space-y-3.5">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-stone-500">My Rating:</span>
                  <span className="font-extrabold text-amber-400 text-sm">★ {libraryEntry.rating || "Unrated"}/10</span>
                </div>

                {libraryEntry.notes ? (
                  <div className="bg-stone-950 border border-stone-850 rounded-xl p-3 text-xs text-stone-300 italic leading-relaxed">
                    "{libraryEntry.notes}"
                  </div>
                ) : (
                  <p className="text-xs text-stone-500 italic">No notes logged yet. Tap below to write a review note!</p>
                )}

                <button
                  onClick={() => setShowLogDialog(true)}
                  className="w-full text-center py-2 px-3 bg-stone-800 hover:bg-stone-750 text-xs font-bold rounded-xl border border-stone-750 transition-colors cursor-pointer"
                >
                  Edit Review Note
                </button>
              </div>
            ) : (
              <div>
                <p className="text-xs text-stone-500 leading-relaxed italic mb-4">
                  Add this series to your shelf first to track custom ratings, reading statistics or review notes.
                </p>
                <button
                  onClick={() => {
                    handleUpdateStatus("reading");
                    setShowLogDialog(true);
                  }}
                  className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Bookmark & Write Note
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Structured edit logging modal dialogue container popup */}
      {showLogDialog && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4 animate-scale-up">
            <div className="border-b border-stone-800 pb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 font-mono">
                Update Journal Log
              </h3>
              <button 
                onClick={() => setShowLogDialog(false)}
                className="text-stone-400 hover:text-stone-200 text-xs font-mono font-bold"
              >
                ✕ CLOSE
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="flex flex-col gap-4">
              {/* Note input */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-stone-300">Journal Review notes</label>
                <textarea
                  rows={4}
                  value={usrNotes}
                  onChange={(e) => setUsrNotes(e.target.value)}
                  placeholder="What are your thoughts on this series? Write a quick personal review..."
                  className="bg-stone-950 border border-stone-800 rounded-xl p-3 text-xs text-stone-200 placeholder-stone-600 outline-none focus:border-amber-500 transition-all resize-none leading-relaxed"
                />
              </div>

              {/* Rating score range */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-stone-300">My Rating Score</span>
                  <span className="text-amber-400 font-mono">★ {usrRating} / 10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={usrRating}
                  onChange={(e) => setUsrRating(parseInt(e.target.value, 10))}
                  className="w-full accent-amber-500 bg-stone-950 rounded-lg cursor-pointer h-1.5 focus:outline-none"
                />
                <div className="flex justify-between text-[10px] text-stone-500 font-mono font-bold">
                  <span>1 (Incomplete/Poor)</span>
                  <span>10 (Masterpiece)</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-2 border-t border-stone-800 pt-4">
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-colors shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  Save Journal Entry
                </button>
                <button
                  type="button"
                  onClick={() => setShowLogDialog(false)}
                  className="py-2.5 px-4 bg-stone-800 hover:bg-stone-750 text-stone-300 text-xs font-bold uppercase rounded-xl transition-colors border border-stone-750"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal Deck */}
      {showCompareModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto animate-fade-in text-stone-100">
          <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-4xl p-5 md:p-6 shadow-2xl flex flex-col gap-5 animate-scale-up my-6 max-h-[92vh] overflow-hidden">
            
            {/* Modal Header bar */}
            <div className="border-b border-stone-800 pb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCompare className="w-5 h-5 text-amber-500" />
                <div>
                  <h3 className="text-xs md:text-sm font-bold uppercase tracking-widest text-stone-50 font-mono">
                    Manga Series Compare Deck
                  </h3>
                  <p className="text-[10.5px] text-stone-400 font-sans mt-0.5">
                    Compare series specifications, custom status tracking, and chapter statistics.
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowCompareModal(false)}
                className="text-stone-300 hover:text-stone-100 text-xs font-mono font-bold bg-stone-950 hover:bg-stone-800 border border-stone-850 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
              >
                ✕ CLOSE
              </button>
            </div>

            {/* Select Dropdowns Column Selectors Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-955 p-3.5 border border-stone-850/60 rounded-2xl">
              {/* Primary selector 1 */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono font-black uppercase text-stone-500 tracking-wider">Primary Target</span>
                <select
                  value={manga1Id}
                  onChange={(e) => setManga1Id(e.target.value)}
                  className="bg-stone-900 border border-stone-800 focus:border-amber-500/60 text-xs text-stone-200 p-2.5 rounded-xl outline-none transition-colors cursor-pointer"
                >
                  <optgroup label="Stored on Shelf">
                    {CURATED_MANGAS.filter(m => libraryItems.some(li => li.mangaId === m.id)).map(m => (
                      <option key={m.id} value={m.id}>📖 {m.title}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Available Library Database">
                    {CURATED_MANGAS.filter(m => !libraryItems.some(li => li.mangaId === m.id)).map(m => (
                      <option key={m.id} value={m.id}>⚙️ {m.title} (Explore)</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Comparison selector 2 */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-mono font-black uppercase text-stone-500 tracking-wider">Compare Target</span>
                <select
                  value={manga2Id}
                  onChange={(e) => setManga2Id(e.target.value)}
                  className="bg-stone-900 border border-stone-800 focus:border-amber-500/60 text-xs text-stone-200 p-2.5 rounded-xl outline-none transition-colors cursor-pointer"
                >
                  <optgroup label="Stored on Shelf">
                    {CURATED_MANGAS.filter(m => libraryItems.some(li => li.mangaId === m.id)).map(m => (
                      <option key={m.id} value={m.id}>📖 {m.title}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Available Library Database">
                    {CURATED_MANGAS.filter(m => !libraryItems.some(li => li.mangaId === m.id)).map(m => (
                      <option key={m.id} value={m.id}>⚙️ {m.title} (Explore)</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Main table deck - scrollable */}
            <div className="flex-1 overflow-y-auto pr-1">
              <div className="border border-stone-850/85 rounded-2xl bg-stone-950 overflow-hidden shadow-inner w-full overflow-x-auto">
                <table className="w-full text-left border-collapse table-fixed min-w-[555px]">
                  <thead>
                    <tr className="border-b border-stone-850 bg-stone-900/50">
                      <th className="p-3.5 text-[10px] uppercase font-black tracking-widest text-stone-500 font-mono w-[20%]">Metric Specification</th>
                      <th className="p-3.5 text-xs font-black text-center w-[40%] text-stone-200 border-l border-stone-900">
                        <div className="flex flex-col items-center gap-1.5">
                          <div className="w-14 h-20 bg-stone-900 rounded-lg overflow-hidden border border-stone-800 shadow-md">
                            <MangaCoverSVG id={manga1.id} title={manga1.title} coverUrl={manga1.coverUrl} />
                          </div>
                          <span className="font-extrabold tracking-tight uppercase line-clamp-1 text-xs">{manga1.title}</span>
                          <span className="text-[10px] text-amber-500 font-mono italic leading-none line-clamp-1 font-bold">{manga1.originalTitle}</span>
                        </div>
                      </th>
                      <th className="p-3.5 text-xs font-black text-center w-[40%] text-stone-200 border-l border-stone-900">
                        <div className="flex flex-col items-center gap-1.5">
                          <div className="w-14 h-20 bg-stone-900 rounded-lg overflow-hidden border border-stone-800 shadow-md">
                            <MangaCoverSVG id={manga2.id} title={manga2.title} coverUrl={manga2.coverUrl} />
                          </div>
                          <span className="font-extrabold tracking-tight uppercase line-clamp-1 text-xs">{manga2.title}</span>
                          <span className="text-[10px] text-amber-500 font-mono italic leading-none line-clamp-1 font-bold">{manga2.originalTitle}</span>
                        </div>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {/* Authors & Artists */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">Creators</td>
                      <td className="p-3.5 text-xs text-stone-300 border-l border-stone-900">
                        <div className="font-bold">{manga1.author} <span className="text-[10px] text-stone-500 font-normal italic">(Writer)</span></div>
                        <div className="text-stone-400 mt-1 font-medium">{manga1.artist} <span className="text-[10px] text-stone-500 font-normal italic">(Illustrator)</span></div>
                      </td>
                      <td className="p-3.5 text-xs text-stone-300 border-l border-stone-900">
                        <div className="font-bold">{manga2.author} <span className="text-[10px] text-stone-500 font-normal italic">(Writer)</span></div>
                        <div className="text-stone-400 mt-1 font-medium">{manga2.artist} <span className="text-[10px] text-stone-500 font-normal italic">(Illustrator)</span></div>
                      </td>
                    </tr>

                    {/* Status & Year */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">Metadata status</td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider mr-2 ${manga1.status === "Completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}>
                          {manga1.status}
                        </span>
                        <span className="font-mono text-stone-400 font-bold bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800">{manga1.releaseYear} EDITION</span>
                      </td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-black uppercase tracking-wider mr-2 ${manga2.status === "Completed" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}>
                          {manga2.status}
                        </span>
                        <span className="font-mono text-stone-400 font-bold bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800">{manga2.releaseYear} EDITION</span>
                      </td>
                    </tr>

                    {/* Global Scores and Ranks */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">Global Ratings</td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        <div className="flex items-center gap-1 text-amber-400 font-mono font-black">
                          <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                          <span>{manga1.rating.toFixed(2)} / 10.00</span>
                        </div>
                        <div className="text-[10px] text-stone-500 font-mono font-semibold mt-1">Curated popularity Rank #{manga1.popularRank}</div>
                      </td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        <div className="flex items-center gap-1 text-amber-400 font-mono font-black">
                          <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                          <span>{manga2.rating.toFixed(2)} / 10.00</span>
                        </div>
                        <div className="text-[10px] text-stone-500 font-mono font-semibold mt-1">Curated popularity Rank #{manga2.popularRank}</div>
                      </td>
                    </tr>

                    {/* Personal bookshelves tracker tracker */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">My Shelf Logs</td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        {m1LibraryEntry ? (
                          <div className="flex flex-col gap-1">
                            <span className="w-fit px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] rounded font-mono font-bold uppercase tracking-widest">
                              {m1LibraryEntry.status}
                            </span>
                            {m1LibraryEntry.rating && (
                              <div className="text-[11px] text-stone-300 font-mono mt-1 font-bold">
                                Rated: <span className="text-amber-400 font-black">★ {m1LibraryEntry.rating}/10</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 font-mono italic">Not on bookshelf yet</span>
                        )}
                      </td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        {m2LibraryEntry ? (
                          <div className="flex flex-col gap-1">
                            <span className="w-fit px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] rounded font-mono font-bold uppercase tracking-widest">
                              {m2LibraryEntry.status}
                            </span>
                            {m2LibraryEntry.rating && (
                              <div className="text-[11px] text-stone-300 font-mono mt-1 font-bold">
                                Rated: <span className="text-amber-400 font-black">★ {m2LibraryEntry.rating}/10</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 font-mono italic">Not on bookshelf yet</span>
                        )}
                      </td>
                    </tr>

                    {/* Chapter Counts */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">Chapter volume</td>
                      <td className="p-3.5 text-xs font-mono text-stone-300 border-l border-stone-900 font-bold">
                        <span>{m1Progress.totalChapters}</span> Chapters loaded
                      </td>
                      <td className="p-3.5 text-xs font-mono text-stone-300 border-l border-stone-900 font-bold">
                        <span>{m2Progress.totalChapters}</span> Chapters loaded
                      </td>
                    </tr>

                    {/* Reader progress percentages list */}
                    <tr className="border-b border-stone-850/50 hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">My Progress</td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        {m1Progress.pagesRead > 0 ? (
                          <div className="space-y-1.5 max-w-[220px]">
                            <div className="flex justify-between items-center text-[10.5px] font-mono text-stone-400">
                              <span className="font-bold">{m1Progress.pagesRead}/{m1Progress.totalPages} Pages</span>
                              <span className="text-amber-400 font-black">{m1Progress.percentage}%</span>
                            </div>
                            <div className="w-full bg-stone-900 h-1.5 rounded-full overflow-hidden border border-stone-850/40">
                              <div className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full" style={{ width: `${m1Progress.percentage}%` }} />
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 font-mono italic">0% (Incomplete)</span>
                        )}
                      </td>
                      <td className="p-3.5 text-xs border-l border-stone-900">
                        {m2Progress.pagesRead > 0 ? (
                          <div className="space-y-1.5 max-w-[220px]">
                            <div className="flex justify-between items-center text-[10.5px] font-mono text-stone-400">
                              <span className="font-bold">{m2Progress.pagesRead}/{m2Progress.totalPages} Pages</span>
                              <span className="text-amber-400 font-black">{m2Progress.percentage}%</span>
                            </div>
                            <div className="w-full bg-stone-900 h-1.5 rounded-full overflow-hidden border border-stone-850/40">
                              <div className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full" style={{ width: `${m2Progress.percentage}%` }} />
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-500 font-mono italic">0% (Incomplete)</span>
                        )}
                      </td>
                    </tr>

                    {/* Interactive Genre Tags list */}
                    <tr className="hover:bg-stone-900/10">
                      <td className="p-3.5 text-[10px] font-bold font-mono text-stone-400 uppercase tracking-widest">Genre Tags</td>
                      <td className="p-3.5 border-l border-stone-900">
                        <div className="flex flex-wrap gap-1">
                          {manga1.genres.map(g => (
                            <span key={g} className="px-2 py-0.5 bg-stone-900 border border-stone-800 text-stone-300 text-[10px] font-bold tracking-wider uppercase rounded-lg font-mono">
                              {g}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 border-l border-stone-900">
                        <div className="flex flex-wrap gap-1">
                          {manga2.genres.map(g => (
                            <span key={g} className="px-2 py-0.5 bg-stone-900 border border-stone-800 text-stone-300 text-[10px] font-bold tracking-wider uppercase rounded-lg font-mono">
                              {g}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sub-panels detailing story summaries side-by-side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-955 p-4 border border-stone-850/60 rounded-2xl select-none text-left">
              <div className="space-y-1.5">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-extrabold text-amber-500">Synopsis: {manga1.title}</h4>
                <p className="text-[11px] text-stone-400 leading-relaxed max-h-16 overflow-y-auto pr-1 select-text scrollbar-thin">{manga1.synopsis}</p>
              </div>
              <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-stone-850/60 pt-2.5 md:pt-0 md:pl-4">
                <h4 className="text-[10px] font-mono uppercase tracking-widest font-extrabold text-amber-500">Synopsis: {manga2.title}</h4>
                <p className="text-[11px] text-stone-400 leading-relaxed max-h-16 overflow-y-auto pr-1 select-text scrollbar-thin">{manga2.synopsis}</p>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
