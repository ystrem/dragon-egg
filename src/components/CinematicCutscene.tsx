import React, { useEffect, useState, useCallback } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';
import { IntroCutscene3D } from './three/IntroCutscene3D';

interface CinematicCutsceneProps {
  onComplete: () => void;
  volume: number;
}

export const CinematicCutscene: React.FC<CinematicCutsceneProps> = ({ onComplete, volume }) => {
  const [sceneStage, setSceneStage] = useState<'KIDNAPPING' | 'DRAGON_RAGE'>('KIDNAPPING');
  const [subtitle, setSubtitle] = useState<string>('Půlnoc... Skalnatá plošina pod úplňkem.');
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isRoaring, setIsRoaring] = useState(false);

  useEffect(() => {
    soundEngine.setVolume(volume);
  }, [volume]);

  const handlePortalCollapse = useCallback(() => {
    soundEngine.playPortalCollapse();
  }, []);

  const handleDragonLand = useCallback(() => {
    soundEngine.playTrapHurt();
  }, []);

  const handleDragonRoar = useCallback(() => {
    soundEngine.playMapataPitifulRoar();
  }, []);

  const handleRoarStart = useCallback(() => {
    setIsRoaring(true);
  }, []);

  return (
    <div className="relative w-full h-full min-h-[500px] bg-black overflow-hidden font-sans select-none">
      {/* Fullscreen Three.js 3D Cutscene Stage */}
      <div className="absolute inset-0 z-0">
        <IntroCutscene3D
          onStageChange={setSceneStage}
          onSubtitleChange={setSubtitle}
          onRoarStart={handleRoarStart}
          onComplete={onComplete}
          onPortalCollapseSound={handlePortalCollapse}
          onDragonLandSound={handleDragonLand}
          onDragonRoarSound={handleDragonRoar}
        />
      </div>

      {/* Top left scene badge */}
      <div className="absolute top-4 left-4 z-10 bg-black/80 border border-red-900/50 px-3.5 py-2 rounded-xl">
        <span className="text-[10px] font-mono uppercase tracking-widest text-red-400 font-bold block">
          Úvodní 3D Scéna • {sceneStage === 'KIDNAPPING' ? 'Únos Dračího Vejce' : isRoaring ? 'Žalostný Řev Mapaty' : 'Dopad Mapaty'}
        </span>
      </div>

      {/* Top right quick controls (no backdrop-blur over WebGL) */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2.5">
        <button
          onClick={() => soundEngine.playMapataPitifulRoar()}
          className="px-3 py-2 bg-purple-950/90 hover:bg-purple-800 border border-purple-500/60 text-purple-200 text-xs font-semibold rounded-lg shadow-md transition flex items-center gap-1.5"
          title="Přehrát žalostný řev Mapaty"
        >
          <span>Žalostný řev</span>
        </button>

        <button
          onClick={() => {
            const next = !isAudioEnabled;
            setIsAudioEnabled(next);
            soundEngine.setVolume(next ? volume : 0);
          }}
          className="p-2.5 bg-black/85 hover:bg-red-950 border border-red-900/50 text-red-200 rounded-lg transition"
          title="Zvuk"
        >
          {isAudioEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        <button
          onClick={onComplete}
          className="flex items-center gap-2 px-4 py-2 bg-red-900/90 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-md border border-red-500 transition"
        >
          <span>Přeskočit</span>
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Subtitles Bottom Overlay */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 w-11/12 max-w-3xl bg-black/85 border border-red-900/60 px-6 py-3 rounded-xl text-center shadow-2xl">
        <p className="text-red-200 text-sm sm:text-base md:text-lg font-medium tracking-wide">
          {subtitle}
        </p>
      </div>
    </div>
  );
};
