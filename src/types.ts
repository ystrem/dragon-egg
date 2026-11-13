export type GameState = 
  | 'INTRO_CUTSCENE'     // Scene 1 & 2: Kidnapping & Dragon Rage
  | 'INTRO_TEN_SECONDS'  // Scene 3: 10s dark silence with heartbeat
  | 'MAIN_MENU'          // Start & System & End
  | 'WORLD_3D_SHOWCASE'  // Interactive 3D Character, Dragon & Weapon Viewer
  | 'SYSTEM_MENU'        // Volume, Brightness, Difficulty
  | 'LOBBY_CUSTOMIZE'    // 3 Player Lobby + Ninja Pavlik Customizer
  | 'ACT1_AWAKENING'     // Probuzení under Honzík's wing
  | 'ACT2_FOREST'        // Průzkum Praprapralesa (500m walk, Šlahouny)
  | 'ACT3_CABIN'         // Meeting Komen at the old cabin
  | 'ACT3_DARK_TRANSITION' // 10s dark transition "Střídání stráží"
  | 'HONZIK_FOREST_ESCAPE' // Honzík 360m (60 steps) giant walk + Šlahouny
  | 'MAPATA_FLIGHT'      // Mapata 2000m flight over dark sea + coast choice
  | 'OHNIVAK_HOT_STEPS'   // Ohnivák 456m hot steps + Hide in bushes from Honzík
  | 'PAVLIK_CHAROSA_BOSS' // Pavlík 80m walk to meadow + Boss Charosa (5 dodges) + 550m walk to Castle Oskuter
  | 'HONZIK_OSKUTER_LANDING' // Honzík 1000m flight to Oskuter + Precision landing
  | 'OSKUTER_TRAP_CUTSCENE' // Net falls, cage levitates into castle
  | 'OSKUTER_30S_DARKNESS'  // 30s darkness with Honzík's echoing roar
  | 'OHNIVAK_3CHAROSAS'  // Ohnivák 100m walk to meadow + fire breath on 3 Charosas
  | 'MAPATA_CAVE_ESCAPE' // Mapata 80m SW + cave search + 10 Charosas run
  | 'DRAGONS_SPLITSCREEN_BATTLE' // Mapata & Ohnivák vs 10 Charosas (Split screen)
  | 'OSKUTER_DUNGEON_ESCAPE' // Pavlík & Honzík cage trick + maze + 4 Red Knights
  | 'COURTYARD_STEALTH_FLIGHT' // Courtyard stealth, flies, 10s gaps, escape flight + arrow dodge
  | 'DRAGON_ALLIANCE_NARRATION' // Attack or Talk + Pavlík's story narration
  | 'NETHEUR_PORTAL_EPILOGUE' // 30s darkness + 3 split screens to volcano cave -> Netheur
  | 'TO_BE_CONTINUED'   // POKRAČOVÁNÍ PŘÍŠTĚ
  | 'GAME_OVER'
  | 'VICTORY';

export type SuitColor = 'Červená' | 'Žlutá' | 'Oranžová' | 'Černá' | 'Modrá' | 'Zlatá' | 'Zelená' | 'Fialová';
export type EyeColor = 'Rudá' | 'Modrá';
export type HairColor = 'Černé' | 'Temně hnědé';

export type WeaponCategory = 'Bodné/Sečné' | 'Drtivé' | 'Sekery';

export type WeaponName = 
  | 'Kopí' | 'Krátký meč' | 'Dlouhý meč' | 'Nůž' | 'Pika'
  | 'Kyj' | 'Kladivo' | 'Čep (řemdih)'
  | 'Dlouhá sekera' | 'Krátká sekera';

export interface WeaponInfo {
  name: WeaponName;
  category: WeaponCategory;
  damage: number;
  speed: number;
  range: number;
  description: string;
}

export interface PavlikCustomization {
  suitColor: SuitColor;
  eyeColor: EyeColor;
  hairColor: HairColor;
  weapon: WeaponName;
}

export type Difficulty = 'NORMAL' | 'HARD';

export interface SystemSettingsData {
  volume: number; // 0 - 100
  brightness: number; // 0 - 100
  difficulty: Difficulty;
}

export type PlayerRole = 'PAVLIK' | 'MAPATA' | 'OHNIVAK';

export interface PlayerSlot {
  role: PlayerRole;
  name: string;
  isReady: boolean;
  isAi: boolean;
  health: number;
  maxHealth: number;
  energy: number;
}

export interface DialogueOption {
  id: string;
  text: string;
  nextId?: string;
  action?: () => void;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  avatar?: string;
  text: string;
  options: DialogueOption[];
}
