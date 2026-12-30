// Exact conservative orbits for labs 9 and 10. The elliptic parameter is k².
const dynamics910 = (() => {
  const { sin, cos, sqrt, abs, sign, PI, asin, atan2, tanh, cosh, acosh, asinh, tan } = Math;
  const clip = (x) => Math.max(-1, Math.min(1, x)),
    TAU = 2 * PI;
  const g = 9.81;
  // Allow only machine-precision round-off in recognising a separatrix.
  const critical = (e, barrier = 1) => abs(e - barrier) <= 8 * Number.EPSILON * barrier;
  const wrap = (q) => q - TAU * Math.floor((q + PI) / TAU);
  function elliptic(m) {
    // The arithmetic-geometric mean gives K, the amplitude am and its inverse F.
    let a = 1,
      b = sqrt(1 - m),
      d = 1,
      ratios = [];
    while (a - b > 2e-15 && ratios.length < 20) {
      ratios.push((a - b) / (a + b));
      [a, b] = [(a + b) / 2, sqrt(a * b)];
      d *= 2;
    }
    function am(u) {
      let p = d * a * u;
      for (let j = ratios.length - 1; j >= 0; j--) p = (p + asin(clip(ratios[j] * sin(p)))) / 2;
      return p;
    }
    function F(p) {
      for (const r of ratios) p = 2 * p + atan2(-r * sin(2 * p), 1 + r * cos(2 * p));
      return p / (d * a);
    }
    return { K: PI / (2 * a), am, F };
  }
  function pendulum(q, v, w) {
    const s = sin(wrap(q) / 2),
      e = s * s + (v / (2 * w)) ** 2;
    if (e === 0) return { state: () => [0, 0], period: TAU / w };
    if (critical(e)) {
      if (abs(v) < 1e-12) return { state: () => [abs(q) <= PI ? q : wrap(q), 0], period: Infinity };
      const z = abs(v) < w ? sign(wrap(q)) * acosh((2 * w) / abs(v)) : asinh(tan(wrap(q) / 2)),
        b = sign(v) * w;
      return {
        state(t) {
          const u = z + b * t;
          return [2 * Math.atan(Math.sinh(u)), (2 * b) / cosh(u)];
        },
        period: Infinity,
      };
    }
    const k = sqrt(e);
    if (e < 1) {
      const { K, am, F } = elliptic(e);
      // Using both coordinates avoids loss of precision on restarting near a turn.
      const z = F(atan2(s, v / (2 * w)));
      return {
        state(t) {
          const p = am(z + w * t);
          return [2 * asin(clip(k * sin(p))), 2 * w * k * cos(p)];
        },
        period: (4 * K) / w,
      };
    }
    const { K, am, F } = elliptic(1 / e),
      z = F(wrap(q) / 2),
      b = sign(v) * w * k;
    return {
      state(t) {
        const p = am(z + b * t);
        return [wrap(2 * p), 2 * b * sqrt(Math.max(0, 1 - sin(p) ** 2 / e))];
      },
      period: (2 * K) / abs(b),
    };
  }
  // U = U₀ (1 - x²/ℓ²)², here U₀ = 1 J and ℓ = 1 m. w = √(2 U₀ / m ℓ²).
  function well(x, v, w) {
    const e = (1 - x * x) ** 2 + (v / w) ** 2;
    if (e === 0 || (x === 0 && v === 0)) return { state: () => [x, 0], period: Infinity };
    if (critical(e)) {
      // Each lobe has its own homoclinic orbit and never crosses x = 0.
      const z = asinh(-v / (w * x * abs(x))),
        b = w * Math.SQRT2;
      return {
        state(t) {
          const u = z + b * t,
            y = (sign(x) * Math.SQRT2) / cosh(u);
          return [y, -y * b * tanh(u)];
        },
        period: Infinity,
      };
    }
    const r = sqrt(e),
      R = sqrt(1 + r);
    if (e < 1) {
      const m = (2 * r) / (1 + r),
        { K, am, F } = elliptic(m),
        b = w * R;
      const z = F(atan2((-sign(x) * v) / w, x * x - 1) / 2);
      return {
        state(t) {
          const p = am(z + b * t),
            h = sin(p);
          return [sign(x) * R * sqrt(Math.max(0, 1 - m * h * h)), -sign(x) * R * m * h * cos(p) * b];
        },
        period: (2 * K) / b,
      };
    }
    const m = (1 + r) / (2 * r),
      { K, am, F } = elliptic(m),
      b = w * sqrt(2 * r);
    const z = F(atan2(-v / (w * sqrt(r - 1 + x * x)), x));
    return {
      state(t) {
        const p = am(z + b * t),
          h = sin(p);
        return [R * cos(p), -R * b * h * sqrt(Math.max(0, 1 - m * h * h))];
      },
      period: (4 * K) / b,
    };
  }
  function spring(x, v, w) {
    return {
      state(t) {
        const c = cos(w * t),
          s = sin(w * t);
        return [x * c + (v * s) / w, v * c - w * x * s];
      },
      period: TAU / w,
    };
  }
  function gravity(x, v, a = -g) {
    return { state: (t) => [x + v * t + 0.5 * a * t * t, v + a * t], period: Infinity };
  }
  function flight(H, u, v) {
    const { state } = gravity(H, v),
      T = (v + sqrt(v * v + 2 * g * H)) / g;
    return {
      T,
      state(t) {
        const z = Math.max(0, Math.min(T, t)),
          [y, vy] = state(z);
        return { x: u * z, y: z === T ? 0 : Math.max(0, y), vx: u, vy, speed: Math.hypot(u, vy) };
      },
    };
  }
  function pair(m1, m2, q0, theta, shift, boost) {
    const m = m1 + m2,
      dx = cos(theta),
      dy = sin(theta);
    const o = spring(q0, 0, sqrt((8 * m) / (m1 * m2)));
    return {
      period: o.period,
      state(t) {
        const [q, v] = o.state(t),
          d = 2 + q,
          com = shift + boost * t;
        const body = (r, mass) => ({
          x: com + r * d * dx,
          y: r * d * dy,
          vx: boost + r * v * dx,
          vy: r * v * dy,
          ax: (-sign(r) * 8 * q * dx) / mass,
          ay: (-sign(r) * 8 * q * dy) / mass,
        });
        return { q, v, d, com, A: body(-m2 / m, m1), B: body(m1 / m, m2) };
      },
    };
  }
  function comparePendulums(h, l) {
    const w = sqrt(g / l),
      exact = pendulum(h, 0, w),
      linear = spring(h, 0, w);
    return {
      ...exact,
      linear,
      forceError: h === 0 ? 0 : 100 * abs((h - sin(h)) / sin(h)),
      periodError: 100 * (1 - linear.period / exact.period),
      phaseLead: (t) => TAU * t * (1 / linear.period - 1 / exact.period),
    };
  }
  function push(m1, m2, force, boost) {
    // Frictionless release. The spring pushes only while compressed.
    const m = m1 + m2,
      mu = (m1 * m2) / m,
      D = 0.5,
      w = sqrt(force / (D * mu)),
      tc = PI / (2 * w);
    return {
      tc,
      state(t) {
        const u = Math.min(t, tc) * w,
          d = D * (1 - cos(u) + Math.max(0, t - tc) * w),
          v = D * w * sin(u);
        return {
          x1: -1 + boost * t - (d * m2) / m,
          x2: 1 + boost * t + (d * m1) / m,
          v1: boost - (v * m2) / m,
          v2: boost + (v * m1) / m,
          f: t >= tc ? 0 : force * cos(u),
        };
      },
    };
  }
  return { g, gravity, flight, pair, comparePendulums, pendulum, well, spring, push, wrap, critical };
})();

