"use client";

import { useCallback } from "react";
import { LangtonsAntModel } from "@/lib/langtons-ant";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 200;
const COLORS: Record<number, string> = { 0: "#e8e4df", 1: "#1a1a2e" };
const BG = "#e8e4df";

export function LangtonsAntSimulation() {
  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new LangtonsAntModel({ width: SIZE, height: SIZE }), []);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as LangtonsAntModel | null;
    if (!e) return;
    const idx = y * SIZE + x;
    e.grid[idx] = e.grid[idx] ? 0 : 1;
  }, [engineRef]);

  const overlay = useCallback((ctx: CanvasRenderingContext2D, cw: number, ch: number) => {
    const m = engineRef.current as LangtonsAntModel | null;
    if (!m) return;
    ctx.fillStyle = "#ef4444";
    const px = Math.floor(m.antX * cw);
    const py = Math.floor(m.antY * ch);
    ctx.fillRect(px, py, Math.max(1, Math.ceil(cw)), Math.max(1, Math.ceil(ch)));
  }, [engineRef]);

  const ant = engineRef.current as LangtonsAntModel | null;
  const cells = ant ? ant.countCells() : { black: 0 };

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} onOverlay={overlay} />
        <Legend items={[{ label: "White", color: "#e8e4df", border: true }, { label: "Black", color: "#1a1a2e" }, { label: "Ant", color: "#ef4444" }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Step" value={step.toLocaleString()} />
            <StatCard label="Black Cells" value={cells.black.toLocaleString()} color="#64748b" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={5000} label="Steps / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <InfoBox title="Langton's Ant (1986)">
          {"On white, turn right and flip to black. On black, turn left and flip to white. After ~10,000 chaotic steps, the ant builds a diagonal \"highway\" -- draw obstacles to disrupt it!"}
        </InfoBox>
      </aside>
    </div>
  );
}
