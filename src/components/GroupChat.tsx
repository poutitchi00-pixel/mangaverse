import React, { useState, useEffect, useRef } from "react";
import { ChatMessage } from "../types";
import { 
  MessageSquare, Send, Users, Compass, 
  Sparkles, Shield, User, AlertCircle, RefreshCw,
  Hash, ArrowDown, HelpCircle, Gamepad2, Volume2
} from "lucide-react";

const AVATAR_PRESETS = [
  { emoji: "🦊", label: "Fox" },
  { emoji: "⚔️", label: "Sword" },
  { emoji: "⚡", label: "Lightning" },
  { emoji: "🍥", label: "Naruto" },
  { emoji: "🎌", label: "Manga" },
  { emoji: "🥋", label: "Karate" },
  { emoji: "🌸", label: "Sakura" },
  { emoji: "🍙", label: "Onigiri" },
  { emoji: "🦖", label: "Mata" },
  { emoji: "💀", label: "Death" },
  { emoji: "👑", label: "King" },
  { emoji: "✒️", label: "Pen" }
];

const ROOMS = [
  { id: "#general", name: "General Discussions", desc: "Introduce yourself, share recommendations, and discuss all things manga." },
  { id: "#shonen-hype", name: "Shonen Hype Room", desc: "Power scaling, hype battles, tournament arcs, and action series." },
  { id: "#theory-crafting", name: "Theory Crafting", desc: "Deep lore whisperers, plot prediction threads, and foreshadowing analysis." },
  { id: "#artist-corner", name: "Creator & Artist Corner", desc: "Tips on panels, ink techniques, hatching style, and storyboards." }
];

const QUICK_TEMPLATES = [
  "Have you seen the custom storyboards in the AI Creator? 🔥",
  "The diagonal split layouts look so dynamic! ✒️",
  "Who is your absolute favorite character of all time?",
  "Just added some amazing series to my shelf! 📚",
  "Who wins this fight? No power gaps!",
  "Is the anime adapt better than the original panels? Let's debate."
];

