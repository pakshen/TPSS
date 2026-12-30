import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labUI, globalValue } from './harness.mjs';

const D = globalValue('dynamics910');
const { abs, cos, sin, sqrt, PI } = Math;
const g = 9.81;
function near(value, expected, context = '', tol = 1e-8) {
  const limit = tol * Math.max(1, abs(expected));
  assert.ok(
    abs(value - expected) <= limit,
    `${context}: observed ${value}, expected ${expected} (limit ${limit})`,
  );
}
function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32;
}
function set(ui, key, value) {
  ui.set(key, value);
  ui.onchange(key, value);
}
function mode(id, m) {
  const ui = labUI(id);
  set(ui, 'mode', m);
  return ui;
}

test('09A–C · coasting, weighted falls and oblique flight end at physical instants', () => {
  const rand = random(3901),
    coast = mode(9, 'coast');
  set(coast, 'vel', -3);
  set(coast, 'seek', 50);
  assert.deepEqual(coast.module.snapshot().state, [-6, -3]);
  for (const mass of [0.5, 1, 2, 4]) {
    set(coast, 'm', mass);
    set(coast, 'seek', 50);
    coast.module.draw();
    near(parseFloat(coast.data[3][1]), -3 * mass);
    near(coast.module.snapshot().state[0], -6);
  }
  const fall = mode(9, 'drop');
  set(fall, 'seek', 50);
  fall.module.draw();
  near(parseFloat(fall.data[2][1]), 2 * g * 19.62 * 0.75, 'potential A', 0.00002);
  near(parseFloat(fall.data[3][1]), 4 * g * 19.62 * 0.75, 'potential B', 0.00002);
  set(fall, 'seek', 100);
  const { T, state } = fall.module.snapshot();
  near(T, 2);
  near(state.y, 0);
  near(state.vy, -19.62);
  for (const u of [0, 6, 9]) near(D.flight(19.62, u, 0).state(2).x, 2 * u);
  let worst = 0;
  for (let k = 0; k < 300; k++) {
    const H = 0.5 + rand() * 29.5,
      u = 14 * rand(),
      v = 18 * rand() - 6,
      o = D.flight(H, u, v);
    const initial = g * H + (u * u + v * v) / 2,
      ctx = JSON.stringify({ H, u, v });
    near(o.state(o.T).vy, -sqrt(v * v + 2 * g * H), ctx);
    if (v > 0) near(o.state(v / g).vy, 0, ctx);
    for (let i = 0; i <= 128; i++) {
      const t = (o.T * i) / 128,
        p = o.state(t);
      near(p.x, u * t, ctx);
      near(p.y, H + v * t - (g * t * t) / 2, ctx);
      assert.ok(p.y >= 0, ctx);
      worst = Math.max(worst, abs(g * p.y + p.speed ** 2 / 2 - initial) / initial);
    }
    assert.deepEqual(o.state(o.T + 0.05), o.state(o.T));
  }
  console.log('09 · projectile maximum relative energy error', worst);
  assert.ok(worst < 1e-6);
});

