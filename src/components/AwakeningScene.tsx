import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Hand, Sparkles, ArrowRight } from 'lucide-react';
import { HonzikDragonArt } from './art/HonzikDragonArt';
import { NinjaPavlikArt } from './art/NinjaPavlikArt';

interface AwakeningSceneProps {
  pavlikCustom: PavlikCustomization;
  onAwakeningComplete: () => void;
}

export const AwakeningScene: React.FC<AwakeningSceneProps> = ({ pavlikCustom, onAwakeningComplete }) => {
  const [hasStroked, setHasStroked] = useState(false);
  const [isWingLifting, setIsWingLifting] = useState(false);
  const [dialogueText, setDialogueText] = useState(
    'Ležíš v bezpečí a teple pod obrovským tmavě zeleným křídlem draka Honzíka...'
  );

  const handleWakeHonzik = () => {
    if (hasStroked) return;
    setHasStroked(true);
    soundEngine.playDragonGrowl();
    setDialogueText('Pohladil jsi Honzíka po jeho dlouhém šlachovitém krku. Honzík zívne...');

    setTimeout(() => {
      setIsWingLifting(true);
      setDialogueText('Honzík zívne, pomalu nadzvedne své křídlo a pustí tě ven do ranního chladu Praprapralesa.');
    }, 1200);
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Awakening Scene Interactive Visual Canvas / Artwork */}
      <div className="relative z-10 w-full max-w-3xl aspect-[16/9] bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
        
        {/* Dark Green Wing of Dragon Honzík */}
        <div
          className={`absolute inset-0 bg-emerald-950 border-b-4 border-emerald-800 transition-all duration-1000 ease-in-out ${
            isWingLifting ? '-translate-y-full opacity-20' : 'translate-y-0 opacity-95'
          }`}
        >
          {/* Wing Texture & Scales */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#064e3b_0%,#022c22_70%)] opacity-80" />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center">
            <p className="text-emerald-300 text-xs font-mono tracking-widest uppercase animate-pulse">
              [Obrovské tmavě zelené křídlo draka Honzíka]
            </p>
          </div>
        </div>

        {/* Revealed Scene Content beneath Wing */}
        <div className="flex flex-col items-center justify-center text-center p-6 z-20 space-y-4">
          <div className="flex items-center gap-6">
            <HonzikDragonArt size="lg" pose="neck_extend" />
            <NinjaPavlikArt custom={pavlikCustom} size="lg" />
          </div>

          <div className="bg-zinc-900/90 border border-emerald-800/60 px-6 py-2 rounded-full flex items-center gap-3">
            <span className="text-xs font-bold text-white uppercase font-mono">
              Pavlík ({pavlikCustom.suitColor} Oblek) & Drak Honzík
            </span>
          </div>
        </div>
      </div>

      {/* Narrative Dialogue Box */}
      <div className="z-10 w-full max-w-3xl mt-6 bg-black/40 border border-white/10 p-5 rounded-2xl shadow-xl backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-widest">
            Začátek: Probuzení
          </span>
          <p className="text-sm text-zinc-200 leading-relaxed font-medium">{dialogueText}</p>
        </div>

        {/* Action Buttons */}
        {!hasStroked ? (
          <button
            onClick={handleWakeHonzik}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg border border-emerald-500 transition flex items-center gap-2 shrink-0 animate-bounce"
          >
            <Hand className="w-4 h-4 text-emerald-200" />
            <span>Pohladit Honzíka po krku</span>
          </button>
        ) : isWingLifting ? (
          <button
            onClick={() => {
              soundEngine.playClick();
              onAwakeningComplete();
            }}
            className="px-6 py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg border border-red-500 transition flex items-center gap-2 shrink-0 animate-pulse"
          >
            <span>Vstoupit do Praprapralesa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