export default function GroupChat() {
  // User profile
  const [username, setUsername] = useState<string>(() => {
    try {
      return localStorage.getItem("mangaverse-chat-username") || "";
    } catch {
      return "";
    }
  });
  const [selectedAvatar, setSelectedAvatar] = useState<string>(() => {
    try {
      return localStorage.getItem("mangaverse-chat-avatar") || "🦊";
    } catch {
      return "🦊";
    }
  });
  const [profileSaved, setProfileSaved] = useState<boolean>(() => {
    try {
      return !!localStorage.getItem("mangaverse-chat-username");
    } catch {
      return false;
    }
  });

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeRoom, setActiveRoom] = useState<string>("#general");
  const [inputText, setInputText] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [activeUsersCount, setActiveUsersCount] = useState(7); // default cute dynamic count

  // Refs
  const socketRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const reconnectTimerRef = useRef<any>(null);

  // Connection Handler
  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
    };
  }, []);

  const connectWebSocket = () => {
    setConnectionStatus("connecting");
    if (socketRef.current) {
      socketRef.current.close();
    }

    try {
      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${wsProtocol}//${window.location.host}/ws/chat`;
      
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus("connected");
        setIsReconnecting(false);
      };

      ws.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          
          if (payload.type === "history") {
            setMessages(payload.data);
          } else if (payload.type === "message") {
            setMessages((prev) => {
              // Prevent duplication
              if (prev.some((m) => m.id === payload.data.id)) return prev;
              return [...prev, payload.data];
            });
          }
        } catch (err) {
          console.error("Failed to parse websocket message payload:", err);
        }
      };

      ws.onclose = () => {
        setConnectionStatus("disconnected");
        // Trigger incremental reconnection
        if (!isReconnecting) {
          setIsReconnecting(true);
          reconnectTimerRef.current = setTimeout(() => {
            connectWebSocket();
          }, 4000);
        }
      };

      ws.onerror = () => {
        setConnectionStatus("disconnected");
      };
    } catch (e) {
      console.error("Websocket creation failed:", e);
      setConnectionStatus("disconnected");
    }
  };

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeRoom]);

  // Adjust mock active count based on room
  useEffect(() => {
    const counts: Record<string, number> = {
      "#general": 11,
      "#shonen-hype": 14,
      "#theory-crafting": 8,
      "#artist-corner": 6
    };
    setActiveUsersCount(counts[activeRoom] || 5);
  }, [activeRoom]);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) return;

    try {
      localStorage.setItem("mangaverse-chat-username", trimmed);
      localStorage.setItem("mangaverse-chat-avatar", selectedAvatar);
    } catch (err) {
      console.error(err);
    }
    setUsername(trimmed);
    setProfileSaved(true);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || connectionStatus !== "connected" || !profileSaved) return;

    const payload = {
      type: "message",
      data: {
        sender: username,
        avatar: selectedAvatar,
        text: inputText.trim(),
        room: activeRoom
      }
    };

    socketRef.current?.send(JSON.stringify(payload));
    setInputText("");
  };

  const applyTemplate = (template: string) => {
    setInputText(template);
  };

  const filteredMessages = messages.filter((m) => m.room === activeRoom);

  return (
    <div className="bg-stone-950 border border-stone-850 rounded-3xl min-h-[620px] shadow-2xl flex flex-col md:flex-row overflow-hidden">
      
      {/* Rooms & Status Column */}
      <div className="w-full md:w-80 bg-stone-900/60 border-b md:border-b-0 md:border-r border-stone-850 p-5 flex flex-col gap-5 justify-between">
        <div className="flex flex-col gap-5">
          {/* Channel Header Info */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold font-mono tracking-wider text-amber-500 uppercase">
                Active Community Chat
              </span>
              
              {/* WS State HUD indicator */}
              <div className="flex items-center gap-1.5 bg-stone-950 px-2 py-0.5 rounded-lg border border-stone-800">
                <span className={`w-1.5 h-1.5 rounded-full ${
                  connectionStatus === "connected" 
                    ? "bg-emerald-450 bg-emerald-500 animate-pulse" 
                    : connectionStatus === "connecting" 
                    ? "bg-amber-400 animate-bounce" 
                    : "bg-rose-500"
                }`} />
                <span className="text-[8.5px] font-mono font-black text-stone-300 uppercase leading-none">
                  {connectionStatus}
                </span>
              </div>
            </div>
            <h2 className="text-sm font-black text-stone-100 tracking-tight mt-1 uppercase flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-amber-450 text-amber-500" />
              Mangaverse Hub
            </h2>
            <p className="text-[10.5px] text-stone-500 mt-0.5">
              Connect and chat instantly with other manga enthusiastics via secure port WebSocket.
            </p>
          </div>

          {/* Rooms List Selector */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[9.5px] font-mono font-extrabold uppercase tracking-widest text-stone-500 block mb-1">
              Select Room
            </span>
            <div className="flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-2 md:pb-0 scrollbar-none">
              {ROOMS.map((room) => {
                const isActive = room.id === activeRoom;
                return (
                  <button
                    key={room.id}
                    onClick={() => setActiveRoom(room.id)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-left border cursor-pointer select-none transition-all duration-200 shrink-0 md:shrink-1 ${
                      isActive 
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-500 font-bold" 
                        : "bg-stone-950 border-stone-900 text-stone-350 hover:bg-stone-850 hover:text-stone-100"
                    }`}
                  >
                    <Hash className={`w-4 h-4 shrink-0 ${isActive ? "text-amber-500" : "text-stone-550"}`} />
                    <div className="leading-tight">
                      <div className="text-[11.5px] font-bold uppercase tracking-wider">{room.id}</div>
                      <div className="hidden md:block text-[9px] text-stone-500 mt-0.5 font-normal truncate max-w-[210px]">
                        {room.name}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Current profile summary representation */}
        {profileSaved && (
          <div className="bg-stone-950 border border-stone-850/70 p-3 rounded-xl flex items-center justify-between gap-2.5 mt-4">
            <div className="flex items-center gap-2.5">
              <span className="text-xl leading-none select-none p-1.5 bg-stone-900 border border-stone-800 rounded-lg">
                {selectedAvatar}
              </span>
              <div className="overflow-hidden">
                <span className="text-[10.5px] font-black text-stone-200 font-mono tracking-tight block uppercase truncate max-w-[120px]">
                  {username}
                </span>
                <span className="text-[9px] text-stone-500">
                  Joined as Reader
                </span>
              </div>
            </div>
            <button
              onClick={() => setProfileSaved(false)}
              className="text-[9.5px] font-mono font-black uppercase text-stone-400 hover:text-amber-500 bg-stone-900 border border-stone-800 hover:border-amber-500/20 px-2 py-1 rounded cursor-pointer transition-colors"
            >
              Edit
            </button>
          </div>
        )}
      </div>

      {/* Main chat display body */}
      <div className="flex-1 flex flex-col p-5 justify-between">
        
        {/* If profile is not configured, show gorgeous Avatar and Nickname choice frame */}
        {!profileSaved ? (
          <div className="flex-1 flex flex-col items-center justify-center py-8 max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500 mb-4 animate-bounce">
              <User className="w-6 h-6" />
            </div>
            
            <h3 className="text-sm font-black text-stone-100 uppercase tracking-tight font-mono">
              Ready to Join the Group?
            </h3>
            <p className="text-xs text-stone-450 mt-1 mb-6 text-center leading-relaxed">
              Before jumping into the chatrooms, choose an avatar card and select a neat reader handle so others see you!
            </p>

            <form onSubmit={saveProfile} className="w-full flex flex-col gap-4">
              <div>
                <label className="text-[9.5px] font-mono font-bold uppercase tracking-widest text-stone-450 block mb-1.5">
                  Choose Username Alias
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={18}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. MangaNinja, HypeReader"
                    className="w-full py-2.5 pl-3 pr-10 bg-stone-900 border border-stone-800 rounded-xl focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none text-xs font-bold text-stone-100 uppercase tracking-wide leading-none"
                  />
                  <div className="absolute top-2.5 right-3 text-stone-550 select-none">
                    {username.length}/18
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9.5px] font-mono font-bold uppercase tracking-widest text-stone-450 block mb-1.5">
                  Select Manga Badge Avatar
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_PRESETS.map((preset) => {
                    const isPicked = preset.emoji === selectedAvatar;
                    return (
                      <button
                        type="button"
                        key={preset.emoji}
                        onClick={() => setSelectedAvatar(preset.emoji)}
                        className={`py-2 text-lg rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                          isPicked 
                            ? "bg-amber-500/10 border-amber-500/40 transform scale-110 shadow" 
                            : "bg-stone-900 border-stone-850 hover:bg-stone-800 hover:border-stone-750"
                        }`}
                        title={preset.label}
                      >
                        {preset.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-amber-500 hover:bg-amber-450 text-stone-950 font-black tracking-wider text-xs uppercase py-3 rounded-xl border border-amber-400/20 hover:border-amber-450 active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                ENTER THE CHATROOM
              </button>
            </form>
          </div>
        ) : (
          /* Profile is saved and setup, show beautiful live chat logs */
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {/* Room Info Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-stone-900 pb-3 mb-4 gap-2">
              <div className="flex items-center gap-2">
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 px-2 py-0.5 rounded-lg text-[9.5px] font-mono font-black uppercase tracking-wider">
                  Room: {activeRoom}
                </div>
                <span className="text-xs font-black text-stone-400">
                  {ROOMS.find((r) => r.id === activeRoom)?.name}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10.5px] font-mono font-bold text-stone-500 bg-stone-900 px-2 py-1 rounded-xl">
                <Users className="w-3.5 h-3.5 text-stone-500" />
                <span className="text-amber-500">{activeUsersCount}</span> readers online
              </div>
            </div>

            {/* Scrolling Chat messages lists view */}
            <div className="flex-1 overflow-y-auto px-1 py-2 mb-4 scrollbar-thin flex flex-col gap-3 max-h-[350px]">
              {filteredMessages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                  <MessageSquare className="w-8 h-8 text-stone-700 mb-2 stroke-1" />
                  <p className="text-xs text-stone-500 max-w-xs font-medium">
                    This room is currently empty. Be the primary fan to drop an evaluation! Say something to initialize the wave.
                  </p>
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isMe = msg.sender === username;
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex gap-2.5 max-w-[85%] ${isMe ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                    >
                      {/* Avatar */}
                      <span className="text-lg p-1 bg-stone-900/60 border border-stone-850 rounded-lg h-fit select-none shrink-0">
                        {msg.avatar || "👤"}
                      </span>

                      {/* Content block */}
                      <div>
                        <div className={`flex items-baseline gap-1.5 mb-0.5 ${isMe ? "justify-end flex-row-reverse" : ""}`}>
                          <span className="text-[10px] font-mono font-bold text-stone-200 uppercase tracking-tight">
                            {msg.sender}
                          </span>
                          <span className="text-[8.5px] font-mono text-stone-500">
                            {msg.timestamp}
                          </span>
                        </div>
                        <div className={`text-xs px-3 py-2 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                          isMe 
                            ? "bg-amber-500 text-stone-950 font-medium rounded-tr-none" 
                            : "bg-stone-900 border border-stone-800 text-stone-300 rounded-tl-none"
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Templates Suggestion Bar */}
            <div className="border-t border-stone-900/60 pt-3 mb-3">
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-stone-500 block mb-1.5 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Quick Fan Responses
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin select-none">
                {QUICK_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="px-2.5 py-1.5 text-[9.5px] font-mono font-medium rounded-lg text-stone-400 bg-stone-900 hover:bg-stone-850 hover:text-amber-500 border border-stone-850 shrink-0 cursor-pointer transition-colors"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Comment Input field Form */}
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                required
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={connectionStatus !== "connected"}
                placeholder={
                  connectionStatus === "connected" 
                    ? `Message ${activeRoom}...` 
                    : "Connecting to server WebSocket..."
                }
                className="flex-1 py-2.5 px-3.5 bg-stone-900 border border-stone-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 focus:outline-none rounded-xl text-xs text-stone-100 disabled:opacity-55 disabled:cursor-not-allowed leading-none"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || connectionStatus !== "connected"}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-450 disabled:bg-stone-850 text-stone-950 disabled:text-stone-600 rounded-xl font-bold cursor-pointer transition-all active:scale-[0.98] shrink-0 border border-amber-400/25 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
