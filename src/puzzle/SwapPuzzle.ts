const DIRECTIONS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
] as const;

export interface MovePlan {
  group: number[];
  groupCells: number[];
  displaced: number[];
  displacedCells: number[];
}

export class SwapPuzzle {
  readonly cellOfPiece: number[];
  private readonly pieceAtCell: number[];

  constructor(readonly size: number) {
    const count = size * size;
    this.cellOfPiece = Array.from({ length: count }, (_, i) => i);
    do {
      for (let i = count - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.cellOfPiece[i], this.cellOfPiece[j]] = [this.cellOfPiece[j], this.cellOfPiece[i]];
      }
    } while (this.isSolved());
    this.pieceAtCell = [];
    this.cellOfPiece.forEach((cell, piece) => (this.pieceAtCell[cell] = piece));
  }

  isSolved() {
    return this.cellOfPiece.every((cell, piece) => cell === piece);
  }

  isLinked(piece: number, dx: number, dy: number) {
    const col = this.cellOfPiece[piece] % this.size;
    const row = Math.floor(this.cellOfPiece[piece] / this.size);
    const solvedCol = (piece % this.size) + dx;
    const solvedRow = Math.floor(piece / this.size) + dy;
    if (!this.inBounds(col + dx, row + dy) || !this.inBounds(solvedCol, solvedRow)) return false;
    const neighbour = this.pieceAtCell[(row + dy) * this.size + col + dx];
    return neighbour === solvedRow * this.size + solvedCol;
  }

  linkCount() {
    return this.cellOfPiece.reduce(
      (sum, _, piece) =>
        sum + Number(this.isLinked(piece, 1, 0)) + Number(this.isLinked(piece, 0, 1)),
      0,
    );
  }

  get maxLinks() {
    return 2 * this.size * (this.size - 1);
  }

  groupOf(piece: number) {
    const group = [piece];
    const visited = new Set(group);
    for (let i = 0; i < group.length; i++) {
      const current = group[i];
      const cell = this.cellOfPiece[current];
      for (const [dx, dy] of DIRECTIONS) {
        if (!this.isLinked(current, dx, dy)) continue;
        const neighbour = this.pieceAtCell[cell + dy * this.size + dx];
        if (!visited.has(neighbour)) {
          visited.add(neighbour);
          group.push(neighbour);
        }
      }
    }
    return group;
  }

  /**
   * Plans moving the group so its first piece lands on targetCell; displaced pieces fill the
   * vacated cells. Returns null when the move is impossible or changes nothing.
   */
  planMove(group: number[], targetCell: number): MovePlan | null {
    const origin = this.cellOfPiece[group[0]];
    const dx = (targetCell % this.size) - (origin % this.size);
    const dy = Math.floor(targetCell / this.size) - Math.floor(origin / this.size);
    if (dx === 0 && dy === 0) return null;

    const fromCells = group.map((p) => this.cellOfPiece[p]);
    const toCells: number[] = [];
    for (const cell of fromCells) {
      const col = (cell % this.size) + dx;
      const row = Math.floor(cell / this.size) + dy;
      if (!this.inBounds(col, row)) return null;
      toCells.push(row * this.size + col);
    }

    const vacated = fromCells.filter((c) => !toCells.includes(c));
    const entered = toCells.filter((c) => !fromCells.includes(c));
    return {
      group,
      groupCells: toCells,
      displaced: entered.map((c) => this.pieceAtCell[c]),
      displacedCells: vacated,
    };
  }

  /** Applies a plan and returns every piece that moved. */
  applyMove({ group, groupCells, displaced, displacedCells }: MovePlan) {
    group.forEach((p, i) => this.place(p, groupCells[i]));
    displaced.forEach((p, i) => this.place(p, displacedCells[i]));
    return [...group, ...displaced];
  }

  private place(piece: number, cell: number) {
    this.cellOfPiece[piece] = cell;
    this.pieceAtCell[cell] = piece;
  }

  private inBounds(col: number, row: number) {
    return col >= 0 && col < this.size && row >= 0 && row < this.size;
  }
}
