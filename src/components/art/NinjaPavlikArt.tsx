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
      case 'temně hnědé':
      case 'hnědé':
      case 'brown':
        return '#451a03';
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
  const weapon = custom?.weapon || 'Kopí';

  const dimensions = {
    sm: 'w-16 h-16',
    md: 'w-28 h-28',
    lg: 'w-40 h-40',
    xl: 'w-56 h-56',
  }[size];

  const uid = `${suitHex.replace('#', '')}-${eyeHex.replace('#', '')}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center transform-gpu transition-all duration-300 hover:scale-105 ${dimensions} ${className}`}
    >
      {/* Ambient Aura */}
      <div
        className="absolute inset-0 rounded-full opacity-35 blur-xl transition-all"
        style={{
          background: `radial-gradient(circle, ${suitHex} 0%, rgba(0,0,0,0) 70%)`,
        }}
      />

      <svg
        viewBox="0 0 220 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 filter drop-shadow-[0_14px_22px_rgba(0,0,0,0.9)]"
      >
        <defs>
          {/* Shinobi Cloth Shading */}
          <linearGradient id={`suit-grad-${uid}`} x1="0.2" y1="0.1" x2="0.85" y2="0.95">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="25%" stopColor={suitHex} />
            <stop offset="78%" stopColor={suitHex} />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          {/* Ninja Hood Spherical Shading */}
          <radialGradient id={`head-grad-${uid}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="32%" stopColor={suitHex} />
            <stop offset="85%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#050505" />
          </radialGradient>

          {/* Forged Steel Blade Gradient */}
          <linearGradient id="forged-steel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="35%" stopColor="#cbd5e1" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>

          {/* Dark Blade Spine / Iron Gradient */}
          <linearGradient id="dark-iron" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#52525b" />
            <stop offset="50%" stopColor="#27272a" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>

          {/* Ash & Walnut Hardwood Shaft Gradient */}
          <linearGradient id="hardwood-shaft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="50%" stopColor="#5c2808" />
            <stop offset="100%" stopColor="#2b1203" />
          </linearGradient>

          {/* Brass / Bronze Collar Gradient */}
          <linearGradient id="brass-trim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </linearGradient>

          {/* Glowing Eye Radial Aura */}
          <radialGradient id={`eye-glow-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor={eyeHex} />
            <stop offset="100%" stopColor={eyeHex} stopOpacity="0" />
          </radialGradient>

          {/* Subtle Shinobi Cloth Weave */}
          <pattern id="shinobi-weave" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M 0 4 L 8 4 M 4 0 L 4 8" stroke="#ffffff" strokeWidth="0.4" strokeOpacity="0.07" />
          </pattern>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="100" cy="206" rx="52" ry="7" fill="#000000" opacity="0.55" />

        {/* Back Scabbard for Sword Weapons (no heavy armor!) */}
        {(weapon === 'Krátký meč' || weapon === 'Dlouhý meč') && (
          <g id="ninja-scabbard">
            <polygon points="48,168 18,92 26,88 55,164" fill="#09090b" stroke="#27272a" strokeWidth="1.5" />
            <polygon points="22,90 16,76 23,73 27,88" fill="#ca8a04" stroke="#000" strokeWidth="1" />
            <rect x="40" y="138" width="9" height="4" transform="rotate(-22 40 138)" fill="#dc2626" />
          </g>
        )}

        {/* Multi-Spike Anime Shinobi Hair Crown (No knight plume) */}
        <path
          d="M 56 66 L 48 40 L 67 48 L 70 20 L 88 36 L 100 11 L 114 36 L 132 19 L 135 48 L 154 40 L 144 66 Z"
          fill={hairHex}
          stroke="#000000"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M 74 28 L 88 40 L 100 18 L 112 40 L 126 28"
          stroke="#ffffff"
          strokeWidth="1.2"
          strokeOpacity="0.22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Agile Ninja Legs with Shin Wraps (Kyahan) & Split-Toe Tabi Boots */}
        <g id="pavlik-ninja-legs">
          {/* Left Leg */}
          <g
            transform={isWalking && activeLeg === 'LEFT' ? 'translate(-8, -8) rotate(-8 72 175)' : 'translate(0, 0)'}
            className="transition-transform duration-200"
          >
            <path
              d="M 60 170 L 50 198 L 76 198 L 82 170 Z"
              fill={`url(#suit-grad-${uid})`}
              stroke="#09090b"
              strokeWidth="2.5"
            />
            <path d="M 55 182 L 78 184 M 53 189 L 77 191" stroke="#09090b" strokeWidth="2.5" />
            <path d="M 48 197 L 77 197 L 78 206 L 42 206 Z" fill="#09090b" stroke="#000" strokeWidth="2" />
            <path d="M 42 206 Q 55 209 68 207" stroke="#52525b" strokeWidth="1.5" />
          </g>

          {/* Right Leg */}
          <g
            transform={isWalking && activeLeg === 'RIGHT' ? 'translate(8, -8) rotate(8 128 175)' : 'translate(0, 0)'}
            className="transition-transform duration-200"
          >
            <path
              d="M 118 170 L 124 198 L 150 198 L 140 170 Z"
              fill={`url(#suit-grad-${uid})`}
              stroke="#09090b"
              strokeWidth="2.5"
            />
            <path d="M 122 184 L 145 182 M 123 191 L 147 189" stroke="#09090b" strokeWidth="2.5" />
            <path d="M 123 197 L 152 197 L 158 206 L 122 206 Z" fill="#09090b" stroke="#000" strokeWidth="2" />
            <path d="M 122 206 Q 138 209 150 207" stroke="#52525b" strokeWidth="1.5" />
          </g>
        </g>

        {/* Left Ninja Arm & Cloth Forearm Wrap (No Armor Pauldrons) */}
        <g id="pavlik-left-arm">
          <path
            d="M 56 128 C 42 136, 36 150, 44 162 L 56 156 C 52 148, 56 140, 64 136 Z"
            fill={`url(#suit-grad-${uid})`}
            stroke="#09090b"
            strokeWidth="2.5"
          />
          <path d="M 42 150 L 54 146 M 44 156 L 56 152" stroke="#09090b" strokeWidth="2" />
          <circle cx="50" cy="160" r="6.5" fill="#18181b" stroke="#000" strokeWidth="1.5" />
        </g>

        {/* Sleek Shinobi Torso Tunic (No Breastplate, No Cape) */}
        <path
          d="M 54 126 Q 100 112 146 126 L 144 176 Q 100 182 56 176 Z"
          fill={`url(#suit-grad-${uid})`}
          stroke="#09090b"
          strokeWidth="3"
        />
        <path
          d="M 54 126 Q 100 112 146 126 L 144 176 Q 100 182 56 176 Z"
          fill="url(#shinobi-weave)"
        />

        {/* Shinobi V-Collar & Crisscross Cloth Sash */}
        <path d="M 74 121 L 100 144 L 126 121" stroke="#09090b" strokeWidth="4" fill="none" />
        <path d="M 62 128 L 138 173" stroke="#09090b" strokeWidth="7" strokeLinecap="round" />
        <path d="M 62 128 L 138 173" stroke="#27272a" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 138 128 L 62 173" stroke="#09090b" strokeWidth="7" strokeLinecap="round" />
        <path d="M 138 128 L 62 173" stroke="#27272a" strokeWidth="3.5" strokeLinecap="round" />

        {/* Waist Obi Belt & Trailing Cloth Sash */}
        <path d="M 56 168 Q 100 174 144 168 L 145 178 Q 100 184 55 178 Z" fill="#09090b" stroke="#000" strokeWidth="1.5" />
        <path d="M 68 178 L 58 195 L 67 194 L 74 179 Z" fill={suitHex} stroke="#09090b" strokeWidth="1.5" />

        {/* Subtle Dark Iron Shuriken Belt Clasp */}
        <circle cx="100" cy="151" r="7" fill="#18181b" stroke="#52525b" strokeWidth="1.5" />
        <polygon points="100,145 102,149 106,151 102,153 100,157 98,153 94,151 98,149" fill="#cbd5e1" />

        {/* Right Ninja Arm & Wrapped Hand Holding Weapon */}
        <g id="pavlik-right-arm">
          <path
            d="M 144 128 C 156 135, 160 148, 152 158 L 140 152 C 145 144, 142 138, 136 136 Z"
            fill={`url(#suit-grad-${uid})`}
            stroke="#09090b"
            strokeWidth="2.5"
          />
          <path d="M 143 145 L 155 149 M 141 151 L 153 154" stroke="#09090b" strokeWidth="2" />
        </g>

        {/* Sculpted Shinobi Hooded Head & V-Mask Jawline */}
        <path
          d="M 57 78 C 56 44, 144 44, 143 78 C 143 104, 122 121, 100 122 C 78 121, 57 104, 57 78 Z"
          fill={`url(#head-grad-${uid})`}
          stroke="#000"
          strokeWidth="3.2"
        />
        <path d="M 66 96 L 100 112 L 134 96" stroke="#09090b" strokeWidth="2.2" strokeOpacity="0.65" fill="none" />

        {/* Flowing Ninja Headband Tails */}
        <path
          d="M 142 66 Q 174 56 188 74 Q 165 74 142 72 Z"
          fill={suitHex}
          stroke="#000"
          strokeWidth="2"
        />
        <path
          d="M 142 72 Q 178 82 178 102 Q 158 88 142 78 Z"
          fill={suitHex}
          stroke="#000"
          strokeWidth="2"
        />

        {/* Angular Eye Opening Inset */}
        <path d="M 67 68 L 100 72 L 133 68 Q 133 88 100 91 Q 67 88 67 68 Z" fill="#000000" />
        <path
          d="M 69 70 L 100 74 L 131 70 Q 131 86 100 88 Q 69 86 69 70 Z"
          fill="#1c1917"
          stroke="#44403c"
          strokeWidth="1.4"
        />

        {/* Fierce Slanted Ninja Eyes */}
        <circle cx="85" cy="79" r="12" fill={`url(#eye-glow-${uid})`} opacity="0.75" />
        <circle cx="115" cy="79" r="12" fill={`url(#eye-glow-${uid})`} opacity="0.75" />
        <path d="M 75 74 L 94 79 Q 86 85 76 81 Z" fill={eyeHex} stroke="#000" strokeWidth="1" />
        <path d="M 125 74 L 106 79 Q 114 85 124 81 Z" fill={eyeHex} stroke="#000" strokeWidth="1" />
        <ellipse cx="85" cy="79" rx="2.1" ry="4" fill="#000000" />
        <ellipse cx="115" cy="79" rx="2.1" ry="4" fill="#000000" />
        <circle cx="83" cy="77" r="1.7" fill="#ffffff" />
        <circle cx="113" cy="77" r="1.7" fill="#ffffff" />

        {/* Crying Tears */}
        {pose === 'crying' && (
          <g>
            <path d="M 86 84 Q 84 100 80 118" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="5 3" />
            <path d="M 114 84 Q 116 100 120 118" stroke="#38bdf8" strokeWidth="3.5" strokeDasharray="5 3" />
            <circle cx="80" cy="120" r="3" fill="#38bdf8" />
            <circle cx="120" cy="120" r="3" fill="#38bdf8" />
          </g>
        )}

        {/* Shinobi Forehead Plate (Hitai-ate) */}
        <path
          d="M 74 54 Q 100 50 126 54 L 124 64 Q 100 60 76 64 Z"
          fill="url(#forged-steel)"
          stroke="#0f172a"
          strokeWidth="2"
        />
        <path d="M 77 56 Q 100 52 123 56" stroke="#ffffff" strokeWidth="1.2" />
        <circle cx="82" cy="59" r="1.3" fill="#09090b" />
        <circle cx="118" cy="59" r="1.3" fill="#09090b" />

        {/* ================================================================= */}
        {/* REALISTIC FORGED WEAPONS (All 10 Weapons Distinct & Recognizable) */}
        {/* ================================================================= */}

        {/* 1. KOPÍ (Leaf-Bladed Spear) */}
        {weapon === 'Kopí' && (
          <g id="weapon-spear" transform={pose === 'attack' ? 'rotate(12 146 154)' : undefined}>
            {/* Long Ash Shaft Polygon */}
            <polygon points="120,198 186,44 191,47 125,200" fill="url(#hardwood-shaft)" stroke="#09090b" strokeWidth="1.5" />
            {/* Butt Cap */}
            <polygon points="118,202 120,197 126,199 123,205" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            {/* Leather Grip Wrap */}
            <polygon points="140,152 150,128 156,131 146,155" fill="#18181b" stroke="#000" strokeWidth="1" />
            {/* Crimson Horsehair Tassel */}
            <path d="M 183 52 C 194 58, 202 68, 198 78 C 192 70, 186 64, 180 57 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
            {/* Brass Socket Collar */}
            <polygon points="183,50 187,41 193,44 189,53" fill="url(#brass-trim)" stroke="#000" strokeWidth="1.2" />
            {/* Leaf-Shaped Double-Edged Spearhead */}
            <path
              d="M 188 43 L 184 32 L 208 8 L 198 38 L 191 45 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Central Spear Ridge & Sharp Bevel */}
            <line x1="190" y1="43" x2="208" y2="8" stroke="#ffffff" strokeWidth="1.5" />
            <path d="M 184 32 L 208 8" stroke="#f8fafc" strokeWidth="1.2" />
          </g>
        )}

        {/* 2. PIKA (Extra-Long Armor-Piercing Pike) */}
        {weapon === 'Pika' && (
          <g id="weapon-pike" transform={pose === 'attack' ? 'rotate(10 146 154)' : undefined}>
            {/* Long Slender Hardwood Pike Pole */}
            <polygon points="104,212 184,38 189,40 109,214" fill="url(#hardwood-shaft)" stroke="#09090b" strokeWidth="1.5" />
            {/* Iron Reinforcing Langets */}
            <polygon points="172,64 184,38 189,40 177,66" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            {/* Cross-Lug Socket */}
            <polygon points="178,44 195,38 193,43 180,48" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            {/* Elongated Diamond Bodkin Spearhead */}
            <polygon
              points="185,39 182,29 213,4 193,34 189,41"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            <line x1="187" y1="39" x2="213" y2="4" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        )}

        {/* 3. KRÁTKÝ MEČ (Sleek Ninja Wakizashi / Short Sword) */}
        {weapon === 'Krátký meč' && (
          <g id="weapon-short-sword" transform={pose === 'attack' ? 'rotate(18 146 154)' : undefined}>
            {/* Curved Steel Blade Polygon */}
            <path
              d="M 148 142 L 194 74 L 201 63 L 188 70 L 143 138 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Dark Spine (Mune) vs Bright Cutting Edge (Ha) */}
            <path d="M 143 138 L 188 70 L 201 63" stroke="#475569" strokeWidth="1.5" fill="none" />
            <path d="M 148 142 L 194 74 L 201 63" stroke="#ffffff" strokeWidth="1.8" fill="none" />
            {/* Iron Tsuba Guard */}
            <polygon points="139,135 153,144 151,148 137,139" fill="url(#brass-trim)" stroke="#000" strokeWidth="1.2" />
            {/* Wrapped Tsuka Grip */}
            <polygon points="130,159 141,141 147,145 136,163" fill="#18181b" stroke="#000" strokeWidth="1.5" />
            <path d="M 133 155 L 138 158 M 136 150 L 141 153 M 139 145 L 144 148" stroke="#dc2626" strokeWidth="1.5" />
            {/* Pommel Cap */}
            <polygon points="128,162 130,158 136,162 134,166" fill="url(#brass-trim)" stroke="#000" strokeWidth="1" />
          </g>
        )}

        {/* 4. DLOUHÝ MEČ (Two-Handed Longsword / Odachi) */}
        {weapon === 'Dlouhý meč' && (
          <g id="weapon-long-sword" transform={pose === 'attack' ? 'rotate(16 146 154)' : undefined}>
            {/* Extended Tapered Steel Blade */}
            <path
              d="M 150 138 L 203 38 L 210 20 L 196 34 L 143 134 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            {/* Central Fuller Groove */}
            <line x1="149" y1="132" x2="198" y2="40" stroke="#475569" strokeWidth="1.5" />
            {/* Razor Cutting Edge Highlight */}
            <path d="M 150 138 L 203 38 L 210 20" stroke="#ffffff" strokeWidth="2" fill="none" />
            {/* Crossguard / Tsuba */}
            <polygon points="136,130 158,142 156,146 134,134" fill="url(#brass-trim)" stroke="#000" strokeWidth="1.4" />
            {/* Long Two-Handed Hilt */}
            <polygon points="122,164 143,136 150,140 129,168" fill="#451a03" stroke="#000" strokeWidth="1.5" />
            <path d="M 127 161 L 132 164 M 132 154 L 137 157 M 137 147 L 142 150" stroke="#eab308" strokeWidth="1.5" />
            {/* Heavy Pommel */}
            <circle cx="123" cy="167" r="4.5" fill="url(#brass-trim)" stroke="#000" strokeWidth="1.4" />
          </g>
        )}

        {/* 5. NŮŽ (Tactical Combat Dagger / Tanto) */}
        {weapon === 'Nůž' && (
          <g id="weapon-dagger" transform={pose === 'attack' ? 'rotate(20 146 154)' : undefined}>
            {/* Wide Beveled Steel Blade */}
            <polygon
              points="146,143 153,147 186,102 189,90 177,98"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
            {/* Fuller & Serrated Back Edge */}
            <line x1="152" y1="141" x2="180" y2="103" stroke="#475569" strokeWidth="1.2" />
            <path d="M 153 147 L 186 102 L 189 90" stroke="#ffffff" strokeWidth="1.6" fill="none" />
            <path d="M 156 130 L 160 129 M 162 121 L 166 120 M 168 112 L 172 111" stroke="#09090b" strokeWidth="1.5" />
            {/* Brass Crossguard */}
            <polygon points="141,139 156,149 154,152 139,142" fill="url(#brass-trim)" stroke="#000" strokeWidth="1.2" />
            {/* Cord-Wrapped Grip & Ring Pommel */}
            <polygon points="133,157 144,143 150,147 139,161" fill="#18181b" stroke="#000" strokeWidth="1.4" />
            <circle cx="134" cy="161" r="4" fill="none" stroke="url(#forged-steel)" strokeWidth="2" />
          </g>
        )}

        {/* 6. DLOUHÁ SEKERA (Two-Handed Bearded Battle Axe) */}
        {weapon === 'Dlouhá sekera' && (
          <g id="weapon-long-axe" transform={pose === 'attack' ? 'rotate(15 146 154)' : undefined}>
            {/* Long Hardwood Haft */}
            <polygon points="122,196 177,42 183,44 128,198" fill="url(#hardwood-shaft)" stroke="#09090b" strokeWidth="1.5" />
            {/* Bottom Iron Butt Spike */}
            <polygon points="122,196 128,198 121,208" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            {/* Top Spear Tip */}
            <polygon points="177,42 183,44 185,28" fill="url(#forged-steel)" stroke="#000" strokeWidth="1.2" />
            {/* Forged Socket Collar */}
            <polygon points="168,62 179,66 184,52 173,48" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.5" />
            {/* Sweeping Bearded Battle Axe Blade */}
            <path
              d="M 176 50 C 194 44, 208 42, 214 52 C 216 74, 210 92, 198 104 C 190 88, 184 74, 174 64 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            {/* Dark Forged Inner Face */}
            <path
              d="M 176 52 C 190 49, 200 49, 206 55 C 207 72, 202 84, 194 94 C 188 82, 183 70, 175 62 Z"
              fill="url(#dark-iron)"
              opacity="0.75"
            />
            {/* Sharp Beveled Cutting Edge */}
            <path d="M 214 52 C 216 74, 210 92, 198 104" stroke="#ffffff" strokeWidth="2.5" fill="none" />
            {/* Rear Armor-Piercing Spike */}
            <polygon points="171,53 154,50 169,61" fill="url(#forged-steel)" stroke="#000" strokeWidth="1.2" />
          </g>
        )}

        {/* 7. KRÁTKÁ SEKERA (Compact One-Handed War Hatchet) */}
        {weapon === 'Krátká sekera' && (
          <g id="weapon-short-axe" transform={pose === 'attack' ? 'rotate(18 146 154)' : undefined}>
            {/* Curved Wooden Handle */}
            <path
              d="M 134 166 Q 152 135 170 92 L 176 95 Q 158 138 140 169 Z"
              fill="url(#hardwood-shaft)"
              stroke="#09090b"
              strokeWidth="1.5"
            />
            {/* Leather Grip */}
            <polygon points="134,166 144,148 150,151 140,169" fill="#18181b" stroke="#000" strokeWidth="1" />
            {/* Iron Socket */}
            <polygon points="164,104 174,108 179,95 169,91" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.4" />
            {/* Bearded Hatchet Blade */}
            <path
              d="M 173 93 C 188 86, 198 84, 203 93 C 204 109, 197 123, 187 128 C 183 116, 179 110, 170 105 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            <path d="M 203 93 C 204 109, 197 123, 187 128" stroke="#ffffff" strokeWidth="2.2" fill="none" />
            {/* Rear Hammer Poll */}
            <polygon points="167,95 158,92 157,100 165,103" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.2" />
          </g>
        )}

        {/* 8. KYJ (Iron-Shod Spiked Kanabo War Club) */}
        {weapon === 'Kyj' && (
          <g id="weapon-club" transform={pose === 'attack' ? 'rotate(16 146 154)' : undefined}>
            {/* Tapered Heavy Club Silhouette (Narrow Grip -> Thick Octagonal Head) */}
            <polygon
              points="132,168 138,171 196,62 182,54"
              fill="url(#hardwood-shaft)"
              stroke="#09090b"
              strokeWidth="2"
            />
            {/* Iron Barrel Bands */}
            <polygon points="154,126 164,132 167,127 157,121" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            <polygon points="166,102 178,109 181,103 169,96" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            <polygon points="178,78 192,86 196,79 182,71" fill="url(#dark-iron)" stroke="#000" strokeWidth="1" />
            {/* Steel Dome Cap */}
            <path d="M 182 54 Q 193 48 196 62 Z" fill="url(#forged-steel)" stroke="#000" strokeWidth="1.5" />
            {/* Projecting Forged Iron Spikes */}
            <polygon points="160,115 151,106 164,108" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="170,95 160,86 174,88" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="180,75 170,65 184,67" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="172,118 183,121 175,110" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="183,97 195,100 186,89" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="192,77 205,79 195,69" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            {/* Wrapped Leather Handle */}
            <polygon points="132,168 138,171 151,146 145,143" fill="#18181b" stroke="#000" strokeWidth="1.2" />
          </g>
        )}

        {/* 9. KLADIVO (Forged Steel Warhammer with Rear Armor Pick) */}
        {weapon === 'Kladivo' && (
          <g id="weapon-warhammer" transform={pose === 'attack' ? 'rotate(16 146 154)' : undefined}>
            {/* Reinforced Ash Haft */}
            <polygon points="128,176 177,64 183,66 134,178" fill="url(#hardwood-shaft)" stroke="#09090b" strokeWidth="1.6" />
            {/* Leather Handle Wrap */}
            <polygon points="132,168 144,142 150,145 138,171" fill="#18181b" stroke="#000" strokeWidth="1" />
            {/* Top Thrusting Spike */}
            <polygon points="177,64 184,67 188,46" fill="url(#forged-steel)" stroke="#0f172a" strokeWidth="1.4" />
            {/* Center Socket Block */}
            <polygon points="168,78 184,85 190,71 174,64" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.5" />
            {/* Heavy Beveled Striking Hammer Face (Right) */}
            <polygon
              points="188,69 208,76 202,94 182,85"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
            {/* Striking Face Plate */}
            <polygon points="206,75 212,77 205,96 200,94" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.2" />
            <line x1="205" y1="77" x2="199" y2="92" stroke="#ffffff" strokeWidth="1.5" />
            {/* Rear Curved Armor-Piercing Pick / Beak (Left) */}
            <path
              d="M 173 66 L 148 64 L 169 78 Z"
              fill="url(#forged-steel)"
              stroke="#0f172a"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* 10. ČEP (ŘEMDIH) (Spiked Morningstar Flail with Chain Links) */}
        {(weapon === 'Čep (řemdih)' || weapon.includes('Čep')) && (
          <g id="weapon-flail" transform={pose === 'attack' ? 'rotate(14 146 154)' : undefined}>
            {/* Wooden Handle */}
            <polygon points="133,166 164,116 170,119 139,169" fill="url(#hardwood-shaft)" stroke="#09090b" strokeWidth="1.5" />
            <polygon points="133,166 145,147 151,150 139,169" fill="#18181b" stroke="#000" strokeWidth="1" />
            {/* Iron Socket & Loop */}
            <circle cx="168" cy="116" r="4" fill="url(#dark-iron)" stroke="#000" strokeWidth="1.5" />
            {/* Interlocking Steel Chain Links */}
            <ellipse cx="174" cy="108" rx="4.5" ry="2.5" transform="rotate(-55 174 108)" fill="none" stroke="url(#forged-steel)" strokeWidth="2.5" />
            <ellipse cx="180" cy="100" rx="4.5" ry="2.5" transform="rotate(-35 180 100)" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
            <ellipse cx="187" cy="94" rx="4.5" ry="2.5" transform="rotate(-20 187 94)" fill="none" stroke="url(#forged-steel)" strokeWidth="2.5" />
            {/* Spiked Iron Morningstar Sphere */}
            <circle cx="198" cy="88" r="12" fill="url(#dark-iron)" stroke="#000" strokeWidth="2" />
            <circle cx="195" cy="84" r="5" fill="#64748b" opacity="0.45" />
            {/* Conical Steel Spikes */}
            <polygon points="195,76 201,76 198,64" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="195,100 201,100 198,112" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="210,85 210,91 220,88" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="205,78 209,82 215,72" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="205,98 209,94 215,104" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="187,82 191,78 181,73" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
            <polygon points="187,94 191,98 181,103" fill="url(#forged-steel)" stroke="#000" strokeWidth="1" />
          </g>
        )}

        {/* Right Hand Fingers Gripping the Weapon Handle */}
        <circle cx="146" cy="154" r="6.5" fill="#18181b" stroke="#000" strokeWidth="1.8" />
        <path d="M 142 152 L 150 152 M 142 156 L 150 156" stroke="#52525b" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
