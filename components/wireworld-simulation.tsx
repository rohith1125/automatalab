"use client";

import { useState, useCallback } from "react";
import { WireworldModel } from "@/lib/wireworld";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, DrawHint, SectionLabel } from "@/components/sim-ui";

const SIZE = 150;
const COLORS: Record<number, string> = { 1: "#818cf8", 2: "#f87171", 3: "#fbbf24" };
const BG = "#0c0e14";

type DrawTool = "wire" | "head" | "erase";

export function WireworldSimulation() {
  const [preset, setPreset] = useState<"random" | "diode" | "clock">("random");
  const [seed, setSeed] = useState(42);
  const [drawTool, setDrawTool] = useState<DrawTool>("wire");

  const { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new WireworldModel({ width: SIZE, height: SIZE, seed, preset }), [seed, preset]);

  const onCellClick = useCallback((x: number, y: number) => {
    const e = engineRef.current as WireworldModel | null;
    if (!e) return;
    const idx = y * SIZE + x;
    if (drawTool === "wire") e.grid[idx] = 3;
    else if (drawTool === "head") e.grid[idx] = 1;
    else e.grid[idx] = 0;
  }, [engineRef, drawTool]);

  const ww = engineRef.current as WireworldModel | null;
  const cells = ww ? ww.countCells() : { heads: 0, tails: 0, wire: 0 };

  const tools: { id: DrawTool; label: string; color: string }[] = [
    { id: "wire", label: "Wire", color: "#fbbf24" },
    { id: "head", label: "E-Head", color: "#818cf8" },
    { id: "erase", label: "Erase", color: "#666" },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={SIZE} height={SIZE} colorMap={COLORS} bgColor={BG} running={running} onCellClick={onCellClick} />
        <Legend items={[{ label: "Head", color: "#818cf8" }, { label: "Tail", color: "#f87171" }, { label: "Wire", color: "#fbbf24" }, { label: "Empty", color: BG, border: true }]} />
        <DrawHint />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Step" value={step.toLocaleString()} />
            <StatCard label="Heads" value={cells.heads.toLocaleString()} color="#818cf8" />
            <StatCard label="Tails" value={cells.tails.toLocaleString()} color="#f87171" />
            <StatCard label="Wire" value={cells.wire.toLocaleString()} color="#fbbf24" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={10} label="Steps / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <div className="flex flex-col gap-2">
          <SectionLabel>Draw Tool</SectionLabel>
          <div className="flex gap-1">
            {tools.map((t) => (
              <button
                key={t.id}
                onClick={() => setDrawTool(t.id)}
                className={`flex-1 px-2 py-1 text-[10px] font-mono rounded border transition-colors ${
                  drawTool === t.id ? "border-current bg-current/10" : "border-border text-muted-foreground hover:text-foreground"
                }`}
                style={drawTool === t.id ? { color: t.color, borderColor: t.color } : undefined}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <SectionLabel>Presets</SectionLabel>
          <div className="flex gap-1">
            {(["random", "diode", "clock"] as const).map((p) => (
              <button
                key={p}
                onClick={() => { setPreset(p); if (p === "random") setSeed((s) => s + 1); }}
                disabled={running}
                className={`flex-1 px-2 py-1 text-[10px] font-mono rounded border transition-colors capitalize ${
                  preset === p ? "border-primary/50 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground"
                } disabled:opacity-40`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        <InfoBox title="Wireworld (1987)">
          {"4 states: empty, electron head, electron tail, conductor. Electrons propagate along wires. Draw wires and place electron heads to create circuits!"}
        </InfoBox>
      </aside>
    </div>
  );
}
