import React, { useState } from "react";
import { Manga, Chapter, MangaPage } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Wand2, Compass, BookOpen, Layers, CheckCircle2, AlertCircle } from "lucide-react";

interface AIChapterGeneratorProps {
  curatedMangas: Manga[];
  onChapterPublished: (mangaId: string, customChapter: Chapter) => void;
  isOffline?: boolean;
}

export default function AIChapterGenerator({ 
  curatedMangas, 
  onChapterPublished,
  isOffline = false
}: AIChapterGeneratorProps) {
  const [prompt, setPrompt] = useState("");
  const [selectedMangaId, setSelectedMangaId] = useState(curatedMangas[0].id);
  const [chosenGenre, setChosenGenre] = useState("Fantasy");
  const [artStyle, setArtStyle] = useState("Classic Shonen Screentone");
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Storage for currently previewed item
  const [previewChapter, setPreviewChapter] = useState<{
    title: string;
    pages: MangaPage[];
  } | null>(null);

  const loadingSteps = [
    "Consulting with the chief editorial board...",
    "Staging draft layouts (Nemu layout blocking)...",
    "Drawing action silhouettes and speedline patterns...",
    "Inking high-contrast monochrome anime details...",
    "Stamping katakana sound effects & placing speech balloons...",
    "Final editor translation and proofing..."
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setPreviewChapter(null);
    setError(null);
    setLoadingStep(0);

    // Dynamic interval updates for editorial states
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 2800);

    try {
      const boundManga = curatedMangas.find(m => m.id === selectedMangaId);
      const response = await fetch("/api/manga/generate_chapter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          mangaTitle: boundManga ? boundManga.title : "Custom Chapter Series",
          genre: chosenGenre,
          artStyle: artStyle
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate manga storyboards.");
      }

      const data = await response.json();
      
      // Ensure data is structured correctly
      if (!data.title || !data.pages) {
        throw new Error("Invalid format received from generating engine.");
      }

      setPreviewChapter({
        title: data.title,
        pages: data.pages
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong during manga creation.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  const handlePublish = () => {
    if (!previewChapter) return;

    // Convert preview state to formal Chapters model
    const boundManga = curatedMangas.find(m => m.id === selectedMangaId);
    if (!boundManga) return;

    // Determine target chapter number
    const nextChapterNumber = boundManga.chapters.length + 1;
    const newChapter: Chapter = {
      id: `custom-ch-${Date.now()}`,
      title: previewChapter.title,
      chapterNumber: nextChapterNumber,
      pages: previewChapter.pages
    };

    onChapterPublished(selectedMangaId, newChapter);
    
    // Clear preview states with success marker
    setPreviewChapter(null);
    setPrompt("");
    alert(`Success! "${previewChapter.title}" has been published to "${boundManga.title}" as Chapter ${nextChapterNumber}! You can read it immediately inside the library.`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 text-stone-100 flex flex-col gap-8 animate-fade-in">
      
      {/* Visual Title Header */}
      <div className="border-b border-stone-800 pb-5">
        <h1 className="text-xl md:text-2xl font-black text-stone-100 tracking-tight flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-500 fill-amber-500/10 animate-pulse" />
          AI MANGA STORYBOARD CREATOR
        </h1>
        <p className="text-xs text-stone-400 mt-1 max-w-2xl leading-relaxed">
          Unleash the Gemini AI editorial board to script custom manga sequel ideas, fight scenes, or full comedic side-chapters. Select parameters, prompt your concept, and read the dynamic panels instantly!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Param settings form */}
        <form onSubmit={handleGenerate} className="lg:col-span-5 bg-stone-900 border border-stone-800 rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
          <h2 className="text-xs font-bold font-mono text-amber-500 uppercase tracking-widest flex items-center gap-1.5 mb-2">
            <Wand2 className="w-4 h-4" />
            STORYBOARD CONTROLS
          </h2>

          {/* Bind Series selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-stone-300">Target Manga Series</label>
            <select
              value={selectedMangaId}
              onChange={(e) => setSelectedMangaId(e.target.value)}
              className="bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs text-stone-200 outline-none focus:border-amber-500 transition-colors"
            >
              {curatedMangas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Genre selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-stone-300">Genre</label>
              <select
                value={chosenGenre}
                onChange={(e) => setChosenGenre(e.target.value)}
                className="bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs text-stone-200 outline-none focus:border-amber-500 transition-colors"
              >
                <option>Action</option>
                <option>Sci-Fi</option>
                <option>Romance</option>
                <option>Fantasy</option>
                <option>Mystery</option>
                <option>Comedy</option>
              </select>
            </div>

            {/* Art Style selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-stone-300">Aesthetic Tone</label>
              <select
                value={artStyle}
                onChange={(e) => setArtStyle(e.target.value)}
                className="bg-stone-950 border border-stone-800 rounded-xl p-2.5 text-xs text-stone-200 outline-none focus:border-amber-500 transition-colors"
              >
                <option>Classic Shonen Ink</option>
                <option>Gritty Dark Seinen</option>
                <option>Expressive Shojo</option>
                <option>Retro 90s Cyberpunk</option>
              </select>
            </div>
          </div>

          {/* Core Concept Prompt */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-stone-300">Creative Concept / Prompt</label>
            <textarea
              required
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Sora and Maya find shelter under a beautiful glowing tree during an unexpected cosmic rainstorm, sharing their artistic dreams..."
              className="bg-stone-950 border border-stone-800 rounded-xl p-3 text-xs text-stone-200 placeholder-stone-600 outline-none focus:border-amber-500 transition-all resize-none leading-relaxed"
            />
          </div>

          {isOffline && (
            <div className="bg-rose-500/10 border border-rose-500/25 p-3 rounded-xl flex items-start gap-2 text-[11px] text-rose-300 leading-relaxed select-none">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>
                <strong>Studio Offline:</strong> Storyboarding requires active api connections. Check your connection to resume creating sequels.
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || isOffline}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:bg-stone-805 disabled:bg-stone-800 disabled:text-stone-550 text-stone-950 text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-colors shadow-md mt-2"
          >
            {loading ? "Generating Storyboards..." : "Draft Custom Storyboards"}
          </button>
        </form>

        {/* Preview Sandbox Panel */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="bg-stone-900 border border-stone-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-xl aspect-[4/3] w-full"
              >
                {/* Rolling anime gear animation */}
                <div className="relative mb-6">
                  <div className="w-12 h-12 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin" />
                  <Sparkles className="w-5 h-5 text-amber-500 absolute top-3.5 left-3.5 animate-pulse" />
                </div>

                <h3 className="text-sm font-bold text-stone-200">EDITORIAL BOARD ENGAGED</h3>
                
                {/* Incremental steps */}
                <div className="bg-stone-950 border border-stone-850 px-4 py-2 mt-4 rounded-xl min-w-[260px] shadow-inner text-amber-400 text-xs font-mono">
                  {loadingSteps[loadingStep]}
                </div>
                
                <p className="text-[10px] text-stone-500 mt-6 font-mono leading-relaxed max-w-sm">
                  Gemini is sketching your storyboard layouts, writing dialogues, and composing sound patterns. This usually takes about 10-15 seconds!
                </p>
              </motion.div>
            )}

            {!loading && !previewChapter && !error && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-stone-900/40 border border-dashed border-stone-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center aspect-[4/3]"
              >
                <Compass className="w-10 h-10 text-stone-600 mb-3" />
                <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest font-mono">WORKSPACE IDLE</h3>
                <p className="text-xs text-stone-500 mt-1.5 max-w-sm leading-relaxed">
                  Enter your creative prompt in the left storyboard panel controls and trigger the AI ink engine to view your results list here!
                </p>
              </motion.div>
            )}

            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex flex-col items-center text-center justify-center aspect-[4/3]"
              >
                <AlertCircle className="w-10 h-10 text-red-500 mb-3 animate-bounce" />
                <h3 className="text-xs font-bold text-red-400 font-mono">CREATION CORRUPTION</h3>
                <p className="text-xs text-stone-400 mt-1 max-w-sm leading-relaxed">
                  {error}
                </p>
                <button
                  onClick={() => setError(null)}
                  className="mt-6 text-xs px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold rounded-lg border border-stone-750 transition-colors"
                >
                  Clear Workspace
                </button>
              </motion.div>
            )}

            {previewChapter && (
              <motion.div
                key="preview-box"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-stone-900 border border-stone-800 rounded-2xl p-5 flex flex-col gap-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 uppercase font-mono tracking-widest block">
                      STORYBOARD DRAFT REVIEW
                    </span>
                    <h3 className="text-sm font-black text-stone-200">
                      {previewChapter.title}
                    </h3>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                    2 Pages Structured
                  </span>
                </div>

                {/* Micro outline listing */}
                <div className="flex flex-col gap-3 max-h-[240px] overflow-y-auto pr-1">
                  {previewChapter.pages.map((p) => (
                    <div key={p.pageNumber} className="bg-stone-950 border border-stone-850 p-3 rounded-xl">
                      <div className="flex items-center justify-between text-[11px] font-mono text-stone-400 border-b border-stone-850 pb-1.5 mb-2 font-bold">
                        <span>PAGE {p.pageNumber} layout: {p.layout}</span>
                        <span className="text-amber-500">{p.panels.length} panels</span>
                      </div>
                      
                      <div className="flex flex-col gap-2">
                        {p.panels.map((pan, idx) => (
                          <div key={pan.id} className="text-xs text-stone-300 flex items-start gap-2 bg-stone-900/60 p-1.5 rounded border border-stone-850/60">
                            <span className="bg-stone-950 px-1 py-0.5 text-[9px] font-bold text-stone-400 rounded min-w-5 text-center shrink-0">
                              #{idx + 1}
                            </span>
                            <div className="leading-relaxed">
                              <p className="line-clamp-2 text-stone-300 text-[11px]">
                                <span className="font-semibold text-amber-400 font-mono block mb-0.5">
                                  {pan.type.toUpperCase()} [{pan.composition}] {pan.soundEffect ? `• SFX: "${pan.soundEffect}"` : ""}
                                </span>
                                {pan.imageDescription}
                              </p>
                              {pan.dialogue && pan.dialogue.length > 0 && (
                                <div className="mt-1 flex flex-wrap gap-1 text-[10px] italic text-stone-400/90 font-mono">
                                  "{pan.dialogue.join(' | ')}"
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Save and read layout button */}
                <div className="flex items-center gap-3 border-t border-stone-850 pt-4">
                  <button
                    onClick={handlePublish}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-stone-950 text-xs font-black uppercase tracking-wider rounded-xl cursor-pointer transition-colors shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    PUBLISH TO LIBRARY
                  </button>
                  <button
                    onClick={() => setPreviewChapter(null)}
                    className="py-2.5 px-4 bg-stone-800 hover:bg-stone-750 text-stone-300 text-xs font-bold uppercase rounded-xl transition-colors border border-stone-750"
                  >
                    DISCARD
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
