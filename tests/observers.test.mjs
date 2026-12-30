import test from 'node:test';
import assert from 'node:assert/strict';
import { globalValue, labUI } from './harness.mjs';

const { records, drop, disc, hitTarget, probe, toPlatform } = globalValue('galMotion');
const { I, apply, mul, compose, inv, diagnose } = globalValue('galGroup');
const op = globalValue('galOp');
function seeded(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + ((max - min) * seed) / 2 ** 32;
  };
}
function recorder(t) {
  let maximum = 0,
    checks = 0;
  t.after(() => t.diagnostic(checks + ' comparisons, maximum absolute difference ' + maximum.toExponential(3)));
  return function near(got, expected, s, tolerance = 1e-8) {
    if (Array.isArray(got)) {
      assert.equal(got.length, expected.length);
      got.forEach((item, i) => near(item, expected[i], s, tolerance));
      return;
    }
    const error = Math.abs(got - expected);
    if (!(error <= tolerance)) assert.fail(JSON.stringify({ got, expected, s }));
    maximum = Math.max(maximum, error);
    checks++;
  };
}

test('04 · stationary taps, simultaneous ends and rear lamp, signed velocities and independent clocks', (t) => {
  const near = recorder(t),
    random = seeded(0x040404);
  const ui = labUI(4),
    standard = { ...ui.s };
  for (const watch of [0, 7]) {
    const { A, B } = records({ ...standard, watch });
    near([A.x, B.x, A.xi, B.xi, A.t, B.t, A.prime, B.prime], [6, 36, 6, 6, 12, 15, watch, watch + 3], {
      watch,
    });
  }
  for (const [mode, V, dt, dx, dxPrime] of [
    ['tap', -10, 3, -30, 0],
    ['rear', 5, 2, 10, 0],
    ['ends', 15, 0, 12, 12],
  ]) {
    ui.set('mode', mode);
    ui.onchange('mode');
    ui.set('V', V);
    const events = records(ui.s);
    near([events.dt, events.dx, events.dxPrime], [dt, dx, dxPrime], ui.s);
    ui.module.draw();
    near(
      ui.data.slice(0, 3).map((pair) => parseFloat(pair[1])),
      [dt, dx, dxPrime],
      ui.s,
    );
    ui.module.pointer(402, 444, 'down');
    ui.module.pointer(402, 444, 'up');
    near(ui.s.prog, 50, ui.s);
    assert.equal(records(ui.s).A.occurred, mode !== 'ends');
    assert.equal(records(ui.s).B.occurred, false);
    ui.module.step(10);
    assert.equal(ui.s.prog, 100);
  }
  for (const mode of ['tap', 'rear', 'ends'])
    for (let i = 0; i < 400; i++) {
      const s = {
        mode,
        X: random(-10, 10),
        V: random(-15, 15),
        gap: random(1, 5),
        station: random(0, 30),
        watch: random(0, 20),
        prog: random(0, 100),
      };
      const { A, B, dt, dx, dxPrime, elapsed } = records(s);
      const interval = mode === 'ends' ? 0 : s.gap;
      near([B.t - A.t, B.prime - A.prime, dt], [interval, interval, interval], s);
      near([A.x, B.x], [s.X + s.V * (s.gap - interval) + A.xi, s.X + s.V * s.gap + B.xi], s);
      near(dx, dxPrime + s.V * interval, s);
      near(elapsed, (s.prog * s.gap) / 100, s);
      const alternate = records({ ...s, V: -s.V, station: s.watch, watch: s.station });
      near([alternate.dx, alternate.dt], [dxPrime - s.V * interval, interval], s);
    }
  ui.buttons['Zero both clocks'].onclick();
  assert.equal(ui.s.station + ui.s.watch, 0);
});

