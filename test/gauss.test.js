const chai = require('chai');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const Mtrx = require('../src/mtrx');
const { gauss, gaussForward, gaussBackward } = require('../src/gauss');

chai.use(sinonChai);
const { expect } = chai;

describe('Метод Гауса з тестовими дублями Mtrx', function () {
  afterEach(function () {
    sinon.restore();
  });

  describe('gaussForward', function () {
    it('Mock: викликає mullAdd з правильним множником для кожного рядка', function () {
      // 2x + y = 5, 4x + 3y = 11, 6x + y = 7
      const m = new Mtrx([[2, 1, 0, 5], [4, 3, 0, 11], [6, 1, 1, 7]]);
      const mock = sinon.mock(m);
      // mullAdd замінено на mock, тому матриця не змінюється
      // і на кроці j = 1 множник рахується з вихідних значень
      mock.expects('mullAdd').withExactArgs(1, 0, -2).once();
      mock.expects('mullAdd').withExactArgs(2, 0, -3).once();
      mock.expects('mullAdd').withExactArgs(2, 1, -1 / 3).once();
      mock.expects('swapWithNonzeroRow').never();

      gaussForward(m);

      mock.verify();
    });

    it('Spy: при нульовому ведучому елементі викликає swapWithNonzeroRow', function () {
      const m = new Mtrx([[0, 1, 2], [3, 1, 4]]);
      const swap = sinon.spy(m, 'swapWithNonzeroRow');
      const mullAdd = sinon.spy(m, 'mullAdd');

      gaussForward(m);

      expect(swap).to.have.been.calledOnceWithExactly(0);
      expect(mullAdd).to.have.been.calledAfter(swap);
      expect([...m]).to.deep.equal([[3, 1, 4], [0, 1, 2]]);
    });

    it('Stub: якщо рядка для обміну немає, стовпець пропускається', function () {
      const m = new Mtrx([[0, 1, 2], [0, 2, 3]]);
      sinon.stub(m, 'swapWithNonzeroRow').returns(false);
      const mullAdd = sinon.spy(m, 'mullAdd');

      gaussForward(m);

      expect(m.swapWithNonzeroRow).to.have.been.calledOnceWith(0);
      expect(mullAdd).to.not.have.been.called;
    });
  });

  describe('gaussBackward', function () {
    it('Stub: розв\'язує трикутну систему, читаючи елементи лише через get', function () {
      // x + 2y = 8, 4y = 12  =>  y = 3, x = 2
      const m = sinon.createStubInstance(Mtrx);
      Object.defineProperty(m, 'rows', { value: 2 });
      m.get.withArgs(0, 0).returns(1);
      m.get.withArgs(0, 1).returns(2);
      m.get.withArgs(0, 2).returns(8);
      m.get.withArgs(1, 1).returns(4);
      m.get.withArgs(1, 2).returns(12);

      expect(gaussBackward(m)).to.deep.equal([2, 3]);
      expect(m.set).to.not.have.been.called;
      expect(m.mullAdd).to.not.have.been.called;
    });
  });

  describe('gauss', function () {
    it('Stub: повертає null, якщо після прямого ходу є рядок (0 ... 0 | t)', function () {
      const m = new Mtrx([[1, 1, 2], [2, 3, 5]]);
      sinon.stub(m, 'existsWrongRow').returns(true);
      const get = sinon.spy(m, 'get');

      expect(gauss(m)).to.be.null;
      expect(m.existsWrongRow).to.have.been.calledOnce;
      // зворотний хід не виконувався: останній виклик get був до перевірки рядків
      expect(get.lastCall.calledBefore(m.existsWrongRow.firstCall)).to.be.true;
    });

    it('Stub: повертає null, якщо є нульовий рядок', function () {
      const m = new Mtrx([[1, 1, 2], [2, 3, 5]]);
      sinon.stub(m, 'existsZeroRow').returns(true);
      expect(gauss(m)).to.be.null;
    });

    it('Mock: перевірки рядків виконуються рівно один раз після прямого ходу', function () {
      const m = new Mtrx([[2, 1, 5], [4, 3, 11]]);
      const mock = sinon.mock(m);
      mock.expects('existsWrongRow').once().returns(false);
      mock.expects('existsZeroRow').once().returns(false);

      expect(gauss(m)).to.deep.equal([2, 1]);
      mock.verify();
    });

    it('без дублів: справжня Mtrx 3x3', function () {
      // x + y + z = 6, 2y + 5z = -4, 2x + 5y - z = 27
      const m = new Mtrx([[1, 1, 1, 6], [0, 2, 5, -4], [2, 5, -1, 27]]);
      const [x, y, z] = gauss(m);
      expect(x).to.be.closeTo(5, 1e-9);
      expect(y).to.be.closeTo(3, 1e-9);
      expect(z).to.be.closeTo(-2, 1e-9);
    });

    it('без дублів: несумісна система -> null', function () {
      expect(gauss(new Mtrx([[1, 1, 2], [1, 1, 3]]))).to.be.null;
    });

    it('без дублів: залежні рівняння -> null', function () {
      expect(gauss(new Mtrx([[1, 2, 3], [2, 4, 6]]))).to.be.null;
    });

    it('без дублів: нульовий стовпець -> null', function () {
      expect(gauss(new Mtrx([[0, 1, 1], [0, 2, 2]]))).to.be.null;
    });

    it('RangeError, якщо матриця не n x (n + 1)', function () {
      expect(() => gauss(new Mtrx([[1, 2], [3, 4]]))).to.throw(RangeError);
    });
  });
});
