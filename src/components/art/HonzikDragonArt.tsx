import React from 'react';

interface HonzikDragonArtProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'neck_extend' | 'roar' | 'flying' | 'dead' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const HonzikDragonArt: React.FC<HonzikDragonArtProps> = ({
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
      {/* Background Emerald Forest Aura */}
      <div className="absolute inset-0 rounded-full bg-emerald-600/25 blur-xl opacity-60" />

      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_15px_30px_rgba(5,46,22,0.9)]"
      >
        <defs>
          <linearGradient id="honzik-scales-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="28%" stopColor="#22c55e" />
            <stop offset="68%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>

          <linearGradient id="honzik-wing-mem" x1="0.5" y1="0" x2="0.5" y2="1">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="60%" stopColor="#065f46" />
            <stop offset="100%" stopColor="#022c22" />
          </linearGradient>

          <linearGradient id="honzik-rim-emerald" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#bbf7d0" />
            <stop offset="75%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="honzik-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0fdf4" />
            <stop offset="40%" stopColor="#bbf7d0" />
            <stop offset="78%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>

          <radialGradient id="honzik-eye-3d" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#fde047" />
            <stop offset="85%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </radialGradient>

          <pattern id="honzik-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#bbf7d0" strokeWidth="0.6" strokeOpacity="0.28" />
          </pattern>
        </defs>

        <ellipse cx="120" cy="222" rx="70" ry="9" fill="#000000" opacity="0.82" />

        {/* Forest Bio Particles */}
        <g opacity="0.85">
          <circle cx="22" cy="100" r="2.4" fill="#86efac" />
          <circle cx="38" cy="44" r="2" fill="#bbf7d0" />
          <circle cx="215" cy="70" r="2.8" fill="#4ade80" />
          <circle cx="155" cy="18" r="2" fill="#fde047" />
        </g>

        {/* 3-Fingered Scalloped Forest Dragon Wings */}
        <g className={pose === 'flying' ? 'scale-105 origin-center transition-transform duration-300' : ''}>
          <path
            d="M 110 128 L 62 54 L 6 38 Q 24 68 14 98 Q 38 88 54 110 Q 74 98 86 126 Q 98 118 106 140 Z"
            fill="url(#honzik-wing-mem)"
            stroke="#052e16"
            strokeWidth="3"
          />
          <path d="M 110 128 L 62 54 L 6 38" stroke="url(#honzik-rim-emerald)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 62 54 L 14 98 M 62 54 L 54 110 M 62 54 L 86 126" stroke="#86efac" strokeWidth="1.8" strokeOpacity="0.65" />
          <polygon points="62,54 57,42 67,49" fill="#f0fdf4" />

          <path
            d="M 130 128 L 178 54 L 234 38 Q 216 68 226 98 Q 202 88 186 110 Q 166 98 154 126 Q 142 118 134 140 Z"
            fill="url(#honzik-wing-mem)"
            stroke="#052e16"
            strokeWidth="3"
          />
          <path d="M 130 128 L 178 54 L 234 38" stroke="url(#honzik-rim-emerald)" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M 178 54 L 226 98 M 178 54 L 186 110 M 178 54 L 154 126" stroke="#86efac" strokeWidth="1.8" strokeOpacity="0.65" />
          <polygon points="178,54 183,42 173,49" fill="#f0fdf4" />
        </g>

        {/* Muscular Emerald Body */}
        <path
          d="M 80 138 C 60 176, 68 218, 120 218 C 172 218, 180 176, 160 138 Q 120 126 80 138 Z"
          fill="url(#honzik-scales-3d)"
          stroke="#052e16"
          strokeWidth="3.5"
        />
        <path
          d="M 80 138 C 60 176, 68 218, 120 218 C 172 218, 180 176, 160 138 Q 120 126 80 138 Z"
          fill="url(#honzik-scales-pat)"
        />

        {/* Dragon Legs & Claws */}
        <g id="honzik-3d-dragon-legs">
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-7, -10) rotate(-7 80 180)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 76 160 Q 50 180 64 210 Q 88 214 88 184 Z" fill="url(#honzik-scales-3d)" stroke="#052e16" strokeWidth="2.8" />
            <path d="M 60 178 Q 72 186 68 200" stroke="url(#honzik-rim-emerald)" strokeWidth="2.2" />
            <path d="M 50 208 Q 66 204 82 208 L 85 218 Q 60 224 46 216 Z" fill="#15803d" stroke="#052e16" strokeWidth="2.5" />
            <polygon points="45,214 34,220 49,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
            <polygon points="58,218 51,227 62,222" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
            <polygon points="71,218 69,227 77,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
          </g>

          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(7, -10) rotate(7 160 180)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 164 160 Q 190 180 176 210 Q 152 214 152 184 Z" fill="url(#honzik-scales-3d)" stroke="#052e16" strokeWidth="2.8" />
            <path d="M 180 178 Q 168 186 172 200" stroke="url(#honzik-rim-emerald)" strokeWidth="2.2" />
            <path d="M 190 208 Q 174 204 158 208 L 155 218 Q 180 224 194 216 Z" fill="#15803d" stroke="#052e16" strokeWidth="2.5" />
            <polygon points="195,214 206,220 191,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
            <polygon points="182,218 189,227 178,222" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
            <polygon points="169,218 171,227 163,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.2" />
          </g>
        </g>

        {/* Jade Underbelly Armor Scutes */}
        <path
          d="M 98 148 Q 120 158 142 148 Q 138 208 120 214 Q 102 208 98 148 Z"
          fill="url(#honzik-belly)"
          stroke="#15803d"
          strokeWidth="2.2"
        />
        <path d="M 100 164 Q 120 171 140 164 M 102 180 Q 120 187 138 180 M 106 196 Q 120 202 134 196" stroke="#166534" strokeWidth="2" />

        {/* Sweeping Serpent Tail */}
        <path d="M 154 198 Q 206 232 232 208 Q 214 186 160 180 Z" fill="url(#honzik-scales-3d)" stroke="#052e16" strokeWidth="3.2" />
        <path d="M 160 180 Q 214 186 232 208" stroke="url(#honzik-rim-emerald)" strokeWidth="2.6" fill="none" />

        {/* Longest Serpentine Dragon Neck */}
        {pose === 'neck_extend' ? (
          <path d="M 110 140 Q 86 55 104 12 C 126 12, 136 55, 130 140 Z" fill="url(#honzik-scales-3d)" stroke="#052e16" strokeWidth="3.5" />
        ) : (
          <path d="M 110 140 Q 94 74 110 42 C 128 42, 136 74, 130 140 Z" fill="url(#honzik-scales-3d)" stroke="#052e16" strokeWidth="3.5" />
        )}
        <path d="M 101 130 Q 89 75 104 42" stroke="url(#honzik-rim-emerald)" strokeWidth="3" />

        {/* Neck Osteoderm Crest Fins */}
        <g fill="#f0fdf4" stroke="#14532d" strokeWidth="1.6">
          <polygon points="103,52 87,46 101,62" />
          <polygon points="99,76 83,70 97,86" />
          <polygon points="99,100 83,94 97,110" />
          <polygon points="102,122 86,116 100,132" />
        </g>

        {/* Sculpted Angular Forest Dragon Head */}
        <g transform={pose === 'neck_extend' ? 'translate(-8, -32)' : 'translate(-2, -6)'}>
          <path d="M 96 66 L 58 72 L 68 80 L 118 74 Z" fill="#14532d" stroke="#052e16" strokeWidth="2.5" />
          <polygon points="66,66 69,73 73,66" fill="#f0fdf4" />
          <polygon points="78,67 81,73 85,67" fill="#f0fdf4" />

          <path
            d="M 106 42 L 80 48 L 52 60 L 60 68 L 106 66 L 132 56 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="3"
          />

          {/* Regal Swept Jade Horns */}
          <path d="M 118 46 Q 156 18 174 6 Q 144 30 126 50 Z" fill="#bbf7d0" stroke="#052e16" strokeWidth="2.2" />
          <path d="M 110 44 Q 140 14 154 4 Q 132 26 118 46 Z" fill="#86efac" stroke="#052e16" strokeWidth="1.8" />
          <polygon points="122,62 139,70 125,56" fill="#bbf7d0" stroke="#052e16" strokeWidth="1.4" />

          {/* Golden Dragon Eye */}
          <circle cx="96" cy="55" r="14" fill="#fde047" opacity="0.3" />
          <path
            d="M 84 56 Q 96 47 108 54 Q 98 63 84 56 Z"
            fill="url(#honzik-eye-3d)"
            stroke="#000000"
            strokeWidth="2"
          />
          <ellipse cx="96" cy="55" rx="2" ry="5" fill="#000000" />
          <circle cx="94" cy="53" r="1.8" fill="#ffffff" />

          <circle cx="64" cy="61" r="2" fill="#052e16" />
          {pose === 'roar' && (
            <path d="M 56 64 Q 26 58 6 75 Q 26 88 58 72 Z" fill="url(#honzik-belly)" opacity="0.9" />
          )}
        </g>
      </svg>
    </div>
  );
};
