"use client";

import { useState } from "react";
import { ElementaryCAModel } from "@/lib/elementary-ca";
import { CellGridCanvas } from "@/components/cell-grid-canvas";
import { useSimulation } from "@/hooks/use-simulation";
import { StatCard, SimControls, SpeedSlider, Legend, InfoBox, SectionLabel } from "@/components/sim-ui";

const W = 300;
const H = 200;
const COLORS: Record<number, string> = { 1: "#e879f9" };
const BG = "#0c0e14";

const NOTABLE_RULES = [30, 54, 60, 90, 110, 150, 184, 250];

export function ElementaryCASimulation() {
  const [rule, setRule] = useState(110);

  const { gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf } =
    useSimulation(() => new ElementaryCAModel({ width: W, height: H, rule }), [rule]);

  return (
    <div className="flex flex-col lg:flex-row gap-5">
      <div className="flex-1 min-w-0">
        <CellGridCanvas gridRef={gridRef} width={W} height={H} colorMap={COLORS} bgColor={BG} running={running} />
        <Legend items={[{ label: "On", color: "#e879f9" }, { label: "Off", color: BG, border: true }]} />
      </div>
      <aside className="w-full lg:w-60 flex flex-col gap-4 flex-shrink-0">
        <div>
          <SectionLabel>Statistics</SectionLabel>
          <div className="grid grid-cols-2 gap-1.5">
            <StatCard label="Row" value={step.toLocaleString()} />
            <StatCard label="Rule" value={`#${rule}`} color="#e879f9" />
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <SectionLabel>Controls</SectionLabel>
          <SpeedSlider value={stepsPerFrame} onChange={changeSpf} min={1} max={10} label="Rows / Frame" />
          <SimControls running={running} onStart={start} onStop={stop} onReset={reset} onStep={stepOnce} />
        </div>
        <div className="flex flex-col gap-2">
          <SectionLabel>Rule (0-255)</SectionLabel>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={255}
              value={rule}
              onChange={(e) => setRule(Number(e.target.value))}
              disabled={running}
              className="flex-1 h-2 accent-[#e879f9] disabled:opacity-40"
            />
            <span className="text-xs font-mono text-foreground tabular-nums w-8 text-right">{rule}</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {NOTABLE_RULES.map((r) => (
              <button
                key={r}
                onClick={() => setRule(r)}
                disabled={running}
                className={`px-1.5 py-0.5 text-[9px] font-mono rounded border transition-colors ${
                  rule === r ? "border-[#e879f9]/50 bg-[#e879f9]/10 text-[#e879f9]" : "border-border text-muted-foreground hover:text-foreground"
                } disabled:opacity-40`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <InfoBox title="Elementary CA (Wolfram)">
          {"1D automaton scrolling as a 2D history. Each rule maps a 3-cell neighborhood to the next state. Rule 110 is Turing-complete. Drag the slider to explore all 256 rules!"}
        </InfoBox>
      </aside>
    </div>
  );
}
