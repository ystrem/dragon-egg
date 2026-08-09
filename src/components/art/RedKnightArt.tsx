import React from 'react';

interface RedKnightArtProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'attack' | 'sharpening' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const RedKnightArt: React.FC<RedKnightArtProps> = ({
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
      {/* Background Crimson Threat Aura */}
      <div className="absolute inset-0 rounded-full bg-red-600/20 blur-xl opacity-50" />

      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_15px_25px_rgba(239,68,68,0.5)]"
      >
        <defs>
          {/* Metallic Crimson Armor Gradient with Specular Highlight */}
          <linearGradient id="red-armor-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="25%" stopColor="#ef4444" />
            <stop offset="65%" stopColor="#991b1b" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* Polished Steel Blade Specular */}
          <linearGradient id="steel-edge" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#e2e8f0" />
            <stop offset="70%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Shield Metallic Trim */}
          <linearGradient id="gold-trim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#854d0e" />
          </linearGradient>

          {/* Visor Crimson Eye Glow */}
          <radialGradient id="visor-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dynamic Shadow Cast */}
        <ellipse cx="100" cy="190" rx="55" ry="8" fill="#000000" opacity="0.65" />

        {/* 3D Shield on Back (Heavily reinforced with Gold Trim & Crest) */}
        <path
          d="M 45 65 Q 100 45 155 65 L 145 165 Q 100 190 55 165 Z"
          fill="url(#red-armor-3d)"
          stroke="url(#gold-trim)"
          strokeWidth="4"
        />
        <path d="M 100 52 L 100 178" stroke="url(#gold-trim)" strokeWidth="3" />
        <path d="M 55 105 L 145 105" stroke="url(#gold-trim)" strokeWidth="3" />

        {/* Torso Plate Armor with Segmented Plates */}
        <path
          d="M 55 108 Q 100 92 145 108 L 135 170 L 65 170 Z"
          fill="url(#red-armor-3d)"
          stroke="#000000"
          strokeWidth="3.5"
        />
        {/* Armor Plate Lines & Gold Rivets */}
        <path d="M 60 130 Q 100 120 140 130" stroke="#7f1d1d" strokeWidth="2" />
        <path d="M 63 155 Q 100 145 137 155" stroke="#7f1d1d" strokeWidth="2" />
        <circle cx="70" cy="130" r="1.5" fill="url(#gold-trim)" />
        <circle cx="130" cy="130" r="1.5" fill="url(#gold-trim)" />

        {/* 3D Knight Steel Greaves & Armored Sabaton Boots */}
        <g id="red-knight-3d-legs">
          {/* Left Knight Leg */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -10) rotate(-8 70 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path
              d="M 58 168 L 48 202 L 78 202 L 80 168 Z"
              fill="url(#red-armor-3d)"
              stroke="#000"
              strokeWidth="3"
            />
            {/* Gold Knee Cop */}
            <circle cx="68" cy="172" r="5" fill="url(#gold-trim)" stroke="#000" strokeWidth="1" />
            {/* Sabaton Boot */}
            <path d="M 42 200 L 80 200 L 82 212 L 36 212 Z" fill="url(#steel-edge)" stroke="#000" strokeWidth="2.5" />
            <path d="M 36 212 Q 46 216 58 214" stroke="#e2e8f0" strokeWidth="2" />
          </g>

          {/* Right Knight Leg */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -10) rotate(8 130 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path
              d="M 120 168 L 122 202 L 152 202 L 142 168 Z"
              fill="url(#red-armor-3d)"
              stroke="#000"
              strokeWidth="3"
            />
            {/* Gold Knee Cop */}
            <circle cx="132" cy="172" r="5" fill="url(#gold-trim)" stroke="#000" strokeWidth="1" />
            {/* Sabaton Boot */}
            <path d="M 120 200 L 158 200 L 164 212 L 118 212 Z" fill="url(#steel-edge)" stroke="#000" strokeWidth="2.5" />
            <path d="M 118 212 Q 132 216 144 214" stroke="#e2e8f0" strokeWidth="2" />
          </g>
        </g>

        {/* Muscular Curved Shoulder Pauldrons with Spikes */}
        <g>
          <path d="M 38 102 Q 62 78 86 108 Z" fill="url(#red-armor-3d)" stroke="#000" strokeWidth="2.5" />
          <polygon points="42,86 32,74 52,82" fill="url(#gold-trim)" />
          
          <path d="M 162 102 Q 138 78 114 108 Z" fill="url(#red-armor-3d)" stroke="#000" strokeWidth="2.5" />
          <polygon points="158,86 168,74 148,82" fill="url(#gold-trim)" />
        </g>

        {/* 3D Helmet with Beveled Visor Faceplate */}
        <path
          d="M 68 46 Q 100 20 132 46 L 136 102 Q 100 114 64 102 Z"
          fill="url(#red-armor-3d)"
          stroke="#000000"
          strokeWidth="3.5"
        />
        {/* Helmet Ridge Center Line */}
        <path d="M 100 24 L 100 62" stroke="url(#gold-trim)" strokeWidth="3" />

        {/* Crimson Helmet Plume Feather with Wave Motion */}
        <path
          d="M 100 24 Q 95 0 125 5 Q 135 25 100 24 Z"
          fill="#ef4444"
          stroke="#7f1d1d"
          strokeWidth="2"
          className="animate-pulse"
        />
        <path d="M 100 24 Q 110 8 122 10" stroke="#fca5a5" strokeWidth="1.5" />

        {/* Glowing Visor Eye Cutout */}
        <rect x="72" y="62" width="56" height="12" rx="3" fill="#09090b" stroke="#000000" strokeWidth="2" />
        <rect x="78" y="65" width="44" height="6" fill="#f87171" rx="1.5" />
        <rect x="78" y="65" width="44" height="6" fill="url(#visor-glow)" className="animate-pulse" />

        {/* Razor Short Sword with 3D Metallic Edge */}
        {pose === 'sharpening' ? (
          <g>
            <path d="M 45 152 L 115 142" stroke="url(#steel-edge)" strokeWidth="7" strokeLinecap="round" />
            <path d="M 45 152 L 115 142" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <path d="M 115 142 L 120 158" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
            {/* Sparkles */}
            <circle cx="85" cy="147" r="4" fill="#fef08a" className="animate-ping" />
            <path d="M 85 137 L 85 157 M 75 147 L 95 147" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        ) : (
          <g>
            <path d="M 132 142 L 182 85" stroke="url(#steel-edge)" strokeWidth="8" strokeLinecap="round" />
            <path d="M 132 142 L 182 85" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            <path d="M 125 148 L 138 158" stroke="url(#gold-trim)" strokeWidth="8" strokeLinecap="round" />
            <circle cx="125" cy="148" r="4" fill="#ef4444" />
          </g>
        )}
      </svg>
    </div>
  );
};
