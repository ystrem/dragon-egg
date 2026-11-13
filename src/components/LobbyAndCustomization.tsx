import React, { useState } from 'react';
import { PavlikCustomization, SuitColor, EyeColor, HairColor, PlayerSlot, PlayerRole } from '../types';
import { WEAPONS } from '../data/weapons';
import { soundEngine } from '../audio/soundEngine';
import { Sword, UserCheck, Bot, Sparkles, Play, Users, Box } from 'lucide-react';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';
import { MapataDragonArt } from './art/MapataDragonArt';
import { OhnivakDragonArt } from './art/OhnivakDragonArt';
import { HonzikDragonArt } from './art/HonzikDragonArt';
import { DragonIconGenerator } from './DragonIconGenerator';
import { Character3DViewer } from './three/Character3DViewer';

interface LobbyAndCustomizationProps {
  pavlikCustom: PavlikCustomization;
  onUpdatePavlikCustom: (custom: PavlikCustomization) => void;
  onLaunchGame: (slots: PlayerSlot[]) => void;
  onBack: () => void;
}

type PreviewHero = 'PAVLIK' | 'MAPATA' | 'OHNIVAK' | 'HONZIK';

export const LobbyAndCustomization: React.FC<LobbyAndCustomizationProps> = ({
  pavlikCustom,
  onUpdatePavlikCustom,
  onLaunchGame,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'CUSTOMIZE' | 'LOBBY'>('CUSTOMIZE');
  const [previewMode, setPreviewMode] = useState<'3D' | '2D'>('3D');
  const [previewHero, setPreviewHero] = useState<PreviewHero>('PAVLIK');
  const [appliedAvatars, setAppliedAvatars] = useState<Record<PlayerRole, string | null>>({
    PAVLIK: null,
    MAPATA: null,
    OHNIVAK: null,
  });

  // 3 Player Slots initialization
  const [slots, setSlots] = useState<PlayerSlot[]>([
    { role: 'PAVLIK', name: 'Pavlík (Ninja)', isReady: true, isAi: false, health: 100, maxHealth: 100, energy: 100 },
    { role: 'MAPATA', name: 'Mapata (Černý drak)', isReady: true, isAi: true, health: 180, maxHealth: 180, energy: 100 },
    { role: 'OHNIVAK', name: 'Ohnivák (Rudý drak)', isReady: true, isAi: true, health: 220, maxHealth: 220, energy: 100 },
  ]);

  const handleApplyAvatar = (role: PlayerRole, avatarUrl: string) => {
    setAppliedAvatars((prev) => ({ ...prev, [role]: avatarUrl }));
  };

  const selectedWeaponObj = WEAPONS.find((w) => w.name === pavlikCustom.weapon) || WEAPONS[0];

  const handleToggleSlotAi = (index: number) => {
    soundEngine.playClick();
    setSlots((prev) =>
      prev.map((slot, i) => {
        if (i === index && i !== 0) { // Player 1 is primary player
          return { ...slot, isAi: !slot.isAi, isReady: true };
        }
        return slot;
      })
    );
  };

  const allReady = slots.every((s) => s.isReady) && slots.length === 3;

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col p-4 sm:p-6 font-sans select-none overflow-y-auto">
      {/* Header Tabs */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6 z-10">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-2">
            <span>ÚPRAVA HRDINY & LOBBY</span>
          </h2>
          <p className="text-xs text-red-400 font-mono mt-1">Vyžadováni 3 hráči: Pavlík + Mapata + Ohnivák (Doprovod: Honzík)</p>
        </div>

        <div className="flex items-center gap-2 bg-white/5 backdrop-blur-md p-1 rounded-xl border border-white/10">
          <button
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('CUSTOMIZE');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition flex items-center gap-1.5 ${
              activeTab === 'CUSTOMIZE'
                ? 'bg-red-600/30 text-white border border-red-500/50 shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sword className="w-4 h-4 text-red-500" />
            <span>Pavlík Customizer</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playClick();
              setActiveTab('LOBBY');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition flex items-center gap-1.5 ${
              activeTab === 'LOBBY'
                ? 'bg-red-600/30 text-white border border-red-500/50 shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-red-500" />
            <span>Hráči (3/3)</span>
          </button>
        </div>
      </div>

      {/* TAB 1: NINJA PAVLÍK CUSTOMIZER */}
      {activeTab === 'CUSTOMIZE' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start z-10">
          {/* Left: Interactive Hero Preview & Stats */}
          <div className="lg:col-span-5 bg-zinc-950/90 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="w-full flex items-center justify-between mb-3">
              <div>
                <span className="text-xs font-mono uppercase text-red-500 font-bold tracking-widest">
                  {previewHero === 'PAVLIK'
                    ? 'Lidský Hrdina'
                    : previewHero === 'MAPATA'
                    ? 'Černý Drak'
                    : previewHero === 'OHNIVAK'
                    ? 'Rudý Drak'
                    : 'Lesní Drak'}
                </span>
                <h3 className="text-2xl font-black text-white">
                  {previewHero === 'PAVLIK'
                    ? 'Ninja Pavlík'
                    : previewHero === 'MAPATA'
                    ? 'Mapata'
                    : previewHero === 'OHNIVAK'
                    ? 'Ohnivák'
                    : 'Honzík'}
                </h3>
              </div>

              <div className="flex items-center gap-1 bg-white/5 p-1 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPreviewMode('3D');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                    previewMode === '3D'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Box className="w-3 h-3" />
                  <span>3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPreviewMode('2D');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer ${
                    previewMode === '2D'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  2D
                </button>
              </div>
            </div>

            {/* Quick Hero Switcher for Inspecting All 4 Main Characters */}
            <div className="w-full grid grid-cols-4 gap-1 bg-white/5 p-1 rounded-xl border border-white/10 mb-3">
              {(
                [
                  { id: 'PAVLIK', label: 'Pavlík' },
                  { id: 'MAPATA', label: 'Mapata' },
                  { id: 'OHNIVAK', label: 'Ohnivák' },
                  { id: 'HONZIK', label: 'Honzík' },
                ] as const
              ).map((hero) => (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPreviewHero(hero.id);
                  }}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    previewHero === hero.id
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {hero.label}
                </button>
              ))}
            </div>

            {/* Interactive 3D / 2D Hero Canvas Preview */}
            <div className="relative w-full h-72 bg-[#090b0f] rounded-xl border border-white/10 flex items-center justify-center mb-6 shadow-2xl overflow-hidden">
              {previewMode === '3D' ? (
                <Character3DViewer
                  pavlikCustom={pavlikCustom}
                  mode="embedded"
                  controlledSubject={previewHero}
                />
              ) : (
                <div className="p-4 flex items-center justify-center">
                  {previewHero === 'PAVLIK' && <NinjaPavlikArt custom={pavlikCustom} size="xl" />}
                  {previewHero === 'MAPATA' && <MapataDragonArt size="xl" />}
                  {previewHero === 'OHNIVAK' && <OhnivakDragonArt size="xl" />}
                  {previewHero === 'HONZIK' && <HonzikDragonArt size="xl" />}
                </div>
              )}
            </div>

            {/* Selected Weapon Info Card */}
            <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-red-400 font-bold uppercase tracking-wider font-mono">
                  Zbraň: {selectedWeaponObj.name}
                </span>
                <span className="text-[10px] bg-red-950/80 text-red-300 px-2 py-0.5 rounded border border-red-800">
                  {selectedWeaponObj.category}
                </span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed">{selectedWeaponObj.description}</p>

              {/* Weapon Stats Bars */}
              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Poškození (Damage)</span>
                  <span className="font-bold text-red-400 tabular-nums">{selectedWeaponObj.damage}</span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-red-600 h-full" style={{ width: `${selectedWeaponObj.damage}%` }} />
                </div>

                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Rychlost (Speed)</span>
                  <span className="font-bold text-yellow-400 tabular-nums">{selectedWeaponObj.speed}</span>
                </div>
                <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-yellow-500 h-full" style={{ width: `${selectedWeaponObj.speed}%` }} />
                </div>
              </div>
            </div>

            {appliedAvatars.PAVLIK && (
              <div className="mt-4 w-full flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-3">
                <img
                  src={appliedAvatars.PAVLIK}
                  alt="Vygenerovaný avatar Ninja Pavlíka"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-lg object-cover border border-white/15 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">Aktivní Imagen Avatar</p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {pavlikCustom.suitColor} · {pavlikCustom.weapon}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: Customization Controls */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Barva obleku */}
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-red-300">
                1. Barva obleku (Suit Color)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                {(['Červená', 'Žlutá', 'Oranžová', 'Černá', 'Modrá', 'Zlatá', 'Zelená', 'Fialová'] as SuitColor[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdatePavlikCustom({ ...pavlikCustom, suitColor: c });
                    }}
                    className={`py-2 px-2 rounded-xl border text-[11px] font-bold transition flex items-center justify-center gap-1.5 ${
                      pavlikCustom.suitColor === c
                        ? 'bg-red-600/30 border-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                        : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black shrink-0"
                      style={{
                        backgroundColor:
                          c === 'Červená'
                            ? '#ef4444'
                            : c === 'Žlutá'
                            ? '#eab308'
                            : c === 'Oranžová'
                            ? '#f97316'
                            : c === 'Modrá'
                            ? '#2563eb'
                            : c === 'Zlatá'
                            ? '#d97706'
                            : c === 'Zelená'
                            ? '#16a34a'
                            : c === 'Fialová'
                            ? '#9333ea'
                            : '#18181b',
                      }}
                    />
                    <span className="truncate">{c}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Barva očí & Vlasy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Eyes */}
              <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-red-300">
                  2. Barva očí (Eye Color)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Rudá', 'Modrá'] as EyeColor[]).map((eye) => (
                    <button
                      key={eye}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdatePavlikCustom({ ...pavlikCustom, eyeColor: eye });
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        pavlikCustom.eyeColor === eye
                          ? 'bg-red-600/30 border-red-500 text-white shadow-md'
                          : 'bg-white/5 border-white/10 text-zinc-400'
                      }`}
                    >
                      {eye} ({eye === 'Rudá' ? 'Agresivní' : 'Klidná'})
                    </button>
                  ))}
                </div>
              </div>

              {/* Hair */}
              <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-red-300">
                  3. Vlasy (Hair Color)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Černé', 'Temně hnědé'] as HairColor[]).map((h) => (
                    <button
                      key={h}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdatePavlikCustom({ ...pavlikCustom, hairColor: h });
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                        pavlikCustom.hairColor === h
                          ? 'bg-red-600/30 border-red-500 text-white shadow-md'
                          : 'bg-white/5 border-white/10 text-zinc-400'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Zbraně Selection (All 10 Weapons categorized) */}
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl space-y-4">
              <label className="text-xs font-bold uppercase tracking-wider text-red-300 flex items-center justify-between">
                <span>4. Výběr zbraně (Weapon Selection)</span>
                <span className="text-[10px] text-zinc-400 font-mono">10 Zbraní v 3 kategoriích</span>
              </label>

              <div className="space-y-4">
                {(['Bodné/Sečné', 'Drtivé', 'Sekery'] as const).map((cat) => (
                  <div key={cat} className="space-y-2">
                    <span className="text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
                      {cat}
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {WEAPONS.filter((w) => w.category === cat).map((w) => (
                        <button
                          key={w.name}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdatePavlikCustom({ ...pavlikCustom, weapon: w.name });
                          }}
                          className={`p-2.5 rounded-xl border text-left text-xs font-medium transition flex flex-col justify-between ${
                            pavlikCustom.weapon === w.name
                              ? 'bg-red-600/30 border-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'
                              : 'bg-white/5 border-white/10 text-zinc-300 hover:border-white/20'
                          }`}
                        >
                          <span className="font-bold">{w.name}</span>
                          <span className="text-[10px] text-zinc-400">DMG: {w.damage}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. DragonIconGenerator (Imagen Custom Avatar Generator) */}
            <DragonIconGenerator
              pavlikCustom={pavlikCustom}
              appliedAvatars={appliedAvatars}
              onApplyAvatar={handleApplyAvatar}
            />
          </div>
        </div>
      )}

      {/* TAB 2: MULTIPLAYER LOBBY (3 PLAYERS CONDITION) */}
      {activeTab === 'LOBBY' && (
        <div className="space-y-6 z-10">
          <div className="bg-red-950/30 backdrop-blur-md border border-red-500/30 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-red-500" />
              <div>
                <h4 className="text-sm font-bold text-white uppercase">Multiplayer Požadavek</h4>
                <p className="text-xs text-zinc-300">
                  Hra vyžaduje přesně 3 připojené role (Pavlík, Mapata, Ohnivák). Prázdné pozice lze okamžitě doplnit AI spolubojovníky.
                </p>
              </div>
            </div>
          </div>

          {/* 3 Player Slots Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Slot 1: Pavlík */}
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-red-400 uppercase font-mono">Hráč 1</span>
                  <span className="flex items-center gap-1 text-[11px] bg-red-600/30 border border-red-500/50 text-white px-2 py-0.5 rounded-full font-bold">
                    <UserCheck className="w-3.5 h-3.5" /> Hráč
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {appliedAvatars.PAVLIK ? (
                    <img
                      src={appliedAvatars.PAVLIK}
                      alt="Avatar Ninja Pavlík"
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-red-500/40 shrink-0"
                    />
                  ) : (
                    <NinjaPavlikArt custom={pavlikCustom} size="sm" />
                  )}
                  <div>
                    <h3 className="text-xl font-black text-white">Ninja Pavlík</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Lidský hrdina s zbraní {pavlikCustom.weapon}. Rychlost & technika.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-1 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>Oblek:</span> <span className="text-red-400 font-bold">{pavlikCustom.suitColor}</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Zbraň:</span> <span className="text-red-400 font-bold">{pavlikCustom.weapon}</span>
                </div>
              </div>
            </div>

            {/* Slot 2: Mapata */}
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-zinc-400 uppercase font-mono">Hráč 2</span>
                  <button
                    onClick={() => handleToggleSlotAi(1)}
                    className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-bold transition ${
                      slots[1].isAi
                        ? 'bg-purple-900/50 text-purple-200 border border-purple-500/50'
                        : 'bg-green-900/50 text-green-200 border border-green-500/50'
                    }`}
                  >
                    {slots[1].isAi ? <Bot className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                    <span>{slots[1].isAi ? 'AI Bot' : 'Živý Hráč'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {appliedAvatars.MAPATA ? (
                    <img
                      src={appliedAvatars.MAPATA}
                      alt="Avatar Drak Mapata"
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-purple-500/40 shrink-0"
                    />
                  ) : (
                    <MapataDragonArt size="sm" />
                  )}
                  <div>
                    <h3 className="text-xl font-black text-white">Mapata</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Černý drak (Pomsta). Svítící bílé oči & škorpioní bodec.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-1 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>Schopnost:</span> <span className="text-green-400 font-bold">Smrtící jed</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Ocas:</span> <span className="text-red-400 font-bold">Škorpioní bodec</span>
                </div>
              </div>
            </div>

            {/* Slot 3: Ohnivák */}
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-zinc-400 uppercase font-mono">Hráč 3</span>
                  <button
                    onClick={() => handleToggleSlotAi(2)}
                    className={`flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full font-bold transition ${
                      slots[2].isAi
                        ? 'bg-purple-900/50 text-purple-200 border border-purple-500/50'
                        : 'bg-green-900/50 text-green-200 border border-green-500/50'
                    }`}
                  >
                    {slots[2].isAi ? <Bot className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                    <span>{slots[2].isAi ? 'AI Bot' : 'Živý Hráč'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  {appliedAvatars.OHNIVAK ? (
                    <img
                      src={appliedAvatars.OHNIVAK}
                      alt="Avatar Drak Ohnivák"
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border border-orange-500/40 shrink-0"
                    />
                  ) : (
                    <OhnivakDragonArt size="sm" />
                  )}
                  <div>
                    <h3 className="text-xl font-black text-white">Ohnivák</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Rudý drak jako Mars. Bílý hřeben ostnů & plamenný dech.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white/5 p-3 rounded-xl border border-white/10 space-y-1 text-xs">
                <div className="flex justify-between text-zinc-300">
                  <span>Schopnost:</span> <span className="text-orange-400 font-bold">Ničivý oheň</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Ocas:</span> <span className="text-yellow-400 font-bold">Dubový list</span>
                </div>
              </div>
            </div>
          </div>

          {/* Accompaniment NPC Note */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl flex items-center justify-between text-xs text-zinc-300">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <strong>Doprovod (NPC):</strong> Honzík – Temně zelený drak s nejdelším krkem, pod jehož křídlem začíná úvodní probuzení.
            </span>
            <span className="text-emerald-400 font-bold">Příprava aktivní</span>
          </div>
        </div>
      )}

      {/* Footer Navigation Bar */}
      <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between z-10">
        <button
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="px-6 py-3 bg-white/5 hover:bg-white/10 backdrop-blur-md border border-white/10 text-zinc-300 font-bold text-xs uppercase rounded-xl transition"
        >
          Zpět do menu
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playDragonGrowl();
            onLaunchGame(slots);
          }}
          disabled={!allReady}
          className={`px-8 py-3.5 rounded-xl font-black text-sm uppercase tracking-widest shadow-2xl transition flex items-center gap-2 ${
            allReady
              ? 'bg-red-600/80 hover:bg-red-600 border border-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] cursor-pointer'
              : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
          }`}
        >
          <Play className="w-5 h-5" />
          <span>SPUSTIT HRU (PROBUZENÍ)</span>
        </button>
      </div>
    </div>
  );
};
