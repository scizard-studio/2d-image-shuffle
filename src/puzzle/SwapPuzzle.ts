const DIRECTIONS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
] as const;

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

  isInPlace(piece: number) {
    return this.cellOfPiece[piece] === piece;
  }

  correctCount() {
    return this.cellOfPiece.filter((cell, piece) => cell === piece).length;
  }

  /** Fewest single-tile swaps that solve the current shuffle: tiles minus permutation cycles. */
  minSwaps() {
    const visited = new Set<number>();
    let cycles = 0;
    for (let start = 0; start < this.cellOfPiece.length; start++) {
      if (visited.has(start)) continue;
      cycles++;
      for (let piece = start; !visited.has(piece); piece = this.cellOfPiece[piece])
        visited.add(piece);
    }
    return this.cellOfPiece.length - cycles;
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

  /** Moves the group so its first piece lands on targetCell; displaced pieces fill the vacated cells. */
  moveGroup(group: number[], targetCell: number): number[] | null {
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
    const displaced = entered.map((c) => this.pieceAtCell[c]);

    group.forEach((p, i) => this.place(p, toCells[i]));
    displaced.forEach((p, i) => this.place(p, vacated[i]));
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
