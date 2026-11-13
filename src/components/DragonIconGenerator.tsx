import React, { useState } from 'react';
import { PavlikCustomization, PlayerRole } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Sparkles, Check, Download, AlertCircle, RefreshCw, Shield } from 'lucide-react';

interface DragonIconGeneratorProps {
  pavlikCustom: PavlikCustomization;
  appliedAvatars: Record<PlayerRole, string | null>;
  onApplyAvatar: (role: PlayerRole, avatarUrl: string) => void;
}

const COLOR_HEX_MAP: Record<string, string> = {
  Červená: '#dc2626',
  Žlutá: '#eab308',
  Oranžová: '#f97316',
  Černá: '#27272a',
  Modrá: '#2563eb',
  Zlatá: '#d97706',
  Zelená: '#16a34a',
  Fialová: '#9333ea',
  Rudá: '#b91c1c',
};

const DRAGON_ATTRIBUTES: Record<
  'MAPATA' | 'OHNIVAK',
  {
    label: string;
    colors: string[];
    weapons: string[];
    eyeColor: string;
  }
> = {
  MAPATA: {
    label: 'Černý drak Mapata',
    colors: ['Černá', 'Fialová', 'Modrá', 'Zlatá'],
    weapons: ['Škorpioní bodec', 'Jed 100 zmijí', 'Stínové drápy'],
    eyeColor: 'Bílá',
  },
  OHNIVAK: {
    label: 'Rudý drak Ohnivák',
    colors: ['Rudá', 'Oranžová', 'Zlatá', 'Červená'],
    weapons: ['Plamenný dech', 'Ohnivé drápy', 'Dubový ocas'],
    eyeColor: 'Žlutá',
  },
};

