import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, Send, Sparkles, RefreshCw, Trash2,
  BookOpen, HelpCircle, Lightbulb, Compass, Award, Scroll,
  ChevronRight, Brain, Info, Star, CheckCircle
} from "lucide-react";
import { CURATED_MANGAS } from "../data";

interface ChatMessage {
  role: "user" | "sensei";
  text: string;
  persona?: string;
  timestamp: string;
}

const AI_PERSONAS = [
  { 
    id: "sensei", 
    name: "Manga Sensei", 
    title: "Master Editor",
    emoji: "🌸", 
    desc: "Wise, extremely knowledgeable on manga tropes, screentone techniques, design pacing, and history.",
    systemInstruction: "You are the legendary Manga Sensei. Your comments are filled with passion for manga art and dynamic story arcs. You are warm, encouraging, and love referencing classic layouts."
  },
  { 
    id: "critic", 
    name: "Genki Editor", 
    title: "Story Critic",
    emoji: "✒️", 
    desc: "Provides honest, constructive feedback on panel flows, story structure, and character designs.",
    systemInstruction: "You are Genki Editor, an expert story analyst. You help writers fix structural plot holes, refine action pacing, and design expressive character sheets with clear motivations."
  },
  { 
    id: "illustrator", 
    name: "Ink Master", 
    title: "Inking Expert",
    emoji: "🎨", 
    desc: "Specialized in digital G-pen setups, action frame diagonal layouts, speed lines, and screentone shading.",
    systemInstruction: "You are Ink Master, a veteran manga artist. You look at page compositions, and suggest hatching patterns, perspective lines, G-pen settings, and lighting strategies to create dramatic effects."
  }
];

