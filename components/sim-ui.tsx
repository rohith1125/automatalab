"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

export function StatCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div
      className="rounded-lg px-3 py-2 border border-border/30"
      style={{ backgroundColor: color ? `${color}08` : undefined }}
    >
      <div className="text-[10px] font-medium uppercase tracking-widest" style={{ color: color ? `${color}99` : "hsl(215 15% 45%)" }}>
        {label}
      </div>
      <div className="text-sm font-mono font-bold mt-0.5 tabular-nums" style={{ color: color || "hsl(210 20% 88%)" }}>
        {value}
      </div>
    </div>
  );
}

export function SimControls({
  running,
  onStart,
  onStop,
  onReset,
  onStep,
}: {
  running: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  onStep?: () => void;
}) {
  return (
    <div className="flex gap-1.5">
      {!running ? (
        <Button onClick={onStart} size="sm" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 h-8 text-xs gap-1">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          Run
        </Button>
      ) : (
        <Button onClick={onStop} size="sm" variant="destructive" className="flex-1 h-8 text-xs gap-1">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
          Pause
        </Button>
      )}
      {onStep && (
        <Button onClick={onStep} size="sm" variant="outline" disabled={running} className="h-8 text-xs px-2.5 border-border text-foreground bg-transparent hover:bg-card">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 4 15 12 5 20 5 4" /><rect x="15" y="4" width="4" height="16" /></svg>
        </Button>
      )}
      <Button onClick={onReset} size="sm" variant="outline" className="h-8 text-xs px-2.5 border-border text-foreground bg-transparent hover:bg-card">
        <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
      </Button>
    </div>
  );
}

export function SpeedSlider({
  value,
  onChange,
  min = 1,
  max = 100,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  label?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">{label || "Speed"}</span>
        <span className="text-[11px] font-mono text-foreground tabular-nums">{value}</span>
      </div>
      <Slider
        min={min}
        max={max}
        step={1}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        className="w-full"
      />
    </div>
  );
}

export function Legend({ items }: { items: Array<{ label: string; color: string; border?: boolean }> }) {
  return (
    <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
            style={{ background: item.color, border: item.border ? "1px solid hsl(222 14% 20%)" : "none" }}
          />
          {item.label}
        </span>
      ))}
    </div>
  );
}

export function InfoBox({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-card/50 border border-border/30 p-3">
      <h4 className="text-[11px] font-semibold text-foreground mb-1">{title}</h4>
      <p className="text-[10px] text-muted-foreground leading-relaxed">{children}</p>
    </div>
  );
}

export function DrawHint() {
  return (
    <p className="text-[10px] text-muted-foreground/60 mt-1 italic">Click or drag on the grid to draw cells</p>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">{children}</h3>;
}
