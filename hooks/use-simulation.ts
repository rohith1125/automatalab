"use client";

import { useRef, useState, useCallback, useEffect } from "react";

export interface SimEngine {
  grid: Uint8Array;
  step: number;
  tick(): void;
}

export function useSimulation(createEngine: () => SimEngine, deps: unknown[]) {
  const engineRef = useRef<SimEngine | null>(null);
  const gridRef = useRef<Uint8Array>(new Uint8Array(0));
  const rafRef = useRef(0);
  const runningRef = useRef(false);
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [stepsPerFrame, setStepsPerFrame] = useState(1);
  const spfRef = useRef(1);

  const init = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    runningRef.current = false;
    setRunning(false);
    const engine = createEngine();
    engineRef.current = engine;
    gridRef.current = engine.grid;
    setStep(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    init();
    return () => {
      cancelAnimationFrame(rafRef.current);
      runningRef.current = false;
    };
  }, [init]);

  const start = useCallback(() => {
    if (runningRef.current || !engineRef.current) return;
    runningRef.current = true;
    setRunning(true);
    let frameCount = 0;

    const loop = () => {
      if (!runningRef.current || !engineRef.current) return;
      const n = spfRef.current;
      for (let i = 0; i < n; i++) engineRef.current.tick();
      gridRef.current = engineRef.current.grid;
      frameCount++;
      // Update step display every 6 frames (~10fps at 60fps)
      if (frameCount % 6 === 0) setStep(engineRef.current.step);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  }, []);

  const stop = useCallback(() => {
    runningRef.current = false;
    cancelAnimationFrame(rafRef.current);
    setRunning(false);
    if (engineRef.current) setStep(engineRef.current.step);
  }, []);

  const reset = useCallback(() => {
    stop();
    init();
  }, [stop, init]);

  const stepOnce = useCallback(() => {
    if (!engineRef.current || runningRef.current) return;
    const n = spfRef.current;
    for (let i = 0; i < n; i++) engineRef.current.tick();
    gridRef.current = engineRef.current.grid;
    setStep(engineRef.current.step);
  }, []);

  const changeSpf = useCallback((n: number) => {
    spfRef.current = Math.max(1, n);
    setStepsPerFrame(Math.max(1, n));
  }, []);

  return { engineRef, gridRef, running, step, stepsPerFrame, start, stop, reset, stepOnce, changeSpf };
}
