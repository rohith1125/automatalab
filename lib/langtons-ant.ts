const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

export class LangtonsAntModel {
  width: number;
  height: number;
  grid: Uint8Array;
  antX: number;
  antY: number;
  antDir: number;
  step: number;

  constructor(params: { width: number; height: number }) {
    this.width = params.width;
    this.height = params.height;
    this.grid = new Uint8Array(this.width * this.height);
    this.antX = Math.floor(this.width / 2);
    this.antY = Math.floor(this.height / 2);
    this.antDir = 0;
    this.step = 0;
  }

  tick() {
    const idx = this.antY * this.width + this.antX;
    if (this.grid[idx] === 0) {
      this.antDir = (this.antDir + 1) % 4;
      this.grid[idx] = 1;
    } else {
      this.antDir = (this.antDir + 3) % 4;
      this.grid[idx] = 0;
    }
    this.antX = (this.antX + DX[this.antDir] + this.width) % this.width;
    this.antY = (this.antY + DY[this.antDir] + this.height) % this.height;
    this.step++;
  }

  tickN(n: number) { for (let i = 0; i < n; i++) this.tick(); }

  countCells() {
    let black = 0;
    for (let i = 0; i < this.grid.length; i++) if (this.grid[i]) black++;
    return { white: this.grid.length - black, black };
  }
}
