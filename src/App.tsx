import React, { useState, useEffect } from 'react';
import {
  GameState,
  SystemSettingsData,
  PavlikCustomization,
  PlayerSlot,
} from './types';
import { soundEngine } from './audio/soundEngine';
import { CinematicCutscene } from './components/CinematicCutscene';
import { TenSecondsSilence } from './components/TenSecondsSilence';
import { MainMenu } from './components/MainMenu';
import { SystemSettings } from './components/SystemSettings';
import { LobbyAndCustomization } from './components/LobbyAndCustomization';
import { AwakeningScene } from './components/AwakeningScene';
import { ForestGameplay } from './components/ForestGameplay';
import { CabinDialogue } from './components/CabinDialogue';
import { VictoryScreen, DefeatScreen } from './components/VictoryDefeatScreens';
import { PauseMenu } from './components/PauseMenu';

import { HonzikForestEscape } from './components/HonzikForestEscape';
import { MapataFlight } from './components/MapataFlight';
import { OhnivakHotSteps } from './components/OhnivakHotSteps';
import { PavlikCharosaBoss } from './components/PavlikCharosaBoss';
import { HonzikOskuterLanding } from './components/HonzikOskuterLanding';
import { OskuterTrapCutscene } from './components/OskuterTrapCutscene';
import { MapataCaveEscape } from './components/MapataCaveEscape';
import { DragonsSplitscreenBattle } from './components/DragonsSplitscreenBattle';
import { OskuterDungeonEscape } from './components/OskuterDungeonEscape';
import { CourtyardStealthFlight } from './components/CourtyardStealthFlight';
import { DragonAllianceNarration } from './components/DragonAllianceNarration';
import { NetheurPortalEpilogue } from './components/NetheurPortalEpilogue';
import { Character3DViewer } from './components/three/Character3DViewer';

