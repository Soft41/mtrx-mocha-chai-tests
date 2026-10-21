// Читання СЛАР з файлу та запис відповіді (аналог read_input / write_in_file з gauss_js).
// Модуль fs передається параметром, щоб у тестах його можна було замінити дублем.

const Mtrx = require('./mtrx');
const { gauss } = require('./gauss');

const NO_SOLUTION = 'no solution';
const WRONG_INPUT = 'wrong input';

const isPositiveInt = s => /^[1-9]\d*$/.test(s);
const isReal = s => /^-?(\d+(\.\d+)?|\.\d+)$/.test(s);

// Формат: перший рядок — n, далі n рядків по n + 1 чисел.
// Повертає розширену матрицю Mtrx або null, якщо вхід некоректний.
function parseInput(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l !== '');
  if (lines.length === 0 || !isPositiveInt(lines[0])) return null;
  const n = Number(lines[0]);
  if (lines.length !== n + 1) return null;
  const rows = lines.slice(1).map(l => l.split(/\s+/));
  if (!rows.every(r => r.length === n + 1 && r.every(isReal))) return null;
  return new Mtrx(rows.map(r => r.map(Number)));
}

// Розв'язки з точністю 7 знаків без хвостових нулів, через пробіл
function formatSolution(solutions) {
  if (solutions === null) return NO_SOLUTION;
  return solutions.map(x => String(parseFloat(x.toFixed(7)))).join(' ');
}

// Порівняння розв'язку з еталоном з точністю digits знаків
function cmpLists(actual, expected, digits = 5) {
  if (actual.length !== expected.length) return false;
  return actual.every((x, i) =>
    parseFloat(x).toFixed(digits) === parseFloat(expected[i]).toFixed(digits));
}

function readGolden(path, fs = require('fs')) {
  return fs.readFileSync(path, 'utf8').trim().split(/\s+/);
}

// Читає систему з inputPath, розв'язує, записує відповідь в outputPath і повертає її
function solveFile(inputPath, outputPath, fs = require('fs')) {
  const m = parseInput(fs.readFileSync(inputPath, 'utf8'));
  const answer = m === null ? WRONG_INPUT : formatSolution(gauss(m));
  fs.writeFileSync(outputPath, answer);
  return answer;
}

module.exports = {
  parseInput, formatSolution, cmpLists, readGolden, solveFile, NO_SOLUTION, WRONG_INPUT,
};
