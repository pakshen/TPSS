lab(8, (ui) => {
  const { ctx: c, s } = ui,
    { sin, cos, abs } = Math;
  const modes = [
    ['turn', 'A reversing trolley'],
    ['rise', 'From secant to tangent'],
    ['wheel', 'A pin on a wheel'],
    ['tracks', 'Passing on parallel tracks'],
  ];
  ui.select('mode', 'Motion', modes, 'turn');
  ui.range('t', 'Observation time', 0, 4, 0.01, 2, 's');
  ui.range('x0', 'Initial position', -4, 6, 0.5, 3, 'm');
  ui.range('v0', 'Initial velocity', -4, 6, 0.5, 4, 'm/s');
  ui.range('a', 'Acceleration', -4, 4, 0.25, -2, 'm/s²');
  ui.range('R', 'Wheel radius', 0.1, 0.6, 0.05, 0.2, 'm');
  ui.range('w', 'Angular speed', 0.5, 6, 0.5, 5, 'rad/s');
  ui.select(
    'axis',
    'Component',
    [
      [0, 'Horizontal · x'],
      [1, 'Vertical · y'],
    ],
    1,
  );
  ui.range('h', 'Secant interval h', 0.01, 1, 0.01, 0.1, 's');
  ui.check('back', 'Use preceding interval', false);
  ui.range('n', 'Area rectangles', 1, 40, 1, 4, '');
  ui.select(
    'sample',
    'Sample point',
    [
      [0, 'Left edge'],
      [0.5, 'Midpoint'],
      [1, 'Right edge'],
    ],
    0,
  );
  ui.check('boxes', 'Show area rectangles', true);
  const quiz = {
    turn: [
      'The trolley follows x = 3 + 4t − t² for four seconds. Which pair gives displacement and distance?',
      ['0 m and 8 m', '8 m and 0 m', '4 m and 4 m'],
      0,
      'At 2 s the trolley turns at 7 m. It travels 4 m in each direction, ending at 3 m.',
    ],
    rise: [
      'For x = t² in SI units, what slope do both sides approach at t = 2 s?',
      ['2 m/s', '4 m/s', '5 m/s'],
      1,
      'The forward mean velocity is 4 + h for this example. As h approaches zero the slope approaches 4 m/s.',
    ],
    wheel: [
      'At the top of a uniformly rotating wheel, what is zero?',
      ['The pin’s speed', 'Its acceleration', 'Its vertical velocity'],
      2,
      'The velocity points horizontally. The acceleration points down towards the centre.',
    ],
    tracks: [
      'When both trolleys have x = 4 m, what else is needed to decide if they collide?',
      ['Their masses', 'Their transverse positions', 'A different time origin'],
      1,
      'The tracks differ in y. Equal longitudinal coordinates do not imply a shared position.',
    ],
  };
  const toTop = ui.button('Pin at top', () => {
    ui.playing = false;
    ui.set('t', Math.PI / (2 * s.w));
  });
  function layout() {
    toTop.hidden = s.mode !== 'wheel';
    for (const k of ['x0', 'v0', 'a']) ui.show(k, s.mode === 'turn');
    for (const k of ['R', 'w', 'axis']) ui.show(k, s.mode === 'wheel');
    ui.show('n', s.boxes);
    ui.show('sample', s.boxes);
    ui.quiz(...quiz[s.mode]);
  }
  layout();
  ui.onchange = (k) => {
    ui.playing = false;
    if (k === 'mode' || k === 'boxes') layout();
  };
  const pos = (x) => Math.max(0, Math.min(4, x));
  function step(d) {
    const z = pos((s.t >= 4 ? 0 : s.t) + d * 0.65);
    ui.set('t', z);
    if (z === 4) ui.playing = false;
  }
  ui.button('Start', () => {
    ui.playing = false;
    ui.set('t', 0);
  });
  ui.button('At 2 s', () => {
    ui.playing = false;
    ui.set('t', 2);
  });
  ui.button('At 4 s', () => {
    ui.playing = false;
    ui.set('t', 4);
  });
  function values(t) {
    if (s.mode === 'wheel') {
      const a = s.w * t,
        x = s.R * cos(a),
        y = s.R * sin(a);
      return s.axis ? [y, s.w * x, -s.w * s.w * y] : [x, -s.w * y, -s.w * s.w * x];
    }
    if (s.mode === 'tracks') return [2 * t, 2, 0];
    if (s.mode === 'rise') return [t * t, 2 * t, 2];
    return [s.x0 + s.v0 * t + 0.5 * s.a * t * t, s.v0 + s.a * t, s.a];
  }
  function rectangles(t, sample) {
    const width = t / s.n;
    let sum = 0;
    for (let i = 0; i < s.n; i++) sum += width * values((i + sample) * width)[1];
    return sum;
  }
  function model(t = s.t) {
    const [x, v, a] = values(t),
      z = values(0)[0],
      dx = x - z;
    const h = ((s.back ? t - s.h < 0 : t + s.h <= 4) ? 1 : -1) * s.h;
    const sec = (values(t + h)[0] - x) / h;
    const turn = s.a ? -s.v0 / s.a : -1;
    const dist =
      s.mode === 'wheel'
        ? s.R * abs(s.w) * t
        : s.mode === 'turn' && turn > 0 && turn < t
          ? abs(values(turn)[0] - z) + abs(x - values(turn)[0])
          : abs(dx);
    const left = rectangles(t, 0),
      right = rectangles(t, 1),
      sum = rectangles(t, s.sample);
    const areaGoal = t === 4 && Math.max(abs(left - dx), abs(right - dx)) < 1;
    const slopeGoal = t === 2 && abs(sec - v) <= 0.05 + 1e-12;
    return { t, x, v, a, z, dx, h, sec, turn, dist, left, right, sum, areaGoal, slopeGoal };
  }
  function draw() {
    const { t, x, v, a, z, dx, h, sec, turn, dist, left, right, sum, areaGoal, slopeGoal } = model();
    const wh = s.mode === 'wheel',
      tw = s.mode === 'tracks',
      dim = wh && s.axis ? 'y' : 'x',
      F = values;
    const data = Array.from({ length: 241 }, (_, i) => F(i / 60));
    const X = (p) => 409 + 90 * p;
    rect(c, 15, 16, 298, 448, '#edf4ef', 10);
    txt(
      c,
      34,
      42,
      wh ? 'Circular trajectory' : tw ? 'Two separate tracks' : 'Straight track',
      18,
      INK,
      'left',
      700,
    );
    let range = data.map((r) => r[0]),
      lo = Math.min(...range, 0),
      hi = Math.max(...range, 1);
    if (s.mode === 'turn' && turn > 0 && turn < 4) {
      lo = Math.min(lo, F(turn)[0]);
      hi = Math.max(hi, F(turn)[0]);
    }
    if (wh) {
      let p = 161,
        q = 175,
        r = 93,
        th = s.w * t,
        xx = p + r * cos(th),
        yy = q - r * sin(th);
      dot(c, p, q, r + 4, INK);
      dot(c, p, q, r + 2, '#a8c5c0');
      dot(c, p, q, r - 4, '#fffdf7', TEAL);
      for (let i = 0; i < 12; i++) {
        const a = th + (Math.PI * i) / 6;
        line(c, p, q, p + (r - 4) * cos(a), q - (r - 4) * sin(a), '#c5d7d0', 2);
        dot(c, p + r * cos(a), q - r * sin(a), 1.6, INK);
      }
      line(c, p - r - 14, q, p + r + 14, q, MUTED, 1, [3, 4]);
      line(c, p, q - r - 14, p, q + r + 14, MUTED, 1, [3, 4]);
      txt(c, 283, q, 'x', 15, INK, 'center');
      txt(c, p, 61, 'y', 15, INK, 'center');
      line(c, p, q, xx, yy, INK, 2);
      dot(c, p, q, 8, INK);
      dot(c, p, q, 4, '#e9f0eb');
      dot(c, xx, yy, 7, '#ffb358', INK);
      arrow(c, xx, yy, xx - 39 * sin(th), yy - 39 * cos(th), RED, 3);
      arrow(c, xx, yy, xx - 43 * cos(th), yy + 43 * sin(th), BLUE, 3);
      let tx = s.axis ? p : xx,
        ty = s.axis ? yy : q;
      line(c, xx, yy, tx, ty, TEAL, 1.8, [4, 4]);
      dot(c, tx, ty, 4.5, TEAL);
      txt(c, 164, 295, 'Direction only', 14, MUTED, 'center');
      arrow(c, 59, 319, 79, 319, RED, 2.5);
      arrow(c, 59, 344, 79, 344, BLUE, 2.5);
      txt(c, 164, 320, 'Speed   ' + fmt(s.R * s.w) + ' m/s', 16, RED, 'center', 700);
      txt(c, 164, 345, '|a|   ' + fmt(s.R * s.w ** 2) + ' m/s²', 16, BLUE, 'center', 700);
    } else {
      if (tw) {
        lo = 0;
        hi = 8;
      }
      const xp = (p) => 60 + (206 * (p - lo)) / (hi - lo);
      function cart(p, y, vv, aa, color) {
        const xx = xp(p);
        for (let i = 0; i <= 20; i++) {
          const x0 = 60 + i * 10.3;
          line(c, x0, y + 12, x0, y + (i % 5 === 0 ? 21 : 17), MUTED, 1);
        }
        rect(c, 34, y + 11, 260, 3, INK, 1);
        rect(c, xx - 21, y - 16, 42, 19, color, 4, INK);
        rect(c, xx - 25, y - 2, 50, 5, INK, 1);
        line(c, xx - 14, y - 11, xx + 14, y - 11, '#ffffffaa', 2);
        for (let i of [-1, 1]) {
          dot(c, xx + i * 13, y + 6, 6, INK);
          dot(c, xx + i * 13, y + 6, 2, '#fffdf7');
        }
        if (abs(vv) > 1e-12) arrow(c, xx, y - 29, xx + Math.sign(vv) * 36, y - 29, RED, 2.8);
        if (abs(aa) > 1e-12) arrow(c, xx, y - 53, xx + Math.sign(aa) * 36, y - 53, BLUE, 2.8);
        txt(c, xx, y + 34, fmt(p, 2) + ' m', 14, INK, 'center', 650);
      }
      if (tw) {
        cart(x, 109, v, 0, TEAL);
        cart(6 - t, 190, -1, 0, GOLD);
        txt(c, 164, 252, 'Configuration (x₁, x₂) in m', 14.5, INK, 'center', 650);
        txt(c, 105, 277, 'x₂', 14, INK, 'center');
        txt(c, 288, 350, 'x₁', 14, INK, 'center');
        const cfg = (u) => [121 + u * 24, 350 - (6 - u) * 12];
        line(c, 114, 350, 270, 350, MUTED);
        line(c, 121, 352, 121, 268, MUTED);
        line(c, ...cfg(0), ...cfg(4), TEAL, 2.2);
        dot(c, ...cfg(t), 5, RED);
        txt(c, 164, 369, '(' + fmt(2 * t, 1) + ', ' + fmt(6 - t, 1) + ')', 15, INK, 'center');
      } else {
        txt(
          c,
          34,
          70,
          s.mode === 'turn' ? 'x = x₀ + v₀ t + ½ a t²' : 'x = b t²     ·     b = 1 m/s²',
          16,
          TEAL,
          'left',
          600,
        );
        cart(x, 160, v, a, TEAL);
        line(c, xp(z), 222, xp(x), 222, TEAL, 2.2);
        for (let i = 8; i >= 0; i--) dot(c, xp(F(i / 2)[0]), 222, 3.5, i / 2 <= t ? TEAL : '#fffdf7', TEAL);
        txt(c, 162, 244, 'Position marks every 0.5 s', 14, MUTED, 'center');
        txt(c, 163, 276, 'Speed   ' + fmt(abs(v)) + ' m/s', 16, INK, 'center', 650);
        txt(c, 163, 305, 'Velocity   ' + fmt(v) + ' m/s', 16, RED, 'center', 650);
        txt(c, 163, 334, 'Acceleration   ' + fmt(a) + ' m/s²', 16, BLUE, 'center', 650);
      }
    }
    txt(c, 164, 400, 't = ' + fmt(t) + ' s', 21, INK, 'center', 700);
    txt(c, 164, 434, 'Drag along any graph to seek', 14, MUTED, 'center');
    for (let j = 0; j < 3; j++) {
      let mid = 90 + 145 * j,
        low = Math.min(...data.map((r) => r[j]), tw && j === 1 ? -1 : 0),
        high = Math.max(...data.map((r) => r[j]), 0);
      if (tw && j === 0) {
        low = 0;
        high = 8;
      }
      if (high - low < 1e-9) {
        low = -1;
        high = 1;
      }
      if (wh) {
        high = s.R * s.w ** j;
        low = -high;
      }
      if (!j && !tw && !wh) {
        low = lo;
        high = hi;
      }
      const Y = (y) => mid + 52 - (104 * (y - low)) / (high - low),
        col = [TEAL, RED, BLUE][j];
      const label = [
        dim + ' (m)',
        'v' + (dim === 'y' ? 'ᵧ' : 'ₓ') + ' (m/s)',
        'a' + (dim === 'y' ? 'ᵧ' : 'ₓ') + ' (m/s²)',
      ][j];
      txt(c, 334, mid - 67, label, 14.5, col, 'left', 700);
      txt(c, 768, mid - 67, fmt(F(t)[j], 2), 15, col, 'right', 680);
      if (!j && tw) txt(c, 461, mid - 67, 'A solid   ·   B dashed', 13, MUTED);
      if (!j && !tw) {
        line(c, 446, mid - 67, 466, mid - 67, BLUE, 2);
        txt(c, 471, mid - 67, 'Tangent', 13, MUTED);
        line(c, 545, mid - 67, 565, mid - 67, GOLD, 2, [5, 3]);
        txt(c, 570, mid - 67, 'Secant', 13, MUTED);
      }
      if (j === 1) txt(c, 494, mid - 67, 'Signed area ' + fmt(dx, 2) + ' m', 14, INK);
      for (let k = 0; k <= 4; k++) {
        line(c, X(k), mid - 52, X(k), mid + 52, GRID, 1);
        if (j === 2) txt(c, X(k), 452, k + ' s', 13, MUTED, 'center');
      }
      for (let m of [low, high]) txt(c, 397, Y(m), fmt(m, 1), 13, MUTED, 'right');
      line(c, X(0), Y(0), X(4), Y(0), MUTED, 1.1);
      line(c, X(0), mid - 52, X(0), mid + 52, MUTED, 1.1);
      c.save();
      c.beginPath();
      c.rect(408, mid - 54, 362, 108);
      c.clip();
      if (j === 1) {
        // Split the shaded area at roots so opposite signs never share a polygon.
        const breaks = [0];
        if (wh) {
          for (let j = s.axis ? 0.5 : 1; (j * Math.PI) / s.w < t; j++) breaks.push((j * Math.PI) / s.w);
        } else if (s.mode === 'turn' && turn > 0 && turn < t) breaks.push(turn);
        breaks.push(t);
        for (let k = 1; k < breaks.length; k++) {
          const l = breaks[k - 1],
            r = breaks[k];
          c.beginPath();
          c.moveTo(X(l), Y(0));
          for (let i = 0; i <= 100; i++) {
            let u = l + ((r - l) * i) / 100;
            c.lineTo(X(u), Y(F(u)[1]));
          }
          c.lineTo(X(r), Y(0));
          c.closePath();
          c.fillStyle = F((l + r) / 2)[1] >= 0 ? '#a9dbcf' : '#e9baaa';
          c.fill();
        }
        if (s.boxes && t > 0) {
          for (let k = 0; k < s.n; k++) {
            let h = t / s.n,
              yy = Y(F((k + s.sample) * h)[1]);
            rect(c, X(k * h), Y(0), h * 90, yy - Y(0), null, 0, '#79623a');
          }
        }
      }
      c.beginPath();
      data.forEach((q, i) => (i ? c.lineTo(X(i / 60), Y(q[j])) : c.moveTo(X(0), Y(q[j]))));
      c.strokeStyle = col;
      c.lineWidth = 2.5;
      c.stroke();
      if (tw) line(c, X(0), Y([6, -1, 0][j]), X(4), Y([2, -1, 0][j]), GOLD, 2.1, [6, 3]);
      if (!j && !tw) {
        line(c, X(t - 0.85), Y(x - 0.85 * v), X(t + 0.85), Y(x + 0.85 * v), BLUE, 1.8);
        line(c, X(t - 1), Y(x - sec), X(t + 1), Y(x + sec), GOLD, 2.2, [5, 3]);
        dot(c, X(t + h), Y(F(t + h)[0]), 4.5, GOLD);
      }
      if (tw && j === 0) dot(c, X(t + h), Y(F(t + h)[0]), 4.5, '#fffdf7', TEAL);
      c.restore();
      if (tw) {
        dot(c, X(t), Y([6 - t, -1, 0][j]), 7, '#fffdf7', GOLD);
        if (j === 2) txt(c, 516, mid - 67, 'A and B both at zero', 14, MUTED);
      }
      line(c, X(t), mid - 52, X(t), mid + 52, INK, 1, [3, 4]);
      dot(c, X(t), Y(F(t)[j]), 4, col);
    }
    ui.stats([
      ['Distance', fmt(dist) + ' m'],
      ['Δ' + dim, fmt(dx) + ' m'],
      ['Secant slope', fmt(sec) + ' m/s'],
      ['Tangent slope', fmt(v) + ' m/s'],
    ]);
    const task = {
      turn:
        'For a round trip set a nonzero launch speed and return at 4 s. ' +
        (t === 4
          ? dist > 0 && abs(dx) < 1e-10
            ? '<b>Round trip complete.</b>'
            : 'Adjust velocity or acceleration to return.'
          : ''),
      rise:
        t === 4
          ? 'Left ' +
            fmt(left) +
            ' m, right ' +
            fmt(right) +
            ' m. ' +
            (areaGoal ? '<b>Both errors are below 1 m.</b>' : 'Increase n until both errors are below 1 m.')
          : t === 2
            ? slopeGoal
              ? '<b>Within 0.05 m/s of the tangent.</b>'
              : 'Shrink h until the slope is within 0.05 m/s of the tangent.'
            : 'Try 2 s for a slope test or 4 s for the area challenge.',
      wheel: 'The pin travels an arc of length R|ω|t. At the top vᵧ vanishes, while aᵧ = −Rω².',
      tracks:
        'A follows x₁ = 2t and B follows x₂ = 6 − t. ' +
        (t === 2
          ? '<b>Both read 4 m.</b> Separate lanes prevent a collision.'
          : 'Seek the instant their x coordinates agree.'),
    };
    ui.note(
      task[s.mode] +
        ' ' +
        (wh
          ? 'The graphs track one component of r = R(cos ωt, sin ωt). The velocity is tangent to the wheel. Acceleration a = −ω²r points inward. '
          : tw
            ? 'Graph values refer to A. The gold dashed line tracks B. '
            : 'Arrows show velocity (rust, nearer the cart) and acceleration (blue) by direction only. ') +
        (tw ? 'A’s secant and tangent coincide. The sample uses h = ' : 'The dashed secant uses h = ') +
        fmt(h) +
        ' s' +
        (s.back !== h < 0 ? ' to stay inside the interval' : '') +
        '. ' +
        (s.boxes
          ? '<b>Rectangle sum ' +
            fmt(sum) +
            ' m</b> over [0, ' +
            fmt(t) +
            '] s. Absolute error ' +
            fmt(abs(sum - dx), 3) +
            ' m.'
          : 'Shading above zero adds displacement. Shading below zero subtracts it.') +
        (s.mode === 'rise'
          ? ' Increasing velocity puts the left sum below the right. For oscillating velocity the two sums need not bound the integral.'
          : ''),
    );
  }
  function pointer(x, y, type) {
    if (x >= 397 && x <= 782 && y > 20 && y < 450) {
      ui.playing = false;
      ui.set('t', Math.round(pos((x - 409) / 90) * 100) / 100);
    }
  }
  return { draw, step, reset: layout, pointer, model, values, rectangles };
});
