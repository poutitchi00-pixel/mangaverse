import React, { useState, useEffect } from "react";
import { Manga, LibraryItem, Chapter } from "./types";
import { CURATED_MANGAS } from "./data";
import MangaCard from "./components/MangaCard";
import MangaDetail from "./components/MangaDetail";
import MangaReader from "./components/MangaReader";
import LibraryTracker from "./components/LibraryTracker";
import AIChapterGenerator from "./components/AIChapterGenerator";
import GenreDistributionChart from "./components/GenreDistributionChart";
import MangaCoverSVG from "./components/MangaCoverSVG";
import GroupChat from "./components/GroupChat";
import AIChat from "./components/AIChat";
import MangaPublisher from "./components/MangaPublisher";
import { Language, LANGUAGES, TRANSLATIONS, TranslationDictionary } from "./lib/translation";
import { 
  Compass, Bookmark, Sparkles, MessageSquare, 
  Send, UserCheck, RefreshCw, Star, Info, HelpCircle,
  History, Clock, ArrowUpDown, Sun, Moon, WifiOff, Brain, Plus, Globe
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"explore" | "shelf" | "creator" | "chat" | "ai-chat" | "publish">("explore");
  const [mangas, setMangas] = useState<Manga[]>(() => {
    try {
      const stored = localStorage.getItem("mangaverse-posted-mangas");
      if (stored) {
        const parsed: Manga[] = JSON.parse(stored);
        return [...CURATED_MANGAS, ...parsed.filter(pm => !CURATED_MANGAS.some(cm => cm.id === pm.id))];
      }
    } catch (e) {
      console.error(e);
    }
    return CURATED_MANGAS;
  });
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [customChapters, setCustomChapters] = useState<Record<string, Chapter[]>>({});
  
  // Navigation pointers
  const [selectedMangaId, setSelectedMangaId] = useState<string | null>(null);
  const [readingChapterId, setReadingChapterId] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(["All"]);
  const [sortBy, setSortBy] = useState<"title" | "latest" | "rating">("title");

  // Legal docs modal state
  const [activeLegalDoc, setActiveLegalDoc] = useState<"privacy" | "disclaimer" | "dmca" | null>(null);

  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortDropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // High-Contrast Theme state
  const [isLightMode, setIsLightMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("mangaverse-lightmode") === "true";
    } catch {
      return false;
    }
  });

  // Active language state
  const [lang, setLang] = useState<Language>(() => {
    try {
      const stored = localStorage.getItem("mangaverse-lang") as Language;
      if (stored && LANGUAGES.some(l => l.code === stored)) {
        return stored;
      }
    } catch {
      // Ignore
    }
    return "en";
  });

  // Track if current manga content has been AI-translated
  const [isTranslating, setIsTranslating] = useState(false);

  // Persist lightmode preference
  useEffect(() => {
    try {
      localStorage.setItem("mangaverse-lightmode", String(isLightMode));
    } catch (e) {
      console.error(e);
    }
  }, [isLightMode]);

  useEffect(() => {
    try {
      localStorage.setItem("mangaverse-lang", lang);
    } catch (e) {
      console.error(e);
    }
  }, [lang]);

  const t = (key: keyof TranslationDictionary): string => {
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS["en"][key];
  };

  // Network connectivity status tracker
  const [isOffline, setIsOffline] = useState<boolean>(() => {
    try {
      return !navigator.onLine;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Structure: { [mangaId]: { [lang]: Manga } }
  const [translatedMangas, setTranslatedMangas] = useState<Record<string, Partial<Record<Language, Manga>>>>(() => {
    try {
      const stored = localStorage.getItem("mangaverse-translated-cache");
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const handleTranslateManga = async (mangaId: string, targetLang: Language) => {
    if (targetLang === "en") return;
    
    // Check if copy already exists in cache
    if (translatedMangas[mangaId]?.[targetLang]) {
      return;
    }

    const originalManga = mangas.find(m => m.id === mangaId);
    if (!originalManga) return;

    setIsTranslating(true);
    try {
      // Find any custom chapters added or stored
      const localCustom = customChapters[mangaId] || [];
      const allOriginalChapters = [...originalManga.chapters, ...localCustom];

      const response = await fetch("/api/manga/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: originalManga.title,
          synopsis: originalManga.synopsis,
          chapters: allOriginalChapters,
          targetLanguage: LANGUAGES.find(l => l.code === targetLang)?.name || targetLang
        })
      });

      if (!response.ok) {
        throw new Error("Failed to call translation service.");
      }

      const parsedJSON = await response.json();

      // Form a new Manga object derived from original and modified translation values
      const translatedData: Manga = {
        ...originalManga,
        title: parsedJSON.title || originalManga.title,
        synopsis: parsedJSON.synopsis || originalManga.synopsis,
        chapters: parsedJSON.chapters || allOriginalChapters
      };

      setTranslatedMangas(prev => {
        const next = {
          ...prev,
          [mangaId]: {
            ...(prev[mangaId] || {}),
            [targetLang]: translatedData
          }
        };
        try {
          localStorage.setItem("mangaverse-translated-cache", JSON.stringify(next));
        } catch (e) {
          console.error("Cache persistence error:", e);
        }
        return next;
      });
    } catch (e) {
      console.error("Translation logic failed:", e);
    } finally {
      setIsTranslating(false);
    }
  };

  // Chatbot floating sensei
  const [showCompanion, setShowCompanion] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{role: "user" | "sensei", text: string}>>([
    { role: "sensei", text: "Konnichiwa! I am your AI Manga Sensei. Ask me about story panels, ink techniques, or layout ideas! How can I help you construct today?" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Load local state configurations on startup
  useEffect(() => {
    try {
      const storedLibrary = localStorage.getItem("manga-library");
      if (storedLibrary) {
        setLibraryItems(JSON.parse(storedLibrary));
      }

      const storedCustomChapters = localStorage.getItem("manga-custom-chapters");
      if (storedCustomChapters) {
        setCustomChapters(JSON.parse(storedCustomChapters));
      }
    } catch (e) {
      console.error("Failed to load local states:", e);
    }
  }, []);

  // Listen to hash change to show specific shared manga recommendation
  useEffect(() => {
    const handleHashChange = () => {
      try {
        const hash = window.location.hash;
        if (hash.startsWith("#manga=")) {
          const mangaId = hash.replace("#manga=", "");
          // Verify it exists in our list first
          const found = CURATED_MANGAS.some((m) => m.id === mangaId);
          if (found) {
            setSelectedMangaId(mangaId);
          }
        }
      } catch (e) {
        console.error("Failed to parse location hash:", e);
      }
    };

    // Run once on load
    handleHashChange();

    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Synchronize state with URL hash
  useEffect(() => {
    try {
      if (selectedMangaId) {
        window.location.hash = `manga=${selectedMangaId}`;
      } else {
        if (window.location.hash.startsWith("#manga=")) {
          window.history.replaceState(null, "", window.location.pathname + window.location.search);
        }
      }
    } catch (e) {
      console.error("Failed to sync hash with selected manga:", e);
    }
  }, [selectedMangaId]);

  // Save changes to books list in local storage
  const handleSaveLibraryItem = (item: LibraryItem) => {
    const updated = [...libraryItems.filter((i) => i.mangaId !== item.mangaId), item];
    setLibraryItems(updated);
    localStorage.setItem("manga-library", JSON.stringify(updated));
  };

  const handleRemoveLibraryItem = (mangaId: string) => {
    const updated = libraryItems.filter((i) => i.mangaId !== mangaId);
    setLibraryItems(updated);
    localStorage.setItem("manga-library", JSON.stringify(updated));
  };

  const handleToggleFavorite = (mangaId: string) => {
    const existing = libraryItems.find((i) => i.mangaId === mangaId);
    if (existing && existing.status === "favorite") {
      handleRemoveLibraryItem(mangaId);
    } else {
      const nextItem: LibraryItem = {
        mangaId,
        status: "favorite",
        addedAt: existing?.addedAt || Date.now(),
        rating: existing?.rating,
        notes: existing?.notes
      };
      handleSaveLibraryItem(nextItem);
    }
  };

  // Keep track of the last five opened manga titles in localStorage
  useEffect(() => {
    if (!selectedMangaId) return;
    try {
      const openedListRaw = localStorage.getItem("manga-opened-list");
      let openedList: string[] = openedListRaw ? JSON.parse(openedListRaw) : [];
      
      // Remove to prevent duplicate entries, then place at the front
      openedList = openedList.filter((id) => id !== selectedMangaId);
      openedList.unshift(selectedMangaId);
      
      // Keep only last 5 opened
      const lastFive = openedList.slice(0, 5);
      localStorage.setItem("manga-opened-list", JSON.stringify(lastFive));
    } catch (e) {
      console.error("Error updating opened manga history:", e);
    }
  }, [selectedMangaId]);

  const [recentHistory, setRecentHistory] = useState<any[]>([]);

  const loadRecentHistory = () => {
    try {
      const historyRaw = localStorage.getItem("manga-history");
      if (historyRaw) {
        setRecentHistory(JSON.parse(historyRaw));
      } else {
        setRecentHistory([]);
      }
    } catch (e) {
      console.error("Error loading history in App:", e);
    }
  };

  useEffect(() => {
    loadRecentHistory();
  }, [readingChapterId, selectedMangaId]);

  // Compute the last 3 unique manga titles read by the user
  const lastThreeReadManga = React.useMemo(() => {
    const uniqueIds = new Set<string>();
    const lastThree: Array<{ manga: Manga; record: any }> = [];
    
    for (const record of recentHistory) {
      if (!uniqueIds.has(record.mangaId)) {
        uniqueIds.add(record.mangaId);
        const boundM = mangas.find((m) => m.id === record.mangaId);
        if (boundM) {
          lastThree.push({
            manga: boundM,
            record,
          });
        }
      }
      if (lastThree.length === 3) break;
    }
    return lastThree;
  }, [recentHistory, mangas]);

  // Add dynamically generated custom chapter storyboards to client states
  const handleChapterPublished = (mangaId: string, customChapter: Chapter) => {
    const originalChapters = customChapters[mangaId] || [];
    const updatedChapters = [...originalChapters, customChapter];
    
    const newRecord = {
      ...customChapters,
      [mangaId]: updatedChapters
    };

    setCustomChapters(newRecord);
    localStorage.setItem("manga-custom-chapters", JSON.stringify(newRecord));
    
    // Automatically select this manga and active chapter to direct the reader!
    setSelectedMangaId(mangaId);
    setReadingChapterId(customChapter.id);
  };

  // Chat Sensei triggers
  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = presetText || chatInput;
    if (!textToSend.trim() || chatLoading) return;

    const newMessages = [...chatMessages, { role: "user" as const, text: textToSend }];
    setChatMessages(newMessages);
    if (!presetText) setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/manga/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages })
      });

      if (!response.ok) {
        throw new Error("Sensei is thinking of next panel...");
      }

      const data = await response.json();
      setChatMessages((prev) => [...prev, { role: "sensei" as const, text: data.text }]);
    } catch (e: any) {
      setChatMessages((prev) => [...prev, { role: "sensei" as const, text: "Gomen! The ink bottle spilled. Ask me again shortly, and I shall answer!" }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Conclude a reading session
  const handleChapterCompleted = (chapterId: string, chapterNum: number) => {
    if (!selectedMangaId) return;

    // Auto flag status to "completed" if it was the last chapter, otherwise ensure it is in "reading"
    const targetManga = mangas.find((m) => m.id === selectedMangaId);
    const existingEntry = libraryItems.find((i) => i.mangaId === selectedMangaId);
    
    const nextItem: LibraryItem = {
      mangaId: selectedMangaId,
      status: (existingEntry?.status === "completed" || chapterNum === targetManga?.chapters.length) ? "completed" : "reading",
      addedAt: existingEntry?.addedAt || Date.now(),
      rating: existingEntry?.rating || 10,
      notes: existingEntry?.notes || ""
    };
    
    handleSaveLibraryItem(nextItem);
    setReadingChapterId(null); // Return to detail screen with feedback!
  };

  // Synchronous mapping of all mangas to their translated versions if they exist
  const localizedMangas = React.useMemo(() => {
    return mangas.map((m) => {
      if (lang !== "en" && translatedMangas[m.id]?.[lang]) {
        return translatedMangas[m.id][lang]!;
      }
      return m;
    });
  }, [mangas, lang, translatedMangas]);

  // Filter and sort calculations maps
  const filteredMangas = React.useMemo(() => {
    const list = localizedMangas.filter((m) => {
      const matchSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          m.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          m.genres.some(g => g.toLowerCase().includes(searchTerm.toLowerCase()));
                          
      const matchGenre = selectedGenres.includes("All") || selectedGenres.every(g => m.genres.includes(g));
      return matchSearch && matchGenre;
    });

    if (sortBy === "title") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "latest") {
      list.sort((a, b) => b.releaseYear - a.releaseYear);
    } else if (sortBy === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [localizedMangas, searchTerm, selectedGenres, sortBy]);

  const handleGenreClick = (genre: string) => {
    if (genre === "All") {
      setSelectedGenres(["All"]);
    } else {
      let next = selectedGenres.filter((g) => g !== "All");
      if (next.includes(genre)) {
        next = next.filter((g) => g !== genre);
      } else {
        next.push(genre);
      }
      if (next.length === 0) {
        setSelectedGenres(["All"]);
      } else {
        setSelectedGenres(next);
      }
    }
  };

  const popularGenreTags = ["All", "Action", "Sci-Fi", "Romance", "Fantasy", "Mystery", "Slice of Life"];

  // Fetch target active manga details
  const rawActiveManga = selectedMangaId ? localizedMangas.find((m) => m.id === selectedMangaId) : null;
  const activeManga = (rawActiveManga && lang !== "en" && translatedMangas[rawActiveManga.id]?.[lang]) 
    ? translatedMangas[rawActiveManga.id][lang]! 
    : rawActiveManga;
  const activeMangaCustomChapters = selectedMangaId ? (customChapters[selectedMangaId] || []) : [];

  return (
    <div className={`min-h-screen flex flex-col font-sans select-none ${
      isLightMode 
        ? "light bg-[#fcfcfc] text-stone-900 selection:bg-stone-900 selection:text-white" 
        : "bg-stone-955 text-stone-100 selection:bg-amber-500 selection:text-stone-950"
    }`}>
      
      {/* Dynamic Render Mode checking: Reader takes full cinema overlay */}
      {readingChapterId && activeManga ? (
        <MangaReader
          manga={activeManga}
          selectedChapterId={readingChapterId}
          onBack={() => setReadingChapterId(null)}
          onChapterCompleted={handleChapterCompleted}
        />
      ) : (
        <>
          {/* Main Global Sticky Header */}
          <header className="sticky top-0 z-40 bg-stone-900/90 backdrop-blur-md border-b border-stone-850/80 p-4 shadow-md flex items-center justify-between">
            {/* Branding Logo */}
            <div 
              onClick={() => {
                setSelectedMangaId(null);
                setActiveTab("explore");
              }}
              className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 select-none"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-amber-500 text-stone-950 rounded-xl flex items-center justify-center font-black tracking-tighter text-lg shadow-md border border-amber-400">
                MV
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-widest text-stone-50 block uppercase">
                  Manga<span className="text-amber-400">Verse</span>
                </span>
                <span className="text-[10px] text-stone-400 tracking-wider block -mt-1 font-sans uppercase font-bold">
                  Read and Publish Manga Online
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-3">
              {/* Navigation Lists Tabs */}
              <nav className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setSelectedMangaId(null);
                    setActiveTab("explore");
                  }}
                  className={`py-2 px-3 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "explore" && !selectedMangaId
                      ? "bg-amber-500 text-stone-950 font-black shadow"
                      : "text-stone-350 hover:bg-stone-850 hover:text-stone-100"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("explore")}</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedMangaId(null);
                    setActiveTab("shelf");
                  }}
                  className={`py-2 px-3 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "shelf" && !selectedMangaId
                      ? "bg-amber-500 text-stone-950 font-black shadow"
                      : "text-stone-350 hover:bg-stone-850 hover:text-stone-100"
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("my_shelf")}</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedMangaId(null);
                    setActiveTab("creator");
                  }}
                  className={`py-2 px-3 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all flex items-center gap-1.5 border border-dashed cursor-pointer ${
                    activeTab === "creator" && !selectedMangaId
                      ? "bg-indigo-600 border-indigo-400 text-stone-50 font-black shadow"
                      : "border-stone-800 text-purple-400 hover:bg-stone-850 hover:text-purple-300"
                  }`}
                >
                  <Sparkles className="w-4 h-4 fill-current" />
                  <span className="hidden sm:inline">{t("ai_creator")}</span>
                </button>

                <button
                  onClick={() => {
                    setSelectedMangaId(null);
                    setActiveTab("publish");
                  }}
                  className={`py-2 px-3 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all flex items-center gap-1.5 border border-dashed cursor-pointer ${
                    activeTab === "publish" && !selectedMangaId
                      ? "bg-rose-500 border-rose-450 text-stone-950 font-black shadow"
                      : "border-stone-800 text-rose-400 hover:bg-stone-850 hover:text-rose-300"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("post_manga")}</span>
                </button>

                <button
                  id="nav-tab-chat"
                  onClick={() => {
                    setSelectedMangaId(null);
                    setActiveTab("chat");
                  }}
                  className={`py-2 px-3 text-xs uppercase font-extrabold tracking-wider rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                    activeTab === "chat" && !selectedMangaId
                      ? "bg-amber-500 text-stone-950 font-black shadow animate-pulse"
                      : "text-stone-350 hover:bg-stone-850 hover:text-stone-100"
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span className="hidden sm:inline">{t("hub_chat")}</span>
                </button>

              </nav>

              {/* Language Selector Selector */}
              <div className="relative flex items-center bg-stone-955/85 border border-stone-800 rounded-xl px-2 py-1.5 transition-colors hover:border-amber-500/30">
                <Globe className="w-3.5 h-3.5 text-stone-400 mr-1.5 shrink-0" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as Language)}
                  className="bg-transparent text-stone-200 text-[11px] font-mono font-bold outline-none border-none cursor-pointer pr-1 flex items-center gap-1.5"
                  style={{ colorScheme: "dark" }}
                  aria-label="Select Interface Language"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} className="bg-stone-950 text-stone-200">
                      {l.flag}  {l.nativeName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Theme Toggle Button */}
              <button
                id="toggle-theme-button"
                onClick={() => setIsLightMode(!isLightMode)}
                className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center shadow-sm ${
                  isLightMode 
                    ? "bg-stone-100 border-stone-350 text-stone-900 hover:bg-stone-200" 
                    : "bg-stone-950 border-stone-800 text-amber-400 hover:text-amber-300 hover:border-amber-500/20 shadow-md"
                }`}
                title={isLightMode ? "Switch to Dark Mode" : "Switch to High-Contrast Light Mode"}
                aria-label="Toggle visual theme"
              >
                {isLightMode ? (
                  <Moon className="w-4 h-4 text-stone-700 fill-stone-700" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
                )}
              </button>
            </div>
          </header>

          {/* Main content routers */}
          <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 pb-24">
            
            {/* If Selected details are active */}
            {selectedMangaId && activeManga ? (
              <MangaDetail
                manga={activeManga}
                libraryItems={libraryItems}
                customChapters={activeMangaCustomChapters}
                onBack={() => setSelectedMangaId(null)}
                onReadChapter={(chapterId) => setReadingChapterId(chapterId)}
                onSaveLibraryItem={handleSaveLibraryItem}
                onRemoveLibraryItem={handleRemoveLibraryItem}
                isOffline={isOffline}
                lang={lang}
                isTranslating={isTranslating}
                onTranslateManga={handleTranslateManga}
              />
            ) : (
              <>
                {/* Explore Directory Tab */}
                {activeTab === "explore" && (
                  <div className="flex flex-col gap-8 animate-fade-in">
                    {/* Visual Hero Section Banner */}
                    <div className="relative rounded-3xl overflow-hidden border border-stone-850 bg-stone-900/40 p-8 md:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                      {/* Decorative atmospheric glow */}
                      <div className="absolute -top-12 -right-12 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
                      <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

                      <div className="relative z-10 max-w-xl">
                        <span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] tracking-widest font-black uppercase rounded-full font-mono">
                          {t("banner_tag")}
                        </span>
                        <h2 className="text-2xl md:text-3.5xl font-black text-stone-100 tracking-tight mt-3">
                          {t("banner_title")}
                        </h2>
                        <p className="text-xs md:text-sm text-stone-400 mt-2 leading-relaxed">
                          {t("banner_desc")}
                        </p>
                      </div>

                      <div className="relative z-10 shrink-0 flex flex-col sm:flex-row gap-3">
                        <div className="bg-stone-900/80 backdrop-blur-md border border-stone-800 p-4 rounded-2xl flex flex-col min-w-[120px]">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-stone-500 font-mono">CURATED</span>
                          <span className="text-base font-black text-stone-200 mt-1">8 Series</span>
                        </div>
                        <div className="bg-stone-900/80 backdrop-blur-md border border-stone-800 p-4 rounded-2xl flex flex-col min-w-[120px]">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-amber-500 font-mono">STORYBOARDS</span>
                          <span className="text-base font-black text-amber-400 mt-1">AI Guided</span>
                        </div>
                      </div>
                    </div>

                    {/* Dashboard Analytics & Recent Activity Console */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full items-stretch">
                      
                      {/* Recent Sessions Widget */}
                      <div className="bg-stone-900 border border-stone-850 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden flex flex-col gap-4">
                        {/* Ambient decorative glowing bubble */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />
                        
                        {/* Widget Header */}
                        <div className="flex items-center justify-between border-b border-stone-850 pb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                              <History className="w-5 h-5 animate-pulse" />
                            </div>
                            <div>
                              <h3 className="text-sm font-extrabold uppercase tracking-wider font-mono text-stone-50">
                                Recent Sessions (Last 3 Read)
                              </h3>
                              <p className="text-xs text-stone-400 mt-0.5">
                                Instantly pick up right where you last left off
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Sessions body lists */}
                        {lastThreeReadManga.length === 0 ? (
                          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-stone-950/40 rounded-2xl border border-dashed border-stone-850/60 min-h-[200px]">
                            <Clock className="w-8 h-8 text-stone-600 mb-2.5 animate-pulse" />
                            <h4 className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest">NO RECENT SESSIONS</h4>
                            <p className="text-[11px] text-stone-500 max-w-sm mt-1.5 leading-relaxed">
                              You haven't read any pages yet! Open any manga from the list below, select a chapter, and begin reading. Your progression will record here.
                            </p>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-3.5 flex-1 justify-center">
                            {lastThreeReadManga.map(({ manga, record }) => {
                              const timeString = new Date(record.timestamp).toLocaleString(undefined, {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit"
                              });

                              const total = Math.max(1, record.totalPages || 1);
                              const current = Math.min(total, record.progressPage || 1);
                              const percentage = Math.min(100, Math.max(0, Math.round((current / total) * 100)));

                              return (
                                <div 
                                  key={manga.id}
                                  className="group bg-stone-955 border border-stone-850 hover:border-amber-500/30 rounded-2xl p-3 flex items-center gap-3.5 transition-all duration-200 shadow-inner"
                                >
                                  {/* Circular Progress Indicator surrounding the Manga Cover */}
                                  <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                                    {/* SVG Track Circle */}
                                    <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 64 64">
                                      {/* Background circle path */}
                                      <circle
                                        cx="32"
                                        cy="32"
                                        r="29"
                                        className="stroke-stone-800"
                                        strokeWidth="3.5"
                                        fill="transparent"
                                      />
                                      {/* Foreground percentage track indicator */}
                                      <circle
                                        cx="32"
                                        cy="32"
                                        r="29"
                                        className={`${percentage === 100 ? "stroke-emerald-500" : "stroke-amber-500"} transition-all duration-500`}
                                        strokeWidth="3.5"
                                        strokeDasharray={2 * Math.PI * 29}
                                        strokeDashoffset={2 * Math.PI * 29 * (1 - percentage / 100)}
                                        strokeLinecap="round"
                                        fill="transparent"
                                      />
                                    </svg>

                                    {/* Centered Manga Cover */}
                                    <div 
                                      onClick={() => setSelectedMangaId(manga.id)}
                                      className="relative w-9 h-12 rounded overflow-hidden border border-stone-900 shadow-lg cursor-pointer transition-transform active:scale-95 bg-stone-950 z-10"
                                      title={`Session Progress: ${percentage}% Completed`}
                                    >
                                      <MangaCoverSVG id={manga.id} title={manga.title} coverUrl={manga.coverUrl} />
                                    </div>

                                    {/* Floating progression badge pill overlay */}
                                    <div className={`absolute -bottom-1 -right-1 z-20 px-1.5 py-0.5 rounded-md text-[8px] font-mono font-black border uppercase tracking-wider ${
                                      percentage === 100 
                                        ? "bg-emerald-500 text-stone-950 border-emerald-400" 
                                        : "bg-amber-500 text-stone-950 border-amber-400"
                                    }`}>
                                      {percentage}%
                                    </div>
                                  </div>

                                  {/* Session detail meta */}
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-[9px] font-mono leading-none bg-stone-900 border border-stone-800 text-stone-400 px-1.5 py-0.5 rounded uppercase font-black tracking-wider shadow">
                                        Active
                                      </span>
                                      <span className="text-[10px] font-mono text-stone-500 font-bold flex items-center gap-1 select-none">
                                        <Clock className="w-3 h-3 text-stone-600" />
                                        {timeString}
                                      </span>
                                    </div>
                                    <h4 
                                      onClick={() => setSelectedMangaId(manga.id)}
                                      className="text-xs font-bold text-stone-100 hover:text-amber-400 transition-colors cursor-pointer truncate mt-1.5"
                                    >
                                      {manga.title}
                                    </h4>
                                    <p className="text-[10.5px] text-stone-450 font-medium truncate mt-0.5 font-mono">
                                      Ch.{record.chapterNumber}: {record.chapterTitle} (P.{record.progressPage})
                                    </p>
                                  </div>

                                  {/* Action Resume CTA */}
                                  <button
                                    onClick={() => {
                                      setSelectedMangaId(manga.id);
                                      setReadingChapterId(record.chapterId);
                                    }}
                                    className="px-3.5 py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer shadow hover:scale-[1.02] active:scale-[0.98] select-none shrink-0"
                                    title="Resume reading session"
                                  >
                                    RESUME
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Genre distribution dashboard stats */}
                      <GenreDistributionChart mangas={mangas} />

                    </div>

                    {/* Filter controls row */}
                    <section className="bg-stone-900 border border-stone-850 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xl">
                      {/* Search Input bar */}
                      <div className="w-full md:w-72 relative shrink-0">
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search titles, authors, genres..."
                          className="w-full bg-stone-950 border border-stone-800 focus:border-amber-500 rounded-xl py-2 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                        />
                        {searchTerm && (
                          <button 
                            onClick={() => setSearchTerm("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-500 hover:text-stone-300 font-bold"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Genre pills selectors scrolls */}
                      <div className="flex gap-2 BG bg-stone-950/40 p-1 rounded-xl border border-stone-850/50 overflow-x-auto w-full md:w-auto pr-2 scrollbar-none items-center justify-start md:justify-center">
                        {popularGenreTags.map((genre) => {
                          const isActive = selectedGenres.includes(genre);
                          return (
                            <button
                              key={genre}
                              onClick={() => handleGenreClick(genre)}
                              className={`px-3 py-1 text-[11px] font-bold uppercase rounded-lg border tracking-wider shrink-0 transition-all cursor-pointer ${
                                isActive
                                  ? "bg-amber-500 text-stone-950 border-amber-400 shadow scale-102"
                                  : "bg-stone-900/60 text-stone-400 border-stone-800 hover:text-stone-250 hover:border-stone-750"
                              }`}
                            >
                              {genre}
                              {genre !== "All" && isActive && (
                                <span className="ml-1 text-[9px] bg-stone-950/25 px-1.5 py-0.5 rounded text-stone-900 font-extrabold font-mono">
                                  ✓
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Sort dropdown controls */}
                      <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
                        <span className="text-[10px] font-mono font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1 shrink-0 select-none">
                          <ArrowUpDown className="w-3.5 h-3.5 text-stone-500" />
                          Sort:
                        </span>
                        <div className="relative w-full md:w-auto" ref={sortDropdownRef}>
                          {/* Custom Dropdown Trigger */}
                          <button
                            id="manga-sort-dropdown"
                            type="button"
                            onClick={() => setIsSortOpen(!isSortOpen)}
                            className="w-full md:w-40 bg-stone-950 border border-stone-800 hover:border-stone-700 focus:border-amber-500 text-stone-200 text-xs rounded-xl py-2 pl-3 pr-8 outline-none transition-all flex items-center justify-between cursor-pointer font-bold relative shadow-md select-none"
                          >
                            <span>
                              {sortBy === "title" && "Title (A-Z)"}
                              {sortBy === "latest" && "Latest Added"}
                              {sortBy === "rating" && "Rating"}
                            </span>
                            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-stone-500">
                              <svg className={`w-3 h-3 fill-current transition-transform duration-300 ${isSortOpen ? "rotate-180" : ""}`} viewBox="0 0 20 20">
                                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                              </svg>
                            </div>
                          </button>

                          {/* Options dropdown list with smooth CSS transition */}
                          <div
                            className={`absolute right-0 mt-1.5 w-full md:w-40 bg-stone-950 border border-stone-850 rounded-xl shadow-xl z-30 transition-all duration-300 transform origin-top-right ${
                              isSortOpen 
                                ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" 
                                : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                            }`}
                          >
                            <div className="py-1 flex flex-col">
                              <button
                                type="button"
                                onClick={() => {
                                  setSortBy("title");
                                  setIsSortOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer font-bold flex items-center justify-between ${
                                  sortBy === "title" 
                                    ? "bg-amber-500/10 text-amber-400 font-black" 
                                    : "text-stone-300 hover:bg-stone-900 hover:text-stone-100"
                                }`}
                              >
                                <span>Title (A-Z)</span>
                                {sortBy === "title" && <span className="text-[10px] text-amber-500 font-mono">✓</span>}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSortBy("latest");
                                  setIsSortOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer font-bold flex items-center justify-between ${
                                  sortBy === "latest" 
                                    ? "bg-amber-500/10 text-amber-400 font-black" 
                                    : "text-stone-300 hover:bg-stone-900 hover:text-stone-100"
                                }`}
                              >
                                <span>Latest Added</span>
                                {sortBy === "latest" && <span className="text-[10px] text-amber-500 font-mono">✓</span>}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSortBy("rating");
                                  setIsSortOpen(false);
                                }}
                                className={`w-full text-left px-3.5 py-2 text-xs transition-colors cursor-pointer font-bold flex items-center justify-between ${
                                  sortBy === "rating" 
                                    ? "bg-amber-500/10 text-amber-400 font-black" 
                                    : "text-stone-300 hover:bg-stone-900 hover:text-stone-100"
                                }`}
                              >
                                <span>Rating</span>
                                {sortBy === "rating" && <span className="text-[10px] text-amber-500 font-mono">✓</span>}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Manga core cards list loops */}
                    {filteredMangas.length === 0 ? (
                      <div className="bg-stone-900/40 border border-dashed border-stone-850 rounded-2xl p-16 text-center text-stone-400">
                        <h3 className="text-sm font-bold uppercase font-mono tracking-widest text-stone-500 mb-1.5">No Matches Found</h3>
                        <p className="text-xs text-stone-500">Try modifying your query terms or selection tags!</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {filteredMangas.map((manga) => (
                          <MangaCard
                            key={manga.id}
                            manga={manga}
                            libraryEntry={libraryItems.find((item) => item.mangaId === manga.id)}
                            onClick={() => setSelectedMangaId(manga.id)}
                            onToggleFavorite={handleToggleFavorite}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* My Library/Shelf Tab */}
                {activeTab === "shelf" && (
                  <LibraryTracker
                    curatedMangas={mangas}
                    libraryItems={libraryItems}
                    onSelectManga={(mangaId) => setSelectedMangaId(mangaId)}
                    onUpdateLibraryItems={(updatedItems) => {
                      setLibraryItems(updatedItems);
                      localStorage.setItem("manga-library", JSON.stringify(updatedItems));
                    }}
                  />
                )}

                {/* Creator Studio Tab */}
                {activeTab === "creator" && (
                  <AIChapterGenerator
                    curatedMangas={mangas}
                    onChapterPublished={handleChapterPublished}
                    isOffline={isOffline}
                  />
                )}

                {/* Group Chat Community Tab */}
                {activeTab === "chat" && (
                  <GroupChat />
                )}

                {/* AI Chat specialist sandbox tab */}
                {activeTab === "ai-chat" && (
                  <AIChat />
                )}

                {/* Self-publishing independent hub tab */}
                {activeTab === "publish" && (
                  <MangaPublisher 
                    onPublish={(newManga) => {
                      setMangas((prev) => [newManga, ...prev]);
                    }}
                    existingMangas={mangas}
                  />
                )}
              </>
            )}
          </main>

          {/* Footer with 2 sections */}
          <footer className="w-full bg-stone-900/40 border-t border-stone-850/80 mt-12 py-8 px-4 md:px-6">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
              {/* Section 1: Copyright & Brand */}
              <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-gradient-to-br from-rose-500 to-amber-500 rounded-lg flex items-center justify-center font-black text-stone-950 text-xs">
                    MV
                  </div>
                  <span className="font-extrabold text-xs tracking-widest text-stone-100 uppercase">
                    Manga<span className="text-amber-400">Verse</span>
                  </span>
                </div>
                <p className="text-xs text-stone-400 max-w-sm mt-1">
                  © {new Date().getFullYear()} MangaVerse. All rights reserved. Read, publish, and track manga series globally.
                </p>
              </div>

              {/* Section 2: Policy & Legal Links */}
              <div className="flex flex-col items-center md:items-end gap-3 text-center md:text-right">
                <div className="flex flex-wrap justify-center md:justify-end gap-4 md:gap-6 text-xs text-stone-400 font-medium">
                  <button
                    onClick={() => setActiveLegalDoc("privacy")}
                    className="hover:text-amber-400 transition-colors uppercase tracking-wider text-[11px] font-bold cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  <span className="text-stone-700 hidden sm:inline">|</span>
                  <button
                    onClick={() => setActiveLegalDoc("disclaimer")}
                    className="hover:text-amber-400 transition-colors uppercase tracking-wider text-[11px] font-bold cursor-pointer"
                  >
                    Disclaimer
                  </button>
                  <span className="text-stone-700 hidden sm:inline">|</span>
                  <button
                    onClick={() => setActiveLegalDoc("dmca")}
                    className="hover:text-amber-400 transition-colors uppercase tracking-wider text-[11px] font-bold cursor-pointer"
                  >
                    DMCA
                  </button>
                </div>
                <p className="text-[10px] text-stone-500 font-mono">
                  Connecting fans and creators since 2026.
                </p>
              </div>
            </div>
          </footer>

          {/* AI Manga Sensei Floating Companion Assistant */}
          <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Sliding chatbot container */}
            {showCompanion && (
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 shadow-2xl w-80 md:w-96 flex flex-col gap-3 mb-3 animate-scale-up">
                <div className="border-b border-stone-850 pb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-bold text-stone-100 font-mono tracking-tight uppercase">
                      Manga Sensei Sensei
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowCompanion(false)}
                    className="text-stone-550 hover:text-stone-300 font-mono font-bold text-xs"
                  >
                    ✕ HIDE
                  </button>
                </div>

                {/* Messages stream console wrapper */}
                <div className="flex flex-col gap-2.5 h-60 overflow-y-auto pr-1 bg-stone-950 p-3 rounded-xl border border-stone-850 shadow-inner">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`text-[11.5px] leading-relaxed p-2.5 rounded-xl border ${
                        msg.role === "sensei"
                          ? "bg-stone-900/40 text-rose-100 border-stone-850 max-w-[90%] self-start"
                          : "bg-amber-500/10 text-amber-200 border-amber-500/20 max-w-[90%] self-end font-medium"
                      }`}
                    >
                      <span className="text-[9px] font-bold block uppercase tracking-wider mb-0.5 opacity-60">
                        {msg.role === "sensei" ? "Sensei 🌸" : "Reader 📖"}
                      </span>
                      {msg.text}
                    </div>
                  ))}
                  
                  {chatLoading && (
                    <div className="bg-stone-900/40 text-[11px] p-2 rounded-xl text-stone-400 self-start animate-pulse flex items-center gap-1.5 font-mono">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                      Sensei drawing next stroke...
                    </div>
                  )}
                </div>

                {/* Preset quick prompt templates */}
                <div className="flex flex-wrap gap-1.5 py-1">
                  <button 
                    disabled={chatLoading || isOffline}
                    onClick={() => {
                      const favorites = libraryItems.filter(i => i.status === "favorite");
                      const completed = libraryItems.filter(i => i.status === "completed");

                      if (favorites.length === 0 && completed.length === 0) {
                        handleSendChatMessage("I haven't set any favorites or completed series on my shelf yet! What interesting titles exist in the general collection to get started?");
                        return;
                      }

                      const favoriteTitles = favorites.map(item => {
                        const found = CURATED_MANGAS.find(m => m.id === item.mangaId);
                        return found ? found.title : null;
                      }).filter(Boolean).join(", ");

                      const completedTitles = completed.map(item => {
                        const found = CURATED_MANGAS.find(m => m.id === item.mangaId);
                        return found ? found.title : null;
                      }).filter(Boolean).join(", ");

                      let prompt = "Please recommend me customized manga titles from your database based on my library history. Here are my tastes:\n";
                      if (favoriteTitles) prompt += `- Favorited Series: ${favoriteTitles}\n`;
                      if (completedTitles) prompt += `- Completed Series: ${completedTitles}\n`;
                      prompt += "\nWhich curated catalog covers from your listings fit my visual themes?";
                      handleSendChatMessage(prompt);
                    }}
                    className="text-[10px] font-bold text-amber-300 disabled:opacity-40 border border-amber-500/30 bg-amber-500/5 p-1.5 rounded-lg hover:border-amber-500/50 transition-colors flex items-center gap-1 shrink-0 animate-pulse"
                  >
                    ✨ Taste Recs
                  </button>
                  <button 
                    disabled={chatLoading || isOffline}
                    onClick={() => handleSendChatMessage("Give me a Mecha Samurai plot hook.")}
                    className="text-[10px] font-bold text-amber-400 disabled:opacity-40 border border-amber-500/10 bg-amber-500/[0.02] p-1.5 rounded-lg hover:border-amber-500/30 transition-colors"
                  >
                    💡 Plot hook
                  </button>
                  <button 
                    disabled={chatLoading || isOffline}
                    onClick={() => handleSendChatMessage("What is screentone (スクリーントーン) ink?")}
                    className="text-[10px] font-bold text-amber-400 disabled:opacity-40 border border-amber-500/10 bg-amber-500/[0.02] p-1.5 rounded-lg hover:border-amber-500/30 transition-colors"
                  >
                    💡 Screentone logic
                  </button>
                </div>

                {isOffline && (
                  <div className="text-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2 rounded-xl text-center font-mono font-bold leading-relaxed select-none animate-pulse">
                    Sensei is offline. Reconnect to resume chat.
                  </div>
                )}

                {/* Form Input fields */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                  className="flex gap-2 items-center border-t border-stone-850 pt-3"
                >
                  <input
                    type="text"
                    required
                    disabled={isOffline}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={isOffline ? "Sensei is offline..." : "Ask Sensei advice..."}
                    className="flex-1 bg-stone-950 disabled:opacity-50 border border-stone-800 focus:border-amber-500 rounded-xl py-1.5 px-3 text-[11.5px] text-stone-200 outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim() || isOffline}
                    className="p-2 bg-amber-500 hover:bg-amber-400 disabled:bg-stone-800 disabled:opacity-50 text-stone-950 rounded-xl shadow cursor-pointer transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* Bubble trigger buttons */}
            <button
              onClick={() => setShowCompanion(!showCompanion)}
              className="p-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 rounded-full shadow-2xl cursor-pointer hover:scale-105 transition-all text-sm font-bold flex items-center gap-2"
              title="Chat with AI Manga Sensei"
            >
              <MessageSquare className="w-5 h-5" />
              {!showCompanion && <span className="text-xs font-black uppercase tracking-wider hidden md:inline">Ask Sensei AI</span>}
            </button>
          </div>
        </>
      )}

      {/* Legal Documents Modal Dialog */}
      {activeLegalDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm cursor-pointer"
            onClick={() => setActiveLegalDoc(null)}
          />
          
          {/* Modal Card */}
          <div className="relative bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl z-10 animate-scale-up overflow-hidden">
            {/* Visual Header line */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 via-amber-500 to-indigo-600" />
            
            <div className="flex items-center justify-between border-b border-stone-850 pb-3 mb-4 mt-1">
              <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-stone-50 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
                {activeLegalDoc === "privacy" && "Privacy Policy"}
                {activeLegalDoc === "disclaimer" && "Legal Disclaimer"}
                {activeLegalDoc === "dmca" && "DMCA Compliance Notice"}
              </h3>
              <button 
                onClick={() => setActiveLegalDoc(null)}
                className="text-stone-400 hover:text-stone-200 font-mono font-bold text-xs cursor-pointer py-1 px-2 hover:bg-stone-800 rounded-lg border-0 bg-transparent"
              >
                ✕ CLOSE
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto pr-1 text-xs text-stone-300 space-y-4 leading-relaxed font-sans scrollbar-none">
              {activeLegalDoc === "privacy" && (
                <>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">1. Data Collection & Local State</h4>
                    <p>
                      MangaVerse is built with a focus on reader convenience and local privacy. All your library tracking states, reading positions, ratings, review notes, custom chapters, and tab settings are stored locally on your device via standard browser <code>localStorage</code>. No personal identity records are tracked dynamically on cloud databases unless clearly specified.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">2. AI Service Telemetry</h4>
                    <p>
                      When you consult the floating <strong>AI Manga Sensei</strong> or construct custom storyboard sheets in the <strong>AI Creator</strong>, prompt instructions and storyboard requests are transferred securely to server-side endpoints to process requests via the Google Gemini API. This data is handled in accordance with Google API platform safety parameters.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">3. Cookies Policy</h4>
                    <p>
                      We use local caches and browser persistence mechanism elements rather than traditional tracking cookies to secure a high-quality offline capability and protect network usage bandwidth. You can clear this data at any point using your standard system browser settings.
                    </p>
                  </div>
                </>
              )}

              {activeLegalDoc === "disclaimer" && (
                <>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">Curated Materials Indexing</h4>
                    <p>
                      All manga titles, author lists, book character descriptions, genre properties, cover assets, and references compiled across the <strong>Explore index</strong> are provided solely for non-commercial educational reading demonstration purposes. All rights and trademark labels belong fully to their official Japanese publishers, mangakas, and domestic distributors.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">Generative AI Outputs</h4>
                    <p>
                      Creative artwork descriptions, simulated panel storyboards, dialogues, and script assets designed in the <strong>Creator Studio</strong> or shared in Chat logs are synthesized dynamically using Gemini language modeling technology. Such elements are fictive, fan-made simulations meant to demonstrate interactive workflows and have no direct association with official copyrights.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">No Warranties</h4>
                    <p>
                      MangaVerse is served "as-is" without structural guarantees of perpetual performance or instant network connectivity. Cache states may vary between browser updates as offline data persists selectively.
                    </p>
                  </div>
                </>
              )}

              {activeLegalDoc === "dmca" && (
                <>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">Intellectual Property Commitment</h4>
                    <p>
                      We believe in supporting artists and professional creative studios by urging users to purchase official volumes of license titles. MangaVerse indexes metadata and presents fan-made mock story details for educational showcasing purposes. We are committed to removing elements that infringe copyrights in accord with the Digital Millennium Copyright Act.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">Filing an Infringement Notice</h4>
                    <p>
                      If you are a copyright owner or authorized representative thereof and believe content hosted here infringes your rights, please compile a notice containing:
                    </p>
                    <ul className="list-disc pl-4 mt-1 space-y-1">
                      <li>Identification of the copyrighted item claiming to have been violated;</li>
                      <li>Explicit URL locations of the offending items;</li>
                      <li>Full direct contact credentials index (mailing address, phone, email);</li>
                      <li>A statement declaring under penalty of perjury that you possess good faith belief that usage has not been licensed.</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold text-stone-100 uppercase tracking-wide mb-1 font-mono text-[10.5px]">Takedown Execution</h4>
                    <p>
                      Please direct compliance files via email to: <code>compliance@mangaverse.app</code>. Validated file claims will result in immediate extraction or suppression parameters implemented within 24-48 hours.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-stone-850 pt-4 mt-4 flex justify-end">
              <button 
                onClick={() => setActiveLegalDoc(null)}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-mono font-extrabold uppercase text-[11px] rounded-xl transition-colors cursor-pointer shadow border-0"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
