const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const fs = require('fs');
const Mtrx = require('../src/mtrx');
const io = require('../src/gauss-io');

chai.use(sinonChai);
const { expect } = chai;

// Fake: робоча, але спрощена файлова система в пам'яті
class FakeFs {
  constructor(files = {}) {
    this.files = { ...files };
  }

  readFileSync(path) {
    if (!(path in this.files)) {
      const err = new Error(`ENOENT: no such file '${path}'`);
      err.code = 'ENOENT';
      throw err;
    }
    return this.files[path];
  }

  writeFileSync(path, data) {
    this.files[path] = String(data);
  }
}

describe('Введення / виведення СЛАР з тестовими дублями fs', function () {
  afterEach(function () {
    sinon.restore();
  });

  describe('parseInput', function () {
    it('будує розширену матрицю n x (n + 1)', function () {
      const m = io.parseInput('2\n2 1 5\n4 3 11\n');
      expect(m).to.be.an.instanceof(Mtrx);
      expect([...m]).to.deep.equal([[2, 1, 5], [4, 3, 11]]);
    });

    it('приймає дробові, від\'ємні числа та переводи рядків Windows', function () {
      const m = io.parseInput('1\r\n-0.5 .25\r\n');
      expect([...m]).to.deep.equal([[-0.5, 0.25]]);
    });

    const bad = [
      ['порожній файл', ''],
      ['розмір — не число', 'a\n1 2\n'],
      ['розмір 0', '0\n'],
      ['мало рядків', '2\n1 2 3\n'],
      ['мало чисел у рядку', '2\n1 2 3\n4 5\n'],
      ['літера замість числа', '1\n1 x\n'],
      ['дві крапки', '1\n1.2.3 4\n'],
    ];
    bad.forEach(([name, text]) => {
      it(`null: ${name}`, function () {
        expect(io.parseInput(text)).to.be.null;
      });
    });
  });

  describe('formatSolution / cmpLists', function () {
    it('округлює до 7 знаків і прибирає хвостові нулі', function () {
      expect(io.formatSolution([4.5, 1 / 3, -2])).to.equal('4.5 0.3333333 -2');
    });

    it('null -> "no solution"', function () {
      expect(io.formatSolution(null)).to.equal(io.NO_SOLUTION);
    });

    it('cmpLists порівнює з точністю 5 знаків', function () {
      expect(io.cmpLists(['0.3333333'], ['0.33333'])).to.be.true;
      expect(io.cmpLists(['0.3334'], ['0.3333'])).to.be.false;
      expect(io.cmpLists(['1'], ['1', '2'])).to.be.false;
    });
  });

  describe('solveFile', function () {
    it('Fake: читає систему і записує розв\'язок у фейкову ФС', function () {
      const fakeFs = new FakeFs({ 'in.txt': '2\n2 1 5\n4 3 11\n' });

      const answer = io.solveFile('in.txt', 'out.txt', fakeFs);

      expect(answer).to.equal('2 1');
      expect(fakeFs.files['out.txt']).to.equal('2 1');
    });

    it('Fake: некоректний вхід -> "wrong input"', function () {
      const fakeFs = new FakeFs({ 'in.txt': '2\n1 2\n' });
      io.solveFile('in.txt', 'out.txt', fakeFs);
      expect(fakeFs.files['out.txt']).to.equal(io.WRONG_INPUT);
    });

    it('Fake: відсутній файл -> помилка ENOENT пробрасується', function () {
      expect(() => io.solveFile('nope.txt', 'out.txt', new FakeFs()))
        .to.throw(Error).with.property('code', 'ENOENT');
    });

    it('Stub: справжній fs.readFileSync повертає заздалегідь задані дані', function () {
      sinon.stub(fs, 'readFileSync').withArgs('in.txt', 'utf8').returns('1\n2 8\n');
      const write = sinon.stub(fs, 'writeFileSync'); // нічого не пишемо на диск

      expect(io.solveFile('in.txt', 'out.txt')).to.equal('4');
      expect(write).to.have.been.calledOnceWithExactly('out.txt', '4');
    });

    it('Mock: несумісна система -> рівно один запис "no solution"', function () {
      const fakeFs = { readFileSync: () => '2\n1 1 2\n1 1 3\n', writeFileSync() {} };
      const mock = sinon.mock(fakeFs);
      mock.expects('writeFileSync').once().withExactArgs('out.txt', io.NO_SOLUTION);

      io.solveFile('in.txt', 'out.txt', fakeFs);

      mock.verify();
    });

    it('Stub: readGolden розбирає еталонні значення', function () {
      const fakeFs = { readFileSync: sinon.stub().returns(' 4.5 0.25\n') };
      expect(io.readGolden('golden.txt', fakeFs)).to.deep.equal(['4.5', '0.25']);
      expect(fakeFs.readFileSync).to.have.been.calledOnceWith('golden.txt');
    });
  });
});