lab(9, (ui) => {
  const { ctx: c, s } = ui,
    D = dynamics910,
    g = D.g,
    pi = Math.PI,
    { sin, cos, sqrt, abs } = Math;
  const clamp = (x, a, b) => Math.max(a, Math.min(x, b)),
    f = (v, n = 2) => fmt(v, n);
  const modes = [
    ['shot', 'Projectile motion'],
    ['drop', 'Vertical free fall'],
    ['coast', 'Free trolley'],
    ['push', 'Spring push-off'],
    ['pair', 'Two masses on a spring'],
    ['hooke', 'Hooke’s law'],
    ['pend', 'Pendulum comparison'],
  ];
  ui.select('mode', 'Experiment', modes, 'shot');
  ui.range('height', 'Initial height', 0.5, 30, 0.01, 19.62, 'm');
  ui.range('vx', 'Horizontal speed', 0, 14, 0.1, 6, 'm/s');
  ui.range('vy', 'Vertical velocity', -6, 12, 0.1, 0, 'm/s');
  ui.range('m', 'Mass', 0.5, 4, 0.5, 2, 'kg');
  ui.range('m1', 'Mass A', 0.5, 4, 0.5, 1, 'kg');
  ui.range('m2', 'Mass B', 0.5, 4, 0.5, 2, 'kg');
  ui.range('vel', 'Initial velocity', -3, 3, 0.1, 1.5, 'm/s');
  ui.range('force', 'Initial push', 1, 10, 0.5, 6, 'N');
  ui.range('boost', 'Common velocity', -4, 4, 0.5, 0, 'm/s');
  ui.range('angle', 'Apparatus angle', -90, 90, 5, 0, '°');
  ui.range('shift', 'Horizontal shift', -1, 1, 0.1, 0, 'm');
  ui.range('k', 'Stiffness', 2, 20, 0.5, 8, 'N/m');
  ui.range('x', 'Initial extension', -0.8, 0.8, 0.05, 0.5, 'm');
  ui.range('l', 'Length', 0.25, 2, 0.05, 1, 'm');
  ui.range('a', 'Release angle', 0, 85, 1, 60, '°');
  ui.range('seek', 'Replay position', 0, 100, 0.1, 0, '%');
  let t = 0,
    T = 1,
    orbit = null,
    drag = '';
  const keys = {
    shot: 'height vx vy m',
    drop: 'height m',
    coast: 'm vel',
    push: 'm1 m2 force boost',
    pair: 'm1 m2 angle boost shift x',
    hooke: 'm k x',
    pend: 'l a',
  };
  const quizzes = {
    shot: [
      'Launch horizontally at 9 m/s from 19.62 m. Where will the projectile land if g = 9.81 m/s²?',
      ['9 m', '18 m', '36 m'],
      1,
      'The fall takes 2 seconds. The horizontal velocity stays at 9 m/s throughout.',
    ],
    drop: [
      'Double a falling stone’s mass. What doubles in this ideal model?',
      ['Impact speed', 'Flight time', 'Weight and lost potential energy'],
      2,
      'Both weight and inertia scale with mass. Acceleration stays at −g.',
    ],
    coast: [
      'A moving trolley loses all horizontal force. What happens?',
      ['It slows uniformly', 'Its velocity stays constant', 'Its momentum becomes zero'],
      1,
      'Zero resultant force makes momentum constant. A fixed mass then has constant velocity.',
    ],
    push: [
      'The spring pushes trolley A to the left. Where does the corresponding reaction act?',
      ['On the spring', 'On trolley B', 'On the track'],
      0,
      'A pushes the spring to the right. B has its own action–reaction pair with the other end of the spring.',
    ],
    pair: [
      'Which operation changes the separation history?',
      ['Boost both masses', 'Rotate the whole apparatus', 'Change the spring’s initial extension'],
      2,
      'A common boost cancels from the velocity difference. A rotation preserves length. Changing the extension changes the actual initial state.',
    ],
    hooke: [
      'With a doubled mass, how can the original period be restored?',
      ['Double stiffness', 'Halve stiffness', 'Double amplitude'],
      0,
      'The period is 2π√(m/k). Doubling both m and k preserves their ratio.',
    ],
    pend: [
      'Which release angle keeps the initial restoring-force error below 1%?',
      ['60° only', '10° only', 'Both angles'],
      1,
      'Compare φ with sin φ in radians. Their relative difference is about 0.51% at 10° and 21% at 60°. The period has a different error.',
    ],
  };
  function setup() {
    const vis = keys[s.mode].split(' ');
    for (const k of new Set(Object.values(keys).join(' ').split(' '))) ui.show(k, vis.includes(k));
    ui.quiz(...quizzes[s.mode]);
  }
  function init() {
    t = 0;
    ui.set('seek', 0);
    ui.playing = false;
    if (s.mode === 'hooke') {
      orbit = D.spring(s.x, 0, sqrt(s.k / s.m));
      T = 2 * orbit.period;
    }
    if (s.mode === 'pend') {
      orbit = D.comparePendulums((s.a * pi) / 180, s.l);
      T = 3 * orbit.period;
    }
    if (s.mode === 'push') {
      orbit = D.push(s.m1, s.m2, s.force, s.boost);
      T = orbit.tc + 0.95;
    }
    if (s.mode === 'pair') {
      orbit = D.pair(s.m1, s.m2, s.x, (s.angle * pi) / 180, s.shift, s.boost);
      T = 2 * orbit.period;
    }
    if (s.mode === 'coast') {
      orbit = D.gravity(0, s.vel, 0);
      T = 4;
    }
    if (s.mode === 'shot' || s.mode === 'drop') {
      const drop = s.mode === 'drop';
      orbit = D.flight(s.height, drop ? 0 : s.vx, drop ? 0 : s.vy);
      T = orbit.T;
    }
  }
  function sample(z) {
    t = clamp(z, 0, T);
    ui.set('seek', 100 * (t / T));
  }
  ui.onchange = (k) => {
    if (k === 'mode') setup();
    if (k === 'seek') {
      ui.playing = false;
      t = T * (s.seek / 100);
    } else init();
  };
  ui.button('Start of run', () => {
    ui.playing = false;
    sample(0);
  });
  ui.button('Next ¼ run', () => {
    ui.playing = false;
    sample(t >= T - 1e-9 ? 0 : ((Math.floor((t * 4) / T + 1e-7) + 1) * T) / 4);
  });
  ui.button('End of run', () => {
    ui.playing = false;
    sample(T);
  });
  function step(dt) {
    if (t >= T) t = 0;
    sample(t + dt);
    if (t >= T) ui.playing = false;
  }
  function ink(x, y, v, col = INK, size = 16, align = 'left', wt = 600) {
    txt(c, x, y, v, size, col, align, wt);
  }
  function spring(x1, y1, x2, y2) {
    const L = Math.hypot(x2 - x1, y2 - y1);
    c.save();
    c.translate(x1, y1);
    c.rotate(Math.atan2(y2 - y1, x2 - x1));
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0.08 * L, 0);
    for (let i = 1; i <= 20; i++) c.lineTo((0.08 + (0.84 * i) / 21) * L, i % 2 === 0 ? -7 : 7);
    c.lineTo(0.92 * L, 0);
    c.lineTo(L, 0);
    c.lineWidth = 2;
    c.strokeStyle = MUTED;
    c.stroke();
    c.restore();
  }
  function cart(x, y, w, label, col) {
    rect(c, x - w / 2, y - 18, w, 35, col, 6);
    line(c, x - w * 0.39, y - 14, x + w * 0.39, y - 14, '#ffffff70', 2);
    rect(c, x - w * 0.52, y + 11, w * 1.04, 6, INK, 2);
    ink(x, y - 2, label, '#fff', 16, 'center', 700);
    for (let dx of [-0.3, 0.3]) {
      dot(c, x + w * dx, y + 20, 8, INK);
      dot(c, x + w * dx, y + 20, 4.4, '#c8d9d5');
      dot(c, x + w * dx, y + 20, 2, INK);
    }
  }
  function massMarker(x, y, r, col) {
    dot(c, x, y, r, col, '#fffdf7');
    c.save();
    c.beginPath();
    c.arc(x, y, r * 0.67, pi * 1.04, pi * 1.45);
    c.strokeStyle = '#ffffff80';
    c.lineWidth = 1.8;
    c.stroke();
    c.restore();
  }
  function ruler(x0, scale, y, xmin = 42, xmax = 758) {
    line(c, xmin, y, xmax, y, INK, 2);
    const step = scale > 100 ? 0.5 : scale < 45 ? 2 : 1;
    for (let i = Math.ceil((xmin - x0) / scale / step); i <= (xmax - x0) / scale / step; i++) {
      let x = x0 + i * scale * step;
      line(c, x, y, x, y + 7, MUTED, 1.3);
      ink(x, y + 21, String(i * step), MUTED, 14, 'center');
    }
    ink(783, y + 20, 'm', MUTED, 14, 'right');
  }
  function graph(title, low, high, series) {
    const X = (u) => 77 + (683 * u) / T,
      Y = (q) => 441 - (104 * (q - low)) / (high - low);
    rect(c, 18, 293, 764, 182, '#f1f4ee', 11);
    ink(36, 314, title, INK, 16);
    let lx = 760;
    for (const [name, col, , dashed] of [...series].reverse()) {
      ink(lx, 314, name, col, 15, 'right');
      lx -= name.length * 9 + 12;
      line(c, lx - 20, 314, lx, 314, col, 2.8, dashed ? [5, 3] : []);
      lx -= 42;
    }
    for (let z of [low, high, ...(low < 0 && high > 0 ? [0] : [])]) {
      line(c, 77, Y(z), 760, Y(z), z === 0 ? '#a5b6af' : '#cdd7d1', 1);
      ink(68, Y(z), f(z, abs(z) < 2 ? 2 : 1), MUTED, 13, 'right');
    }
    for (let i = 0; i <= 4; i++) {
      const u = (i * T) / 4;
      line(c, X(u), 337, X(u), 441, GRID, 1);
      ink(X(u), 459, f(u, 2) + (i === 4 ? ' s' : ''), MUTED, 14, i === 4 ? 'right' : 'center');
    }
    for (const [name, col, fn, dashed] of series) {
      c.save();
      c.strokeStyle = col;
      c.lineWidth = dashed ? 2 : 2.8;
      if (dashed) c.setLineDash([6, 5]);
      c.beginPath();
      for (let i = 0; i <= 280; i++) {
        const u = (T * i) / 280;
        c.lineTo(X(u), Y(fn(u)));
      }
      c.stroke();
      c.restore();
    }
    line(c, X(t), 332, X(t), 444, GOLD, 1.6, [3, 3]);
    for (const [name, col, fn, dashed] of [...series].reverse())
      dot(c, X(t), Y(fn(t)), dashed ? 7 : 4.6, col, '#fffdf7');
  }
  function vector(x, y, dx, dy, col) {
    if (Math.hypot(dx, dy) > 1e-8) arrow(c, x, y, x + dx, y + dy, col, 2.6);
  }
  function projectile(drop) {
    const { height: H, m } = s,
      u = drop ? 0 : s.vx,
      v = drop ? 0 : s.vy,
      Y = (z) => orbit.state(z).y,
      { y, vy, speed } = orbit.state(t);
    const maxY = H + Math.max(0, v) ** 2 / (2 * g),
      scale = drop ? 154 / maxY : Math.min(157 / maxY, 340 / Math.max(u * T, 18));
    const ground = 245,
      origin = drop ? 240 : 76;
    const px = (q) => origin + q * scale,
      py = (q) => ground - q * scale;
    line(c, 43, ground, drop ? 752 : 446, ground, INK, 2);
    if (drop) {
      for (const [x, z, col] of [
        [240, m, TEAL],
        [550, 2 * m, BLUE],
      ]) {
        line(c, x, py(H), x, ground, GRID, 1.5, [3, 4]);
        for (let i = 0; i <= 8; i++) dot(c, x, py(Y((T * i) / 8)), 3.4, MUTED);
        massMarker(x, py(y), 9 + sqrt(z) * 2.5, col);
        ink(x, 57, (x === 240 ? 'A   ' : 'B   ') + f(z, 1) + ' kg', col, 17, 'center');
        ink(x, 274, 'Weight  ' + f(z * g) + ' N', col, 16, 'center');
      }
      ink(45, 170, 'g', RED, 17);
      vector(69, 130, 0, 74, RED);
      ink(398, 131, 'U / m = gy', MUTED, 17, 'center');
      ink(398, 160, f(g * y) + ' J/kg', INK, 19, 'center');
      ui.stats([
        ['Height', f(y) + ' m'],
        ['Vertical speed |v|', f(abs(vy)) + ' m/s'],
        ['Potential A', f(m * g * y) + ' J'],
        ['Potential B', f(2 * m * g * y) + ' J'],
      ]);
      const hit = abs(T - 2) < 1e-10;
      ui.note(
        '<b>' +
          (hit
            ? 'Two-second drop achieved.'
            : T > 2
              ? 'Lower the release height to land at 2 s.'
              : 'Raise the release height to land at 2 s.') +
          '</b> From rest with no drag, both land at ' +
          f(T, 4) +
          ' s with vᵧ = ' +
          f(-g * T) +
          ' m/s. Equal time dots trace y(t). Fᵧ = −mg gives aᵧ = −g for each mass. The heavier stone loses twice as much U = mgy.',
      );
    } else {
      const flag = px(18),
        delta = u * T - 18;
      for (let i = 0; i * scale <= 350; i += scale > 12 ? 5 : 10) {
        const x = px(i);
        if (abs(x - flag) < 45) continue;
        line(c, x, ground, x, ground + 7, MUTED, 1);
        ink(x, ground + 22, i + ' m', MUTED, 13, 'center');
      }
      {
        rect(c, 456, 80, 286, 140, '#f1f4ee', 10);
        ink(473, 102, 'Velocity components', INK, 16);
        const dx = u * 3.15,
          dy = -vy * 3.15,
          bx = 495,
          by = 166 - dy / 2;
        line(c, bx - 16, by, bx + 65, by, '#bbc9c5', 1.3);
        line(c, bx, 121, bx, 211, '#bbc9c5', 1.3);
        line(c, bx, by + dy, bx + dx, by + dy, GRID, 1.2, [3, 3]);
        vector(bx, by, dx, 0, TEAL);
        vector(bx + dx, by, 0, dy, BLUE);
        vector(bx, by, dx, dy, RED);
        dot(c, bx, by, 3, INK);
        ink(579, 135, 'vₓ = ' + f(u) + ' m/s', TEAL, 15);
        ink(579, 162, 'vᵧ = ' + f(vy) + ' m/s', BLUE, 15);
        ink(579, 189, '|v| = ' + f(speed) + ' m/s', RED, 15);
      }
      line(c, flag, ground, flag, ground - 39, GOLD, 2);
      c.save();
      c.fillStyle = GOLD;
      c.beginPath();
      c.moveTo(flag, ground - 39);
      c.lineTo(flag + 24, ground - 31);
      c.lineTo(flag, ground - 24);
      c.fill();
      c.restore();
      line(c, px(17.75), ground + 2, px(18.25), ground + 2, GOLD, 4);
      ink(flag, 268, '18 m', GOLD, 15, 'center');
      line(c, origin, py(H), origin, ground, MUTED, 1.5, [4, 4]);
      ink(origin - 12, py(H), f(H, 1) + ' m', MUTED, 14, 'right');
      for (let i = 0; i <= 22; i++) {
        const z = (i * T) / 22;
        dot(c, px(u * z), py(Y(z)), i % 2 ? 1.8 : 3.2, z <= t ? TEAL : '#adbfb7');
      }
      const x = px(u * t),
        h = py(y);
      const scaleV = speed > 1e-10 ? 36 / speed : 0;
      const dvx = u * scaleV,
        dvy = -vy * scaleV;
      if (h + dvy < ground + 1 && h + dvy > 43) vector(x, h, dvx, dvy, RED);
      massMarker(x, h, 9, TEAL);
      let status =
        t === T
          ? abs(delta) <= 0.25
            ? 'Target hit'
            : f(abs(delta)) + ' m ' + (delta < 0 ? 'short' : 'long')
          : 'Aim within 0.25 m of the flag';
      ink(749, 55, status, abs(delta) <= 0.25 && t === T ? TEAL : GOLD, 16, 'right');
      ink(599, 244, 'Flight ' + f(T, 3) + ' s  ·  Range ' + f(u * T) + ' m', INK, 15, 'center');
      ink(599, 268, 'Landing error ' + f(delta, 3) + ' m', MUTED, 15, 'center');
      ui.stats([
        ['Horizontal position', f(u * t) + ' m'],
        ['Height', f(y) + ' m'],
        ['Velocity x', f(u) + ' m/s'],
        ['Velocity y', f(vy) + ' m/s'],
      ]);
      ui.note(
        'Launch at x = 0. Equal time dots mark the flight to contact. Without drag, Fₓ = 0 and Fᵧ = −' +
          f(m * g) +
          ' N, so aᵧ = −9.81 m/s² even at the apex. The red path arrow shows direction when there is room. The contact point marks the end of the flight. Flight time t<sub>f</sub> = (vᵧ₀ + √(vᵧ₀² + 2gH)) / g.',
      );
    }
    graph(
      'Height (m)',
      0,
      maxY,
      drop
        ? [
            ['A', TEAL, Y],
            ['B', BLUE, Y, true],
          ]
        : [['Projectile', TEAL, Y]],
    );
  }
  function train() {
    const [dx, v] = orbit.state(t);
    const x = 400 + dx * 25;
    ruler(400, 25, 195);
    line(c, 250, 73, 250, 195, GOLD, 1.5, [4, 4]);
    ink(250, 55, 'Goal  −6 m at 2 s', GOLD, 15, 'center');
    for (let j = 0; j <= 8; j++) dot(c, 400 + (25 * v * j) / 2, 167, 3.5, '#a8bbb7');
    cart(x, 167, 80, f(s.m, 1) + ' kg', TEAL);
    vector(x, 121, 24 * v, 0, BLUE);
    ink(x, 94, 'v = ' + f(v, 1) + ' m/s', BLUE, 16, 'center');
    ink(400, 253, 'Distance ' + f(abs(dx)) + ' m  ·  Weight balanced by normal force', MUTED, 16, 'center');
    const b = Math.max(1, abs(v * T));
    graph('Position (m)', -b, b, [['Trolley', TEAL, (z) => v * z]]);
    ui.stats([
      ['Position', f(dx) + ' m'],
      ['Acceleration', '0 m/s²'],
      ['Net force', '0 N'],
      ['Momentum', f(s.m * v) + ' kg·m/s'],
    ]);
    ui.note(
      '<b>' +
        (v === -3 ? 'On target at 2 s.' : 'At 2 s this release gives x = ' + f(2 * v) + ' m. Aim for −6 m.') +
        '</b> From x₀ = 0 the dots mark half-second intervals. With no friction, velocity stays fixed and p = mv₀. The motion continues after the 4 s display ends.',
    );
  }
  function launch() {
    const { m1, m2, boost } = s,
      { x1, x2, v1, v2, f: F } = orbit.state(t);
    const span = orbit.state(T),
      scale = Math.min(120, 315 / Math.max(abs(span.x1 - boost * T), abs(span.x2 - boost * T), 1));
    const a = 400 + (x1 - boost * t) * scale,
      b = 400 + (x2 - boost * t) * scale;
    const last = orbit.state(orbit.tc),
      l = 400 + (last.x1 - boost * orbit.tc) * scale,
      r = 400 + (last.x2 - boost * orbit.tc) * scale;
    const active = t < orbit.tc;
    ruler(400 - boost * t * scale, scale, 192);
    if (active) spring(a + 33, 164, b - 33, 164);
    else {
      c.save();
      c.globalAlpha = 0.34;
      spring(l + 33, 164, r - 33, 164);
      c.restore();
    }
    cart(a, 164, 66, 'A', TEAL);
    cart(b, 164, 66, 'B', BLUE);
    vector(a, 126, -F * 8, 0, TEAL);
    vector(b, 126, F * 8, 0, BLUE);
    if (active) {
      vector(a + 33, 105, F * 3.6, 0, RED);
      vector(b - 33, 105, -F * 3.6, 0, RED);
    }
    ink(
      400,
      66,
      active ? 'On the spring     ' + f(F) + ' N at each end' : 'Free coasting after separation',
      active ? RED : MUTED,
      16,
      'center',
    );
    ink(90, 256, 'pₐ = ' + f(v1 * m1) + ' kg·m/s', TEAL, 16);
    ink(710, 256, 'pᵦ = ' + f(v2 * m2) + ' kg·m/s', BLUE, 16, 'right');
    const M = s.force / Math.min(m1, m2);
    graph('Acceleration (m/s²)', -M, M, [
      ['A', TEAL, (z) => -orbit.state(z).f / m1],
      ['B', BLUE, (z) => orbit.state(z).f / m2, true],
    ]);
    ui.stats([
      ['Force magnitude', f(F) + ' N'],
      ['Acceleration A', f(-F / m1) + ' m/s²'],
      ['Acceleration B', f(F / m2) + ' m/s²'],
      ['Total momentum', f(v1 * m1 + v2 * m2) + ' kg·m/s'],
    ]);
    const rate =
      m1 === m2
        ? 'Both have equal acceleration magnitudes.'
        : (m1 < m2 ? 'A' : 'B') + ' has the larger initial acceleration magnitude.';
    ui.note(
      '<b>' +
        rate +
        '</b> The carts start at x = ±1 m. The camera follows their common launch velocity. The spring expands by 0.50 m. Until ' +
        f(orbit.tc, 3) +
        ' s, F = ' +
        f(s.force) +
        ' cos(ωt) N with ω = ' +
        f(pi / (2 * orbit.tc)) +
        ' rad/s. Then F = 0. Arrows indicate directions. Each red reaction acts on the spring, opposite its trolley’s force.',
    );
  }
  function pair() {
    const { m1, m2, angle, shift, boost } = s,
      r = (angle * pi) / 180,
      dx = cos(r),
      dy = -sin(r);
    const { q, v, d, A: a, B: b } = orbit.state(t);
    const scale = Math.min(1, 80 / Math.max(1, (abs(dy) * 2.8 * 75 * Math.max(m1, m2)) / (m1 + m2)));
    const X = 400 + shift * 75 * scale,
      Y = 165;
    const map = (p) => [400 + (p.x - boost * t) * 75 * scale, Y - p.y * 75 * scale],
      A = map(a),
      B = map(b);
    for (let i = -15; i <= 15; i++) {
      const x = 400 + (i - ((boost * t) % 1)) * 75 * scale;
      if (x > 27 && x < 773) line(c, x, 53, x, 264, '#e7ebe5', 1);
    }
    line(c, 42, Y, 758, Y, GRID, 1.3, [4, 4]);
    spring(...A, ...B);
    dot(c, X, Y, 4, INK);
    dot(c, ...A, 16, TEAL);
    dot(c, ...B, 16, BLUE);
    ink(...A, 'A', '#fff', 15, 'center');
    ink(...B, 'B', '#fff', 15, 'center');
    const du = clamp(q * 8 * 9, -d * 75 * scale * 0.38, d * 75 * scale * 0.38);
    vector(A[0] + dy * 23, A[1] - dx * 23, dx * du, dy * du, TEAL);
    vector(B[0] + dy * 23, B[1] - dx * 23, -dx * du, -dy * du, BLUE);
    ink(38, 53, 'k = 8 N/m    ·    Natural length 2 m', MUTED, 15);
    ink(35, 271, 'Extension q = ' + f(q) + ' m', TEAL, 16);
    ink(759, 271, 'Centre x = ' + f(shift + boost * t) + ' m', MUTED, 15, 'right');
    graph('Separation (m)', 1.2, 2.8, [['Distance A–B', TEAL, (z) => orbit.state(z).d]]);
    ui.stats([
      ['Separation', f(d) + ' m'],
      ['Separation rate', f(v) + ' m/s'],
      ['Force on A along AB', f(8 * q) + ' N'],
      ['Total momentum x', f((m1 + m2) * boost) + ' kg·m/s'],
    ]);
    ui.note(
      'The camera follows the common velocity. Both bodies accelerate along AB, with aₐ = ' +
        f((8 * q) / m1) +
        ' m/s² and aᵦ = ' +
        f((-8 * q) / m2) +
        ' m/s². Arrows show force directions. With reduced mass μ = mₐmᵦ/(mₐ + mᵦ), q = q₀ cos(√(k/μ) t). A common boost, rotation or shift preserves separation. Moving only a block against a fixed wall changes its extension.',
    );
  }
  function hooke() {
    const [x, v] = orbit.state(t),
      F = -s.k * x,
      a = F / s.m,
      X = 443 + 285 * x;
    rect(c, 60, 91, 15, 106, MUTED, 2);
    ruler(443, 285, 193, 75, 757);
    for (let i = 0; i < 7; i++) line(c, 47, 106 + 14 * i, 59, 94 + 14 * i, GRID, 1.7);
    line(c, 443, 60, 443, 192, MUTED, 1.3, [4, 5]);
    spring(75, 158, X - 38, 158);
    rect(c, X - 38, 124, 76, 68, TEAL, 6);
    line(c, X - 30, 131, X + 30, 131, '#ffffff65', 2);
    ink(X, 158, f(s.m, 1) + ' kg', '#fff', 16, 'center');
    vector(X, 101, clamp(F * 11, -96, 96), 0, RED);
    ink(X, 72, 'F = ' + f(F) + ' N', RED, 16, 'center');
    let total = (s.k * s.x * s.x) / 2,
      kin = (s.m * v * v) / 2,
      pot = (s.k * x * x) / 2;
    rect(c, 240, 240, 316, 15, '#e3e8df', 5);
    if (total > 0) {
      rect(c, 240, 240, (316 * pot) / total, 15, TEAL, 2);
      rect(c, 240 + (316 * pot) / total, 240, (316 * kin) / total, 15, BLUE, 2);
    }
    ink(220, 248, 'U = ' + f(pot) + ' J', TEAL, 16, 'right');
    ink(574, 248, 'T = ' + f(kin) + ' J', BLUE, 16);
    const amp = Math.max(0.1, abs(s.x));
    graph('Extension (m)', -amp, amp, [['Spring', TEAL, (z) => orbit.state(z)[0]]]);
    ui.stats([
      ['Position', f(x) + ' m'],
      ['Velocity', f(v) + ' m/s'],
      ['Acceleration', f(a) + ' m/s²'],
      ['Natural period', f(orbit.period, 3) + ' s'],
    ]);
    const match = s.m === 4 && abs(orbit.period - pi) < 1e-10;
    ui.note(
      '<b>' +
        (match
          ? 'Period restored at double mass.'
          : s.m === 4
            ? 'Adjust k to recover a period of π seconds.'
            : 'Drag the block or adjust its initial extension.') +
        '</b> Released from rest, x = x₀ cos(ωt) with ω = √(k/m) = ' +
        f(sqrt(s.k / s.m)) +
        ' rad/s. The arrow shows force direction. U = ½kx² and kinetic energy T = ½mv² sum to ' +
        f(total) +
        ' J.',
    );
  }
  function pend() {
    const h = (s.a * pi) / 180,
      p = orbit.linear.period,
      [q, v] = orbit.state(t),
      lin = (z) => orbit.linear.state(z)[0];
    const X = 231,
      Y = 72,
      L = 177,
      point = (z) => [X + L * sin(z), Y + L * cos(z)];
    const [x, y] = point(q),
      [u, b] = point(lin(t));
    c.save();
    c.beginPath();
    c.arc(X, Y, L, pi / 2 - h, pi / 2 + h);
    c.lineWidth = 1.4;
    c.strokeStyle = '#bacdc6';
    c.stroke();
    c.restore();
    line(c, X, Y, X, Y + L, MUTED, 1.1, [3, 4]);
    line(c, X, Y, u, b, RED, 2, [6, 4]);
    dot(c, u, b, 11, '#fffdf7', RED);
    rect(c, X - 26, Y - 5, 52, 7, MUTED, 2);
    line(c, X, Y, x, y, TEAL, 2.5);
    massMarker(x, y, 8, TEAL);
    dot(c, X, Y, 5, INK);
    vector(x, y, -68 * sin(q) * cos(q), 68 * sin(q) ** 2, GOLD);
    ink(38, 50, 'Tangential weight  −mg sin φ', GOLD, 15);
    const exact = orbit.period,
      err = orbit.forceError,
      pe = orbit.periodError;
    ink(463, 75, h ? 'Period of one swing cycle' : 'Limiting periods at rest', INK, 18);
    ink(463, 106, 'Nonlinear', TEAL, 16);
    ink(748, 106, f(exact, 3) + ' s', TEAL, 17, 'right');
    ink(463, 132, 'Small angle', RED, 16);
    ink(748, 132, f(p, 3) + ' s', RED, 17, 'right');
    line(c, 463, 154, 750, 154, GRID);
    ink(463, 181, 'Initial force overestimate', MUTED, 15);
    ink(748, 181, f(err) + '%', err < 1 ? TEAL : RED, 17, 'right');
    ink(463, 209, 'Period underestimate', MUTED, 15);
    ink(748, 209, f(pe) + '%', RED, 17, 'right');
    ink(463, 239, 'Small-angle phase lead', MUTED, 15);
    ink(748, 239, h ? f((orbit.phaseLead(t) * 180) / pi, 1) + '°' : 'No swing', RED, 16, 'right');
    ink(463, 267, 'Signed arc  ' + f(s.l * q) + ' m', MUTED, 15);
    const limit = Math.max(1, s.a);
    graph('Angle (degrees)', -limit, limit, [
      ['Nonlinear', TEAL, (z) => (orbit.state(z)[0] * 180) / pi],
      ['Small angle', RED, (z) => (lin(z) * 180) / pi, true],
    ]);
    ui.stats([
      ['Angle', f((q * 180) / pi, 1) + '°'],
      ['Angular velocity', f(v) + ' rad/s'],
      ['Tangential a', f(-g * sin(q)) + ' m/s²'],
      ['Linear angle', f((lin(t) * 180) / pi, 1) + '°'],
    ]);
    ui.note(
      '<b>' +
        (h
          ? err <= 1
            ? 'Initial force within 1%.'
            : 'Initial force error exceeds 1%.'
          : 'Zero release gives rest. The limiting error is zero.') +
        '</b> Drag the bob and release from rest. Tension acts along the string. Only weight contributes along the arc. The solid trace uses φ̈ = −(g/ℓ) sin φ. The dashed trace uses φ in radians instead of sin φ. Errors use nonlinear values. Phase lead compares cycles completed. This display spans three nonlinear periods, with motion continuing beyond it.',
    );
  }
  function draw() {
    const title = {
      shot: 'x = vₓ₀ t       y = H + vᵧ₀ t − ½gt²',
      drop: 'y = H − ½gt²       vᵧ = −gt',
      coast: 'ΣF = 0       x = v₀ t',
      push: 'F = dp/dt       pₐ + pᵦ = constant',
      pair: 'Two free masses       Fₐ = −Fᵦ',
      hooke: 'F = −kx       a = −(k/m)x',
      pend: 'Pendulum       sin φ compared with φ',
    }[s.mode];
    ink(34, 26, title, INK, 20, 'left', 700);
    ink(765, 26, 't = ' + f(t) + ' s', GOLD, 18, 'right');
    if (['shot', 'drop'].includes(s.mode)) projectile(s.mode === 'drop');
    else ({ coast: train, push: launch, pair, hooke, pend })[s.mode]();
  }
  function pointer(x, y, type) {
    if (type === 'up') {
      drag = '';
      return;
    }
    if (type === 'down')
      drag = y >= 293 ? 'time' : s.mode === 'hooke' ? 'x' : s.mode === 'pend' && x < 440 ? 'a' : '';
    if (drag === 'time') {
      ui.playing = false;
      sample(((x - 77) * T) / 683);
    }
    if (drag === 'x') {
      ui.set('x', clamp(Math.round(((x - 443) * 20) / 285) / 20, -0.8, 0.8));
      init();
    }
    if (drag === 'a') {
      ui.set('a', clamp(Math.round((Math.atan2(abs(x - 231), y - 72) * 180) / pi), 0, 85));
      init();
    }
  }
  function reset() {
    setup();
    init();
  }
  reset();
  return { draw, step, reset, pointer, snapshot: () => ({ t, T, orbit, state: orbit.state(t) }) };
});

