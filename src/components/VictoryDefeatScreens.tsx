import React from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Trophy, RefreshCw, Sparkles, Flame, ShieldAlert } from 'lucide-react';

interface VictoryScreenProps {
  onRestart: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({ onRestart }) => {
  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 text-center font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Black Dragon Egg Graphic Artwork */}
      <div className="z-10 relative mb-6">
        <div className="w-24 h-36 bg-black/80 border-4 border-red-600 rounded-[50%_50%_50%_50%/60%_60%_40%_40%] shadow-[0_0_40px_rgba(239,68,68,0.8)] mx-auto flex items-center justify-center animate-bounce">
          <Sparkles className="w-8 h-8 text-red-500 animate-spin" />
        </div>
      </div>

      <div className="z-10 max-w-lg space-y-4 bg-black/40 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
        <h1 className="text-4xl sm:text-6xl font-black text-white uppercase tracking-tight font-serif drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]">
          VÍTĚZSTVÍ!
        </h1>

        <p className="text-sm sm:text-base text-red-200 leading-relaxed font-medium">
          Černé dračí vejce bylo zachráněno! Portál do Netheuru byl dobyt. Drak Mapata opatrně svírá své potomky pod křídlem vedle Ohniváka, Honzíka a Ninji Pavlíka!
        </p>

        <div className="pt-4">
          <button
            onClick={() => {
              soundEngine.playClick();
              onRestart();
            }}
            className="px-8 py-3.5 bg-red-600/80 hover:bg-red-600 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-xl shadow-2xl border border-red-500 transition flex items-center justify-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Hráč znovu (Nová legenda)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface DefeatScreenProps {
  onTryAgain: () => void;
}

export const DefeatScreen: React.FC<DefeatScreenProps> = ({ onTryAgain }) => {
  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 text-center font-sans select-none overflow-hidden">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="z-10 max-w-lg space-y-4 bg-black/40 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
        <ShieldAlert className="w-16 h-16 text-red-600 mx-auto animate-pulse" />

        <h1 className="text-4xl sm:text-6xl font-black text-red-600 uppercase tracking-tight font-serif">
          PORÁŽKA!
        </h1>

        <p className="text-sm text-zinc-300 leading-relaxed">
          Rudí rytíři v rudé zbroji byli v tomto střetu příliš silní. Černé dračí vejce zmizelo hlouběji v magmových hlubinách Netheuru...
        </p>

        <div className="pt-4">
          <button
            onClick={() => {
              soundEngine.playClick();
              onTryAgain();
            }}
            className="px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-black text-xs sm:text-sm uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 mx-auto backdrop-blur-md"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Zkusit znovu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