import { Sliders, Pause } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('INTRO_CUTSCENE');
  const [isPaused, setIsPaused] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // System Settings State
  const [settings, setSettings] = useState<SystemSettingsData>({
    volume: 80,
    brightness: 100,
    difficulty: 'NORMAL',
  });

  // Ninja Pavlík Customization State
  const [pavlikCustom, setPavlikCustom] = useState<PavlikCustomization>({
    suitColor: 'Červená',
    eyeColor: 'Rudá',
    hairColor: 'Černé',
    weapon: 'Kopí',
  });

  // 3-Player Lobby Slots
  const [playerSlots, setPlayerSlots] = useState<PlayerSlot[]>([]);

  // Keep soundEngine volume synced
  useEffect(() => {
    soundEngine.setVolume(settings.volume);
  }, [settings.volume]);

  // Global Keyboard listener for System Shortcuts (Honzík System Controls: M, B, V, C, X, Z, G, I, O, P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();

      // M: STOP (Pause toggle)
      if (key === 'M') {
        if (gameState !== 'MAIN_MENU' && gameState !== 'SYSTEM_MENU') {
          soundEngine.playClick();
          setIsPaused((prev) => !prev);
        }
      }
      // B: START from main menu
      else if (key === 'B' && gameState === 'MAIN_MENU') {
        soundEngine.playClick();
        setGameState('LOBBY_CUSTOMIZE');
      }
      // V: SYSTEM menu
      else if (key === 'V') {
        soundEngine.playClick();
        setGameState('SYSTEM_MENU');
      }
      // C: END GAME from main menu
      else if (key === 'C' && gameState === 'MAIN_MENU') {
        soundEngine.playClick();
        setGameState('INTRO_CUTSCENE');
      }
      // X: RESUME when paused
      else if (key === 'X' && isPaused) {
        soundEngine.playClick();
        setIsPaused(false);
      }
      // Z: SAVE when paused
      else if (key === 'Z' && isPaused) {
        soundEngine.playClick();
        handleSaveGame();
      }
      // G: END GAME when paused
      else if (key === 'G' && isPaused) {
        soundEngine.playClick();
        setIsPaused(false);
        setGameState('MAIN_MENU');
      }
      // I: ZPĚT (Back to Main Menu)
      else if (key === 'I') {
        soundEngine.playClick();
        if (
          gameState === 'SYSTEM_MENU' ||
          gameState === 'LOBBY_CUSTOMIZE' ||
          gameState === 'WORLD_3D_SHOWCASE'
        ) {
          setGameState('MAIN_MENU');
        }
      }
      // O: HLASITOST (Volume cycle 100 -> 80 -> 50 -> 20 -> 0)
      else if (key === 'O') {
        soundEngine.playClick();
        setSettings((prev) => {
          const nextVol = prev.volume >= 100 ? 0 : prev.volume + 25;
          return { ...prev, volume: nextVol };
        });
      }
      // P: JAS (Brightness cycle 100 -> 120 -> 80 -> 100)
      else if (key === 'P') {
        soundEngine.playClick();
        setSettings((prev) => {
          const nextBright = prev.brightness >= 120 ? 80 : prev.brightness + 20;
          return { ...prev, brightness: nextBright };
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, isPaused]);

  const handleSaveGame = () => {
    const saveData = {
      gameState,
      pavlikCustom,
      settings,
    };
    localStorage.setItem('dragon_egg_save', JSON.stringify(saveData));
    setSavedMsg('Hra byla úspěšně uložena do paměti!');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <div
      className="w-screen h-screen bg-[#050505] text-white flex flex-col font-sans overflow-hidden select-none relative"
      style={{
        filter: `brightness(${settings.brightness}%)`,
      }}
    >
      {/* Ambient Magma Atmosphere Blurs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-900/10 rounded-full blur-[150px] pointer-events-none z-0" />

      {/* Top Header Bar */}
      <header className="bg-black/85 border-b border-white/10 px-4 py-2.5 flex items-center justify-between text-xs z-50">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-[0_0_8px_rgba(239,68,68,0.7)]" />
          <h1 className="font-extrabold tracking-wider uppercase text-white font-serif">
            Dragon <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">egg</span>
          </h1>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Pause / STOP Button */}
          {gameState !== 'MAIN_MENU' && gameState !== 'SYSTEM_MENU' && (
            <button
              onClick={() => {
                soundEngine.playClick();
                setIsPaused(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-300 rounded-lg border border-red-500/30 transition text-[11px] font-bold uppercase font-mono"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>STOP (Pauza)</span>
            </button>
          )}

          {/* System Settings Button */}
          <button
            onClick={() => setGameState('SYSTEM_MENU')}
            className="flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-red-600/20 text-zinc-300 hover:text-white rounded-lg border border-white/10 transition text-[11px]"
          >
            <Sliders className="w-3.5 h-3.5 text-red-500" />
            <span>System</span>
          </button>
        </div>
      </header>

      {/* PAUSE / STOP OVERLAY MENU */}
      {isPaused && (
        <PauseMenu
          onResume={() => setIsPaused(false)}
          onSave={handleSaveGame}
          onEndGame={() => {
            setIsPaused(false);
            setGameState('MAIN_MENU');
          }}
          savedMessage={savedMsg}
        />
      )}

      {/* Main Active Scene Router */}
      <main className="flex-1 w-full h-full relative overflow-hidden">
        {/* INTRO CUTSCENE */}
        {gameState === 'INTRO_CUTSCENE' && (
          <CinematicCutscene
            volume={settings.volume}
            onComplete={() => setGameState('INTRO_TEN_SECONDS')}
          />
        )}

        {/* 10 SECONDS SILENCE */}
        {gameState === 'INTRO_TEN_SECONDS' && (
          <TenSecondsSilence
            volume={settings.volume}
            onFinish={() => setGameState('MAIN_MENU')}
          />
        )}

        {/* MAIN MENU */}
        {gameState === 'MAIN_MENU' && (
          <MainMenu
            onStart={() => setGameState('LOBBY_CUSTOMIZE')}
            onSystem={() => setGameState('SYSTEM_MENU')}
            onReplayCutscene={() => setGameState('INTRO_CUTSCENE')}
            onOpen3DShowcase={() => setGameState('WORLD_3D_SHOWCASE')}
          />
        )}

        {/* 3D WORLD & CHARACTER SHOWCASE */}
        {gameState === 'WORLD_3D_SHOWCASE' && (
          <Character3DViewer
            pavlikCustom={pavlikCustom}
            mode="fullscreen"
            onBack={() => setGameState('MAIN_MENU')}
          />
        )}

        {/* SYSTEM MENU */}
        {gameState === 'SYSTEM_MENU' && (
          <SystemSettings
            settings={settings}
            onUpdateSettings={setSettings}
            onBack={() => setGameState('MAIN_MENU')}
          />
        )}

        {/* CHARACTER CUSTOMIZATION & LOBBY */}
        {gameState === 'LOBBY_CUSTOMIZE' && (
          <LobbyAndCustomization
            pavlikCustom={pavlikCustom}
            onUpdatePavlikCustom={setPavlikCustom}
            onLaunchGame={(slots) => {
              setPlayerSlots(slots);
              setGameState('ACT1_AWAKENING');
            }}
            onBack={() => setGameState('MAIN_MENU')}
          />
        )}

        {/* ACT 1: PROBUZENÍ */}
        {gameState === 'ACT1_AWAKENING' && (
          <AwakeningScene
            pavlikCustom={pavlikCustom}
            onAwakeningComplete={() => setGameState('ACT2_FOREST')}
          />
        )}

        {/* ACT 2: PRAPRAPRALES */}
        {gameState === 'ACT2_FOREST' && (
          <ForestGameplay
            pavlikCustom={pavlikCustom}
            slots={playerSlots}
            onReachCabin={() => setGameState('ACT3_CABIN')}
          />
        )}

        {/* ACT 3: KOMENOVA CHATA */}
        {gameState === 'ACT3_CABIN' && (
          <CabinDialogue
            pavlikCustom={pavlikCustom}
            onAdvanceToCastle={() => setGameState('ACT3_DARK_TRANSITION')}
          />
        )}

        {/* ACT 3 TRANSITION: 10S DARKNESS */}
        {gameState === 'ACT3_DARK_TRANSITION' && (
          <TenSecondsSilence
            volume={settings.volume}
            customText="Střídání stráží - Přepínání na 2. hráče (Honzík) ... "
            onFinish={() => setGameState('HONZIK_FOREST_ESCAPE')}
          />
        )}

        {/* HONZÍK'S ESCAPE (360m / 60 steps) */}
        {gameState === 'HONZIK_FOREST_ESCAPE' && (
          <HonzikForestEscape
            onComplete={() => setGameState('MAPATA_FLIGHT')}
          />
        )}

        {/* MAPATA'S FLIGHT (2000m + Coast Choice) */}
        {gameState === 'MAPATA_FLIGHT' && (
          <MapataFlight
            onComplete={() => setGameState('OHNIVAK_HOT_STEPS')}
          />
        )}

        {/* OHNIVÁK'S HOT STEPS (456m + Hide in Bushes) */}
        {gameState === 'OHNIVAK_HOT_STEPS' && (
          <OhnivakHotSteps
            onComplete={() => setGameState('PAVLIK_CHAROSA_BOSS')}
          />
        )}

        {/* PAVLÍK'S PATH & CHAROSA BOSS */}
        {gameState === 'PAVLIK_CHAROSA_BOSS' && (
          <PavlikCharosaBoss
            pavlikCustom={pavlikCustom}
            onReachCastle={() => setGameState('HONZIK_OSKUTER_LANDING')}
          />
        )}

        {/* HONZÍK'S LANDING AT OSKUTER */}
        {gameState === 'HONZIK_OSKUTER_LANDING' && (
          <HonzikOskuterLanding
            onSuccess={() => setGameState('OSKUTER_TRAP_CUTSCENE')}
            onHardcoreFail={() => setGameState('INTRO_CUTSCENE')}
          />
        )}

        {/* OSKUTER TRAP & CUTSCENE */}
        {gameState === 'OSKUTER_TRAP_CUTSCENE' && (
          <OskuterTrapCutscene
            onComplete={() => setGameState('MAPATA_CAVE_ESCAPE')}
          />
        )}

        {/* MAPATA CAVE ESCAPE */}
        {gameState === 'MAPATA_CAVE_ESCAPE' && (
          <MapataCaveEscape
            onComplete={() => setGameState('DRAGONS_SPLITSCREEN_BATTLE')}
          />
        )}

        {/* DRAGONS SPLIT-SCREEN BATTLE */}
        {gameState === 'DRAGONS_SPLITSCREEN_BATTLE' && (
          <DragonsSplitscreenBattle
            onVictory={() => setGameState('OSKUTER_DUNGEON_ESCAPE')}
          />
        )}

        {/* DUNGEON ESCAPE */}
        {gameState === 'OSKUTER_DUNGEON_ESCAPE' && (
          <OskuterDungeonEscape
            pavlikCustom={pavlikCustom}
            onEscapeComplete={() => setGameState('COURTYARD_STEALTH_FLIGHT')}
          />
        )}

        {/* COURTYARD STEALTH & FLIGHT */}
        {gameState === 'COURTYARD_STEALTH_FLIGHT' && (
          <CourtyardStealthFlight
            pavlikCustom={pavlikCustom}
            onFlightSuccess={() => setGameState('DRAGON_ALLIANCE_NARRATION')}
          />
        )}

        {/* DRAGON ALLIANCE & NARRATION */}
        {gameState === 'DRAGON_ALLIANCE_NARRATION' && (
          <DragonAllianceNarration
            pavlikCustom={pavlikCustom}
            onAllianceComplete={() => setGameState('NETHEUR_PORTAL_EPILOGUE')}
            onAttackFailRestart={() => setGameState('INTRO_CUTSCENE')}
          />
        )}

        {/* NETHEUR PORTAL EPILOGUE */}
        {gameState === 'NETHEUR_PORTAL_EPILOGUE' && (
          <NetheurPortalEpilogue
            pavlikCustom={pavlikCustom}
            onReturnToMainMenu={() => setGameState('MAIN_MENU')}
          />
        )}

        {/* VICTORY */}
        {gameState === 'VICTORY' && (
          <VictoryScreen onRestart={() => setGameState('MAIN_MENU')} />
        )}

        {/* GAME OVER */}
        {gameState === 'GAME_OVER' && (
          <DefeatScreen onTryAgain={() => setGameState('MAIN_MENU')} />
        )}
      </main>
    </div>
  );
}
