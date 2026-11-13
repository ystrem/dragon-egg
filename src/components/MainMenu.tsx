import React from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Play, Settings, Film, Box } from 'lucide-react';
import { AllianceAndPortal3DScene } from './three/AllianceAndPortal3DScene';

interface MainMenuProps {
  onStart: () => void;
  onSystem: () => void;
  onReplayCutscene: () => void;
  onOpen3DShowcase: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStart,
  onSystem,
  onReplayCutscene,
  onOpen3DShowcase,
}) => {
  return (
    <div className="relative w-full h-full min-h-[500px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 overflow-hidden select-none">
      {/* Live 3D Obsidian Dragon Egg Pedestal Backdrop */}
      <div className="absolute inset-0 z-0 opacity-70 pointer-events-none">
        <AllianceAndPortal3DScene mode="MAIN_MENU_BG" />
      </div>

      {/* Vignette Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/75 z-[1] pointer-events-none" />

      {/* Title & Logo */}
      <div className="z-10 text-center mb-10 animate-fade-in">
        <div className="relative inline-block">
          <h1 className="text-6xl sm:text-8xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-red-600 drop-shadow-[0_10px_10px_rgba(255,46,0,0.4)] uppercase font-serif">
            Dragon Egg
          </h1>
        </div>
        <p className="mt-3 text-zinc-300 tracking-[0.5em] text-xs uppercase font-mono">
          Midnight Abduction • Temná 3D dračí legenda
        </p>
      </div>

      {/* Menu Options */}
      <div className="z-10 flex flex-col gap-4 w-72">
        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            onStart();
          }}
          className="group relative px-10 py-4 bg-black/80 border border-white/15 rounded-sm overflow-hidden transition-all hover:bg-red-700/60 flex items-center justify-center gap-3 cursor-pointer"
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
            onOpen3DShowcase();
          }}
          className="group relative px-8 py-3.5 bg-red-950/80 border border-red-500/45 rounded-sm overflow-hidden transition-all hover:bg-red-700/70 flex items-center justify-center gap-3 text-red-100 hover:text-white cursor-pointer"
        >
          <Box className="w-5 h-5 text-red-400 relative z-10" />
          <span className="relative z-10 text-sm font-semibold uppercase tracking-[0.25em] whitespace-nowrap">
            3D Svět &amp; Postavy
          </span>
        </button>

        <button
          onClick={() => {
            soundEngine.playClick();
            soundEngine.playRandomDragonSound();
            onSystem();
          }}
          className="group relative px-10 py-3.5 bg-black/80 border border-white/15 rounded-sm overflow-hidden transition-all hover:bg-zinc-900 flex items-center justify-center gap-3 text-zinc-300 hover:text-white cursor-pointer"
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
          className="group relative px-10 py-3.5 bg-black/80 border border-white/15 rounded-sm overflow-hidden transition-all hover:bg-red-950/80 flex items-center justify-center gap-3 text-red-400/90 hover:text-red-300 cursor-pointer"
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
          className="mt-1 flex items-center justify-center gap-2 text-xs text-zinc-400 hover:text-red-400 tracking-[0.2em] uppercase font-mono transition cursor-pointer"
        >
          <Film className="w-4 h-4" />
          <span>Přehrát úvodní scénu</span>
        </button>
      </div>

      {/* Footer info */}
      <div className="z-10 absolute bottom-4 text-center text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
        ÚNOS PŮLNOC • 9 RUDÝCH RYTÍŘŮ • DRAK MAPATA • PRA PRAPRALES
      </div>
    </div>
  );
};
