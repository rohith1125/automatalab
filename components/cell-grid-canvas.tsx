"use client";

import React from "react"

import { useEffect, useRef, useCallback } from "react";

interface Props {
  gridRef: React.RefObject<Uint8Array | null>;
  width: number;
  height: number;
  colorMap: Record<number, string>;
  bgColor: string;
  running: boolean;
  /** Called when user clicks/drags on the grid. Receives grid (x, y). */
  onCellClick?: (x: number, y: number) => void;
  onOverlay?: (ctx: CanvasRenderingContext2D, cw: number, ch: number) => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

export function CellGridCanvas({
  gridRef,
  width: gw,
  height: gh,
  colorMap,
  bgColor,
  running,
  onCellClick,
  onOverlay,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const offRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef(0);
  const bgRgb = useRef(hexToRgb(bgColor));
  const lutRef = useRef<Array<[number, number, number] | null>>([]);
  const paintingRef = useRef(false);

  // Pre-compute color LUT
  useEffect(() => {
    bgRgb.current = hexToRgb(bgColor);
    const lut: Array<[number, number, number] | null> = new Array(256).fill(null);
    for (const k of Object.keys(colorMap)) {
      lut[Number(k)] = hexToRgb(colorMap[Number(k)]);
    }
    lutRef.current = lut;
  }, [colorMap, bgColor]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const grid = gridRef.current;
    if (!canvas || !container || !grid || grid.length === 0) return;

    // Offscreen canvas at grid resolution
    if (!offRef.current || offRef.current.width !== gw || offRef.current.height !== gh) {
      offRef.current = document.createElement("canvas");
      offRef.current.width = gw;
      offRef.current.height = gh;
    }
    const offCtx = offRef.current.getContext("2d", { willReadFrequently: true });
    if (!offCtx) return;

    const img = offCtx.createImageData(gw, gh);
    const d = img.data;
    const bg = bgRgb.current;
    const lut = lutRef.current;

    for (let i = 0, len = gw * gh; i < len; i++) {
      const rgb = lut[grid[i]];
      const j = i << 2;
      if (rgb) {
        d[j] = rgb[0]; d[j + 1] = rgb[1]; d[j + 2] = rgb[2];
      } else {
        d[j] = bg[0]; d[j + 1] = bg[1]; d[j + 2] = bg[2];
      }
      d[j + 3] = 255;
    }
    offCtx.putImageData(img, 0, 0);

    // Scale to display canvas
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const cw = Math.round(rect.width * dpr);
    const ch = Math.round(rect.height * dpr);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offRef.current, 0, 0, cw, ch);
    if (onOverlay) onOverlay(ctx, cw / gw, ch / gh);
  }, [gw, gh, gridRef, onOverlay, colorMap, bgColor]);

  // Render loop
  useEffect(() => {
    if (running) {
      const loop = () => { paint(); rafRef.current = requestAnimationFrame(loop); };
      rafRef.current = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(rafRef.current);
    }
    // Single paint when not running
    const id = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(id);
  }, [running, paint]);

  // Resize handler
  useEffect(() => {
    const handler = () => paint();
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [paint]);

  // Click-to-draw handler
  const getGridCoords = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor(((e.clientX - rect.left) / rect.width) * gw);
      const y = Math.floor(((e.clientY - rect.top) / rect.height) * gh);
      if (x >= 0 && x < gw && y >= 0 && y < gh) return { x, y };
      return null;
    },
    [gw, gh]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!onCellClick) return;
      paintingRef.current = true;
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      const coords = getGridCoords(e);
      if (coords) onCellClick(coords.x, coords.y);
    },
    [onCellClick, getGridCoords]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!paintingRef.current || !onCellClick) return;
      const coords = getGridCoords(e);
      if (coords) onCellClick(coords.x, coords.y);
    },
    [onCellClick, getGridCoords]
  );

  const handlePointerUp = useCallback(() => {
    paintingRef.current = false;
    if (!running) paint();
  }, [running, paint]);

  return (
    <div ref={containerRef} className="w-full aspect-square rounded-lg overflow-hidden border border-border/40 bg-card">
      <canvas
        ref={canvasRef}
        className="block w-full h-full touch-none"
        style={{ imageRendering: "pixelated" }}
        aria-label="Simulation grid - click to draw"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
    </div>
  );
}
