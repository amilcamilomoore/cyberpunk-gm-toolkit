import Dexie, { type Table } from 'dexie';
import type { NPCTemplate } from '../types/npc';

class NPCDatabaseDB extends Dexie {
  npcs!: Table<NPCTemplate, string>;

  constructor() {
    super('CyberpunkGMToolkit');
    this.version(2).stores({
      npcs: 'id, name, role, threatTier, source, category, combatNumber, isPartialData, *tags',
    });
  }
}

export const npcDB = new NPCDatabaseDB();
