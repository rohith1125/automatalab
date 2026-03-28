import { mulberry32 } from "@/lib/prng";

export class GameOfLifeModel {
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
      this.grid[i] = random() < params.initialDensity ? 1 : 0;
    }
  }

  tick() {
    const w = this.width;
    const h = this.height;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            if (this.grid[((y + dy + h) % h) * w + ((x + dx + w) % w)]) n++;
          }
        }
        const idx = y * w + x;
        this.nextGrid[idx] = this.grid[idx] ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
      }
    }
    const tmp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = tmp;
    this.step++;
  }

  tickN(n: number) { for (let i = 0; i < n; i++) this.tick(); }

  countCells() {
    let alive = 0;
    for (let i = 0; i < this.grid.length; i++) if (this.grid[i]) alive++;
    return { alive, dead: this.grid.length - alive };
  }
}
