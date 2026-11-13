import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { ShieldAlert, Heart } from 'lucide-react';
import { AllianceAndPortal3DScene } from './three/AllianceAndPortal3DScene';

interface DragonAllianceNarrationProps {
  pavlikCustom: PavlikCustomization;
  onAllianceComplete: () => void;
  onAttackFailRestart: () => void;
}

export const DragonAllianceNarration: React.FC<DragonAllianceNarrationProps> = ({
  pavlikCustom,
  onAllianceComplete,
  onAttackFailRestart,
}) => {
  const [phase, setPhase] = useState<'DECISION' | 'FRIEND_BUTTON' | 'NARRATION_ANIMATION'>('DECISION');
  const [friendPresses, setFriendPresses] = useState(0);
  const [narrativeIndex, setNarrativeIndex] = useState(0);

  const narrativeLines = [
    'Všichni tři draci – černý Mapata, rudý Ohnivák a zelený Honzík – společně zařvali do jasného dne na znamení spojenectví!',
    `Pavlík začal pomalu vyprávět: "Probudil jsem se pod Honzíkovým křídlem v Praprapralesu..."`,
    `"Potkali jsme skřítka Komena a jeho plyšového medvídka u polorozpadlé chatky."`,
    `"Na louce mě napadla démonická Charosa s tělem geparda, ale vyhnal jsem ji svou zbraní (${pavlikCustom.weapon})."`,
    `"V hradu Oskuter nás chytila kovová síť a zavřeli nás do klece nad propastí..."`,
    `"Vymysleli jsme léčku, utekli bludištěm, proplížili se slunným nádvořím a doletěli až k vám!"`,
  ];

  const handleChooseAttack = () => {
    soundEngine.playTrapHurt();
    setTimeout(() => {
      onAttackFailRestart();
    }, 1500);
  };

  const handleChooseTalk = () => {
    soundEngine.playClick();
    setPhase('FRIEND_BUTTON');
  };

  const handleFriendButton = () => {
    soundEngine.playClick();
    const next = friendPresses + 1;
    setFriendPresses(next);

    if (next >= 2) {
      soundEngine.playDragonRoar();
      setPhase('NARRATION_ANIMATION');
    }
  };

  const handleNextLine = () => {
    soundEngine.playClick();
    if (narrativeIndex < narrativeLines.length - 1) {
      setNarrativeIndex(narrativeIndex + 1);
    } else {
      onAllianceComplete();
    }
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Dragon Trio + Pavlík Council Stage */}
      <div className="absolute inset-0 z-0">
        <AllianceAndPortal3DScene
          mode="ALLIANCE"
          subPhase={phase}
          pavlikCustom={pavlikCustom}
        />
      </div>

      {/* Title */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl text-center">
        <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
          {phase === 'DECISION' && 'Rozhodnutí u Přátel'}
          {phase === 'FRIEND_BUTTON' && 'Aktivace Tlačítka PŘÍTEL (Stiskni SLAHOUNY)'}
          {phase === 'NARRATION_ANIMATION' && 'Pavlíkovo Vyprávění & Dračí Spojenectví'}
        </h2>
      </div>

      {/* Bottom Interactive Dock */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/85 border border-white/15 rounded-2xl p-5 shadow-2xl text-center">
        {phase === 'DECISION' && (
          <div className="space-y-4 max-w-md mx-auto">
            <p className="text-sm font-mono text-zinc-200">
              Honzík přistál u Mapaty a Ohniváka. Zvol další postup:
            </p>
            <div className="flex gap-4">
              <button
                onClick={handleChooseAttack}
                className="flex-1 py-3.5 bg-red-950 hover:bg-red-800 border border-red-500 rounded-xl text-xs font-black uppercase tracking-widest text-red-200 transition cursor-pointer"
              >
                <ShieldAlert className="w-5 h-5 mx-auto mb-1" />
                <span>ZAÚTOČIT (Reset)</span>
              </button>
              <button
                onClick={handleChooseTalk}
                className="flex-1 py-3.5 bg-emerald-700 hover:bg-emerald-600 border border-emerald-400 rounded-xl text-xs font-black uppercase tracking-widest text-white transition shadow-xl cursor-pointer"
              >
                <Heart className="w-5 h-5 mx-auto mb-1" />
                <span>POPOVÍDAT SI</span>
              </button>
            </div>
          </div>
        )}

        {phase === 'FRIEND_BUTTON' && (
          <div className="space-y-4">
            <p className="text-xs font-mono text-emerald-300">
              Mapata a Ohnivák musí zmáčknout tlačítko PŘÍTEL ({friendPresses} / 2)!
            </p>
            <button
              onClick={handleFriendButton}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-emerald-400 transition cursor-pointer"
            >
              PŘÍTEL! (STISKNI SLAHOUNY)
            </button>
          </div>
        )}

        {phase === 'NARRATION_ANIMATION' && (
          <div className="space-y-4 max-w-xl mx-auto">
            <p className="text-sm sm:text-base font-medium text-emerald-200 leading-relaxed font-serif">
              {narrativeLines[narrativeIndex]}
            </p>
            <button
              onClick={handleNextLine}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-xl transition cursor-pointer"
            >
              {narrativeIndex < narrativeLines.length - 1 ? 'Pokračovat ve Vyprávění' : 'Vstoupit do Netheuru!'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
