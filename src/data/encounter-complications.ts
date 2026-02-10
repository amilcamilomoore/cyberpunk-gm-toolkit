export interface ComplicationEntry {
  roll: number;
  name: string;
  description: string;
}

export interface ComplicationTable {
  id: string;
  name: string;
  source: string;
  diceType: 'd10';
  entries: ComplicationEntry[];
}

/** Complication, tactic, and promotion tables from the Hardened DLC series */
export const COMPLICATION_TABLES: ComplicationTable[] = [
  {
    id: 'mook-complications',
    name: 'Mook Encounter Complications',
    source: 'Hardened Mooks DLC',
    diceType: 'd10',
    entries: [
      { roll: 1, name: 'Reinforcements', description: 'Another wave of mooks arrives (equal to half the original number, rounded up) at the start of the next round.' },
      { roll: 2, name: 'Elevated Position', description: 'Half the mooks (rounded up) start in an elevated position with hard cover (+5 to DV to hit them).' },
      { roll: 3, name: 'Chokepoint', description: 'The encounter takes place in a narrow corridor or alley. Only 2 combatants can engage in melee side by side.' },
      { roll: 4, name: 'Hostage', description: 'The mooks have a hostage. Hitting the hostage on a missed shot is possible (GM discretion).' },
      { roll: 5, name: 'Booby Traps', description: 'The area has 1d6 booby traps. Moving through an area without checking requires a DV 15 Perception check or take 2d6 damage.' },
      { roll: 6, name: 'Vehicle Support', description: 'The mooks have a vehicle providing mobile cover and potential ramming attacks.' },
      { roll: 7, name: 'Dark Conditions', description: 'The encounter takes place in near-darkness. Characters without low-light or IR cyberware suffer -4 to attacks.' },
      { roll: 8, name: 'Civilian Crossfire', description: '2d6 civilians are in the combat zone. Stray shots may hit them, creating complications with law enforcement.' },
      { roll: 9, name: 'Explosive Hazard', description: 'There are explosive containers or gas lines in the area. Hitting them (HP 20, SP 5) causes a 3d6 explosion in 5m radius.' },
      { roll: 10, name: 'Alert System', description: 'The mooks have an alert system. If not taken out in 3 rounds, reinforcements (equal to original number) arrive in 1d6 rounds.' },
    ],
  },
  {
    id: 'lt-tactics',
    name: 'Hardened Lieutenant Tactics',
    source: 'Hardened Lieutenants DLC',
    diceType: 'd10',
    entries: [
      { roll: 1, name: 'Flanking Maneuver', description: 'The lieutenant directs mooks to flank. Half the mooks reposition to attack from a different direction next round.' },
      { roll: 2, name: 'Suppressive Fire', description: 'The lieutenant orders suppressive fire. Characters in the targeted area must make a DV 15 Willpower check or lose their next action.' },
      { roll: 3, name: 'Focus Fire', description: 'The lieutenant calls a target. All NPCs focus fire on one PC, gaining +2 to hit that target this round.' },
      { roll: 4, name: 'Tactical Retreat', description: 'The lieutenant orders a fighting withdrawal. All NPCs move to better cover, suffering -2 to hit but gaining +5 cover DV.' },
      { roll: 5, name: 'Smoke and Mirrors', description: 'The lieutenant deploys smoke grenades. All ranged attacks through the smoke suffer -4 for 2 rounds.' },
      { roll: 6, name: 'Overwatch', description: 'The lieutenant sets up overwatch. They hold their action to shoot anyone who moves in the open (reaction shot at no penalty).' },
      { roll: 7, name: 'Breaching Charge', description: 'The lieutenant uses a breaching charge to create a new entry point, potentially flanking the PCs.' },
      { roll: 8, name: 'Combat Stims', description: 'The lieutenant distributes combat stims to mooks. All mooks gain +1 to REF and ignore Seriously Wounded penalties for 3 rounds.' },
      { roll: 9, name: 'Net Trap', description: 'The lieutenant has prepared a net trap. One PC must make a DV 15 DEX check or be immobilized for 1 round.' },
      { roll: 10, name: 'Call for Backup', description: 'The lieutenant radios for backup. A hardened mook squad arrives in 1d6+1 rounds.' },
    ],
  },
  {
    id: 'mb-promotions',
    name: 'Mini-Boss Promotions',
    source: 'Hardened Mini Bosses DLC',
    diceType: 'd10',
    entries: [
      { roll: 1, name: 'Veteran Status', description: 'The mini-boss has seen it all. They gain +2 to all saves and cannot be intimidated.' },
      { roll: 2, name: 'Personal Guard', description: 'The mini-boss has 2 hardened mook bodyguards who will take hits for them (reaction, 1/round each).' },
      { roll: 3, name: 'Cybered Up', description: 'The mini-boss has additional cyberware: Subdermal Armor (+2 SP body), Kerenzikov (+2 Initiative).' },
      { roll: 4, name: 'Weapons Expert', description: 'The mini-boss is a weapons expert. They gain +2 to hit with all weapons and deal +1 damage die.' },
      { roll: 5, name: 'Tactical Genius', description: 'At the start of each round, the mini-boss can reposition one ally as a free action.' },
      { roll: 6, name: 'Rage Mode', description: 'When reduced below SW threshold, the mini-boss enters rage mode: +2 to melee damage, -2 to ranged defense for 3 rounds.' },
      { roll: 7, name: 'Escape Artist', description: 'The mini-boss has a prepared escape route. If reduced below 10 HP, they attempt to flee (MOVE + Athletics vs PCs).' },
      { roll: 8, name: 'Explosives Expert', description: 'The mini-boss carries 3 frag grenades (3d6, 5m radius) and will use them tactically.' },
      { roll: 9, name: 'Drone Support', description: 'The mini-boss has a combat drone (HP 25, SP 11, 2d6 ranged attack, Initiative 10) assisting them.' },
      { roll: 10, name: 'Synthcoke Boost', description: 'The mini-boss is on Synthcoke: +1 REF, +1 WILL, ignores SW penalties, but crashes after 5 rounds (-2 to all stats).' },
    ],
  },
];

/** Roll on a complication table. Returns the entry. */
export function rollComplication(tableId: string): ComplicationEntry | null {
  const table = COMPLICATION_TABLES.find((t) => t.id === tableId);
  if (!table) return null;

  const roll = Math.floor(Math.random() * 10) + 1;
  return table.entries.find((e) => e.roll === roll) ?? null;
}