test('09D–E · finite contact, boosts, rotations and shifts preserve momentum and relative motion', () => {
  const base = D.push(1, 2, 6, 0);
  near(-base.state(0).f, -6);
  near(base.state(0).f / 2, 3);
  const rand = random(3902);
  let energy = 0,
    momentum = 0;
  for (let k = 0; k < 150; k++) {
    const m1 = 0.5 + 3.5 * rand(),
      m2 = 0.5 + 3.5 * rand(),
      F = 1 + 9 * rand(),
      V = 8 * rand() - 4;
    const M = m1 + m2,
      mu = (m1 * m2) / M,
      theta = PI * (rand() - 0.5),
      shift = rand() * 2 - 1,
      q0 = 1.6 * rand() - 0.8;
    const push = D.push(m1, m2, F, V),
      pair = D.pair(m1, m2, q0, theta, shift, V);
    const ctx = JSON.stringify({ m1, m2, F, V, theta, shift, q0 });
    near(push.tc, PI / (2 * sqrt((2 * F) / mu)), ctx);
    assert.equal(push.state(push.tc).f, 0);
    assert.equal(push.state(push.tc + 0.001).f, 0);
    const at = push.state(push.tc);
    near(at.x2 - at.x1, 2.5, ctx);
    for (let i = 0; i <= 160; i++) {
      const elapsed = ((push.tc + 0.95) * i) / 160,
        p = push.state(elapsed);
      const d = p.x2 - p.x1 - 2,
        w = sqrt((2 * F) / mu);
      near(d, elapsed < push.tc ? 0.5 * (1 - cos(w * elapsed)) : 0.5 * (1 + w * (elapsed - push.tc)), ctx);
      near(p.f, elapsed >= push.tc ? 0 : F * cos(w * elapsed), ctx);
      const t = (2 * pair.period * i) / 160,
        { A, B, q } = pair.state(t);
      near(q, q0 * cos(sqrt(8 / mu) * t), ctx);
      near(B.x - A.x, (2 + q) * cos(theta), ctx);
      near(B.y - A.y, (2 + q) * sin(theta), ctx);
      near(m1 * A.ax + m2 * B.ax, 0, ctx);
      near(m1 * A.ay + m2 * B.ay, 0, ctx);
      near(m1 * A.ax, 8 * q * cos(theta), ctx);
      near(m1 * A.ay, 8 * q * sin(theta), ctx);
      near((m1 * A.x + m2 * B.x) / M, shift + V * t, ctx);
      near(m1 * A.y + m2 * B.y, 0, ctx);
      momentum = Math.max(
        momentum,
        abs(m1 * p.v1 + m2 * p.v2 - M * V),
        abs(m1 * A.vx + m2 * B.vx - M * V),
        abs(m1 * A.vy + m2 * B.vy),
      );
      const Ep = (m1 * p.v1 ** 2 + m2 * p.v2 ** 2) / 2 + F * Math.max(0, 0.5 - d) ** 2,
        Ep0 = 0.5 * M * V ** 2 + F * 0.25;
      const Ea = 0.5 * m1 * (A.vx ** 2 + A.vy ** 2) + 0.5 * m2 * (B.vx ** 2 + B.vy ** 2) + 4 * q * q,
        Ea0 = 0.5 * M * V ** 2 + 4 * q0 * q0;
      energy = Math.max(energy, abs(Ep - Ep0) / Math.max(1, Ep0), abs(Ea - Ea0) / Math.max(1, Ea0));
    }
  }
  console.log('09 · maximum momentum error (kg·m/s)', momentum, 'normalised energy error', energy);
  assert.ok(momentum < 1e-8 && energy < 1e-6);
});

test('09F–G · period retuning and independent quadrature of nonlinear pendulum periods', () => {
  const hooke = mode(9, 'hooke');
  let snap = () => hooke.module.snapshot();
  near(-hooke.s.k * snap().state[0], -4);
  near((-hooke.s.k * snap().state[0]) / hooke.s.m, -2);
  near(snap().orbit.period, PI);
  set(hooke, 'm', 4);
  near(snap().orbit.period, sqrt(2) * PI);
  set(hooke, 'k', 16);
  near(snap().orbit.period, PI);
  set(hooke, 'x', 0);
  near(snap().state[0], 0);
  near(snap().state[1], 0);
  let discrepancy = 0,
    energy = 0;
  for (const length of [0.25, 0.9, 1, 1.5, 2])
    for (const deg of [0, 1, 10, 14, 30, 60, 75, 85]) {
      const a = (deg * PI) / 180,
        o = D.comparePendulums(a, length),
        m = sin(a / 2) ** 2;
      // K(m) in parameter convention, m = k². Simpson quadrature is independent
      // of the arithmetic-geometric mean used in the standalone program.
      const n = 1024,
        h = PI / (2 * n);
      let sum = 0;
      for (let j = 0; j <= n; j++)
        sum += (j === 0 || j === n ? 1 : j % 2 ? 4 : 2) / sqrt(1 - m * sin(j * h) ** 2);
      const reference = (4 * sqrt(length / g) * sum * h) / 3;
      near(o.period, reference);
      near(o.linear.period, 2 * PI * sqrt(length / g));
      discrepancy = Math.max(discrepancy, abs(o.period - reference));
      if (deg === 0) near(o.forceError, 0);
      if (deg === 10 || deg === 60) {
        near(o.forceError, 100 * (a / sin(a) - 1));
        assert.equal(o.forceError <= 1, deg === 10);
        assert.ok(o.forceError > o.periodError);
      }
      near(o.phaseLead(o.period), 2 * PI * (o.period / o.linear.period - 1));
      const E = g * length * (1 - cos(a));
      for (let i = 0; i <= 300; i++) {
        const [q, v] = o.state((3 * reference * i) / 300);
        energy = Math.max(
          energy,
          abs(g * length * (1 - cos(q)) + 0.5 * length ** 2 * v * v - E) / Math.max(1, E),
        );
      }
    }
  console.log('09 · maximum period difference (s)', discrepancy, 'normalised energy error', energy);
  assert.ok(energy < 1e-6);
});

