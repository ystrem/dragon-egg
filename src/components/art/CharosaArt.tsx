import React from 'react';

interface CharosaArtProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'attack' | 'dead' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const CharosaArt: React.FC<CharosaArtProps> = ({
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
    <div className={`relative inline-flex items-center justify-center ${dimensions} ${className}`}>
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.95)] ${
          pose === 'dead' ? 'opacity-30 grayscale rotate-90' : ''
        }`}
      >
        <defs>
          <linearGradient id="charosa-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <radialGradient id="charosa-eye" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="60%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#14532d" />
          </radialGradient>
        </defs>

        {/* Scorpion Tail Arching Overhead */}
        <path
          d="M 160 160 Q 230 140 210 70 Q 190 20 130 20 Q 100 20 90 35"
          stroke="#0f172a"
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
        />
        {/* Venomous Stinger */}
        <path d="M 90 35 L 75 40 L 88 25 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
        <circle cx="80" cy="35" r="4" fill="#86efac" className="animate-ping" />

        {/* Cheetah Predator Body */}
        <path
          d="M 60 130 C 40 170, 50 210, 110 210 C 170 210, 180 170, 160 130 Z"
          fill="url(#charosa-body)"
          stroke="#334155"
          strokeWidth="4"
        />

        {/* Demonic Cheetah Spots */}
        <ellipse cx="90" cy="160" rx="6" ry="4" fill="#020617" />
        <ellipse cx="130" cy="170" rx="8" ry="5" fill="#020617" />
        <ellipse cx="105" cy="185" rx="7" ry="4" fill="#020617" />

        {/* Powerful 3D Muscular Cheetah Predator Legs with Sharp Claws */}
        <g id="charosa-3d-legs">
          {/* Left Front Leg Assembly */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -10) rotate(-10 60 190)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 68 180 L 52 215 L 72 215 L 82 180 Z" fill="url(#charosa-body)" stroke="#334155" strokeWidth="3" />
            <path d="M 52 215 L 42 225 M 52 215 L 52 228 M 52 215 L 60 225" stroke="#86efac" strokeWidth="3" />
          </g>

          {/* Right Front Leg Assembly */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -10) rotate(10 160 190)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path d="M 142 180 L 152 215 L 172 215 L 156 180 Z" fill="url(#charosa-body)" stroke="#334155" strokeWidth="3" />
            <path d="M 172 215 L 162 225 M 172 215 L 172 228 M 172 215 L 180 225" stroke="#86efac" strokeWidth="3" />
          </g>
        </g>

        {/* Head */}
        <path
          d="M 110 70 Q 75 60 65 85 Q 95 105 125 90 Q 135 70 110 70 Z"
          fill="url(#charosa-body)"
          stroke="#334155"
          strokeWidth="3"
        />

        {/* Massive Curved Tusks */}
        <path d="M 75 85 Q 50 95 45 115 Q 60 100 80 92 Z" fill="#f8fafc" stroke="#475569" strokeWidth="2" />
        <path d="M 90 90 Q 75 105 70 125 Q 80 110 95 95 Z" fill="#f8fafc" stroke="#475569" strokeWidth="2" />

        {/* Glowing Green Predator Eyes */}
        <circle cx="95" cy="78" r="8" fill="url(#charosa-eye)" stroke="#000" strokeWidth="2" />
        <ellipse cx="95" cy="78" rx="2" ry="6" fill="#000" />

        <circle cx="118" cy="78" r="8" fill="url(#charosa-eye)" stroke="#000" strokeWidth="2" />
        <ellipse cx="118" cy="78" rx="2" ry="6" fill="#000" />
      </svg>
    </div>
  );
};