test('05 · ship catches, speed independence, braking through stop, tangent and rotating axes', (t) => {
  const near = recorder(t),
    random = seeded(0xcab1);
  const ui = labUI(5);
  const bottle = drop(ui.s);
  near([bottle.H, bottle.advance, bottle.remaining], [1.22625, 2, 0], ui.s);
  for (const speed of [0, 4, 12])
    for (const offset of [-0.12, 0.12, 0.1200001, -0.15, 0, 0.35]) {
      const shot = drop({ ...ui.s, cup: offset, speed });
      near(shot.advance, speed * 0.5, { speed, offset });
      assert.equal(shot.caught, Math.abs(offset) <= 0.12);
    }
  ui.module.pointer(670, 315, 'down');
  ui.module.pointer(670, 315, 'up');
  near(ui.s.cup, 0.25, ui.s);
  ui.set('mode', 'brake');
  ui.onchange('mode');
  const end = disc(ui.s, 1);
  near([end.disc, end.x, end.a, end.train, end.rel], [10, 9, 1, 8, 2], ui.s);
  for (const target of [0.95, 1, 1.05, 0.9499999, 1.050001])
    assert.equal(hitTarget({ ...ui.s, target }), target >= 0.95 && target <= 1.05);
  ui.module.pointer(683, 227, 'down');
  ui.module.pointer(683, 227, 'up');
  near(ui.s.target, 1, ui.s);
  for (const speed of [0, 0.5, 2, 10])
    for (const mode of ['steady', 'brake', 'curve']) {
      const s = { ...ui.s, mode, speed };
      for (const time of [0, 0.5, 1]) {
        const z = disc(s, time);
        if (!speed || !time || mode === 'steady') near([z.rel, z.a, z.b, z.angle], [0, 0, 0, 0], { s, time });
      }
    }
  for (let i = 0; i < 1000; i++) {
    const s = {
      mode: 'brake',
      speed: random(0, 12),
      brake: random(0.5, 4),
      radius: random(10, 60),
      duration: random(0.3, 0.8),
      p: random(0, 100),
    };
    const time = s.p / 100,
      d = drop(s);
    near(
      [d.H, d.remaining, d.advance],
      [4.905 * s.duration ** 2, 4.905 * s.duration ** 2 * (1 - time ** 2), s.speed * s.duration * time],
      s,
    );
    const m = disc(s, time),
      speed = Math.max(0, s.speed - s.brake * time);
    assert.ok(m.train >= 0, JSON.stringify(s));
    near(
      [m.train, m.x, m.a, m.rel],
      [speed, (s.speed ** 2 - speed ** 2) / (2 * s.brake), s.speed * time - m.x, s.speed - speed],
      s,
    );
    s.mode = 'curve';
    const bend = disc(s, time),
      theta = (s.speed * time) / s.radius;
    // Independently differentiate the closed expressions in body coordinates.
    near(
      [bend.a, bend.b, bend.rel],
      [
        s.radius * (theta * Math.cos(theta) - Math.sin(theta)),
        s.radius * (1 - Math.cos(theta) - theta * Math.sin(theta)),
        s.speed * theta,
      ],
      s,
    );
    near(
      [
        bend.x + bend.a * Math.cos(theta) - bend.b * Math.sin(theta),
        bend.y + bend.a * Math.sin(theta) + bend.b * Math.cos(theta),
      ],
      [s.speed * time, 0],
      s,
    );
  }
  const stopped = { ...ui.s, speed: 0.5, brake: 4 };
  near([disc(stopped, 0.125).x, disc(stopped, 1).x, disc(stopped, 1).train], [0.03125, 0.03125, 0], stopped);
});

test('06 · simultaneous rulers, delayed events, passive round trips and coasting', (t) => {
  const near = recorder(t),
    random = seeded(0x060606);
  const ui = labUI(6);
  const { rear, front, event, prime } = probe(ui.s);
  near(
    [rear, front, event.x, prime.x, event.v, prime.v, event.a, prime.a],
    [25, 37, 14, -11, 8, -2, 1, 1],
    ui.s,
  );
  ui.buttons['Delay front 0.5 s'].onclick();
  ui.set('tau', 1);
  near([probe(ui.s).separation, probe(ui.s).prime.t], [17, 1], ui.s);
  ui.buttons['Synchronise marks'].onclick();
  near(probe(ui.s).separation, 12, ui.s);
  ui.set('V', 8);
  near([probe(ui.s).prime.v, probe(ui.s).prime.a], [0, 1], ui.s);
  ui.buttons['Coast together'].onclick();
  near([probe(ui.s, 4).prime.x, probe(ui.s, 4).prime.v, probe(ui.s, 4).prime.a], [-5, 0, 0], ui.s);
  for (let i = 0; i < 1200; i++) {
    const s = {
      V: i % 7 ? random(-12, 12) : 0,
      b: random(-10, 15),
      tau: random(-3, 3),
      t: random(0, 4),
      a: i % 5 ? random(-4, 4) : 0,
      u: random(-12, 15),
      lag: random(),
    };
    const { event, prime, separation } = probe(s);
    near(separation, 12 + s.V * s.lag, s);
    near(probe({ ...s, lag: 0 }).separation, 12, s);
    near(
      [prime.x, prime.t, prime.v, prime.a],
      [(s.u - s.V) * s.t + 0.5 * s.a * s.t * s.t - s.b, s.t - s.tau, s.u + s.a * s.t - s.V, event.a],
      s,
    );
    const restored = toPlatform(s, prime);
    for (const k of ['x', 't', 'v', 'a']) near(restored[k], event[k], s);
    const retimed = probe({ ...s, tau: s.tau + 1 }).prime;
    near([retimed.x, retimed.t, retimed.v, retimed.a], [prime.x, prime.t - 1, prime.v, prime.a], s);
  }
});