test('09 · all seven instruments, exact terminal readouts and drag controls', () => {
  for (const m of ['shot', 'drop', 'coast', 'push', 'pair', 'hooke', 'pend']) {
    const ui = mode(9, m);
    for (const progress of [0, 0.25, 0.5, 0.75, 1]) {
      ui.module.pointer(77 + 683 * progress, 315, 'down');
      ui.module.pointer(77, 315, 'up');
      const { t, T } = ui.module.snapshot();
      near(t, T * progress);
      ui.module.draw();
      assert.doesNotMatch(JSON.stringify(ui.data) + ui.explain, /NaN|undefined|Infinity/);
    }
    ui.module.reset();
    ui.module.step(500);
    const { t, T } = ui.module.snapshot();
    assert.equal(t, T);
    assert.equal(ui.playing, false);
    if (m === 'hooke') {
      ui.module.pointer(443, 150, 'down');
      assert.equal(ui.s.x, 0);
    }
    if (m === 'pend') {
      ui.module.pointer(231, 220, 'down');
      assert.equal(ui.s.a, 0);
      ui.module.draw();
    }
  }
});

// Independent fourth-order integration checks branch signs and the physical time
// parametrisation. Energy alone cannot distinguish a trajectory from its reverse.
function reference(q, u, t, accel) {
  const n = 800,
    h = t / n;
  for (let i = 0; i < n; i++) {
    const k1 = u,
      l1 = accel(q),
      k2 = u + (h * l1) / 2,
      l2 = accel(q + (h * k1) / 2);
    const k3 = u + (h * l2) / 2,
      l3 = accel(q + (h * k2) / 2),
      k4 = u + h * l3,
      l4 = accel(q + h * k3);
    q += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    u += (h * (l1 + 2 * l2 + 2 * l3 + l4)) / 6;
  }
  return [q, u];
}
test('10 · analytic orbits match independently integrated equations in both time directions', () => {
  const rand = random(4100);
  let err = 0;
  for (const [name, accel, launch] of [
    ['pend', (q) => -g * sin(q), (x, v) => D.pendulum(x, v, sqrt(g))],
    ['well', (x) => 2 * x * (1 - x * x), (x, v) => D.well(x, v, 1)],
  ]) {
    for (let i = 0; i < 220; i++) {
      const pend = name === 'pend',
        q = (rand() * 2 - 1) * (pend ? PI : 1.6);
      const v =
        i < 20
          ? 0
          : i < 40 && abs(q) < 1.4
            ? (i % 2 ? -1 : 1) * (pend ? 2 * sqrt(g) * cos(q / 2) : sqrt(1 - (1 - q * q) ** 2))
            : (rand() * 2 - 1) * (pend ? 8 : 1.8);
      const t = (i % 2 ? -1 : 1) * 0.8,
        [a, b] = reference(q, v, t, accel),
        [x, u] = launch(q, v).state(t);
      const ctx = JSON.stringify({ name, q, v, t }),
        dx = pend ? D.wrap(x - a) : x - a;
      near(dx, 0, ctx);
      near(u, b, ctx);
      err = Math.max(err, abs(dx), abs(u - b));
    }
  }
  console.log('10 · largest component discrepancy vs RK4', err);
});

