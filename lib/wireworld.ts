import { mulberry32 } from "@/lib/prng";

// 0=empty, 1=head, 2=tail, 3=wire
export class WireworldModel {
  width: number;
  height: number;
  grid: Uint8Array;
  private nextGrid: Uint8Array;
  step: number;

  constructor(params: { width: number; height: number; seed: number; preset: "random" | "diode" | "clock" }) {
    this.width = params.width;
    this.height = params.height;
    this.step = 0;
    this.grid = new Uint8Array(this.width * this.height);
    this.nextGrid = new Uint8Array(this.width * this.height);
    if (params.preset === "random") this.initRandom(params.seed);
    else if (params.preset === "diode") this.initDiode();
    else this.initClock();
  }

  private set(x: number, y: number, v: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height)
      this.grid[y * this.width + x] = v;
  }

  private initRandom(seed: number) {
    const random = mulberry32(seed);
    const cx = this.width >> 1;
    const cy = this.height >> 1;
    const r = Math.min(this.width, this.height) * 0.35;
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < r && random() < 0.3) {
          const v = random();
          this.grid[y * this.width + x] = v < 0.02 ? 1 : v < 0.04 ? 2 : 3;
        }
      }
    }
  }

  private initDiode() {
    const cx = this.width >> 1;
    const cy = this.height >> 1;
    for (let x = cx - 30; x <= cx + 30; x++) this.set(x, cy, 3);
    this.set(cx, cy - 1, 3);
    this.set(cx + 1, cy - 1, 3);
    this.set(cx, cy + 1, 3);
    this.set(cx + 1, cy + 1, 3);
    this.set(cx, cy, 0);
    this.set(cx + 1, cy, 0);
    this.set(cx - 28, cy, 1);
    this.set(cx - 29, cy, 2);
    for (let x = cx - 35; x <= cx - 30; x++) this.set(x, cy, 3);
    this.set(cx - 35, cy - 1, 3);
    this.set(cx - 35, cy - 2, 3);
    this.set(cx - 34, cy - 2, 3);
    this.set(cx - 33, cy - 2, 3);
    this.set(cx - 33, cy - 1, 3);
  }

  private initClock() {
    const cx = this.width >> 1;
    const cy = this.height >> 1;
    const r = 6;
    for (let i = 0; i < r * 4; i++) {
      const a = (i / (r * 4)) * Math.PI * 2;
      this.set(cx + Math.round(r * Math.cos(a)), cy + Math.round(r * Math.sin(a)), 3);
    }
    this.set(cx + r, cy, 1);
    this.set(cx + r - 1, cy, 2);
    for (let d = 1; d <= 25; d++) {
      this.set(cx + r + d, cy, 3);
      this.set(cx - r - d, cy, 3);
      this.set(cx, cy - r - d, 3);
      this.set(cx, cy + r + d, 3);
    }
  }

  tick() {
    const w = this.width;
    const h = this.height;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const c = this.grid[idx];
        if (c === 0) { this.nextGrid[idx] = 0; }
        else if (c === 1) { this.nextGrid[idx] = 2; }
        else if (c === 2) { this.nextGrid[idx] = 3; }
        else {
          let heads = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < w && ny >= 0 && ny < h && this.grid[ny * w + nx] === 1) heads++;
            }
          }
          this.nextGrid[idx] = (heads === 1 || heads === 2) ? 1 : 3;
        }
      }
    }
    const tmp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = tmp;
    this.step++;
  }

  tickN(n: number) { for (let i = 0; i < n; i++) this.tick(); }

  countCells() {
    let heads = 0;
    let tails = 0;
    let wire = 0;
    for (let i = 0; i < this.grid.length; i++) {
      const c = this.grid[i];
      if (c === 1) heads++;
      else if (c === 2) tails++;
      else if (c === 3) wire++;
    }
    return { heads, tails, wire, empty: this.grid.length - heads - tails - wire };
  }
}
