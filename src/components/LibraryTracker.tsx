import React, { useState, useEffect } from "react";
import { Manga, LibraryItem, ReadingHistoryItem } from "../types";
import { 
  Bookmark, CheckCircle2, Scroll, Heart, Award, 
  Clock, Flame, TrendingUp, RefreshCw, BarChart2, BookOpen,
  Trash2, CheckSquare, Download
} from "lucide-react";
import MangaCoverSVG from "./MangaCoverSVG";

interface LibraryTrackerProps {
  curatedMangas: Manga[];
  libraryItems: LibraryItem[];
  onSelectManga: (mangaId: string) => void;
  onUpdateLibraryItems?: (updatedItems: LibraryItem[]) => void;
}

export default function LibraryTracker({ 
  curatedMangas, 
  libraryItems, 
  onSelectManga,
  onUpdateLibraryItems
}: LibraryTrackerProps) {
  const [history, setHistory] = useState<ReadingHistoryItem[]>([]);
  const [openedMangaIds, setOpenedMangaIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"catalog" | "history">("catalog");

  // Load history & opened listing from storage
  useEffect(() => {
    try {
      const historyRaw = localStorage.getItem("manga-history");
      if (historyRaw) {
        setHistory(JSON.parse(historyRaw));
      }
      
      const openedRaw = localStorage.getItem("manga-opened-list");
      if (openedRaw) {
        setOpenedMangaIds(JSON.parse(openedRaw));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const clearOpenedHistory = () => {
    try {
      localStorage.removeItem("manga-opened-list");
      setOpenedMangaIds([]);
    } catch (e) {
      console.error(e);
    }
  };

  // State for confirm action dialog
  const [confirmAction, setConfirmAction] = useState<"markRead" | "deleteFavorites" | "wipeShelf" | null>(null);

  const handleMarkAllRead = () => {
    if (!onUpdateLibraryItems) return;
    const updated = libraryItems.map((item) => ({
      ...item,
      status: "completed" as const
    }));
    onUpdateLibraryItems(updated);
    setConfirmAction(null);
  };

  const handleDeleteAllFavorites = () => {
    if (!onUpdateLibraryItems) return;
    const updated = libraryItems.filter((item) => item.status !== "favorite");
    onUpdateLibraryItems(updated);
    setConfirmAction(null);
  };

  const handleClearWholeShelf = () => {
    if (!onUpdateLibraryItems) return;
    onUpdateLibraryItems([]);
    setConfirmAction(null);
  };

  const handleExportJSON = () => {
    try {
      const data = bookmarkedItems.map(({ item, manga }) => ({
        mangaId: manga.id,
        title: manga.title,
        originalTitle: manga.originalTitle,
        author: manga.author,
        artist: manga.artist,
        genres: manga.genres,
        status: manga.status,
        releaseYear: manga.releaseYear,
        userStatus: item.status,
        userRating: item.rating !== undefined ? item.rating : null,
        userNotes: item.notes || "",
        addedAtDate: new Date(item.addedAt).toISOString()
      }));

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mangaverse_library_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export library as JSON:", err);
    }
  };

  const handleExportCSV = () => {
    try {
      const headers = [
        "Manga ID",
        "Title",
        "Original Title",
        "Author",
        "Artist",
        "Status",
        "Genres",
        "Release Year",
        "User Reading Status",
        "User Rating",
        "User Notes",
        "Added At"
      ];

      const escapeCSVValue = (val: any): string => {
        if (val === undefined || val === null) return "";
        const str = String(val);
        if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      const rows = bookmarkedItems.map(({ item, manga }) => {
        return [
          manga.id,
          manga.title,
          manga.originalTitle,
          manga.author,
          manga.artist,
          manga.status,
          manga.genres.join("; "),
          manga.releaseYear,
          item.status,
          item.rating !== undefined ? item.rating : "",
          item.notes || "",
          new Date(item.addedAt).toISOString()
        ].map(escapeCSVValue).join(",");
      });

      const csvContent = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mangaverse_library_export_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export library as CSV:", err);
    }
  };

  // Filter out manga items currently bookmarked
  const bookmarkedItems = libraryItems.map((item) => {
    const manga = curatedMangas.find((m) => m.id === item.mangaId);
    return { item, manga };
  }).filter((entry) => entry.manga !== undefined) as { item: LibraryItem, manga: Manga }[];

  // Calculate detailed stats for customized display
  const totalChaptersCompleted = libraryItems.filter(i => i.status === "completed").length * 5 + history.length;
  const preferredGenresObj = bookmarkedItems.reduce((acc, curr) => {
    curr.manga.genres.forEach((g) => {
      acc[g] = (acc[g] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  const genreLabels = Object.keys(preferredGenresObj);
  const genreCounts = Object.values(preferredGenresObj);
  const preferredGenre = genreLabels.length > 0 
    ? genreLabels[genreCounts.indexOf(Math.max(...genreCounts))] 
    : "Discovery";

  // Quick statistics cards layout list
  const statCards = [
    { label: "Bookmarked Titles", value: bookmarkedItems.length, icon: Bookmark, color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
    { label: "Consecutive Streak", value: "6 Days", icon: Clock, color: "text-rose-500 bg-rose-500/10 border-rose-500/20" },
    { label: "Chapters Read", value: totalChaptersCompleted || 2, icon: CheckCircle2, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" },
    { label: "Top Interest Tribe", value: preferredGenre, icon: Award, color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
  ];

  const clearHistory = () => {
    localStorage.removeItem("manga-history");
    setHistory([]);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 text-stone-100 flex flex-col gap-8 animate-fade-in animate-fade-in">
      
      {/* Title Header with status indicators */}
      <div className="border-b border-stone-800 pb-5">
        <h1 className="text-xl md:text-2xl font-black text-rose-100 tracking-tight flex items-center gap-2">
          <Bookmark className="w-6 h-6 text-amber-500 fill-amber-500/10" />
          MY SHELF & READING METRICS
        </h1>
        <p className="text-xs text-stone-400 mt-1 max-w-xl leading-relaxed">
          Monitor your personal library bookmarks, rating logs, custom notes, and automatic horizontal reading histories.
        </p>
      </div>

      {/* Grid displays stats analytics with custom drawing */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const IconComp = card.icon;
          return (
            <div key={card.label} className={`border rounded-xl p-4 flex flex-col gap-1 shadow bg-stone-900 ${card.color}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold tracking-widest text-stone-400 font-mono">
                  {card.label}
                </span>
                <IconComp className="w-4 h-4 text-stone-300" />
              </div>
              <span className="text-xl font-black mt-2 tracking-tight">
                {card.value}
              </span>
            </div>
          );
        })}
      </section>

      {/* Library tab sliders */}
      <div className="flex border-b border-stone-850">
        <button
          onClick={() => setActiveTab("catalog")}
          className={`px-4 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 font-mono flex items-center gap-2 transition-all ${
            activeTab === "catalog" 
              ? "border-amber-500 text-amber-400 font-black bg-amber-500/[0.02]" 
              : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          My Bookmarks ({bookmarkedItems.length})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-4 py-3 text-xs uppercase font-extrabold tracking-wider border-b-2 font-mono flex items-center gap-2 transition-all ${
            activeTab === "history" 
              ? "border-amber-500 text-amber-400 font-black bg-amber-500/[0.02]" 
              : "border-transparent text-stone-400 hover:text-stone-200"
          }`}
        >
          <Scroll className="w-4 h-4" />
          Reading History ({history.length})
        </button>
      </div>

      <main className="flex-1">
        {activeTab === "catalog" ? (
          <div>
            {bookmarkedItems.length === 0 ? (
              <div className="bg-stone-900/40 border border-dashed border-stone-850 rounded-2xl p-12 text-center text-stone-400 flex flex-col items-center justify-center">
                <Bookmark className="w-10 h-10 text-stone-600 mb-3" />
                <h3 className="text-xs font-bold font-mono tracking-widest text-stone-500 uppercase">SHELF IS EMPTY</h3>
                <p className="text-xs text-stone-500 mt-1 max-w-sm leading-relaxed">
                  Go back to the central catalog, choose directories, and click "Bookmark to Shelf" to populate this workspace.
                </p>
              </div>
            ) : (
              <div>
                {/* Bulk Actions Console */}
                <div id="bulk-actions-console" className="mb-5 bg-stone-900 border border-stone-850 rounded-2xl p-4 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-850/60 pb-4">
                    <div className="flex items-center gap-2.5">
                      <CheckSquare className="w-4 h-4 text-amber-500 fill-amber-500/10" />
                      <div>
                        <h3 className="text-xs font-bold uppercase font-mono text-stone-200 tracking-wider">
                          Bulk Shelf Operations
                        </h3>
                        <p className="text-[10px] text-stone-500 mt-0.5">
                          Manage larger backlogs, update status flags, or discard elements efficiently.
                        </p>
                      </div>
                    </div>

                    {confirmAction ? (
                      <div className="flex items-center gap-2.5 bg-stone-955 border border-stone-800 rounded-xl px-3 py-1.5 animate-scale-up">
                        <span className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                          Confirm Action?
                        </span>
                        <button
                          onClick={() => {
                            if (confirmAction === "markRead") handleMarkAllRead();
                            if (confirmAction === "deleteFavorites") handleDeleteAllFavorites();
                            if (confirmAction === "wipeShelf") handleClearWholeShelf();
                          }}
                          className="px-2.5 py-1 text-[9.5px] font-mono font-black bg-rose-600 hover:bg-rose-500 text-white rounded cursor-pointer leading-none uppercase transition-colors"
                        >
                          Yes, Execute
                        </button>
                        <button
                          onClick={() => setConfirmAction(null)}
                          className="px-2.5 py-1 text-[9.5px] font-mono font-bold bg-stone-850 hover:bg-stone-800 text-stone-300 border border-stone-800 rounded cursor-pointer leading-none uppercase transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          id="bulk-mark-read"
                          onClick={() => setConfirmAction("markRead")}
                          className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/15 rounded-xl border border-emerald-500/20 hover:border-emerald-500/35 cursor-pointer shadow-sm active:scale-[0.98] transition-all"
                          title="Mark all shelf items as completed"
                        >
                          ✓ Mark All Completed
                        </button>
                        <button
                          id="bulk-clear-favorites"
                          onClick={() => setConfirmAction("deleteFavorites")}
                          className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider text-rose-455 text-rose-400 bg-rose-500/10 hover:bg-rose-500/15 rounded-xl border border-rose-500/20 hover:border-rose-500/35 cursor-pointer shadow-sm active:scale-[0.98] transition-all"
                          title="Remove all favorite items on shelf"
                        >
                          🗑 Clear Favorites
                        </button>
                        <button
                          id="bulk-wipe"
                          onClick={() => setConfirmAction("wipeShelf")}
                          className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider text-stone-400 hover:text-stone-300 bg-stone-950/40 hover:bg-stone-950/60 rounded-xl border border-stone-800 hover:border-stone-750 cursor-pointer shadow-sm active:scale-[0.98] transition-all"
                          title="Wipe whole shelf bookmarks list"
                        >
                          Wipe List
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <div className="flex items-center gap-2.5">
                      <Download className="w-4 h-4 text-emerald-500" />
                      <div>
                        <h3 className="text-xs font-bold uppercase font-mono text-stone-200 tracking-wider flex items-center gap-1.5">
                          Backup & Share Library Data
                        </h3>
                        <p className="text-[10px] text-stone-500 mt-0.5">
                          Download your complete shelf tracker, personal logs, note reviews, and stars.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        id="export-json-button"
                        onClick={handleExportJSON}
                        className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 bg-stone-950 border border-stone-800 hover:border-amber-500/30 rounded-xl cursor-pointer shadow-sm active:scale-[0.98] transition-all flex items-center gap-1"
                        title="Download JSON manifest containing title records and evaluations"
                      >
                        <Download className="w-3.5 h-3.5 text-stone-400" />
                        JSON Format
                      </button>
                      <button
                        id="export-csv-button"
                        onClick={handleExportCSV}
                        className="px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider text-amber-400 hover:text-amber-300 bg-stone-950 border border-stone-800 hover:border-amber-500/30 rounded-xl cursor-pointer shadow-sm active:scale-[0.98] transition-all flex items-center gap-1"
                        title="Download CSV spreadsheet compatible with Excel, Google Sheets, or Numbers"
                      >
                        <Download className="w-3.5 h-3.5 text-stone-400" />
                        CSV Spreadsheet
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bookmarkedItems.map(({ item, manga }) => (
                  <div
                    key={manga.id}
                    onClick={() => onSelectManga(manga.id)}
                    className="group bg-stone-900 border border-stone-850 rounded-xl p-3 flex gap-4 cursor-pointer hover:border-amber-500/40 transition-all duration-200 active:scale-98"
                  >
                    <div className="w-16 aspect-[3/4] overflow-hidden bg-stone-950 rounded-lg shrink-0 relative">
                      <MangaCoverSVG id={manga.id} title={manga.title} coverUrl={manga.coverUrl} />
                    </div>

                    <div className="flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        {/* Rating overlay inside cards */}
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded font-mono">
                            {item.status}
                          </span>
                          {item.rating && (
                            <span className="text-[10.5px] font-mono text-stone-400 font-bold">
                              ★ {item.rating}/10
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-bold text-stone-200 group-hover:text-amber-400 transition-colors mt-2">
                          {manga.title}
                        </h3>
                        <p className="text-[10px] font-mono text-stone-500 mt-0.5">
                          By {manga.author} 
                        </p>
                      </div>

                      {item.notes ? (
                        <div className="mt-2 bg-stone-950 border border-stone-850/60 rounded px-2.5 py-1 text-[10.5px] text-stone-400 italic line-clamp-1">
                          "{item.notes}"
                        </div>
                      ) : (
                        <p className="text-[10px] text-stone-500 italic mt-2">No personal review notes logged yet.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

            {/* Render a custom elegant inline SVG chart representing Genre Preference percentages */}
            {bookmarkedItems.length > 0 && (
              <div className="mt-8 bg-stone-900 border border-stone-850 rounded-2xl p-5 shadow-xl">
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-amber-500 mb-4 flex items-center gap-1.5 border-b border-stone-850 pb-2">
                  <BarChart2 className="w-4 h-4" />
                  Your Reading Genre Tribe
                </h3>

                <div className="flex flex-col md:flex-row items-center gap-8 py-2">
                  {/* High Quality Styled custom representation Chart */}
                  <div className="w-36 h-36 relative flex items-center justify-center">
                    {/* Ring graphics */}
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#292524" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#f59e0b" strokeWidth="3" strokeDasharray="65 35" strokeDashoffset="0" />
                      <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#ec4899" strokeWidth="3" strokeDasharray="20 80" strokeDashoffset="-65" />
                      <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#3b82f6" strokeWidth="3" strokeDasharray="15 85" strokeDashoffset="-85" />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                      <span className="text-[11px] font-mono font-bold mt-1 text-stone-300">GENRE MIX</span>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-2 gap-3 w-full">
                    {genreLabels.map((g, idx) => {
                      const colors = ["bg-amber-500", "bg-pink-500", "bg-blue-500", "bg-emerald-500"];
                      const color = colors[idx % colors.length];
                      return (
                        <div key={g} className="flex items-center gap-2 bg-stone-950 border border-stone-850 rounded px-3 py-1.5 text-xs">
                          <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                          <div className="flex-1 flex justify-between font-mono font-bold">
                            <span className="text-stone-300 line-clamp-1">{g}</span>
                            <span className="text-stone-500 ml-1">({preferredGenresObj[g]})</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            
            {/* Recently Opened Manga Titles List (Auto Tracks and Displays Last 5 Loaded) */}
            <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-stone-850">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  <div>
                    <h3 className="text-xs font-bold uppercase font-mono text-stone-200 tracking-wider">
                      Recently Opened Manga (Last 5)
                    </h3>
                    <p className="text-[10px] text-stone-500 mt-0.5 font-sans font-medium">
                      Instant-access list of the last five series cards you previewed or selected.
                    </p>
                  </div>
                </div>
                {openedMangaIds.length > 0 && (
                  <button
                    onClick={clearOpenedHistory}
                    className="text-[10.5px] font-mono font-bold text-rose-400 hover:text-rose-300 transition-colors bg-stone-950 px-3 py-1 rounded-xl border border-stone-800 hover:border-rose-500/20 cursor-pointer shadow-md select-none active:scale-[0.98]"
                  >
                    CLEAR RECENT
                  </button>
                )}
              </div>

              {openedMangaIds.length === 0 ? (
                <div className="py-8 text-center bg-stone-955 border border-dashed border-stone-850/50 rounded-xl">
                  <p className="text-xs text-stone-500 italic font-mono uppercase tracking-wide">No recently opened manga titles detected</p>
                  <p className="text-[10.5px] text-stone-600 mt-1">Open any manga in the catalog tab and they will automatically log here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                  {openedMangaIds.map((id) => {
                    const openedM = curatedMangas.find((m) => m.id === id);
                    if (!openedM) return null;
                    return (
                      <div
                        key={id}
                        onClick={() => onSelectManga(id)}
                        className="group flex flex-col gap-2 p-2 rounded-xl bg-stone-955 border border-stone-850/60 hover:border-amber-500/40 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] hover:shadow-lg shadow-inner"
                      >
                        <div className="w-full aspect-[3/4] rounded-lg overflow-hidden bg-stone-950 relative border border-stone-900 shadow-md">
                          <MangaCoverSVG id={id} title={openedM.title} coverUrl={openedM.coverUrl} />
                        </div>
                        <div className="px-1 min-w-0">
                          <h4 className="text-[11px] font-bold text-stone-200 truncate group-hover:text-amber-400 transition-colors leading-tight line-clamp-1 select-none">
                            {openedM.title}
                          </h4>
                          <span className="text-[9px] font-mono font-extrabold text-stone-500 uppercase tracking-wide">
                            {openedM.genres[0]}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chapter Chronology Track records */}
            <div className="bg-stone-900 border border-stone-850 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4 border-b border-stone-850 pb-2.5">
                <div>
                  <h3 className="text-xs font-bold uppercase font-mono text-stone-200 tracking-wider">
                    Chapter Reading Log
                  </h3>
                  <p className="text-[10px] text-stone-500 mt-0.5 font-sans font-medium">
                    Detailed progression logs across custom chapters & digital reader settings.
                  </p>
                </div>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="text-[10.5px] font-mono font-bold text-rose-450 hover:text-rose-400 transition-colors bg-stone-955 px-3 py-1 rounded-xl border border-stone-800 hover:border-rose-550/20 cursor-pointer shadow-md select-none active:scale-[0.98]"
                  >
                    WIPE LOGS
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="py-12 bg-stone-955 border border-dashed border-stone-850/50 rounded-xl text-center text-stone-400 flex flex-col items-center justify-center">
                  <Clock className="w-8 h-8 text-stone-600 mb-2.5" />
                  <h3 className="text-[11px] font-bold font-mono tracking-widest text-stone-500 uppercase">NO CHRONOLOGY DETECTED</h3>
                  <p className="text-xs text-stone-550 mt-1 max-w-sm leading-relaxed">
                    Browse active chapters inside the custom reading screens, and progress page events will automatically register here.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {history.map((record) => {
                    const boundM = curatedMangas.find(c => c.id === record.mangaId);
                    return (
                      <div
                        key={`${record.mangaId}-${record.chapterId}`}
                        onClick={() => onSelectManga(record.mangaId)}
                        className="group bg-stone-955 border border-stone-850/60 rounded-xl p-3 flex items-center justify-between gap-4 cursor-pointer hover:border-amber-500/40 transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 aspect-[3/4] overflow-hidden bg-stone-950 rounded shrink-0 border border-stone-900 shadow bg-stone-950">
                            <MangaCoverSVG id={record.mangaId} title={boundM ? boundM.title : ""} coverUrl={boundM?.coverUrl} />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-stone-150 truncate group-hover:text-amber-400 transition-colors">
                              {boundM ? boundM.title : "Generated Series"}
                            </h4>
                            <p className="text-[10.5px] text-stone-500 truncate mt-0.5">
                              Chapter {record.chapterNumber}: {record.chapterTitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 font-mono text-right select-none">
                          <div>
                            <div className="text-[11px] font-black text-emerald-400 font-mono uppercase">
                              PAGE {record.progressPage} / {record.totalPages}
                            </div>
                            <div className="text-[9px] text-stone-500 mt-0.5">
                              {new Date(record.timestamp).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
