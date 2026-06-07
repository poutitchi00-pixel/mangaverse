import React, { useState, useEffect, useRef } from "react";
import { Manga, Chapter, MangaPage, MangaPanel } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, ChevronLeft, ChevronRight, BookOpen, 
  Settings, ZoomIn, ZoomOut, Check, Info, FileText 
} from "lucide-react";

interface MangaReaderProps {
  manga: Manga;
  selectedChapterId: string;
  onBack: () => void;
  onChapterCompleted: (chapterId: string, chapterNum: number) => void;
}

export default function MangaReader({ 
  manga, 
  selectedChapterId, 
  onBack, 
  onChapterCompleted 
}: MangaReaderProps) {
  const currentChapter = manga.chapters.find((ch) => ch.id === selectedChapterId) || manga.chapters[0];
  
  // Storage of current state
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [readerMode, setReaderMode] = useState<"scroll" | "single">("scroll"); // continuous scroll or single-page view
  const [panelZoom, setPanelZoom] = useState<number>(100); // percentage sizing
  const [showHelperArt, setShowHelperArt] = useState(true); // Toggle storyboard descriptor captions

  const containerRef = useRef<HTMLDivElement>(null);

  // Load progress history on startup
  useEffect(() => {
    const saved = localStorage.getItem(`read-progress-${manga.id}-${currentChapter.id}`);
    let initialIdx = 0;
    if (saved) {
      const idx = parseInt(saved, 10);
      if (idx >= 0 && idx < currentChapter.pages.length) {
        setCurrentPageIndex(idx);
        initialIdx = idx;
      }
    }
    // Update global reading history on initial load/access
    saveToGlobalHistory(initialIdx);
  }, [manga.id, currentChapter.id]);

  // Keyboard navigation support: arrow keys navigate to previous/next page
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Avoid firing if user is inside form elements (protect typing filters/actions)
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA" ||
        (document.activeElement as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        if (readerMode === "single") {
          if (currentPageIndex > 0) {
            handlePageChange(currentPageIndex - 1);
          }
        } else {
          // Continuous scroll auto-focus jump
          const prevIndex = Math.max(0, currentPageIndex - 1);
          handlePageChange(prevIndex);
          const el = document.getElementById(`manga-page-${prevIndex + 1}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        if (readerMode === "single") {
          if (currentPageIndex < currentChapter.pages.length - 1) {
            handlePageChange(currentPageIndex + 1);
          }
        } else {
          // Continuous scroll auto-focus jump
          const nextIndex = Math.min(currentChapter.pages.length - 1, currentPageIndex + 1);
          handlePageChange(nextIndex);
          const el = document.getElementById(`manga-page-${nextIndex + 1}`);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentPageIndex, readerMode, currentChapter.pages.length, manga.id, currentChapter.id]);

  // Save progress as pages change
  const handlePageChange = (index: number) => {
    if (index >= 0 && index < currentChapter.pages.length) {
      setCurrentPageIndex(index);
      localStorage.setItem(`read-progress-${manga.id}-${currentChapter.id}`, index.toString());
      
      // Update global reading history trigger
      saveToGlobalHistory(index);
    }
  };

  const saveToGlobalHistory = (pageIndex: number) => {
    try {
      const historyRaw = localStorage.getItem("manga-history");
      const history = historyRaw ? JSON.parse(historyRaw) : [];
      
      // Remove any existing entry for this chapter
      const filtered = history.filter((h: any) => !(h.mangaId === manga.id && h.chapterId === currentChapter.id));
      
      const newItem = {
        mangaId: manga.id,
        chapterId: currentChapter.id,
        chapterNumber: currentChapter.chapterNumber,
        chapterTitle: currentChapter.title,
        timestamp: Date.now(),
        progressPage: pageIndex + 1,
        totalPages: currentChapter.pages.length
      };
      
      localStorage.setItem("manga-history", JSON.stringify([newItem, ...filtered]));
    } catch (e) {
      console.error("Error saving reading history:", e);
    }
  };

  const handleMarkCompleted = () => {
    onChapterCompleted(currentChapter.id, currentChapter.chapterNumber);
    // Auto-advance or trigger notice
  };

  // Helper renderer to draw dynamic monochrome comic elements based on compositions
  const renderPanelBackground = (composition: string, panelId: string) => {
    switch (composition) {
      case "speed-lines":
        return (
          <svg className="absolute inset-0 w-full h-full opacity-65 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id={`pat-speed-${panelId}`} width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
                <line x1="0" y1="0" x2="0" y2="40" stroke="white" strokeWidth="1" strokeDasharray="15 5 2 5" />
                <line x1="20" y1="0" x2="20" y2="40" stroke="rgba(255,255,255,0.7)" strokeWidth="0.5" strokeDasharray="5 15" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#pat-speed-${panelId})`} />
            {/* Center zoom focus speed lines */}
            <g stroke="white" strokeWidth="1" opacity="0.4">
              <line x1="10%" y1="10%" x2="40%" y2="40%" />
              <line x1="90%" y1="10%" x2="60%" y2="40%" />
              <line x1="10%" y1="90%" x2="40%" y2="60%" />
              <line x1="90%" y1="90%" x2="60%" y2="60%" />
              <line x1="50%" y1="5%" x2="50%" y2="30%" />
              <line x1="50%" y1="95%" x2="50%" y2="70%" />
            </g>
          </svg>
        );
      case "zoom":
        return (
          <svg className="absolute inset-0 w-full h-full opacity-50 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            {/* Intensive centering radial lines */}
            <defs>
              <radialGradient id={`rad-zoom-${panelId}`} cx="50%" cy="50%" r="55%" fx="50%" fy="50%">
                <stop offset="0%" stopColor="transparent" />
                <stop offset="85%" stopColor="black" stopOpacity="0.8" />
                <stop offset="100%" stopColor="black" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill={`url(#rad-zoom-${panelId})`} />
            <g stroke="white" strokeWidth="1.5" opacity="0.6">
              {/* Converging spokes */}
              {Array.from({ length: 18 }).map((_, i) => {
                const angle = (i * 20 * Math.PI) / 180;
                const x1 = 50 + Math.cos(angle) * 300;
                const y1 = 50 + Math.sin(angle) * 300;
                const x2 = 50 + Math.cos(angle) * 35;
                const y2 = 50 + Math.sin(angle) * 35;
                return (
                  <line 
                    key={i} 
                    x1={`${x1}%`} 
                    y1={`${y1}%`} 
                    x2={`${x2}%`} 
                    y2={`${y2}%`} 
                    strokeDasharray="20 4 2 4"
                  />
                );
              })}
            </g>
          </svg>
        );
      case "explosion":
        return (
          <div className="absolute inset-0 bg-stone-900 overflow-hidden flex items-center justify-center pointer-events-none">
            {/* Draw layered comic burst shards in background */}
            <svg className="absolute w-full h-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polygon points="50,50 30,10 40,2 60,8 70,12" fill="white" opacity="0.15" />
              <polygon points="50,50 10,70 2,60 12,50 5,40" fill="white" opacity="0.2" />
              <polygon points="50,50 90,40 98,30 85,25" fill="white" opacity="0.15" />
              <polygon points="50,50 75,90 90,95 80,80 65,85" fill="white" opacity="0.25" />
              <polygon points="50,50 25,90 10,85 15,75 5,80" fill="white" opacity="0.1" />
              
              {/* Dynamic blast circles */}
              <circle cx="50" cy="50" r="18" fill="none" stroke="white" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="32" fill="none" stroke="white" strokeWidth="1" strokeDasharray="10 5" />
            </svg>
            <div className="absolute inset-0 bg-radial-gradient from-transparent via-stone-900/40 to-stone-950 opacity-80" />
          </div>
        );
      case "wide":
        return (
          <svg className="absolute inset-0 w-full h-full opacity-45 pointer-events-none" viewBox="0 0 200 120" preserveAspectRatio="none">
            {/* Layered landscape horizon silhouettes */}
            <path d="M 0 110 Q 50 85 100 100 T 200 95 L 200 120 L 0 120 Z" fill="#292524" />
            <path d="M 0 115 Q 60 100 120 112 T 200 108 L 200 120 L 0 120 Z" fill="#1c1917" />
            {/* Distant mountains */}
            <polygon points="10,110 40,65 65,95 90,50 130,110" fill="#44403c" opacity="0.5" />
            <polygon points="80,110 120,60 155,95 185,45 200,110" fill="#44403c" opacity="0.4" />
            {/* Little clouds */}
            <ellipse cx="60" cy="25" rx="20" ry="2.5" fill="white" opacity="0.15" />
            <ellipse cx="140" cy="35" rx="35" ry="3.5" fill="white" opacity="0.1" />
          </svg>
        );
      case "portrait-tall":
        return (
          <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            {/* Screen tones dots overlay */}
            <defs>
              <pattern id={`pat-dots-${panelId}`} width="8" height="8" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="white" opacity="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#pat-dots-${panelId})`} />
            {/* Elegant silhouette outline backdrop */}
            <path d="M -20 150 C 40 110, 80 80, 100 0" stroke="white" strokeWidth="0.7" opacity="0.3" fill="none" />
            <path d="M 220 150 C 160 110, 120 80, 100 0" stroke="white" strokeWidth="0.7" opacity="0.3" fill="none" />
          </svg>
        );
      default:
        // Grid corner/retro screen
        return (
          <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id={`pat-grid-${panelId}`} width="12" height="12" patternUnits="userSpaceOnUse">
                <rect width="12" height="12" fill="none" stroke="white" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#pat-grid-${panelId})`} />
          </svg>
        );
    }
  };

  const renderBubbleStyle = (dialogueLine: string, index: number) => {
    // Check if monologue/thought or standard dialogue bubble
    const hasThoughtPrefix = dialogueLine.toLowerCase().includes("(thought)") || dialogueLine.toLowerCase().includes("(v.o.)") || dialogueLine.toLowerCase().includes("narrator:");
    
    let label = "";
    let content = dialogueLine;

    // Split colon
    const colIdx = dialogueLine.indexOf(":");
    if (colIdx !== -1) {
      label = dialogueLine.substring(0, colIdx).trim();
      content = dialogueLine.substring(colIdx + 1).trim();
    }

    if (label.toLowerCase() === "narrator" || label.toLowerCase() === "kusanagi (v.o.)" || label.toLowerCase() === "genco (v.o.)") {
      // Render Rectangular Narrator Label Card
      return (
        <div 
          key={index} 
          className="bg-stone-100 text-stone-950 font-mono border-2 border-stone-900 p-2 text-xs font-semibold shadow-md max-w-[85%] self-start rounded-xs tracking-tight leading-snug transform -rotate-1 self-center my-1 border-b-4 border-r-4 animate-fade-in"
        >
          <span className="text-[10px] text-amber-800 uppercase tracking-widest block font-bold mb-0.5">{label}</span>
          {content}
        </div>
      );
    }

    if (hasThoughtPrefix) {
      // Monologue cloud-thought bubble formatting
      return (
        <div key={index} className="relative bg-stone-950 text-stone-200 border-2 border-stone-600 rounded-2xl px-3 py-2 text-xs font-medium max-w-[80%] my-1 self-end shadow-md leading-tight animate-fade-in">
          <span className="text-[9px] text-stone-400 block font-bold mb-0.5">{label} (Thought)</span>
          "{content}"
          {/* Cloud bubble auxiliary dots */}
          <div className="absolute -bottom-1.5 right-6 w-2.5 height-2.5 bg-stone-950 border border-stone-600 rounded-full w-2 h-2" />
          <div className="absolute -bottom-3 right-8 w-1.5 h-1.5 bg-stone-950 border border-stone-600 rounded-full w-1 h-1" />
        </div>
      );
    }

    // Classic white round dialogue speech bubble
    return (
      <div 
        key={index} 
        className="relative bg-white text-stone-950 border-3 border-stone-950 rounded-3xl py-2 px-3.5 my-1 max-w-[85%] shadow-md self-center text-center flex flex-col items-center justify-center animate-fade-in"
      >
        <span className="text-[9px] text-stone-500 font-bold tracking-tight uppercase leading-none mb-0.5">{label}</span>
        <p className="font-semibold text-xs md:text-[13px] leading-tight text-stone-950 tracking-tight font-sans">
          {content}
        </p>
        {/* Balloon pointer */}
        <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[9px] border-t-stone-950" />
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[7px] border-t-white" />
      </div>
    );
  };

  // Main Page renderer
  const renderMangaPage = (page: MangaPage, isScrollMode: boolean) => {
    if (page.imageUrl || page.layout === "image-only") {
      const src = page.imageUrl || `https://picsum.photos/800/1200?${page.pageNumber}`;
      return (
        <div 
          key={page.pageNumber}
          id={`manga-page-${page.pageNumber}`}
          className="w-full max-w-2xl mx-auto bg-stone-950/70 border-3 border-stone-900 rounded-2xl p-4 md:p-6 mb-12 shadow-2xl relative animate-fade-in"
        >
          {/* Page metadata ribbon */}
          <div className="flex items-center justify-between mb-4 border-b border-stone-850 pb-2 text-xs font-mono text-stone-500">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-amber-500" />
              PAGE {page.pageNumber} OF {currentChapter.pages.length}
            </span>
            <span className="text-[10px] uppercase bg-stone-900 px-2 py-0.5 rounded border border-stone-800">
              Manga Page Artwork
            </span>
          </div>

          <div className="w-full flex justify-center overflow-hidden rounded-xl bg-stone-900/60 border border-stone-850/60 p-1">
            <img 
              src={src} 
              alt={`Manga Illustration Page ${page.pageNumber}`}
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg shadow-xl"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      );
    }

    // Assign CSS grids depending on layout styles
    let layoutGridClass = "grid grid-cols-1 gap-5 w-full";
    if (page.layout === "diagonal-split") {
      layoutGridClass = "grid grid-cols-1 md:grid-cols-2 gap-5 w-full";
    } else if (page.layout === "grid-3") {
      layoutGridClass = "grid grid-cols-1 md:grid-cols-3 gap-4 w-full";
    } else if (page.layout === "action-heavy") {
      layoutGridClass = "grid grid-cols-1 md:grid-cols-12 gap-5 w-full";
    }

    return (
      <div 
        key={page.pageNumber}
        id={`manga-page-${page.pageNumber}`}
        className="w-full max-w-4xl mx-auto bg-stone-950/70 border-3 border-stone-900 rounded-2xl p-4 md:p-6 mb-12 shadow-2xl relative"
      >
        {/* Page metadata ribbon */}
        <div className="flex items-center justify-between mb-4 border-b border-stone-850 pb-2 text-xs font-mono text-stone-500">
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-amber-500" />
            PAGE {page.pageNumber} OF {currentChapter.pages.length}
          </span>
          <span className="text-[10px] uppercase bg-stone-900 px-2 py-0.5 rounded border border-stone-800">
            {page.layout} layout
          </span>
        </div>

        <div className={layoutGridClass}>
          {page.panels.map((panel, pIdx) => {
            // Figure out dynamic col/row size overlays if action-heavy
            let colSpan = "col-span-1";
            if (page.layout === "action-heavy") {
              if (pIdx === 0) colSpan = "md:col-span-12 h-64";
              else if (pIdx === 1) colSpan = "md:col-span-5 h-80";
              else colSpan = "md:col-span-7 h-80";
            } else if (page.layout === "focus-single") {
              colSpan = "col-span-1 h-96";
            } else {
              colSpan = "h-80 md:h-[400px]"; // standard heights for grids
            }

            return (
              <div
                key={panel.id}
                id={`manga-panel-${panel.id}`}
                className={`relative rounded-xl border-3 border-stone-950 overflow-hidden bg-stone-900/60 flex flex-col p-4 shadow-inner ${colSpan} group`}
                style={{ transform: `scale(${panelZoom / 100})`, transformOrigin: "top left" }}
              >
                {/* Dynamic Screen Tones Art Engine */}
                {renderPanelBackground(panel.composition, panel.id)}

                {/* Sound effect sticker stamp */}
                {panel.soundEffect && (
                  <div className="absolute top-4 right-4 z-20 pointer-events-none select-none">
                    <span className="inline-block transform rotate-12 scale-110 font-sans font-black tracking-tighter uppercase italic text-4xl md:text-5xl text-stone-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] border-2 border-stone-950 bg-stone-950/20 px-2 rounded-xs select-none antialiased">
                      {panel.soundEffect}
                    </span>
                  </div>
                )}

                {/* Outer frame border overlay accents */}
                <div className="absolute inset-0 border-1 border-stone-900/80 pointer-events-none rounded-lg" />

                {/* Dialog container bubble stack (flex elements) */}
                <div className="z-10 flex flex-col w-full h-full justify-between pointer-events-none">
                  {/* Top floating bubbles */}
                  <div className="flex flex-col items-center gap-1.5 w-full">
                    {panel.dialogue?.slice(0, 1).map((dia, idx) => renderBubbleStyle(dia, idx))}
                  </div>

                  {/* Bottom / middle bubbles floating */}
                  <div className="flex flex-col items-center gap-1.5 mt-auto w-full pt-6">
                    {panel.dialogue?.slice(1).map((dia, idx) => renderBubbleStyle(dia, idx + 1))}
                  </div>
                </div>

                {/* Storyboard Pencil Sketch helper descriptor card (toggleable) */}
                <AnimatePresence>
                  {showHelperArt && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-2 inset-x-2 bg-stone-950/85 backdrop-blur-md rounded-lg p-2.5 border border-stone-800 text-[11px] text-stone-300 z-20 pointer-events-auto leading-relaxed group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <div className="flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-amber-400 block uppercase tracking-wider mb-0.5 font-mono">
                            {panel.type} Panel Concept
                          </span>
                          <span className="line-clamp-2 text-[10.5px] text-stone-200 leading-snug">
                            {panel.imageDescription}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col animate-fade-in" ref={containerRef}>
      {/* Top sticky navigation toolbar */}
      <header className="sticky top-0 z-30 bg-stone-950/90 backdrop-blur-md border-b border-stone-900/80 p-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-stone-900 hover:text-amber-500 rounded-lg transition-colors border border-stone-850"
            title="Back to manga page"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div>
            <h1 className="text-sm font-bold text-stone-100 flex items-center gap-1.5">
              {manga.title}
              <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono">
                CH. {currentChapter.chapterNumber}
              </span>
            </h1>
            <p className="text-xs text-stone-400 font-mono">
              {currentChapter.title}
            </p>
          </div>
        </div>

        {/* Dynamic reader action tools */}
        <div className="flex items-center gap-2">
          {/* Zoom handlers */}
          <div className="hidden sm:flex items-center gap-1 border border-stone-850 bg-stone-900/40 p-1 rounded-lg">
            <button 
              disabled={panelZoom <= 75}
              onClick={() => setPanelZoom(z => Math.max(75, z - 25))}
              className="p-1 hover:bg-stone-800 disabled:opacity-40 rounded transition-colors text-stone-400 hover:text-stone-100"
              title="Zoom pane"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-mono font-bold px-1.5 text-stone-300 min-w-10 text-center">
              {panelZoom}%
            </span>
            <button 
              disabled={panelZoom >= 125}
              onClick={() => setPanelZoom(z => Math.min(125, z + 25))}
              className="p-1 hover:bg-stone-800 disabled:opacity-40 rounded transition-colors text-stone-400 hover:text-stone-100"
              title="Zoom pane"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Reader mode toggle */}
          <div className="flex items-center border border-stone-850 bg-stone-900/40 p-1 rounded-lg">
            <button
              onClick={() => setReaderMode("scroll")}
              className={`text-xs font-semibold px-2.5 py-1 rounded transition-all ${
                readerMode === "scroll" 
                  ? "bg-amber-500 text-stone-950 font-bold shadow" 
                  : "text-stone-400 hover:bg-stone-800"
              }`}
            >
              Scroll
            </button>
            <button
              onClick={() => {
                setReaderMode("single");
                setCurrentPageIndex(0);
              }}
              className={`text-xs font-semibold px-2.5 py-1 rounded transition-all ${
                readerMode === "single" 
                  ? "bg-amber-500 text-stone-950 font-bold shadow" 
                  : "text-stone-400 hover:bg-stone-800"
              }`}
            >
              Pages
            </button>
          </div>

          {/* Sketch toggle button */}
          <button
            onClick={() => setShowHelperArt(s => !s)}
            className={`p-2 rounded-lg border transition-all flex items-center gap-1 text-xs font-mono font-bold ${
              showHelperArt 
                ? "bg-amber-500/10 text-amber-400 border-amber-500/30" 
                : "bg-stone-900 text-stone-400 border-stone-850 hover:bg-stone-800"
            }`}
            title="Toggle storyboard drawings description"
          >
            <Info className="w-4 h-4" />
            <span className="hidden md:inline">DESCRIPTORS</span>
          </button>
        </div>
      </header>

      {/* Main layout contents */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4 md:p-6 overflow-y-auto">
        <AnimatePresence mode="wait">
          {readerMode === "scroll" ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center"
            >
              {/* Continuous vertical pile layout */}
              {currentChapter.pages.map((page) => renderMangaPage(page, true))}

              {/* End of chapter interactive footer box */}
              <div className="w-full max-w-xl mx-auto bg-stone-900 border border-stone-800 rounded-2xl p-6 text-center my-12 shadow-xl animate-fade-in">
                <BookOpen className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-stone-100">Chapter Complete!</h3>
                <p className="text-xs text-stone-400 mt-1 mb-5">
                  You've successfully finished reading Chapter {currentChapter.chapterNumber}: {currentChapter.title}.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
                  <button
                    onClick={handleMarkCompleted}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 py-2.5 px-6 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors shadow"
                  >
                    <Check className="w-4 h-4" />
                    CONCLUDE & BOOKMARK
                  </button>

                  <button
                    onClick={onBack}
                    className="w-full sm:w-auto py-2.5 px-6 bg-stone-800 hover:bg-stone-700 text-stone-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors border border-stone-750"
                  >
                    RETURN TO LIBRARY
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full flex flex-col items-center justify-center"
              key={currentPageIndex}
            >
              {/* Single screen-by-screen page viewer */}
              {renderMangaPage(currentChapter.pages[currentPageIndex], false)}

              {/* Page footer flipper guides */}
              <div className="flex items-center gap-6 mt-2 mb-10">
                <button
                  disabled={currentPageIndex === 0}
                  onClick={() => handlePageChange(currentPageIndex - 1)}
                  className="p-3 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 rounded-xl border border-stone-800 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-stone-200" />
                </button>

                <span className="text-xs font-mono font-bold text-stone-400 text-center">
                  PAGE {currentPageIndex + 1} OF {currentChapter.pages.length}
                </span>

                {currentPageIndex < currentChapter.pages.length - 1 ? (
                  <button
                    onClick={() => handlePageChange(currentPageIndex + 1)}
                    className="p-3 bg-stone-900 hover:bg-stone-800 rounded-xl border border-stone-800 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5 text-stone-200" />
                  </button>
                ) : (
                  <button
                    onClick={handleMarkCompleted}
                    className="py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-bold uppercase rounded-xl transition-colors shadow flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    CONCLUDE
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
