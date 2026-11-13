import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { CastleDungeon3DScene } from './three/CastleDungeon3DScene';

interface OskuterDungeonEscapeProps {
  pavlikCustom: PavlikCustomization;
  onEscapeComplete: () => void;
}

export const OskuterDungeonEscape: React.FC<OskuterDungeonEscapeProps> = ({
  pavlikCustom,
  onEscapeComplete,
}) => {
  const [phase, setPhase] = useState<'TRICK_CAGE' | 'TEĎ_ATTACK' | 'MAZE_SEARCH' | 'EXIT_DOOR'>('TRICK_CAGE');
  const [cryCount, setCryCount] = useState(0);
  const [isHonzikDead, setIsHonzikDead] = useState(false);
  const [mazeSteps, setMazeSteps] = useState(0);
  const [doorPushPower, setDoorPushPower] = useState(0);
  const [log, setLog] = useState('Pavlík a Honzík jsou zavřeni v železné kleci nad propastí. Připrav léčku na stráže!');

  const handlePavlikCry = () => {
    soundEngine.playClick();
    const nextCries = cryCount + 1;
    setCryCount(nextCries);

    if (nextCries >= 5 && isHonzikDead) {
      soundEngine.playHeartbeat();
      setPhase('TEĎ_ATTACK');
      setLog('Rytíři přistoupili ke kleci! Klíč otočil v zámku – CVAK! Na obrazovce svítí: TEĎ! ÚTOČTE!');
    } else {
      setLog(`Pavlík hlasitě pláče u mříží (${nextCries} / 5). Honzík musí držet MRTEV JAKO!`);
    }
  };

  const handleExecuteAttack = () => {
    soundEngine.playSwordSlash();
    setPhase('MAZE_SEARCH');
    setLog(`LÉČKA VYŠLA! Honzík mrštil rytířem o mříže! Pavlík zasáhl stráž zbraní (${pavlikCustom.weapon})! Začíná bludiště.`);
  };

  const handleNeckProbe = () => {
    soundEngine.playClick();
    const nextSteps = mazeSteps + 1;
    setMazeSteps(nextSteps);

    if (nextSteps >= 4) {
      setPhase('EXIT_DOOR');
      setLog('Došli jste k masivním dveřím na nádvoří! Před nimi stojí 4 rudí rytíři. SPOLEČNĚ ZATLAČTE!');
    } else {
      setLog(`Honzík natáhl dlouhý krk za roh bludiště. Cesta volná (${nextSteps} / 4).`);
    }
  };

  const handleDoorPush = () => {
    soundEngine.playFootstep();
    const nextPower = doorPushPower + 25;
    setDoorPushPower(nextPower);

    if (nextPower >= 100) {
      soundEngine.playDragonRoar();
      setLog('Dveře se s hlasitým bouchnutím otevřely na slunné nádvoří!');
      setTimeout(() => {
        onEscapeComplete();
      }, 1500);
    } else {
      setLog(`Společně tlačíte na masivní závoru dveří (${nextPower}%)...`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js Dual Split-Screen Dungeon Stage */}
      <div className="absolute inset-0 z-0">
        <CastleDungeon3DScene
          mode="DUNGEON_SPLIT"
          subStage={phase}
          pavlikCustom={pavlikCustom}
          isHonzikDead={isHonzikDead}
          cryCount={cryCount}
          mazeSteps={mazeSteps}
          doorPushPower={doorPushPower}
        />
      </div>

      {/* Vertical Split Divider Line */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-0.5 bg-amber-500/40 z-[5] pointer-events-none" />

      {/* Top HUD */}
      <div className="z-10 w-full max-w-4xl mx-auto bg-black/80 border border-white/15 p-3 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-400 font-mono uppercase tracking-widest font-bold">
            PODZEMÍ HRADU OSKUTER • 3D SPLIT-SCREEN ÚTĚK
          </span>
          <h2 className="text-base sm:text-lg font-black text-white uppercase font-serif">
            {phase === 'TRICK_CAGE' && 'Fáze 1: Léčka v Kleci (Pláč & Hraní Mrtvého)'}
            {phase === 'TEĎ_ATTACK' && 'Fáze 2: Bleskový Útok na Stráže!'}
            {phase === 'MAZE_SEARCH' && 'Fáze 3: Průchod Bludištěm s Průzkumem Krkem'}
            {phase === 'EXIT_DOOR' && 'Fáze 4: Souboj u Východu & Společný Tlak'}
          </h2>
        </div>

        <div className="flex gap-3 text-[11px] font-mono">
          <span className="text-red-300 font-bold">VLEVO: Pavlík</span>
          <span className="text-emerald-300 font-bold">VPRAVO: Honzík</span>
        </div>
      </div>

      {/* Split-Screen Action Controls Dock */}
      <div className="z-10 w-full max-w-4xl mx-auto space-y-2.5">
        <div className="grid grid-cols-2 gap-3">
          {/* Left Half: Pavlík Action */}
          <div className="bg-black/80 border border-red-500/40 rounded-xl p-2.5">
            {phase === 'TRICK_CAGE' && (
              <button
                onClick={handlePavlikCry}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-lg cursor-pointer"
              >
                BREČET U MŘÍŽÍ ({cryCount} / 5)
              </button>
            )}
            {phase === 'TEĎ_ATTACK' && (
              <button
                onClick={handleExecuteAttack}
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-lg border border-red-300 cursor-pointer"
              >
                TEĎ! ZASÁHNOUT ({pavlikCustom.weapon})!
              </button>
            )}
            {phase === 'MAZE_SEARCH' && (
              <div className="py-2.5 text-center text-xs font-mono text-zinc-300">
                Pavlík kryje záda v bludišti
              </div>
            )}
            {phase === 'EXIT_DOOR' && (
              <button
                onClick={handleDoorPush}
                className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-lg border border-red-400 cursor-pointer"
              >
                ZATLAČIT NA DVEŘE ({doorPushPower}%)
              </button>
            )}
          </div>

          {/* Right Half: Honzík Action */}
          <div className="bg-black/80 border border-emerald-500/40 rounded-xl p-2.5">
            {phase === 'TRICK_CAGE' && (
              <button
                onMouseDown={() => setIsHonzikDead(true)}
                onMouseUp={() => setIsHonzikDead(false)}
                onMouseLeave={() => setIsHonzikDead(false)}
                onTouchStart={() => setIsHonzikDead(true)}
                onTouchEnd={() => setIsHonzikDead(false)}
                className={`w-full py-3 rounded-lg font-black text-xs uppercase tracking-widest transition cursor-pointer ${
                  isHonzikDead ? 'bg-emerald-600 text-white shadow-[0_0_20px_#10b981]' : 'bg-zinc-800 text-zinc-200 border border-white/15'
                }`}
              >
                {isHonzikDead ? 'LEŽÍ BEZVLÁDNĚ (MRTEV JAKO)' : 'DRŽ: MRTEV JAKO'}
              </button>
            )}
            {phase === 'TEĎ_ATTACK' && (
              <button
                onClick={handleExecuteAttack}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-lg border border-emerald-300 cursor-pointer"
              >
                TEĎ! VRHNOUT RYTÍŘE MŘÍŽÍ!
              </button>
            )}
            {phase === 'MAZE_SEARCH' && (
              <button
                onClick={handleNeckProbe}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-lg cursor-pointer"
              >
                PRŮZKUM KRKEM ZA ROH ({mazeSteps} / 4)
              </button>
            )}
            {phase === 'EXIT_DOOR' && (
              <button
                onClick={handleDoorPush}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-lg border border-emerald-400 cursor-pointer"
              >
                ZATLAČIT NA DVEŘE ({doorPushPower}%)
              </button>
            )}
          </div>
        </div>

        <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-zinc-200">
          {log}
        </div>
      </div>
    </div>
  );
};
