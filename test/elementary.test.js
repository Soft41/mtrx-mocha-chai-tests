const { expect } = require('chai');
const Mtrx = require('../src/mtrx');

describe('Mtrx: доступ до елементів та елементарні перетворення рядків', function () {
  let m;

  beforeEach(function () {
    m = new Mtrx([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
  });

  describe('get / set', function () {
    it('get(i, j) повертає елемент', function () {
      expect(m.get(1, 2)).to.equal(6);
    });

    it('set(i, j, v) змінює елемент і повертає матрицю', function () {
      expect(m.set(0, 0, -1)).to.equal(m);
      expect(m[0][0]).to.equal(-1);
    });

    it('RangeError для індексу поза межами', function () {
      expect(() => m.get(3, 0)).to.throw(RangeError);
      expect(() => m.set(0, -1, 1)).to.throw(RangeError);
    });

    it('TypeError, якщо set отримує не число', function () {
      expect(() => m.set(0, 0, '1')).to.throw(TypeError);
    });
  });

  describe('mullAdd', function () {
    it('додає до рядка i рядок j, помножений на d', function () {
      m.mullAdd(1, 0, -4);
      expect(m[1]).to.deep.equal([0, -3, -6]);
    });

    it('не змінює інші рядки', function () {
      m.mullAdd(2, 0, 2);
      expect(m[0]).to.deep.equal([1, 2, 3]);
      expect(m[1]).to.deep.equal([4, 5, 6]);
    });
  });

  describe('swapRows / swapWithNonzeroRow', function () {
    it('swapRows міняє рядки місцями', function () {
      m.swapRows(0, 2);
      expect([...m]).to.deep.equal([[7, 8, 9], [4, 5, 6], [1, 2, 3]]);
    });

    it('swapWithNonzeroRow бере ПЕРШИЙ підходящий рядок нижче', function () {
      const z = new Mtrx([[0, 1, 1], [0, 2, 2], [5, 3, 3], [6, 4, 4]]);
      expect(z.swapWithNonzeroRow(0)).to.be.true;
      expect([...z]).to.deep.equal([[5, 3, 3], [0, 2, 2], [0, 1, 1], [6, 4, 4]]);
    });

    it('swapWithNonzeroRow повертає false, якщо рядка немає', function () {
      const z = new Mtrx([[0, 1, 1], [0, 2, 2]]);
      expect(z.swapWithNonzeroRow(0)).to.be.false;
      expect([...z]).to.deep.equal([[0, 1, 1], [0, 2, 2]]);
    });
  });

  describe('existsWrongRow / existsZeroRow (розширена матриця СЛАР)', function () {
    it('рядок (0 0 | 5) — несумісна система', function () {
      const a = new Mtrx([[1, 2, 3], [0, 0, 5]]);
      expect(a.existsWrongRow()).to.be.true;
      expect(a.existsZeroRow()).to.be.false;
    });

    it('рядок (0 0 | 0) — залежні рівняння', function () {
      const a = new Mtrx([[1, 2, 3], [0, 0, 0]]);
      expect(a.existsWrongRow()).to.be.false;
      expect(a.existsZeroRow()).to.be.true;
    });

    it('дуже малі числа (похибка округлення) вважаються нулем', function () {
      const a = new Mtrx([[1, 2, 3], [1e-15, -1e-16, 2e-15]]);
      expect(a.existsZeroRow()).to.be.true;
    });

    it('звичайна трикутна матриця — обидві перевірки false', function () {
      const a = new Mtrx([[2, 1, 5], [0, 3, 6]]);
      expect(a.existsWrongRow()).to.be.false;
      expect(a.existsZeroRow()).to.be.false;
    });
  });
});
