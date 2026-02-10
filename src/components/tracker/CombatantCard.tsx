import { useState } from 'react';
import type { Combatant } from '../../types/tracker';
import { STANDARD_CONDITIONS, type ConditionType } from '../../types/tracker';

interface CombatantCardProps {
  combatant: Combatant;
  isActive: boolean;
  onDealDamage: (id: string, amount: number, toHead?: boolean) => void;
  onHeal: (id: string, amount: number) => void;
  onAblateSP: (id: string, amount: number, isHead?: boolean) => void;
  onRepairSP: (id: string, amount: number, isHead?: boolean) => void;
  onUpdate: (id: string, updates: Partial<Combatant>) => void;
  onAddCondition: (id: string, condition: { type: ConditionType; customName?: string; duration?: number }) => void;
  onRemoveCondition: (id: string, conditionId: string) => void;
  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
  onAnalyze: (combatant: Combatant) => void;
}

export function CombatantCard({
  combatant, isActive,
  onDealDamage, onHeal, onAblateSP, onRepairSP,
  onUpdate, onAddCondition, onRemoveCondition,
  onRemove, onDuplicate, onAnalyze,
}: CombatantCardProps) {
  const [damageInput, setDamageInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showConditions, setShowConditions] = useState(false);

  const hpPercent = combatant.maxHP > 0 ? (combatant.currentHP / combatant.maxHP) * 100 : 0;
  const hpColor = hpPercent > 50 ? 'bg-cyber-green' : hpPercent > 25 ? 'bg-cyber-yellow' : 'bg-cyber-red';
  const swPercent = combatant.maxHP > 0 ? (combatant.seriouslyWoundedThreshold / combatant.maxHP) * 100 : 50;

  const applyDamage = (toHead: boolean) => {
    const amount = parseInt(damageInput);
    if (amount > 0) {
      onDealDamage(combatant.id, amount, toHead);
      setDamageInput('');
    }
  };

  const applyHeal = () => {
    const amount = parseInt(damageInput);
    if (amount > 0) {
      onHeal(combatant.id, amount);
      setDamageInput('');
    }
  };

  return (
    <div
      className={`bg-cyber-panel border rounded-lg p-3 transition-all ${
        isActive ? 'border-cyber-cyan glow-cyan' : 'border-cyber-border'
      } ${combatant.currentHP <= 0 ? 'opacity-50' : ''}`}
    >
      {/* Header: Name + Initiative + CN */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isEditing ? (
            <input
              type="text"
              value={combatant.name}
              onChange={(e) => onUpdate(combatant.id, { name: e.target.value })}
              onBlur={() => setIsEditing(false)}
              onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
              autoFocus
              className="bg-cyber-panel-light border border-cyber-cyan rounded px-2 py-0.5 text-sm text-cyber-text w-40"
            />
          ) : (
            <span
              className={`font-bold text-sm cursor-pointer hover:text-cyber-cyan ${
                combatant.isPlayer ? 'text-cyber-cyan' : 'text-cyber-magenta'
              }`}
              onClick={() => setIsEditing(true)}
            >
              {combatant.name}
            </span>
          )}
          {combatant.isPlayer && (
            <span className="text-[9px] bg-cyber-cyan/20 text-cyber-cyan px-1.5 py-0.5 rounded font-mono">PC</span>
          )}
          {combatant.combatNumber > 0 && (
            <span className="text-[9px] bg-cyber-yellow/20 text-cyber-yellow px-1.5 py-0.5 rounded font-mono">CN {combatant.combatNumber}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-cyber-text-dim font-mono">INIT</span>
            <input
              type="number"
              value={combatant.initiative}
              onChange={(e) => onUpdate(combatant.id, { initiative: parseInt(e.target.value) || 0 })}
              className="w-10 bg-cyber-panel-light border border-cyber-border rounded px-1 py-0.5 text-xs font-mono text-cyber-cyan text-center"
            />
          </div>
          <button onClick={() => onAnalyze(combatant)} className="text-[10px] text-cyber-cyan hover:text-cyber-cyan/80 font-mono" title="Analyze in Calculator">
            CALC
          </button>
          <button onClick={() => onDuplicate(combatant.id)} className="text-[10px] text-cyber-text-dim hover:text-cyber-text font-mono" title="Duplicate">
            DUP
          </button>
          <button onClick={() => onRemove(combatant.id)} className="text-[10px] text-cyber-red hover:text-red-400 font-mono" title="Remove">
            DEL
          </button>
        </div>
      </div>

      {/* Tactical Flags Row */}
      {(combatant.ignoresSeriouslyWounded || combatant.canDodge || combatant.roleAbility || combatant.armorType) && (
        <div className="flex flex-wrap gap-1 mb-2">
          {combatant.ignoresSeriouslyWounded && (
            <span className="text-[8px] bg-cyber-yellow/15 text-cyber-yellow px-1.5 py-0.5 rounded font-mono">IGN SW</span>
          )}
          {combatant.canDodge && (
            <span className="text-[8px] bg-cyber-cyan/15 text-cyber-cyan px-1.5 py-0.5 rounded font-mono">DODGE</span>
          )}
          {combatant.roleAbility && (
            <span className="text-[8px] bg-cyber-magenta/15 text-cyber-magenta px-1.5 py-0.5 rounded font-mono">{combatant.roleAbility}</span>
          )}
          {combatant.armorType && (
            <span className="text-[8px] bg-cyber-panel-light text-cyber-text-dim px-1.5 py-0.5 rounded font-mono">{combatant.armorType}</span>
          )}
        </div>
      )}

      {/* HP Bar with SW Threshold marker */}
      <div className="mb-2">
        <div className="flex justify-between text-[10px] font-mono text-cyber-text-dim mb-0.5">
          <span>HP</span>
          <span>
            <span className="text-cyber-text">{combatant.currentHP} / {combatant.maxHP}</span>
            <span className="text-cyber-yellow ml-2">SW {combatant.seriouslyWoundedThreshold}</span>
            <span className="text-cyber-text-dim ml-2">DS {combatant.deathSave}</span>
          </span>
        </div>
        <div className="relative w-full bg-cyber-panel-light rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${hpColor}`}
            style={{ width: `${Math.max(0, hpPercent)}%` }}
          />
          {/* SW Threshold marker */}
          <div
            className="absolute top-0 h-full w-0.5 bg-cyber-yellow/80"
            style={{ left: `${swPercent}%` }}
            title={`SW Threshold: ${combatant.seriouslyWoundedThreshold}`}
          />
        </div>
      </div>

      {/* SP Display + Shield */}
      <div className={`grid ${combatant.hasShield ? 'grid-cols-3' : 'grid-cols-2'} gap-2 mb-2`}>
        <div className="bg-cyber-panel-light rounded p-1.5 text-center">
          <div className="text-[9px] text-cyber-text-dim font-mono">SP HEAD</div>
          <div className="font-mono text-sm text-cyber-magenta">
            {combatant.spHeadCurrent}
            {combatant.spHeadCurrent !== combatant.spHead && (
              <span className="text-cyber-text-dim text-[10px]"> / {combatant.spHead}</span>
            )}
          </div>
          <div className="flex justify-center gap-1 mt-1">
            <button onClick={() => onAblateSP(combatant.id, 1, true)} className="text-[9px] bg-cyber-red/20 text-cyber-red px-1.5 rounded hover:bg-cyber-red/30">-1</button>
            <button onClick={() => onRepairSP(combatant.id, 1, true)} className="text-[9px] bg-cyber-green/20 text-cyber-green px-1.5 rounded hover:bg-cyber-green/30">+1</button>
          </div>
        </div>
        <div className="bg-cyber-panel-light rounded p-1.5 text-center">
          <div className="text-[9px] text-cyber-text-dim font-mono">SP BODY</div>
          <div className="font-mono text-sm text-cyber-magenta">
            {combatant.spBodyCurrent}
            {combatant.spBodyCurrent !== combatant.spBody && (
              <span className="text-cyber-text-dim text-[10px]"> / {combatant.spBody}</span>
            )}
          </div>
          <div className="flex justify-center gap-1 mt-1">
            <button onClick={() => onAblateSP(combatant.id, 1, false)} className="text-[9px] bg-cyber-red/20 text-cyber-red px-1.5 rounded hover:bg-cyber-red/30">-1</button>
            <button onClick={() => onRepairSP(combatant.id, 1, false)} className="text-[9px] bg-cyber-green/20 text-cyber-green px-1.5 rounded hover:bg-cyber-green/30">+1</button>
          </div>
        </div>
        {combatant.hasShield && (
          <div className="bg-cyber-panel-light rounded p-1.5 text-center">
            <div className="text-[9px] text-cyber-text-dim font-mono">SHIELD</div>
            <div className="font-mono text-sm text-cyber-text">
              {combatant.shieldHP}
              <span className="text-cyber-text-dim text-[10px]"> / {combatant.shieldHPMax}</span>
            </div>
            <div className="flex justify-center gap-1 mt-1">
              <button onClick={() => onUpdate(combatant.id, { shieldHP: Math.max(0, combatant.shieldHP - 1) })} className="text-[9px] bg-cyber-red/20 text-cyber-red px-1.5 rounded hover:bg-cyber-red/30">-1</button>
              <button onClick={() => onUpdate(combatant.id, { shieldHP: Math.min(combatant.shieldHPMax, combatant.shieldHP + 1) })} className="text-[9px] bg-cyber-green/20 text-cyber-green px-1.5 rounded hover:bg-cyber-green/30">+1</button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Damage/Heal */}
      <div className="flex gap-1 mb-2">
        <input
          type="number"
          value={damageInput}
          onChange={(e) => setDamageInput(e.target.value)}
          placeholder="Amt"
          className="flex-1 bg-cyber-panel-light border border-cyber-border rounded px-2 py-1 text-xs font-mono text-cyber-text text-center"
          onKeyDown={(e) => e.key === 'Enter' && applyDamage(false)}
        />
        <button onClick={() => applyDamage(false)} className="px-2 py-1 text-[10px] font-mono bg-cyber-red/20 text-cyber-red border border-cyber-red/50 rounded hover:bg-cyber-red/30">
          DMG
        </button>
        <button onClick={() => applyDamage(true)} className="px-2 py-1 text-[10px] font-mono bg-cyber-red/30 text-cyber-red border border-cyber-red/50 rounded hover:bg-cyber-red/40">
          HEAD
        </button>
        <button onClick={applyHeal} className="px-2 py-1 text-[10px] font-mono bg-cyber-green/20 text-cyber-green border border-cyber-green/50 rounded hover:bg-cyber-green/30">
          HEAL
        </button>
      </div>

      {/* Conditions */}
      <div>
        <div className="flex flex-wrap gap-1 mb-1">
          {combatant.conditions.map((cond) => (
            <span
              key={cond.id}
              className="text-[9px] bg-cyber-yellow/20 text-cyber-yellow px-1.5 py-0.5 rounded cursor-pointer hover:bg-cyber-yellow/30 font-mono"
              onClick={() => onRemoveCondition(combatant.id, cond.id)}
              title="Click to remove"
            >
              {cond.type === 'Custom' ? cond.customName : cond.type}
              {cond.duration !== undefined && ` (${cond.duration})`}
            </span>
          ))}
        </div>
        <button
          onClick={() => setShowConditions(!showConditions)}
          className="text-[9px] text-cyber-text-dim hover:text-cyber-text font-mono"
        >
          {showConditions ? '- HIDE CONDITIONS' : '+ ADD CONDITION'}
        </button>
        {showConditions && (
          <div className="flex flex-wrap gap-1 mt-1">
            {STANDARD_CONDITIONS.map((cond) => (
              <button
                key={cond}
                onClick={() => onAddCondition(combatant.id, { type: cond })}
                className="text-[9px] bg-cyber-panel-light text-cyber-text-dim px-1.5 py-0.5 rounded hover:text-cyber-yellow hover:bg-cyber-yellow/10 font-mono border border-cyber-border"
              >
                {cond}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Notes */}
      {combatant.notes && (
        <div className="mt-2 text-[10px] text-cyber-text-dim italic">{combatant.notes}</div>
      )}
    </div>
  );
}
