import type { Weapon, WeaponType } from '../../types/combat';
import { WEAPON_TYPE_LABELS, AUTOFIRE_WEAPON_TYPES } from '../../types/combat';
import { WEAPON_PRESETS } from '../../engine/constants';

interface WeaponInputProps {
  weapon: Weapon;
  index: number;
  isHeadshot: boolean;
  onUpdate: (index: number, updates: Partial<Weapon>) => void;
  onSetHeadshot: (index: number, value: boolean) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
}

export function WeaponInput({ weapon, index, isHeadshot, onUpdate, onSetHeadshot, onRemove, canRemove }: WeaponInputProps) {
  const handlePreset = (presetIndex: number) => {
    if (presetIndex < 0) return;
    const preset = WEAPON_PRESETS[presetIndex];
    onUpdate(index, { ...preset, id: weapon.id });
  };

  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-cyber-cyan font-mono text-sm font-bold">
          WEAPON {index + 1}
        </h3>
        <div className="flex gap-2">
          <select
            className="bg-cyber-panel-light text-cyber-text-dim text-xs border border-cyber-border rounded px-2 py-1"
            onChange={(e) => handlePreset(parseInt(e.target.value))}
            value={-1}
          >
            <option value={-1}>Load Preset...</option>
            {WEAPON_PRESETS.map((p, i) => (
              <option key={i} value={i}>{p.name}</option>
            ))}
          </select>
          {canRemove && (
            <button
              onClick={() => onRemove(index)}
              className="text-cyber-red hover:text-red-400 text-sm px-2"
              title="Remove weapon"
            >
              X
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Weapon Name */}
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Name</label>
          <input
            type="text"
            value={weapon.name}
            onChange={(e) => onUpdate(index, { name: e.target.value })}
            placeholder="Weapon name"
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text"
          />
        </div>

        {/* Weapon Type */}
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Type</label>
          <select
            value={weapon.type}
            onChange={(e) => onUpdate(index, { type: e.target.value as WeaponType })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text"
          >
            {Object.entries(WEAPON_TYPE_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        {/* To-Hit Bonus */}
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">To-Hit Bonus</label>
          <input
            type="number"
            value={weapon.toHitBonus}
            onChange={(e) => onUpdate(index, { toHitBonus: parseInt(e.target.value) || 0 })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-cyan"
          />
        </div>

        {/* Damage Dice */}
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Damage ({weapon.damageDice}d6)</label>
          <input
            type="number"
            min={1}
            max={12}
            value={weapon.damageDice}
            onChange={(e) => onUpdate(index, { damageDice: parseInt(e.target.value) || 1 })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-cyan"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {/* Damage Bonus */}
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Damage Bonus</label>
          <input
            type="number"
            value={weapon.damageBonus}
            onChange={(e) => onUpdate(index, { damageBonus: parseInt(e.target.value) || 0 })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-cyan"
          />
        </div>

        {/* Autofire Max Bullets (only if autofire-capable) */}
        {AUTOFIRE_WEAPON_TYPES.includes(weapon.type) && (
          <div>
            <label className="text-xs text-cyber-text-dim block mb-1">Max Bullets (AF)</label>
            <input
              type="number"
              min={1}
              max={10}
              value={weapon.autofireMaxBullets}
              onChange={(e) => onUpdate(index, { autofireMaxBullets: parseInt(e.target.value) || 3 })}
              className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-cyan"
            />
          </div>
        )}

        {/* Toggle buttons */}
        <div className="flex items-end gap-2 col-span-2">
          {/* Headshot toggle */}
          <button
            onClick={() => onSetHeadshot(index, !isHeadshot)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
              isHeadshot
                ? 'bg-cyber-red/20 border-cyber-red text-cyber-red'
                : 'bg-cyber-panel-light border-cyber-border text-cyber-text-dim hover:border-cyber-red/50'
            }`}
          >
            HEADSHOT {isHeadshot ? 'ON' : 'OFF'}
          </button>

          {/* Halve SP toggle */}
          <button
            onClick={() => onUpdate(index, { halveSP: !weapon.halveSP })}
            className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
              weapon.halveSP
                ? 'bg-cyber-magenta/20 border-cyber-magenta text-cyber-magenta'
                : 'bg-cyber-panel-light border-cyber-border text-cyber-text-dim hover:border-cyber-magenta/50'
            }`}
          >
            HALVE SP {weapon.halveSP ? 'ON' : 'OFF'}
          </button>

          {/* Autofire toggle (only for applicable weapons) */}
          {AUTOFIRE_WEAPON_TYPES.includes(weapon.type) && (
            <button
              onClick={() => onUpdate(index, { isAutofire: !weapon.isAutofire })}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
                weapon.isAutofire
                  ? 'bg-cyber-yellow/20 border-cyber-yellow text-cyber-yellow'
                  : 'bg-cyber-panel-light border-cyber-border text-cyber-text-dim hover:border-cyber-yellow/50'
              }`}
            >
              AUTOFIRE {weapon.isAutofire ? 'ON' : 'OFF'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
