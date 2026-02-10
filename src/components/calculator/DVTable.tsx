import { useState } from 'react';
import { SINGLE_SHOT_DV, AUTOFIRE_DV } from '../../engine/rangeDV';
import { RANGE_BANDS } from '../../types/combat';
import type { WeaponType, RangeBand } from '../../types/combat';

const WEAPON_TYPES: WeaponType[] = ['Pi', 'SM', 'Sh', 'As', 'Sn', 'Bo', 'GL', 'Ro', 'Me'];
const AUTOFIRE_TYPES: WeaponType[] = ['SM', 'As'];
const AUTOFIRE_RANGES: RangeBand[] = ['0-6', '7-12', '13-25', '26-50', '51-100'];

/** Short labels for the DV table (saves horizontal space) */
const SHORT_LABELS: Record<WeaponType, string> = {
  Pi: 'Pistol',
  SM: 'SMG',
  Sh: 'Shotgun',
  As: 'Assault R.',
  Sn: 'Sniper R.',
  Bo: 'Bow',
  GL: 'Grenade L.',
  Ro: 'Rocket L.',
  Me: 'Melee',
};

/** Color-code DV values: lower = easier (green), higher = harder (red) */
function dvColor(dv: number): string {
  if (dv === 0) return 'text-cyber-green';        // Melee auto-hit
  if (dv >= 99) return 'text-cyber-text-dim';      // Impossible
  if (dv <= 13) return 'text-cyber-green';
  if (dv <= 15) return 'text-cyber-cyan';
  if (dv <= 20) return 'text-cyber-yellow';
  if (dv <= 25) return 'text-orange-400';
  return 'text-cyber-red';
}

function formatDV(dv: number): string {
  if (dv >= 99) return '—';
  if (dv === 0) return '—';  // Melee 0-6m: no DV (always hits if attack > defense)
  return String(dv);
}

export function DVTable() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden">
      {/* Collapsible header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-cyber-panel-light/20 transition-colors"
      >
        <span className="text-sm font-mono font-bold text-cyber-text-dim tracking-wider">
          DV REFERENCE
        </span>
        <span className="text-cyber-text-dim text-xs font-mono">
          {isOpen ? '▲ COLLAPSE' : '▼ EXPAND'}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-cyber-border px-2 pb-3 space-y-4">
          {/* Single-Shot DV Table */}
          <div>
            <h4 className="text-xs font-mono text-cyber-cyan px-2 pt-3 pb-1.5 tracking-wider">
              SINGLE SHOT DVs
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cyber-border">
                    <th className="text-left px-3 py-1.5 text-cyber-text-dim font-mono text-xs">
                      WEAPON
                    </th>
                    {RANGE_BANDS.map((band) => (
                      <th
                        key={band}
                        className="text-center px-2 py-1.5 text-cyber-text-dim font-mono text-xs whitespace-nowrap"
                      >
                        {band}m
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {WEAPON_TYPES.map((wt, idx) => (
                    <tr
                      key={wt}
                      className={`border-b border-cyber-border/30 ${
                        idx % 2 === 0 ? 'bg-cyber-panel' : 'bg-cyber-panel-light/20'
                      }`}
                    >
                      <td className="px-3 py-1.5 font-mono text-xs text-cyber-text whitespace-nowrap">
                        {SHORT_LABELS[wt]}
                      </td>
                      {RANGE_BANDS.map((band) => {
                        const dv = SINGLE_SHOT_DV[wt][band];
                        return (
                          <td
                            key={band}
                            className={`text-center px-2 py-1.5 font-mono text-xs font-bold ${dvColor(dv)}`}
                          >
                            {formatDV(dv)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Autofire DV Table */}
          <div>
            <h4 className="text-xs font-mono text-cyber-yellow px-2 pb-1.5 tracking-wider">
              AUTOFIRE DVs
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cyber-border">
                    <th className="text-left px-3 py-1.5 text-cyber-text-dim font-mono text-xs">
                      WEAPON
                    </th>
                    {AUTOFIRE_RANGES.map((band) => (
                      <th
                        key={band}
                        className="text-center px-2 py-1.5 text-cyber-text-dim font-mono text-xs whitespace-nowrap"
                      >
                        {band}m
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {AUTOFIRE_TYPES.map((wt, idx) => {
                    const dvs = AUTOFIRE_DV[wt];
                    return (
                      <tr
                        key={wt}
                        className={`border-b border-cyber-border/30 ${
                          idx % 2 === 0 ? 'bg-cyber-panel' : 'bg-cyber-panel-light/20'
                        }`}
                      >
                        <td className="px-3 py-1.5 font-mono text-xs text-cyber-text whitespace-nowrap">
                          {SHORT_LABELS[wt]}
                        </td>
                        {AUTOFIRE_RANGES.map((band) => {
                          const dv = dvs?.[band] ?? 99;
                          return (
                            <td
                              key={band}
                              className={`text-center px-2 py-1.5 font-mono text-xs font-bold ${dvColor(dv)}`}
                            >
                              {formatDV(dv)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
