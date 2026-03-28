import { mulberry32 } from "@/lib/prng";

export class BriansBrainModel {
  width: number;
  height: number;
  grid: Uint8Array;
  private nextGrid: Uint8Array;
  step: number;

  constructor(params: { width: number; height: number; seed: number; initialDensity: number }) {
    this.width = params.width;
    this.height = params.height;
    this.step = 0;
    this.grid = new Uint8Array(this.width * this.height);
    this.nextGrid = new Uint8Array(this.width * this.height);
    const random = mulberry32(params.seed);
    for (let i = 0; i < this.grid.length; i++) {
      if (random() < params.initialDensity) {
        this.grid[i] = random() < 0.5 ? 1 : 2;
      }
    }
  }

  tick() {
    const w = this.width;
    const h = this.height;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const cell = this.grid[idx];
        if (cell === 1) {
          this.nextGrid[idx] = 2;
        } else if (cell === 2) {
          this.nextGrid[idx] = 0;
        } else {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              if (this.grid[((y + dy + h) % h) * w + ((x + dx + w) % w)] === 1) n++;
            }
          }
          this.nextGrid[idx] = n === 2 ? 1 : 0;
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
    let on = 0;
    let dying = 0;
    for (let i = 0; i < this.grid.length; i++) {
      if (this.grid[i] === 1) on++;
      else if (this.grid[i] === 2) dying++;
    }
    return { on, dying, off: this.grid.length - on - dying };
  }
}
