"use client";

import { useState, useCallback } from "react";
import { GameOfLifeModel } from "@/lib/game-of-life";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 200;
const COLORS: Record<number, string> = { 1: "#34d399" };
const BG = "#0c0e14";

// Classic patterns to stamp onto the grid
const PATTERNS: Record<string, { name: string; cells: [number, number][] }> = {
  glider: { name: "Glider", cells: [[1,0],[2,1],[0,2],[1,2],[2,2]] },
  blinker: { name: "Blinker", cells: [[0,0],[1,0],[2,0]] },
  rpentomino: { name: "R-pentomino", cells: [[1,0],[2,0],[0,1],[1,1],[1,2]] },
  lwss: { name: "LWSS", cells: [[0,0],[3,0],[4,1],[0,2],[4,2],[1,3],[2,3],[3,3],[4,3]] },
  pulsar: { name: "Pulsar", cells: [
    [2,0],[3,0],[4,0],[8,0],[9,0],[10,0],
    [0,2],[5,2],[7,2],[12,2],[0,3],[5,3],[7,3],[12,3],[0,4],[5,4],[7,4],[12,4],
    [2,5],[3,5],[4,5],[8,5],[9,5],[10,5],
    [2,7],[3,7],[4,7],[8,7],[9,7],[10,7],
    [0,8],[5,8],[7,8],[12,8],[0,9],[5,9],[7,9],[12,9],[0,10],[5,10],[7,10],[12,10],
    [2,12],[3,12],[4,12],[8,12],[9,12],[10,12],
  ]},
};

export function GameOfLifeSimulation() {
  const [seed, setSeed] = useState(42);
  const [density] = useState(0.35);
  const [drawMode, setDrawMode] = useState<"pencil" | string>("pencil");

  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new GameOfLifeModel({ width: SIZE, height: SIZE, seed, initialDensity: density }), [seed, density]);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as GameOfLifeModel | null;
    if (!e) return;
    if (drawMode === "pencil") {
      const idx = y * SIZE + x;
      e.grid[idx] = e.grid[idx] ? 0 : 1;
    } else {
      const pattern = PATTERNS[drawMode];
      if (!pattern) return;
      for (const [dx, dy] of pattern.cells) {
        const nx = (x + dx) % SIZE;
        const ny = (y + dy) % SIZE;
        e.grid[ny * SIZE + nx] = 1;
      }
    }
  }, [engineRef, drawMode]);

  const gol = engineRef.current as GameOfLifeModel | null;
  const cells = gol ? gol.countCells() : { alive: 0 };

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} />
        <Legend items={[{ label: "Alive", color: "#34d399" }, { label: "Dead", color: BG, border: true }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Generation" value={step.toLocaleString()} />
            <StatCard label="Population" value={cells.alive.toLocaleString()} color="#34d399" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={20} label="Steps / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <div className="flex flex-col gap-2">
          <SectionLabel>Draw Tool</SectionLabel>
          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setDrawMode("pencil")}
              className={`px-2 py-1 text-[10px] font-mono rounded border transition-colors ${drawMode === "pencil" ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
            >
              Pencil
            </button>
            {Object.entries(PATTERNS).map(([key, pat]) => (
              <button
                key={key}
                onClick={() => setDrawMode(key)}
                className={`px-2 py-1 text-[10px] font-mono rounded border transition-colors ${drawMode === key ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}
              >
                {pat.name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <SectionLabel>Randomize</SectionLabel>
          <button
            onClick={() => setSeed((s) => s + 1)}
            disabled={running}
            className="px-2 py-1.5 text-[10px] font-mono rounded border border-border text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors disabled:opacity-40 text-left"
          >
            New random seed
          </button>
        </div>
        <InfoBox title="Conway's Game of Life (1970)">
          {"A cell is born with exactly 3 neighbors, survives with 2-3, dies otherwise. Use the pattern stamps to place gliders, spaceships, and more!"}
        </InfoBox>
      </aside>
    </div>
  );
}
