"use client";

import React from "react"

import { useState } from "react";
import dynamic from "next/dynamic";

const ForestFireSimulation = dynamic(() => import("@/components/forest-fire-simulation").then((m) => m.ForestFireSimulation), { ssr: false });
const GameOfLifeSimulation = dynamic(() => import("@/components/game-of-life-simulation").then((m) => m.GameOfLifeSimulation), { ssr: false });
const LangtonsAntSimulation = dynamic(() => import("@/components/langtons-ant-simulation").then((m) => m.LangtonsAntSimulation), { ssr: false });
const BriansBrainSimulation = dynamic(() => import("@/components/brians-brain-simulation").then((m) => m.BriansBrainSimulation), { ssr: false });
const WireworldSimulation = dynamic(() => import("@/components/wireworld-simulation").then((m) => m.WireworldSimulation), { ssr: false });
const ElementaryCASimulation = dynamic(() => import("@/components/elementary-ca-simulation").then((m) => m.ElementaryCASimulation), { ssr: false });
const SandpileSimulation = dynamic(() => import("@/components/sandpile-simulation").then((m) => m.SandpileSimulation), { ssr: false });

const MODELS = [
  { id: "forest-fire", name: "Forest Fire", accent: "#22c55e" },
  { id: "game-of-life", name: "Game of Life", accent: "#34d399" },
  { id: "langtons-ant", name: "Langton's Ant", accent: "#ef4444" },
  { id: "brians-brain", name: "Brian's Brain", accent: "#60a5fa" },
  { id: "wireworld", name: "Wireworld", accent: "#fbbf24" },
  { id: "elementary-ca", name: "Elementary CA", accent: "#e879f9" },
  { id: "sandpile", name: "Sandpile", accent: "#0ea5e9" },
] as const;

type ModelId = (typeof MODELS)[number]["id"];

const COMPONENTS: Record<ModelId, React.ComponentType> = {
  "forest-fire": ForestFireSimulation,
  "game-of-life": GameOfLifeSimulation,
  "langtons-ant": LangtonsAntSimulation,
  "brians-brain": BriansBrainSimulation,
  "wireworld": WireworldSimulation,
  "elementary-ca": ElementaryCASimulation,
  "sandpile": SandpileSimulation,
};

export function SimulationApp() {
  const [active, setActive] = useState<ModelId>("forest-fire");
  const ActiveComponent = COMPONENTS[active];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border/40 bg-card/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex items-center justify-between h-11">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded bg-primary/10 border border-primary/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="h-3 w-3 text-primary" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
                </svg>
              </div>
              <span className="text-sm font-semibold tracking-tight text-foreground">Cellular Automata Lab</span>
            </div>
            <span className="text-[10px] text-muted-foreground font-mono hidden sm:block">7 interactive models</span>
          </div>
        </div>
      </header>

      {/* Model tabs */}
      <nav className="border-b border-border/30 bg-card/20" aria-label="Simulation model selector">
        <div className="max-w-7xl mx-auto px-4 lg:px-6">
          <div className="flex gap-0 overflow-x-auto -mb-px" role="tablist" style={{ scrollbarWidth: "none" }}>
            {MODELS.map((m) => {
              const on = active === m.id;
              return (
                <button
                  key={m.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setActive(m.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-[11px] font-medium whitespace-nowrap border-b-2 transition-all ${
                    on ? "border-current text-foreground" : "border-transparent text-muted-foreground/60 hover:text-muted-foreground hover:border-border/30"
                  }`}
                  style={on ? { color: m.accent, borderColor: m.accent } : undefined}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors"
                    style={{ backgroundColor: on ? m.accent : "hsl(215 15% 22%)" }}
                    aria-hidden="true"
                  />
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 lg:px-6 py-5">
        <ActiveComponent />
      </main>
    </div>
  );
}