test('10 · spring photographs, turns, equilibria, identical periods, scaled unit circle', () => {
  const ui = mode(10, 'spring');
  for (const start of ['left', 'right']) {
    set(ui, 'springStart', start);
    const {
      M,
      state: [q, u],
    } = ui.module.snapshot();
    near(M.pot(q), 0.36);
    near(0.5 * M.mass * u * u, 0.64);
    near(M.acc(q), -1.2);
    near(M.h, 1);
    assert.equal(M.acc(q) * u > 0, start === 'left');
  }
  set(ui, 'springStart', 'release');
  set(ui, 'scaled', true);
  const { M, stepTime } = ui.module.snapshot();
  near(M.amp, 0.5);
  near(M.amp * M.w, 1);
  near(stepTime, PI / 4);
  for (const [q, u] of [
    [0.5, 0],
    [0, -1],
    [-0.5, 0],
    [0, 1],
    [0.5, 0],
  ]) {
    const [a, b] = ui.module.snapshot().state;
    near(a, q);
    near(b, u);
    near((a / M.amp) ** 2 + (b / (M.w * M.amp)) ** 2, 1);
    ui.buttons['+Δt'].onclick();
  }
  set(ui, 'springStart', 'rest');
  assert.equal(ui.module.snapshot().M.scaled, false);
  set(ui, 'springStart', 'moving');
  const moving = ui.module.snapshot();
  near(moving.M.acc(moving.state[0]), 0);
  near(moving.state[1], 1);
  const gravity = mode(10, 'gravity');
  gravity.buttons['At apex'].onclick();
  near(gravity.module.snapshot().state[1], 0);
  near(gravity.module.snapshot().M.acc(0), -g);
});

test('10 · connected components, zero energy, saddle and topology on either side of both separatrices', () => {
  const ui = mode(10, 'well');
  assert.deepEqual(ui.module.regions(0), [
    [-1, -1],
    [1, 1],
  ]);
  assert.equal(ui.module.regions(0.64).length, 2);
  assert.equal(ui.module.regions(1.44).length, 1);
  assert.deepEqual(D.well(0, 0, 1).state(6), [0, 0]);
  for (const x of [-1, 1]) {
    for (const speed of [0.8, 1, 1.2, 1 - 1e-9, 1 + 1e-9]) {
      const o = D.well(x, -x * speed, 1);
      if (speed === 1) assert.equal(o.period, Infinity);
      if (speed > 1) assert.ok(x * o.state(o.period / 2)[0] < 0);
      for (let i = -300; i <= 300; i++) {
        const [a, b] = o.state(i / 50);
        if (speed <= 1) assert.ok(x * a > 0, 'trapped motion crossed ridge');
        near((1 - a * a) ** 2 + b * b, speed ** 2);
      }
      if (speed === 1) assert.ok(abs(o.state(6)[0]) < 0.001);
    }
  }
  const vcrit = 2 * sqrt(g),
    pend = mode(10, 'pend');
  set(pend, 'barrier', 'edge');
  near(pend.s.pendV, vcrit);
  near(pend.module.snapshot().M.h, 2 * g);
  for (const sign of [-1, 1]) {
    const edge = D.pendulum(0, sign * vcrit, sqrt(g));
    assert.equal(edge.period, Infinity);
    assert.ok(abs(edge.state(6)[0]) < PI);
    assert.ok(abs(edge.state(6)[0]) > PI - 1e-6);
    for (const scale of [0.95, 1 - 1e-9, 1 + 1e-9, 1.2]) {
      const o = D.pendulum(0, sign * vcrit * scale, sqrt(g));
      if (scale < 1) {
        assert.ok(abs(o.state(o.period / 4)[0]) < PI);
        near(o.state(o.period / 4)[1], 0);
        continue;
      }
      const before = o.state(o.period / 2 - 1e-6),
        after = o.state(o.period / 2 + 1e-6);
      assert.ok(before[0] * sign > 3.14 && after[0] * sign < -3.14);
      near(before[1], after[1]);
      assert.ok(sign * before[1] > 0);
    }
  }
});

test('10 · launch energy respects capacity, signs, forbidden positions and slider limits', () => {
  const rand = random(4101);
  for (const m of ['spring', 'well', 'pend', 'free', 'gravity']) {
    const ui = mode(10, m);
    for (let i = 0; i < 100; i++) {
      const { M } = ui.module.snapshot();
      const E =
        i === 0 ? M.minLaunch : i === 1 ? M.maxLaunch : M.minLaunch + rand() * (M.maxLaunch - M.minLaunch);
      set(ui, 'launchEnergy', E);
      const z = ui.module.snapshot().M;
      near(z.h, E, JSON.stringify({ m, E, pos: z.q, v: z.v }));
      assert.ok(z.pot(z.q) <= E + 1e-10);
      assert.ok(abs(z.v) <= z.vmax + 1e-10);
    }
    for (const [x, y] of [
      [220, 180],
      [632, 100],
      [632, -80],
      [632, 415],
    ]) {
      ui.module.pointer(x, y, 'down');
      ui.module.pointer(x, y, 'up');
      ui.module.draw();
      const { M } = ui.module.snapshot();
      near(M.h, ui.s.launchEnergy);
      assert.ok(abs(M.v) <= M.vmax);
      assert.doesNotMatch(JSON.stringify(ui.data) + ui.explain, /NaN|undefined|Infinity/);
    }
  }
  const q = mode(10, 'spring');
  set(q, 'launchEnergy', 0.25);
  q.module.draw();
  assert.match(q.explain, /needs more potential/);
  near(q.module.snapshot().M.q, 0.25);
});

