import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Volume2, Sparkles, ShieldAlert, Heart } from 'lucide-react';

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
  const [friendPresses, setFriendPresses] = useState(0); // 2 presses needed (Mapata & Ohnivák)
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
    }, 2000);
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
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* Title */}
      <div className="z-10 bg-black/50 backdrop-blur-xl border border-white/10 p-4 rounded-2xl text-center">
        <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
          {phase === 'DECISION' && 'Rozhodnutí u Přátel'}
          {phase === 'FRIEND_BUTTON' && 'Aktivace Tlačítka PŘÍTEL (Stiskni SLAHOUNY)'}
          {phase === 'NARRATION_ANIMATION' && 'Pavlíkovo Vyprávění & Dračí Spojenectví'}
        </h2>
      </div>

      {/* Main Content */}
      <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden text-center">
        {phase === 'DECISION' && (
          <div className="space-y-6 w-full max-w-md">
            <p className="text-sm font-mono text-zinc-300">
              Honzík přistál u Mapaty a Ohniváka. Zvol další postup:
            </p>

            <div className="flex gap-4">
              <button
                onClick={handleChooseAttack}
                className="flex-1 py-4 bg-red-950/80 hover:bg-red-800 border border-red-600 rounded-xl text-xs font-black uppercase tracking-widest text-red-200 transition"
              >
                <ShieldAlert className="w-5 h-5 mx-auto mb-1" />
                <span>ZAÚTOČIT (Reset)</span>
              </button>

              <button
                onClick={handleChooseTalk}
                className="flex-1 py-4 bg-emerald-700 hover:bg-emerald-600 border border-emerald-400 rounded-xl text-xs font-black uppercase tracking-widest text-white transition shadow-xl"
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
              Mapata a Ohnivák musí zmáčknout své tlačítko SLAHOUNY pro potvrzení tlačítka PŘÍTEL ({friendPresses} / 2)!
            </p>

            <button
              onClick={handleFriendButton}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-emerald-400 transition animate-bounce"
            >
              PŘÍTEL! (STISKNI SLAHOUNY)
            </button>
          </div>
        )}

        {phase === 'NARRATION_ANIMATION' && (
          <div className="space-y-6 max-w-lg">
            <div className="p-4 bg-black/80 border border-emerald-500/50 rounded-2xl backdrop-blur-md">
              <p className="text-sm sm:text-base font-medium text-emerald-200 leading-relaxed font-serif">
                {narrativeLines[narrativeIndex]}
              </p>
            </div>

            <button
              onClick={handleNextLine}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest rounded-xl shadow-xl transition"
            >
              {narrativeIndex < narrativeLines.length - 1 ? 'Pokračovat ve Vyprávění' : 'Vstoupit do Netheuru!'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
