import { useState } from 'react';
import type { NPCTemplate, ThreatTier } from '../../types/npc';
import { STAT_NAMES, THREAT_TIERS, NPC_SOURCES, calculateHP, calculateSWThreshold, createDefaultNPCTemplate } from '../../types/npc';
import { createDefaultWeapon, type Weapon, type WeaponType } from '../../types/combat';
import { WEAPON_TYPE_LABELS } from '../../types/combat';
import { ROLES } from '../../engine/constants';

interface NPCFormProps {
  initialNPC?: NPCTemplate;
  onSave: (npc: NPCTemplate) => void;
  onCancel: () => void;
}

export function NPCForm({ initialNPC, onSave, onCancel }: NPCFormProps) {
  const defaults = initialNPC ?? createDefaultNPCTemplate();
  const [name, setName] = useState(defaults.name);
  const [role, setRole] = useState(defaults.role || 'Solo');
  const [threatTier, setThreatTier] = useState<ThreatTier>(defaults.threatTier);
  const [stats, setStats] = useState(defaults.stats);
  const [hp, setHp] = useState(defaults.hp);
  const [spHead, setSpHead] = useState(defaults.spHead);
  const [spBody, setSpBody] = useState(defaults.spBody);
  const [weapons, setWeapons] = useState<Weapon[]>(defaults.weapons);
  const [source, setSource] = useState(defaults.source);
  const [tags, setTags] = useState(defaults.tags.join(', '));
  const [specialAbilities, setSpecialAbilities] = useState(defaults.specialAbilities.join('\n'));
  const [combatNumber, setCombatNumber] = useState(defaults.combatNumber);
  const [deathSave, setDeathSave] = useState(defaults.deathSave);
  const [roleAbility, setRoleAbility] = useState(defaults.roleAbility);
  const [ignoresSW, setIgnoresSW] = useState(defaults.ignoresSeriouslyWounded);
  const [hasMartialArts, setHasMartialArts] = useState(defaults.hasMartialArts);
  const [canAutofire, setCanAutofire] = useState(defaults.canAutofire);
  const [canDodge, setCanDodge] = useState(defaults.canDodge);
  const [hasShield, setHasShield] = useState(defaults.hasShield);
  const [shieldSDP, setShieldSDP] = useState(defaults.shieldSDP);
  const [category, setCategory] = useState(defaults.category);

  const updateStat = (stat: keyof typeof stats, value: number) => {
    const newStats = { ...stats, [stat]: value };
    setStats(newStats);
    setHp(calculateHP(newStats.BODY, newStats.WILL));
    setDeathSave(newStats.BODY);
  };

  const addWeapon = () => setWeapons([...weapons, createDefaultWeapon()]);
  const updateWeapon = (index: number, updates: Partial<Weapon>) => setWeapons(weapons.map((w, i) => i === index ? { ...w, ...updates } : w));
  const removeWeapon = (index: number) => setWeapons(weapons.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const swThreshold = calculateSWThreshold(hp);
    onSave({
      id: initialNPC?.id ?? crypto.randomUUID(),
      name: name || 'Unnamed NPC',
      role,
      stats,
      hp,
      spHead,
      spBody,
      weapons,
      skills: initialNPC?.skills ?? {},
      specialAbilities: specialAbilities.split('\n').filter(Boolean),
      threatTier,
      source,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      seriouslyWoundedThreshold: swThreshold,
      deathSave,
      combatNumber,
      recShareOfPlayers: initialNPC?.recShareOfPlayers ?? 1,
      difficultyRating: initialNPC?.difficultyRating ?? 0,
      ignoresSeriouslyWounded: ignoresSW,
      hasMartialArts,
      canAutofire,
      canDodge,
      hasShield,
      shieldSDP,
      armorType: initialNPC?.armorType ?? '',
      cyberware: initialNPC?.cyberware ?? [],
      equipment: initialNPC?.equipment ?? [],
      cyberdeckPrograms: initialNPC?.cyberdeckPrograms ?? [],
      roleAbility,
      isPartialData: initialNPC?.isPartialData ?? false,
      category,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-cyber-panel border border-cyber-cyan/50 rounded-lg p-4 space-y-4">
      <h3 className="text-cyber-cyan font-mono text-sm font-bold">
        {initialNPC ? 'EDIT NPC' : 'NEW NPC'}
      </h3>

      {/* Basic Info */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-cyber-text-dim block mb-1">Name</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Role</label>
          <select value={role} onChange={(e) => setRole(e.target.value)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            <option value="">None</option>
            <option value="Custom">Custom</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Threat Tier</label>
          <select value={threatTier} onChange={(e) => setThreatTier(e.target.value as ThreatTier)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text">
            {THREAT_TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div>
        <label className="text-xs text-cyber-text-dim block mb-1">Stats</label>
        <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
          {STAT_NAMES.map((stat) => (
            <div key={stat} className="text-center">
              <div className="text-[9px] text-cyber-text-dim font-mono mb-0.5">{stat}</div>
              <input
                type="number" min={1} max={10} value={stats[stat]}
                onChange={(e) => updateStat(stat, parseInt(e.target.value) || 1)}
                className="w-full bg-cyber-panel-light border border-cyber-border rounded px-1 py-1 text-xs font-mono text-cyber-cyan text-center"
              />
            </div>
          ))}
        </div>
      </div>

      {/* HP, SP, CN, Death Save */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">HP</label>
          <input type="number" value={hp} onChange={(e) => setHp(parseInt(e.target.value) || 1)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-green" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">SP Head</label>
          <input type="number" value={spHead} onChange={(e) => setSpHead(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-magenta" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">SP Body</label>
          <input type="number" value={spBody} onChange={(e) => setSpBody(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-magenta" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">CN</label>
          <input type="number" value={combatNumber} onChange={(e) => setCombatNumber(parseFloat(e.target.value) || 0)} step="0.5"
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-yellow" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Death Save</label>
          <input type="number" value={deathSave} onChange={(e) => setDeathSave(parseInt(e.target.value) || 0)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Shield SDP</label>
          <input type="number" value={shieldSDP} onChange={(e) => { setShieldSDP(parseInt(e.target.value) || 0); setHasShield((parseInt(e.target.value) || 0) > 0); }}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm font-mono text-cyber-text" />
        </div>
      </div>

      {/* Tactical Flags */}
      <div>
        <label className="text-xs text-cyber-text-dim block mb-1">Tactical Flags</label>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Can Dodge', value: canDodge, set: setCanDodge },
            { label: 'Can Autofire', value: canAutofire, set: setCanAutofire },
            { label: 'Ignores SW', value: ignoresSW, set: setIgnoresSW },
            { label: 'Martial Arts', value: hasMartialArts, set: setHasMartialArts },
            { label: 'Has Shield', value: hasShield, set: setHasShield },
          ].map(({ label, value, set }) => (
            <label key={label} className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)}
                className="accent-cyber-cyan" />
              <span className="text-xs text-cyber-text font-mono">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Role Ability + Category */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Role Ability</label>
          <input type="text" value={roleAbility} onChange={(e) => setRoleAbility(e.target.value)} placeholder="e.g. Combat Awareness 4"
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text" />
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Category</label>
          <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Hardened Mook"
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text" />
        </div>
      </div>

      {/* Weapons */}
      <div>
        <label className="text-xs text-cyber-text-dim block mb-1">Weapons</label>
        {weapons.map((w, i) => (
          <div key={w.id} className="grid grid-cols-5 gap-2 mb-1">
            <input type="text" value={w.name} onChange={(e) => updateWeapon(i, { name: e.target.value })} placeholder="Name"
              className="bg-cyber-panel-light border border-cyber-border rounded px-2 py-1 text-xs text-cyber-text" />
            <select value={w.type} onChange={(e) => updateWeapon(i, { type: e.target.value as WeaponType })}
              className="bg-cyber-panel-light border border-cyber-border rounded px-1 py-1 text-xs text-cyber-text">
              {Object.entries(WEAPON_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input type="number" value={w.toHitBonus} onChange={(e) => updateWeapon(i, { toHitBonus: parseInt(e.target.value) || 0 })} placeholder="To-Hit"
              className="bg-cyber-panel-light border border-cyber-border rounded px-2 py-1 text-xs font-mono text-cyber-text" />
            <input type="number" value={w.damageDice} onChange={(e) => updateWeapon(i, { damageDice: parseInt(e.target.value) || 1 })} placeholder="Dice"
              className="bg-cyber-panel-light border border-cyber-border rounded px-2 py-1 text-xs font-mono text-cyber-text" />
            <button type="button" onClick={() => removeWeapon(i)}
              className="text-cyber-red text-xs hover:text-red-400">Remove</button>
          </div>
        ))}
        <button type="button" onClick={addWeapon}
          className="text-[10px] text-cyber-text-dim hover:text-cyber-cyan font-mono">+ Add Weapon</button>
      </div>

      {/* Source & Tags */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Source</label>
          <select value={source} onChange={(e) => setSource(e.target.value)}
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text">
            {NPC_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-cyber-text-dim block mb-1">Tags (comma-separated)</label>
          <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="gang, booster, melee"
            className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text" />
        </div>
      </div>

      {/* Special Abilities */}
      <div>
        <label className="text-xs text-cyber-text-dim block mb-1">Special Abilities (one per line)</label>
        <textarea value={specialAbilities} onChange={(e) => setSpecialAbilities(e.target.value)} rows={3}
          className="w-full bg-cyber-panel-light border border-cyber-border rounded px-2 py-1.5 text-sm text-cyber-text resize-y" />
      </div>

      {/* Actions */}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel}
          className="px-3 py-1.5 text-xs font-mono text-cyber-text-dim border border-cyber-border rounded hover:text-cyber-text">CANCEL</button>
        <button type="submit"
          className="px-4 py-1.5 text-xs font-mono font-bold bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan rounded hover:bg-cyber-cyan/30">SAVE</button>
      </div>
    </form>
  );
}
