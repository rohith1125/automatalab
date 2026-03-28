"use client";

import { useState, useCallback } from "react";
import { BriansBrainModel } from "@/lib/brians-brain";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 200;
const COLORS: Record<number, string> = { 1: "#60a5fa", 2: "#fbbf24" };
const BG = "#0c0e14";

export function BriansBrainSimulation() {
  const [seed, setSeed] = useState(42);
  const [density] = useState(0.15);

  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new BriansBrainModel({ width: SIZE, height: SIZE, seed, initialDensity: density }), [seed, density]);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as BriansBrainModel | null;
    if (!e) return;
    // Toggle: off -> on, on -> off
    const idx = y * SIZE + x;
    e.grid[idx] = e.grid[idx] === 0 ? 1 : 0;
  }, [engineRef]);

  const bb = engineRef.current as BriansBrainModel | null;
  const cells = bb ? bb.countCells() : { on: 0, dying: 0 };

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} />
        <Legend items={[{ label: "Firing", color: "#60a5fa" }, { label: "Dying", color: "#fbbf24" }, { label: "Off", color: BG, border: true }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Step" value={step.toLocaleString()} />
            <StatCard label="Firing" value={cells.on.toLocaleString()} color="#60a5fa" />
            <StatCard label="Dying" value={cells.dying.toLocaleString()} color="#fbbf24" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={10} label="Steps / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
          <button
            onClick={() => setSeed((s) => s + 1)}
            disabled={running}
            className="px-2 py-1.5 text-[10px] font-mono rounded border border-border text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors disabled:opacity-40"
          >
            New random seed
          </button>
        </div>
        <InfoBox title="Brian's Brain (1994)">
          {"Cells cycle Off -> On (if exactly 2 On neighbors) -> Dying -> Off. Creates self-sustaining racing sparks. Click to ignite cells!"}
        </InfoBox>
      </aside>
    </div>
  );
}
