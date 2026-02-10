import type { NPCTemplate } from '../../types/npc';
import { STAT_NAMES } from '../../types/npc';

interface NPCCardProps {
  npc: NPCTemplate;
  onAddToEncounter: (npc: NPCTemplate, count: number) => void;
  onEdit: (npc: NPCTemplate) => void;
  onDelete: (id: string) => void;
}

const TIER_COLORS: Record<string, string> = {
  Mook: 'text-cyber-text-dim',
  'Hardened Mook': 'text-cyber-cyan',
  Lieutenant: 'text-cyber-yellow',
  'Hardened Lieutenant': 'text-cyber-yellow',
  'Mini Boss': 'text-cyber-magenta',
  'Hardened Mini Boss': 'text-cyber-magenta',
  Boss: 'text-cyber-red',
};

function cnColor(cn: number): string {
  if (cn >= 14) return 'text-cyber-red';
  if (cn >= 12) return 'text-cyber-yellow';
  return 'text-cyber-green';
}

export function NPCCard({ npc, onAddToEncounter, onEdit, onDelete }: NPCCardProps) {
  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg p-3 hover:border-cyber-cyan/30 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-cyber-text truncate">{npc.name}</span>
            {npc.isPartialData && (
              <span className="text-[8px] bg-cyber-yellow/20 text-cyber-yellow px-1 py-0.5 rounded font-mono shrink-0">PARTIAL</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            {npc.role && <span className="text-[10px] text-cyber-cyan font-mono">{npc.role}</span>}
            <span className={`text-[10px] font-mono ${TIER_COLORS[npc.threatTier] ?? 'text-cyber-text-dim'}`}>{npc.threatTier}</span>
            {npc.source && <span className="text-[9px] text-cyber-text-dim">{npc.source}</span>}
          </div>
        </div>
        {/* CN Badge */}
        {npc.combatNumber > 0 && (
          <div className="text-center ml-2 shrink-0">
            <div className="text-[8px] text-cyber-text-dim font-mono">CN</div>
            <div className={`text-lg font-mono font-bold ${cnColor(npc.combatNumber)}`}>{npc.combatNumber}</div>
          </div>
        )}
      </div>

      {/* Stats (only show if not partial) */}
      {!npc.isPartialData && (
        <div className="grid grid-cols-5 gap-1 mb-2">
          {STAT_NAMES.map((stat) => (
            <div key={stat} className="text-center bg-cyber-panel-light rounded px-1 py-0.5">
              <div className="text-[8px] text-cyber-text-dim font-mono">{stat}</div>
              <div className="text-xs font-mono text-cyber-text">{npc.stats[stat]}</div>
            </div>
          ))}
        </div>
      )}

      {/* HP, SP, SW, Death Save */}
      <div className="flex flex-wrap gap-2 mb-2 text-[10px] font-mono">
        <span className="text-cyber-green">HP {npc.hp}</span>
        <span className="text-cyber-yellow">SW {npc.seriouslyWoundedThreshold}</span>
        <span className="text-cyber-magenta">SP {npc.spBody}</span>
        {npc.spHead !== npc.spBody && <span className="text-cyber-magenta">SP-H {npc.spHead}</span>}
        <span className="text-cyber-text-dim">DS {npc.deathSave}</span>
      </div>

      {/* Tactical Flags */}
      <div className="flex flex-wrap gap-1 mb-2">
        {npc.canDodge && (
          <span className="text-[9px] bg-cyber-cyan/15 text-cyber-cyan px-1.5 py-0.5 rounded font-mono">DODGE</span>
        )}
        {npc.canAutofire && (
          <span className="text-[9px] bg-cyber-red/15 text-cyber-red px-1.5 py-0.5 rounded font-mono">AF</span>
        )}
        {npc.hasMartialArts && (
          <span className="text-[9px] bg-cyber-magenta/15 text-cyber-magenta px-1.5 py-0.5 rounded font-mono">MA</span>
        )}
        {npc.ignoresSeriouslyWounded && (
          <span className="text-[9px] bg-cyber-yellow/15 text-cyber-yellow px-1.5 py-0.5 rounded font-mono">IGN SW</span>
        )}
        {npc.hasShield && (
          <span className="text-[9px] bg-cyber-text-dim/20 text-cyber-text px-1.5 py-0.5 rounded font-mono">SHIELD {npc.shieldSDP}</span>
        )}
      </div>

      {/* Role Ability */}
      {npc.roleAbility && (
        <div className="text-[10px] text-cyber-cyan font-mono mb-2">
          {npc.roleAbility}
        </div>
      )}

      {/* Weapons */}
      {npc.weapons.length > 0 && (
        <div className="mb-2">
          {npc.weapons.map((w, i) => (
            <div key={i} className="text-[10px] text-cyber-text-dim font-mono">
              {w.name} ({w.damageDice}d6{w.damageBonus ? `+${w.damageBonus}` : ''})
            </div>
          ))}
        </div>
      )}

      {/* Special Abilities */}
      {npc.specialAbilities.length > 0 && (
        <div className="mb-2">
          {npc.specialAbilities.map((sa, i) => (
            <div key={i} className="text-[10px] text-cyber-yellow/80 font-mono italic">
              {sa}
            </div>
          ))}
        </div>
      )}

      {/* Tags */}
      {npc.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {npc.tags.map((tag) => (
            <span key={tag} className="text-[9px] bg-cyber-panel-light text-cyber-text-dim px-1.5 py-0.5 rounded">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-1">
        <button
          onClick={() => onAddToEncounter(npc, 1)}
          className="flex-1 px-2 py-1 text-[10px] font-mono font-bold bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/50 rounded hover:bg-cyber-cyan/30"
        >
          ADD x1
        </button>
        <button
          onClick={() => onAddToEncounter(npc, 3)}
          className="px-2 py-1 text-[10px] font-mono bg-cyber-cyan/10 text-cyber-cyan border border-cyber-cyan/30 rounded hover:bg-cyber-cyan/20"
        >
          x3
        </button>
        <button
          onClick={() => onEdit(npc)}
          className="px-2 py-1 text-[10px] font-mono text-cyber-text-dim border border-cyber-border rounded hover:text-cyber-text"
        >
          EDIT
        </button>
        <button
          onClick={() => onDelete(npc.id)}
          className="px-2 py-1 text-[10px] font-mono text-cyber-red border border-cyber-red/30 rounded hover:bg-cyber-red/10"
        >
          DEL
        </button>
      </div>
    </div>
  );
}
