import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labUI } from './harness.mjs';

const { PI, abs, hypot, atan, atanh, asin, sin, cos, tan, sqrt } = Math;
const rad = PI / 180;
function close(actual, expected, context = '') {
  assert.ok(
    Number.isFinite(actual) && abs(actual - expected) <= 1e-8 * Math.max(1, abs(expected)),
    JSON.stringify({ actual, expected, context }),
  );
}
function seed(n) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 2 ** 32;
}
function set(ui, values) {
  for (const [key, value] of Object.entries(values)) {
    ui.set(key, value);
    ui.onchange?.(key, value);
  }
}
function read(ui) {
  ui.module.draw();
  assert.doesNotMatch(JSON.stringify([ui.data, ui.explain]), /undefined|NaN|Infinity/);
}

test('01 • all nine sections, near and far, both directions, tangency and absence', () => {
  const ui = labUI(1);
  for (const dim of [1, 2, 3])
    for (const kind of [-1, 0, 1])
      for (const dist of [2, 7]) {
        for (const extra of kind === 1 ? [-2, -1.51, -1.5, -0.9, 0, 0.9, 1.5, 1.51, 2] : [0]) {
          set(ui, { dim, kind, dist, extra, shadow: true });
          read(ui);
          const m = ui.module.model(),
            radius = dim + kind === 0 ? 0 : sqrt(Math.max(0, 2.25 - extra ** 2));
          assert.equal(ui.data[3][1], ['', '2 directions', '1D strip', '2D image'][dim]);
          close(m.r, radius, ui.s);
          assert.equal(m.tangent, !radius && abs(extra) <= 1.5);
          if (abs(extra) > 1.5) {
            assert.equal(m.shape, 'Empty');
            for (const Y of [-1, -0.3, 0, 0.3, 1]) assert.equal(m.hit(Y), null);
          } else if (dim === 1) {
            close(m.hit(1), dist - radius);
            assert.equal(m.hit(-1), null);
            ui.set('behind', true);
            close(ui.module.model().hit(-1), dist - radius);
            assert.equal(ui.module.model().hit(1), null);
            ui.set('behind', false);
          } else {
            close(m.distance(0), kind === -1 ? dist : dist - radius);
            if (kind === -1) {
              ui.set('tilt', 90);
              const edge = ui.module.model();
              assert.equal(edge.edge, true);
              close(edge.span, 0);
              close(edge.distance(0), dist - radius);
              assert.equal(edge.hit(0.01), null);
              read(ui);
              ui.set('tilt', 0);
            } else if (radius === 0) assert.equal(m.hit(0.0001), null);
          }
        }
      }
});
test('01 • measured angle, clock-independent sweep, signed probe and exact tangent', () => {
  const ui = labUI(1),
    m = ui.module.model();
  close(m.span, 2 * asin(1.2 / 4.5));
  close(m.span / rad, 30.9320199068411);
  close(m.distance(tan(m.hi)), sqrt(4.5 ** 2 - 1.2 ** 2));
  assert.equal(m.hit(tan(m.hi + 0.00001)), null);
  ui.module.pointer(597, 173, 'down');
  read(ui);
  assert.match(ui.explain, /3\.300/);
  for (const dim of [1, 2, 3]) {
    set(ui, { dim });
    for (const fps of [25, 60, 120]) {
      ui.buttons['Sweep from −2'].onclick();
      const pauses = [];
      for (let j = 0; j < 7.8 * fps; j++) {
        const before = ui.s.extra;
        ui.module.step(1 / fps);
        if (ui.s.extra === before && !pauses.includes(before)) pauses.push(before);
      }
      assert.deepEqual(pauses, [-1.5, 0, 1.5]);
      close(ui.s.extra, -2 + (7.8 - 3 * 0.55) * 0.65);
    }
  }
});
test('01 • seeded off-axis ray intersections and rotated lower-dimensional embeddings', () => {
  const ui = labUI(1),
    rnd = seed(12250);
  for (let i = 0; i < 1200; i++) {
    const dim = 2 + (i % 2),
      kind = (i % 3) - 1;
    Object.assign(ui.s, {
      dim,
      kind,
      side: 3.4 * rnd() - 1.7,
      z: 3.4 * rnd() - 1.7,
      tilt: 90 * rnd(),
      dist: 2 + 5 * rnd(),
      extra: 4 * rnd() - 2,
    });
    const m = ui.module.model(),
      { x, y, z, ca, sa, r } = m,
      range = hypot(x, y, z);
    if (!m.empty) close(m.distance(y / x, z / x), range - (kind < 0 ? 0 : r), ui.s);
    const Y = rnd() * 2 - 1,
      Z = dim === 3 ? rnd() * 1.25 - 0.625 : 0;
    const f = m.hit(Y, Z);
    if (f === null) continue;
    assert.ok(f > 0 && !m.empty);
    const ds = hypot(f - x, Y * f - y, Z * f - z);
    if (kind < 0) {
      close((f - x) * ca + (Y * f - y) * sa, 0, ui.s);
      assert.ok(ds <= r + 1e-8);
    } else {
      close(ds, r, ui.s);
      assert.ok(f * (1 + Y * Y + Z * Z) <= x + y * Y + z * Z + 1e-9);
    }
  }
});
test('02 • all construction tools, metric circles, geodesic segments, right angles, diameters', () => {
  const ui = labUI(2),
    g = ui.module;
  const dot = (p, q) => p.reduce((sum, x, i) => sum + x * q[i], 0);
  for (const model of [0, -1, 1]) {
    set(ui, { model, mode: 0 });
    for (const tool of [1, 2, 3, 4]) {
      set(ui, { tool });
      read(ui);
    }
    const a = g.lift([-0.33, -0.1]),
      b = g.lift([0.25, 0.13]),
      d = g.length(a, b);
    const t = g.tangent(a, b),
      n = g.normal(a, t);
    close(dot(n, t), 0);
    close(dot(n, n), 1);
    for (const p of g.compass(a, b)) close(g.length(a, p), d);
    for (const p of g.segment(a, b)) close(g.length(a, p) + g.length(p, b), d);
    if (model === -1) {
      close(d, Math.acosh(1 + (2 * ((0.33 + 0.25) ** 2 + 0.23 ** 2)) / ((1 - dot(a, a)) * (1 - dot(b, b)))));
      close(g.length([-0.4, 0], [0.4, 0]), 4 * atanh(0.4));
      for (const p of g.segment([-0.4, 0], [0.4, 0])) close(p[1], 0);
    }
    set(ui, { vertex: 0, px: 0.25, py: 0.13 });
    read(ui);
    assert.match(ui.explain, /Coincident/);
  }
});
test('02 • octant and seeded triangles, thin and degenerate triangles', () => {
  const ui = labUI(2),
    g = ui.module,
    rnd = seed(182702);
  ui.buttons['Three right angles'].onclick();
  const octant = g.triangle();
  close(octant.total / rad, 270);
  for (const a of [...octant.angles, ...octant.sides]) close(a, PI / 2);
  for (const model of [0, -1, 1]) {
    set(ui, { model });
    read(ui);
    const triangle = (pts) => g.triangle(pts.map(g.lift));
    const flat = triangle([
      [-0.5, 0],
      [0.5, 0],
      [0.1, 1e-6],
    ]);
    assert.ok(!flat.error);
    assert.match(
      triangle([
        [-0.5, 0],
        [0.5, 0],
        [0.1, 0],
      ]).error,
      /Collinear/,
    );
    assert.match(
      triangle([
        [-0.5, 0],
        [-0.5, 0],
        [0.1, 0],
      ]).error,
      /Repeated/,
    );
    if (model === 1)
      assert.match(
        triangle([
          [-1, 0],
          [1, 0],
          [0, 0.4],
        ]).error,
        /Antipodal/,
      );
    for (let j = 0; j < 350; j++) {
      const pts = Array.from({ length: 3 }, () => [rnd() * 1.2 - 0.6, rnd() * 1.2 - 0.6]);
      const m = triangle(pts);
      if (model === 0) close(m.total, PI, pts);
      else assert.ok(m.excess * model > 0, JSON.stringify({ model, pts, m }));
    }
  }
});
test('02 • tilt, ideal endpoints, out-of-view and antipodal crossings', () => {
  const ui = labUI(2),
    g = ui.module;
  ui.buttons['Test 150°'].onclick();
  read(ui);
  close(g.parallel().x, 0.4 * sqrt(3));
  set(ui, { tilt: -30 });
  close(g.parallel().x, -0.4 * sqrt(3));
  set(ui, { tilt: 1 });
  assert.ok(g.parallel().x > 1);
  read(ui);
  set(ui, { tilt: 0 });
  assert.equal(g.parallel().meet, false);
  set(ui, { model: -1, tilt: 30, fan: true });
  read(ui);
  assert.equal(g.parallel().meet, false);
  close(g.parallel().lim, 2 * atan(0.4));
  set(ui, { limit: true });
  read(ui);
  assert.equal(g.parallel().limits, true);
  assert.equal(g.parallel().x, null);
  assert.deepEqual(g.parallel().intersections, []);
  set(ui, { limit: false, tilt: 57 });
  const a = g.parallel(),
    X = ((1 - a.h * a.h) * tan(a.a)) / (2 * a.h);
  assert.ok(a.x > 0 && a.x < 1);
  close(a.x ** 2 - 2 * X * a.x + 1, 0);
  set(ui, { model: 1 });
  read(ui);
  const [p, q] = g.parallel().intersections;
  close(hypot(...p), 1);
  close(p[1], 0);
  p.forEach((v, i) => close(v + q[i], 0));
});
test('03 • reference swims, exact distance, signed offsets and unrounded landing tests', () => {
  const ui = labUI(3),
    g = ui.module;
  set(ui, { pos: 100 });
  read(ui);
  const m = g.model();
  close(m.t, 20);
  close(m.x, 30);
  close(m.north, 40);
  close(m.speed, 2.5);
  close(m.bankDistance, 50);
  close(m.waterDistance, 40);
  assert.ok(m.win);
  set(ui, { mission: 'aim', angle: asin(0.75) / rad, pos: 100 });
  close(g.model().t, 40 / sqrt(4 - 2.25));
  close(g.model().error, 0);
  set(ui, { angle: 48.6, pos: 100 });
  assert.ok(g.model().win);
  set(ui, { mission: 'flag', goal: -20, w: 0, angle: atan(0.5) / rad, pos: 100 });
  close(g.model().error, 0);
  set(ui, { angle: atan(19.49999 / 40) / rad, pos: 100 });
  assert.equal(g.model().win, false);
  set(ui, { angle: atan(19.50001 / 40) / rad, pos: 100 });
  assert.equal(g.model().win, true);
  for (const w of [1.99, 2, 3]) {
    set(ui, { mission: 'aim', w });
    read(ui);
    assert.equal(g.model().zeroDrift, null);
    assert.equal(g.model().infeasible, true);
    assert.match(ui.explain, /out of reach/);
  }
  for (const angle of [90, -90]) {
    set(ui, { angle });
    read(ui);
    assert.equal(g.model().crosses, false);
    assert.match(ui.explain, /No crossing/);
  }
});
test('03 • seeded parameter sweep, river bounds, camera and controlled replay', () => {
  const ui = labUI(3),
    g = ui.module,
    rnd = seed(202503);
  for (let i = 0; i < 1400; i++) {
    Object.assign(ui.s, {
      mission: 'flag',
      W: 20 + rnd() * 40,
      u: 0.5 + rnd() * 3.5,
      w: 3 * rnd(),
      angle: 150 * rnd() - 75,
      goal: rnd() * 90 - 30,
      pos: rnd() * 100,
    });
    const m = g.model(),
      v = g.view(m),
      a = ui.s.angle * rad;
    close(m.uy * m.t, ui.s.W, ui.s);
    close(m.east, (ui.s.w - ui.s.u * sin(a)) * m.elapsed, ui.s);
    close(m.north, ui.s.u * cos(a) * m.elapsed, ui.s);
    close(hypot(m.east, m.north), m.bankDistance, ui.s);
    assert.ok(m.x >= m.xmin - 1e-9 && m.x <= m.xmax + 1e-9, JSON.stringify(ui.s));
    assert.ok(v.X(m.east) > 50 && v.X(m.east) < 490, JSON.stringify(ui.s));
  }
  const demo = labUI(3);
  for (const fps of [25, 60, 120]) {
    demo.buttons['Back to bank'].onclick();
    demo.playing = true;
    for (let i = 0; i < fps * 4; i++) demo.module.step(1 / fps);
    assert.equal(demo.playing, false);
    assert.equal(demo.s.pos, 100);
    demo.module.draw();
    assert.match(demo.explain, /Best time 20.00/);
  }
  set(demo, { angle: 22 });
  assert.equal(demo.s.pos, 0);
  set(demo, { W: 42 });
  set(demo, { W: 40 });
  read(demo);
  assert.match(demo.explain, /Best time 20.00/);
});

