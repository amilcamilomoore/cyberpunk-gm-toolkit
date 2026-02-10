import type { WeaponAnalysis } from '../../types/combat';
import { RANGE_BANDS } from '../../types/combat';

interface RangeTableProps {
  analyses: WeaponAnalysis[];
  displayMode: 'hit' | 'dpa';
}

function formatPercent(value: number): string {
  if (value <= 0) return '-';
  if (value >= 1) return '100%';
  return `${(value * 100).toFixed(1)}%`;
}

function formatDPA(value: number): string {
  if (value <= 0) return '-';
  return value.toFixed(1);
}

function getHeatColor(value: number, mode: 'hit' | 'dpa', maxDPA: number): string {
  if (value <= 0) return 'text-cyber-text-dim';

  if (mode === 'hit') {
    if (value >= 0.8) return 'text-cyber-green';
    if (value >= 0.5) return 'text-cyber-cyan';
    if (value >= 0.3) return 'text-cyber-yellow';
    return 'text-cyber-red';
  }

  // DPA mode - relative to max
  const ratio = maxDPA > 0 ? value / maxDPA : 0;
  if (ratio >= 0.75) return 'text-cyber-green';
  if (ratio >= 0.5) return 'text-cyber-cyan';
  if (ratio >= 0.25) return 'text-cyber-yellow';
  return 'text-cyber-red';
}

export function RangeTable({ analyses, displayMode }: RangeTableProps) {
  if (analyses.length === 0) return null;

  // Calculate max DPA for heat coloring
  const maxDPA = Math.max(
    ...analyses.flatMap((a) => a.results.map((r) => Math.max(r.expectedDPA, r.autofireDPA ?? 0)))
  );

  return (
    <div className="bg-cyber-panel border border-cyber-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cyber-border">
              <th className="text-left px-3 py-2 text-cyber-text-dim font-mono text-xs">WEAPON</th>
              <th className="text-left px-2 py-2 text-cyber-text-dim font-mono text-xs">MODE</th>
              {RANGE_BANDS.map((band) => (
                <th key={band} className="text-center px-2 py-2 text-cyber-text-dim font-mono text-xs whitespace-nowrap">
                  {band}m
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analyses.map((analysis, aIdx) => (
              <>
                {/* Single-shot row */}
                <tr
                  key={`${analysis.weapon.id}-ss`}
                  className={`border-b border-cyber-border/50 ${aIdx % 2 === 0 ? 'bg-cyber-panel' : 'bg-cyber-panel-light/30'}`}
                >
                  <td className="px-3 py-2 font-mono text-xs text-cyber-text" rowSpan={analysis.weapon.isAutofire ? 2 : 1}>
                    <div className="flex items-center gap-2">
                      <span className="text-cyber-cyan">{analysis.weapon.name || `Weapon ${aIdx + 1}`}</span>
                      {analysis.isHeadshot && (
                        <span className="text-[9px] bg-cyber-red/20 text-cyber-red px-1 rounded">HEAD</span>
                      )}
                      {analysis.weapon.halveSP && (
                        <span className="text-[9px] bg-cyber-magenta/20 text-cyber-magenta px-1 rounded">1/2 SP</span>
                      )}
                    </div>
                  </td>
                  <td className="px-2 py-2 font-mono text-[10px] text-cyber-text-dim">SS</td>
                  {analysis.results.map((result) => {
                    const value = displayMode === 'hit' ? result.hitChance : result.expectedDPA;
                    return (
                      <td
                        key={result.rangeBand}
                        className={`text-center px-2 py-2 font-mono text-xs ${getHeatColor(value, displayMode, maxDPA)}`}
                      >
                        {displayMode === 'hit' ? formatPercent(value) : formatDPA(value)}
                      </td>
                    );
                  })}
                </tr>

                {/* Autofire row (if applicable) */}
                {analysis.weapon.isAutofire && (
                  <tr
                    key={`${analysis.weapon.id}-af`}
                    className={`border-b border-cyber-border/50 ${aIdx % 2 === 0 ? 'bg-cyber-panel' : 'bg-cyber-panel-light/30'}`}
                  >
                    <td className="px-2 py-2 font-mono text-[10px] text-cyber-yellow">AF</td>
                    {analysis.results.map((result) => {
                      const value = displayMode === 'hit'
                        ? (result.autofireHitChance ?? 0)
                        : (result.autofireDPA ?? 0);
                      return (
                        <td
                          key={result.rangeBand}
                          className={`text-center px-2 py-2 font-mono text-xs ${getHeatColor(value, displayMode, maxDPA)}`}
                        >
                          {displayMode === 'hit' ? formatPercent(value) : formatDPA(value)}
                        </td>
                      );
                    })}
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
