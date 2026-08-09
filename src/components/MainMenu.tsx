import React from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Play, Settings, Film } from 'lucide-react';

interface MainMenuProps {
  onStart: () => void;
  onSystem: () => void;
  onReplayCutscene: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStart, onSystem, onReplayCutscene }) => {
  return (
    <div className="relative w-full h-full min-h-[500px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 overflow-hidden select-none">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Floating Ember Particles simulation */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-red-500 rounded-full animate-ping" />
        <div className="absolute top-2/3 right-1/3 w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 left-1/3 w-2 h-2 bg-red-600 rounded-full animate-ping duration-1000" />
      </div>

      {/* Title & Logo */}
      <div className="z-10 text-center mb-12 animate-fade-in">
        <div className="relative inline-block">
          <h1 className="text-6xl sm:text-8xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-red-600 drop-shadow-[0_10px_10px_rgba(255,46,0,0.3)] uppercase font-serif">
            Dragon Egg
          </h1>
        </div>
        <p className="mt-3 text-zinc-400 tracking-[0.5em] text-xs uppercase font-mono">
          Midnight Abduction • Temná dračí legenda
        </p>
      </div>

      {/* Menu Options (Frosted Glass Buttons) */}
      <div className="z-10 flex flex-col gap-5 w-64">
        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            onStart();
          }}
          className="group relative px-12 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-sm overflow-hidden transition-all hover:bg-red-600/20 flex items-center justify-center gap-3"
        >
          <div className="absolute inset-0 w-1 bg-red-600 transition-all group-hover:w-full opacity-30" />
          <Play className="w-5 h-5 text-red-500 relative z-10" />
          <span className="relative z-10 text-xl font-light uppercase tracking-[0.4em] text-white">
            Start
          </span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            onSystem();
          }}
          className="group relative px-12 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-sm overflow-hidden transition-all hover:bg-white/10 flex items-center justify-center gap-3 text-zinc-400 hover:text-white"
        >
          <Settings className="w-5 h-5 group-hover:rotate-45 transition relative z-10" />
          <span className="relative z-10 text-xl font-light uppercase tracking-[0.4em]">
            System
          </span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            if (window.confirm('Chcete opustit hru?')) {
              window.close();
            }
          }}
          className="group relative px-12 py-4 bg-white/5 border border-white/10 backdrop-blur-md rounded-sm overflow-hidden transition-all hover:bg-red-950/40 flex items-center justify-center gap-3 text-red-400/80 hover:text-red-300"
        >
          <span className="relative z-10 text-xl font-light uppercase tracking-[0.4em]">
            End
          </span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            onReplayCutscene();
          }}
          className="mt-2 flex items-center justify-center gap-2 text-xs text-zinc-500 hover:text-red-400 tracking-[0.2em] uppercase font-mono transition"
        >
          <Film className="w-4 h-4" />
          <span>Přehrát úvodní scénu</span>
        </button>
      </div>

      {/* Footer info */}
      <div className="absolute bottom-4 text-center text-[10px] text-zinc-600 font-mono tracking-widest uppercase">
        ÚNOS PŮLNOC • 9 RUDÝCH RYTÍŘŮ • DRAK MAPATA • PRA PRAPRALES
      </div>
    </div>
  );
};
