// ---------------------------------------------------------------------------
// calc.js - the math. No screen code here, so it is easy to check.
//
//   gas cost   = miles / MPG x gas price
//   kept       = pay - gas cost
//   pay a mile = pay / miles
//
// Green (worth it): the offer pays at least your target per mile
// (default $2.00 a mile) AND you still keep money after gas.
// ---------------------------------------------------------------------------
(function (root) {
  'use strict';

  function num(v) {
    const n = parseFloat(String(v == null ? '' : v).replace(/[$,\s]/g, ''));
    return Number.isFinite(n) ? n : 0;
  }

  function figure(trip, settings) {
    const pay = Math.max(0, num(trip.pay));
    const miles = Math.max(0, num(trip.miles));
    const mpg = num(settings.mpg);
    const price = Math.max(0, num(settings.gasPrice));
    const target = Math.max(0, num(settings.perMile));

    const gas = mpg > 0 ? (miles / mpg) * price : 0;
    const kept = pay - gas;
    const payPerMile = miles > 0 ? pay / miles : null;
    const keptPerMile = miles > 0 ? kept / miles : null;
    const worth = kept > 0 && (payPerMile === null || payPerMile >= target);

    return { pay, miles, gas, kept, payPerMile, keptPerMile, target, worth };
  }

  // Adds up a list of saved trips.
  function total(trips) {
    const t = { count: 0, pay: 0, gas: 0, kept: 0, miles: 0 };
    for (const x of trips) {
      t.count += 1; t.pay += x.pay; t.gas += x.gas; t.kept += x.kept; t.miles += x.miles;
    }
    return t;
  }

  // Start of a day in the phone's own time.
  function dayStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); }

  // Groups trips by day, newest day first: [{ day, trips, total }]
  function byDay(trips) {
    const map = new Map();
    for (const x of trips) {
      const k = dayStart(x.t);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(x);
    }
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([day, list]) => ({ day, trips: list, total: total(list) }));
  }

  function money(n) {
    const sign = n < 0 ? '-' : '';
    return sign + '$' + Math.abs(n).toFixed(2);
  }

  const api = { num, figure, total, byDay, money, dayStart };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(this);