test('10 · nine-state clouds across full signed time spans, energy, identity, composition and inverse', () => {
  const rand = random(4102);
  let energy = 0,
    inverse = 0,
    composition = 0,
    identity = 0,
    samples = 0;
  for (const m of ['spring', 'well', 'pend', 'free', 'gravity']) {
    const ui = mode(10, m);
    const cases =
      m === 'well' || m === 'pend'
        ? ['low', 'edge', 'over', 'saddle', 'bottom']
        : m === 'spring'
          ? ['left', 'release', 'rest', 'moving']
          : [null, 0];
    for (const trial of [...cases, ...Array(12).fill('random')]) {
      if (trial === 'random') {
        const { M } = ui.module.snapshot();
        set(ui, m + 'X', M.xmax * (2 * rand() - 1));
        set(ui, m + 'V', M.vmax * (2 * rand() - 1));
        if (m === 'spring') {
          set(ui, 'mass', 0.5 + 3.5 * rand());
          set(ui, 'k', 2 + 14 * rand());
        }
      } else if (m === 'spring') set(ui, 'springStart', trial);
      else if (typeof trial === 'string') set(ui, 'barrier', trial);
      else if (trial === 0) set(ui, m + 'V', 0);
      const { M, O } = ui.module.snapshot();
      const dist = (z, r) =>
        Math.max(abs(M.pen ? D.wrap(z[0] - r[0]) : z[0] - r[0]) / M.X, abs(z[1] - r[1]) / M.Y);
      const E = ([x, u]) => M.pot(x) + (M.mass * u * u) / 2;
      assert.equal(O.length, 9);
      for (const o of O) {
        const ref = [o.q, o.v],
          e0 = E(ref);
        identity = Math.max(identity, dist(o.state(0), ref));
        for (let i = -160; i <= 160; i++) {
          const t = (M.timeMax * i) / 160,
            z = o.state(t);
          energy = Math.max(energy, abs(E(z) - e0) / Math.max(1, abs(e0)));
          samples++;
          if (i % 16 === 0) {
            const split = 0.41 * t;
            const inv = dist(M.orbit(...z).state(-t), ref);
            const cmp = dist(M.orbit(...o.state(split)).state(t - split), z);
            if (!(inv < 1e-5 && cmp < 1e-5)) assert.fail(JSON.stringify({ m, trial, ref, t, z, e0, inv, cmp }));
            inverse = Math.max(inverse, inv);
            composition = Math.max(composition, cmp);
          }
        }
      }
      set(ui, m + 'Time', M.timeMax);
      const actual = Math.max(
        ...O.map((o) => dist(M.orbit(...o.state(M.timeMax)).state(-M.timeMax), o.state(0))),
      );
      assert.equal(ui.module.compose(true), actual);
      ui.module.draw();
      assert.ok(ui.explain.includes(actual.toExponential(3)));
      assert.ok(ui.module.compose(false) < 1e-5);
    }
  }
  console.log('10 · full time domains', { samples, energy, identity, composition, inverse });
  assert.ok(energy < 1e-6 && identity < 1e-8 && composition < 1e-5 && inverse < 1e-5);
});

test('09–10 · replay state retains unrounded time at 24 Hz, 60 Hz and 120 Hz', () => {
  for (const [id, m] of [
    [9, 'pend'],
    [10, 'well'],
  ]) {
    const seen = [];
    for (const fps of [24, 60, 120]) {
      const ui = mode(id, m);
      for (let i = 0; i < fps; i++) ui.module.step(1 / fps);
      const { t, T, state } = ui.module.snapshot();
      near(t, 1);
      if (id === 9) near((ui.s.seek * T) / 100, t);
      else near(ui.s.wellTime, t);
      seen.push(state);
    }
    for (const [x, v] of seen) {
      near(x, seen[0][0]);
      near(v, seen[0][1]);
    }
  }
});