test('07 · order, conjugation, explicit six-move inverse and complete-map equality', (t) => {
  const near = recorder(t),
    ui = labUI(7);
  const p = [0, 0, 0, 1, 1],
    q = [5, 0, 0, 3, 1];
  near(apply(ui.module.product(), p), [9, 0, 0, 3, 1], ui.s);
  ui.buttons['Swap first two'].onclick();
  near(apply(ui.module.product(), p), [3, 0, 0, 3, 1], ui.s);
  ui.set('scene', 'restore');
  ui.onchange('scene');
  const A = ui.module.product();
  near(apply(A, q), [18, 0, 0, 5, 1], ui.s);
  for (const [kind, k] of [
    ['shift', -2],
    ['east', -4],
    ['boost', -3],
  ]) {
    ui.set('op', kind);
    ui.set('n', k);
    ui.buttons['Add move'].onclick();
  }
  near(ui.module.product(), I(), ui.s);
  ui.module.draw();
  assert.match(ui.explain, /Identity reached/);
  ui.buttons['Add move'].onclick();
  near(ui.module.product(), I(), ui.s);
  ui.set('scene', 'square');
  ui.onchange('scene');
  near(ui.module.product(), inv(op('left')), ui.s);
  ui.buttons['Invert sequence'].onclick();
  near(ui.module.product(), op('left'), ui.s);
  ui.set('scene', 'commute');
  ui.onchange('scene');
  const before = ui.module.product();
  ui.buttons['Swap first two'].onclick();
  near(ui.module.product(), before, ui.s);
  ui.buttons.Clear.onclick();
  near(ui.module.product(), I(), ui.s);
});

test('07 · 2,048 seeded sequences with 0–6 moves, both inverses, orthogonality, associativity and simultaneous distance', (t) => {
  const near = recorder(t),
    random = seeded(0x47414c);
  const names = ['left', 'mirror', 'identity', 'shift', 'boost', 'east', 'north'];
  function direct([x, y, z, t, h], { kind, k }) {
    switch (kind) {
      case 'left':
        return [-y, x, z, t, h];
      case 'mirror':
        return [-x, y, z, t, h];
      case 'shift':
        return [x, y, z, t + k, h];
      case 'boost':
        return [x + k * t, y, z, t, h];
      case 'east':
        return [x + k, y, z, t, h];
      case 'north':
        return [x, y + k, z, t, h];
      default:
        return [x, y, z, t, h];
    }
  }
  let commute = 0,
    differ = 0;
  for (let sequence = 0; sequence < 2048; sequence++) {
    const moves = Array.from({ length: sequence % 7 }, () => ({
      kind: names[Math.floor(random(0, names.length))],
      k: Math.floor(random(-5, 6)),
    }));
    const p = [random(-5, 5), random(-5, 5), random(-3, 3), random(-3, 6), 1];
    const s = { sequence, moves, p };
    const matrices = moves.map((m) => op(m.kind, m.k)),
      A = compose(matrices),
      B = inv(A);
    const f = [p[0] + 2, p[1] + 1, p[2], p[3], 1],
      q = apply(A, p),
      g = apply(A, f);
    near(q, moves.reduce(direct, p), s);
    near([g[3] - q[3], Math.hypot(g[0] - q[0], g[1] - q[1]), q[2]], [0, Math.sqrt(5), p[2]], s);
    near(mul(A, B), I(), s);
    near(mul(B, A), I(), s);
    near(apply(B, q), p, s);
    near(B, compose([...matrices].reverse().map(inv)), s);
    const report = diagnose(matrices);
    near([report.orthogonal, report.regrouping, report.inverseLeft, report.inverseRight], [0, 0, 0, 0], s, 0);
    if (matrices.length >= 2) {
      const [a, b, ...tail] = matrices;
      const T = compose(tail);
      near(mul(T, mul(b, a)), mul(mul(T, b), a), s, 0);
      if (JSON.stringify(mul(a, b)) === JSON.stringify(mul(b, a))) commute++;
      else differ++;
    }
  }
  assert.ok(commute > 0 && differ > 0);
  t.diagnostic(commute + ' commuting and ' + differ + ' noncommuting first pairs');
});

