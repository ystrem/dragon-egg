import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Compass, Footprints, Flame } from 'lucide-react';
import { CastleDungeon3DScene } from './three/CastleDungeon3DScene';

interface OskuterTrapCutsceneProps {
  onComplete: () => void;
}

export const OskuterTrapCutscene: React.FC<OskuterTrapCutsceneProps> = ({ onComplete }) => {
  const [subStage, setSubStage] = useState<'ANIMATION_TRAP' | 'THIRTY_SEC_DARK' | 'OHNIVAK_WALK' | 'CHAROSA_FIRE_BLAST'>('ANIMATION_TRAP');
  const [darkSeconds, setDarkSeconds] = useState(30);
  const [ohnivakDist, setOhnivakDist] = useState(100);
  const [log, setLog] = useState('Scéna 4: Brána hradu Oskuter se otevírá... Kovová síť spadla z hradeb! 10 rudých rytířů přemístilo Pavlíka a Honzíka do železné klece!');

  useEffect(() => {
    if (subStage === 'ANIMATION_TRAP') {
      const timer = setTimeout(() => {
        setSubStage('THIRTY_SEC_DARK');
        soundEngine.playDragonRoar();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [subStage]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (subStage === 'THIRTY_SEC_DARK' && darkSeconds > 0) {
      interval = setInterval(() => {
        setDarkSeconds((prev) => {
          if (prev % 3 === 0) soundEngine.playHeartbeat();
          if (prev <= 1) {
            setSubStage('OHNIVAK_WALK');
            setLog('Po 30 vteřinách tmy a Honzíkova řevu se obraz rozsvítí na Ohniváka v křoví! Červená šipka míří na Sever (100 m).');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [subStage, darkSeconds]);

  const handleOhnivakStep = () => {
    soundEngine.playFootstep();
    const nextDist = Math.max(0, ohnivakDist - 10);
    setOhnivakDist(nextDist);

    if (nextDist === 0) {
      setSubStage('CHAROSA_FIRE_BLAST');
      setLog('Ohnivák vyšel na obří louku. Uprostřed čekají 3 Charosy! Ohnivák napne krk a vychrlí plamen!');
    } else {
      setLog(`Ohnivák udělal krok (10m). Pod tlapou vzplál plamínek. Zbývá ${nextDist} m.`);
    }
  };

  const handleTriggerFireBlast = () => {
    soundEngine.playDragonRoar();
    setLog('OHNIŠTĚ! Ohnivák vychrlil mohutný proud plamene! Všechny 3 Charosy se v žáru vypařily!');
    setTimeout(() => {
      onComplete();
    }, 2200);
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 sm:p-6 font-sans select-none overflow-hidden">
      {subStage === 'THIRTY_SEC_DARK' ? (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50">
          <div className="w-3.5 h-3.5 bg-red-600 rounded-full mb-6 shadow-[0_0_20px_#ef4444]" />
          <h2 className="text-xl font-mono text-zinc-400 uppercase tracking-widest my-2">
            Mrazivý, zoufalý Honzíkův řev se rozléhá ostrovem...
          </h2>
          <p className="text-3xl font-black font-mono text-red-500 tabular-nums">{darkSeconds} s</p>
          <button
            onClick={() => {
              setDarkSeconds(0);
              setSubStage('OHNIVAK_WALK');
            }}
            className="absolute bottom-6 right-6 text-xs text-zinc-500 hover:text-zinc-200 underline font-mono cursor-pointer"
          >
            [Přeskočit 30s tmy]
          </button>
        </div>
      ) : (
        <>
          {/* Fullscreen Three.js 3D Trap & Charosa Fire Blast Stage */}
          <div className="absolute inset-0 z-0">
            <CastleDungeon3DScene mode="OSKUTER_TRAP" subStage={subStage} />
          </div>

          {/* Top Header */}
          <div className="z-10 w-full max-w-3xl mx-auto bg-black/80 border border-white/15 p-4 rounded-2xl flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-orange-400 font-mono uppercase tracking-widest font-bold">
                {subStage === 'ANIMATION_TRAP' ? 'Scéna 4: Past Oskuter' : 'Ohnivákův Průchod na Velkou Louku'}
              </span>
              <h2 className="text-lg sm:text-2xl font-black text-white uppercase font-serif">
                {subStage === 'ANIMATION_TRAP' && 'Uvěznění v Hradu Oskuter'}
                {subStage === 'OHNIVAK_WALK' && 'Ohnivák (100 m na Sever)'}
                {subStage === 'CHAROSA_FIRE_BLAST' && 'Střet s 3 Charosami na Louce'}
              </h2>
            </div>

            {subStage === 'OHNIVAK_WALK' && (
              <div className="flex items-center gap-2 bg-orange-950/90 px-4 py-2 rounded-xl border border-orange-500/40">
                <Compass className="w-5 h-5 text-orange-400" />
                <span className="text-lg font-black text-orange-300 font-mono tabular-nums">{ohnivakDist} m</span>
              </div>
            )}
          </div>

          {/* Bottom Controls & Log */}
          <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
            {subStage === 'OHNIVAK_WALK' && (
              <button
                onClick={handleOhnivakStep}
                className="w-full py-4 bg-orange-700 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-orange-400 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Footprints className="w-5 h-5" />
                <span>UDĚLAT KROK (10 METRŮ) [{10 - Math.floor(ohnivakDist / 10)} / 10 kroků]</span>
              </button>
            )}

            {subStage === 'CHAROSA_FIRE_BLAST' && (
              <button
                onClick={handleTriggerFireBlast}
                className="w-full py-4 bg-orange-600 hover:bg-orange-500 text-white font-black text-base uppercase tracking-widest rounded-xl shadow-2xl border border-orange-400 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flame className="w-6 h-6 text-yellow-300" />
                <span>VYCHRLIT MOHUTNÝ OHŇOVÝ PLAMEN!</span>
              </button>
            )}

            <div className="bg-black/85 border border-white/15 p-3 rounded-xl text-center text-xs font-mono text-orange-300">
              {log}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