const PRESET_QUERIES = [
  {
    topic: "Story Arc Structure",
    query: "Explain 'Kishōtenketsu' (起承転結) and how it applies to modern Shonen fighting chapters.",
    icon: Scroll
  },
  {
    topic: "Panel Composition",
    query: "How should I structure a major climax panel to make the sound effects pop dramatically?",
    icon: BookOpen
  },
  {
    topic: "Character Sheet Design",
    query: "What criteria should I write first when designing a compelling rival or anti-hero protagonist?",
    icon: HelpCircle
  },
  {
    topic: "Classic Hatching Advice",
    query: "Can you recommend digital ink G-pen brush values for dynamic speed lines and motion hatching?",
    icon: Lightbulb
  }
];

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem("mangaverse-ai-chat-history");
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load AI chat from local state:", e);
    }
    return [
      {
        role: "sensei",
        text: "Konnichiwa, creative spirit! 🌸 I am Manga Sensei, your dedicated AI creative advisor. Ask me anything about layout structures, character tension, drawing tools, or prompt plot ideas! What are we crafting today?",
        persona: "sensei",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [activePersona, setActivePersona] = useState(AI_PERSONAS[0]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const [libraryStats, setLibraryStats] = useState<{ favorites: number; completed: number }>({ favorites: 0, completed: 0 });

  useEffect(() => {
    try {
      const storedLibrary = localStorage.getItem("manga-library");
      if (storedLibrary) {
        const parsed = JSON.parse(storedLibrary);
        const favs = parsed.filter((item: any) => item.status === "favorite").length;
        const comps = parsed.filter((item: any) => item.status === "completed").length;
        setLibraryStats({ favorites: favs, completed: comps });
      }
    } catch (e) {
      console.error("Failed to parse library storage stats:", e);
    }
  }, [messages]);

  const handleGetLibraryRecommendations = () => {
    try {
      const storedLibrary = localStorage.getItem("manga-library");
      const library: any[] = storedLibrary ? JSON.parse(storedLibrary) : [];
      
      const favorites = library.filter((item: any) => item.status === "favorite");
      const completed = library.filter((item: any) => item.status === "completed");

      if (favorites.length === 0 && completed.length === 0) {
        handleSendMessage(
          "I haven't marked any manga as Favorite or Completed in my personal library shelf yet! Can you analyze the general catalog and recommend a great starting point based on popular rankings?"
        );
        return;
      }

      const favoriteMangas = favorites.map(item => {
        const found = CURATED_MANGAS.find(m => m.id === item.mangaId);
        return found ? `${found.title} (${found.genres.join(", ")})` : null;
      }).filter(Boolean);

      const completedMangas = completed.map(item => {
        const found = CURATED_MANGAS.find(m => m.id === item.mangaId);
        return found ? `${found.title} (${found.genres.join(", ")})` : null;
      }).filter(Boolean);

      let promptText = "Please analyze my manga library history to recommend customized titles from your catalog. Here is my profile details:\n";
      
      if (favoriteMangas.length > 0) {
        promptText += `\n❤️ Favorites:\n- ${favoriteMangas.join("\n- ")}`;
      }
      if (completedMangas.length > 0) {
        promptText += `\n\n✅ Completed Series:\n- ${completedMangas.join("\n- ")}`;
      }

      promptText += "\n\nBased on these genres, themes, and ratings, please suggest 2-3 specific mangas from your database that fit my exact visual and storytelling taste profile. Explain specifically why they appeal to my reader preferences! Speak as my technical creator guide.";

      handleSendMessage(promptText);
    } catch (e) {
      console.error("Error generating profile recommendations prompt:", e);
    }
  };

  const endOfChatRef = useRef<HTMLDivElement | null>(null);

  // Save conversation history to local storage
  useEffect(() => {
    try {
      localStorage.setItem("mangaverse-ai-chat-history", JSON.stringify(messages));
    } catch (e) {
      console.error(e);
    }
  }, [messages]);

  // Handle scroll down
  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!customText) setInputText("");
    setIsLoading(true);
    setErrorStatus(null);

    try {
      const response = await fetch("/api/manga/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: updatedMessages.map(m => ({ role: m.role, text: m.text })),
          persona: activePersona.id
        })
      });

      if (!response.ok) {
        throw new Error("Sensei got distracted by a new manga release draft!");
      }

      const data = await response.json();
      const aiResponse: ChatMessage = {
        role: "sensei",
        text: data.text,
        persona: activePersona.id,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, aiResponse]);
    } catch (err: any) {
      console.error("AI Chat fetch error:", err);
      setErrorStatus(err.message || "Failed to reach AI Sensei engine.");
      
      const errorMsg: ChatMessage = {
        role: "sensei",
        text: "Gomen ne, the ink bottle spilled! 💧 The server connection lost its rhythm. Please try sending your query again in a moment, and I will craft an answer!",
        persona: activePersona.id,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearConversation = () => {
    setMessages([
      {
        role: "sensei",
        text: `Konnichiwa! I am now initialized as ${activePersona.name} (${activePersona.title}). Ask me your creative questions and let's craft something amazing!`,
        persona: activePersona.id,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Switch persona & reset initial welcome message automatically
  const handleSwitchPersona = (persona: typeof AI_PERSONAS[0]) => {
    setActivePersona(persona);
    setMessages([
      {
        role: "sensei",
        text: `Switched mode to ${persona.name} (${persona.title}) ${persona.emoji}.\n\n${persona.desc}\n\nAsk me anything! Let's level up your comic skills!`,
        persona: persona.id,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Left Sidebar Persona & Knowledge Bento Deck */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* Active Engine Card */}
        <div className="bg-stone-900 border border-stone-850 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl" />
          
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-5 h-5 text-amber-500 animate-pulse" />
            <span className="text-[10px] font-bold font-mono tracking-widest text-amber-500 uppercase">
              Gemini Co-Creator Engine
            </span>
          </div>
          
          <h2 className="text-base font-black text-stone-100 tracking-tight uppercase">
            AI Manga Studio
          </h2>
          <p className="text-xs text-stone-400 mt-1 leading-relaxed">
            Collaborate with specialized digital advisors to script storylines, build storyboard panels, and master classical drafting structures.
          </p>

          <div className="mt-4 pt-4 border-t border-stone-850 flex items-center justify-between">
            <span className="text-[10px] font-mono text-stone-500 uppercase">
              Model Priority:
            </span>
            <div className="flex items-center gap-1.5 bg-stone-950 px-2.5 py-1 rounded-xl border border-stone-800">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[10px] font-mono font-black text-amber-400">
                gemini-3.5-flash
              </span>
            </div>
          </div>
        </div>

        {/* Taste Profile Dashboard Bento Card */}
        <div className="bg-stone-900 border border-stone-850 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-2xl" />
          
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-rose-450" />
            <span className="text-[10px] font-bold font-mono tracking-widest text-rose-450 uppercase">
              Reader Taste Analyzer
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-stone-950 p-3 rounded-xl border border-stone-850 text-center">
              <div className="flex justify-center mb-1">
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
              <span className="text-xs font-mono font-black text-stone-200 block">
                {libraryStats.favorites}
              </span>
              <span className="text-[8.5px] font-mono tracking-wider text-stone-500 uppercase">
                Favorites
              </span>
            </div>
            
            <div className="bg-stone-950 p-3 rounded-xl border border-stone-850 text-center">
              <div className="flex justify-center mb-1">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              </div>
              <span className="text-xs font-mono font-black text-stone-200 block">
                {libraryStats.completed}
              </span>
              <span className="text-[8.5px] font-mono tracking-wider text-stone-500 uppercase">
                Completed
              </span>
            </div>
          </div>

          <button
            onClick={handleGetLibraryRecommendations}
            disabled={isLoading}
            className="w-full py-2.5 px-3 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-450 hover:to-amber-450 disabled:from-stone-850 disabled:to-stone-850 text-stone-950 disabled:text-stone-500 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            Get Taste Recommendations
          </button>
        </div>

        {/* Persona Selectors Column */}
        <div className="bg-stone-900 border border-stone-850 rounded-3xl p-5 shadow-xl">
          <span className="text-[10px] font-mono font-black tracking-widest text-stone-500 uppercase block mb-4">
            Select Advisor Persona
          </span>

          <div className="flex flex-col gap-3">
            {AI_PERSONAS.map((persona) => {
              const isSelected = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  onClick={() => handleSwitchPersona(persona)}
                  className={`w-full p-3 rounded-2xl text-left border flex items-start gap-3 transition-all cursor-pointer relative group ${
                    isSelected 
                      ? "bg-amber-500/10 border-amber-500/30 text-stone-100" 
                      : "bg-stone-950/60 border-stone-900 text-stone-400 hover:bg-stone-950 hover:border-stone-800"
                  }`}
                >
                  <span className="text-2xl p-2 bg-stone-900 border border-stone-850 rounded-xl leading-none select-none">
                    {persona.emoji}
                  </span>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wide">
                        {persona.name}
                      </span>
                      <span className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded uppercase leading-none font-extrabold ${
                        isSelected 
                          ? "bg-amber-500 text-stone-950" 
                          : "bg-stone-900 text-stone-550 group-hover:text-stone-300"
                      }`}>
                        {persona.title}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-500 mt-1 line-clamp-2 leading-relaxed">
                      {persona.desc}
                    </p>
                  </div>
                  {isSelected && (
                    <div className="absolute right-3 bottom-3 text-amber-500">
                      <ChevronRight className="w-4 h-4 animate-bounce" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Informative advice banner */}
        <div className="bg-stone-950 border border-stone-850/60 p-4 rounded-3xl flex gap-3 text-[11px] text-stone-500 leading-relaxed">
          <Info className="w-5 h-5 text-amber-500/60 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-stone-400 uppercase tracking-wide block mb-0.5">Editor's Pro-tip</span>
            AI Sensei reads the active context of your conversation threads. Changing your persona card sets a tailored system context wrapper dynamically.
          </div>
        </div>
      </div>

      {/* Right Column Conversation Sandbox Console */}
      <div className="lg:col-span-8 bg-stone-900 border border-stone-850 rounded-3xl flex flex-col h-[580px] shadow-2xl relative overflow-hidden">
        
        {/* Sandbox Header */}
        <div className="border-b border-stone-850/70 p-4 flex items-center justify-between bg-stone-905">
          <div className="flex items-center gap-3">
            <span className="text-2xl select-none leading-none p-1 bg-stone-950 border border-stone-800 rounded-lg">
              {activePersona.emoji}
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-black uppercase font-mono tracking-tight text-stone-200">
                  {activePersona.name}
                </h3>
                <span className="text-[8px] bg-amber-500/10 text-amber-400 px-1.5 font-bold uppercase rounded font-mono">
                  ACTIVE PERSONA
                </span>
              </div>
              <p className="text-[10px] text-stone-500 mt-0.5 truncate max-w-[280px] sm:max-w-md">
                {activePersona.desc}
              </p>
            </div>
          </div>

          <button
            onClick={clearConversation}
            className="text-[9.5px] font-mono font-black uppercase text-stone-400 hover:text-rose-400 bg-stone-950 hover:bg-rose-950/10 border border-stone-850 hover:border-rose-500/20 px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1"
            title="Reset discussion history"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Thread</span>
          </button>
        </div>

        {/* Prompt presets trigger bar */}
        <div className="bg-stone-950 border-b border-stone-850/50 p-3 flex items-center gap-3 overflow-x-auto select-none scrollbar-none">
          <span className="text-[8.5px] font-mono font-black tracking-widest text-stone-500 uppercase shrink-0">
            Prompt Starters:
          </span>
          <button
            type="button"
            onClick={handleGetLibraryRecommendations}
            disabled={isLoading}
            className="px-3 py-1.5 bg-gradient-to-r from-rose-500/10 to-amber-500/10 hover:from-rose-500/20 hover:to-amber-500/20 border border-rose-500/20 hover:border-amber-500/45 text-[10px] font-mono text-amber-300 font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0 animate-pulse"
          >
            <Sparkles className="w-3.5 h-3.5 text-rose-450 animate-spin" />
            ✨ Library Recs
          </button>
          {PRESET_QUERIES.map((preset, idx) => {
            const Icon = preset.icon;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSendMessage(preset.query)}
                disabled={isLoading}
                className="px-3 py-1.5 bg-stone-900 hover:bg-stone-850 border border-stone-850 hover:border-amber-500/25 text-[10px] font-mono text-stone-300 hover:text-amber-400 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Icon className="w-3.5 h-3.5 text-stone-450" />
                {preset.topic}
              </button>
            );
          })}
        </div>

        {/* Main Conversation Stream List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 scrollbar-thin bg-stone-950/40">
          <AnimatePresence initial={false}>
            {messages.map((msg, idx) => {
              const isAI = msg.role === "sensei";
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-3 max-w-[85%] ${isAI ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                >
                  {/* Left Identity Bubble */}
                  {isAI ? (
                    <span className="text-xl p-1.5 bg-stone-900 border border-stone-850 rounded-xl leading-none h-fit select-none shrink-0">
                      {activePersona.emoji}
                    </span>
                  ) : (
                    <span className="text-xl p-1.5 bg-amber-500 text-stone-950 rounded-xl leading-none h-fit select-none shrink-0 font-bold font-mono">
                      👤
                    </span>
                  )}

                  {/* Bubble wrapper */}
                  <div className="space-y-1">
                    <div className={`flex items-baseline gap-1.5 ${isAI ? "" : "justify-end flex-row-reverse"}`}>
                      <span className="text-[10px] font-mono font-bold tracking-tight uppercase text-stone-200">
                        {isAI ? activePersona.name : "You (Reader)"}
                      </span>
                      <span className="text-[8.5px] font-mono text-stone-550">
                        {msg.timestamp}
                      </span>
                    </div>

                    <div className={`text-xs p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                      isAI 
                        ? "bg-stone-900 border border-stone-850 text-stone-250 rounded-tl-none font-normal" 
                        : "bg-amber-500 text-stone-950 rounded-tr-none font-medium"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* AI Thinking Placeholder state */}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 max-w-[85%] mr-auto"
            >
              <div className="text-xl p-1.5 bg-stone-900 border border-stone-850 rounded-xl w-8 h-8 flex items-center justify-center leading-none">
                {activePersona.emoji}
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold uppercase tracking-tight text-amber-500 animate-pulse">
                  {activePersona.name} is drafting response...
                </span>
                <div className="bg-stone-900/60 border border-stone-850 text-[11px] font-mono p-3 rounded-2xl rounded-tl-none text-stone-450 animate-pulse flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  Aligning panel borders, drawing speed lines...
                </div>
              </div>
            </motion.div>
          )}

          <div ref={endOfChatRef} />
        </div>

        {/* Input Message Form Console */}
        <div className="border-t border-stone-850 p-4 bg-stone-900">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              required
              disabled={isLoading}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask ${activePersona.name} for tips, reviews, plot suggestions...`}
              className="flex-1 py-3 px-4 bg-stone-950 disabled:opacity-50 border border-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none rounded-xl text-xs text-stone-100 outline-none leading-none"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="p-3 bg-amber-500 hover:bg-amber-450 disabled:bg-stone-850 text-stone-950 disabled:text-stone-600 rounded-xl font-bold cursor-pointer transition-all active:scale-[0.98] border border-amber-400/25 flex items-center justify-center shrink-0"
              title="Submit message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
