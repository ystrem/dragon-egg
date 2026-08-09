import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { ShieldAlert, Sword, Flame, Sparkles } from 'lucide-react';

interface DragonsSplitscreenBattleProps {
  onVictory: () => void;
}

export const DragonsSplitscreenBattle: React.FC<DragonsSplitscreenBattleProps> = ({ onVictory }) => {
  const [charosasLeft, setCharosasLeft] = useState(10);
  const [mapataLog, setMapataLog] = useState('Mapata drží pozici na levém křídle. 10 Charos obklíčilo draky!');
  const [ohnivakLog, setOhnivakLog] = useState('Ohnivák sálá žárem na pravém křídle!');

  const handleMapataClaws = () => {
    soundEngine.playSwordSlash();
    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 0) {
        soundEngine.playDragonRoar();
        setMapataLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setMapataLog(`Mapata seknul ostrými drápy a sprovodil Charosu ze světa! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  const handleMapataStinger = () => {
    soundEngine.playSwordSlash();
    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 2); // Poison tip kills 2 Charosas at once!
      if (next === 0) {
        soundEngine.playDragonRoar();
        setMapataLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setMapataLog(`Mapata švihnul svým dlouhým ocasem a bodcem s jedem 100 zmijí zasáhl 2 Charosy! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  const handleOhnivakClaws = () => {
    soundEngine.playSwordSlash();
    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 0) {
        soundEngine.playDragonRoar();
        setOhnivakLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setOhnivakLog(`Ohnivák seknul rudými drápy! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Title */}
      <div className="z-10 bg-black/50 backdrop-blur-xl border border-white/10 p-3 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-500 font-mono uppercase tracking-widest font-bold">
            SPLIT-SCREEN BITVA • SPOJENÍ DRAKŮ
          </span>
          <h2 className="text-lg font-black text-white uppercase font-serif">
            Mapata & Ohnivák vs 10 Charos z Jeskyně
          </h2>
        </div>
        <div className="px-4 py-1.5 bg-red-950 border border-red-600 rounded-xl font-mono text-xs font-bold text-red-300">
          Zbývá: {charosasLeft} / 10
        </div>
      </div>

      {/* Split Screen Container */}
      <div className="z-10 my-2 grid grid-rows-2 gap-3 flex-1">
        {/* Top Half: Mapata View */}
        <div className="bg-sky-950/20 border border-sky-500/30 rounded-2xl p-4 flex flex-col justify-between backdrop-blur-md relative overflow-hidden">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="font-bold text-sky-400 uppercase">Hráč 3: Černý Drak Mapata (Pohled z výšky)</span>
            <span className="text-zinc-400">{mapataLog}</span>
          </div>

          <div className="flex gap-3 my-2">
            <button
              onClick={handleMapataClaws}
              disabled={charosasLeft === 0}
              className="flex-1 py-3 bg-sky-700/80 hover:bg-sky-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-sky-400 transition flex items-center justify-center gap-2"
            >
              <Sword className="w-4 h-4" />
              <span>TLAPY A DRAPY (SEKNUTÍ)</span>
            </button>

            <button
              onClick={handleMapataStinger}
              disabled={charosasLeft === 0}
              className="flex-1 py-3 bg-red-700/80 hover:bg-red-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-red-500 transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>BODEC (JED 100 ZMIJÍ)</span>
            </button>
          </div>
        </div>

        {/* Bottom Half: Ohnivák View */}
        <div className="bg-orange-950/20 border border-orange-500/30 rounded-2xl p-4 flex flex-col justify-between backdrop-blur-md relative overflow-hidden">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="font-bold text-orange-400 uppercase">Hráč 4: Rudý Drak Ohnivák (Pohled u země)</span>
            <span className="text-zinc-400">{ohnivakLog}</span>
          </div>

          <div className="flex gap-3 my-2">
            <button
              onClick={handleOhnivakClaws}
              disabled={charosasLeft === 0}
              className="flex-1 py-3 bg-orange-700/80 hover:bg-orange-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-orange-500 transition flex items-center justify-center gap-2"
            >
              <Flame className="w-4 h-4 text-yellow-300" />
              <span>TLAPY A DRAPY (OHNIVÝ ÚDER)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
