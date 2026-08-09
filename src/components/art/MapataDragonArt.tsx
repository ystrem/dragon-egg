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
          {/* Volumetric Obsidian Scale Shading */}
          <linearGradient id="mapata-body-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#a1a1aa" />
            <stop offset="25%" stopColor="#52525b" />
            <stop offset="65%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#050505" />
          </linearGradient>

          {/* Bioluminescent Neon Purple Rim Lighting for Dark Environments */}
          <linearGradient id="mapata-rim-purple" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#e9d5ff" />
            <stop offset="40%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
          </linearGradient>

          {/* Luminous Purple Venom Radial Glow */}
          <radialGradient id="venom-glow-3d" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#e9d5ff" />
            <stop offset="65%" stopColor="#c084fc" />
            <stop offset="90%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#3b0764" stopOpacity="0" />
          </radialGradient>

          {/* Iconic Piercing White Eye Radial Specular */}
          <radialGradient id="mapata-white-eye-3d" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#f4f4f5" />
            <stop offset="90%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#52525b" />
          </radialGradient>

          {/* High Detail Scale Bump Map Pattern */}
          <pattern id="mapata-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#a1a1aa" strokeWidth="0.6" strokeOpacity="0.3" />
          </pattern>
        </defs>

        {/* Dynamic Shadow Base */}
        <ellipse cx="120" cy="215" rx="70" ry="10" fill="#000000" opacity="0.85" />

        {/* Floating Venom Particles & Dark Energy Spores */}
        <g className="animate-pulse">
          <circle cx="30" cy="90" r="3" fill="#c084fc" opacity="0.8" />
          <circle cx="45" cy="50" r="2" fill="#e9d5ff" opacity="0.9" />
          <circle cx="195" cy="65" r="2.5" fill="#c084fc" opacity="0.85" />
          <circle cx="210" cy="110" r="1.8" fill="#e9d5ff" opacity="0.7" />
          <circle cx="70" cy="30" r="3.5" fill="#a855f7" opacity="0.9" />
        </g>

        {/* Leathery Obsidian Wings with Rim Light & Web Ribs */}
        <g className={pose === 'flying' ? 'animate-pulse' : ''}>
          <path
            d="M 120 110 C 60 15, 10 25, 0 75 C 40 82, 80 110, 110 130 Z"
            fill="url(#mapata-body-3d)"
            stroke="#a1a1aa"
            strokeWidth="3.5"
          />
          {/* Bioluminescent Wing Rim Edge Highlight */}
          <path d="M 120 110 C 60 15, 10 25, 0 75" stroke="url(#mapata-rim-purple)" strokeWidth="3" />
          {/* Wing Finger Ribs */}
          <path d="M 120 110 Q 50 45 10 77 M 120 110 Q 75 70 42 80" stroke="#c084fc" strokeWidth="1.5" strokeOpacity="0.7" />

          <path
            d="M 120 110 C 180 15, 230 25, 240 75 C 200 82, 160 110, 130 130 Z"
            fill="url(#mapata-body-3d)"
            stroke="#a1a1aa"
            strokeWidth="3.5"
          />
          {/* Right Wing Rim Highlight */}
          <path d="M 120 110 C 180 15, 230 25, 240 75" stroke="url(#mapata-rim-purple)" strokeWidth="3" />
          <path d="M 120 110 Q 190 45 230 77 M 120 110 Q 165 70 198 80" stroke="#c084fc" strokeWidth="1.5" strokeOpacity="0.7" />
        </g>

        {/* Main Muscular Obsidian Body */}
        <path
          d="M 75 120 C 50 160, 60 210, 120 210 C 180 210, 190 160, 165 120 Z"
          fill="url(#mapata-body-3d)"
          stroke="#52525b"
          strokeWidth="4"
        />
        <path
          d="M 75 120 C 50 160, 60 210, 120 210 C 180 210, 190 160, 165 120 Z"
          fill="url(#mapata-scales-pat)"
        />

        {/* Powerful 3D Muscular Obsidian Dragon Legs & Sharp Claws */}
        <g id="mapata-3d-dragon-legs">
          {/* Left Leg Assembly */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -12) rotate(-8 75 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Left Thigh Muscle */}
            <path
              d="M 72 155 Q 46 175 62 205 Q 88 210 85 180 Z"
              fill="url(#mapata-body-3d)"
              stroke="#52525b"
              strokeWidth="3"
            />
            {/* Left Knee Purple Rim */}
            <path d="M 58 172 Q 70 180 66 195" stroke="url(#mapata-rim-purple)" strokeWidth="2.5" />
            {/* Left Foot Paw & Sharp Obsidian Claws */}
            <path
              d="M 48 204 Q 62 200 78 204 L 82 214 Q 58 220 44 212 Z"
              fill="#27272a"
              stroke="#09090b"
              strokeWidth="2.5"
            />
            {/* 3 Silver Claws */}
            <polygon points="42,210 32,214 46,216" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
            <polygon points="54,214 48,222 58,218" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
            <polygon points="68,214 66,223 74,216" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
          </g>

          {/* Right Leg Assembly */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -12) rotate(8 165 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Right Thigh Muscle */}
            <path
              d="M 168 155 Q 194 175 178 205 Q 152 210 155 180 Z"
              fill="url(#mapata-body-3d)"
              stroke="#52525b"
              strokeWidth="3"
            />
            {/* Right Knee Purple Rim */}
            <path d="M 182 172 Q 170 180 174 195" stroke="url(#mapata-rim-purple)" strokeWidth="2.5" />
            {/* Right Foot Paw & Sharp Obsidian Claws */}
            <path
              d="M 192 204 Q 178 200 162 204 L 158 214 Q 182 220 196 212 Z"
              fill="#27272a"
              stroke="#09090b"
              strokeWidth="2.5"
            />
            {/* 3 Silver Claws */}
            <polygon points="198,210 208,214 194,216" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
            <polygon points="186,214 192,222 182,218" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
            <polygon points="172,214 174,223 166,216" fill="#e9d5ff" stroke="#52525b" strokeWidth="1.5" />
          </g>
        </g>

        {/* Glowing Venom Veins along Torso */}
        <path d="M 120 135 L 120 200 M 100 150 L 120 165 M 140 150 L 120 165" stroke="#c084fc" strokeWidth="2" strokeOpacity="0.8" className="animate-pulse" />

        {/* Chest Plate Specular Ridges */}
        <path d="M 95 140 Q 120 155 145 140 M 90 165 Q 120 180 150 165 M 95 190 Q 120 200 145 190" stroke="#e4e4e7" strokeWidth="2" strokeOpacity="0.6" />

        {/* 3D Segmented Scorpion Tail Arching Overhead */}
        <path
          d="M 160 180 Q 225 165 212 95 Q 200 35 140 28 Q 110 22 98 38"
          stroke="url(#mapata-body-3d)"
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
        />
        {/* Tail Segment Rim Outline */}
        <path
          d="M 160 180 Q 225 165 212 95 Q 200 35 140 28 Q 110 22 98 38"
          stroke="url(#mapata-rim-purple)"
          strokeWidth="3"
          fill="none"
        />
        {/* Tail Segment Rings */}
        <path d="M 175 160 L 195 170 M 205 125 L 218 115 M 185 55 L 195 42 M 130 28 L 132 40" stroke="#d8b4fe" strokeWidth="3.5" />

        {/* Venomous Stinger Tip with Radiant Glow & Dripping Venom Drop */}
        <path d="M 98 38 L 80 44 L 95 24 Z" fill="#e9d5ff" stroke="#7e22ce" strokeWidth="3" />
        <circle cx="88" cy="36" r="16" fill="url(#venom-glow-3d)" className="animate-pulse" />
        <circle cx="76" cy="52" r="3" fill="#f5d0fe" className="animate-ping" />
        <path d="M 76 52 Q 74 65 72 75" stroke="#c084fc" strokeWidth="2" strokeDasharray="3 2" className="animate-pulse" />

        {/* Muscular Serpent Neck with Bioluminescent Backspine */}
        <path
          d="M 100 130 Q 88 80 105 60 C 125 60, 137 80, 135 130 Z"
          fill="url(#mapata-body-3d)"
          stroke="#52525b"
          strokeWidth="4"
        />
        <path d="M 92 110 Q 85 85 95 65" stroke="url(#mapata-rim-purple)" strokeWidth="4" />

        {/* Head */}
        <g>
          {/* Snout with Horned Jawline */}
          <path
            d="M 105 60 Q 75 55 63 75 Q 95 85 125 75 Q 135 60 105 60 Z"
            fill="url(#mapata-body-3d)"
            stroke="#71717a"
            strokeWidth="3.5"
          />

          {/* Obsidian Crown Horns with Gloss Edge & Purple Specular Rim */}
          <path d="M 120 62 Q 158 38 174 28 Q 146 48 125 60 Z" fill="#09090b" stroke="#e9d5ff" strokeWidth="2.5" />
          <path d="M 124 60 Q 155 40 170 30" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.8" />

          <path d="M 112 60 Q 142 33 155 23 Q 133 45 118 58 Z" fill="#18181b" stroke="#c084fc" strokeWidth="2" />

          {/* Iconic Luminous White Eyes with Slit Pupil & Intense Glow */}
          <circle cx="100" cy="68" r="10" fill="url(#mapata-white-eye-3d)" stroke="#000" strokeWidth="2.5" />
          <ellipse cx="100" cy="68" rx="2.5" ry="8" fill="#000000" />
          <circle cx="97" cy="64" r="3" fill="#ffffff" />
          
          {/* Volumetric White Eye Glow Aura */}
          <circle cx="100" cy="68" r="20" fill="#ffffff" opacity="0.3" className="animate-pulse" />
        </g>
      </svg>
    </div>
  );
};
