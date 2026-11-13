import React, { useState } from 'react';
import { PavlikCustomization } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Hand, ArrowRight } from 'lucide-react';
import { Awakening3DScene } from './three/Awakening3DScene';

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
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {/* Fullscreen Three.js 3D Awakening Scene */}
      <div className="absolute inset-0 z-0">
        <Awakening3DScene
          pavlikCustom={pavlikCustom}
          hasStroked={hasStroked}
          isWingLifting={isWingLifting}
        />
      </div>

      {/* Top Status Badge */}
      <div className="z-10 flex items-center justify-between">
        <div className="bg-black/80 border border-emerald-500/35 px-4 py-2 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-widest block">
            Akt 1 • Probuzení v Praprapralesu
          </span>
          <h2 className="text-sm sm:text-base font-black text-white uppercase font-serif">
            Pavlík ({pavlikCustom.suitColor} Oblek) &amp; Drak Honzík
          </h2>
        </div>
      </div>

      {/* Compact Narrative Bottom Dialogue Box */}
      <div className="z-10 w-full max-w-3xl mx-auto bg-black/85 border border-white/15 p-4 sm:p-5 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-widest">
            {isWingLifting ? 'Křídlo zvednuto' : 'Pod Honzíkovým křídlem'}
          </span>
          <p className="text-sm text-zinc-200 leading-relaxed font-medium">{dialogueText}</p>
        </div>

        {!hasStroked ? (
          <button
            onClick={handleWakeHonzik}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg border border-emerald-500 transition flex items-center gap-2 shrink-0 cursor-pointer"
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
            className="px-6 py-3 bg-red-700 hover:bg-red-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg border border-red-500 transition flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Vstoupit do Praprapralesa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
};
