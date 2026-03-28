// Elementary Cellular Automaton (1D -> 2D scrolling display)
// Supports any Wolfram rule number (0-255), default Rule 110

export class ElementaryCAModel {
  width: number;
  height: number;
  grid: Uint8Array; // 2D display buffer (rows scroll upward)
  private row: Uint8Array; // current 1D row
  rule: number;
  step: number;

  constructor(params: { width: number; height: number; rule?: number; seed?: number }) {
    this.width = params.width;
    this.height = params.height;
    this.rule = params.rule ?? 110;
    this.step = 0;
    this.grid = new Uint8Array(this.width * this.height);
    this.row = new Uint8Array(this.width);
    // Single cell in center
    this.row[Math.floor(this.width / 2)] = 1;
    // Write initial row at bottom
    this.grid.set(this.row, (this.height - 1) * this.width);
  }

  private applyRule(left: number, center: number, right: number): number {
    const idx = (left << 2) | (center << 1) | right;
    return (this.rule >> idx) & 1;
  }

  tick() {
    const w = this.width;
    const newRow = new Uint8Array(w);
    for (let x = 0; x < w; x++) {
      const l = this.row[(x - 1 + w) % w];
      const c = this.row[x];
      const r = this.row[(x + 1) % w];
      newRow[x] = this.applyRule(l, c, r);
    }
    this.row = newRow;
    this.step++;

    // Scroll grid up by 1 row
    this.grid.copyWithin(0, w);
    // Write new row at bottom
    this.grid.set(this.row, (this.height - 1) * w);
  }

  tickN(n: number) {
    for (let i = 0; i < n; i++) this.tick();
  }

  countCells() {
    let alive = 0;
    for (let i = 0; i < this.grid.length; i++) if (this.grid[i]) alive++;
    return { alive, dead: this.grid.length - alive };
  }
}
