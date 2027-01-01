const test = require('node:test');
const assert = require('node:assert');
const Calc = require('../js/calc.js');

const S = { mpg: 25, gasPrice: 3.0, perMile: 2 };
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.001, `${a} != ${b}`);

test('gas and kept', () => {
  const r = Calc.figure({ pay: 10, miles: 5 }, S);
  close(r.gas, 0.6); close(r.kept, 9.4); close(r.payPerMile, 2); close(r.keptPerMile, 1.88);
  assert.strictEqual(r.worth, true); // exactly $2 a mile counts
});

test('under $2 a mile is red', () => {
  const r = Calc.figure({ pay: 6, miles: 8 }, S);
  assert.ok(r.kept > 0);
  assert.strictEqual(r.worth, false);
});

test('losing money is never worth it', () => {
  const r = Calc.figure({ pay: 2, miles: 20 }, { ...S, perMile: 0 });
  assert.ok(r.kept < 0);
  assert.strictEqual(r.worth, false);
});

test('money text and dollar signs in input', () => {
  assert.strictEqual(Calc.num('$1,234.50'), 1234.5);
  assert.strictEqual(Calc.money(-3.456), '-$3.46');
  assert.strictEqual(Calc.money(12), '$12.00');
});

test('zero MPG means no gas cost (bike)', () => {
  const r = Calc.figure({ pay: 8, miles: 3 }, { ...S, mpg: 0 });
  close(r.gas, 0); close(r.kept, 8);
});

test('days group and total, newest first', () => {
  const a = { ...Calc.figure({ pay: 10, miles: 5 }, S), t: new Date(2027, 0, 1, 10).getTime() };
  const b = { ...Calc.figure({ pay: 7, miles: 4 }, S), t: new Date(2027, 0, 1, 18).getTime() };
  const c = { ...Calc.figure({ pay: 3, miles: 30 }, S), t: new Date(2027, 0, 2, 9).getTime() };
  const days = Calc.byDay([a, b, c]);
  assert.strictEqual(days.length, 2);
  assert.strictEqual(days[0].day, new Date(2027, 0, 2).getTime());
  assert.ok(days[0].total.kept < 0); // lost money on Jan 2
  assert.strictEqual(days[1].total.count, 2);
  close(days[1].total.kept, a.kept + b.kept);
});
