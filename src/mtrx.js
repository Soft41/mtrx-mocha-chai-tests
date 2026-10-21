// Згортка значень за віссю:
// axis не задано — одне значення для всієї матриці,
// 0 — масив значень по рядках, 1 — масив значень по стовпцях
function reduceAxis(m, axis, fn) {
  if (axis === 0) return m.map(row => fn(row));
  if (axis === 1) return m[0].map((_, j) => fn(m.map(row => row[j])));
  return fn(m.flat());
}

const total = values => values.reduce((a, b) => a + b);
const smallest = values => Math.min(...values);
const largest = values => Math.max(...values);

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

  sum(axis) {
    return reduceAxis(this, axis, total);
  }

  min(axis) {
    return reduceAxis(this, axis, smallest);
  }

  max(axis) {
    return reduceAxis(this, axis, largest);
  }
}

module.exports = Mtrx;
