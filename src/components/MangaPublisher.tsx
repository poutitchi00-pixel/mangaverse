import React, { useState, useEffect } from "react";
import { Manga, Chapter, MangaPage, MangaPanel } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, Plus, Trash2, Check, ArrowRight, ArrowLeft, 
  Sparkles, Award, FileText, LayoutTemplate, Palette, Tag, AlignLeft, Send, CheckCircle2
} from "lucide-react";

interface MangaPublisherProps {
  onPublish: (newManga: Manga) => void;
  existingMangas: Manga[];
}

export default function MangaPublisher({ onPublish, existingMangas }: MangaPublisherProps) {
  // Navigation: "list" (show their creations), "create-meta", "create-chapters", "success"
  const [step, setStep] = useState<"list" | "create-meta" | "create-chapters" | "success">("list");
  
  // User posted mangas fetched from localStorage
  const [myList, setMyList] = useState<Manga[]>([]);

  // AI Drafting States
  const [aiDraftPrompt, setAiDraftPrompt] = useState("");
  const [isDraftGenerating, setIsDraftGenerating] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [aiStepMsg, setAiStepMsg] = useState("");

  const handleGenerateAIDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiDraftPrompt.trim()) return;

    setIsDraftGenerating(true);
    setDraftError(null);
    setAiStepMsg("Summoning the editorial team...");

    const msgs = [
      "Brainstorming Japanese alternative title...",
      "Drafting back cover synopsis and theme tags...",
      "Crafting dramatic Chapter 1 scenario lines...",
      "Assembling Page 1 dialogue balloon placements...",
      "Assembling Page 2 fight/speedline framing...",
      "Assembling Page 3 climax and onomatopoeia sounds..."
    ];

    let currentMsgIndex = 0;
    const interval = setInterval(() => {
      if (currentMsgIndex < msgs.length - 1) {
        currentMsgIndex++;
        setAiStepMsg(msgs[currentMsgIndex]);
      }
    }, 2200);

    try {
      const response = await fetch("/api/manga/generate_draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiDraftPrompt })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to draft manga from Gemini.");
      }

      const generatedData = await response.json();

      // Check structure robustness
      if (!generatedData.title || !generatedData.chapters || generatedData.chapters.length === 0) {
        throw new Error("Editorial draft did not meet complete quality parameters; please try again.");
      }

      // Automatically fill form states
      setTitle(generatedData.title);
      setOriginalTitle(generatedData.originalTitle || "");
      setAuthor(generatedData.author || "Anonymous Sensei");
      setArtist(generatedData.artist || "Ink Sensei");
      setSynopsis(generatedData.synopsis || "");
      setStatus(generatedData.status || "Ongoing");
      setGenres(generatedData.genres || []);
      setReleaseYear(generatedData.releaseYear || 2026);
      
      const randomBackdrops = [
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1560942485-b2a11cc13456?w=600&auto=format&fit=crop&q=80"
      ];
      const randomCover = randomBackdrops[Math.floor(Math.random() * randomBackdrops.length)];
      setCoverUrl(generatedData.coverUrl || randomCover);

      // Map chapters
      setChapters(generatedData.chapters);
      
      // Move directly to Step 2 so they can review/edit chapter
      setActiveChapterIndex(0);
      setActivePageNumber(1);
      setStep("create-chapters");
      setAiDraftPrompt("");
    } catch (err: any) {
      console.error(err);
      setDraftError(err.message || "Something went wrong. Let's try another approach!");
    } finally {
      clearInterval(interval);
      setIsDraftGenerating(false);
    }
  };

  // Form states - Meta
  const [title, setTitle] = useState("");
  const [originalTitle, setOriginalTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [artist, setArtist] = useState("");
  const [synopsis, setSynopsis] = useState("");
  const [status, setStatus] = useState<"Ongoing" | "Completed">("Ongoing");
  const [genres, setGenres] = useState<string[]>([]);
  const [releaseYear, setReleaseYear] = useState(2026);
  const [coverUrl, setCoverUrl] = useState("");

  // Chapters list builder
  const [chapters, setChapters] = useState<Chapter[]>([
    {
      id: "ch-1",
      title: "The Awakening Spirit",
      chapterNumber: 1,
      pages: [
        {
          pageNumber: 1,
          layout: "focus-single",
          panels: [
            {
              id: "panel-sub-1",
              type: "climax",
              imageDescription: "A wide, majestic shot of the city or skies with swirling birds.",
              composition: "wide",
              soundEffect: "WHOOSH!",
              dialogue: ["Protagonist: I feel the shift in the breeze... It begins today."]
            }
          ]
        }
      ]
    }
  ]);

  // Selected indices for Chapter & Page editing
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [activePageNumber, setActivePageNumber] = useState(1);

  // Available genre pool
  const genrePool = ["Action", "Sci-Fi", "Romance", "Fantasy", "Mystery", "Slice of Life", "Thriller"];

  // Layout presets
  const layoutPresets = [
    { value: "focus-single", label: "Focus Single", desc: "One massive dramatic panel taking up the full page." },
    { value: "diagonal-split", label: "Diagonal Split", desc: "Two speedline-framed panels divided diagonally." },
    { value: "grid-3", label: "Triple Grid", desc: "Three balanced rectangular story cells to transition action." },
    { value: "action-heavy", label: "Action Heavy", desc: "A chaotic sequence of overlapping explosive panels." }
  ];

  // Panel presets templates
  const panelTypes = ["action", "scenery", "portrait", "fight", "climax"];
  const compositionTypes = ["speed-lines", "zoom", "wide", "explosion", "grid-corner", "portrait-tall"];

  // Load published mangas on startup
  useEffect(() => {
    try {
      const stored = localStorage.getItem("mangaverse-posted-mangas");
      if (stored) {
        setMyList(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load custom mangas:", e);
    }
  }, []);

  // Save/Load draft inputs from localStorage to provide premium robustness
  useEffect(() => {
    if (step !== "list" && step !== "success") {
      try {
        const draft = { title, originalTitle, author, artist, synopsis, status, genres, releaseYear, coverUrl, chapters };
        localStorage.setItem("mangaverse-publishing-draft", JSON.stringify(draft));
      } catch (e) {
        console.error("Failed to persist draft:", e);
      }
    }
  }, [title, originalTitle, author, artist, synopsis, status, genres, releaseYear, coverUrl, chapters, step]);

  const handleLoadDraft = () => {
    try {
      const stored = localStorage.getItem("mangaverse-publishing-draft");
      if (stored) {
        const draft = JSON.parse(stored);
        setTitle(draft.title || "");
        setOriginalTitle(draft.originalTitle || "");
        setAuthor(draft.author || "");
        setArtist(draft.artist || "");
        setSynopsis(draft.synopsis || "");
        setStatus(draft.status || "Ongoing");
        setGenres(draft.genres || []);
        setReleaseYear(draft.releaseYear || 2026);
        setCoverUrl(draft.coverUrl || "");
        if (draft.chapters && draft.chapters.length > 0) setChapters(draft.chapters);
        setStep("create-meta");
      } else {
        // Start brand-new
        resetForm();
        setStep("create-meta");
      }
    } catch (e) {
      resetForm();
      setStep("create-meta");
    }
  };

  const resetForm = () => {
    setTitle("");
    setOriginalTitle("");
    setAuthor("");
    setArtist("");
    setSynopsis("");
    setStatus("Ongoing");
    setGenres([]);
    setReleaseYear(2026);
    setCoverUrl("");
    setChapters([
      {
        id: "ch-1",
        title: "The Awakening Spirit",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "focus-single",
            panels: [
              {
                id: "panel-sub-1",
                type: "climax",
                imageDescription: "A beautiful scenery view under a cloudy sunrise skies, glowing with bright warm light.",
                composition: "wide",
                soundEffect: "FWOOSH!",
                dialogue: ["Character A: The legendary journey begins here."]
              }
            ]
          }
        ]
      }
    ]);
    setActiveChapterIndex(0);
    setActivePageNumber(1);
  };

  const toggleGenre = (genre: string) => {
    if (genres.includes(genre)) {
      setGenres(genres.filter(g => g !== genre));
    } else {
      setGenres([...genres, genre]);
    }
  };

  // Chapters & Pages builder helpers
  const handleAddChapter = () => {
    const nextNum = chapters.length + 1;
    const newCh: Chapter = {
      id: `ch-posted-${Date.now()}-${nextNum}`,
      title: `Chapter ${nextNum}: New Dawn`,
      chapterNumber: nextNum,
      pages: [
        {
          pageNumber: 1,
          layout: "focus-single",
          panels: [
            {
              id: `p-posted-${Date.now()}-1`,
              type: "scenery",
              imageDescription: "Introductory panel showing a cozy backdrop atmosphere.",
              composition: "wide",
              soundEffect: "TREAD...",
              dialogue: ["Narrator: Slowly, another chapter begins."]
            }
          ]
        }
      ]
    };
    setChapters([...chapters, newCh]);
    setActiveChapterIndex(chapters.length);
    setActivePageNumber(1);
  };

  const handleRemoveChapter = (index: number) => {
    if (chapters.length <= 1) return;
    const updated = chapters.filter((_, i) => i !== index);
    // adjust numbers
    const final = updated.map((ch, i) => ({
      ...ch,
      chapterNumber: i + 1
    }));
    setChapters(final);
    setActiveChapterIndex(Math.max(0, index - 1));
    setActivePageNumber(1);
  };

  const handleUpdateChapterName = (val: string) => {
    const updated = [...chapters];
    updated[activeChapterIndex].title = val;
    setChapters(updated);
  };

  const handleAddPage = () => {
    const currentChapter = chapters[activeChapterIndex];
    const nextNum = currentChapter.pages.length + 1;
    const newPage: MangaPage = {
      pageNumber: nextNum,
      layout: "diagonal-split",
      panels: [
        {
          id: `p-posted-${Date.now()}-${nextNum}-1`,
          type: "action",
          imageDescription: "Hero stepping up into the light.",
          composition: "zoom",
          soundEffect: "CLASH!",
          dialogue: ["Sora: Watch me now!"]
        },
        {
          id: `p-posted-${Date.now()}-${nextNum}-2`,
          type: "portrait",
          imageDescription: "Surprised crowd reacting to the scene.",
          composition: "grid-corner",
          dialogue: ["Crowd: He's going to draw his sword!"]
        }
      ]
    };

    const updated = [...chapters];
    updated[activeChapterIndex].pages = [...currentChapter.pages, newPage];
    setChapters(updated);
    setActivePageNumber(nextNum);
  };

  const handleRemovePage = (pageNum: number) => {
    const currentChapter = chapters[activeChapterIndex];
    if (currentChapter.pages.length <= 1) return;
    const filtered = currentChapter.pages.filter(p => p.pageNumber !== pageNum);
    const final = filtered.map((p, i) => ({
      ...p,
      pageNumber: i + 1
    }));
    const updated = [...chapters];
    updated[activeChapterIndex].pages = final;
    setChapters(updated);
    setActivePageNumber(Math.max(1, pageNum - 1));
  };

  const handleUpdatePageLayout = (layoutType: any) => {
    const updated = [...chapters];
    const currentChapter = updated[activeChapterIndex];
    const pageIndex = currentChapter.pages.findIndex(p => p.pageNumber === activePageNumber);
    if (pageIndex !== -1) {
      currentChapter.pages[pageIndex].layout = layoutType;
      // Re-populate fits panel counts if they changed, to keep structure aligned
      const requiredPanels = layoutType === "focus-single" ? 1 : layoutType === "diagonal-split" ? 2 : 3;
      let currentPanels = [...currentChapter.pages[pageIndex].panels];
      if (currentPanels.length < requiredPanels) {
        while (currentPanels.length < requiredPanels) {
          currentPanels.push({
            id: `p-posted-${Date.now()}-${currentPanels.length + 1}`,
            type: "action",
            imageDescription: "Detail story panel description.",
            composition: "speed-lines",
            soundEffect: "BAM!",
            dialogue: ["Dialogue here."]
          });
        }
      } else if (currentPanels.length > requiredPanels) {
        currentPanels = currentPanels.slice(0, requiredPanels);
      }
      currentChapter.pages[pageIndex].panels = currentPanels;
    }
    setChapters(updated);
  };

  // Panel field updates
  const handleUpdatePanelField = (panelIndex: number, fieldName: keyof MangaPanel, val: any) => {
    const updated = [...chapters];
    const currentChapter = updated[activeChapterIndex];
    const pageIndex = currentChapter.pages.findIndex(p => p.pageNumber === activePageNumber);
    if (pageIndex !== -1) {
      const panel = currentChapter.pages[pageIndex].panels[panelIndex];
      if (panel) {
        if (fieldName === "dialogue") {
          panel.dialogue = val.split("\n").filter((l: string) => l.trim().length > 0);
        } else {
          (panel[fieldName] as any) = val;
        }
      }
    }
    setChapters(updated);
  };

  // Submit complete Manga package
  const handleFinalPublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim() || !synopsis.trim()) {
      alert("Please specify a Title, Author, and Synopsis before publishing!");
      return;
    }

    const uniqueId = `custom-manga-${Date.now()}`;
    const newManga: Manga = {
      id: uniqueId,
      title: title.trim(),
      originalTitle: originalTitle.trim() || title.trim(),
      author: author.trim(),
      artist: artist.trim() || author.trim(),
      coverUrl: coverUrl.trim(),
      bannerColor: "#4f46e5", // Indigo secondary
      synopsis: synopsis.trim(),
      rating: 9.2,
      status,
      genres: genres.length > 0 ? genres : ["Slice of Life"],
      releaseYear: releaseYear || 2026,
      popularRank: existingMangas.length + 1,
      chapters
    };

    // Save in storage
    const updatedList = [newManga, ...myList];
    setMyList(updatedList);
    localStorage.setItem("mangaverse-posted-mangas", JSON.stringify(updatedList));

    // Clear draft
    localStorage.removeItem("mangaverse-publishing-draft");

    // Parent callback to put directly into application global indexes
    onPublish(newManga);

    // Go to success
    setStep("success");
  };

  const handleDeletelMyManga = (mangaId: string) => {
    if (confirm("Are you sure you want to remove your published manga? This deletes it permanently from your local device list.")) {
      const updated = myList.filter(m => m.id !== mangaId);
      setMyList(updated);
      localStorage.setItem("mangaverse-posted-mangas", JSON.stringify(updated));
      
      // Update parent list as well by forcing reload state or deletion trick
      window.location.reload();
    }
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      
      {/* Visual Subtitle Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-stone-850 bg-stone-900/40 p-6 md:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="absolute -top-12 -right-12 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-xl">
          <span className="px-2.5 py-1 bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 text-[10px] tracking-widest font-black uppercase rounded-full font-mono">
            Independent Studio
          </span>
          <h2 className="text-2xl md:text-3xl font-black text-stone-100 tracking-tight mt-3">
            Manga Creator self-Publishing
          </h2>
          <p className="text-xs md:text-sm text-stone-400 mt-2 leading-relaxed">
            Unleash your creative voice. Build whole story frameworks, customize panel sequences, layouts, speech bubbles, and publish them directly to the <strong>MangaVerse catalog</strong> for immediate reading!
          </p>
        </div>
        <div className="relative z-10 shrink-0">
          {step === "list" && (
            <button
              onClick={handleLoadDraft}
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-stone-50 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-2"
            >
              <Plus className="w-4 h-4 fill-current text-white" />
              Publish New Manga
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "list" && (
          <motion.div 
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col gap-6"
          >
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-stone-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full" />
              My Published Works ({myList.length})
            </h3>

            {myList.length === 0 ? (
              <div className="bg-stone-900/30 border border-dashed border-stone-850 rounded-2xl p-16 text-center text-stone-400 flex flex-col items-center justify-center">
                <BookOpen className="w-12 h-12 text-stone-600 mb-3" />
                <h4 className="text-sm font-bold uppercase font-mono tracking-widest text-stone-500 mb-1.5">No original works yet</h4>
                <p className="text-xs text-stone-500 mb-4 max-w-sm">
                  You haven't posted any independent mangas to the catalog yet. Click below to begin compiling your first story!
                </p>
                <button
                  onClick={handleLoadDraft}
                  className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-stone-50 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer shadow"
                >
                  Create & Post My Manga
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myList.map((m) => (
                  <div 
                    key={m.id}
                    className="p-5 bg-stone-900 border border-stone-850 rounded-2xl flex flex-col justify-between gap-4 shadow-xl hover:border-indigo-500/40 transition-all duration-300 relative group"
                  >
                    <div className="flex gap-4">
                      {/* Thumbnail Cover mockup */}
                      <div className="w-16 h-22 rounded bg-stone-950 overflow-hidden border border-stone-800 shrink-0 shadow">
                        {m.coverUrl ? (
                          <img 
                            src={m.coverUrl} 
                            alt={m.title} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-indigo-500 via-purple-600 to-rose-500 flex flex-col justify-between p-1 text-[8px] font-black text-white uppercase text-center font-mono">
                            <span>{m.title.slice(0, 15)}</span>
                            <span className="bg-stone-950/80 rounded py-0.5 scale-90">POSTED</span>
                          </div>
                        )}
                      </div>

                      {/* Detail fields */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {m.genres.slice(0, 2).map(g => (
                            <span key={g} className="text-[8.5px] font-mono leading-none bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded font-black tracking-wider uppercase">
                              {g}
                            </span>
                          ))}
                        </div>
                        <h4 className="text-sm font-bold text-stone-100 mt-2 truncate group-hover:text-indigo-400 transition-colors">
                          {m.title}
                        </h4>
                        <p className="text-[11px] text-stone-400 mt-0.5 truncate">
                          By {m.author}
                        </p>
                        <p className="text-[10px] text-stone-500 font-mono mt-1">
                          {m.chapters.length} Chapter{m.chapters.length > 1 ? "s" : ""} Published
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-850/60 pt-3 mt-1">
                      <span className="text-[10px] font-mono font-bold text-amber-500/80 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 uppercase">
                        ⭐ LOCAL ACTIVE
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeletelMyManga(m.id)}
                          className="p-1 px-2.5 hover:bg-rose-500/15 text-rose-500 rounded-lg text-[10px] font-mono font-black border border-rose-500/20 cursor-pointer hover:border-rose-500/40 transition-colors"
                          title="Extract manga from catalog"
                        >
                          DELETE
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {step === "create-meta" && (
          <motion.form 
            key="create-meta"
            onSubmit={(e) => {
              e.preventDefault();
              setStep("create-chapters");
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-stone-900 border border-stone-850 rounded-3xl p-6 md:p-8 flex flex-col gap-6 shadow-2xl relative"
          >
            <div className="border-b border-stone-850 pb-4">
              <h3 className="text-base font-extrabold uppercase tracking-wider font-mono text-stone-100 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" />
                Step 1: Manga Profile & Core metadata
              </h3>
              <p className="text-xs text-stone-400 mt-1">
                Enter your series profile, choose its genre categorization tags, and define metadata.
              </p>
            </div>

            {/* AI Generator Panel */}
            <div className="bg-stone-950/60 border border-indigo-500/20 rounded-2xl p-4 md:p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                <h4 className="text-xs font-black uppercase text-stone-200 tracking-wider font-mono">
                  Gemini AI Instant Manga Composer
                </h4>
                <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                  Saves Time
                </span>
              </div>
              <p className="text-[11px] text-stone-400 leading-relaxed">
                Stuck on writer's block? Enter a basic sentence or core concept of your manga series and let Gemini AI write a comprehensive profile, synopsis, genre tags, and design 3 custom Chapter 1 storytelling pages instantly!
              </p>

              <div className="flex flex-col sm:flex-row gap-2 mt-1">
                <input 
                  type="text"
                  value={aiDraftPrompt}
                  onChange={(e) => setAiDraftPrompt(e.target.value)}
                  disabled={isDraftGenerating}
                  placeholder="e.g., A funny high school story about a student who accidentally inherits superpowers from a golden cat"
                  className="flex-1 bg-stone-900 border border-stone-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                />
                <button
                  type="button"
                  disabled={isDraftGenerating || !aiDraftPrompt.trim()}
                  onClick={handleGenerateAIDraft}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-stone-850 disabled:text-stone-600 text-stone-50 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                >
                  {isDraftGenerating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-stone-300 border-t-transparent rounded-full animate-spin" />
                      <span>Drafting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Instantly Draft Series</span>
                    </>
                  )}
                </button>
              </div>

              {isDraftGenerating && (
                <div className="text-[10.5px] font-mono text-amber-500 bg-stone-900/40 p-2 rounded-lg border border-stone-850 flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-ping" />
                  <span>Current Phase: <strong>{aiStepMsg}</strong></span>
                </div>
              )}

              {draftError && (
                <div className="text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2 rounded-lg">
                  ⚠️ {draftError}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column Fields */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Manga Title *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Blade of Genesis" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Alternative/original Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 創世の刃 (Sōsei no Yaiba)" 
                    value={originalTitle}
                    onChange={(e) => setOriginalTitle(e.target.value)}
                    className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Author/writer *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Eiichiro Oda" 
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">artist/illustrator</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Yusuke Murata" 
                      value={artist}
                      onChange={(e) => setArtist(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Status</label>
                    <select 
                      value={status}
                      onChange={(e: any) => setStatus(e.target.value)}
                      className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none transition-colors cursor-pointer"
                    >
                      <option value="Ongoing">Ongoing</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Release Year</label>
                    <input 
                      type="number" 
                      min="1950" 
                      max="2035"
                      value={releaseYear}
                      onChange={(e) => setReleaseYear(Number(e.target.value))}
                      className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column Fields */}
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Synopsis/summary *</label>
                  <textarea 
                    required
                    rows={4}
                    placeholder="Provide a captivating backstory synopsis about your original manga series..."
                    value={synopsis}
                    onChange={(e) => setSynopsis(e.target.value)}
                    className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors leading-relaxed"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-indigo-400" />
                    Cover Art Link (HTTPS Image URL) or Leave Blank for Preset AI Cover
                  </label>
                  <input 
                    type="url" 
                    placeholder="e.g. https://images.unsplash.com/photo-example..." 
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-stone-200 outline-none placeholder-stone-600 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-indigo-400" />
                    Genre Categorization (Select multiple)
                  </label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {genrePool.map((g) => {
                      const active = genres.includes(g);
                      return (
                        <button
                          type="button"
                          key={g}
                          onClick={() => toggleGenre(g)}
                          className={`px-3 py-1.5 text-xs font-bold uppercase rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                            active
                              ? "bg-indigo-600 border-indigo-400 text-stone-50 shadow-md"
                              : "bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200 hover:border-stone-755"
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-white stroke-[3.5px]" />}
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Form actions navigation footer */}
            <div className="flex items-center justify-between border-t border-stone-850 pt-6 mt-4">
              <button
                type="button"
                onClick={() => setStep("list")}
                className="px-4 py-2 text-stone-400 hover:bg-stone-850 hover:text-stone-100 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer"
              >
                Cancel Draft
              </button>
              <button
                type="submit"
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-stone-50 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-2"
              >
                Proceed to Story Chapters & Pages
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>
          </motion.form>
        )}

        {step === "create-chapters" && (
          <motion.div 
            key="create-chapters"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-stone-900 border border-stone-850 rounded-3xl p-5 md:p-6 flex flex-col gap-6 shadow-2xl"
          >
            {/* Steps bar HUD */}
            <div className="border-b border-stone-850 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-base font-extrabold uppercase tracking-wider font-mono text-stone-100 flex items-center gap-2">
                  <LayoutTemplate className="w-5 h-5 text-indigo-500" />
                  Step 2: Chapter & Page Sequence Orchestrator
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  Structure your manga's chapters, add multiple pages with customized cell grids, type dialogue balloons, and set action speeds.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleAddChapter}
                  className="px-3 py-2 bg-stone-950 hover:bg-stone-850 text-indigo-400 border border-stone-800 rounded-xl text-[10.5px] font-mono font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  + ADD New Chapter
                </button>
              </div>
            </div>

            {/* Grid interface splits selector panel / and current editor */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              
              {/* Left sidebar: Directory index list of chapters and pages */}
              <div className="flex flex-col gap-4 bg-stone-950 p-4 border border-stone-850 rounded-2xl">
                <div>
                  <h4 className="text-[10px] font-mono font-bold tracking-widest text-[#94a3b8] uppercase mb-2">Chapters index</h4>
                  <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {chapters.map((ch, idx) => {
                      const isActive = idx === activeChapterIndex;
                      return (
                        <div 
                          key={ch.id}
                          className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                            isActive
                              ? "bg-indigo-600/10 border-indigo-500 text-indigo-200 font-bold"
                              : "bg-stone-900 border-stone-850 text-stone-400 hover:text-stone-250 hover:border-stone-750"
                          }`}
                          onClick={() => {
                            setActiveChapterIndex(idx);
                            setActivePageNumber(1);
                          }}
                        >
                          <div className="truncate pr-2">
                            Ch.{ch.chapterNumber}: {ch.title}
                          </div>
                          {chapters.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveChapter(idx);
                              }}
                              className="text-stone-550 hover:text-rose-400 p-1 rounded-md"
                              title="Delete chapter"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-stone-850/60 pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[10px] font-mono font-bold tracking-widest text-[#94a3b8] uppercase">Pages on Chapter</h4>
                    <button
                      type="button"
                      onClick={handleAddPage}
                      className="text-[10px] font-mono font-bold text-indigo-400 hover:text-indigo-300"
                    >
                      + ADD PAGE
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 max-h-32 overflow-y-auto pr-1">
                    {chapters[activeChapterIndex]?.pages.map((p) => {
                      const isActive = p.pageNumber === activePageNumber;
                      return (
                        <button
                          key={p.pageNumber}
                          type="button"
                          onClick={() => setActivePageNumber(p.pageNumber)}
                          className={`py-2 rounded-xl text-xs font-mono font-black border transition-all cursor-pointer ${
                            isActive
                              ? "bg-amber-500 border-amber-400 text-stone-950 shadow"
                              : "bg-stone-900 border-stone-850 text-stone-400 hover:text-stone-250 hover:border-stone-755"
                          }`}
                        >
                          P.{p.pageNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right container: Active Page visual cell configuration editor */}
              <div className="lg:col-span-3 flex flex-col gap-5 bg-stone-955 p-5 border border-stone-850 rounded-2xl">
                
                {/* Editor Header fields */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between sm:items-center border-b border-stone-850 pb-4">
                  <div className="flex flex-col gap-1 flex-1">
                    <span className="text-[10px] font-mono leading-none tracking-widest text-indigo-400 uppercase font-bold">
                      EXHIBITION PREVIEW EDITOR / CHAPTER {activeChapterIndex + 1}
                    </span>
                    <input 
                      type="text"
                      value={chapters[activeChapterIndex]?.title || ""}
                      onChange={(e) => handleUpdateChapterName(e.target.value)}
                      className="bg-transparent border-0 border-b border-dashed border-stone-700 hover:border-stone-500 text-stone-50 font-black text-sm outline-none py-0.5 max-w-sm"
                      placeholder="Chapter Title..."
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-400 font-mono font-medium">Page {activePageNumber} of {chapters[activeChapterIndex]?.pages.length}</span>
                    {chapters[activeChapterIndex]?.pages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePage(activePageNumber)}
                        className="p-1.5 bg-stone-950 hover:bg-rose-500/10 text-rose-500 border border-stone-850 rounded-xl text-[10px] font-mono font-bold cursor-pointer transition-all flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        DELETE PAGE
                      </button>
                    )}
                  </div>
                </div>

                {/* Grid layout presets selectors for the page */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono leading-none tracking-widest text-[#94a3b8] uppercase font-bold">Select story Layout strategy for this Page</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {layoutPresets.map((pr) => {
                      const isActive = chapters[activeChapterIndex]?.pages.find(p => p.pageNumber === activePageNumber)?.layout === pr.value;
                      return (
                        <button
                          type="button"
                          key={pr.value}
                          onClick={() => handleUpdatePageLayout(pr.value)}
                          className={`p-3 text-left rounded-xl border cursor-pointer transition-all flex flex-col gap-1.5 ${
                            isActive
                              ? "bg-indigo-600/15 border-indigo-500 text-indigo-200"
                              : "bg-stone-950 border-stone-850 text-stone-400 hover:text-stone-250 hover:border-stone-750"
                          }`}
                        >
                          <span className="text-xs font-bold uppercase tracking-wider">{pr.label}</span>
                          <span className="text-[10px] text-stone-500 leading-normal line-clamp-2">{pr.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-panels editor forms inside the current layout */}
                <div className="flex flex-col gap-4 border-t border-stone-850/60 pt-4">
                  <h4 className="text-[10px] font-mono font-bold tracking-widest text-[#94a3b8] uppercase">Configure graphic frame cells ({chapters[activeChapterIndex]?.pages.find(p => p.pageNumber === activePageNumber)?.panels.length || 0})</h4>
                  
                  <div className="flex flex-col gap-4">
                    {chapters[activeChapterIndex]?.pages.find(p => p.pageNumber === activePageNumber)?.panels.map((p, pIdx) => (
                      <div 
                        key={p.id}
                        className="bg-stone-900 border border-stone-850 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-start"
                      >
                        {/* Box layout indicator */}
                        <div className="flex items-center gap-2 shrink-0 md:w-32">
                          <div className="w-6 h-6 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center font-mono font-bold text-indigo-400 text-xs">
                            #{pIdx + 1}
                          </div>
                          <span className="text-xs font-bold uppercase tracking-widest font-mono text-stone-300">Panel Cell</span>
                        </div>

                        {/* Fields columns editing */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                          <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-mono tracking-widest text-[#94a3b8] uppercase font-bold">Image Description (Ink detailing)</label>
                              <input 
                                type="text"
                                value={p.imageDescription || ""}
                                onChange={(e) => handleUpdatePanelField(pIdx, "imageDescription", e.target.value)}
                                className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-lg py-1.5 px-2.5 text-xs text-stone-200 outline-none placeholder-stone-600"
                                placeholder="Describe the scene layout, ink sketch details..."
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono tracking-widest text-[#94a3b8] uppercase font-bold">Panel Vibe</label>
                                <select 
                                  value={p.type}
                                  onChange={(e) => handleUpdatePanelField(pIdx, "type", e.target.value)}
                                  className="bg-stone-950 border border-stone-840 rounded-lg py-1.5 px-2 text-xs text-stone-300"
                                >
                                  {panelTypes.map(pt => (
                                    <option key={pt} value={pt}>{pt.toUpperCase()}</option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="text-[10px] font-mono tracking-widest text-[#94a3b8] uppercase font-bold">Compo Mode</label>
                                <select 
                                  value={p.composition || "speed-lines"}
                                  onChange={(e) => handleUpdatePanelField(pIdx, "composition", e.target.value)}
                                  className="bg-stone-950 border border-stone-840 rounded-lg py-1.5 px-2 text-xs text-stone-300"
                                >
                                  {compositionTypes.map(ct => (
                                    <option key={ct} value={ct}>{ct.toUpperCase()}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-mono tracking-widest text-[#94a3b8] uppercase font-bold">Dialogue lines (one per line)</label>
                              <textarea 
                                rows={2}
                                value={p.dialogue?.join("\n") || ""}
                                onChange={(e) => handleUpdatePanelField(pIdx, "dialogue", e.target.value)}
                                className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-lg py-1.5 px-2.5 text-xs text-stone-200 outline-none placeholder-stone-600 leading-normal"
                                placeholder={`Character: Dialogue script here...`}
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] font-mono tracking-widest text-[#94a3b8] uppercase font-bold">Manga Sound Effect (Onomatopoeia)</label>
                              <input 
                                type="text"
                                value={p.soundEffect || ""}
                                onChange={(e) => handleUpdatePanelField(pIdx, "soundEffect", e.target.value)}
                                className="bg-stone-950 border border-stone-800 focus:border-indigo-500 rounded-lg py-1.5 px-2.5 text-xs text-stone-200 outline-none placeholder-stone-650"
                                placeholder="e.g. ZTTT! or CLASH-BANG!"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* Orchestrator Navigation row */}
            <div className="flex items-center justify-between border-t border-stone-850 pt-6 mt-4">
              <button
                type="button"
                onClick={() => setStep("create-meta")}
                className="px-4 py-2 bg-stone-950 hover:bg-stone-850 text-stone-300 border border-stone-800 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4 text-white" />
                Back to Profile
              </button>
              
              <button
                type="button"
                onClick={handleFinalPublishSubmit}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-mono font-black uppercase rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-2"
              >
                <Send className="w-4 h-4 fill-current text-stone-950" />
                Publish Manga to Catalog
              </button>
            </div>
          </motion.div>
        )}

        {step === "success" && (
          <motion.div 
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-stone-900 border border-stone-850 rounded-3xl p-10 text-center max-w-xl mx-auto flex flex-col items-center justify-center gap-5 shadow-2xl relative"
          >
            {/* Sparkling confetti graphics */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-mono leading-none tracking-widest text-[#10b981] uppercase font-bold">Independent Creator Milestone</span>
              <h3 className="text-xl md:text-2xl font-black text-stone-100 tracking-tight">
                Manga successfully posted!
              </h3>
              <p className="text-xs text-stone-400 max-w-md mt-1 leading-relaxed">
                Konnichiwa, Creator! Your original masterpiece has been integrated directly into the central manga repository. It is now completely searchable and readable with the full interactive viewing system!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-4 w-full justify-center">
              <button
                onClick={() => {
                  setStep("list");
                  // Trigger search refresh if needed by closing detail view
                }}
                className="px-5 py-3 bg-stone-950 border border-stone-850 text-stone-300 hover:text-stone-50 hover:bg-stone-850 rounded-xl text-xs font-mono font-black uppercase transition-all cursor-pointer"
              >
                Go to My Studio
              </button>
              <button
                onClick={() => {
                  // Open explore directly to see it!
                  window.location.reload();
                }}
                className="px-5 py-3 bg-[#eab308] hover:bg-[#eab308]/90 text-stone-950 rounded-xl text-xs font-mono font-black uppercase transition-all cursor-pointer"
              >
                Explore Communities Base
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