test('01–03 • maximum residuals over 10,000 seeded samples per observable', (t) => {
  const [eye, geo, frog] = [1, 2, 3].map(labUI),
    random = seed(9915);
  const maxima = { sphereRadians: 0, triangleRadians: 0, rayUnits: 0, pathMetres: 0 };
  function record(key, a, b, params) {
    close(a, b, params);
    maxima[key] = Math.max(maxima[key], abs(a - b));
  }
  for (let j = 0; j < 10000; j++) {
    const pts = Array.from({ length: 3 }, () => [random() * 1.2 - 0.6, random() * 1.2 - 0.6]);
    geo.s.model = 0;
    record('triangleRadians', geo.module.triangle(pts).total, PI, pts);
    geo.s.model = 1;
    const [A, B] = pts.map(geo.module.lift);
    const dot = A.reduce((sum, v, i) => sum + v * B[i], 0);
    record('sphereRadians', geo.module.length(A, B), Math.acos(Math.max(-1, Math.min(1, dot))), pts);
    Object.assign(eye.s, {
      dist: 2 + random() * 5,
      dim: 3,
      kind: 1,
      side: random() * 3.4 - 1.7,
      z: random() * 3.4 - 1.7,
      extra: random() * 3 - 1.5,
    });
    const m = eye.module.model();
    record('rayUnits', m.distance(m.y / m.x, m.z / m.x), hypot(m.x, m.y, m.z) - m.r, eye.s);
    Object.assign(frog.s, {
      W: 20 + 40 * random(),
      u: 0.5 + 3.5 * random(),
      w: 3 * random(),
      pos: random() * 100,
      angle: 150 * random() - 75,
    });
    const q = frog.module.model();
    record('pathMetres', q.bankDistance, hypot(q.east, q.north), frog.s);
  }
  t.diagnostic('Maximum absolute error ' + JSON.stringify(maxima));
});
