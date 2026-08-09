import React from 'react';
import { PavlikCustomization } from '../../types';

interface NinjaPavlikArtProps {
  custom: PavlikCustomization;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: 'idle' | 'attack' | 'dodge' | 'crying' | 'walking';
  activeLeg?: 'LEFT' | 'RIGHT';
  isWalking?: boolean;
  className?: string;
}

export const NinjaPavlikArt: React.FC<NinjaPavlikArtProps> = ({
  custom,
  size = 'md',
  pose = 'idle',
  activeLeg = 'LEFT',
  isWalking = false,
  className = '',
}) => {
  // Map suit colors to hex/gradients
  const getSuitColor = (color: string) => {
    switch (color?.toLowerCase()) {
      case 'žlutá':
      case 'yellow':
        return '#eab308';
      case 'oranžová':
      case 'orange':
        return '#f97316';
      case 'červená':
      case 'red':
        return '#dc2626';
      case 'modrá':
      case 'blue':
        return '#2563eb';
      case 'černá':
      case 'black':
        return '#18181b';
      case 'zlatá':
      case 'gold':
        return '#d97706';
      case 'zelená':
      case 'green':
        return '#16a34a';
      case 'fialová':
      case 'purple':
        return '#9333ea';
      default:
        return '#dc2626';
    }
  };

  const getEyeColor = (color: string) => {
    switch (color?.toLowerCase()) {
      case 'rudá':
      case 'red':
        return '#ef4444';
      case 'modrá':
      case 'blue':
        return '#38bdf8';
      case 'zelená':
      case 'green':
        return '#4ade80';
      case 'žlutá':
      case 'yellow':
        return '#facc15';
      case 'fialová':
      case 'purple':
        return '#c084fc';
      default:
        return '#ef4444';
    }
  };

  const getHairColor = (color: string) => {
    switch (color?.toLowerCase()) {
      case 'černé':
      case 'black':
        return '#09090b';
      case 'hnědé':
      case 'brown':
        return '#78350f';
      case 'blond':
      case 'yellow':
        return '#eab308';
      case 'stříbrné':
      case 'silver':
        return '#cbd5e1';
      default:
        return '#09090b';
    }
  };

  const suitHex = getSuitColor(custom?.suitColor || 'Červená');
  const eyeHex = getEyeColor(custom?.eyeColor || 'Rudá');
  const hairHex = getHairColor(custom?.hairColor || 'Černé');

  const dimensions = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56',
  }[size];

  return (
    <div className={`relative inline-flex items-center justify-center transform-gpu transition-all duration-300 hover:scale-105 ${dimensions} ${className}`}>
      {/* Background Volumetric Ambient Aura */}
      <div
        className="absolute inset-0 rounded-full opacity-40 blur-xl transition-all"
        style={{
          background: `radial-gradient(circle, ${suitHex} 0%, rgba(0,0,0,0) 70%)`,
        }}
      />

      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.9)]"
      >
        <defs>
          {/* Volumetric Suit Gradient with Specular Light */}
          <linearGradient id={`suit-grad-3d-${suitHex}`} x1="0.2" y1="0.1" x2="0.8" y2="0.9">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="25%" stopColor={suitHex} />
            <stop offset="70%" stopColor={suitHex} />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          {/* Spherical Head Specular Lighting */}
          <radialGradient id={`head-3d-${suitHex}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
            <stop offset="30%" stopColor={suitHex} />
            <stop offset="85%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>

          {/* Metallic Sheen for Headband Plate & Blades */}
          <linearGradient id="metallic-sheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#cbd5e1" />
            <stop offset="60%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Glowing Eye Radial Aura */}
          <radialGradient id={`eye-glow-${eyeHex}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor={eyeHex} />
            <stop offset="100%" stopColor={eyeHex} stopOpacity="0" />
          </radialGradient>

          {/* Suit Pattern Texture */}
          <pattern id="suit-texture" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 0 5 L 10 5 M 5 0 L 5 10" stroke="#ffffff" strokeWidth="0.5" strokeOpacity="0.08" />
          </pattern>
        </defs>

        {/* Dynamic Shadow Cast */}
        <ellipse cx="100" cy="192" rx="60" ry="8" fill="#000000" opacity="0.6" />

        {/* Ninja Head Hair Backing with 3D Strand Highlights */}
        <path
          d="M 60 55 C 60 20, 140 20, 140 55 C 145 35, 120 15, 100 15 C 80 15, 55 35, 60 55 Z"
          fill={hairHex}
        />
        <path
          d="M 75 25 Q 100 18 125 25"
          stroke="#ffffff"
          strokeWidth="2"
          strokeOpacity="0.25"
          strokeLinecap="round"
        />

        {/* 3D Body / Suit with Muscle Contour */}
        <path
          d="M 45 138 Q 100 115 155 138 L 165 185 L 35 185 Z"
          fill={`url(#suit-grad-3d-${suitHex})`}
          stroke="#000"
          strokeWidth="3.5"
        />
        {/* Leather Fabric Pattern Overlay */}
        <path
          d="M 45 138 Q 100 115 155 138 L 165 185 L 35 185 Z"
          fill="url(#suit-texture)"
        />

        {/* 3D Muscular Ninja Legs with Tabi Boots & Kneepads */}
        <g id="pavlik-3d-ninja-legs">
          {/* Left Ninja Leg */}
          <g transform={isWalking && activeLeg === 'LEFT' ? 'translate(-10, -10) rotate(-10 65 185)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path
              d="M 52 180 L 42 210 L 72 210 L 75 180 Z"
              fill={`url(#suit-grad-3d-${suitHex})`}
              stroke="#000"
              strokeWidth="3"
            />
            {/* Metallic Kneepad */}
            <ellipse cx="60" cy="188" rx="8" ry="5" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="1.5" />
            {/* Tabi Ninja Boot */}
            <path d="M 38 208 L 74 208 L 76 218 L 32 218 Z" fill="#09090b" stroke="#000" strokeWidth="2.5" />
            <path d="M 32 218 Q 42 222 55 220" stroke="#71717a" strokeWidth="2" />
          </g>

          {/* Right Ninja Leg */}
          <g transform={isWalking && activeLeg === 'RIGHT' ? 'translate(10, -10) rotate(10 135 185)' : 'translate(0, 0)'} className="transition-transform duration-200">
            <path
              d="M 125 180 L 128 210 L 158 210 L 148 180 Z"
              fill={`url(#suit-grad-3d-${suitHex})`}
              stroke="#000"
              strokeWidth="3"
            />
            {/* Metallic Kneepad */}
            <ellipse cx="140" cy="188" rx="8" ry="5" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="1.5" />
            {/* Tabi Ninja Boot */}
            <path d="M 126 208 L 162 208 L 168 218 L 124 218 Z" fill="#09090b" stroke="#000" strokeWidth="2.5" />
            <path d="M 124 218 Q 138 222 150 220" stroke="#71717a" strokeWidth="2" />
          </g>
        </g>

        {/* Chest Belt / Leather Harness with 3D Buckle */}
        <path d="M 58 138 L 142 192" stroke="#09090b" strokeWidth="9" />
        <path d="M 58 138 L 142 192" stroke="#27272a" strokeWidth="6" />
        <path d="M 142 138 L 58 192" stroke="#09090b" strokeWidth="9" />
        <path d="M 142 138 L 58 192" stroke="#27272a" strokeWidth="6" />
        
        {/* Golden Metallic Emblem */}
        <circle cx="100" cy="165" r="12" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="2" />
        <circle cx="100" cy="165" r="8" fill="#eab308" stroke="#78350f" strokeWidth="1.5" />
        <polygon points="100,159 103,163 107,165 103,167 100,171 97,167 93,165 97,163" fill="#ffffff" />

        {/* 3D Ninja Mask Head (Spherical Shading) */}
        <ellipse cx="100" cy="80" rx="46" ry="43" fill={`url(#head-3d-${suitHex})`} stroke="#000" strokeWidth="4" />

        {/* Headband Flap ribbons floating with motion & 3D shadow */}
        <path
          d="M 145 70 Q 180 62 192 85 Q 168 80 145 75 Z"
          fill={suitHex}
          stroke="#000"
          strokeWidth="2"
          className={pose === 'attack' ? 'animate-bounce' : ''}
        />
        <path
          d="M 145 75 Q 185 85 185 108 Q 162 92 145 80 Z"
          fill="#09090b"
          opacity="0.8"
        />
        <path
          d="M 145 75 Q 185 85 185 108 Q 162 92 145 80 Z"
          fill={suitHex}
          stroke="#000"
          strokeWidth="2"
        />

        {/* Eye Slot Cutout with 3D Depth Inset */}
        <path
          d="M 68 68 Q 100 62 132 68 Q 134 89 100 92 Q 66 89 68 68 Z"
          fill="#000000"
        />
        <path
          d="M 70 70 Q 100 64 130 70 Q 132 87 100 89 Q 68 87 70 70 Z"
          fill="#1c1917"
          stroke="#44403c"
          strokeWidth="2"
        />

        {/* Luminous 3D Ninja Eyes */}
        <ellipse cx="86" cy="79" rx="9" ry="5.5" fill={eyeHex} />
        <ellipse cx="114" cy="79" rx="9" ry="5.5" fill={eyeHex} />
        {/* Iris pupil slit */}
        <ellipse cx="86" cy="79" rx="2.5" ry="5" fill="#000000" />
        <ellipse cx="114" cy="79" rx="2.5" ry="5" fill="#000000" />
        {/* Specular Catchlight Points */}
        <circle cx="84" cy="77" r="2.5" fill="#ffffff" />
        <circle cx="112" cy="77" r="2.5" fill="#ffffff" />
        <circle cx="88" cy="81" r="1" fill="#ffffff" />
        <circle cx="116" cy="81" r="1" fill="#ffffff" />

        {/* Volumetric Eye Glow Overlays */}
        <circle cx="86" cy="79" r="14" fill={`url(#eye-glow-${eyeHex})`} opacity="0.85" />
        <circle cx="114" cy="79" r="14" fill={`url(#eye-glow-${eyeHex})`} opacity="0.85" />

        {/* Crying tears overlay if in crying pose */}
        {pose === 'crying' && (
          <g>
            <path d="M 86 84 Q 84 100 80 118" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="5 3" className="animate-pulse" />
            <path d="M 114 84 Q 116 100 120 118" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="5 3" className="animate-pulse" />
            <circle cx="80" cy="120" r="3" fill="#38bdf8" />
            <circle cx="120" cy="120" r="3" fill="#38bdf8" />
          </g>
        )}

        {/* Metallic Forehead Plate with Engraved Ninja Kanji & Steel Glint */}
        <path d="M 74 54 Q 100 50 126 54 L 124 64 Q 100 60 76 64 Z" fill="url(#metallic-sheen)" stroke="#0f172a" strokeWidth="2" />
        {/* Specular Glint Line */}
        <path d="M 76 56 Q 100 52 124 56" stroke="#ffffff" strokeWidth="1.5" />
        <circle cx="83" cy="59" r="1.5" fill="#000" />
        <circle cx="117" cy="59" r="1.5" fill="#000" />

        {/* Ultra-High Detail 3D Ninja Weapons */}
        {/* 1. Kopí & Pika (Yari / Naginata Spear) */}
        {(custom?.weapon === 'Kopí' || custom?.weapon === 'Pika') && (
          <g id="weapon-spear">
            {/* Shaft with Ash Wood Grain & Leather Grip Wrap */}
            <path d="M 135 170 L 195 28" stroke="#381a08" strokeWidth="8" strokeLinecap="round" />
            <path d="M 135 170 L 195 28" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            {/* Leather Grip Binding */}
            <path d="M 145 145 L 150 135 M 155 125 L 160 115 M 165 105 L 170 95" stroke="#18181b" strokeWidth="6" strokeLinecap="round" />
            {/* Red Silk Energy Tassel */}
            <path d="M 188 42 C 195 55, 205 60, 212 50 C 205 45, 198 40, 188 42 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.5" />
            <path d="M 188 42 Q 200 58 208 68" stroke="#fca5a5" strokeWidth="1.5" className="animate-pulse" />
            {/* Gold Collar & Ferrule */}
            <rect x="184" y="38" width="10" height="8" rx="2" transform="rotate(-65 188 42)" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="1.5" />
            {/* Double-Edged Diamond Steel Spearhead */}
            <polygon points="195,28 215,2 188,18 190,32" fill="url(#metallic-sheen)" stroke="#0f172a" strokeWidth="2" />
            {/* Razor Edge Specular Glow */}
            <path d="M 195 28 L 215 2" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M 188 18 L 215 2" stroke="#38bdf8" strokeWidth="1.5" className="animate-pulse" />
            {/* Energy Particle Sparkles */}
            <circle cx="215" cy="2" r="3" fill="#ffffff" className="animate-ping" />
          </g>
        )}

        {/* 2. Krátký meč & Dlouhý meč (Ninja Katana / Wakizashi / Double Katanas) */}
        {(custom?.weapon?.includes('meč') || custom?.weapon?.includes('Meč') || custom?.weapon === 'Čepel' || !custom?.weapon) && (
          <g id="weapon-katana">
            {/* Secondary Scabbard on Back */}
            <path d="M 52 175 L 25 105" stroke="#09090b" strokeWidth="10" strokeLinecap="round" />
            <path d="M 52 175 L 25 105" stroke="#27272a" strokeWidth="6" strokeLinecap="round" />
            <rect x="42" y="145" width="8" height="6" rx="1" transform="rotate(25 42 145)" fill="url(#metallic-sheen)" />

            {/* Primary Katana Blade in Hand */}
            {custom?.weapon === 'Dlouhý meč' ? (
              // Double Katana Stance / Odachi Greatsword
              <>
                {/* Offhand Katana */}
                <path d="M 58 150 L 15 60" stroke="url(#metallic-sheen)" strokeWidth="6" strokeLinecap="round" />
                <path d="M 58 150 L 15 60" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" className="animate-pulse" />
                <circle cx="58" cy="150" r="5" fill="#eab308" stroke="#000" strokeWidth="1" />
                
                {/* Main Katana */}
                <path d="M 140 155 L 198 42" stroke="url(#metallic-sheen)" strokeWidth="8" strokeLinecap="round" />
                <path d="M 140 155 L 198 42" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
                {/* Hamon Folded Steel Wave Line */}
                <path d="M 145 148 Q 160 120 175 90 Q 185 70 196 45" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />
                {/* Gold Tsuba Handguard */}
                <ellipse cx="140" cy="155" rx="8" ry="5" transform="rotate(-60 140 155)" fill="url(#metallic-sheen)" stroke="#d97706" strokeWidth="2" />
                {/* Ray-skin Braided Tsuka Handle */}
                <path d="M 128 168 L 140 155" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />
                <path d="M 128 168 L 140 155" stroke="#eab308" strokeWidth="3" strokeDasharray="3 3" />
                <circle cx="126" cy="170" r="3.5" fill="#eab308" />
              </>
            ) : (
              // Sleek Single Ninja Katana
              <>
                <path d="M 140 155 L 195 48" stroke="url(#metallic-sheen)" strokeWidth="7" strokeLinecap="round" />
                <path d="M 140 155 L 195 48" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
                {/* Hamon Folded Steel Wave Line */}
                <path d="M 145 148 Q 160 120 175 90 Q 185 70 193 51" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 2" className="animate-pulse" />
                {/* Golden Tsuba Handguard */}
                <ellipse cx="140" cy="155" rx="8" ry="4.5" transform="rotate(-60 140 155)" fill="#eab308" stroke="#000" strokeWidth="2" />
                {/* Ray-skin Braided Tsuka Handle */}
                <path d="M 128 168 L 140 155" stroke="#18181b" strokeWidth="7" strokeLinecap="round" />
                <path d="M 128 168 L 140 155" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="2 3" />
                <circle cx="126" cy="170" r="3.5" fill="url(#metallic-sheen)" />
              </>
            )}
            {/* Slash Sparkle Effect */}
            <circle cx="196" cy="45" r="4" fill="#ffffff" className="animate-ping" />
          </g>
        )}

        {/* 3. Nůž (Tanto / Tactical Dagger) */}
        {custom?.weapon === 'Nůž' && (
          <g id="weapon-tanto">
            {/* Curved Tanto Blade */}
            <path d="M 142 148 L 185 85" stroke="url(#metallic-sheen)" strokeWidth="6" strokeLinecap="round" />
            <path d="M 142 148 L 185 85" stroke="#ffffff" strokeWidth="2" />
            {/* Serrated Back Blade */}
            <path d="M 152 138 L 155 133 M 162 123 L 165 118 M 172 108 L 175 103" stroke="#09090b" strokeWidth="2" />
            {/* Brass Guard */}
            <rect x="139" y="148" width="8" height="4" rx="1" transform="rotate(-55 139 148)" fill="#eab308" stroke="#000" strokeWidth="1" />
            {/* Dragon Head Pommel Handle */}
            <path d="M 130 162 L 142 148" stroke="#18181b" strokeWidth="6" strokeLinecap="round" />
            <circle cx="128" cy="164" r="4" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="1" />
          </g>
        )}

        {/* 4. Sekera (Dlouhá sekera / Krátká sekera / Tomahawks) */}
        {(custom?.weapon?.includes('sekera') || custom?.weapon?.includes('Sekera')) && (
          <g id="weapon-axe">
            {/* Reinforced Hardwood Handle */}
            <path d="M 138 172 L 185 55" stroke="#381a08" strokeWidth="7" strokeLinecap="round" />
            <path d="M 138 172 L 185 55" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            {/* Crescent Double Axe Head */}
            <path d="M 175 75 Q 212 52 202 92 Q 172 82 175 75 Z" fill="url(#metallic-sheen)" stroke="#0f172a" strokeWidth="2" />
            <path d="M 170 70 Q 140 48 152 88 Q 170 78 170 70 Z" fill="url(#metallic-sheen)" stroke="#0f172a" strokeWidth="2" />
            {/* Gold Engraved Dragon Motif */}
            <circle cx="180" cy="78" r="4" fill="#eab308" stroke="#78350f" strokeWidth="1" />
            {/* Razor Edge Highlight */}
            <path d="M 212 52 Q 206 72 202 92" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M 140 48 Q 148 68 152 88" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        )}

        {/* 5. Kyj & Kladivo (Kanabo Spiked Club / Runed Warhammer) */}
        {(custom?.weapon === 'Kyj' || custom?.weapon === 'Kladivo') && (
          <g id="weapon-hammer-club">
            {custom?.weapon === 'Kladivo' ? (
              // Engraved Runed Warhammer
              <>
                <path d="M 138 170 L 182 62" stroke="#381a08" strokeWidth="8" strokeLinecap="round" />
                <rect x="168" y="52" width="30" height="26" rx="4" transform="rotate(-30 168 52)" fill="url(#metallic-sheen)" stroke="#0f172a" strokeWidth="2.5" />
                {/* Glowing Blue Ancient Runes */}
                <path d="M 172 60 L 188 52 M 176 68 L 192 60" stroke="#38bdf8" strokeWidth="2" className="animate-pulse" />
                {/* Spike Tip */}
                <polygon points="196,48 206,42 192,58" fill="#cbd5e1" stroke="#000" strokeWidth="1.5" />
              </>
            ) : (
              // Iron Spiked Kanabo Tetsubo
              <>
                <path d="M 138 170 L 188 52" stroke="#18181b" strokeWidth="11" strokeLinecap="round" />
                <path d="M 138 170 L 188 52" stroke="#3f3f46" strokeWidth="7" strokeLinecap="round" />
                {/* Steel Spikes & Studs */}
                <circle cx="160" cy="115" r="2.5" fill="#ef4444" />
                <circle cx="170" cy="92" r="2.5" fill="#ef4444" />
                <circle cx="180" cy="70" r="2.5" fill="#ef4444" />
                <circle cx="168" cy="122" r="2.5" fill="#ffffff" />
                <circle cx="178" cy="98" r="2.5" fill="#ffffff" />
                {/* Leather Handle Wrap */}
                <path d="M 138 170 L 152 138" stroke="#78350f" strokeWidth="9" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {/* 6. Čep / Řemdih (Spiked Morningstar Flail) */}
        {(custom?.weapon === 'Cep' || custom?.weapon?.includes('Čep')) && (
          <g id="weapon-flail">
            {/* Wooden Handle */}
            <path d="M 138 165 L 168 120" stroke="#381a08" strokeWidth="7" strokeLinecap="round" />
            <path d="M 138 165 L 168 120" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
            {/* Steel Chain Links */}
            <path d="M 168 120 C 178 110, 185 105, 192 92" stroke="url(#metallic-sheen)" strokeWidth="3.5" strokeDasharray="3 3" />
            {/* Spiked Iron Ball */}
            <circle cx="196" cy="88" r="15" fill="url(#metallic-sheen)" stroke="#000" strokeWidth="2" />
            {/* Spikes */}
            <polygon points="196,68 200,78 192,78" fill="#e2e8f0" />
            <polygon points="216,88 206,92 206,84" fill="#e2e8f0" />
            <polygon points="196,108 192,98 200,98" fill="#e2e8f0" />
            <polygon points="176,88 186,84 186,92" fill="#e2e8f0" />
            <circle cx="196" cy="88" r="6" fill="#ef4444" opacity="0.8" className="animate-pulse" />
          </g>
        )}
      </svg>
    </div>
  );
};
