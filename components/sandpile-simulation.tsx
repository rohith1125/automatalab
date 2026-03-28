"use client";

import { useCallback } from "react";
import { SandpileModel } from "@/lib/sandpile";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 200;
const COLORS: Record<number, string> = { 1: "#0ea5e9", 2: "#22d3ee", 3: "#a78bfa", 4: "#f472b6" };
const BG = "#0c0e14";

export function SandpileSimulation() {
  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new SandpileModel({ width: SIZE, height: SIZE }), []);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as SandpileModel | null;
    if (!e) return;
    // Drop a pile of 100 grains where the user clicks
    e.addSand(x, y, 100);
  }, [engineRef]);

  const sp = engineRef.current as SandpileModel | null;

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} />
        <Legend items={[{ label: "0", color: BG, border: true }, { label: "1", color: "#0ea5e9" }, { label: "2", color: "#22d3ee" }, { label: "3", color: "#a78bfa" }, { label: "4+", color: "#f472b6" }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Step" value={step.toLocaleString()} />
            <StatCard label="Grains" value={(sp?.totalGrains ?? 0).toLocaleString()} />
            <StatCard label="Topples" value={(sp?.totalTopples ?? 0).toLocaleString()} color="#a78bfa" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={100} label="Grains / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <InfoBox title="Abelian Sandpile (BTW 1987)">
          {"Grains drop onto the center. Cells with 4+ grains topple, distributing to neighbors. Click anywhere to dump 100 grains and trigger avalanches!"}
        </InfoBox>
      </aside>
    </div>
  );
}
