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
          {/* Volumetric Emerald Scale Shading */}
          <linearGradient id="honzik-scales-3d" x1="0.1" y1="0.1" x2="0.9" y2="0.9">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="25%" stopColor="#4ade80" />
            <stop offset="65%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>

          {/* Bioluminescent Emerald Rim Lighting for Dark Locations */}
          <linearGradient id="honzik-rim-emerald" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#bbf7d0" />
            <stop offset="70%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#15803d" stopOpacity="0" />
          </linearGradient>

          {/* Underbelly Jade Plates */}
          <linearGradient id="honzik-belly" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0fdf4" />
            <stop offset="40%" stopColor="#bbf7d0" />
            <stop offset="75%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#166534" />
          </linearGradient>

          {/* Golden Dragon Eye Radial Specular */}
          <radialGradient id="honzik-eye-3d" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#fde047" />
            <stop offset="85%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </radialGradient>

          {/* Dragon Scale Pattern Overlay */}
          <pattern id="honzik-scales-pat" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 Q 5 0 10 5 Q 5 10 0 5 Z" fill="none" stroke="#bbf7d0" strokeWidth="0.6" strokeOpacity="0.3" />
          </pattern>
        </defs>

        {/* Dynamic Shadow Cast */}
        <ellipse cx="120" cy="220" rx="70" ry="10" fill="#000000" opacity="0.8" />

        {/* Floating Nature Magic Spores & Bio Particles */}
        <g className="animate-pulse">
          <circle cx="20" cy="100" r="3" fill="#86efac" opacity="0.9" />
          <circle cx="35" cy="45" r="2" fill="#bbf7d0" opacity="0.8" />
          <circle cx="215" cy="70" r="3.5" fill="#4ade80" opacity="0.95" />
          <circle cx="200" cy="120" r="2.5" fill="#86efac" opacity="0.85" />
          <circle cx="150" cy="20" r="2" fill="#fde047" opacity="0.9" />
        </g>

        {/* Wings with Emerald Web Ribs & Bioluminescent Rim (Back) */}
        <g className={pose === 'flying' ? 'animate-pulse' : ''}>
          <path
            d="M 110 120 C 60 30, 20 40, 10 85 C 40 92, 70 120, 100 140 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="3.5"
          />
          {/* Left Wing Rim */}
          <path d="M 110 120 C 60 30, 20 40, 10 85" stroke="url(#honzik-rim-emerald)" strokeWidth="3" />
          <path d="M 110 120 Q 45 50 12 87 M 110 120 Q 70 75 40 88" stroke="#bbf7d0" strokeWidth="1.8" strokeOpacity="0.7" />

          <path
            d="M 130 120 C 180 30, 220 40, 230 85 C 200 92, 170 120, 140 140 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="3.5"
          />
          {/* Right Wing Rim */}
          <path d="M 130 120 C 180 30, 220 40, 230 85" stroke="url(#honzik-rim-emerald)" strokeWidth="3" />
          <path d="M 130 120 Q 195 50 228 87 M 130 120 Q 170 75 200 88" stroke="#bbf7d0" strokeWidth="1.8" strokeOpacity="0.7" />
        </g>

        {/* Main Muscular Body */}
        <path
          d="M 80 140 C 60 180, 70 220, 120 220 C 170 220, 180 180, 160 140 Z"
          fill="url(#honzik-scales-3d)"
          stroke="#052e16"
          strokeWidth="4"
        />
        <path
          d="M 80 140 C 60 180, 70 220, 120 220 C 170 220, 180 180, 160 140 Z"
          fill="url(#honzik-scales-pat)"
        />

        {/* Powerful 3D Muscular Dragon Legs & Sharp Claws */}
        <g id="honzik-3d-dragon-legs">
          {/* Left Hind & Front Leg Assembly */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -12) rotate(-8 80 180)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Left Thigh Muscle */}
            <path
              d="M 75 160 Q 50 180 65 210 Q 90 215 88 185 Z"
              fill="url(#honzik-scales-3d)"
              stroke="#052e16"
              strokeWidth="3"
            />
            {/* Left Leg Knee Specular */}
            <path d="M 60 178 Q 72 185 68 200" stroke="url(#honzik-rim-emerald)" strokeWidth="2.5" />
            {/* Left Foot Paw & 3D Sharp Claws */}
            <path
              d="M 52 208 Q 65 204 82 208 L 86 218 Q 62 224 48 216 Z"
              fill="#15803d"
              stroke="#052e16"
              strokeWidth="2.5"
            />
            {/* 3 Claws */}
            <polygon points="46,214 36,218 50,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="58,218 52,226 62,222" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="72,218 70,227 78,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
          </g>

          {/* Right Hind & Front Leg Assembly */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -12) rotate(8 160 180)' : 'translate(0, 0)'} className="transition-transform duration-200">
            {/* Right Thigh Muscle */}
            <path
              d="M 165 160 Q 190 180 175 210 Q 150 215 152 185 Z"
              fill="url(#honzik-scales-3d)"
              stroke="#052e16"
              strokeWidth="3"
            />
            {/* Right Leg Knee Specular */}
            <path d="M 180 178 Q 168 185 172 200" stroke="url(#honzik-rim-emerald)" strokeWidth="2.5" />
            {/* Right Foot Paw & 3D Sharp Claws */}
            <path
              d="M 188 208 Q 175 204 158 208 L 154 218 Q 178 224 192 216 Z"
              fill="#15803d"
              stroke="#052e16"
              strokeWidth="2.5"
            />
            {/* 3 Claws */}
            <polygon points="194,214 204,218 190,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="182,218 188,226 178,222" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="168,218 170,227 162,220" fill="#f0fdf4" stroke="#14532d" strokeWidth="1.5" />
          </g>
        </g>

        {/* Jade Underbelly Plate Segments */}
        <path
          d="M 98 150 Q 120 160 142 150 Q 138 210 120 215 Q 102 210 98 150 Z"
          fill="url(#honzik-belly)"
          stroke="#15803d"
          strokeWidth="2.5"
        />
        <path d="M 100 165 Q 120 172 140 165 M 102 180 Q 120 188 138 180 M 106 195 Q 120 202 134 195" stroke="#166534" strokeWidth="2" />

        {/* Serpent Tail */}
        <path
          d="M 150 200 Q 205 235 230 212 Q 212 188 160 180 Z"
          fill="url(#honzik-scales-3d)"
          stroke="#052e16"
          strokeWidth="3.5"
        />
        <path d="M 160 180 Q 212 188 230 212" stroke="url(#honzik-rim-emerald)" strokeWidth="3" fill="none" />

        {/* Long Neck (Extended in neck_extend pose) */}
        {pose === 'neck_extend' ? (
          <path
            d="M 110 140 Q 88 55 105 12 C 128 12, 137 55, 130 140 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="4"
          />
        ) : (
          <path
            d="M 110 140 Q 98 75 115 48 C 132 48, 137 75, 130 140 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="4"
          />
        )}
        <path d="M 100 130 Q 90 75 102 45" stroke="url(#honzik-rim-emerald)" strokeWidth="3.5" />

        {/* Neck Ridge Osteoderm Spikes */}
        {pose === 'neck_extend' ? (
          <g fill="#f0fdf4" stroke="#14532d" strokeWidth="2">
            <polygon points="98,28 82,22 98,38" />
            <polygon points="96,58 80,52 96,68" />
            <polygon points="96,88 80,82 96,98" />
            <polygon points="98,118 82,112 98,128" />
          </g>
        ) : (
          <g fill="#f0fdf4" stroke="#14532d" strokeWidth="2">
            <polygon points="108,58 92,52 108,68" />
            <polygon points="107,83 91,77 107,93" />
            <polygon points="107,108 91,102 107,118" />
          </g>
        )}

        {/* Dragon Head */}
        <g transform={pose === 'neck_extend' ? 'translate(-10, -38)' : 'translate(0, -2)'}>
          {/* Snout with Horned Jawline */}
          <path
            d="M 105 50 Q 68 44 62 66 Q 98 78 126 66 Q 136 50 105 50 Z"
            fill="url(#honzik-scales-3d)"
            stroke="#052e16"
            strokeWidth="3.5"
          />
          {/* Horns with Gloss Highlights */}
          <path d="M 120 52 Q 155 22 168 10 Q 142 32 125 50 Z" fill="#bbf7d0" stroke="#052e16" strokeWidth="2.5" />
          <path d="M 124 50 Q 150 24 162 14" stroke="#ffffff" strokeWidth="2" />

          <path d="M 112 50 Q 138 18 148 8 Q 130 28 118 48 Z" fill="#86efac" stroke="#052e16" strokeWidth="2" />

          {/* Golden Dragon Eye with Slit Pupil & Luminous Aura */}
          <circle cx="102" cy="56" r="9" fill="url(#honzik-eye-3d)" stroke="#000" strokeWidth="2" />
          <ellipse cx="102" cy="56" rx="2.2" ry="7" fill="#000000" />
          <circle cx="100" cy="53" r="2.5" fill="#ffffff" />
          <circle cx="102" cy="56" r="18" fill="#fde047" opacity="0.35" className="animate-pulse" />

          {/* Dragon Nostril Smoke Puff */}
          <circle cx="71" cy="60" r="2.5" fill="#052e16" />
          {pose === 'roar' && (
            <path
              d="M 62 65 Q 30 58 10 75 Q 30 88 62 72 Z"
              fill="url(#honzik-belly)"
              className="animate-pulse"
            />
          )}
        </g>
      </svg>
    </div>
  );
};
