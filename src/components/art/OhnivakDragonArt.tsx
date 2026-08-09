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
          {/* Volumetric Crimson Scale Shading */}
          <linearGradient id="ohnivak-body-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="25%" stopColor="#ef4444" />
            <stop offset="65%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>

          {/* Incandescent Golden Rim Lighting for Dark Environments */}
          <linearGradient id="ohnivak-rim-gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#fef08a" />
            <stop offset="70%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>

          {/* Molten Magma Core Radial Heat Glow */}
          <radialGradient id="magma-chest-3d" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="85%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
          </radialGradient>

          {/* Fiery Eye Specular */}
          <radialGradient id="ohnivak-eye-3d" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#facc15" />
            <stop offset="85%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>

          {/* Porcelain Horn Gradient */}
          <linearGradient id="porcelain-horn" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#f1f5f9" />
            <stop offset="85%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>

          {/* Dragon Scale Texture Overlay */}
          <pattern id="ohnivak-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#fee2e2" strokeWidth="0.6" strokeOpacity="0.3" />
          </pattern>
        </defs>

        {/* Dynamic Shadow Cast */}
        <ellipse cx="120" cy="215" rx="65" ry="9" fill="#000000" opacity="0.8" />

        {/* Floating Fire Embers & Heat Particles */}
        <g className="animate-pulse">
          <circle cx="25" cy="110" r="3" fill="#fef08a" opacity="0.9" />
          <circle cx="40" cy="40" r="2.5" fill="#f97316" opacity="0.85" />
          <circle cx="205" cy="55" r="3.5" fill="#fef08a" opacity="0.95" />
          <circle cx="220" cy="100" r="2" fill="#ef4444" opacity="0.8" />
          <circle cx="160" cy="25" r="2" fill="#fde047" opacity="0.9" />
        </g>

        {/* Fiery Crimson Wings with Flame Membrane Ribs & Golden Rim Lighting */}
        <g className={pose === 'flying' ? 'animate-pulse' : ''}>
          <path
            d="M 120 110 C 60 15, 10 20, 0 70 C 40 76, 80 110, 110 130 Z"
            fill="url(#ohnivak-body-3d)"
            stroke="#991b1b"
            strokeWidth="3.5"
          />
          {/* Left Wing Incandescent Rim Edge */}
          <path d="M 120 110 C 60 15, 10 20, 0 70" stroke="url(#ohnivak-rim-gold)" strokeWidth="3" />
          <path d="M 120 110 Q 50 40 10 72 M 120 110 Q 75 65 42 75" stroke="#fef08a" strokeWidth="1.8" strokeOpacity="0.8" />

          <path
            d="M 120 110 C 180 15, 230 20, 240 70 C 200 76, 160 110, 130 130 Z"
            fill="url(#ohnivak-body-3d)"
            stroke="#991b1b"
            strokeWidth="3.5"
          />
          {/* Right Wing Incandescent Rim Edge */}
          <path d="M 120 110 C 180 15, 230 20, 240 70" stroke="url(#ohnivak-rim-gold)" strokeWidth="3" />
          <path d="M 120 110 Q 190 40 230 72 M 120 110 Q 165 65 198 75" stroke="#fef08a" strokeWidth="1.8" strokeOpacity="0.8" />
        </g>

        {/* Muscular Crimson Body */}
        <path
          d="M 75 120 C 50 160, 60 210, 120 210 C 180 210, 190 160, 165 120 Z"
          fill="url(#ohnivak-body-3d)"
          stroke="#7f1d1d"
          strokeWidth="4"
        />
        <path
          d="M 75 120 C 50 160, 60 210, 120 210 C 180 210, 190 160, 165 120 Z"
          fill="url(#ohnivak-scales-pat)"
        />

        {/* Powerful 3D Muscular Crimson Dragon Legs & Fiery Claws */}
        <g id="ohnivak-3d-dragon-legs">
          {/* Left Leg Assembly */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -12) rotate(-8 75 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Left Thigh Muscle */}
            <path
              d="M 72 155 Q 46 175 62 205 Q 88 210 85 180 Z"
              fill="url(#ohnivak-body-3d)"
              stroke="#7f1d1d"
              strokeWidth="3"
            />
            {/* Left Knee Gold Rim */}
            <path d="M 58 172 Q 70 180 66 195" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.5" />
            {/* Left Foot Paw & Fiery Claws */}
            <path
              d="M 48 204 Q 62 200 78 204 L 82 214 Q 58 220 44 212 Z"
              fill="#b91c1c"
              stroke="#7f1d1d"
              strokeWidth="2.5"
            />
            {/* 3 Porcelain Fiery Claws */}
            <polygon points="42,210 32,214 46,216" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
            <polygon points="54,214 48,222 58,218" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
            <polygon points="68,214 66,223 74,216" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
          </g>

          {/* Right Leg Assembly */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -12) rotate(8 165 170)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Right Thigh Muscle */}
            <path
              d="M 168 155 Q 194 175 178 205 Q 152 210 155 180 Z"
              fill="url(#ohnivak-body-3d)"
              stroke="#7f1d1d"
              strokeWidth="3"
            />
            {/* Right Knee Gold Rim */}
            <path d="M 182 172 Q 170 180 174 195" stroke="url(#ohnivak-rim-gold)" strokeWidth="2.5" />
            {/* Right Foot Paw & Fiery Claws */}
            <path
              d="M 192 204 Q 178 200 162 204 L 158 214 Q 182 220 196 212 Z"
              fill="#b91c1c"
              stroke="#7f1d1d"
              strokeWidth="2.5"
            />
            {/* 3 Porcelain Fiery Claws */}
            <polygon points="198,210 208,214 194,216" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
            <polygon points="186,214 192,222 182,218" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
            <polygon points="172,214 174,223 166,216" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="1.5" />
          </g>
        </g>

        {/* Molten Magma Chest Glow with Lava Veins */}
        <ellipse cx="120" cy="155" rx="36" ry="30" fill="url(#magma-chest-3d)" className="animate-pulse" />
        <path d="M 120 128 L 120 185 M 100 155 L 140 155 M 108 140 L 132 170" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.9" className="animate-pulse" />

        {/* Porcelain White Spine Spikes with High-Gloss Edge */}
        <g fill="url(#porcelain-horn)" stroke="#1e293b" strokeWidth="2">
          <polygon points="120,38 108,26 120,48" />
          <polygon points="120,63 106,51 120,73" />
          <polygon points="120,88 104,76 120,98" />
          <polygon points="120,113 104,101 120,123" />
          <polygon points="120,138 104,126 120,148" />
        </g>

        {/* Muscular Neck with Backspine Lava Vein */}
        <path
          d="M 100 130 Q 88 80 105 55 C 125 55, 137 80, 135 130 Z"
          fill="url(#ohnivak-body-3d)"
          stroke="#7f1d1d"
          strokeWidth="4"
        />
        <path d="M 94 110 Q 86 85 96 60" stroke="url(#ohnivak-rim-gold)" strokeWidth="3.5" />

        {/* Head */}
        <g>
          {/* Snout with Dragon Nostril Heat */}
          <path
            d="M 105 55 Q 70 50 58 70 Q 95 82 125 72 Q 135 55 105 55 Z"
            fill="url(#ohnivak-body-3d)"
            stroke="#7f1d1d"
            strokeWidth="3.5"
          />

          {/* Porcelain White Crown Horns with Gloss Edge & Golden Rim */}
          <path d="M 120 57 Q 158 32 174 16 Q 146 38 125 55 Z" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="2.5" />
          <path d="M 124 55 Q 155 34 170 18" stroke="#ffffff" strokeWidth="2.5" />

          <path d="M 112 55 Q 142 27 155 14 Q 133 37 118 53 Z" fill="url(#porcelain-horn)" stroke="#020617" strokeWidth="2" />

          {/* Glowing Flame Eyes with Volumetric Radiant Aura */}
          <circle cx="100" cy="63" r="9" fill="url(#ohnivak-eye-3d)" stroke="#000" strokeWidth="2" />
          <ellipse cx="100" cy="63" rx="2.5" ry="7" fill="#000000" />
          <circle cx="98" cy="60" r="2.5" fill="#ffffff" />
          <circle cx="100" cy="63" r="18" fill="#fef08a" opacity="0.3" className="animate-pulse" />

          {/* Fire Breath Stream & Embers */}
          {(pose === 'breathe_fire' || pose === 'idle') && (
            <g>
              <path
                d="M 58 68 Q 18 55 -5 78 Q 22 98 63 74 Z"
                fill="url(#magma-chest-3d)"
                className="animate-pulse"
              />
              <circle cx="10" cy="65" r="4" fill="#ffffff" className="animate-ping" />
              <circle cx="-2" cy="80" r="3" fill="#fef08a" className="animate-ping" />
              <circle cx="-12" cy="70" r="2" fill="#f97316" className="animate-bounce" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
