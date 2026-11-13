import React from 'react';

interface MapataDragonArtProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'attack' | 'flying' | 'tail_raise' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const MapataDragonArt: React.FC<MapataDragonArtProps> = ({
  size = 'md',
  pose = 'idle',
  activeLeg = 'LEFT',
  isWalking = false,
  className = '',
}) => {
  const dimensions = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56',
  }[size];

  return (
    <div className={`relative inline-flex items-center justify-center transform-gpu transition-all duration-300 hover:scale-105 ${dimensions} ${className}`}>
      {/* Background Venom & Dark Shadow Aura */}
      <div className="absolute inset-0 rounded-full bg-purple-950/40 blur-xl opacity-60" />

      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_15px_30px_rgba(0,0,0,0.95)]"
      >
        <defs>
          <linearGradient id="mapata-body-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#71717a" />
            <stop offset="28%" stopColor="#27272a" />
            <stop offset="72%" stopColor="#121216" />
            <stop offset="100%" stopColor="#050507" />
          </linearGradient>

          <linearGradient id="mapata-wing-mem" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="55%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          <linearGradient id="mapata-rim-purple" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f3e8ff" />
            <stop offset="45%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="venom-glow-3d" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#e9d5ff" />
            <stop offset="65%" stopColor="#c084fc" />
            <stop offset="90%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#3b0764" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="mapata-white-eye-3d" cx="40%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#f4f4f5" />
            <stop offset="100%" stopColor="#d4d4d8" />
          </radialGradient>

          <pattern id="mapata-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#a1a1aa" strokeWidth="0.65" strokeOpacity="0.28" />
          </pattern>
        </defs>

        {/* Ground Contact Shadow */}
        <ellipse cx="118" cy="218" rx="68" ry="9" fill="#000000" opacity="0.85" />

        {/* Subtle Bioluminescent Venom Spores */}
        <g opacity="0.85">
          <circle cx="28" cy="96" r="2.4" fill="#c084fc" />
          <circle cx="48" cy="48" r="2" fill="#e9d5ff" />
          <circle cx="198" cy="64" r="2.5" fill="#c084fc" />
          <circle cx="72" cy="26" r="2.8" fill="#a855f7" />
        </g>

        {/* 3-Fingered Scalloped Bat-Dragon Wings */}
        <g className={pose === 'flying' ? 'scale-105 origin-center transition-transform duration-300' : ''}>
          {/* Left Wing */}
          <path
            d="M 110 120 L 66 54 L 4 38 Q 22 68 12 96 Q 36 88 52 108 Q 74 96 86 122 Q 98 112 108 134 Z"
            fill="url(#mapata-wing-mem)"
            stroke="#27272a"
            strokeWidth="3"
          />
          <path d="M 110 120 L 66 54 L 4 38" stroke="url(#mapata-rim-purple)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 66 54 L 12 96 M 66 54 L 52 108 M 66 54 L 86 122" stroke="#52525b" strokeWidth="2.2" />
          <polygon points="66,54 62,42 71,49" fill="#e9d5ff" />

          {/* Right Wing */}
          <path
            d="M 130 120 L 174 54 L 236 38 Q 218 68 228 96 Q 204 88 188 108 Q 166 96 154 122 Q 142 112 132 134 Z"
            fill="url(#mapata-wing-mem)"
            stroke="#27272a"
            strokeWidth="3"
          />
          <path d="M 130 120 L 174 54 L 236 38" stroke="url(#mapata-rim-purple)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 174 54 L 228 96 M 174 54 L 188 108 M 174 54 L 154 122" stroke="#52525b" strokeWidth="2.2" />
          <polygon points="174,54 178,42 169,49" fill="#e9d5ff" />
        </g>

        {/* Muscular Armored Obsidian Torso */}
        <path
          d="M 78 124 C 58 158, 66 208, 120 208 C 174 208, 182 158, 162 124 Q 120 112 78 124 Z"
          fill="url(#mapata-body-3d)"
          stroke="#3f3f46"
          strokeWidth="3.5"
        />
        <path
          d="M 78 124 C 58 158, 66 208, 120 208 C 174 208, 182 158, 162 124 Q 120 112 78 124 Z"
          fill="url(#mapata-scales-pat)"
        />

        {/* Digitigrade Muscular Legs & Sharp Talons */}
        <g id="mapata-3d-dragon-legs">
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-7, -10) rotate(-7 75 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 74 150 Q 48 174 62 204 Q 86 208 86 176 Z" fill="url(#mapata-body-3d)" stroke="#3f3f46" strokeWidth="2.8" />
            <path d="M 58 172 Q 70 180 66 196" stroke="url(#mapata-rim-purple)" strokeWidth="2.2" />
            <path d="M 48 203 Q 64 198 80 203 L 83 214 Q 58 220 44 212 Z" fill="#18181b" stroke="#09090b" strokeWidth="2.5" />
            <polygon points="43,210 31,216 47,216" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
            <polygon points="56,214 49,224 60,218" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
            <polygon points="69,214 67,224 75,216" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
          </g>

          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(7, -10) rotate(7 165 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 166 150 Q 192 174 178 204 Q 154 208 154 176 Z" fill="url(#mapata-body-3d)" stroke="#3f3f46" strokeWidth="2.8" />
            <path d="M 182 172 Q 170 180 174 196" stroke="url(#mapata-rim-purple)" strokeWidth="2.2" />
            <path d="M 192 203 Q 176 198 160 203 L 157 214 Q 182 220 196 212 Z" fill="#18181b" stroke="#09090b" strokeWidth="2.5" />
            <polygon points="197,210 209,216 193,216" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
            <polygon points="184,214 191,224 180,218" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
            <polygon points="171,214 173,224 165,216" fill="#e9d5ff" stroke="#27272a" strokeWidth="1.2" />
          </g>
        </g>

        {/* Armored Chest Plates & Purple Venom Veins */}
        <path d="M 96 138 Q 120 150 144 138 M 92 158 Q 120 170 148 158 M 96 178 Q 120 190 144 178" stroke="#71717a" strokeWidth="2.2" strokeOpacity="0.65" />
        <path d="M 120 130 L 120 196 M 102 146 L 120 162 M 138 146 L 120 162" stroke="#c084fc" strokeWidth="2.2" strokeOpacity="0.85" />

        {/* Armored Segmented Scorpion Tail Arching Overhead */}
        <path
          d="M 156 178 Q 224 162 212 92 Q 200 32 140 24 Q 112 20 98 36"
          stroke="url(#mapata-body-3d)"
          strokeWidth="15"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 156 178 Q 224 162 212 92 Q 200 32 140 24 Q 112 20 98 36"
          stroke="url(#mapata-rim-purple)"
          strokeWidth="2.8"
          fill="none"
        />
        <path d="M 176 156 L 194 166 M 205 122 L 218 112 M 184 52 L 194 38 M 130 24 L 132 36" stroke="#d8b4fe" strokeWidth="3" />

        {/* Venom Bulb & Curved Scorpion Stinger (Bodec) */}
        <circle cx="96" cy="36" r="14" fill="url(#venom-glow-3d)" />
        <path d="M 100 35 Q 84 30 74 44 Q 88 42 98 40 Z" fill="#f3e8ff" stroke="#7e22ce" strokeWidth="2" />
        <circle cx="74" cy="48" r="2.6" fill="#f5d0fe" />

        {/* Sinuous Muscular Neck & Dorsal Spikes */}
        <path
          d="M 102 130 Q 90 80 106 54 C 126 54, 136 82, 134 130 Z"
          fill="url(#mapata-body-3d)"
          stroke="#3f3f46"
          strokeWidth="3.5"
        />
        <g fill="#7e22ce" stroke="#e9d5ff" strokeWidth="1.2">
          <polygon points="97,66 84,60 95,75" />
          <polygon points="94,88 80,82 92,98" />
          <polygon points="95,110 81,105 93,120" />
        </g>

        {/* Sculpted Angular Dragon Head & Open Fanged Jaw */}
        <g>
          {/* Lower Jaw */}
          <path
            d="M 96 72 L 62 77 L 70 84 L 118 80 Z"
            fill="#18181b"
            stroke="#52525b"
            strokeWidth="2.5"
          />
          {/* Razor Fangs */}
          <polygon points="68,71 71,78 75,71" fill="#f4f4f5" />
          <polygon points="79,72 82,78 86,72" fill="#f4f4f5" />

          {/* Angular Upper Skull & Brow Crest */}
          <path
            d="M 106 48 L 80 54 L 54 66 L 62 73 L 106 72 L 132 62 Z"
            fill="url(#mapata-body-3d)"
            stroke="#71717a"
            strokeWidth="3"
          />
          <path d="M 88 57 L 58 67" stroke="#c084fc" strokeWidth="1.8" strokeOpacity="0.8" />

          {/* Swept Obsidian Horns */}
          <path d="M 118 52 Q 158 26 178 14 Q 146 38 126 56 Z" fill="#09090b" stroke="#e9d5ff" strokeWidth="2.2" />
          <path d="M 110 50 Q 142 22 158 10 Q 134 32 118 52 Z" fill="#18181b" stroke="#a855f7" strokeWidth="1.8" />
          <polygon points="122,68 139,76 125,62" fill="#27272a" stroke="#c084fc" strokeWidth="1.5" />

          {/* Iconic Piercing White Almond Eye + Slit Pupil */}
          <circle cx="96" cy="61" r="15" fill="#ffffff" opacity="0.28" />
          <path
            d="M 84 62 Q 96 53 108 60 Q 98 69 84 62 Z"
            fill="url(#mapata-white-eye-3d)"
            stroke="#000000"
            strokeWidth="2.2"
          />
          <ellipse cx="96" cy="61" rx="2" ry="5.2" fill="#000000" />
          <circle cx="94" cy="59" r="1.8" fill="#ffffff" />
        </g>
      </svg>
    </div>
  );
};
