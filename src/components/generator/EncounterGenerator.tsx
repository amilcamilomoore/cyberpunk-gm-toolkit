import { useEffect, useState } from 'react';
import { useNPCDatabaseStore } from '../../store/npcDatabaseStore';
import { useEncounterStore } from '../../store/encounterStore';
import { NPCCard } from './NPCCard';
import { NPCForm } from './NPCForm';
import type { NPCTemplate, ThreatTier } from '../../types/npc';
import { THREAT_TIERS } from '../../types/npc';
import { ENCOUNTER_TABLES, rollEncounterTable, type EncounterTableEntry } from '../../data/encounter-tables';

interface EncounterGeneratorProps {
  onNavigateToTracker: () => void;
}

export function EncounterGenerator({ onNavigateToTracker }: EncounterGeneratorProps) {
  const {
    npcs, isLoading,
    searchQuery, threatFilter, sourceFilter, categoryFilter,
    loadNPCs, addNPC, updateNPC, deleteNPC, importNPCs, exportNPCs,
    setSearchQuery, setThreatFilter, setSourceFilter, setCategoryFilter,
    filteredNPCs, uniqueSources, uniqueCategories,
  } = useNPCDatabaseStore();

  const { addMultipleFromTemplates } = useEncounterStore();

  const [showForm, setShowForm] = useState(false);
  const [editingNPC, setEditingNPC] = useState<NPCTemplate | undefined>();
  const [encounterResult, setEncounterResult] = useState<{ table: string; entry: EncounterTableEntry } | null>(null);

  useEffect(() => {
    loadNPCs();
  }, []);

  const handleSave = async (npc: NPCTemplate) => {
    if (editingNPC) {
      await updateNPC(npc.id, npc);
    } else {
      await addNPC(npc);
    }
    setShowForm(false);
    setEditingNPC(undefined);
  };

  const handleEdit = (npc: NPCTemplate) => {
    setEditingNPC(npc);
    setShowForm(true);
  };

  const handleAddToEncounter = (npc: NPCTemplate, count: number) => {
    addMultipleFromTemplates([{ template: npc, count }]);
    onNavigateToTracker();
  };

  const handleExport = () => {
    const data = exportNPCs();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cyberpunk-npcs.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const text = await file.text();
      try {
        const data = JSON.parse(text) as NPCTemplate[];
        await importNPCs(data);
      } catch {
        alert('Invalid JSON file');
      }
    };
    input.click();
  };

  const handleRollEncounter = (tableId: string) => {
    const table = ENCOUNTER_TABLES.find((t) => t.id === tableId);
    const entry = rollEncounterTable(tableId);
    if (entry && table) {
      setEncounterResult({ table: table.name, entry });
    }
  };

  const filtered = filteredNPCs();
  const sources = uniqueSources();
  const categories = uniqueCategories();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-mono font-bold text-cyber-yellow">
          NPC DATABASE
        </h2>
        <div className="flex gap-2">
          <button onClick={handleImport}
            className="px-3 py-1 text-xs font-mono text-cyber-text-dim border border-cyber-border rounded hover:text-cyber-cyan hover:border-cyber-cyan">
            IMPORT
          </button>
          <button onClick={handleExport}
            className="px-3 py-1 text-xs font-mono text-cyber-text-dim border border-cyber-border rounded hover:text-cyber-cyan hover:border-cyber-cyan">
            EXPORT
          </button>
        </div>
      </div>

      {/* Random Encounter Roller */}
      <div className="bg-cyber-panel border border-cyber-border rounded-lg p-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono text-cyber-text-dim">RANDOM ENCOUNTER:</span>
          {ENCOUNTER_TABLES.map((table) => (
            <button
              key={table.id}
              onClick={() => handleRollEncounter(table.id)}
              className="px-3 py-1 text-[10px] font-mono font-bold bg-cyber-magenta/20 text-cyber-magenta border border-cyber-magenta/50 rounded hover:bg-cyber-magenta/30"
            >
              {table.id.toUpperCase()}
            </button>
          ))}
        </div>
        {encounterResult && (
          <div className="bg-cyber-panel-light rounded p-3 border border-cyber-magenta/30">
            <div className="text-xs font-mono text-cyber-magenta font-bold mb-1">{encounterResult.table}</div>
            <div className="text-sm font-bold text-cyber-text mb-1">{encounterResult.entry.name}</div>
            <div className="text-xs text-cyber-text-dim mb-1">{encounterResult.entry.description}</div>
            <div className="flex flex-wrap gap-3 text-[10px] font-mono">
              <span className="text-cyber-cyan">Count: {encounterResult.entry.countFormula}</span>
              {encounterResult.entry.behaviorNotes && (
                <span className="text-cyber-yellow">Notes: {encounterResult.entry.behaviorNotes}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-cyber-panel border border-cyber-border rounded-lg p-3">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search NPCs..."
              className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-sm text-cyber-text"
            />
          </div>
          <div>
            <select
              value={threatFilter}
              onChange={(e) => setThreatFilter(e.target.value as ThreatTier | 'All')}
              className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-sm text-cyber-text"
            >
              <option value="All">All Threat Tiers</option>
              {THREAT_TIERS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-sm text-cyber-text"
            >
              <option value="">All Sources</option>
              {sources.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-sm text-cyber-text"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-cyber-text-dim font-mono">
              {filtered.length} / {npcs.length} NPCs
            </span>
            <button
              onClick={() => { setEditingNPC(undefined); setShowForm(true); }}
              className="px-3 py-1.5 text-xs font-mono font-bold bg-cyber-yellow/20 text-cyber-yellow border border-cyber-yellow rounded hover:bg-cyber-yellow/30"
            >
              + NEW NPC
            </button>
          </div>
        </div>
      </div>

      {/* NPC Form */}
      {showForm && (
        <NPCForm
          initialNPC={editingNPC}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditingNPC(undefined); }}
        />
      )}

      {/* NPC Grid */}
      {isLoading ? (
        <div className="text-center text-cyber-text-dim font-mono py-8">LOADING...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 space-y-3">
          <div className="text-cyber-text-dim font-mono">
            {npcs.length === 0 ? 'No NPCs in database yet.' : 'No NPCs match your filters.'}
          </div>
          {npcs.length === 0 && (
            <div className="text-xs text-cyber-text-dim">
              NPCs will be auto-loaded on next page refresh, or you can import a JSON file.
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((npc) => (
            <NPCCard
              key={npc.id}
              npc={npc}
              onAddToEncounter={handleAddToEncounter}
              onEdit={handleEdit}
              onDelete={deleteNPC}
            />
          ))}
        </div>
      )}
    </div>
  );
}
