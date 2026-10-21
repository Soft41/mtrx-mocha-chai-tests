class Mtrx extends Array {
  // Методи масиву (map, slice, ...) повертають звичайний Array, а не Mtrx
  static get [Symbol.species]() {
    return Array;
  }

  constructor(data) {
    super();
    for (const row of data) this.push(row.slice());
  }

  static ones(rows, cols = rows) {
    return new Mtrx(Array.from({ length: rows }, () => new Array(cols).fill(1)));
  }

  // axis: не задано — по всій матриці, 0 — по рядках, 1 — по стовпцях
  sum(axis) {
    if (axis === 0) return this.map(row => row.reduce((a, b) => a + b));
    if (axis === 1) return this[0].map((_, j) => this.reduce((acc, row) => acc + row[j], 0));
    return this.flat().reduce((a, b) => a + b);
  }

  min(axis) {
    if (axis === 0) return this.map(row => Math.min(...row));
    if (axis === 1) return this[0].map((_, j) => Math.min(...this.map(row => row[j])));
    return Math.min(...this.flat());
  }

  max(axis) {
    if (axis === 0) return this.map(row => Math.max(...row));
    if (axis === 1) return this[0].map((_, j) => Math.max(...this.map(row => row[j])));
    return Math.max(...this.flat());
  }
}

module.exports = Mtrx;
