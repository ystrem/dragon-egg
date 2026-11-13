import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { MessageSquare, Swords, ArrowRight } from 'lucide-react';
import { CabinDialogue3DScene } from './three/CabinDialogue3DScene';

interface CabinDialogueProps {
  pavlikCustom: PavlikCustomization;
  onAdvanceToCastle: (clueLearned: boolean) => void;
}

export const CabinDialogue: React.FC<CabinDialogueProps> = ({ pavlikCustom, onAdvanceToCastle }) => {
  const [dialogueStep, setDialogueStep] = useState<
    'INITIAL' | 'TALKING_TEA' | 'OUTCOME_ATTACK_INITIAL' | 'OUTCOME_THREAT' | 'OUTCOME_NETHEUR'
  >('INITIAL');

  const [tailWagCount, setTailWagCount] = useState(0);
  const [isTeddyBeating, setIsTeddyBeating] = useState(false);
  const [batonHitsLeft, setBatonHitsLeft] = useState(0);

  const handleThreatChoice = () => {
    soundEngine.playClick();
    setDialogueStep('OUTCOME_THREAT');
    setTailWagCount(3);
    setIsTeddyBeating(true);
    setBatonHitsLeft(9);

    let hits = 0;
    const interval = setInterval(() => {
      hits++;
      soundEngine.playTeddyBatonHit();
      setBatonHitsLeft(9 - hits);

      if (hits >= 9) {
        clearInterval(interval);
        setIsTeddyBeating(false);
      }
    }, 200);
  };

  const handleFightImmediate = () => {
    soundEngine.playClick();
    setDialogueStep('OUTCOME_ATTACK_INITIAL');
  };

  const doorClosed =
    dialogueStep === 'OUTCOME_ATTACK_INITIAL' ||
    dialogueStep === 'OUTCOME_NETHEUR' ||
    (dialogueStep === 'OUTCOME_THREAT' && !isTeddyBeating);

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Cabin & Elf Komen Stage */}
      <div className="absolute inset-0 z-0">
        <CabinDialogue3DScene
          pavlikCustom={pavlikCustom}
          tailWagCount={tailWagCount}
          isTeddyBeating={isTeddyBeating}
          doorClosed={doorClosed}
        />
      </div>

      {/* Top Header Pill */}
      <div className="z-10 w-full max-w-3xl mx-auto flex items-center justify-between">
        <div className="bg-black/80 border border-amber-600/40 px-4 py-2 rounded-xl">
          <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-widest block">
            Akt 3 • Polorozpadlá chata (0 m)
          </span>
          <h2 className="text-sm sm:text-base font-black text-white uppercase font-serif">
            Skřítek Komen s plyšovým medvídkem
          </h2>
        </div>

        {isTeddyBeating && (
          <div className="bg-red-950/90 border-2 border-red-500 px-4 py-2 rounded-xl text-center">
            <span className="text-xs font-black text-red-200 uppercase font-mono">
              PLÁC! Zbývá ran obuškem: {batonHitsLeft}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Dialogue Interaction Container */}
      <div className="z-20 w-full max-w-3xl mx-auto bg-black/85 border border-white/15 p-4 sm:p-5 rounded-2xl shadow-2xl space-y-3">
        {dialogueStep === 'INITIAL' && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-200">
              Ze dveří polorozpadlé chaty vyjde skřítek Komen ve vánoční čepici s velkýma ušima, v rukou třese plyšového medvídka a zavrtí ocasem. Co uděláš?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleFightImmediate}
                className="p-3.5 bg-red-950 hover:bg-red-800 border border-red-600 rounded-xl text-xs font-black uppercase tracking-wider text-red-200 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Swords className="w-4 h-4 text-red-400" />
                <span>ZMLÁTIT HO (Boj ihned)</span>
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setDialogueStep('TALKING_TEA');
                }}
                className="p-3.5 bg-emerald-950 hover:bg-emerald-800 border border-emerald-600 rounded-xl text-xs font-black uppercase tracking-wider text-emerald-200 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>PROMLUVIT SI (Dialog)</span>
              </button>
            </div>
          </div>
        )}

        {dialogueStep === 'TALKING_TEA' && (
          <div className="space-y-3">
            <div className="bg-zinc-900/90 p-3.5 rounded-xl border border-zinc-800 space-y-1.5 text-sm">
              <p className="text-red-300 font-bold">Pavlík: „Kdo jsi a co tady děláš?“</p>
              <p className="text-emerald-300 font-medium">
                Komen: „Jmenuji se Komen a bydlím v téhle chatě už skoro jeden den. A proč jsi vlastně přišel a co chceš? Ale ještě před tím, než tě pozvu do svého příbytku... chtěl bys čaj?“
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleThreatChoice}
                className="p-3 bg-red-950 hover:bg-red-900 border border-red-700 rounded-xl text-left text-xs font-bold text-red-200 transition cursor-pointer"
              >
                <span className="block text-red-400 font-mono mb-0.5">Volba A:</span>
                „Ne díky, chci tě zabít!“
              </button>
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setDialogueStep('OUTCOME_NETHEUR');
                }}
                className="p-3 bg-amber-950 hover:bg-amber-900 border border-amber-700 rounded-xl text-left text-xs font-bold text-amber-200 transition cursor-pointer"
              >
                <span className="block text-amber-400 font-mono mb-0.5">Volba B:</span>
                „Ne díky, chci se jenom zeptat. Neznáš cestu do Netheuru?“
              </button>
            </div>
          </div>
        )}

        {dialogueStep === 'OUTCOME_THREAT' && (
          <div className="space-y-3">
            <div className="bg-red-950/75 p-3.5 rounded-xl border border-red-800 text-xs text-red-200 space-y-1.5">
              <p className="font-bold text-sm text-red-400">
                Komen se vyděsil a jeho ocas se 3x zběsile zavrtěl!
              </p>
              <p>
                Medvídek v tu ránu vyrazil a uštědřil Komenovi i Pavlíkovi 9 rychlých ran obuškem! Komen vykřikne: <strong>„Násilníky tu nechci!“</strong> a zabouchne dveře.
              </p>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(false);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Pokračovat k hradu Oskuter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {dialogueStep === 'OUTCOME_NETHEUR' && (
          <div className="space-y-3">
            <div className="bg-emerald-950/75 p-3.5 rounded-xl border border-emerald-800 text-xs text-emerald-200 space-y-1.5">
              <p className="font-bold text-sm text-emerald-300">Komen se uklidnil a medvídek přestal mlátit.</p>
              <p className="text-sm font-bold text-white">Komen odpoví: „Stačí najít hrad Oskuter.“</p>
              <p className="text-zinc-400 italic">
                Komen hned nato zabouchne dveře, protože je to samotář!
              </p>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(true);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Vyrazit k hradu Oskuter (Klíč k Netheuru)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {dialogueStep === 'OUTCOME_ATTACK_INITIAL' && (
          <div className="space-y-3">
            <div className="bg-red-950/75 p-3.5 rounded-xl border border-red-800 text-xs text-red-200 space-y-1.5">
              <p className="font-bold text-sm text-red-400">Začal jsi zbrklý boj!</p>
              <p>
                Komen s medvídkem se okamžitě schovali zpět do chaty a zabouchli dveře. Stopy 9 rudých rytířů vedou k hradu Oskuter!
              </p>
            </div>
            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(false);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Pokračovat k hradu Oskuter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