test('05 · hidden trials withhold the ground transcript and keep feedback when revealed', (t) => {
  const labels = globalValue('diagramLabels');
  const ui = labUI(5);
  let question;
  ui.quiz = (...args) => {
    question = args;
  };
  for (const [choice, mode] of ['steady', 'brake', 'curve'].entries()) {
    const random = t.mock.method(Math, 'random', () => (choice + 0.1) / 3);
    ui.buttons['Mystery trial'].onclick();
    random.mock.restore();
    assert.equal(ui.s.mode, mode);
    assert.equal(question[2], choice);
    const classification = question;
    assert.ok(ui.controls.mode.hidden && ui.controls.speed.hidden);
    ui.module.step(4);
    labels.length = 0;
    ui.module.draw();
    assert.doesNotMatch(labels.join(' '), /Ground speeds|Accelerating frame|Inertial at this instant/);
    assert.deepEqual(
      ui.data.map(([key]) => key),
      ['Table forward', 'Table left'],
    );
    ui.set('hide', false);
    ui.onchange('hide');
    labels.length = 0;
    ui.module.draw();
    assert.match(labels.join(' '), /Ground speeds/);
    assert.equal(question, classification);
    assert.ok(!ui.controls.mode.hidden && !ui.controls.speed.hidden);
  }
});

test('04–06 · midpoint, endpoint and intermediate display precision follows the replay state', () => {
  const random = seeded(0x4611);
  function display(ui, expected) {
    const values = ui.data.map(([, text]) => parseFloat(text));
    assert.equal(values.length, expected.length);
    values.forEach((value, i) => {
      const [target, precision = 2] = expected[i];
      if (Math.abs(value - target) <= 0.5 * 10 ** -precision + 1e-12) return;
      assert.fail(JSON.stringify({ state: ui.s, value, target, precision }));
    });
  }
  const labels = globalValue('diagramLabels');
  for (const id of [4, 5, 6]) {
    const ui = labUI(id);
    for (const progress of [0, 0.5, 1, ...Array.from({ length: 12 }, () => random())]) {
      if (id === 4)
        for (const mode of ['tap', 'ends', 'rear']) {
          ui.set('mode', mode);
          ui.onchange('mode');
          ui.set('prog', 100 * progress);
          labels.length = 0;
          ui.module.draw();
          const z = records(ui.s);
          if (z.B.occurred) display(ui, [[z.dt], [z.dx], [z.dxPrime], [ui.s.station - ui.s.watch]]);
          else assert.equal(ui.data[0][1], '…');
        }
      if (id === 5)
        for (const mode of ['drop', 'steady', 'brake', 'curve']) {
          ui.set('mode', mode);
          ui.onchange('mode');
          ui.set('p', 100 * progress);
          labels.length = 0;
          ui.module.draw();
          if (mode === 'drop') {
            const z = drop(ui.s);
            display(ui, [[z.advance], [z.advance], [0], [z.remaining, 3]]);
          } else {
            const z = disc(ui.s, progress);
            display(ui, [[z.disc], [z.a], [z.b], [(z.angle * 180) / Math.PI, 1]]);
          }
        }
      if (id === 6) {
        ui.set('t', 4 * progress);
        ui.set('lag', random());
        const { prime, separation } = probe(ui.s);
        labels.length = 0;
        ui.module.draw();
        display(ui, [[prime.x], [prime.v], [prime.a], [separation]]);
      }
    }
  }
});
