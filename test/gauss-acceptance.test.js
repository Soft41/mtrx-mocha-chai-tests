const { expect } = require('chai');
const fs = require('fs');
const os = require('os');
const path = require('path');
const io = require('../src/gauss-io');

// Приймальний тест: уся система разом, без дублів —
// справжні файли input.txt / golden.txt з репозиторію gauss_js
describe('Приймальний тест: розв\'язання СЛАР з файлу', function () {
  const dataDir = path.join(__dirname, '..', 'data');
  let outDir;

  before(function () {
    outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gauss-'));
  });

  after(function () {
    fs.rmSync(outDir, { recursive: true, force: true });
  });

  it('розв\'язок системи 5x5 з input.txt збігається з golden.txt', function () {
    const outPath = path.join(outDir, 'output.txt');

    io.solveFile(path.join(dataDir, 'input.txt'), outPath);

    const output = fs.readFileSync(outPath, 'utf8').split(' ');
    const golden = io.readGolden(path.join(dataDir, 'golden.txt'));
    expect(io.cmpLists(output, golden)).to.be.true;
  });
});
