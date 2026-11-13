import React from 'react';

interface OhnivakDragonArtProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'breathe_fire' | 'flying' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const OhnivakDragonArt: React.FC<OhnivakDragonArtProps> = ({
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
      {/* Background Thermal Heatwave Aura */}
      <div className="absolute inset-0 rounded-full bg-orange-600/30 blur-xl opacity-70 animate-pulse" />

      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_15px_30px_rgba(239,68,68,0.7)]"
      >
        <defs>
          <linearGradient id="ohnivak-body-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="25%" stopColor="#dc2626" />
            <stop offset="68%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          <linearGradient id="ohnivak-wing-mem" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="60%" stopColor="#7f1d1d" />
            <stop offset="100%" stopColor="#2a0606" />
          </linearGradient>

          <linearGradient id="ohnivak-rim-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fef08a" />
            <stop offset="70%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>

          <radialGradient id="magma-chest-3d" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="85%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="ohnivak-eye-3d" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#facc15" />
            <stop offset="85%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>

          <linearGradient id="porcelain-horn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f1f5f9" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>

          <pattern id="ohnivak-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#fee2e2" strokeWidth="0.65" strokeOpacity="0.28" />
          </pattern>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="120" cy="218" rx="68" ry="9" fill="#000000" opacity="0.82" />

        {/* Subtle Fire Embers */}
        <g opacity="0.9">
          <circle cx="24" cy="112" r="2.4" fill="#fef08a" />
          <circle cx="44" cy="40" r="2.2" fill="#f97316" />
          <circle cx="206" cy="54" r="2.8" fill="#fef08a" />
          <circle cx="164" cy="24" r="2" fill="#fde047" />
        </g>

        {/* 3-Fingered Scalloped Flame Dragon Wings */}
        <g className={pose === 'flying' ? 'scale-105 origin-center transition-transform duration-300' : ''}>
          <path
            d="M 110 120 L 66 50 L 4 32 Q 24 64 12 94 Q 36 84 52 106 Q 74 94 86 122 Q 98 112 108 134 Z"
            fill="url(#ohnivak-wing-mem)"
            stroke="#7f1d1d"
            strokeWidth="3"
          />
          <path d="M 110 120 L 66 50 L 4 32" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 66 50 L 12 94 M 66 50 L 52 106 M 66 50 L 86 122" stroke="#fca5a5" strokeWidth="1.8" strokeOpacity="0.7" />
          <polygon points="66,50 61,38 71,45" fill="url(#porcelain-horn)" />

          <path
            d="M 130 120 L 174 50 L 236 32 Q 216 64 228 94 Q 204 84 188 106 Q 166 94 154 122 Q 142 112 132 134 Z"
            fill="url(#ohnivak-wing-mem)"
            stroke="#7f1d1d"
            strokeWidth="3"
          />
          <path d="M 130 120 L 174 50 L 236 32" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 174 50 L 228 94 M 174 50 L 188 106 M 174 50 L 154 122" stroke="#fca5a5" strokeWidth="1.8" strokeOpacity="0.7" />
          <polygon points="174,50 179,38 169,45" fill="url(#porcelain-horn)" />
        </g>

        {/* Muscular Crimson Tail Ending in Lobed Oak Leaf (Dubový list) */}
        <path
          d="M 152 194 Q 198 206 216 174"
          stroke="url(#ohnivak-body-3d)"
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M 213 176 Q 222 162 216 154 Q 228 152 227 142 Q 237 144 236 132 Q 223 136 219 144 Q 210 144 209 156 Q 198 158 204 170 Z"
          fill="url(#porcelain-horn)"
          stroke="#ea580c"
          strokeWidth="2"
        />

        {/* Muscular Crimson Body */}
        <path
          d="M 78 124 C 58 158, 66 208, 120 208 C 174 208, 182 158, 162 124 Q 120 112 78 124 Z"
          fill="url(#ohnivak-body-3d)"
          stroke="#7f1d1d"
          strokeWidth="3.5"
        />
        <path
          d="M 78 124 C 58 158, 66 208, 120 208 C 174 208, 182 158, 162 124 Q 120 112 78 124 Z"
          fill="url(#ohnivak-scales-pat)"
        />

        {/* Powerful Dragon Legs & Porcelain Talons */}
        <g id="ohnivak-3d-dragon-legs">
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-7, -10) rotate(-7 75 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 74 150 Q 48 174 62 204 Q 86 208 86 176 Z" fill="url(#ohnivak-body-3d)" stroke="#7f1d1d" strokeWidth="2.8" />
            <path d="M 58 172 Q 70 180 66 196" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.2" />
            <path d="M 48 203 Q 64 198 80 203 L 83 214 Q 58 220 44 212 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.5" />
            <polygon points="43,210 31,216 47,216" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
            <polygon points="56,214 49,224 60,218" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
            <polygon points="69,214 67,224 75,216" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
          </g>

          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(7, -10) rotate(7 165 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 166 150 Q 192 174 178 204 Q 154 208 154 176 Z" fill="url(#ohnivak-body-3d)" stroke="#7f1d1d" strokeWidth="2.8" />
            <path d="M 182 172 Q 170 180 174 196" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.2" />
            <path d="M 192 203 Q 176 198 160 203 L 157 214 Q 182 220 196 212 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.5" />
            <polygon points="197,210 209,216 193,216" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
            <polygon points="184,214 191,224 180,218" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
            <polygon points="171,214 173,224 165,216" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.2" />
          </g>
        </g>

        {/* Molten Magma Core & Lava Chest Seams */}
        <ellipse cx="120" cy="154" rx="34" ry="26" fill="url(#magma-chest-3d)" opacity="0.9" />
        <path d="M 120 130 L 120 184 M 100 154 L 140 154 M 108 140 L 132 168" stroke="#fef08a" strokeWidth="2.2" strokeOpacity="0.9" />

        {/* Muscular Neck & Porcelain White Dorsal Crest Spines */}
        <path
          d="M 102 130 Q 90 80 106 50 C 126 50, 136 80, 134 130 Z"
          fill="url(#ohnivak-body-3d)"
          stroke="#7f1d1d"
          strokeWidth="3.5"
        />
        <g fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.6">
          <polygon points="99,56 84,48 97,66" />
          <polygon points="96,76 80,68 94,86" />
          <polygon points="94,96 78,88 92,106" />
          <polygon points="96,116 80,110 94,126" />
        </g>

        {/* Sculpted Angular Dragon Head & Open Fanged Jaw */}
        <g>
          {/* Lower Jaw */}
          <path d="M 96 68 L 58 74 L 68 82 L 118 76 Z" fill="#7f1d1d" stroke="#450a0a" strokeWidth="2.5" />
          <polygon points="66,68 69,75 73,68" fill="#ffffff" />
          <polygon points="78,69 81,75 85,69" fill="#ffffff" />

          {/* Angular Upper Skull */}
          <path
            d="M 106 44 L 80 50 L 52 62 L 60 70 L 106 68 L 132 58 Z"
            fill="url(#ohnivak-body-3d)"
            stroke="#7f1d1d"
            strokeWidth="3"
          />

          {/* Porcelain White Crown Horns */}
          <path d="M 118 48 Q 158 22 178 10 Q 146 34 126 52 Z" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="2.2" />
          <path d="M 110 46 Q 142 18 158 6 Q 134 28 118 48 Z" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.8" />
          <polygon points="122,64 139,72 125,58" fill="url(#porcelain-horn)" stroke="#450a0a" strokeWidth="1.4" />

          {/* Fierce Blazing Dragon Eye */}
          <circle cx="96" cy="57" r="14" fill="#fef08a" opacity="0.3" />
          <path
            d="M 84 58 Q 96 49 108 56 Q 98 65 84 58 Z"
            fill="url(#ohnivak-eye-3d)"
            stroke="#000000"
            strokeWidth="2"
          />
          <ellipse cx="96" cy="57" rx="2" ry="5" fill="#000000" />
          <circle cx="94" cy="55" r="1.8" fill="#ffffff" />

          {/* Fire Breath Stream */}
          {(pose === 'breathe_fire' || pose === 'idle') && (
            <g>
              <path d="M 54 66 Q 16 54 -6 76 Q 20 96 60 72 Z" fill="url(#magma-chest-3d)" opacity="0.92" />
              <circle cx="12" cy="65" r="3" fill="#ffffff" />
              <circle cx="-2" cy="78" r="2.5" fill="#fef08a" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
