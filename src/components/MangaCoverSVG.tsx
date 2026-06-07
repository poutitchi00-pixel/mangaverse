import React from "react";

interface MangaCoverProps {
  id: string;
  title: string;
  className?: string;
  coverUrl?: string;
}

export default function MangaCoverSVG({ id, title, className = "w-full h-full", coverUrl }: MangaCoverProps) {
  // If a valid HTTP cover URL is specified, render the image representation directly
  if (coverUrl && (coverUrl.startsWith("http://") || coverUrl.startsWith("https://"))) {
    return (
      <img 
        src={coverUrl} 
        alt={title} 
        className={`${className} object-cover`}
        referrerPolicy="no-referrer"
      />
    );
  }

  // Return different hand-crafted SVGs depending on manga ID
  switch (id) {
    case "blade-of-wind":
      return (
        <svg className={`${className} bg-stone-900`} viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Gradients */}
          <defs>
            <linearGradient id="blade-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
            <pattern id="samurai-grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <line x1="0" y1="10" x2="10" y2="0" stroke="rgba(217, 119, 6, 0.15)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="200" height="280" fill="url(#blade-grad)" />
          <rect width="200" height="280" fill="url(#samurai-grid)" />
          
          {/* Rising Sun Graphic */}
          <circle cx="100" cy="110" r="55" fill="#ef4444" fillOpacity="0.25" />
          <circle cx="100" cy="110" r="40" fill="#ef4444" fillOpacity="0.4" />
          
          {/* Stylized Mountain */}
          <path d="M20 280 L100 130 L180 280 Z" fill="#1c1917" />
          <path d="M100 130 L115 160 L108 175 L125 195 L95 240 Z" fill="#292524" />
          
          {/* Wind swooshes */}
          <path d="M10 90 Q100 50 190 70" stroke="white" strokeWidth="1" strokeDasharray="5 3" opacity="0.6" />
          <path d="M20 100 Q105 75 180 115" stroke="white" strokeWidth="2" strokeDasharray="10 5" opacity="0.75" />
          <path d="M5 210 Q90 195 195 180" stroke="white" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.5" />

          {/* Dragon outline shadow */}
          <path d="M 60 70 C 80 50, 120 50, 140 70 C 160 90, 160 130, 130 140" stroke="#f59e0b" strokeWidth="1" strokeLinecap="round" strokeDasharray="4 4" opacity="0.4" />

          {/* Katana Sword */}
          <line x1="40" y1="240" x2="160" y2="80" stroke="#f1f5f9" strokeWidth="4" strokeLinecap="round" />
          <line x1="40" y1="240" x2="160" y2="80" stroke="#cbd5e1" strokeWidth="1" />
          {/* Sword guard and hilt */}
          <line x1="55" y1="220" x2="40" y2="225" stroke="#f59e0b" strokeWidth="5" />
          <line x1="52" y1="223" x2="33" y2="249" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          
          {/* Title script */}
          <rect x="15" y="15" width="26" height="110" rx="2" fill="black" fillOpacity="0.8" />
          <text x="28" y="32" fill="#f59e0b" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">風</text>
          <text x="28" y="47" fill="#f59e0b" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">竜</text>
          <text x="28" y="62" fill="#fff" fontSize="8" fontWeight="medium" textAnchor="middle" fontFamily="serif">の</text>
          <text x="28" y="77" fill="#fff" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">刃</text>
          <text x="28" y="95" fill="#f8fafc" fontSize="4.5" textAnchor="middle" fontFamily="sans-serif">VOL.1</text>
        </svg>
      );
    case "neo-kyoto":
      return (
        <svg className={`${className} bg-slate-950`} viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cyber-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
            <pattern id="cyber-grid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(139, 92, 246, 0.2)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="200" height="280" fill="url(#cyber-grad)" />
          <rect width="200" height="280" fill="url(#cyber-grid)" />

          {/* Glowing cyberpunk stripes */}
          <line x1="0" y1="180" x2="200" y2="140" stroke="#f43f5e" strokeWidth="1" opacity="0.6" />
          <line x1="0" y1="200" x2="200" y2="155" stroke="#ec4899" strokeWidth="2" opacity="0.8" />
          <line x1="0" y1="210" x2="200" y2="165" stroke="#06b6d4" strokeWidth="1" opacity="0.7" />

          {/* Futuristic Hologram Geisha outline / Cyber tower */}
          <rect x="110" y="40" width="60" height="180" fill="#030712" rx="4" opacity="0.7" stroke="#8b5cf6" strokeWidth="1" />
          <line x1="120" y1="40" x2="120" y2="220" stroke="#06b6d4" strokeWidth="0.5" strokeDasharray="3 3"/>
          <line x1="140" y1="40" x2="140" y2="220" stroke="#8b5cf6" strokeWidth="0.5" strokeDasharray="3 3"/>
          
          {/* Cybernetic details */}
          <circle cx="60" cy="130" r="25" stroke="#ec4899" strokeWidth="1.5" strokeDasharray="10 5" />
          <circle cx="60" cy="130" r="18" stroke="#06b6d4" strokeWidth="1" />
          <line x1="60" y1="105" x2="60" y2="155" stroke="#06b6d4" strokeWidth="0.5" />
          <line x1="35" y1="130" x2="85" y2="130" stroke="#06b6d4" strokeWidth="0.5" />

          {/* Custom title overlay */}
          <rect x="15" y="15" width="28" height="100" rx="3" fill="#ec4899" />
          <text x="29" y="32" fill="#fff" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">ネ</text>
          <text x="29" y="46" fill="#fff" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">オ</text>
          <text x="29" y="60" fill="#000" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">京</text>
          <text x="29" y="74" fill="#000" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">都</text>
          <rect x="19" y="85" width="20" height="2" fill="#fff" />
          <text x="29" y="99" fill="#fff" fontSize="5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">O.D.</text>
        </svg>
      );
    case "love-4th-floor":
      return (
        <svg className={`${className} bg-stone-900`} viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="love-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fda4af" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
          </defs>
          <rect width="200" height="280" fill="url(#love-grad)" />

          {/* Rain lines */}
          <line x1="10" y1="-10" x2="-20" y2="290" stroke="white" strokeWidth="1" opacity="0.3" />
          <line x1="50" y1="-10" x2="20" y2="290" stroke="white" strokeWidth="0.5" opacity="0.25" />
          <line x1="90" y1="-10" x2="60" y2="290" stroke="white" strokeWidth="1.2" opacity="0.4" />
          <line x1="140" y1="-10" x2="110" y2="290" stroke="white" strokeWidth="0.8" opacity="0.2" />
          <line x1="180" y1="-10" x2="150" y2="290" stroke="white" strokeWidth="1" opacity="0.35" />

          {/* Apartment Stairwell Silhouette */}
          <path d="M 0 220 L 70 220 L 70 280" stroke="#4c0519" strokeWidth="6" />
          <path d="M 70 170 L 140 170 L 140 280" stroke="#4c0519" strokeWidth="6" />
          <line x1="0" y1="220" x2="140" y2="120" stroke="#4c0519" strokeWidth="4" />
          <line x1="0" y1="210" x2="140" y2="110" stroke="#4c0519" strokeWidth="1" />

          {/* Yellow Umbrella */}
          <path d="M 110 240 Q 140 200 170 240 Z" fill="#eab308" stroke="#854d0e" strokeWidth="1" />
          <line x1="140" y1="240" x2="140" y2="265" stroke="#4c0519" strokeWidth="2" strokeLinecap="round" />
          <path d="M 137 265 Q 140 269 143 265" fill="none" stroke="#4c0519" strokeWidth="2" />

          {/* Tiny drifting hearts */}
          <path d="M160 80 Q165 72 170 80 T180 80 Q180 90 170 95 L170 95 Q160 90 160 80" fill="white" opacity="0.8" transform="scale(0.6) translate(80, 50)" />
          <path d="M160 80 Q165 72 170 80 T180 80 Q180 90 170 95 L170 95 Q160 90 160 80" fill="white" opacity="0.6" transform="scale(0.4) translate(180, 160) rotate(15)" />

          {/* Title label */}
          <rect x="15" y="15" width="28" height="100" rx="3" fill="#1e1b4b" />
          <text x="29" y="32" fill="#fda4af" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">4</text>
          <text x="29" y="46" fill="#fda4af" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">階</text>
          <text x="29" y="60" fill="#fff" fontSize="8" fontWeight="medium" textAnchor="middle" fontFamily="sans-serif">の</text>
          <text x="29" y="74" fill="#fff" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">君</text>
          <text x="29" y="88" fill="#fda4af" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">へ</text>
          <text x="29" y="103" fill="#fff" fontSize="4.5" textAnchor="middle" fontFamily="sans-serif">V.01</text>
        </svg>
      );
    case "shadow-void":
      return (
        <svg className={`${className} bg-zinc-950`} viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="void-grad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="50%" stopColor="#18181b" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="200" height="280" fill="url(#void-grad)" />

          {/* Eyes in the dark */}
          <path d="M 40 120 Q 50 110 60 120 Q 50 125 40 120 Z" fill="#fff" opacity="0.3" />
          <circle cx="50" cy="118" r="2" fill="#ef4444" />

          <path d="M 130 90 Q 140 80 150 90 Q 140 95 130 90 Z" fill="#fff" opacity="0.8" />
          <circle cx="140" cy="88" r="2.5" fill="#a855f7" />

          {/* Shadow Cat Monster silhouette */}
          <path d="M 60 280 Q 55 240 70 200 Q 80 180 85 160 Q 82 145 75 140 Q 85 138 90 148 Q 95 130 98 120 Q 102 130 105 146 Q 112 138 118 141 Q 112 148 108 160 Q 110 185 125 210 Q 135 240 130 280 Z" fill="black" stroke="#a855f7" strokeWidth="1" />
          
          {/* Swirling mystical clock gear */}
          <circle cx="100" cy="70" r="30" stroke="#f59e0b" strokeWidth="0.75" strokeDasharray="2 4" opacity="0.5" />
          <circle cx="100" cy="70" r="25" stroke="#f59e0b" strokeWidth="1" opacity="0.3" />
          <line x1="100" y1="45" x2="100" y2="95" stroke="#f59e0b" strokeWidth="0.5" opacity="0.4" />
          <line x1="75" y1="70" x2="125" y2="70" stroke="#f59e0b" strokeWidth="0.5" opacity="0.4" />

          {/* Floating symbols */}
          <text x="160" y="150" fill="#a855f7" fontSize="12" opacity="0.4" fontFamily="serif">☠</text>
          <text x="35" y="210" fill="#a855f7" fontSize="10" opacity="0.3" fontFamily="serif">🔮</text>

          {/* Title jacket */}
          <rect x="15" y="15" width="28" height="100" rx="3" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
          <text x="29" y="32" fill="#e4e4e7" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">虚</text>
          <text x="29" y="46" fill="#e4e4e7" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">無</text>
          <text x="29" y="60" fill="#a855f7" fontSize="8" fontWeight="medium" textAnchor="middle" fontFamily="serif">の</text>
          <text x="29" y="74" fill="#a855f7" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="serif">影</text>
          <text x="29" y="94" fill="#71717a" fontSize="5" textAnchor="middle" fontFamily="sans-serif">EP.1</text>
        </svg>
      );
    default:
      // Generic Custom AI Generated Manga Jacket!
      return (
        <svg className={`${className} bg-stone-950`} viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ai-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
            <pattern id="dot-screen" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.5" fill="rgba(255, 255, 255, 0.15)" />
            </pattern>
          </defs>
          <rect width="200" height="280" fill="url(#ai-grad)" />
          <rect width="200" height="280" fill="url(#dot-screen)" />

          {/* Magic sparkling stars / particles */}
          <polygon points="100,50 102,58 110,60 102,62 100,70 98,62 90,60 98,58" fill="white" opacity="0.9" />
          <polygon points="50,140 51,145 56,146 51,147 50,152 49,147 44,146 49,145" fill="white" opacity="0.75" />
          <polygon points="150,180 151,185 156,186 151,187 150,192 149,187 144,186 149,185" fill="white" opacity="0.8" />

          {/* Futuristic Spark / Matrix Wave */}
          <path d="M 20 220 C 60 180, 140 260, 180 200" stroke="white" strokeWidth="2" strokeDasharray="4 4" opacity="0.6" />

          {/* Robotic AI interface or book crown */}
          <circle cx="100" cy="120" r="30" stroke="white" strokeWidth="1.5" opacity="0.7" />
          <path d="M85 120 L115 120" stroke="white" strokeWidth="1" opacity="0.6"/>
          <path d="M100 105 L100 135" stroke="white" strokeWidth="1" opacity="0.6"/>

          {/* Dynamic AI stamp */}
          <rect x="25" y="240" width="150" height="24" rx="12" fill="black" fillOpacity="0.7" stroke="#38bdf8" strokeWidth="1" />
          <text x="100" y="255" fill="#38bdf8" fontSize="8" fontWeight="bold" textAnchor="middle" letterSpacing="1" fontFamily="sans-serif">GEN-AI CREATOR</text>

          {/* Title label inside white banner */}
          <rect x="15" y="15" width="28" height="90" rx="3" fill="white" />
          <text x="29" y="32" fill="#000" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">創</text>
          <text x="29" y="46" fill="#000" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">造</text>
          <text x="29" y="60" fill="#3b82f6" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">編</text>
          <text x="29" y="74" fill="#3b82f6" fontSize="8" fontWeight="black" textAnchor="middle" fontFamily="sans-serif">章</text>
          <text x="29" y="91" fill="#ec4899" fontSize="5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">AI.CH</text>
        </svg>
      );
  }
}
