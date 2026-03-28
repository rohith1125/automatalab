"use client";

import { useState, useCallback } from "react";
import { ForestFireModel } from "@/lib/forest-fire";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 200;
const COLORS: Record<number, string> = { 1: "#22c55e", 2: "#f97316" };
const BG = "#0c0e14";

export function ForestFireSimulation() {
  const [p] = useState(0.01);
  const [f] = useState(1e-5);
  const [seed] = useState(42);

  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new ForestFireModel({ width: SIZE, height: SIZE, p, f, seed }), [p, f, seed]);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as ForestFireModel | null;
    if (!e) return;
    // Place a burning tree when clicking
    e.grid[y * SIZE + x] = 2;
  }, [engineRef]);

  const ff = engineRef.current as ForestFireModel | null;
  const cells = ff ? ff.countCells() : { trees: 0, burning: 0 };
  const density = cells.trees / (SIZE * SIZE);

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} />
        <Legend items={[{ label: "Tree", color: "#22c55e" }, { label: "Fire", color: "#f97316" }, { label: "Empty", color: BG, border: true }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Step" value={step.toLocaleString()} />
            <StatCard label="Density" value={`${(density * 100).toFixed(1)}%`} />
            <StatCard label="Trees" value={cells.trees.toLocaleString()} color="#22c55e" />
            <StatCard label="Burning" value={cells.burning.toLocaleString()} color="#f97316" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={2000} label="Steps / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <InfoBox title="Drossel-Schwabl (1992)">
          {"Burning trees become empty. Trees near fire ignite. Lightning strikes with probability f, empty cells grow trees with probability p. Click to start fires!"}
        </InfoBox>
      </aside>
    </div>
  );
}
