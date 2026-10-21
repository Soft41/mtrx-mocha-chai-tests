// Розв'язання СЛАР методом Гауса.
// За основу взято https://github.com/LiannaAsatryan/gauss_js, переписано на клас Mtrx.
// Функції працюють з розширеною матрицею n x (n + 1) і змінюють її на місці.

const EPS = 1e-10;

// Прямий хід: зводить матрицю до верхньотрикутного вигляду
function gaussForward(m) {
  for (let j = 0; j < m.rows - 1; j++) {
    if (Math.abs(m.get(j, j)) < EPS && !m.swapWithNonzeroRow(j)) {
      continue; // у стовпці нижче лише нулі — нічого виключати
    }
    for (let i = j + 1; i < m.rows; i++) {
      const d = -m.get(i, j) / m.get(j, j);
      m.mullAdd(i, j, d);
    }
  }
  return m;
}

// Зворотний хід: знаходить розв'язки з верхньотрикутної матриці
function gaussBackward(m) {
  const n = m.rows;
  const solutions = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = 0;
    for (let j = i + 1; j < n; j++) sum += m.get(i, j) * solutions[j];
    solutions[i] = (m.get(i, n) - sum) / m.get(i, i);
  }
  return solutions;
}

function hasZeroPivot(m) {
  for (let i = 0; i < m.rows; i++) {
    if (Math.abs(m.get(i, i)) < EPS) return true;
  }
  return false;
}

// Повертає масив розв'язків або null, якщо система несумісна чи не має єдиного розв'язку
function gauss(m) {
  if (m.cols !== m.rows + 1) {
    throw new RangeError('Очікується розширена матриця розміру n x (n + 1)');
  }
  gaussForward(m);
  if (m.existsWrongRow() || m.existsZeroRow() || hasZeroPivot(m)) {
    return null;
  }
  return gaussBackward(m);
}

module.exports = { gauss, gaussForward, gaussBackward };
