import { useState } from 'react';
import { useEncounterStore } from '../../store/encounterStore';
import { useCalculatorStore } from '../../store/calculatorStore';
import { CombatantCard } from './CombatantCard';
import { CombatantForm } from './CombatantForm';
import type { Combatant } from '../../types/tracker';
import { COMPLICATION_TABLES, rollComplication, type ComplicationEntry } from '../../data/encounter-complications';

interface EncounterManagerProps {
  onNavigateToCalculator: () => void;
}

export function EncounterManager({ onNavigateToCalculator }: EncounterManagerProps) {
  const {
    encounter,
    setEncounterName, addCombatant, removeCombatant, updateCombatant, duplicateCombatant,
    dealDamage, healHP, ablateSP, repairSP,
    sortByInitiative, nextTurn, prevTurn,
    addCondition, removeCondition,
    newEncounter,
  } = useEncounterStore();

  const { loadFromCombatant } = useCalculatorStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [complicationResult, setComplicationResult] = useState<{ table: string; entry: ComplicationEntry } | null>(null);

  const handleAnalyze = (combatant: Combatant) => {
    loadFromCombatant(
      combatant.weapons[0]?.toHitBonus ?? 14,
      combatant.evasionBase,
      combatant.spBodyCurrent,
      combatant.weapons,
    );
    onNavigateToCalculator();
  };

  const handleRollComplication = (tableId: string) => {
    const table = COMPLICATION_TABLES.find((t) => t.id === tableId);
    const entry = rollComplication(tableId);
    if (entry && table) {
      setComplicationResult({ table: table.name, entry });
    }
  };

  const activeCombatant = encounter.combatants[encounter.activeCombatantIndex];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-mono font-bold text-cyber-magenta">
            ENCOUNTER MANAGER
          </h2>
          <input
            type="text"
            value={encounter.name}
            onChange={(e) => setEncounterName(e.target.value)}
            className="bg-transparent border-b border-cyber-border text-sm text-cyber-text px-1 py-0.5 focus:border-cyber-cyan outline-none"
          />
        </div>
        <button
          onClick={() => newEncounter()}
          className="px-3 py-1 text-xs font-mono text-cyber-red border border-cyber-red/50 rounded hover:bg-cyber-red/10"
        >
          NEW ENCOUNTER
        </button>
      </div>

      {/* Round & Turn Controls */}
      <div className="bg-cyber-panel border border-cyber-border rounded-lg p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="font-mono">
              <span className="text-xs text-cyber-text-dim">ROUND </span>
              <span className="text-2xl text-cyber-cyan font-bold">{encounter.currentRound}</span>
            </div>
            {activeCombatant && (
              <div className="font-mono">
                <span className="text-xs text-cyber-text-dim">TURN: </span>
                <span className={`text-sm font-bold ${activeCombatant.isPlayer ? 'text-cyber-cyan' : 'text-cyber-magenta'}`}>
                  {activeCombatant.name}
                </span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={prevTurn}
              className="px-3 py-1.5 text-xs font-mono bg-cyber-panel-light border border-cyber-border rounded hover:border-cyber-cyan text-cyber-text-dim hover:text-cyber-cyan"
            >
              PREV
            </button>
            <button
              onClick={nextTurn}
              className="px-4 py-1.5 text-xs font-mono font-bold bg-cyber-cyan/20 border border-cyber-cyan rounded text-cyber-cyan hover:bg-cyber-cyan/30"
            >
              NEXT TURN
            </button>
            <button
              onClick={sortByInitiative}
              className="px-3 py-1.5 text-xs font-mono bg-cyber-panel-light border border-cyber-border rounded hover:border-cyber-yellow text-cyber-text-dim hover:text-cyber-yellow"
            >
              SORT INIT
            </button>
          </div>
        </div>
      </div>

      {/* Complication Roller */}
      <div className="bg-cyber-panel border border-cyber-border rounded-lg p-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-mono text-cyber-text-dim">ROLL COMPLICATION:</span>
          {COMPLICATION_TABLES.map((table) => (
            <button
              key={table.id}
              onClick={() => handleRollComplication(table.id)}
              className="px-3 py-1 text-[10px] font-mono font-bold bg-cyber-yellow/20 text-cyber-yellow border border-cyber-yellow/50 rounded hover:bg-cyber-yellow/30"
            >
              {table.name.replace('Hardened ', '').replace(' Encounter', '').toUpperCase()}
            </button>
          ))}
        </div>
        {complicationResult && (
          <div className="bg-cyber-panel-light rounded p-3 border border-cyber-yellow/30">
            <div className="text-xs font-mono text-cyber-yellow font-bold mb-1">
              {complicationResult.table} — [{complicationResult.entry.roll}]
            </div>
            <div className="text-sm font-bold text-cyber-text mb-1">{complicationResult.entry.name}</div>
            <div className="text-xs text-cyber-text-dim">{complicationResult.entry.description}</div>
          </div>
        )}
      </div>

      {/* Combatant List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {encounter.combatants.map((combatant, index) => (
          <CombatantCard
            key={combatant.id}
            combatant={combatant}
            isActive={index === encounter.activeCombatantIndex && encounter.isActive}
            onDealDamage={dealDamage}
            onHeal={healHP}
            onAblateSP={ablateSP}
            onRepairSP={repairSP}
            onUpdate={updateCombatant}
            onAddCondition={(id, cond) => addCondition(id, { ...cond, id: '' })}
            onRemoveCondition={removeCondition}
            onRemove={removeCombatant}
            onDuplicate={duplicateCombatant}
            onAnalyze={handleAnalyze}
          />
        ))}
      </div>

      {/* Add Combatant */}
      {showAddForm ? (
        <CombatantForm
          onAdd={(c) => {
            addCombatant(c);
            setShowAddForm(false);
          }}
          onClose={() => setShowAddForm(false)}
        />
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full py-3 rounded border border-dashed border-cyber-border text-cyber-text-dim hover:border-cyber-magenta hover:text-cyber-magenta transition-colors text-sm font-mono"
        >
          + ADD COMBATANT
        </button>
      )}
    </div>
  );
}
