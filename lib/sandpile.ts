// Abelian Sandpile Model (Bak-Tang-Wiesenfeld)
// Add sand to center, cells topple when >= 4 grains

export class SandpileModel {
  width: number;
  height: number;
  grid: Uint8Array;  // display grid (clamped 0-4 for rendering)
  private data: Int32Array; // actual grain counts (can be > 4)
  step: number;
  totalGrains: number;
  totalTopples: number;

  constructor(params: { width: number; height: number }) {
    this.width = params.width;
    this.height = params.height;
    this.step = 0;
    this.totalGrains = 0;
    this.totalTopples = 0;
    this.data = new Int32Array(this.width * this.height);
    this.grid = new Uint8Array(this.width * this.height);
  }

  addSand(x: number, y: number, amount: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.data[y * this.width + x] += amount;
      this.totalGrains += amount;
    }
  }

  tick() {
    // Add a grain to center each step
    const cx = this.width >> 1;
    const cy = this.height >> 1;
    this.addSand(cx, cy, 1);

    // Topple until stable (max iterations to prevent freeze)
    let changed = true;
    let iters = 0;
    const w = this.width;
    const h = this.height;
    while (changed && iters < 1000) {
      changed = false;
      iters++;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = y * w + x;
          if (this.data[idx] >= 4) {
            const topple = Math.floor(this.data[idx] / 4);
            this.data[idx] -= topple * 4;
            this.totalTopples += topple;
            if (x > 0) this.data[idx - 1] += topple;
            if (x < w - 1) this.data[idx + 1] += topple;
            if (y > 0) this.data[idx - w] += topple;
            if (y < h - 1) this.data[idx + w] += topple;
            changed = true;
          }
        }
      }
    }

    // Update display grid
    for (let i = 0; i < this.data.length; i++) {
      this.grid[i] = Math.min(this.data[i], 4);
    }
    this.step++;
  }

  tickN(n: number) {
    for (let i = 0; i < n; i++) this.tick();
  }

  countCells() {
    const counts = [0, 0, 0, 0, 0];
    for (let i = 0; i < this.grid.length; i++) {
      counts[Math.min(this.grid[i], 4)]++;
    }
    return { c0: counts[0], c1: counts[1], c2: counts[2], c3: counts[3], c4: counts[4] };
  }
}
