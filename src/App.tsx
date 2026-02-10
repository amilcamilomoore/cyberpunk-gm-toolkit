import { useState, useEffect } from 'react';
import { CombatCalculator } from './components/calculator/CombatCalculator';
import { EncounterManager } from './components/tracker/EncounterManager';
import { EncounterGenerator } from './components/generator/EncounterGenerator';
import { useNPCDatabaseStore } from './store/npcDatabaseStore';
import { ALL_SEED_NPCS } from './data/all-npcs';

type Tab = 'calculator' | 'tracker' | 'generator';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('calculator');
  const { loadNPCs, seedNPCs, isSeeded } = useNPCDatabaseStore();

  // Auto-seed NPC database on first load
  useEffect(() => {
    const initDB = async () => {
      await loadNPCs();
      if (!isSeeded) {
        await seedNPCs(ALL_SEED_NPCS);
      }
    };
    initDB();
  }, []);

  const tabs: { id: Tab; label: string; color: string }[] = [
    { id: 'calculator', label: 'COMBAT CALC', color: 'cyber-cyan' },
    { id: 'tracker', label: 'ENCOUNTER', color: 'cyber-magenta' },
    { id: 'generator', label: 'NPC DATABASE', color: 'cyber-yellow' },
  ];

  return (
    <div className="min-h-screen bg-cyber-bg">
      {/* Top nav bar */}
      <header className="border-b border-cyber-border bg-cyber-panel/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
          <h1 className="font-mono font-bold text-lg tracking-wider">
            <span className="text-cyber-cyan">CYBER</span>
            <span className="text-cyber-magenta">PUNK</span>
            <span className="text-cyber-text-dim text-sm ml-1">RED // GM TOOLKIT</span>
          </h1>

          {/* Tab navigation */}
          <nav className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 text-xs font-mono font-bold rounded transition-all ${
                  activeTab === tab.id
                    ? `bg-${tab.color}/20 text-${tab.color} border border-${tab.color}/50`
                    : 'text-cyber-text-dim hover:text-cyber-text border border-transparent'
                }`}
                style={activeTab === tab.id ? {
                  backgroundColor: tab.color === 'cyber-cyan' ? 'rgba(0, 240, 255, 0.15)'
                    : tab.color === 'cyber-magenta' ? 'rgba(255, 0, 170, 0.15)'
                    : 'rgba(255, 204, 0, 0.15)',
                  color: tab.color === 'cyber-cyan' ? '#00f0ff'
                    : tab.color === 'cyber-magenta' ? '#ff00aa'
                    : '#ffcc00',
                  borderColor: tab.color === 'cyber-cyan' ? 'rgba(0, 240, 255, 0.4)'
                    : tab.color === 'cyber-magenta' ? 'rgba(255, 0, 170, 0.4)'
                    : 'rgba(255, 204, 0, 0.4)',
                } : undefined}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'calculator' && <CombatCalculator />}
        {activeTab === 'tracker' && (
          <EncounterManager onNavigateToCalculator={() => setActiveTab('calculator')} />
        )}
        {activeTab === 'generator' && (
          <EncounterGenerator onNavigateToTracker={() => setActiveTab('tracker')} />
        )}
      </main>
    </div>
  );
}

export default App;
