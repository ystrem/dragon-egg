import React, { useState, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { Sword, Flame, Sparkles } from 'lucide-react';
import { DragonsBattle3DArena } from './three/DragonsBattle3DArena';
import {
  FloatingCombatOverlay,
  FloatingCombatEvent,
  CombatEventKind,
} from './FloatingCombatOverlay';

interface DragonsSplitscreenBattleProps {
  onVictory: () => void;
}

export const DragonsSplitscreenBattle: React.FC<DragonsSplitscreenBattleProps> = ({ onVictory }) => {
  const [charosasLeft, setCharosasLeft] = useState(10);
  const [mapataLog, setMapataLog] = useState('Mapata drží pozici na levém křídle. 10 Charos obklíčilo draky!');
  const [ohnivakLog, setOhnivakLog] = useState('Ohnivák sálá žárem na pravém křídle!');
  const [mapataPose, setMapataPose] = useState<'flying' | 'attack' | 'tail_raise'>('flying');
  const [ohnivakPose, setOhnivakPose] = useState<'idle' | 'breathe_fire'>('idle');
  const [mapataEvents, setMapataEvents] = useState<FloatingCombatEvent[]>([]);
  const [ohnivakEvents, setOhnivakEvents] = useState<FloatingCombatEvent[]>([]);
  const nextEventId = useRef(1);

  const pushSplitEvent = (
    target: 'MAPATA' | 'OHNIVAK',
    text: string,
    kind: CombatEventKind,
    subtext?: string
  ) => {
    const id = nextEventId.current++;
    const now = new Date().toLocaleTimeString('cs-CZ', {
      hour12: false,
      minute: '2-digit',
      second: '2-digit',
    });
    const event: FloatingCombatEvent = {
      id,
      text,
      subtext,
      kind,
      x: 32 + Math.random() * 28,
      y: 28 + Math.random() * 26,
      timestamp: now,
    };

    const setter = target === 'MAPATA' ? setMapataEvents : setOhnivakEvents;
    setter((prev) => [...prev.slice(-12), event]);
    setTimeout(() => {
      setter((prev) => prev.filter((ev) => ev.id !== id));
    }, 1500);
  };

  const handleMapataClaws = () => {
    soundEngine.playSwordSlash();
    setMapataPose('attack');
    setTimeout(() => setMapataPose('flying'), 300);

    const dmg = 165 + Math.floor(Math.random() * 45);
    const isCrit = dmg >= 195;
    pushSplitEvent(
      'MAPATA',
      `-${dmg} DMG`,
      isCrit ? 'crit' : 'damage',
      isCrit ? 'Tlapy a drápy · KRITICKÝ!' : 'Tlapy a drápy · Seknutí'
    );

    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 0) {
        soundEngine.playDragonRoar();
        setMapataLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        pushSplitEvent('MAPATA', 'VÍTĚZSTVÍ!', 'ability', 'Všech 10 Charos poraženo');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setMapataLog(`Mapata seknul ostrými drápy (-${dmg} DMG) a sprovodil Charosu ze světa! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  const handleMapataStinger = () => {
    soundEngine.playSwordSlash();
    setMapataPose('tail_raise');
    setTimeout(() => setMapataPose('flying'), 360);

    const poisonDmg = 310 + Math.floor(Math.random() * 60);
    pushSplitEvent(
      'MAPATA',
      `-${poisonDmg} JED`,
      'crit',
      'Bodec · Jed 100 zmijí (×2 Charosy)'
    );

    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 2);
      if (next === 0) {
        soundEngine.playDragonRoar();
        setMapataLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        pushSplitEvent('MAPATA', 'VÍTĚZSTVÍ!', 'ability', 'Poslední Charosy zničeny');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setMapataLog(`Mapata švihnul svým dlouhým ocasem a bodcem s jedem 100 zmijí (-${poisonDmg} JED) zasáhl 2 Charosy! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  const handleOhnivakClaws = () => {
    soundEngine.playSwordSlash();
    setOhnivakPose('breathe_fire');
    setTimeout(() => setOhnivakPose('idle'), 350);

    const fireDmg = 190 + Math.floor(Math.random() * 55);
    const isCrit = fireDmg >= 225;
    pushSplitEvent(
      'OHNIVAK',
      `-${fireDmg} OHEŇ`,
      isCrit ? 'crit' : 'ability',
      isCrit ? 'Ohnivý úder · ŽÁR MARSU!' : 'Tlapy a drápy · Ohnivý úder'
    );

    setCharosasLeft((prev) => {
      const next = Math.max(0, prev - 1);
      if (next === 0) {
        soundEngine.playDragonRoar();
        setOhnivakLog('VŠECH 10 CHAROS PORAŽENO! Těla i louže krve se okamžitě vypařily!');
        pushSplitEvent('OHNIVAK', 'VÍTĚZSTVÍ!', 'ability', 'Všech 10 Charos poraženo');
        setTimeout(() => {
          onVictory();
        }, 2500);
      } else {
        setOhnivakLog(`Ohnivák seknul rudými drápy (-${fireDmg} OHEŇ)! Zbývá: ${next} Charos.`);
      }
      return next;
    });
  };

  return (
    <div className="relative w-full h-full min-h-[550px] bg-[#050505] text-white flex flex-col justify-between p-4 font-sans select-none overflow-hidden">
      {/* Title */}
      <div className="z-10 bg-black/80 border border-white/10 p-3 rounded-xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-red-500 font-mono uppercase tracking-widest font-bold">
            SPLIT-SCREEN BITVA • SPOJENÍ DRAKŮ
          </span>
          <h2 className="text-lg font-black text-white uppercase font-serif">
            Mapata & Ohnivák vs 10 Charos z Jeskyně
          </h2>
        </div>
        <div className="px-4 py-1.5 bg-red-950 border border-red-600 rounded-xl font-mono text-xs font-bold text-red-300 tabular-nums">
          Zbývá: {charosasLeft} / 10
        </div>
      </div>

      {/* Split Screen 3D Container */}
      <div className="z-10 my-2 relative flex-1 rounded-2xl border border-white/15 overflow-hidden bg-[#09080d]">
        {/* Dual-Viewport Three.js WebGL Canvas */}
        <DragonsBattle3DArena
          charosasLeft={charosasLeft}
          mapataPose={mapataPose}
          ohnivakPose={ohnivakPose}
        />

        {/* HUD Overlays Split Grid (Top: Mapata, Bottom: Ohnivák) */}
        <div className="absolute inset-0 grid grid-rows-2 pointer-events-none">
          {/* Top Half: Mapata View HUD */}
          <div className="relative border-b border-white/20 p-4 flex flex-col justify-between">
            <FloatingCombatOverlay events={mapataEvents} title="Mapata · Bojový záznam" compact />

            <div className="flex flex-col gap-1 pr-64">
              <span className="text-xs font-mono font-bold text-sky-400 uppercase drop-shadow">
                Hráč 3: Černý Drak Mapata (3D Pohled z výšky)
              </span>
              <p className="text-xs font-mono text-zinc-200 bg-black/75 border border-white/10 px-2.5 py-1 rounded-lg max-w-md">
                {mapataLog}
              </p>
            </div>

            <div className="flex gap-3 pointer-events-auto max-w-2xl">
              <button
                onClick={handleMapataClaws}
                disabled={charosasLeft === 0}
                className="flex-1 py-2.5 bg-sky-700/90 hover:bg-sky-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-sky-400 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sword className="w-4 h-4" />
                <span>TLAPY A DRÁPY (SEKNUTÍ)</span>
              </button>

              <button
                onClick={handleMapataStinger}
                disabled={charosasLeft === 0}
                className="flex-1 py-2.5 bg-red-700/90 hover:bg-red-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-red-500 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>BODEC (JED 100 ZMIJÍ)</span>
              </button>
            </div>
          </div>

          {/* Bottom Half: Ohnivák View HUD */}
          <div className="relative p-4 flex flex-col justify-between">
            <FloatingCombatOverlay events={ohnivakEvents} title="Ohnivák · Bojový záznam" compact />

            <div className="flex flex-col gap-1 pr-64">
              <span className="text-xs font-mono font-bold text-orange-400 uppercase drop-shadow">
                Hráč 4: Rudý Drak Ohnivák (3D Pohled u země)
              </span>
              <p className="text-xs font-mono text-zinc-200 bg-black/75 border border-white/10 px-2.5 py-1 rounded-lg max-w-md">
                {ohnivakLog}
              </p>
            </div>

            <div className="flex gap-3 pointer-events-auto max-w-xl">
              <button
                onClick={handleOhnivakClaws}
                disabled={charosasLeft === 0}
                className="flex-1 py-2.5 bg-orange-700/90 hover:bg-orange-600 disabled:opacity-30 text-white font-black text-xs uppercase tracking-widest rounded-xl border border-orange-500 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Flame className="w-4 h-4 text-yellow-300" />
                <span>TLAPY A DRÁPY (OHNIVÝ ÚDER)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
