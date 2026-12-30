import test from 'node:test';
import assert from 'node:assert/strict';
import { labUI } from './harness.mjs';
const near = (x, y, eps = 1e-8) => assert.ok(Math.abs(x - y) < eps, `${x} versus ${y}`);
test('08 · reversal, rest and the parallel tracks', () => {
  const { s, module: m } = labUI(8);
  for (const [t, x, dx, dist] of [
    [0, 3, 0, 0],
    [2, 7, 4, 4],
    [4, 3, 0, 8],
  ]) {
    const a = m.model(t);
    near(a.x, x);
    near(a.dx, dx);
    near(a.dist, dist);
  }
  Object.assign(s, { v0: 0, a: 0 });
  near(m.model(4).dist, 0);
  s.mode = 'tracks';
  near(m.model(2).x, 6 - 2);
  near(m.model(4).dist, 8);
});
test('08 · secants and endpoint choices, exact rectangle challenge boundaries', () => {
  const { s, module: m } = labUI(8);
  Object.assign(s, { mode: 'rise', h: 1 });
  near(m.model(2).sec, 5);
  for (const back of [true, false]) {
    s.back = back;
    for (const h of [1, 0.9, 0.1, 0.05, 0.01]) {
      s.h = h;
      assert.ok(m.model(0).h > 0 && m.model(4).h < 0);
      assert.equal(m.model(2).slopeGoal, h <= 0.05);
      for (let i = 0; i <= 400; i++) {
        const t = i / 100,
          a = m.model(t);
        assert.ok(a.h !== 0 && t + a.h >= 0 && t + a.h <= 4);
        near(a.sec, 2 * t + a.h);
      }
    }
  }
  for (let n = 1; n <= 40; n++) {
    s.n = n;
    const a = m.model(4);
    near(a.left, 16 - 16 / n);
    near(a.right, 16 + 16 / n);
    near(m.rectangles(4, 0.5), 16);
    assert.equal(a.areaGoal, n > 16);
  }
});
test('08 · cart integrals, velocities, pin derivatives and speed integrals over the full run', () => {
  const { s, module: m } = labUI(8);
  const ref = (f, t) => {
    // Independent composite Simpson integration
    const n = 2048;
    let v = f(0) + f(t);
    for (let j = 1; j < n; j++) v += (2 + 2 * (j % 2)) * f((t * j) / n);
    return (v * t) / (3 * n);
  };
  Object.assign(s, { mode: 'wheel', axis: 1 });
  const top = m.model(Math.PI / 10);
  near(top.v, 0);
  near(top.a, -5);
  near(top.x, 0.2);
  let error = 0,
    count = 0;
  for (const mode of ['turn', 'rise', 'wheel', 'tracks'])
    for (let j = 0; j <= 72; j++) {
      Object.assign(s, {
        mode,
        w: 0.5 + (j % 12) * 0.5,
        axis: Math.floor(j / 3) % 2,
        R: 0.1 + 0.05 * (j % 11),
        a: ((j % 33) - 16) * 0.25,
        x0: j / 10 - 4,
        v0: ((j % 21) - 8) * 0.5,
      });
      const t = j / 18,
        d = 6e-6,
        a = m.model(t);
      const [p, v] = m.values(t + d),
        [q, u] = m.values(t - d);
      near((p - q) / (2 * d), a.v);
      near((v - u) / (2 * d), a.a);
      let integral = ref((y) => m.values(y)[1], t);
      if (mode === 'wheel') {
        const vx = (y) => -s.R * s.w * Math.sin(y * s.w),
          vy = (y) => s.R * s.w * Math.cos(y * s.w);
        near(
          a.dist,
          ref((y) => Math.hypot(vx(y), vy(y)), t),
        );
      } else {
        let split = mode === 'turn' && a.turn > 0 && a.turn < t ? a.turn : t;
        near(
          a.dist,
          ref((y) => Math.abs(m.values(y)[1]), split) + ref((y) => Math.abs(m.values(y + split)[1]), t - split),
        );
      }
      near(integral, a.dx);
      error = Math.max(error, Math.abs(integral - a.dx));
      count++;
    }
  console.log('08 · checked', count, 'motions. Maximum component integral error (m)', error);
});
