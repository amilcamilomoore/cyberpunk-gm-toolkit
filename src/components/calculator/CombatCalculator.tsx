import { useEffect, useState } from 'react';
import { useCalculatorStore } from '../../store/calculatorStore';
import { WeaponInput } from './WeaponInput';
import { TargetInput } from './TargetInput';
import { CombatSettings } from './CombatSettings';
import { RangeTable } from './RangeTable';
import { DVTable } from './DVTable';

export function CombatCalculator() {
  const {
    weaponSlots, target, settings, results,
    addWeapon, removeWeapon, updateWeapon, setHeadshot,
    setTarget, setSettings, recalculate,
  } = useCalculatorStore();

  const [displayMode, setDisplayMode] = useState<'hit' | 'dpa'>('hit');

  // Recalculate on mount
  useEffect(() => {
    recalculate();
  }, []);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-mono font-bold text-cyber-cyan text-glow-cyan">
          COMBAT CALCULATOR
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-xs text-cyber-text-dim font-mono">DISPLAY:</span>
          <button
            onClick={() => setDisplayMode('hit')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold border transition-colors ${
              displayMode === 'hit'
                ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan'
                : 'bg-cyber-panel border-cyber-border text-cyber-text-dim hover:border-cyber-cyan/50'
            }`}
          >
            HIT %
          </button>
          <button
            onClick={() => setDisplayMode('dpa')}
            className={`px-3 py-1 rounded text-xs font-mono font-bold border transition-colors ${
              displayMode === 'dpa'
                ? 'bg-cyber-magenta/20 border-cyber-magenta text-cyber-magenta'
                : 'bg-cyber-panel border-cyber-border text-cyber-text-dim hover:border-cyber-magenta/50'
            }`}
          >
            DPA
          </button>
        </div>
      </div>

      {/* Target & Settings row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TargetInput target={target} onUpdate={setTarget} />
        <CombatSettings settings={settings} onUpdate={setSettings} />
      </div>

      {/* Weapons */}
      <div className="space-y-3">
        {weaponSlots.map((slot, index) => (
          <WeaponInput
            key={slot.weapon.id}
            weapon={slot.weapon}
            index={index}
            isHeadshot={slot.isHeadshot}
            onUpdate={updateWeapon}
            onSetHeadshot={setHeadshot}
            onRemove={removeWeapon}
            canRemove={weaponSlots.length > 1}
          />
        ))}

        <button
          onClick={() => addWeapon()}
          className="w-full py-2 rounded border border-dashed border-cyber-border text-cyber-text-dim hover:border-cyber-cyan hover:text-cyber-cyan transition-colors text-sm font-mono"
        >
          + ADD WEAPON
        </button>
      </div>

      {/* Results Table */}
      {results.length > 0 && (
        <div>
          <h3 className="text-sm font-mono text-cyber-text-dim mb-2">
            RESULTS BY RANGE {displayMode === 'hit' ? '(Hit Chance)' : '(Damage Per Action)'}
          </h3>
          <RangeTable analyses={results} displayMode={displayMode} />
        </div>
      )}

      {/* DV Reference Table */}
      <DVTable />
    </div>
  );
}
