import { mulberry32 } from "@/lib/prng";

export const EMPTY = 0;
export const TREE = 1;
export const BURNING = 2;

export interface ForestFireParams {
  width: number;
  height: number;
  p: number;
  f: number;
  seed: number;
}

export class ForestFireModel {
  width: number;
  height: number;
  p: number;
  f: number;
  grid: Uint8Array;
  private nextGrid: Uint8Array;
  private random: () => number;
  step: number;

  constructor(params: ForestFireParams) {
    this.width = params.width;
    this.height = params.height;
    this.p = params.p;
    this.f = params.f;
    this.random = mulberry32(params.seed);
    this.step = 0;
    this.grid = new Uint8Array(this.width * this.height);
    this.nextGrid = new Uint8Array(this.width * this.height);
    for (let i = 0; i < this.grid.length; i++) {
      this.grid[i] = this.random() < 0.5 ? TREE : EMPTY;
    }
  }

  tick() {
    const w = this.width;
    const h = this.height;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const cell = this.grid[idx];
        if (cell === BURNING) {
          this.nextGrid[idx] = EMPTY;
        } else if (cell === TREE) {
          const burning =
            (x > 0 && this.grid[idx - 1] === BURNING) ||
            (x < w - 1 && this.grid[idx + 1] === BURNING) ||
            (y > 0 && this.grid[idx - w] === BURNING) ||
            (y < h - 1 && this.grid[idx + w] === BURNING);
          this.nextGrid[idx] = burning || this.random() < this.f ? BURNING : TREE;
        } else {
          this.nextGrid[idx] = this.random() < this.p ? TREE : EMPTY;
        }
      }
    }
    const tmp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = tmp;
    this.step++;
  }

  tickN(n: number) {
    for (let i = 0; i < n; i++) this.tick();
  }

  countCells() {
    let trees = 0;
    let burning = 0;
    for (let i = 0; i < this.grid.length; i++) {
      if (this.grid[i] === TREE) trees++;
      else if (this.grid[i] === BURNING) burning++;
    }
    return { trees, burning, empty: this.grid.length - trees - burning };
  }
}
