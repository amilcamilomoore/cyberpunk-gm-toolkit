export interface EncounterTableEntry {
  rollRange: [number, number];
  name: string;
  description: string;
  baseNPCIds: string[];
  countFormula: string;
  behaviorNotes: string;
}

export interface EncounterTable {
  id: string;
  name: string;
  diceType: 'd100' | 'd10';
  entries: EncounterTableEntry[];
}

/** Corebook p.417-420 encounter tables — summarized structure referencing NPC IDs from all-npcs.ts */
export const ENCOUNTER_TABLES: EncounterTable[] = [
  {
    id: 'daytime',
    name: 'Daytime Encounters',
    diceType: 'd100',
    entries: [
      { rollRange: [1, 5], name: 'Local Law', description: 'NCPD patrol responding to reports in the area.', baseNPCIds: ['1-5-local-law-corebook'], countFormula: 'N/2', behaviorNotes: 'Investigating area, may question PCs' },
      { rollRange: [6, 11], name: 'Corporate Guards', description: 'Corporate security on patrol or escorting an exec.', baseNPCIds: ['6-11-corporate-guards-corebook'], countFormula: 'N', behaviorNotes: 'Suspicious of anyone loitering near corp property' },
      { rollRange: [12, 13], name: 'Techs', description: 'Freelance techs heading to a job.', baseNPCIds: ['12-13-techs-corebook'], countFormula: 'N/2', behaviorNotes: 'Generally non-hostile unless provoked' },
      { rollRange: [14, 17], name: 'Private Investigator', description: 'A PI tailing someone or staking out a location.', baseNPCIds: ['14-17-private-investigator-corebook'], countFormula: '1', behaviorNotes: 'Investigating, may follow PCs' },
      { rollRange: [18, 20], name: 'Corporates', description: 'Low-level corporate workers heading to lunch.', baseNPCIds: ['18-20-corporates-corebook'], countFormula: 'N', behaviorNotes: 'Can call corporate guards' },
      { rollRange: [21, 27], name: 'Locals', description: 'Neighborhood residents going about daily life.', baseNPCIds: ['21-27-locals-corebook'], countFormula: '2', behaviorNotes: 'Non-hostile, may provide info' },
      { rollRange: [28, 32], name: 'Reclaimers', description: 'Reclaimers scavenging for parts and tech.', baseNPCIds: ['28-32-reclaimers-corebook'], countFormula: 'N-2', behaviorNotes: 'Looking for salvage, territorial' },
      { rollRange: [33, 37], name: 'Medias', description: 'Media crew chasing a story.', baseNPCIds: ['33-37-medias-corebook'], countFormula: '2', behaviorNotes: 'Recording everything, asking questions' },
      { rollRange: [38, 41], name: 'Private Investigator (Aggressive)', description: 'PI on an aggressive job, looking for trouble.', baseNPCIds: ['38-41-private-investigator-corebook'], countFormula: '1', behaviorNotes: 'Aggressive, may confront PCs' },
      { rollRange: [42, 46], name: 'Trauma Team', description: 'Trauma Team responding to an emergency call.', baseNPCIds: ['trauma-team-doctor-corebook', 'trauma-team-medical-assistant-corebook', 'trauma-team-pilot-corebook', 'trauma-team-security-officer-corebook'], countFormula: '1 of each', behaviorNotes: 'On a medical call, will defend aggressively if interfered with' },
      { rollRange: [47, 57], name: 'Scavvers', description: 'Scavengers looking for easy marks.', baseNPCIds: ['47-57-scavvers-corebook'], countFormula: 'N', behaviorNotes: 'May try to rob PCs, can call more scavvers (x6)' },
      { rollRange: [58, 63], name: 'Nomads', description: 'Nomad pack passing through the area.', baseNPCIds: ['58-63-nomads-corebook'], countFormula: 'N', behaviorNotes: 'Traveling, trade-friendly unless provoked' },
      { rollRange: [64, 70], name: 'Boosters (Various Gangs)', description: 'Gang boosters patrolling their turf.', baseNPCIds: ['red-chrome-legion-corebook', 'inquisitors-corebook-daytime-encounters'], countFormula: 'N', behaviorNotes: 'Territorial, may challenge PCs' },
      { rollRange: [71, 76], name: 'Street Punks', description: 'Street punks looking for trouble.', baseNPCIds: ['71-76-street-punks-corebook'], countFormula: 'N', behaviorNotes: 'Aggressive, looking for easy marks' },
      { rollRange: [77, 82], name: 'Culties', description: 'Religious or cult fanatics proselytizing.', baseNPCIds: ['77-82-culties-corebook'], countFormula: 'N', behaviorNotes: 'Pushy recruiters, may turn violent' },
      { rollRange: [83, 88], name: 'Nomads (Steel Vaqueros)', description: 'Steel Vaqueros nomad pack on a run.', baseNPCIds: ['steel-vaqueros-corebook'], countFormula: 'N', behaviorNotes: 'On business, avoid unless provoked' },
      { rollRange: [89, 94], name: 'Boostergang', description: 'Boostergang with cyberware enhancements.', baseNPCIds: ['89-94-boostergang-corebook'], countFormula: 'N', behaviorNotes: 'Low light cyber, autofire capable' },
      { rollRange: [95, 100], name: 'Major Criminal Solo', description: 'Dangerous solo operating in the area.', baseNPCIds: ['95-00-major-criminal-solo-corebook'], countFormula: 'N-2', behaviorNotes: 'Can call veteran solo backup' },
    ],
  },
  {
    id: 'evening',
    name: 'Evening Encounters',
    diceType: 'd100',
    entries: [
      { rollRange: [1, 5], name: 'City Police', description: 'NCPD officers on evening patrol.', baseNPCIds: ['1-5-city-police-corebook'], countFormula: 'N/2', behaviorNotes: 'Better equipped than daytime patrol, can call security operatives' },
      { rollRange: [6, 11], name: 'Corporate Guards', description: 'Evening corporate security detail.', baseNPCIds: ['6-11-corporate-guards-corebook-evening-encounters'], countFormula: 'N', behaviorNotes: 'Better armed with autofire weapons' },
      { rollRange: [12, 13], name: 'Corporate Techs', description: 'Corporate techs working late with bodyguards.', baseNPCIds: ['12-13-corporate-techs-corebook'], countFormula: 'N/2', behaviorNotes: 'Can call bodyguards' },
      { rollRange: [14, 17], name: 'Private Investigator', description: 'PI working a night case.', baseNPCIds: ['14-17-private-investigator-corebook-evening-encounters'], countFormula: 'N/2', behaviorNotes: 'Stealthier approach, better armed' },
      { rollRange: [18, 20], name: 'Corporates', description: 'Corporate execs at a nightclub or bar.', baseNPCIds: ['18-20-corporates-corebook'], countFormula: 'N', behaviorNotes: 'Similar to daytime but at nightlife venues' },
      { rollRange: [21, 25], name: 'Rockerboys', description: 'Rockerboy and entourage heading to or from a gig.', baseNPCIds: ['21-25-rockerboys-corebook'], countFormula: 'N/2-1', behaviorNotes: 'Can call bodyguards, have a manager' },
      { rollRange: [26, 30], name: 'Medias', description: 'Media crew filming night stories.', baseNPCIds: ['26-30-medias-corebook-evening-encounters'], countFormula: '2', behaviorNotes: 'Recording, investigative' },
      { rollRange: [31, 33], name: 'Philharmonic Vampires', description: 'Gang of night-prowling boosters with a goth aesthetic.', baseNPCIds: ['31-33-philharmonic-vampires-corebook'], countFormula: '3', behaviorNotes: 'Can call bodyguards' },
      { rollRange: [34, 40], name: 'Boosters (Various Gangs)', description: 'Evening gang activity ramping up.', baseNPCIds: ['piranhas-corebook', 'inquisitors-corebook-evening-encounters'], countFormula: 'N', behaviorNotes: 'More aggressive than daytime' },
      { rollRange: [41, 46], name: 'Roaming Netrunner', description: 'Netrunner with automated turret defense.', baseNPCIds: ['41-46-roaming-netrunner-corebook'], countFormula: '2', behaviorNotes: 'Has 2 automated turrets, autofire capable' },
      { rollRange: [47, 57], name: 'Nomads (Various Packs)', description: 'Nomad packs on evening runs.', baseNPCIds: ['roadrunners-pack-nomads-corebook', 'smash-heads-corebook'], countFormula: 'N', behaviorNotes: 'Various packs with different dispositions' },
      { rollRange: [58, 63], name: 'Fixer', description: 'A Fixer doing business at a night market.', baseNPCIds: ['fixer-corebook'], countFormula: '1', behaviorNotes: 'Potential quest giver or info source' },
      { rollRange: [64, 69], name: 'Chromers', description: 'Heavy chrome boostergang.', baseNPCIds: ['64-69-chromers-corebook'], countFormula: 'N', behaviorNotes: 'SP 11, melee focused' },
      { rollRange: [70, 72], name: 'Solo Team', description: 'Professional solo team on a job.', baseNPCIds: ['70-72-solo-team-corebook'], countFormula: 'N/2', behaviorNotes: 'Well-equipped, shields, smart weapons, low light' },
      { rollRange: [73, 77], name: 'Iron Sights', description: 'Boostergang with cyberweapons.', baseNPCIds: ['iron-sights-corebook'], countFormula: 'N', behaviorNotes: 'Low light, 2 cyberweapons each' },
      { rollRange: [78, 83], name: 'Solo Team (Smart Weapons)', description: 'Another solo team, this one with smart weapons.', baseNPCIds: ['78-83-solo-team-corebook'], countFormula: 'N/2', behaviorNotes: 'Smart weapons, shields, low light' },
      { rollRange: [84, 90], name: 'Boostergang Piranhas', description: 'Piranha boostergang hunting.', baseNPCIds: ['84-90-boostergang-piranhas-corebook'], countFormula: 'N-2', behaviorNotes: 'Can dodge, aggressive' },
      { rollRange: [91, 93], name: 'Major Criminal Solo', description: 'Criminal solo with smart backup available.', baseNPCIds: ['91-93-major-criminal-solo-corebook'], countFormula: 'N/2', behaviorNotes: 'Can call 2 smart major criminal solos' },
      { rollRange: [94, 100], name: 'Firefight Grunts', description: 'Two groups having a firefight, PCs caught in the middle.', baseNPCIds: ['94-100-firefight-grunts-corebook'], countFormula: 'N', behaviorNotes: 'Can call security officer, already fighting' },
    ],
  },
  {
    id: 'midnight',
    name: 'Midnight Encounters',
    diceType: 'd100',
    entries: [
      { rollRange: [1, 10], name: 'City Police', description: 'Night shift NCPD with smart weapons.', baseNPCIds: ['1-10-city-police-corebook'], countFormula: 'N/2', behaviorNotes: 'Smart weapons, heavily equipped' },
      { rollRange: [11, 22], name: 'Corporate Guards', description: 'Night security detail with full equipment.', baseNPCIds: ['11-22-corporate-guards-corebook'], countFormula: 'N', behaviorNotes: 'Smart weapons, shields, dodging' },
      { rollRange: [23, 24], name: 'Private Investigator', description: 'PI working a late night case.', baseNPCIds: ['23-24-private-investigator-corebook'], countFormula: '1', behaviorNotes: 'Better equipped, harder to spot' },
      { rollRange: [25, 25], name: 'Medias', description: 'Brave media crew out at midnight.', baseNPCIds: ['25-medias-corebook'], countFormula: '2', behaviorNotes: 'Risky assignment, jumpy' },
      { rollRange: [26, 29], name: 'Corporate Parents', description: 'Corporate types looking for missing family member.', baseNPCIds: ['corporate-parent-corebook'], countFormula: '2', behaviorNotes: 'Desperate, will pay for help' },
      { rollRange: [30, 39], name: 'Edgerunner Team', description: 'Full edgerunner team (Netrunner, Solo, Nomad).', baseNPCIds: ['30-39-edgerunner-team-netrunner-corebook', 'edgerunner-team-solo-corebook', 'edgerunner-team-nomad-corebook'], countFormula: '1 of each', behaviorNotes: 'Professional team, may be friendly or hostile depending on situation' },
      { rollRange: [40, 42], name: 'Trauma Team', description: 'Trauma Team responding to midnight emergency.', baseNPCIds: ['trauma-team-doctor-corebook', 'trauma-team-medical-assistant-corebook', 'trauma-team-pilot-corebook', 'trauma-team-security-officer-corebook'], countFormula: '1 of each', behaviorNotes: 'Will defend aggressively' },
      { rollRange: [43, 45], name: 'Ranger Lawman', description: 'Ranger lawman patrolling with deputies.', baseNPCIds: ['43-45-ranger-lawman-corebook'], countFormula: '1', behaviorNotes: 'CN 14, can call ranger deputy' },
      { rollRange: [46, 58], name: 'Wildman Pack Nomads', description: 'Aggressive nomad pack on a midnight raid.', baseNPCIds: ['46-58-wildman-pack-nomads-corebook'], countFormula: 'N+2', behaviorNotes: 'Autofire capable, aggressive, outnumber PCs' },
      { rollRange: [59, 63], name: 'Inquisitor Culties', description: 'Midnight cult activity with acid throwers.', baseNPCIds: ['59-63-inquisitor-culties-corebook'], countFormula: 'N-2', behaviorNotes: 'Can call 2 acid inquisitors' },
      { rollRange: [64, 73], name: 'Street Punks', description: 'Black Lace-fueled street punks.', baseNPCIds: ['64-73-street-punks-corebook-midnight-encounters'], countFormula: 'N+2', behaviorNotes: 'Ignores seriously wounded, under Black Lace, aggressive' },
      { rollRange: [74, 74], name: 'Major Criminal', description: 'Full squad of major criminals.', baseNPCIds: ['74-major-criminal-corebook'], countFormula: 'N', behaviorNotes: 'Smart weapons, shields, well-equipped' },
      { rollRange: [75, 79], name: 'Turf War (Tyger Claws vs 6th St)', description: 'Gang turf war in progress.', baseNPCIds: ['75-79-turf-war-tyger-claws-corebook', 'turf-war-6th-street-corebook'], countFormula: 'N per side', behaviorNotes: 'Two gangs fighting, PCs caught in crossfire' },
      { rollRange: [80, 85], name: 'Turf War (Piranhas vs Iron Sights)', description: 'Another gang turf war.', baseNPCIds: ['turf-war-piranhas-corebook', 'turf-war-iron-sights-corebook'], countFormula: 'N per side', behaviorNotes: 'Piranhas vs Iron Sights, collateral damage likely' },
      { rollRange: [86, 90], name: 'Solo Ambush', description: 'Solo team setting up an ambush.', baseNPCIds: ['70-72-solo-team-corebook'], countFormula: 'N/2', behaviorNotes: 'Prepared position, smart weapons' },
      { rollRange: [91, 95], name: 'Boostergang Raid', description: 'Large boostergang raiding party.', baseNPCIds: ['89-94-boostergang-corebook-midnight-encounters'], countFormula: 'N+2', behaviorNotes: 'Low light, autofire, aggressive' },
      { rollRange: [96, 100], name: 'Cyberpsycho', description: 'A rampaging cyberpsycho.', baseNPCIds: ['cyberpsycho-corebook'], countFormula: '1', behaviorNotes: 'Boss-level threat, ignores SW, autofire, dodge' },
    ],
  },
];

/** Roll on an encounter table. Returns the matching entry. */
export function rollEncounterTable(tableId: string): EncounterTableEntry | null {
  const table = ENCOUNTER_TABLES.find((t) => t.id === tableId);
  if (!table) return null;

  const roll = Math.floor(Math.random() * 100) + 1;
  return table.entries.find((e) => roll >= e.rollRange[0] && roll <= e.rollRange[1]) ?? null;
}
