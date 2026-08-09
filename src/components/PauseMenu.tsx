import React from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Play, Save, LogOut } from 'lucide-react';

interface PauseMenuProps {
  onResume: () => void;
  onSave: () => void;
  onEndGame: () => void;
  savedMessage?: string | null;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onSave,
  onEndGame,
  savedMessage,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 select-none animate-fade-in">
      {/* Glowing Ember Background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-900/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="z-10 text-center mb-8">
        <h2 className="text-4xl sm:text-5xl font-black text-red-500 uppercase tracking-widest font-serif drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
          PAUZA (STOP)
        </h2>
        <div className="w-24 h-1 bg-red-600/60 mx-auto mt-2 rounded-full" />
      </div>

      <div className="z-10 w-full max-w-sm bg-black/60 border border-white/10 p-6 sm:p-8 rounded-2xl shadow-2xl space-y-4 backdrop-blur-md">
        <button
          onClick={() => {
            soundEngine.playClick();
            onResume();
          }}
          className="w-full py-3.5 bg-red-600/80 hover:bg-red-600 text-white font-bold text-sm tracking-widest uppercase rounded-xl shadow-lg border border-red-500 transition flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>RESUME (Pokračovat)</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            onSave();
          }}
          className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-sm tracking-widest uppercase rounded-xl transition flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4 text-emerald-400" />
          <span>SAVE (Uložit)</span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            onEndGame();
          }}
          className="w-full py-3.5 bg-white/5 hover:bg-red-950/40 border border-white/10 text-zinc-400 hover:text-red-300 font-bold text-sm tracking-widest uppercase rounded-xl transition flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" />
          <span>END GAME (Ukončit hru)</span>
        </button>

        {savedMessage && (
          <div className="mt-4 p-2.5 bg-emerald-950/60 border border-emerald-500/40 rounded-xl text-center text-xs font-mono text-emerald-300 animate-pulse">
            {savedMessage}
          </div>
        )}
      </div>
    </div>
  );
};
