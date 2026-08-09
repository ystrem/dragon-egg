import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { ShieldAlert, Key, Sword, Lock } from 'lucide-react';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';
import { HonzikDragonArt } from './art/HonzikDragonArt';
import { RedKnightArt } from './art/RedKnightArt';

interface OskuterDungeonEscapeProps {
  pavlikCustom: PavlikCustomization;
  onEscapeComplete: () => void;
}

export const OskuterDungeonEscape: React.FC<OskuterDungeonEscapeProps> = ({ pavlikCustom, onEscapeComplete }) => {
  const [phase, setPhase] = useState<'TRICK_CAGE' | 'TEĎ_ATTACK' | 'MAZE_SEARCH' | 'EXIT_DOOR'>('TRICK_CAGE');
  const [cryCount, setCryCount] = useState(0); // Pavlík needs 5 cries
  const [isHonzikDead, setIsHonzikDead] = useState(false);
  const [mazeSteps, setMazeSteps] = useState(0); // 5 steps in maze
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
    setLog(`LÉČKA VYŠLA! Honzík popadl jednoho rytíře krkem a mrštil jím o mříže! Pavlík zasáhl druhého rytíře zbraní (${pavlikCustom.weapon})! Klec je otevřená, začíná průchod bludištěm.`);
  };

  const handleNeckProbe = () => {
    soundEngine.playClick();
    const nextSteps = mazeSteps + 1;
    setMazeSteps(nextSteps);

    if (nextSteps >= 4) {
      setPhase('EXIT_DOOR');
      setLog('Prošli jste bludištěm k masivním dřevěným dveřím na nádvoří! Před nimi stojí 4 rudí rytíři. Poraz je a SPOLEČNĚ ZATLAČTE!');
    } else {
      setLog(`Honzík natáhl dlouhý krk za roh bludiště a prověřil, zda tam nejsou pasti! Cesta je volná (${nextSteps} / 4).`);
    }
  };

  const handleDoorPush = () => {
    soundEngine.playFootstep();
    const nextPower = doorPushPower + 25;
    setDoorPushPower(nextPower);

    if (nextPower >= 100) {
      soundEngine.playDragonRoar();
      setLog('Dveře se s hlasitým bouchnutím otevřely a vnikl dovnitř čerstvý vzduch!');
      setTimeout(() => {
        onEscapeComplete();
      }, 2000);
    } else {
      setLog(`Společně tlačíte na masivní závoru dveří (${nextPower}%)...`);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Title */}
      <div className="z-10 bg-black/50 backdrop-blur-xl border border-white/10 p-3 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-500 font-mono uppercase tracking-widest font-bold">
            PODZEMÍ HRADU OSKUTER • SPLIT-SCREEN ÚTĚK
          </span>
          <h2 className="text-lg font-black text-white uppercase font-serif">
            {phase === 'TRICK_CAGE' && 'Fáze 1: Léčka v Kleci (Pláč & Hraní Mrtvého)'}
            {phase === 'TEĎ_ATTACK' && 'Fáze 2: Bleskový Útok na Stráže!'}
            {phase === 'MAZE_SEARCH' && 'Fáze 3: Průchod Bludištěm s Průzkumem Krkem'}
            {phase === 'EXIT_DOOR' && 'Fáze 4: Souboj u Východu & Společný Tlak'}
          </h2>
        </div>
      </div>

      {/* Split Screen Grid */}
      <div className="z-10 my-2 grid grid-cols-2 gap-3 flex-1">
        {/* Left Half: Pavlík */}
        <div className="bg-red-950/20 border border-red-500/30 rounded-2xl p-4 flex flex-col justify-between items-center backdrop-blur-md text-center">
          <span className="text-xs font-mono font-bold text-red-400 uppercase">Levá Polovina: Ninja Pavlík</span>
          
          <div className="my-2">
            <NinjaPavlikArt custom={pavlikCustom} size="md" pose={phase === 'TRICK_CAGE' ? 'crying' : 'attack'} />
          </div>

          {phase === 'TRICK_CAGE' && (
            <button
              onClick={handlePavlikCry}
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-xl transition"
            >
              BREČET U MŘÍŽÍ ({cryCount} / 5)
            </button>
          )}

          {phase === 'TEĎ_ATTACK' && (
            <button
              onClick={handleExecuteAttack}
              className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-400 transition animate-bounce"
            >
              TEĎ! ZASÁHNOUT STRÁŽ ({pavlikCustom.weapon})!
            </button>
          )}

          {phase === 'MAZE_SEARCH' && (
            <div className="text-xs font-mono text-zinc-300">
              Pavlík skáče Honzíkovi na záda k pákám.
            </div>
          )}

          {phase === 'EXIT_DOOR' && (
            <div className="w-full space-y-2">
              <div className="flex justify-center gap-1">
                <RedKnightArt size="sm" pose="attack" />
                <RedKnightArt size="sm" pose="attack" />
              </div>
              <button
                onClick={handleDoorPush}
                className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-red-500 transition"
              >
                ZATLAČIT NA DVEŘE ({doorPushPower}%)
              </button>
            </div>
          )}
        </div>

        {/* Right Half: Honzík */}
        <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-4 flex flex-col justify-between items-center backdrop-blur-md text-center">
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase">Pravá Polovina: Drak Honzík</span>

          <div className="my-2">
            <HonzikDragonArt size="md" pose={phase === 'MAZE_SEARCH' ? 'neck_extend' : isHonzikDead ? 'dead' : 'idle'} />
          </div>

          {phase === 'TRICK_CAGE' && (
            <button
              onMouseDown={() => setIsHonzikDead(true)}
              onMouseUp={() => setIsHonzikDead(false)}
              onTouchStart={() => setIsHonzikDead(true)}
              onTouchEnd={() => setIsHonzikDead(false)}
              className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest transition ${
                isHonzikDead ? 'bg-emerald-600 text-white shadow-[0_0_20px_#10b981]' : 'bg-white/10 text-zinc-300'
              }`}
            >
              {isHonzikDead ? 'LEŽÍ BEZV LÁDNĚ (MRTEV JAKO)' : 'DRŽ: MRTEV JAKO'}
            </button>
          )}

          {phase === 'TEĎ_ATTACK' && (
            <button
              onClick={handleExecuteAttack}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-emerald-400 transition animate-bounce"
            >
              TEĎ! VRHNOUT RYTÍŘE MŘÍŽÍ!
            </button>
          )}

          {phase === 'MAZE_SEARCH' && (
            <button
              onClick={handleNeckProbe}
              className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-xl transition"
            >
              PRŮZKUM KRKEM ZA ROH
            </button>
          )}

          {phase === 'EXIT_DOOR' && (
            <div className="w-full space-y-2">
              <div className="flex justify-center gap-1">
                <RedKnightArt size="sm" pose="attack" />
                <RedKnightArt size="sm" pose="attack" />
              </div>
              <button
                onClick={handleDoorPush}
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-emerald-500 transition"
              >
                ZATLAČIT NA DVEŘE ({doorPushPower}%)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Log Footer */}
      <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-zinc-300">
        {log}
      </div>
    </div>
  );
};
