import React, { useState, useEffect } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Flame, Compass, Footprints, Flame as FireIcon } from 'lucide-react';
import { RedKnightArt } from './art/RedKnightArt';
import { OhnivakDragonArt } from './art/OhnivakDragonArt';
import { CharosaArt } from './art/CharosaArt';

interface OskuterTrapCutsceneProps {
  onComplete: () => void;
}

export const OskuterTrapCutscene: React.FC<OskuterTrapCutsceneProps> = ({ onComplete }) => {
  const [subStage, setSubStage] = useState<'ANIMATION_TRAP' | 'THIRTY_SEC_DARK' | 'OHNIVAK_WALK' | 'CHAROSA_FIRE_BLAST'>('ANIMATION_TRAP');
  const [darkSeconds, setDarkSeconds] = useState(30);
  const [ohnivakDist, setOhnivakDist] = useState(100); // 100m (20 steps x 5m)
  const [log, setLog] = useState('Scéna 4: Brána hradu Oskuter se otevírá... Kovová síť spadla z hradeb! 10 rudých rytířů přemístilo Pavlíka a Honzíka do železné klece!');

  // Trap Film Step Timers
  useEffect(() => {
    if (subStage === 'ANIMATION_TRAP') {
      const timer = setTimeout(() => {
        setSubStage('THIRTY_SEC_DARK');
        soundEngine.playDragonRoar();
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [subStage]);

  // 30 Seconds Darkness Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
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
    const nextDist = Math.max(0, ohnivakDist - 5); // 5m per step (20 steps)
    setOhnivakDist(nextDist);

    if (nextDist === 0) {
      setSubStage('CHAROSA_FIRE_BLAST');
      setLog('Ohnivák vyšel na obří louku. Uprostřed čekají 3 Charosy s vyceněnými tesáky! Ohnivák napne krk, jeho hrudník vybuchne rudým žárem a vychrlí plamen!');
    } else {
      setLog(`Ohnivák udělal krok (5m). Pod tlapou zapraskal kořen a vzplál plamínek. Zbývá ${nextDist} m.`);
    }
  };

  const handleTriggerFireBlast = () => {
    soundEngine.playDragonRoar();
    setLog('OHNIŠTĚ! Ohnivák vychrlil mohutný proud plamene! Všechny 3 Charosy se v žáru vypařily – zůstaly po nich jen 3 kouřící louže rudé krve!');
    setTimeout(() => {
      onComplete();
    }, 3000);
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-6 font-sans select-none overflow-hidden">
      {/* 30 Seconds Pitch Dark Stage */}
      {subStage === 'THIRTY_SEC_DARK' ? (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center p-6 text-center z-50">
          <div className="w-4 h-4 bg-red-600 rounded-full animate-ping mb-6" />
          <h2 className="text-xl font-mono text-zinc-500 uppercase tracking-widest my-2">
            Mrazivý, zoufalý Honzíkův řev se rozléhá ostrovem...
          </h2>
          <p className="text-3xl font-black font-mono text-red-500">{darkSeconds} s</p>
          <button
            onClick={() => {
              setDarkSeconds(0);
              setSubStage('OHNIVAK_WALK');
            }}
            className="absolute bottom-6 right-6 text-xs text-zinc-600 underline font-mono"
          >
            [Přeskočit 30s tmy]
          </button>
        </div>
      ) : (
        <>
          {/* Header */}
          <div className="z-10 bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <span className="text-[10px] text-orange-400 font-mono uppercase tracking-widest font-bold">
                {subStage === 'ANIMATION_TRAP' ? 'Scéna 4: Past Oskuter' : 'Ohnivákův Průchod na Velkou Louku'}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase font-serif">
                {subStage === 'ANIMATION_TRAP' && 'Uvěznění v Hradu Oskuter'}
                {subStage === 'OHNIVAK_WALK' && 'Ohnivák (100 m / 20 Kroků na Sever)'}
                {subStage === 'CHAROSA_FIRE_BLAST' && 'Střet s 3 Charosami na Louce'}
              </h2>
            </div>

            {subStage === 'OHNIVAK_WALK' && (
              <div className="flex items-center gap-2 bg-orange-950/40 backdrop-blur-md px-4 py-2 rounded-xl border border-orange-500/30">
                <Compass className="w-5 h-5 text-orange-400 animate-spin" />
                <span className="text-lg font-black text-orange-300 font-mono">{ohnivakDist} m</span>
              </div>
            )}
          </div>

          {/* Canvas Art Stage */}
          <div className="z-10 my-4 relative w-full max-w-3xl aspect-[16/8] bg-black/50 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center shadow-2xl mx-auto overflow-hidden">
            {subStage === 'ANIMATION_TRAP' && (
              <div className="text-center space-y-4 animate-fade-in flex flex-col items-center">
                <div className="flex items-center justify-center gap-4">
                  <RedKnightArt size="md" pose="attack" />
                  <RedKnightArt size="md" pose="idle" />
                  <RedKnightArt size="md" pose="attack" />
                </div>
                <span className="font-black text-white text-lg uppercase font-serif animate-pulse">
                  KOVOVÁ SÍŤ! Rudí Rytíři kouzlí klec...
                </span>
              </div>
            )}

            {subStage === 'OHNIVAK_WALK' && (
              <div className="text-center space-y-4 flex flex-col items-center">
                <OhnivakDragonArt size="lg" pose="idle" />
                <p className="text-xs text-orange-300 font-mono uppercase">
                  Každý krok (5m) zanechá černý uhel na zemi.
                </p>
              </div>
            )}

            {subStage === 'CHAROSA_FIRE_BLAST' && (
              <div className="text-center space-y-4 w-full flex flex-col items-center">
                <div className="flex justify-center items-center gap-6">
                  <OhnivakDragonArt size="lg" pose="breathe_fire" />
                  <div className="flex gap-2">
                    <CharosaArt size="sm" pose="attack" />
                    <CharosaArt size="sm" pose="attack" />
                    <CharosaArt size="sm" pose="attack" />
                  </div>
                </div>

                <button
                  onClick={handleTriggerFireBlast}
                  className="w-full max-w-md py-4 bg-orange-600 hover:bg-orange-500 text-white font-black text-base uppercase tracking-widest rounded-xl shadow-2xl border border-orange-400 transition flex items-center justify-center gap-2 animate-bounce mx-auto"
                >
                  <FireIcon className="w-6 h-6 text-yellow-300" />
                  <span>VYCHRLIT MOHUTNÝ OHŇOVÝ PLAMEN!</span>
                </button>
              </div>
            )}
          </div>

          {/* Log Footer */}
          <div className="z-10 w-full max-w-3xl mx-auto space-y-3">
            <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-3 rounded-xl text-center text-xs font-mono text-orange-300">
              {log}
            </div>

            {subStage === 'OHNIVAK_WALK' && (
              <button
                onClick={handleOhnivakStep}
                className="w-full py-4 bg-orange-700/80 hover:bg-orange-600 text-white font-black text-sm uppercase tracking-widest rounded-xl shadow-xl border border-orange-500 transition flex items-center justify-center gap-2"
              >
                <Footprints className="w-5 h-5" />
                <span>UDĚLAT KROK (5 METRŮ) [{20 - Math.floor(ohnivakDist / 5)} / 20 kroků]</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
