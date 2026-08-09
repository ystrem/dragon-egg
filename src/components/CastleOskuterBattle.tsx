import React, { useState, useEffect } from 'react';
import { PavlikCustomization, Difficulty, PlayerSlot } from '../types';
import { WEAPONS } from '../data/weapons';
import { soundEngine } from '../audio/soundEngine';
import { Sword, Flame, ShieldAlert, Sparkles, Heart, Trophy, RefreshCw } from 'lucide-react';

interface CastleOskuterBattleProps {
  pavlikCustom: PavlikCustomization;
  difficulty: Difficulty;
  slots: PlayerSlot[];
  onVictory: () => void;
  onDefeat: () => void;
}

interface RedKnightEnemy {
  id: number;
  health: number;
  maxHealth: number;
  isBlocking: boolean;
}

export const CastleOskuterBattle: React.FC<CastleOskuterBattleProps> = ({
  pavlikCustom,
  difficulty,
  slots,
  onVictory,
  onDefeat,
}) => {
  // 9 Red Knights
  const [knights, setKnights] = useState<RedKnightEnemy[]>(() => {
    const hp = difficulty === 'HARD' ? 80 : 50;
    return Array.from({ length: 9 }, (_, i) => ({
      id: i + 1,
      health: hp,
      maxHealth: hp,
      isBlocking: false,
    }));
  });

  // Hero HP & Abilities
  const [pavlikHp, setPavlikHp] = useState(100);
  const [mapataHp, setMapataHp] = useState(180);
  const [ohnivakHp, setOhnivakHp] = useState(220);

  const [combatLog, setCombatLog] = useState<string[]>(
    ['Dorazili jste k temnému hradu Oskuter!', '9 rudých rytířů s masivními pažemi střeží černý dračí portál!']
  );

  const selectedWeapon = WEAPONS.find((w) => w.name === pavlikCustom.weapon) || WEAPONS[0];

  // Knights counter-attack timer
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick a random alive knight to attack
      const aliveKnights = knights.filter((k) => k.health > 0);
      if (aliveKnights.length === 0) return;

      const randomKnight = aliveKnights[Math.floor(Math.random() * aliveKnights.length)];
      const isHard = difficulty === 'HARD';
      const attackDmg = isHard ? Math.floor(Math.random() * 12) + 8 : Math.floor(Math.random() * 8) + 4;

      soundEngine.playTrapHurt();

      // Random target among Pavlík, Mapata, Ohnivák
      const target = Math.floor(Math.random() * 3);
      if (target === 0 && pavlikHp > 0) {
        setPavlikHp((hp) => Math.max(0, hp - attackDmg));
        setCombatLog((prev) => [`Rudý rytíř #${randomKnight.id} zaútočil na Pavlíka (-${attackDmg} HP)!`, ...prev.slice(0, 4)]);
      } else if (target === 1 && mapataHp > 0) {
        setMapataHp((hp) => Math.max(0, hp - attackDmg));
        setCombatLog((prev) => [`Rudý rytíř #${randomKnight.id} zasáhl Mapatu (-${attackDmg} HP)!`, ...prev.slice(0, 4)]);
      } else if (target === 2 && ohnivakHp > 0) {
        setOhnivakHp((hp) => Math.max(0, hp - attackDmg));
        setCombatLog((prev) => [`Rudý rytíř #${randomKnight.id} zasáhl Ohniváka (-${attackDmg} HP)!`, ...prev.slice(0, 4)]);
      }

      // Randomly toggle shield block on knights
      setKnights((prev) =>
        prev.map((k) => (k.id === randomKnight.id ? { ...k, isBlocking: Math.random() > 0.5 } : k))
      );
    }, 2200);

    return () => clearInterval(interval);
  }, [knights, difficulty, pavlikHp, mapataHp, ohnivakHp]);

  // Check victory / defeat
  useEffect(() => {
    const aliveKnights = knights.filter((k) => k.health > 0);
    if (aliveKnights.length === 0) {
      soundEngine.playDragonRoar();
      onVictory();
    } else if (pavlikHp <= 0 && mapataHp <= 0 && ohnivakHp <= 0) {
      onDefeat();
    }
  }, [knights, pavlikHp, mapataHp, ohnivakHp, onVictory, onDefeat]);

  // 1. Pavlík Weapon Attack
  const handlePavlikAttack = () => {
    if (pavlikHp <= 0) return;
    soundEngine.playClick();

    const aliveKnights = knights.filter((k) => k.health > 0);
    if (aliveKnights.length === 0) return;

    const target = aliveKnights[0];
    let dmg = selectedWeapon.damage;
    if (target.isBlocking) dmg = Math.floor(dmg * 0.4); // Shield block mitigates 60%

    setKnights((prev) =>
      prev.map((k) => (k.id === target.id ? { ...k, health: Math.max(0, k.health - dmg) } : k))
    );

    setCombatLog((prev) => [
      `Pavlík zasáhl rytíře #${target.id} zbraní ${selectedWeapon.name} (-${dmg} HP)!`,
      ...prev.slice(0, 4),
    ]);
  };

  // 2. Mapata Scorpion Tail & Venom Attack
  const handleMapataVenom = () => {
    if (mapataHp <= 0) return;
    soundEngine.playDragonGrowl();

    // Venom hits ALL alive knights with 100 adders strength!
    setKnights((prev) =>
      prev.map((k) => (k.health > 0 ? { ...k, health: Math.max(0, k.health - 22) } : k))
    );

    setCombatLog((prev) => [
      'Mapata vymrštil škorpioní bodec a rozstříkl jed 100 zmijí na všechny rytíře (-22 HP)!',
      ...prev.slice(0, 4),
    ]);
  };

  // 3. Ohnivák Fire Breath & Oak Tail Slam
  const handleOhnivakFire = () => {
    if (ohnivakHp <= 0) return;
    soundEngine.playFireball();

    // High damage to target
    const aliveKnights = knights.filter((k) => k.health > 0);
    if (aliveKnights.length === 0) return;

    const target = aliveKnights[0];
    const dmg = 45;

    setKnights((prev) =>
      prev.map((k) => (k.id === target.id ? { ...k, health: Math.max(0, k.health - dmg) } : k))
    );

    setCombatLog((prev) => [
      `Ohnivák vychrlil zničující oheň a máchl dubovým ocasem na rytíře #${target.id} (-${dmg} HP)!`,
      ...prev.slice(0, 4),
    ]);
  };

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-y-auto">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Header: Castle Oskuter */}
      <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between z-10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-red-500 uppercase tracking-widest font-serif">
            Hrad Oskuter • Boj o Černé Vejce
          </h2>
          <p className="text-xs text-zinc-400">
            Obtížnost: <span className="text-red-400 font-bold">{difficulty}</span> • Porazte všech 9 rudých rytířů!
          </p>
        </div>

        <div className="flex items-center gap-2 bg-red-950/40 backdrop-blur-md px-3 py-1 rounded-xl border border-red-500/30">
          <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
          <span className="text-xs font-bold text-red-200">
            Zbývá rytířů: {knights.filter((k) => k.health > 0).length} / 9
          </span>
        </div>
      </div>

      {/* Battle Scene Display: 9 Red Knights Grid */}
      <div className="my-4 bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl z-10">
        <h3 className="text-xs font-mono uppercase text-red-400 font-bold tracking-widest mb-3">
          9 Rudých Rytířů (Rudá Zbroj • Masivní Paže)
        </h3>

        <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
          {knights.map((k) => {
            const isAlive = k.health > 0;
            return (
              <div
                key={k.id}
                className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-between ${
                  isAlive
                    ? k.isBlocking
                      ? 'bg-red-950/80 border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                      : 'bg-red-950/40 border-red-800'
                    : 'bg-zinc-900/40 border-zinc-900 opacity-20'
                }`}
              >
                <span className="text-[10px] font-mono text-red-300 font-bold">Rytíř #{k.id}</span>

                {/* Knight Icon */}
                <div className="w-8 h-10 my-1 bg-red-800 rounded border border-red-500 flex flex-col items-center justify-center relative">
                  {k.isBlocking && (
                    <span className="absolute -top-1 -right-1 text-[8px] bg-amber-500 text-black font-bold px-1 rounded">
                      ŠTÍT
                    </span>
                  )}
                </div>

                {/* Health Bar */}
                <div className="w-full bg-zinc-800 h-1 rounded-full overflow-hidden mt-1">
                  <div
                    className="bg-red-500 h-full transition-all"
                    style={{ width: `${(k.health / k.maxHealth) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Party Heroes Action Controls */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 z-10">
        {/* Pavlík Action Card */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-red-400 uppercase font-mono">Ninja Pavlík</span>
            <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-500" /> {pavlikHp} HP
            </span>
          </div>

          <p className="text-xs text-zinc-400 mb-3">Zbraň: {selectedWeapon.name} (DMG {selectedWeapon.damage})</p>

          <button
            onClick={handlePavlikAttack}
            disabled={pavlikHp <= 0}
            className="w-full py-2.5 bg-red-800/80 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <Sword className="w-4 h-4" />
            <span>Útok Zbraní</span>
          </button>
        </div>

        {/* Mapata Action Card */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-emerald-400 uppercase font-mono">Mapata (Černý drak)</span>
            <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-500" /> {mapataHp} HP
            </span>
          </div>

          <p className="text-xs text-zinc-400 mb-3">Schopnost: Smrtící Jed 100 zmijí (Plošný zásah)</p>

          <button
            onClick={handleMapataVenom}
            disabled={mapataHp <= 0}
            className="w-full py-2.5 bg-emerald-800/80 hover:bg-emerald-700 disabled:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Škorpioní Jed (Plošně)</span>
          </button>
        </div>

        {/* Ohnivák Action Card */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-orange-400 uppercase font-mono">Ohnivák (Rudý drak)</span>
            <span className="text-xs text-zinc-300 font-bold flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-500" /> {ohnivakHp} HP
            </span>
          </div>

          <p className="text-xs text-zinc-400 mb-3">Schopnost: Ničivý Oheň & Dubový Ocas (Vysoké DMG)</p>

          <button
            onClick={handleOhnivakFire}
            disabled={ohnivakHp <= 0}
            className="w-full py-2.5 bg-orange-800/80 hover:bg-orange-700 disabled:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <Flame className="w-4 h-4" />
            <span>Ničivý Oheň</span>
          </button>
        </div>
      </div>

      {/* Combat Log Box */}
      <div className="mt-4 bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl z-10">
        <span className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Záznam boje:</span>
        <div className="space-y-1 mt-1 text-xs font-mono">
          {combatLog.map((log, idx) => (
            <p key={idx} className={idx === 0 ? 'text-red-300 font-bold' : 'text-zinc-500'}>
              › {log}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};