export const DragonIconGenerator: React.FC<DragonIconGeneratorProps> = ({
  pavlikCustom,
  appliedAvatars,
  onApplyAvatar,
}) => {
  const [selectedRole, setSelectedRole] = useState<PlayerRole>('PAVLIK');
  const [dragonColor, setDragonColor] = useState<Record<'MAPATA' | 'OHNIVAK', string>>({
    MAPATA: 'Černá',
    OHNIVAK: 'Rudá',
  });
  const [dragonWeapon, setDragonWeapon] = useState<Record<'MAPATA' | 'OHNIVAK', string>>({
    MAPATA: 'Škorpioní bodec',
    OHNIVAK: 'Plamenný dech',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<Record<PlayerRole, string | null>>({
    PAVLIK: null,
    MAPATA: null,
    OHNIVAK: null,
  });
  const [imgFailed, setImgFailed] = useState(false);

  const activeColor =
    selectedRole === 'PAVLIK' ? pavlikCustom.suitColor : dragonColor[selectedRole];
  const activeWeapon =
    selectedRole === 'PAVLIK' ? pavlikCustom.weapon : dragonWeapon[selectedRole];
  const activeCharacterName =
    selectedRole === 'PAVLIK'
      ? 'Ninja Pavlík'
      : DRAGON_ATTRIBUTES[selectedRole].label;
  const activeEyeColor =
    selectedRole === 'PAVLIK'
      ? pavlikCustom.eyeColor
      : DRAGON_ATTRIBUTES[selectedRole].eyeColor;

  const accentHex = COLOR_HEX_MAP[activeColor] || '#dc2626';
  const currentPreviewUrl = generatedImages[selectedRole];
  const isApplied =
    Boolean(currentPreviewUrl) && appliedAvatars[selectedRole] === currentPreviewUrl;

  const handleGenerateIcon = async () => {
    soundEngine.playClick();
    setIsGenerating(true);
    setErrorMessage(null);
    setImgFailed(false);

    try {
      const response = await fetch('/api/dragon-icon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character: activeCharacterName,
          color: activeColor,
          weapon: activeWeapon,
          eyeColor: activeEyeColor,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.imageUrl) {
        setErrorMessage(
          data.message || 'Generování přes Imagen se nezdařilo. Zkontrolujte API klíč v Settings > Secrets.'
        );
        return;
      }

      setGeneratedImages((prev) => ({
        ...prev,
        [selectedRole]: data.imageUrl,
      }));
      onApplyAvatar(selectedRole, data.imageUrl);
      soundEngine.playDragonGrowl();
    } catch {
      setErrorMessage(
        'Nepodařilo se spojit se serverem pro generování ikony. Používá se lokální erb postavy.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!currentPreviewUrl) return;
    soundEngine.playClick();
    const link = document.createElement('a');
    link.href = currentPreviewUrl;
    link.download = `dragon-egg-${selectedRole.toLowerCase()}-icon.png`;
    link.click();
  };

  return (
    <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-red-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-400" />
            <span>Generátor ikon (Imagen)</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Vytváří vlastní 1:1 avatary podle zvolené barvy a zbraně postavy.
          </p>
        </div>

        {/* Character Selector Tabs */}
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10">
          {(
            [
              { role: 'PAVLIK', label: 'Pavlík' },
              { role: 'MAPATA', label: 'Mapata' },
              { role: 'OHNIVAK', label: 'Ohnivák' },
            ] as const
          ).map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedRole(item.role);
                setErrorMessage(null);
                setImgFailed(false);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                selectedRole === item.role
                  ? 'bg-red-600/40 text-white border border-red-500/50'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        {/* 1:1 Avatar Preview Frame */}
        <div className="sm:col-span-5 flex flex-col items-center">
          <div className="relative w-40 h-40 rounded-2xl overflow-hidden border border-white/15 bg-zinc-950 flex items-center justify-center shadow-xl">
            {currentPreviewUrl && !imgFailed ? (
              <img
                src={currentPreviewUrl}
                alt={`Avatar ikona pro ${activeCharacterName} (${activeColor}, ${activeWeapon})`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              /* High-craft SVG Crest Fallback matching Color & Weapon attributes */
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full"
                aria-label={`Erb ${activeCharacterName}`}
              >
                <defs>
                  <radialGradient id={`crest-bg-${selectedRole}`} cx="50%" cy="45%" r="60%">
                    <stop offset="0%" stopColor={accentHex} stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#09090b" />
                  </radialGradient>
                </defs>
                <rect width="120" height="120" fill={`url(#crest-bg-${selectedRole})`} />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke={accentHex}
                  strokeWidth="2.5"
                  strokeOpacity="0.7"
                />
                <polygon
                  points="60,16 96,34 90,78 60,104 30,78 24,34"
                  fill="#18181b"
                  stroke={accentHex}
                  strokeWidth="2"
                />
                {selectedRole === 'PAVLIK' ? (
                  <>
                    <circle cx="60" cy="52" r="18" fill={accentHex} stroke="#000" strokeWidth="2" />
                    <path d="M 46 48 Q 60 44 74 48 L 74 56 Q 60 58 46 56 Z" fill="#09090b" />
                    <circle cx="53" cy="52" r="2.5" fill={pavlikCustom.eyeColor === 'Modrá' ? '#38bdf8' : '#ef4444'} />
                    <circle cx="67" cy="52" r="2.5" fill={pavlikCustom.eyeColor === 'Modrá' ? '#38bdf8' : '#ef4444'} />
                    {/* Crossed weapon blades */}
                    <line x1="36" y1="86" x2="84" y2="38" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
                    <line x1="84" y1="86" x2="36" y2="38" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    {/* Dragon Winged Crest */}
                    <path
                      d="M 60 32 L 72 48 L 88 40 L 78 64 L 60 88 L 42 64 L 32 40 L 48 48 Z"
                      fill={accentHex}
                      stroke="#f8fafc"
                      strokeOpacity="0.4"
                      strokeWidth="1.5"
                    />
                    <circle cx="53" cy="54" r="2.8" fill="#ffffff" />
                    <circle cx="67" cy="54" r="2.8" fill="#ffffff" />
                  </>
                )}
              </svg>
            )}

            {isGenerating && (
              <div className="absolute inset-0 bg-black/75 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-6 h-6 text-red-400 animate-spin" />
                <span className="text-[11px] font-mono text-zinc-200">Generuji...</span>
              </div>
            )}
          </div>

          <div className="mt-2 flex items-center gap-2 text-xs text-zinc-400">
            <span>{activeColor}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[140px]">{activeWeapon}</span>
          </div>
        </div>

        {/* Attributes & Controls */}
        <div className="sm:col-span-7 space-y-3">
          {selectedRole === 'PAVLIK' ? (
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">Postava</span>
                <span className="font-semibold text-white">Ninja Pavlík</span>
              </div>
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">Zvolená barva</span>
                <span className="font-semibold text-white">{pavlikCustom.suitColor}</span>
              </div>
              <div className="flex items-center justify-between text-zinc-300">
                <span className="text-zinc-400">Zvolená zbraň</span>
                <span className="font-semibold text-white">{pavlikCustom.weapon}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Barva šupin
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {DRAGON_ATTRIBUTES[selectedRole].colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDragonColor((prev) => ({ ...prev, [selectedRole]: c }));
                      }}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition whitespace-nowrap truncate ${
                        dragonColor[selectedRole] === c
                          ? 'bg-red-600/30 border-red-500 text-white'
                          : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                  Zbraň / Schopnost
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {DRAGON_ATTRIBUTES[selectedRole].weapons.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setDragonWeapon((prev) => ({ ...prev, [selectedRole]: w }));
                      }}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] font-semibold transition truncate ${
                        dragonWeapon[selectedRole] === w
                          ? 'bg-red-600/30 border-red-500 text-white'
                          : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleGenerateIcon}
              disabled={isGenerating}
              className="flex-1 min-w-[160px] py-2.5 px-4 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isGenerating ? 'Generuji ikonu...' : 'Vygenerovat ikonu'}</span>
            </button>

            {currentPreviewUrl && !imgFailed && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onApplyAvatar(selectedRole, currentPreviewUrl);
                  }}
                  className={`py-2.5 px-3.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
                    isApplied
                      ? 'bg-emerald-600/30 border-emerald-500/50 text-emerald-200'
                      : 'bg-white/5 border-white/15 text-zinc-200 hover:bg-white/10'
                  }`}
                >
                  {isApplied ? <Check className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                  <span>{isApplied ? 'Použito' : 'Použít'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  aria-label="Stáhnout vygenerovanou ikonu"
                  className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 text-xs font-bold transition flex items-center gap-1 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
