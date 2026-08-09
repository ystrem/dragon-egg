import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { MessageSquare, Swords, ShieldAlert, ArrowRight, RefreshCw } from 'lucide-react';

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

  // Trigger Teddy Bear Whack sequence (3 tail wags = 9 baton hits!)
  const handleThreatChoice = () => {
    soundEngine.playClick();
    setDialogueStep('OUTCOME_THREAT');
    setTailWagCount(3);
    setIsTeddyBeating(true);
    setBatonHitsLeft(9);

    // Play 9 baton thwacks in rapid succession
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

  return (
    <div className="relative w-full h-full min-h-[600px] bg-[#050505] text-white flex flex-col items-center justify-center p-4 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Cabin Visual Stage */}
      <div className="relative z-10 w-full max-w-3xl aspect-[16/9] bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex items-end justify-between shadow-2xl overflow-hidden">
        
        {/* Tilted Cabin Illustration */}
        <div className="absolute top-8 right-8 w-64 h-56 -rotate-6 transition">
          {/* Cabin Walls */}
          <div className="w-full h-40 bg-amber-950/80 border-2 border-amber-800 rounded-lg relative">
            <div className="absolute top-4 left-6 w-12 h-12 bg-amber-600/30 border border-amber-700 rounded" />
            {/* Open Door */}
            <div className="absolute bottom-0 right-8 w-16 h-28 bg-black border-2 border-amber-900 rounded-t-lg" />
          </div>
          {/* Roof */}
          <div className="absolute -top-10 -left-4 w-72 h-16 bg-amber-900 border-b-4 border-amber-700 rotate-2 rounded-t-xl" />
        </div>

        {/* Elf Komen Character Sprite */}
        <div className="relative z-20 flex items-end gap-6 ml-6 mb-4">
          <div className="flex flex-col items-center">
            {/* Komen Visual */}
            <svg width="120" height="150" viewBox="0 0 120 150">
              {/* Tail behind him wagging */}
              <path
                d="M30 110 Q10 90 25 70"
                stroke="#d97706"
                strokeWidth="6"
                fill="none"
                className={tailWagCount > 0 ? 'animate-bounce' : ''}
              />

              {/* Body */}
              <ellipse cx="60" cy="115" rx="20" ry="25" fill="#047857" />

              {/* Santa / Christmas Hat */}
              <path d="M40 50 L60 10 L80 50 Z" fill="#dc2626" />
              <circle cx="60" cy="10" r="5" fill="#fff" />

              {/* Head with Big Elf Ears */}
              <ellipse cx="60" cy="60" rx="16" ry="14" fill="#fde047" />
              {/* Big Ears */}
              <path d="M42 55 Q25 45 40 65 Z" fill="#fde047" />
              <path d="M78 55 Q95 45 80 65 Z" fill="#fde047" />

              {/* Eyes & Beard */}
              <circle cx="54" cy="58" r="2.5" fill="#000" />
              <circle cx="66" cy="58" r="2.5" fill="#000" />

              {/* Plush Teddy Bear with Leather Baton */}
              <g className={isTeddyBeating ? 'animate-ping' : ''}>
                <circle cx="85" cy="100" r="10" fill="#78350f" /> {/* Bear head */}
                <circle cx="80" cy="94" r="3" fill="#451a03" />  {/* Bear ear */}
                <circle cx="90" cy="94" r="3" fill="#451a03" />  {/* Bear ear */}
                {/* Leather Baton */}
                <rect x="92" y="80" width="4" height="24" rx="2" fill="#451a03" />
              </g>
            </svg>

            <span className="text-xs font-black text-amber-400 bg-black/80 px-2 py-0.5 rounded border border-amber-800">
              Skřítek Komen (s medvídkem)
            </span>
          </div>

          {/* Pavlík Hero facing Komen */}
          <div className="flex flex-col items-center">
            <div className="w-12 h-20 bg-red-800 rounded-full border-2 border-red-500 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white">Pavlík</span>
            </div>
          </div>
        </div>

        {/* Teddy Bear Whack FX Overlay */}
        {isTeddyBeating && (
          <div className="absolute inset-0 bg-red-900/30 backdrop-blur-xs flex items-center justify-center z-30 animate-pulse">
            <div className="text-center bg-black/90 p-6 rounded-2xl border-2 border-red-600">
              <h3 className="text-2xl font-black text-red-500 animate-bounce">
                PLÁC! PLÁC! PLÁC! (Medvídek ožil!)
              </h3>
              <p className="text-sm text-white mt-2">
                Zbývá ran obuškem: <strong className="text-yellow-400 font-mono">{batonHitsLeft}</strong>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Dialogue Interaction Container */}
      <div className="z-20 w-full max-w-3xl mt-4 bg-black/40 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl space-y-4">
        
        {/* STEP 1: INITIAL CHOICE (ZMLÁTIT HO vs PROMLUVIT SI) */}
        {dialogueStep === 'INITIAL' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-widest">
                Polorozpadlá chata (0 m)
              </span>
              <p className="text-sm text-zinc-200">
                Ze dveří polorozpadlé chaty vyjde skřítek Komen ve vánoční čepici s velkýma ušima, v rukou třese plyšového medvídka a zavrtí ocasem. Co uděláš?
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleFightImmediate}
                className="p-3.5 bg-red-950/80 hover:bg-red-800 border border-red-700 rounded-xl text-xs font-black uppercase tracking-wider text-red-200 transition flex items-center justify-center gap-2"
              >
                <Swords className="w-4 h-4 text-red-500" />
                <span>ZMLÁTIT HO (Boj ihned)</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setDialogueStep('TALKING_TEA');
                }}
                className="p-3.5 bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-700 rounded-xl text-xs font-black uppercase tracking-wider text-emerald-200 transition flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-emerald-500" />
                <span>PROMLUVIT SI (Dialog)</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: DIALOGUE TREE BRANCH "PROMLUVIT SI" */}
        {dialogueStep === 'TALKING_TEA' && (
          <div className="space-y-4">
            <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800 space-y-2 text-sm">
              <p className="text-red-300 font-bold">Pavlík: „Kdo jsi a co tady děláš?“</p>
              <p className="text-emerald-300 font-medium">
                Komen: „Jmenuji se Komen a bydlím v téhle chatě už skoro jeden den. A proč jsi vlastně přišel a co chceš? Ale ještě před tím, než tě pozvu do svého příbytku... chtěl bys čaj?“
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Option A */}
              <button
                onClick={handleThreatChoice}
                className="p-3 bg-red-950/80 hover:bg-red-900 border border-red-800 rounded-xl text-left text-xs font-bold text-red-200 transition"
              >
                <span className="block text-red-400 font-mono mb-0.5">Volba A:</span>
                „Ne díky, chci tě zabít!“
              </button>

              {/* Option B */}
              <button
                onClick={() => {
                  soundEngine.playClick();
                  setDialogueStep('OUTCOME_NETHEUR');
                }}
                className="p-3 bg-amber-950/80 hover:bg-amber-900 border border-amber-800 rounded-xl text-left text-xs font-bold text-amber-200 transition"
              >
                <span className="block text-amber-400 font-mono mb-0.5">Volba B:</span>
                „Ne díky, chci se jenom zeptat. Neznáš cestu do Netheuru?“
              </button>
            </div>
          </div>
        )}

        {/* OUTCOME A: THREAT -> 9 BATON STRIKES & DOOR SLAM */}
        {dialogueStep === 'OUTCOME_THREAT' && (
          <div className="space-y-4">
            <div className="bg-red-950/60 p-4 rounded-xl border border-red-800 text-xs text-red-200 space-y-2">
              <p className="font-bold text-sm text-red-400">
                Komen se vyděsil a jeho ocas se 3x zběsile zavrtěl!
              </p>
              <p>
                Medvídek v tu ránu vyrazil a uštědřil Komenovi i Pavlíkovi 9 rychlých ran obuškem! Komen vykřikne: <strong>„Násilníky tu nechci!“</strong> a zabouchne dveře.
              </p>
              <p className="text-zinc-400 italic">
                Pavlík zůstane venku s modřinami. Přesto zaslechl ozvěnu o hradu Oskuter!
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(false);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>Pokračovat k hradu Oskuter</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OUTCOME B: NETHEUR HINT -> OSKUTER */}
        {dialogueStep === 'OUTCOME_NETHEUR' && (
          <div className="space-y-4">
            <div className="bg-emerald-950/60 p-4 rounded-xl border border-emerald-800 text-xs text-emerald-200 space-y-2">
              <p className="font-bold text-sm text-emerald-300">
                Komen se uklidnil a medvídek přestal mlátit.
              </p>
              <p className="text-sm font-bold text-white">
                Komen odpoví: „Stačí najít hrad Oskuter.“
              </p>
              <p className="text-zinc-400 italic">
                Komen hned nato zabouchne dveře, protože je to samotář a „skoro celý den“ v kuse už s nikým nemluvil!
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(true);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>Vyrazit k hradu Oskuter (Klíč k Netheuru)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OUTCOME C: IMMEDIATE FIGHT */}
        {dialogueStep === 'OUTCOME_ATTACK_INITIAL' && (
          <div className="space-y-4">
            <div className="bg-red-950/60 p-4 rounded-xl border border-red-800 text-xs text-red-200 space-y-2">
              <p className="font-bold text-sm text-red-400">Začal jsi zbrklý boj!</p>
              <p>
                Komen s medvídkem se okamžitě schovali zpět do chaty a zevnitř zašroubovali okenice. Nic ses nedozvěděl, ale stopy 9 rudých rytířů vedou dál k hradu Oskuter!
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playClick();
                onAdvanceToCastle(false);
              }}
              className="w-full py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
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
