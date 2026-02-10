import type { CombatSettings as CombatSettingsType } from '../../types/combat';

interface CombatSettingsProps {
  settings: CombatSettingsType;
  onUpdate: (updates: Partial<CombatSettingsType>) => void;
}

export function CombatSettings({ settings, onUpdate }: CombatSettingsProps) {
  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg p-4">
      <h3 className="text-cyber-cyan font-mono text-sm font-bold mb-3">SETTINGS</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Damage Multiplier</label>
          <select
            value={settings.damageMultiplier}
            onChange={(e) => onUpdate({ damageMultiplier: parseFloat(e.target.value) })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-sm text-cyber-text"
          >
            <option value={1}>1x (Standard RED)</option>
            <option value={2}>2x (Lethal Homebrew)</option>
            <option value={1.5}>1.5x (Custom)</option>
            <option value={3}>3x (Custom)</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={() => onUpdate({ autocritsDealdamage: !settings.autocritsDealdamage })}
            className={`w-full px-3 py-2 rounded text-sm font-mono border transition-colors ${
              settings.autocritsDealdamage
                ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan'
                : 'bg-cyber-panel-light border-cyber-border text-cyber-text-dim hover:border-cyber-cyan/50'
            }`}
          >
            Autocrits Deal Damage: {settings.autocritsDealdamage ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </div>
  );
}
