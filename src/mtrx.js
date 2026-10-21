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

const sameSize = (a, b) => a.length === b.length && a[0].length === b[0].length;

// Числа, менші за модулем, вважаються нулем (похибка обчислень з плаваючою комою)
const EPS = 1e-10;
const isZero = x => Math.abs(x) < EPS;

function assertResizeArgs(n, value) {
  if (!Number.isInteger(n)) throw new TypeError('Кількість має бути цілим числом');
  if (typeof value !== 'number') throw new TypeError('Значення заповнення має бути числом');
}

function assertIndex(m, i, j) {
  if (!Number.isInteger(i) || !Number.isInteger(j)
      || i < 0 || i >= m.rows || j < 0 || j >= m.cols) {
    throw new RangeError(`Індекс (${i}, ${j}) поза межами матриці`);
  }
}

class Mtrx extends Array {
  // Методи масиву (map, slice, ...) повертають звичайний Array, а не Mtrx
  static get [Symbol.species]() {
    return Array;
  }

  constructor(data) {
    super();
    if (!Mtrx.isMtrxLike(data)) {
      throw new TypeError('Очікується прямокутний масив чисел');
    }
    for (const row of data) this.push(row.slice());
  }

  // Непорожній масив рядків однакової довжини, елементи — числа
  static isMtrxLike(value) {
    if (!Array.isArray(value) || value.length === 0) return false;
    if (!Array.isArray(value[0]) || value[0].length === 0) return false;
    const cols = value[0].length;
    return value.every(row =>
      Array.isArray(row) && row.length === cols && row.every(x => typeof x === 'number'));
  }

  static fill(rows, cols, value) {
    return new Mtrx(Array.from({ length: rows }, () => new Array(cols).fill(value)));
  }

  static zeros(rows, cols = rows) {
    return Mtrx.fill(rows, cols, 0);
  }

  static ones(rows, cols = rows) {
    return Mtrx.fill(rows, cols, 1);
  }

  static equalAll(a, b) {
    if (!Mtrx.isMtrxLike(a) || !Mtrx.isMtrxLike(b) || !sameSize(a, b)) return false;
    return a.every((row, i) => row.every((x, j) => x === b[i][j]));
  }

  static add(a, b) {
    return new Mtrx(a).add(b);
  }

  add(other) {
    if (!Mtrx.isMtrxLike(other)) {
      throw new TypeError('Аргумент має бути матрицею');
    }
    if (!sameSize(this, other)) {
      throw new TypeError('Розміри матриць не збігаються');
    }
    return new Mtrx(this.map((row, i) => row.map((x, j) => x + other[i][j])));
  }

  get rows() {
    return this.length;
  }

  get cols() {
    return this.length === 0 ? 0 : this[0].length;
  }

  // n > 0 — додати n рядків, заповнених value; n < 0 — видалити |n| рядків з кінця
  changeRows(n, value = 0) {
    assertResizeArgs(n, value);
    if (-n > this.rows) throw new RangeError('Не можна видалити більше рядків, ніж є');
    if (n < 0) {
      this.length += n;
    } else {
      for (let i = 0; i < n; i++) this.push(new Array(this.cols).fill(value));
    }
    return this;
  }

  // n > 0 — додати n стовпців, заповнених value; n < 0 — видалити |n| стовпців з кінця
  changeCols(n, value = 0) {
    assertResizeArgs(n, value);
    if (-n >= this.cols) throw new RangeError('Матриця повинна мати хоча б один стовпець');
    for (const row of this) {
      if (n < 0) row.length += n;
      else row.push(...new Array(n).fill(value));
    }
    return this;
  }

  get(i, j) {
    assertIndex(this, i, j);
    return this[i][j];
  }

  set(i, j, value) {
    assertIndex(this, i, j);
    if (typeof value !== 'number') throw new TypeError('Елемент має бути числом');
    this[i][j] = value;
    return this;
  }

  // Елементарне перетворення: рядок i += d * рядок j
  mullAdd(i, j, d) {
    assertIndex(this, i, 0);
    assertIndex(this, j, 0);
    this[i] = this[i].map((x, k) => x + d * this[j][k]);
    return this;
  }

  swapRows(i, j) {
    assertIndex(this, i, 0);
    assertIndex(this, j, 0);
    [this[i], this[j]] = [this[j], this[i]];
    return this;
  }

  // Міняє рядок i з першим рядком нижче, у якого i-й елемент ненульовий.
  // Повертає false, якщо такого рядка немає.
  swapWithNonzeroRow(i) {
    for (let r = i + 1; r < this.rows; r++) {
      if (!isZero(this[r][i])) {
        this.swapRows(i, r);
        return true;
      }
    }
    return false;
  }

  // Для розширеної матриці СЛАР: чи є рядок (0 ... 0 | t), t ≠ 0 — система несумісна
  existsWrongRow() {
    return this.some(row =>
      row.slice(0, -1).every(isZero) && !isZero(row[row.length - 1]));
  }

  // Чи є повністю нульовий рядок — рівняння залежні, розв'язок не єдиний
  existsZeroRow() {
    return this.some(row => row.every(isZero));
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
