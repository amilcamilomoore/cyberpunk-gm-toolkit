import { useState } from 'react';
import type { Combatant } from '../../types/tracker';

interface CombatantFormProps {
  onAdd: (combatant: Partial<Combatant>) => void;
  onClose: () => void;
}

export function CombatantForm({ onAdd, onClose }: CombatantFormProps) {
  const [name, setName] = useState('');
  const [initiative, setInitiative] = useState(0);
  const [isPlayer, setIsPlayer] = useState(false);
  const [maxHP, setMaxHP] = useState(25);
  const [spHead, setSpHead] = useState(11);
  const [spBody, setSpBody] = useState(11);
  const [evasionBase, setEvasionBase] = useState(10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      name: name || 'Unnamed',
      initiative,
      isPlayer,
      currentHP: maxHP,
      maxHP,
      spHead,
      spHeadCurrent: spHead,
      spBody,
      spBodyCurrent: spBody,
      evasionBase,
    });
    // Reset form
    setName('');
    setInitiative(0);
  };

  const rollInitiative = () => {
    setInitiative(Math.floor(Math.random() * 10) + 1);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-cyber-panel border border-cyber-cyan/50 rounded-lg p-4 space-y-3">
      <h3 className="text-cyber-cyan font-mono text-sm font-bold">ADD COMBATANT</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-cyber-text-dim block mb-1">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Combatant name"
            autoFocus
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text"
          />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Initiative</label>
          <div className="flex gap-1">
            <input
              type="number"
              value={initiative}
              onChange={(e) => setInitiative(parseInt(e.target.value) || 0)}
              className="flex-1 bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-cyan"
            />
            <button
              type="button"
              onClick={rollInitiative}
              className="px-2 py-1 text-[10px] font-mono bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/50 rounded hover:bg-cyber-cyan/30"
              title="Roll d10"
            >
              d10
            </button>
          </div>
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => setIsPlayer(!isPlayer)}
            className={`w-full px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors ${
              isPlayer
                ? 'bg-cyber-cyan/20 border-cyber-cyan text-cyber-cyan'
                : 'bg-cyber-panel-light border-cyber-border text-cyber-text-dim'
            }`}
          >
            {isPlayer ? 'PLAYER' : 'NPC'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Max HP</label>
          <input
            type="number"
            value={maxHP}
            onChange={(e) => setMaxHP(parseInt(e.target.value) || 1)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text"
          />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">SP Head</label>
          <input
            type="number"
            value={spHead}
            onChange={(e) => setSpHead(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text"
          />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">SP Body</label>
          <input
            type="number"
            value={spBody}
            onChange={(e) => setSpBody(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text"
          />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Evasion</label>
          <input
            type="number"
            value={evasionBase}
            onChange={(e) => setEvasionBase(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text"
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 text-xs font-mono text-cyber-text-dim border border-cyber-border rounded hover:text-cyber-text"
        >
          CANCEL
        </button>
        <button
          type="submit"
          className="px-4 py-1.5 text-xs font-mono font-bold bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan rounded hover:bg-cyber-cyan/30"
        >
          ADD
        </button>
      </div>
    </form>
  );
}