lab(10, (ui) => {
  const { ctx: c, s } = ui,
    D = dynamics910,
    { abs, sqrt, PI: pi, sin, cos, max, min } = Math,
    g = D.g;
  const clamp = (v, l, h) => max(l, min(h, v)),
    f = (n, d = 2) => fmt(n, d);
  const reading = (n, d = 2) => (abs(n) > 1e-12 && abs(n) < 0.5 * 10 ** -d ? n.toExponential(1) : f(n, d));
  const modes = [
    ['spring', 'Harmonic spring'],
    ['well', 'Double well'],
    ['pend', 'Nonlinear pendulum'],
    ['free', 'Free particle'],
    ['gravity', 'Constant gravity'],
  ];
  ui.select('mode', 'Mechanical system', modes, 'spring');
  ui.select(
    'springStart',
    'Initial state',
    [
      ['manual', 'Custom'],
      ['release', 'Release at +0.50 m'],
      ['left', 'At +0.30 m, moving left'],
      ['right', 'At +0.30 m, moving right'],
      ['rest', 'At equilibrium'],
      ['moving', 'Through the centre'],
    ],
    'release',
  );
  ui.select(
    'barrier',
    'Initial state',
    [
      ['manual', 'Custom'],
      ['low', 'Below the barrier'],
      ['edge', 'On the separatrix'],
      ['over', 'Above the barrier'],
      ['saddle', 'Unstable equilibrium'],
      ['bottom', 'Stable equilibrium'],
    ],
    'low',
  );
  ui.range('k', 'Stiffness', 2, 16, 0.5, 8, 'N/m');
  ui.range('mass', 'Mass', 0.5, 4, 0.5, 2, 'kg');
  const energySlider = ui.range('launchEnergy', 'Launch energy', 0, 30, 0.01, 1, 'J');
  const limits = {
    spring: [1.2, 2.5, 0.5, 0, 12],
    well: [1.6, 1.8, -1, 0.8, 6],
    pend: [180, 8, 60, 0, 6],
    free: [1, 2, 0, 1, 2],
    gravity: [2, 5, 0.5, 2, 1],
  };
  for (const [m, [a, b, x, v, L]] of Object.entries(limits)) {
    ui.range(
      m + 'X',
      m === 'pend' ? 'Initial angle' : 'Initial position',
      -a,
      a,
      m === 'pend' ? 1 : 0.01,
      x,
      m === 'pend' ? '°' : 'm',
    );
    ui.range(
      m + 'V',
      m === 'pend' ? 'Angular velocity' : 'Initial velocity',
      -b,
      b,
      0.01,
      v,
      m === 'pend' ? 'rad/s' : 'm/s',
    );
    ui.range(m + 'Time', 'Flow time', -L, L, 0.01, 0, 's');
  }
  ui.check('scaled', 'Scale by amplitude and ω', false);
  ui.check('field', 'Direction field', true);
  ui.check('cloud', 'Show a cloud of states', true);
  ui.check('back', 'Play backwards', false);
  const questions = {
    spring: [
      'At maximum positive extension, where does the phase point move next?',
      ['Right', 'Down', 'It stays still'],
      1,
      'The velocity is zero, while the acceleration is negative. The tangent in the (x, v) plane points straight down.',
    ],
    well: [
      'A particle starts in the left valley heading right with exactly 1 J of total energy. Can it cross the central ridge?',
      ['Yes, at full speed', 'Yes, after a brief stop', 'No, it approaches asymptotically'],
      2,
      'The barrier is 1 J. At that energy the two loops and the unstable rest state are three distinct motions. Crossing requires more energy.',
    ],
    pend: [
      'For a rigid pendulum above the barrier energy, what happens at +π?',
      ['The motion continues at −π', 'The bob stops', 'The angular velocity reverses'],
      0,
      'The two edges represent the same upright orientation. A rotation continues with nonzero angular velocity.',
    ],
    free: [
      'What happens to a vertical column of free-particle states after a positive time?',
      ['It stays vertical', 'It shears towards the right at the top', 'It collapses to a point'],
      1,
      'Each velocity stays fixed, and each position changes by vt. States with larger velocity advance farther.',
    ],
    gravity: [
      'A stone reaches its highest point. Is this an equilibrium?',
      ['Yes, because v = 0', 'No, its phase point moves down', 'Yes, if the stone is heavy'],
      1,
      'At the top, vertical velocity is zero and acceleration is −g. The phase arrow is vertical and the stone starts falling.',
    ],
  };
  const left = 57,
    right = 462,
    top = 62,
    bottom = 386,
    mid = (left + right) / 2,
    half = (right - left) / 2,
    cy = (top + bottom) / 2,
    hy = (bottom - top) / 2;
  const L = 537,
    R = 768,
    A = 69,
    B = 214;
  let M,
    t = 0,
    O = [],
    drag = '',
    dragBounds = null,
    feedback = '',
    stepTime = 0,
    lastError = null;
  function model() {
    const m = s.mode,
      pen = m === 'pend',
      mass = m === 'spring' ? s.mass : pen ? 1 : 2;
    const [xmax, vmax, , , timeMax] = limits[m],
      q = s[m + 'X'] * (pen ? pi / 180 : 1),
      v = s[m + 'V'];
    let pot,
      acc,
      orbit,
      X,
      Y,
      crit,
      fix = [],
      levels = [],
      law,
      comment;
    const w = sqrt(s.k / mass),
      amp = Math.hypot(q, v / w),
      scaled = m === 'spring' && s.scaled && amp > 1e-7;
    if (m === 'spring') {
      pot = (x) => 0.5 * s.k * x * x;
      acc = (x) => (-s.k * x) / mass;
      orbit = (x, u) => D.spring(x, u, w);
      X = max(1.25, 1.14 * amp);
      Y = max(2.5, 1.14 * w * amp);
      if (scaled) {
        X = (amp * 1.3 * half) / hy;
        Y = 1.3 * amp * w;
      }
      fix = [[0, true]];
      levels = [0.25, 1, 2, 4];
      law = 'U = ½kx²';
      comment =
        'The phase arrow is (v, −kx/m). At a turn only its vertical component remains. Speed peaks at the centre.';
      if (scaled)
        comment =
          'Dividing x by the amplitude A and v by Aω turns the ellipse into a unit circle. Every ideal spring completes one revolution in 2π units of scaled time.';
      if (s.scaled && !scaled)
        comment =
          'At equilibrium A = 0, so the unscaled axes remain visible. Set a nonzero velocity or displacement to use scaled coordinates.';
    } else if (m === 'well') {
      pot = (x) => (1 - x * x) ** 2;
      acc = (x) => 2 * x * (1 - x * x);
      orbit = (x, u) => D.well(x, u, 1);
      const h = pot(q) + v * v;
      X = max(1.67, 1.1 * sqrt(1 + sqrt(h)));
      Y = max(1.86, 1.1 * sqrt(h));
      crit = 1;
      fix = [
        [-1, true],
        [0, false],
        [1, true],
      ];
      levels = [0.25, 0.64, 1, 1.6, 2.4];
      law = 'U = (1 − x²)²';
      comment =
        'Here m = 2 kg, ℓ = 1 m and U₀ = 1 J. At 1 J the two loops and the saddle are separate motions. The saddle takes infinite time to reach. At 0 J only the two stable rest states remain.';
    } else if (m === 'pend') {
      pot = (x) => g * (1 - cos(x));
      acc = (x) => -g * sin(x);
      orbit = (x, u) => D.pendulum(x, u, sqrt(g));
      X = pi;
      Y = max(8.2, 1.09 * sqrt(2 * pot(q) + v * v));
      crit = 2 * g;
      fix = [
        [-pi, false],
        [0, true],
        [pi, false],
      ];
      levels = [2, 8, 14, 2 * g, 27];
      law = 'U = mgℓ(1 − cos φ)';
      comment =
        'A rigid massless rod (1 m) can push or pull the 1 kg bob. The edges ±π represent one angle. Bottom speed 2√g ≈ ' +
        f(2 * sqrt(g), 5) +
        ' rad/s gives the separatrix. Faster launches rotate.';
    } else {
      const a = m === 'free' ? 0 : -g;
      pot = (x) => -mass * a * x;
      acc = (x) => a;
      orbit = (x, u) => D.gravity(x, u, a);
      X = a ? 13.5 : 6.5;
      Y = a ? 16 : 2.6;
      levels = a ? [-160, -80, 0, 80, 160] : [0.25, 1, 2.25, 4];
      law = a ? 'U = mgy' : 'U = 0';
      comment = a
        ? 'Mass is 2 kg. Height y increases upwards. Constant gravity acts throughout the motion, with no floor. A turn at the apex leaves the phase arrow pointing down.'
        : 'Mass is 2 kg. Horizontal lines mean constant velocity. Every point on v = 0 is an equilibrium. Different velocities shear the cloud.';
    }
    const h = pot(q) + 0.5 * mass * v * v,
      Emax = max(
        1.22 * h,
        m === 'free' ? 4.6 : m === 'gravity' ? 280 : m === 'pend' ? 24 : m === 'well' ? 2.2 : 1.25 * s.k * 0.5,
      ),
      Emin = m === 'gravity' ? -280 : -0.09 * Emax;
    const minLaunch = m === 'gravity' ? pot(-xmax) : 0,
      maxLaunch = pot(pen ? pi : xmax) + 0.5 * mass * vmax * vmax;
    return {
      m,
      q,
      v,
      w,
      amp,
      scaled,
      mass,
      pen,
      xmax,
      vmax,
      timeMax,
      pot,
      acc,
      orbit,
      X,
      Y,
      h,
      crit,
      fix,
      levels,
      law,
      comment,
      Emax,
      Emin,
      minLaunch,
      maxLaunch,
    };
  }
  function configure() {
    const mode = s.mode;
    for (const [m] of modes) for (const k of ['X', 'V', 'Time']) ui.show(m + k, m === mode);
    for (const k of ['k', 'mass', 'springStart', 'scaled']) ui.show(k, mode === 'spring');
    ui.show('barrier', mode === 'well' || mode === 'pend');
    ui.quiz(...questions[mode]);
  }
  function inputs(x, v) {
    const m = s.mode,
      [a, b] = limits[m];
    const q = clamp(x * (m === 'pend' ? 180 / pi : 1), -a, a),
      u = clamp(v, -b, b);
    ui.set(m + 'X', q);
    ui.set(m + 'V', u);
    // Keep exact threshold and turning-point values even when slider labels round.
    s[m + 'X'] = q;
    s[m + 'V'] = u;
  }
  function preset() {
    if (s.mode === 'spring') {
      const p = { release: [0.5, 0], left: [0.3, -0.8], right: [0.3, 0.8], rest: [0, 0], moving: [0, 1] }[
        s.springStart
      ];
      if (p) inputs(...p);
    } else if (s.mode === 'well' || s.mode === 'pend') {
      const p =
        s.mode === 'well'
          ? { low: [-1, 0.8], edge: [-1, 1], over: [-1, 1.2], saddle: [0, 0], bottom: [-1, 0] }
          : { low: [pi / 3, 0], edge: [0, 2 * sqrt(g)], over: [0, 7], saddle: [pi, 0], bottom: [0, 0] };
      if (p[s.barrier]) inputs(...p[s.barrier]);
    }
  }
  function manual() {
    if (s.mode === 'well' || s.mode === 'pend') ui.set('barrier', 'manual');
    if (s.mode === 'spring') ui.set('springStart', 'manual');
  }
  function setTime(u) {
    t = clamp(u, -M.timeMax, M.timeMax);
    ui.set(M.m + 'Time', t);
    feedback = '';
    lastError = null;
  }
  function init() {
    ui.playing = false;
    M = model();
    setTime(0);
    energySlider.min = M.minLaunch;
    energySlider.max = M.maxLaunch;
    ui.set('launchEnergy', M.h);
    const { m, q, v, X, Y, orbit } = M;
    O = [{ q, v, ...orbit(q, v) }];
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        // The neighbourhood is independent of whether the axes are scaled.
        const dq =
          m === 'gravity'
            ? 0.62
            : m === 'spring'
              ? min(0.1, M.amp * 0.14 || 0.1)
              : m === 'free'
                ? 0.27
                : X * 0.08;
        const dv = m === 'gravity' ? 0.86 : m === 'spring' ? min(0.225, M.amp * M.w * 0.14 || 0.225) : Y * 0.09;
        const a = q + i * dq,
          u = v + j * dv;
        O.push({ q: M.pen ? D.wrap(a) : a, v: u, ...orbit(a, u) });
      }
    stepTime = m === 'spring' ? O[0].period / 4 : m === 'free' || m === 'gravity' ? 0.25 : 0.5;
  }
  ui.onchange = (k) => {
    if (k === 'mode') {
      configure();
      preset();
      init();
      return;
    }
    if (k === 'launchEnergy') {
      launchAt(s.launchEnergy, M);
      return;
    }
    if (k === 'back' || k === 'cloud' || k === 'field') {
      feedback = '';
      return;
    }
    if (k === 'scaled') {
      const time = t,
        wasPlaying = ui.playing;
      init();
      setTime(time);
      ui.playing = wasPlaying;
      return;
    }
    if (k.endsWith('Time')) {
      ui.playing = false;
      setTime(s[k]);
      return;
    }
    if (k === 'springStart' || k === 'barrier') preset();
    if (k.endsWith('X') || k.endsWith('V')) manual();
    init();
  };
  function states() {
    return s.cloud ? O : O.slice(0, 1);
  }
  function compose(inverse) {
    ui.playing = false;
    const a = inverse ? t : stepTime,
      b = inverse ? -t : stepTime;
    let err = 0;
    for (const o of states()) {
      const u = o.state(a),
        z = M.orbit(...u).state(b),
        ref = o.state(a + b);
      const dq = M.pen ? D.wrap(z[0] - ref[0]) : z[0] - ref[0];
      err = max(err, abs(dq) / M.X, abs(z[1] - ref[1]) / M.Y);
    }
    setTime(a + b);
    const n = states().length;
    lastError = err;
    feedback =
      (inverse
        ? 'Φ(−t) after Φ(t) compared with the initial state.'
        : 'Two advances of ' +
          f(stepTime, 3) +
          ' s compared with one advance of ' +
          f(2 * stepTime, 3) +
          ' s.') +
      ' Maximum error across ' +
      n +
      (n === 1 ? ' state' : ' states') +
      ' is ' +
      err.toExponential(3) +
      ' of an axis half-range. ' +
      (err > 1e-5 ? 'Nearby trajectories can diverge rapidly at the separatrix. ' : '') +
      'Unique trajectories and time-independent forces give the group law. A velocity flip alone cannot undo elapsed time.';
    return err;
  }
  ui.button('Time zero', () => {
    ui.playing = false;
    setTime(0);
  });
  ui.button('−Δt', () => {
    ui.playing = false;
    setTime(t - stepTime);
  });
  ui.button('+Δt', () => {
    ui.playing = false;
    setTime(t + stepTime);
  });
  ui.button('Two steps from 0', () => compose(false));
  ui.button('Apply inverse', () => compose(true));
  const apex = ui.button('At apex', () => {
    ui.playing = false;
    setTime(M.v / g);
  });
  function step(dt) {
    const sign = s.back ? -1 : 1;
    if (sign * t >= M.timeMax) t = 0;
    setTime(t + sign * dt);
    if (sign * t >= M.timeMax) ui.playing = false;
  }
  const px = (x) => mid + (x * half) / M.X,
    py = (v) => cy - (v * hy) / M.Y;
  const ex = (x) => L + ((x / M.X + 1) * (R - L)) / 2,
    ey = (h) => B - ((h - M.Emin) * (B - A)) / (M.Emax - M.Emin);
  function tx(x, y, v, col = INK, size = 15, align = 'left', wt = 600) {
    txt(c, x, y, v, size, col, align, wt);
  }
  function clipped(x, y, w, h) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
  }
  function curve(fn, x1, x2, n, col, lw, dash = []) {
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.setLineDash(dash);
    c.beginPath();
    let down = false;
    for (let i = 0; i <= n; i++) {
      const p = fn(x1 + ((x2 - x1) * i) / n);
      if (!p) down = false;
      else {
        if (down) c.lineTo(...p);
        else c.moveTo(...p);
        down = true;
      }
    }
    c.stroke();
    c.restore();
  }
  function regions(h) {
    if (M.m !== 'gravity' && h < 0) return [];
    if (M.m === 'spring') {
      const a = sqrt(max(0, (2 * h) / s.k));
      return [[-a, a]];
    }
    if (M.m === 'well') {
      const r = sqrt(max(0, h)),
        a = sqrt(max(0, 1 - r)),
        b = sqrt(1 + r);
      return r >= 1
        ? [[-b, b]]
        : [
            [-b, -a],
            [a, b],
          ];
    }
    if (M.m === 'pend') {
      const a = Math.acos(clamp(1 - h / g, -1, 1));
      return [[-a, a]];
    }
    if (M.m === 'gravity') return h < -M.X * 2 * g ? [] : [[-M.X, min(M.X, h / (2 * g))]];
    return [[-M.X, M.X]];
  }
  function level(h, col, w, dash = []) {
    for (const [x1, x2] of regions(h)) {
      if (x1 > x2) continue;
      for (const d of [-1, 1])
        curve(
          (z) => {
            const x = x1 + (x2 - x1) * (0.5 - 0.5 * cos(z));
            return [px(x), py(d * sqrt(max(0, (2 * (h - M.pot(x))) / M.mass)))];
          },
          0,
          pi,
          168,
          col,
          w,
          dash,
        );
    }
  }
  function direction(x, v, len, color, width) {
    const a = (v * half) / M.X,
      b = (-M.acc(x) * hy) / M.Y,
      n = Math.hypot(a, b);
    if (n < 1e-8) return;
    const r = len / n,
      X = px(x),
      Y = py(v);
    if (len > 20) arrow(c, X, Y, X + a * r, Y + b * r, color, width);
    else {
      const dx = a * r,
        dy = b * r;
      line(c, X - dx / 2, Y - dy / 2, X + dx / 2, Y + dy / 2, color, width);
      for (const k of [-1, 1])
        line(
          c,
          X + dx / 2,
          Y + dy / 2,
          X + 0.19 * dx + k * 0.18 * dy,
          Y + 0.19 * dy - k * 0.18 * dx,
          color,
          width,
        );
    }
  }
  // Sample a bounded trail directly in time; never connect the two chart edges.
  function elapsedTrail() {
    if (!t) return;
    const count = Math.ceil(abs(t) * 55),
      state = O[0].state;
    let [q, v] = state(0);
    c.save();
    c.beginPath();
    c.moveTo(px(q), py(v));
    for (let i = 1; i <= count; i++) {
      const [x, u] = state((t * i) / count);
      if (M.pen && abs(x - q) > pi) {
        const edge = q > 0 ? pi : -pi,
          edgeV = Math.sign(v) * sqrt(max(0, 2 * (M.h - M.crit)));
        c.lineTo(px(edge), py(edgeV));
        c.moveTo(px(-edge), py(edgeV));
      }
      c.lineTo(px(x), py(u));
      q = x;
      v = u;
    }
    c.strokeStyle = INK;
    c.lineWidth = 2.7;
    c.stroke();
    c.restore();
  }
  function turnPoints(h) {
    if (M.m === 'free') return [];
    return regions(h)
      .flat()
      .filter((q) => abs(M.pot(q) - h) < 1e-10 && abs(M.acc(q)) > 1e-10);
  }
  function plane(x, v) {
    const { X, Y, m, q, h, pen, crit, levels, scaled, amp, w } = M;
    tx(left, 28, scaled ? 'Scaled phase plane' : 'Phase plane', INK, 20);
    tx(right, 28, scaled ? 'ωt = ' + f(w * t, 3) : 't = ' + f(t, 3) + ' s', GOLD, 17, 'right');
    rect(c, left, top, right - left, bottom - top, '#f5f6f0', 0, GRID);
    clipped(left, top, right - left, bottom - top);
    for (let i = -3; i <= 3; i++) {
      line(
        c,
        px((X * i) / 4),
        top,
        px((X * i) / 4),
        bottom,
        i === 0 ? '#a1b3af' : '#e1e6de',
        i === 0 ? 1.5 : 1,
      );
      line(
        c,
        left,
        py((Y * i) / 4),
        right,
        py((Y * i) / 4),
        i === 0 ? '#a1b3af' : '#e1e6de',
        i === 0 ? 1.5 : 1,
      );
    }
    for (const z of levels) if (z !== crit) level(z, '#c8d6d0', 1.25);
    if (s.field)
      for (let i = -5; i <= 5; i++)
        for (let j = -4; j <= 4; j++) direction((i * X) / 5.55, (j * Y) / 4.5, 13, '#9aadab', 1.1);
    if (crit != null) level(crit, RED, 1.9, [5, 4]);
    level(h, TEAL, 2.6);
    elapsedTrail();
    if (crit != null && D.critical(h, crit)) level(crit, RED, 1.55, [5, 5]);
    for (const pos of turnPoints(h)) rect(c, px(pos) - 3.8, cy - 3.8, 7.6, 7.6, GOLD, 1, 'white');
    for (const [a, stable] of M.fix) {
      const u = px(a),
        z = py(0);
      if (stable) {
        dot(c, u, z, 5, '#fffdf7', INK);
        dot(c, u, z, 1.9, INK);
      } else {
        line(c, u - 5, z - 5, u + 5, z + 5, RED, 2.4);
        line(c, u - 5, z + 5, u + 5, z - 5, RED, 2.4);
      }
    }
    if (s.cloud)
      for (const o of O.slice(1)) {
        const [a, b] = o.state(t);
        dot(c, px(o.q), py(o.v), 3.3, '#fffdf7', BLUE);
        dot(c, px(a), py(b), 3.8, BLUE, '#fff');
      }
    if (m === 'spring' && ['left', 'right'].includes(s.springStart)) {
      // The two photographs have the same energy and opposite velocities.
      dot(c, px(0.3), py(0.8), 7, '#fffdf7', MUTED);
      dot(c, px(0.3), py(-0.8), 10, '#fffdf7', RED);
      dot(c, px(0.3), py(-0.8), 5, RED);
    }
    dot(c, px(q), py(M.v), 8, '#fffdf7', TEAL);
    direction(x, v, 32, INK, 2.5);
    dot(c, px(x), py(v), 6.1, TEAL, 'white');
    if (pen && abs(x) > pi - 0.12) {
      const adjacent = x - Math.sign(x) * 2 * pi;
      direction(adjacent, v, 32, INK, 2.5);
      dot(c, px(adjacent), py(v), 6.1, TEAL, 'white');
    }
    c.restore();
    for (const i of [-1, -0.5, 0, 0.5, 1]) {
      tx(
        px(i * X),
        bottom + 17,
        pen
          ? { '-1': '−π', '-0.5': '−π/2', 0: '0', 0.5: 'π/2', 1: 'π' }[i]
          : f((i * X) / (scaled ? amp : 1), 2),
        MUTED,
        13,
        'center',
      );
      tx(left - 8, py(i * Y), f((i * Y) / (scaled ? w * amp : 1), scaled ? 2 : 1), MUTED, 13, 'right');
    }
    tx(left, top - 11, scaled ? 'v / (Aω)' : pen ? 'ω (rad/s)' : 'v (m/s)', MUTED, 13);
    tx(
      right,
      top - 11,
      scaled ? 'x / A' : pen ? 'φ (rad)' : m === 'gravity' ? 'y (m)' : 'x (m)',
      MUTED,
      13,
      'right',
    );
    dot(c, left + 3, 433, 5.5, TEAL);
    tx(left + 15, 433, 'Current', TEAL, 14);
    dot(c, left + 98, 433, 5.5, '#fffdf7', TEAL);
    tx(left + 110, 433, 'Initial', TEAL, 14);
    if (s.cloud) {
      dot(c, left + 179, 433, 4, BLUE);
      tx(left + 190, 433, 'Nearby', BLUE, 14);
    }
    if (turnPoints(h).length) {
      rect(c, left + 267, 429, 8, 8, GOLD, 1);
      tx(left + 282, 433, 'Turn', GOLD, 14);
    }
    if (M.fix.length) {
      dot(c, left + 338, 433, 5, '#fffdf7', INK);
      dot(c, left + 338, 433, 1.9, INK);
      tx(left + 350, 433, 'Stable', INK, 14);
    }
    tx(left, 461, 'Δt = ' + f(stepTime, 3) + ' s' + (m === 'spring' ? '  (¼ period)' : ''), MUTED, 15);
    tx(right, 461, 'Drag to set a state', MUTED, 14, 'right');
  }
  function energy(x, v) {
    const { X, m, pen, mass, h, crit } = M,
      p = M.pot(x),
      kin = (mass * v * v) / 2;
    tx(L - 10, 28, 'Energy (J)', INK, 20);
    tx(R, 28, 'E = ' + f(h), GOLD, 17, 'right');
    tx(L - 10, 51, M.law, MUTED, 14);
    tx(R, 51, pen ? 'φ (rad)' : m === 'gravity' ? 'y (m)' : 'x (m)', MUTED, 13, 'right');
    rect(c, L, A, R - L, B - A, '#f5f6f0', 0, GRID);
    clipped(L, A, R - L, B - A);
    for (const [a, b] of regions(h)) rect(c, ex(a), A, ex(b) - ex(a), B - A, '#e1efe7');
    line(c, L, ey(0), R, ey(0), '#c2cfc6', 1);
    if (crit != null) line(c, L, ey(crit), R, ey(crit), RED, 1.6, [4, 4]);
    curve((q) => [ex(q), ey(M.pot(q))], -X, X, 240, TEAL, 2.4);
    line(c, L, ey(h), R, ey(h), GOLD, 2);
    for (const q of turnPoints(h)) rect(c, ex(q) - 3.5, ey(h) - 3.5, 7, 7, GOLD, 1, 'white');
    line(c, ex(x), ey(p), ex(x), ey(h), BLUE, 3.1);
    dot(c, ex(x), ey(p), 4.8, TEAL, 'white');
    dot(c, ex(x), ey(h), 4.3, GOLD, 'white');
    c.restore();
    tx(L - 8, A + 2, f(M.Emax, 1), MUTED, 12, 'right');
    tx(L - 8, ey(0), '0', MUTED, 12, 'right');
    if (M.Emin < -1 && m === 'gravity') tx(L - 8, B, f(M.Emin, 0), MUTED, 12, 'right');
    tx(L, 234, 'U = ' + f(p), TEAL, 15);
    tx(R, 234, 'T = ' + f(kin), BLUE, 15, 'right');
    if (!pen) {
      line(c, L, 276, R, 276, MUTED, 1.8);
      for (const [a, stable] of M.fix) line(c, ex(a), 266, ex(a), 285, stable ? INK : RED, 1.6);
      if (m === 'spring') {
        const u = ex(x) - 9,
          len = u - L;
        c.save();
        c.strokeStyle = MUTED;
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(L, 267);
        for (let i = 1; i < 17; i++) c.lineTo(L + (len * i) / 17, 267 + (i % 2 ? 5 : -5));
        c.lineTo(u, 267);
        c.stroke();
        c.restore();
        rect(c, u, 258, 18, 18, TEAL, 3);
      } else dot(c, ex(x), 267, 8, TEAL, 'white');
      tx(L, 299, f(-X) + ' m', MUTED, 13);
      tx(R, 299, f(X) + ' m', MUTED, 13, 'right');
    } else {
      const u = (L + R) / 2,
        z = 283;
      line(c, u, z, u + 32 * sin(x), z + 32 * cos(x), TEAL, 2.8);
      dot(c, u, z, 3, INK);
      dot(c, u + 32 * sin(x), z + 32 * cos(x), 7, TEAL);
      tx(L, z, '−π', MUTED, 14);
      tx(R, z, '+π', MUTED, 14, 'right');
    }
    const a = M.acc(x),
      stationary = abs(M.v) === 0 && abs(M.acc(M.q)) < 1e-12;
    const tag = stationary
      ? m === 'free'
        ? 'At rest'
        : crit != null && D.critical(h, crit)
          ? 'Unstable equilibrium'
          : 'Stable equilibrium'
      : abs(v) < 1e-12
        ? 'Turning point'
        : abs(a) < 1e-12
          ? 'Zero acceleration'
          : v * a > 0
            ? 'Speed increasing'
            : 'Speed decreasing';
    line(c, L - 10, 326, R, 326, GRID);
    tx(L - 10, 348, tag, INK, 17);
    const what =
      crit != null
        ? D.critical(h, crit)
          ? stationary
            ? 'At barrier energy'
            : 'On separatrix'
          : h > crit
            ? pen
              ? v < 0
                ? 'Negative rotation'
                : 'Positive rotation'
              : 'Crosses the ridge'
            : pen
              ? 'Below rotation threshold'
              : 'Confined to one well'
        : m === 'spring'
          ? 'Clockwise phase flow'
          : m === 'free'
            ? 'Horizontal phase flow'
            : 'Parabolic energy level';
    tx(L - 10, 373, what, crit != null ? RED : MUTED, 15);
    const period = O[0].period;
    tx(
      L - 10,
      399,
      Number.isFinite(period) && !stationary
        ? 'Period  ' + f(period, 3) + ' s'
        : stationary
          ? 'Fixed phase point'
          : 'No finite period',
      MUTED,
      15,
    );
    tx(
      L - 10,
      431,
      pen
        ? '∂E/∂φ = ' + reading(-mass * a) + ' J/rad'
        : '∂E/∂' + (m === 'gravity' ? 'y' : 'x') + ' = ' + reading(-mass * a) + ' N',
      MUTED,
      14,
    );
    tx(
      L - 10,
      456,
      pen ? '∂E/∂ω = ' + reading(mass * v) + ' kg·m²/s' : '∂E/∂v = ' + reading(mass * v) + ' kg·m/s',
      MUTED,
      14,
    );
  }
  function draw() {
    const { m, pen, h, comment } = M,
      [x, v] = O[0].state(t),
      a = M.acc(x);
    apex.hidden = m !== 'gravity';
    plane(x, v);
    energy(x, v);
    ui.stats([
      [pen ? 'Angle φ' : m === 'gravity' ? 'Height y' : 'Position x', reading(x, 3) + (pen ? ' rad' : ' m')],
      [pen ? 'Angular velocity' : 'Velocity', reading(v, 3) + (pen ? ' rad/s' : ' m/s')],
      [pen ? 'Angular acceleration' : 'Acceleration', reading(a, 3) + (pen ? ' rad/s²' : ' m/s²')],
      ['Total energy', reading(h, 3) + ' J'],
    ]);
    const off = s.cloud
      ? O.filter((o) => {
          const [q, u] = o.state(t);
          return abs(q) > M.X || abs(u) > M.Y;
        }).length
      : 0;
    const photo = m === 'spring' && ['left', 'right'].includes(s.springStart);
    const hint = photo
      ? ' The lower red ring marks the left-moving launch. Its velocity and acceleration both point left, so it gains speed.'
      : m === 'spring' && M.amp > 0
        ? ' Intercepts ±A = ±' + f(M.amp, 3) + ' m and ±Aω = ±' + f(M.amp * M.w, 3) + ' m/s.'
        : M.crit
          ? ' Crosses mark unstable equilibria.'
          : '';
    ui.note(
      (feedback ? '<b>' + feedback + '</b> ' : '') +
        comment +
        hint +
        ' Drag the gold line to set E = U + T. Shading marks U ≤ E. The teal contour shows the whole level. The dark trail shows elapsed motion. Arrows show forward direction only.' +
        (M.crit ? ' The dashed curve separates motions.' : '') +
        (s.cloud ? ' Nearby states keep their own energies. No two can coincide at one finite time.' : '') +
        (off ? ' ' + off + ' nearby states beyond the chart.' : ''),
    );
  }
  // Keep the chosen coordinate whenever possible. Otherwise find the nearest
  // position whose potential leaves a feasible kinetic energy, preserving sign.
  function launchAt(target, bounds) {
    const { m, q, v, mass, vmax, crit, pot, minLaunch, maxLaunch } = bounds;
    const h = clamp(target, minLaunch, maxLaunch);
    const cap = (mass * vmax * vmax) / 2,
      U = clamp(pot(q), h - cap, h);
    let x = q,
      reason = '';
    if (U !== pot(q)) {
      reason =
        pot(q) > h
          ? 'The selected position needs more potential energy. '
          : 'The required speed exceeds the launch range. ';
      const sign = q < 0 ? -1 : 1;
      if (m === 'gravity') x = U / (mass * g);
      if (m === 'spring') x = sign * sqrt((2 * U) / s.k);
      if (m === 'pend') x = sign * Math.acos(clamp(1 - U / g, -1, 1));
      if (m === 'well') {
        const r = sqrt(U),
          inner = sqrt(max(0, 1 - r)),
          outer = sqrt(1 + r);
        x = sign * (r <= 1 && abs(abs(q) - inner) < abs(abs(q) - outer) ? inner : outer);
      }
    }
    let kinetic = max(0, h - pot(x));
    if (kinetic < 16 * Number.EPSILON * max(1, abs(h))) kinetic = 0;
    manual();
    inputs(x, (v < 0 ? -1 : 1) * sqrt((2 * kinetic) / mass));
    init();
    feedback =
      (target !== h ? 'Energy outside the launch range. ' : '') +
      reason +
      'Launch at ' +
      f(M.q, 3) +
      (M.pen ? ' rad' : ' m') +
      ' with E = ' +
      f(M.h, 4) +
      ' J.' +
      (crit && D.critical(h, crit) ? ' This is the critical level.' : '');
  }
  function pointer(x, y, type) {
    if (type === 'up') {
      drag = '';
      return;
    }
    if (type === 'down') {
      drag =
        x >= left && x <= right && y >= top && y <= bottom
          ? 'phase'
          : x >= L && x <= R && y >= A && y <= B
            ? 'energy'
            : '';
      dragBounds = M;
    }
    if (!drag) return;
    const { crit, pen, fix, X, Y, xmax, vmax, Emin, Emax } = dragBounds;
    let limited = false;
    manual();
    if (drag === 'phase') {
      let q = ((x - mid) * X) / half,
        v = ((cy - y) * Y) / hy;
      if (abs(y - cy) < 6) v = 0;
      for (const [r] of fix) if (abs(mid + (r * half) / X - x) < 7) q = r;
      limited = abs(q) > (pen ? pi : xmax) || abs(v) > vmax;
      inputs(
        pen ? (Math.round((q * 180) / pi) * pi) / 180 : Math.round(q * 100) / 100,
        Math.round(v * 100) / 100,
      );
    } else {
      let h = Emin + ((B - y) * (Emax - Emin)) / (B - A);
      if (crit != null && abs(crit - h) < (7 * (Emax - Emin)) / (B - A)) h = crit;
      launchAt(h, dragBounds);
      return;
    }
    init();
    if (limited) feedback = 'This launch is at a slider limit.';
  }
  function reset() {
    configure();
    preset();
    init();
  }
  reset();
  return {
    draw,
    step,
    reset,
    pointer,
    compose,
    regions,
    snapshot: () => ({ t, M, O, lastError, stepTime, state: O[0].state(t) }),
  };
});
