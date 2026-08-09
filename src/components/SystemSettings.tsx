import React from 'react';
import { SystemSettingsData } from '../types';
import { soundEngine } from '../audio/soundEngine';
import { Volume2, Sun, ShieldAlert, ArrowLeft } from 'lucide-react';

interface SystemSettingsProps {
  settings: SystemSettingsData;
  onUpdateSettings: (newSettings: SystemSettingsData) => void;
  onBack: () => void;
}

export const SystemSettings: React.FC<SystemSettingsProps> = ({
  settings,
  onUpdateSettings,
  onBack,
}) => {
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    soundEngine.setVolume(val);
    soundEngine.playRandomDragonSound(); // Random growl / hiss / snort acoustic feedback
    onUpdateSettings({ ...settings, volume: val });
  };

  const handleBrightnessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    soundEngine.playClick();
    onUpdateSettings({ ...settings, brightness: val });
  };

  const handleDifficultyChange = (diff: 'NORMAL' | 'HARD') => {
    soundEngine.playClick();
    soundEngine.playRandomDragonSound();
    onUpdateSettings({ ...settings, difficulty: diff });
  };

  return (
    <div className="relative w-full h-full min-h-[500px] bg-[#050505] text-white flex flex-col items-center justify-center p-6 overflow-hidden select-none">
      {/* Ambient Magma Atmosphere Gradients */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Title */}
      <div className="z-10 text-center mb-8">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-widest text-red-500 uppercase drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
          SYSTEM
        </h2>
        <div className="w-24 h-1 bg-red-600/50 mx-auto mt-2 rounded-full" />
      </div>

      {/* Settings Form Container (Frosted Glass Panel) */}
      <div className="z-10 w-full max-w-lg bg-black/40 border border-white/10 p-6 sm:p-8 rounded-2xl shadow-2xl backdrop-blur-xl space-y-8">
        {/* 1. HLASITOST (Volume) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-red-200 text-sm font-semibold uppercase tracking-wider">
              <Volume2 className="w-5 h-5 text-red-500" />
              <span>HLASITOST (Volume)</span>
            </label>
            <span className="text-red-400 font-mono text-sm font-bold">
              {settings.volume} %
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.volume}
            onChange={handleVolumeChange}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none"
          />
          <p className="text-zinc-500 text-xs italic">
            * Pohněte posuvníkem pro akustický test dračího vrčení.
          </p>
        </div>

        {/* 2. JAS (Brightness) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-red-200 text-sm font-semibold uppercase tracking-wider">
              <Sun className="w-5 h-5 text-red-500" />
              <span>JAS (Brightness)</span>
            </label>
            <span className="text-red-400 font-mono text-sm font-bold">
              {settings.brightness} %
            </span>
          </div>
          <input
            type="range"
            min="20"
            max="150"
            value={settings.brightness}
            onChange={handleBrightnessChange}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none"
          />
          <p className="text-zinc-500 text-xs">
            Vyladění noční viditelnosti pro noční detaily draka v Praprapralesu.
          </p>
        </div>

        {/* 3. OBTÍŽNOST (Difficulty) */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-red-200 text-sm font-semibold uppercase tracking-wider">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <span>OBTÍŽNOST (Difficulty)</span>
          </label>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleDifficultyChange('NORMAL')}
              className={`py-3 px-4 rounded-xl border font-bold text-xs sm:text-sm tracking-wider uppercase transition flex flex-col items-center justify-center gap-1 ${
                settings.difficulty === 'NORMAL'
                  ? 'bg-red-600/30 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]'
                  : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/20'
              }`}
            >
              <span>NORMAL</span>
              <span className="text-[10px] text-zinc-400 normal-case font-normal">Vyvážený souboj</span>
            </button>

            <button
              onClick={() => handleDifficultyChange('HARD')}
              className={`py-3 px-4 rounded-xl border font-bold text-xs sm:text-sm tracking-wider uppercase transition flex flex-col items-center justify-center gap-1 ${
                settings.difficulty === 'HARD'
                  ? 'bg-red-600/30 border-red-500 text-white shadow-[0_0_15px_rgba(220,38,38,0.4)]'
                  : 'bg-white/5 border-white/10 text-zinc-400 hover:border-white/20'
              }`}
            >
              <span>HARD</span>
              <span className="text-[10px] text-zinc-400 normal-case font-normal">Agresivní rytíři</span>
            </button>
          </div>

          <div className="bg-white/5 p-3 rounded-lg text-xs text-zinc-300 leading-relaxed border border-white/10">
            {settings.difficulty === 'NORMAL' ? (
              <p>
                <strong className="text-red-400">NORMAL:</strong> Standardní zážitek. Drak je silný, ale rytíři v červeném brnění dokážou rány vykrývat svými štíty. Jed působí postupně.
              </p>
            ) : (
              <p>
                <strong className="text-red-400">HARD:</strong> Výzva pro zkušené hráče. Rytíři jsou agresivnější, útočí v koordinovaných skupinách a drak musí víc taktizovat se svým ocasem a jedem. Každá chyba bolí!
              </p>
            )}
          </div>
        </div>

        {/* 4. ZPĚT (Back) Button */}
        <div className="pt-2">
          <button
            onClick={() => {
              soundEngine.playClick();
              onBack();
            }}
            className="w-full py-3 bg-red-600/80 hover:bg-red-600 text-white font-bold text-sm tracking-widest uppercase rounded-xl shadow-lg border border-red-500 transition flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>ZPĚT</span>
          </button>
        </div>
      </div>
    </div>
  );
};
