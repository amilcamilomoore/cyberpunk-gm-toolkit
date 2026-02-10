import type { TargetProfile } from '../../types/combat';

interface TargetInputProps {
  target: TargetProfile;
  onUpdate: (updates: Partial<TargetProfile>) => void;
}

export function TargetInput({ target, onUpdate }: TargetInputProps) {
  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg p-4">
      <h3 className="text-cyber-magenta font-mono text-sm font-bold mb-3">TARGET</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Stopping Power (SP)</label>
          <input
            type="number"
            min={0}
            max={30}
            value={target.currentSP}
            onChange={(e) => onUpdate({ currentSP: parseInt(e.target.value) || 0 })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-lg font-mono text-cyber-magenta"
          />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Evasion Base</label>
          <input
            type="number"
            min={0}
            max={30}
            value={target.evasionBase}
            onChange={(e) => onUpdate({ evasionBase: parseInt(e.target.value) || 0 })}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-3 py-2 text-lg font-mono text-cyber-magenta"
          />
          <p className="text-[10px] text-cyber-text-dim mt-1">REF/DEX + Evasion Skill</p>
        </div>
      </div>
    </div>
  );
}
