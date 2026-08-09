import { WeaponInfo } from '../types';

export const WEAPONS: WeaponInfo[] = [
  // Bodné / Sečné
  {
    name: 'Kopí',
    category: 'Bodné/Sečné',
    damage: 28,
    speed: 75,
    range: 90,
    description: 'Dlouhá bodná zbraň s vynikajícím dosahem. Ideální k udržení odstupu od rudých rytířů.'
  },
  {
    name: 'Krátký meč',
    category: 'Bodné/Sečné',
    damage: 22,
    speed: 90,
    range: 45,
    description: 'Rychlá a obratná zbraň pro bleskové výpady ninja tance.'
  },
  {
    name: 'Dlouhý meč',
    category: 'Bodné/Sečné',
    damage: 35,
    speed: 60,
    range: 65,
    description: 'Vyvážený meč poskytující vysokou sílu seku a dobrou krycí plochu.'
  },
  {
    name: 'Nůž',
    category: 'Bodné/Sečné',
    damage: 18,
    speed: 100,
    range: 30,
    description: 'Extrémně rychlá dýka umožňující okamžité sekvence kritických zásahů.'
  },
  {
    name: 'Pika',
    category: 'Bodné/Sečné',
    damage: 32,
    speed: 50,
    range: 100,
    description: 'Masivní dlouhá kopí schopná prorazit i rudé brnění rytířů.'
  },

  // Drtivé
  {
    name: 'Kyj',
    category: 'Drtivé',
    damage: 30,
    speed: 55,
    range: 50,
    description: 'Těžký dřevěný obušek způsobující omráčení a rozbíjení štítů.'
  },
  {
    name: 'Kladivo',
    category: 'Drtivé',
    damage: 42,
    speed: 40,
    range: 45,
    description: 'Zničující drtivá síla, která projde jakoukoliv zbrojí.'
  },
  {
    name: 'Čep (řemdih)',
    category: 'Drtivé',
    damage: 38,
    speed: 65,
    range: 60,
    description: 'Řetězová zbraň s ostnatou koulí, schopná obejít vykrývání štítem.'
  },

  // Sekery
  {
    name: 'Dlouhá sekera',
    category: 'Sekery',
    damage: 45,
    speed: 45,
    range: 70,
    description: 'Obouruční sekera s nepředstavitelným poškozením při rozmachu.'
  },
  {
    name: 'Krátká sekera',
    category: 'Sekery',
    damage: 26,
    speed: 80,
    range: 40,
    description: 'Rychlá jednoruční sekerka vhodná k zásekům a vrhání.'
  }
];
