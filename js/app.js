// ---------------------------------------------------------------------------
// app.js - the screen. Type the pay and miles, see green or red right away,
// tap "Log it" to add the trip to today's total.
// Everything is saved in this browser only (localStorage). Nothing is sent
// anywhere.
// ---------------------------------------------------------------------------
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { figure, total, byDay, money, num, dayStart } = window.Calc;

  const KEY_SETTINGS = 'gasstash.settings';
  const KEY_TRIPS = 'gasstash.trips';
  const DEFAULTS = { mpg: 25, gasPrice: 3.0, perMile: 2 };

  function load(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }

  let settings = Object.assign({}, DEFAULTS, load(KEY_SETTINGS, {}));
  let trips = load(KEY_TRIPS, []);
  if (!Array.isArray(trips)) trips = [];

  // ---------- Settings ----------
  const sFields = { mpg: $('s-mpg'), gasPrice: $('s-gas'), perMile: $('s-mile') };
  function fillSettings() {
    sFields.mpg.value = settings.mpg;
    sFields.gasPrice.value = Number(settings.gasPrice).toFixed(2);
    sFields.perMile.value = Number(settings.perMile).toFixed(2);
  }
  function readSettings() {
    for (const k in sFields) {
      const raw = sFields[k].value.trim();
      settings[k] = raw === '' ? DEFAULTS[k] : Math.max(0, num(raw));
    }
    save(KEY_SETTINGS, settings);
    updateButtonLabel();
    showResult();
  }
  function updateButtonLabel() {
    $('btn-settings').textContent = '⚙ ' + settings.mpg + ' mpg · ' + money(settings.gasPrice) + ' gas';
  }
  function toggleSettings(open) {
    const panel = $('settings');
    const show = open === undefined ? panel.hidden : open;
    panel.hidden = !show;
    $('btn-settings').setAttribute('aria-expanded', String(show));
    if (show) { fillSettings(); panel.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  for (const k in sFields) sFields[k].addEventListener('input', readSettings);
  $('btn-settings').addEventListener('click', () => toggleSettings());
  $('btn-settings-done').addEventListener('click', () => { readSettings(); toggleSettings(false); window.scrollTo(0, 0); });
  $('btn-clear-all').addEventListener('click', () => {
    if (!trips.length) return;
    if (confirm('Delete all ' + trips.length + ' saved trips? This cannot be undone.')) {
      trips = []; save(KEY_TRIPS, trips); render();
    }
  });

  // ---------- The offer you're typing ----------
  const tPay = $('t-pay'), tMiles = $('t-miles');
  function current() { return figure({ pay: tPay.value, miles: tMiles.value }, settings); }
  function ready() { return num(tPay.value) > 0 && num(tMiles.value) > 0; }

  function showResult() {
    const box = $('result');
    if (!ready()) {
      box.className = 'result empty';
      $('r-verdict').textContent = 'Type the pay and miles';
      $('r-kept').textContent = '$0.00';
      $('r-detail').textContent = '';
      $('btn-save').disabled = true;
      return;
    }
    const r = current();
    box.className = 'result ' + (r.worth ? 'good' : 'bad');
    $('r-verdict').textContent = r.worth ? '✔ GOOD' : (r.kept <= 0 ? '✖ YOU LOSE MONEY' : '✖ NOT WORTH IT');
    $('r-kept').textContent = money(r.kept);
    $('r-detail').textContent = money(r.payPerMile) + ' a mile  ·  gas ' + money(r.gas) +
      '  ·  target ' + money(r.target) + '/mi';
    $('btn-save').disabled = false;
  }

  // Miles box next after pay: "Next" on the phone keyboard jumps there.
  tPay.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); tMiles.focus(); } });
  tMiles.addEventListener('keydown', (e) => { if (e.key === 'Enter' && ready()) saveTrip(); });
  [tPay, tMiles].forEach((el) => el.addEventListener('input', showResult));

  function saveTrip() {
    if (!ready()) return;
    const r = current();
    trips.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      t: Date.now(),
      pay: r.pay, miles: r.miles, gas: r.gas, kept: r.kept,
      payPerMile: r.payPerMile, worth: r.worth,
    });
    save(KEY_TRIPS, trips);
    tPay.value = ''; tMiles.value = '';
    showResult();
    render();
    tPay.focus();
  }
  $('btn-save').addEventListener('click', saveTrip);

  // ---------- Today and past days ----------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function tripsWord(n) { return n + (n === 1 ? ' trip' : ' trips'); }
  function miles(n) { return Math.round(n * 10) / 10 + ' mi'; }

  function render() {
    const todayStart = dayStart(Date.now());
    const today = trips.filter((x) => x.t >= todayStart);
    const t = total(today);

    // Big today box
    const box = $('today');
    if (!t.count) {
      box.className = 'today empty';
      $('today-num').textContent = '$0.00';
      $('today-verdict').textContent = 'No trips logged yet';
      $('today-sub').textContent = '';
    } else {
      const up = t.kept > 0;
      box.className = 'today ' + (up ? 'good' : 'bad');
      $('today-num').textContent = money(t.kept);
      $('today-verdict').textContent = up ? 'Making money today' : 'Losing money today';
      $('today-sub').textContent = tripsWord(t.count) + ' · paid ' + money(t.pay) + ' · gas ' + money(t.gas) + ' · ' + miles(t.miles);
    }

    // Today's trips
    const ul = $('trips');
    ul.textContent = '';
    today.slice().reverse().forEach((x) => {
      const c = x.worth ? 'good' : 'bad';
      const li = el('li', 'trip');
      const main = el('div', 'trip-main');
      const time = new Date(x.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      main.append(
        el('div', 'trip-kept ' + c + '-text', 'Kept ' + money(x.kept)),
        el('div', 'muted small', time + ' · paid ' + money(x.pay) + ' · ' + x.miles + ' mi · gas ' + money(x.gas))
      );
      const del = el('button', 'trip-del', '✕');
      del.title = 'Delete this trip'; del.setAttribute('aria-label', 'Delete this trip');
      del.addEventListener('click', () => {
        if (confirm('Delete this trip?')) { trips = trips.filter((y) => y.id !== x.id); save(KEY_TRIPS, trips); render(); }
      });
      li.append(el('span', 'dot ' + c), main, del);
      ul.appendChild(li);
    });

    // Past days (last 30 days that have trips)
    const past = byDay(trips.filter((x) => x.t < todayStart)).slice(0, 30);
    $('past-card').hidden = past.length === 0;
    const days = $('days');
    days.textContent = '';
    past.forEach((d) => {
      const up = d.total.kept > 0;
      const li = el('li', 'day');
      const name = new Date(d.day).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
      const main = el('div', 'trip-main');
      main.append(el('div', '', name), el('div', 'muted small', tripsWord(d.total.count) + ' · ' + miles(d.total.miles) + ' · gas ' + money(d.total.gas)));
      li.append(el('span', 'dot ' + (up ? 'good' : 'bad')), main, el('div', 'day-kept ' + (up ? 'good' : 'bad') + '-text', money(d.total.kept)));
      days.appendChild(li);
    });
  }

  // ---------- Start ----------
  updateButtonLabel();
  showResult();
  render();
  setInterval(render, 60 * 1000); // rolls over to a new day at midnight

  // ---------- Offline / install ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const offer = (w) => {
        $('update-banner').hidden = false;
        $('btn-reload').onclick = () => { w.postMessage('skipWaiting'); };
      };
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w && w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w);
        });
      });
    }).catch(() => {});
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Only reload after "Update now", not on the very first visit.
      if (!$('update-banner').hidden && !reloading) { reloading = true; location.reload(); }
    });
  }
})();
