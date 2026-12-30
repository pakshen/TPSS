// Newtonian observations. Keep absolute readings, elapsed time and event
// times distinct, even when the replay has not yet reached an event.
const galMotion = (() => {
  function records({ mode, V, X, gap, station, watch, prog }) {
    const simultaneous = mode === 'ends',
      elapsed = gap * (prog / 100);
    const record = (u, xi) => ({
      u,
      xi,
      x: X + V * u + xi,
      t: station + u,
      prime: watch + u,
      occurred: elapsed >= u,
    });
    const A = record(simultaneous ? gap : 0, mode === 'tap' ? 6 : 0);
    const B = record(gap, simultaneous ? 12 : A.xi);
    return { A, B, elapsed, dt: B.u - A.u, dx: B.x - A.x, dxPrime: B.xi - A.xi };
  }
  function drop({ speed, duration, cup, p }) {
    const t = duration * (p / 100),
      H = (9.81 * duration ** 2) / 2;
    return {
      t,
      H,
      advance: speed * t,
      remaining: Math.max(0, H - (9.81 * t * t) / 2),
      caught: Math.abs(cup) <= 0.12,
    };
  }
  function disc({ mode, speed: V, radius: R, brake: b }, t) {
    const braking = mode === 'brake',
      turn = mode === 'curve';
    const stop = braking ? Math.min(t, V / b) : 0;
    const angle = turn ? (V * t) / R : 0,
      cs = Math.cos(angle),
      sn = Math.sin(angle);
    const x = turn ? R * sn : braking ? V * stop - (b * stop * stop) / 2 : V * t;
    const y = turn ? 2 * R * Math.sin(angle / 2) ** 2 : 0;
    const train = braking && t >= V / b ? 0 : V - b * stop;
    const dx = V * t - x,
      dy = -y;
    // Rotate the relative position by −θ. The derivative in these axes
    // has speed Vθ during a bend, including the rotation of the basis.
    return {
      x,
      y,
      angle,
      disc: V * t,
      a: dx * cs + dy * sn,
      b: dy * cs - dx * sn,
      train,
      rel: turn ? V * angle : V - train,
    };
  }
  function hitTarget(s) {
    return Math.abs(s.target - disc(s, 1).a) <= 0.05 + 1e-12;
  }
  function toCarriage({ b, V, tau }, { x, t, v, a }) {
    return { x: x - b - V * t, t: t - tau, v: v - V, a };
  }
  function toPlatform({ b, V, tau }, { x, t, v, a }) {
    return { x: x + b + V * (t + tau), t: t + tau, v: v + V, a };
  }
  function probe(s, t = s.t) {
    const { b, V, u, a, lag } = s;
    const event = { x: u * t + (a * t * t) / 2, t, v: u + a * t, a },
      prime = toCarriage(s, event);
    const rear = b + V * t,
      front = b + V * (t + lag) + 12;
    return { event, prime, rear, front, separation: front - rear };
  }
  return { records, drop, disc, hitTarget, toCarriage, toPlatform, probe };
})();

// Four modules share the same railway, observer and event notation.
const galDraw = (() => {
  function path(c, points, fill, stroke = null, w = 1.4) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function clock(c, x, y, t, hue) {
    dot(c, x, y, 23, '#fffdf7', hue);
    for (let i = 0; i < 60; i += 5) {
      const a = (i * Math.PI) / 30;
      line(c, x + 17 * Math.sin(a), y - 17 * Math.cos(a), x + 21 * Math.sin(a), y - 21 * Math.cos(a), hue, 1.5);
    }
    const a = (t * Math.PI) / 30;
    line(c, x, y, x + 17 * Math.sin(a), y - 17 * Math.cos(a), hue, 2.6);
    dot(c, x, y, 3, hue);
  }
  function rail(c, x0, y, scale, phase) {
    c.save();
    c.beginPath();
    c.rect(16, y - 83, 768, 94);
    c.clip();
    const step = scale * 9,
      left = 16 + ((((x0 + phase * scale - 16) % step) + step) % step);
    // Low distant roofs, trackside poles and sleepers translate together.
    for (let x = left - step; x < 785; x += step) {
      for (const [a, b, h] of [
        [0, 0.27, 17],
        [0.34, 0.65, 28],
        [0.66, 0.93, 22],
      ]) {
        const X = x + a * step,
          w = (b - a) * step;
        rect(c, X, y - h, w, h, '#dce7e250');
        path(
          c,
          [
            [X, y - h],
            [X + w / 2, y - h - 6],
            [X + w, y - h],
          ],
          null,
          '#cbd9d4',
          1,
        );
        for (let i = 4; i < w - 4; i += 11) rect(c, X + i, y - h + 5, 4, 6, '#d2e1da');
      }
      line(c, x, y - 76, x, y, '#cad7d1', 2);
      line(c, x - 12, y - 72, x + 12, y - 72, '#cad7d1', 3);
      line(c, x - 11, y - 76, x - 11, y - 71, '#a9bcb5', 2);
      line(c, x + 11, y - 76, x + 11, y - 71, '#a9bcb5', 2);
      path(
        c,
        [
          [x, y - 72],
          [x + 0.3 * step, y - 67],
          [x + 0.6 * step, y - 66],
          [x + step, y - 72],
        ],
        null,
        '#cad7d1',
        1.3,
      );
    }
    for (let x = left - Math.ceil((left + 32) / scale) * scale; x < 800; x += scale)
      line(c, x - 3, y + 3, x + 3, y + 3, '#a6b5ad', 3);
    line(c, 6, y, 794, y, INK, 1.6);
    line(c, 6, y + 6, 794, y + 6, '#9eafa9', 1);
    c.restore();
  }
  function carriage(c, x, y, k, hue = TEAL) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    const edge = '#25434a';
    for (let i of [1.35, 2.18, 9.82, 10.65]) {
      dot(c, i, -0.39, 0.38, edge);
      dot(c, i, -0.39, 0.18, '#d9e2db');
    }
    c.lineWidth = 0.08;
    rect(c, 0.08, -2.75, 11.84, 2.11, '#fcf6dd', 0.31, edge);
    rect(c, 0.08, -1.42, 11.84, 0.78, hue, 0.15);
    rect(c, 0.14, -2.92, 11.72, 0.26, edge, 0.13);
    for (const i of [1.45, 2.8, 4.15, 5.5, 6.85, 8.2, 9.55]) {
      rect(c, i, -2.47, 1, 0.85, '#cce7e9', 0.09, edge);
      path(
        c,
        [
          [i + 0.08, -1.84],
          [i + 0.52, -2.38],
          [i + 0.81, -2.38],
          [i + 0.37, -1.84],
        ],
        '#ffffffac',
      );
    }
    line(c, 0.1, -1.28, 11.9, -1.28, '#edb458', 0.1);
    for (const i of [0.34, 10.87]) {
      rect(c, i, -2.49, 0.79, 1.79, '#e9dfc6', 0.06, edge);
      rect(c, i + 0.11, -2.31, 0.57, 0.65, '#cae6e9', 0.045, edge);
    }
    line(c, 4.7, -0.9, 7.3, -0.9, '#fff7d4', 0.05);
    for (const i of [2.8, 8.2]) {
      dot(c, i + 0.56, -2.03, 0.15, '#335461');
      rect(c, i + 0.32, -1.89, 0.48, 0.25, '#335461', 0.09);
    }
    for (const i of [0, 12]) dot(c, i, -1.03, 0.105, '#f6b94a', edge);
    c.restore();
  }
  function badge(c, x, y, text, hue, active = true) {
    dot(c, x, y, 13, active ? hue : '#fffdf7', hue);
    txt(c, x, y, text, 15, active ? '#fffdf7' : hue, 'center', 700);
  }
  return { path, clock, rail, carriage, badge };
})();
lab(4, (ui) => {
  const { ctx: c, s } = ui;
  ui.select(
    'mode',
    'Event pair',
    [
      ['tap', 'Window taps'],
      ['ends', 'Simultaneous lamps'],
      ['rear', 'Rear lamp twice'],
    ],
    'tap',
  );
  ui.range('V', 'Carriage velocity', -15, 15, 0.5, 10, 'm/s');
  ui.range('gap', 'Replay duration', 1, 5, 0.5, 3, 's');
  ui.range('X', 'Initial rear position b', -10, 10, 1, 0, 'm');
  ui.range('station', 'Station clock at start', 0, 30, 1, 12, 's');
  ui.range('watch', 'Stopwatch at start', 0, 20, 1, 0, 's');
  ui.range('prog', 'Replay', 0, 100, 0.1, 100, '%');
  function preset() {
    const rear = s.mode === 'rear';
    ui.set('V', rear ? 5 : 10);
    ui.set('gap', rear ? 2 : 3);
    ui.set('prog', 100);
    ui.playing = false;
  }
  let challenge = 0;
  ui.onchange = (k) => {
    ui.playing = false;
    if (k === 'mode') {
      preset();
      challenge = s.mode === 'tap' ? 0 : s.mode === 'ends' ? 1 : 2;
      quiz();
    }
  };
  ui.button('Replay events', () => {
    ui.set('prog', 0);
    ui.playing = true;
  });
  ui.button('Zero both clocks', () => {
    ui.set('station', 0);
    ui.set('watch', 0);
  });
  function quiz() {
    if (challenge === 0)
      ui.quiz(
        'The station reads 12 s at tap A and 15 s at tap B. A passenger starts their watch at 7 s. What does it read at B?',
        ['3 s', '10 s', '15 s'],
        1,
        'Both clocks advance by 3 s, so the second watch reads 7 + 3 = 10 s. Their zero settings may differ.',
      );
    if (challenge === 1)
      ui.quiz(
        'Which pair measures the carriage length in both frames?',
        ['Two taps at the same window', 'Two flashes from the rear', 'Simultaneous flashes at opposite ends'],
        2,
        'Mark both ends at the same instant. Then V Δt vanishes, so each observer measures 12 m.',
      );
    if (challenge === 2)
      ui.quiz(
        'Which change makes the two logs agree on clock readings while keeping the spatial records different?',
        ['Match the starting clock readings', 'Stop the moving train', 'Set the initial rear position to zero'],
        0,
        'Matching the clock settings removes the time offset. A train moving between flashes can still give different spatial separations.',
      );
  }
  quiz();
  ui.button('Another prediction', () => {
    challenge = (challenge + 1) % 3;
    quiz();
  });
  function step(dt) {
    let p = (s.prog >= 100 ? 0 : s.prog) + (100 * dt) / s.gap;
    ui.set('prog', Math.min(p, 100));
    if (p >= 100) ui.playing = false;
  }
  function draw() {
    const { A, B, elapsed: t, dt, dx, dxPrime } = galMotion.records(s);
    const T = s.gap,
      same = s.mode === 'ends',
      delta = s.V * T;
    const axis = (onboard, dy) => {
      const h = onboard ? BLUE : TEAL,
        clock = onboard ? s.watch : s.station,
        k = onboard ? 22 : Math.min(22, 565 / (Math.abs(delta) + 12)),
        x0 = 400 - (k * (12 + (onboard ? 0 : delta))) / 2,
        x = x0 + (onboard ? 0 : s.V * t * k),
        y = dy + 144,
        project = (e) => x0 + k * (onboard ? e.xi : e.x - s.X),
        ax = project(A),
        bx = project(B);
      rect(c, 12, dy + 4, 776, 197, onboard ? '#f0f4fa' : '#eff6ef', 14);
      txt(c, 29, dy + 29, onboard ? 'Carriage  S′' : 'Platform  S', 19, h, 'left', 700);
      txt(
        c,
        397,
        dy + 29,
        onboard ? 'Rear fixed at x′ = 0' : 'Rear at ' + fmt(s.X + s.V * t) + ' m',
        16,
        MUTED,
        'center',
      );
      galDraw.clock(c, 643, dy + 28, clock + t, h);
      txt(c, 766, dy + 32, fmt(clock + t, 2) + ' s', 19, h, 'right', 700);
      galDraw.rail(c, x0, y, k, -s.X - (onboard ? s.V * t : 0));
      if (!onboard && Math.abs(x - x0) > 2) {
        const y0 = y - 1.03 * k;
        line(c, x0, y0, x, y0, TEAL, 2, [4, 4]);
        for (let j = 0; j < 10; j++) {
          const u = (j * T) / 10;
          if (u >= t) break;
          dot(c, x0 + k * s.V * u, y0, 2.5, TEAL);
        }
      }
      galDraw.carriage(c, x, y, k, onboard ? BLUE : TEAL);
      const close = Math.abs(ax - bx) < 35;
      function event(mark, px, record, hue, side) {
        const happened = record.occurred;
        const tip = y - k * (s.mode === 'tap' ? 2.05 : 1.03);
        line(c, px, tip, px, dy + 65, happened ? hue : MUTED, 1.5, happened ? [] : [4, 4]);
        const mx = px + (close ? side * (bx >= ax ? 18 : -18) : 0);
        if (close) line(c, px, dy + 65, mx, dy + 65, hue, 1.5);
        galDraw.badge(c, mx, dy + 65, mark, hue, happened);
        dot(c, px, tip, mark === 'A' && ax === bx ? 7 : 5, happened ? hue : '#fffdf7', hue);
      }
      event('A', ax, A, INK, -1);
      event('B', bx, B, RED, 1);
      for (const [idx, label, e, col] of [
        [0, 'A', A, INK],
        [1, 'B', B, RED],
      ]) {
        const xx = 29 + idx * 370;
        txt(c, xx, dy + 177, label, 16, col, 'left', 800);
        const record = onboard
          ? 'x′ = ' + fmt(e.xi) + ' m     t′ = ' + fmt(e.prime) + ' s'
          : 'x = ' + fmt(e.x) + ' m     t = ' + fmt(e.t) + ' s';
        txt(c, xx + 26, dy + 177, e.occurred ? record : 'Scheduled', 16, col);
      }
    };
    axis(false, 0);
    axis(true, 206);
    const l = 80,
      r = 724,
      Y = 444;
    line(c, l, Y, r, Y, GRID, 4);
    line(c, l, Y, l + ((r - l) * s.prog) / 100, Y, TEAL, 4);
    dot(c, l + ((r - l) * s.prog) / 100, Y, 7, TEAL);
    txt(c, l, Y + 23, same ? 'Start' : s.mode === 'rear' ? 'Flash A' : 'Tap A', 14, MUTED, 'center');
    txt(c, r, Y + 23, same ? 'A and B' : s.mode === 'rear' ? 'Flash B' : 'Tap B', 14, MUTED, 'center');
    txt(c, 400, Y + 23, 'Drag to replay', 14, MUTED, 'center');
    txt(c, 400, 420, 'Elapsed time   ' + fmt(t, 2) + ' s', 16, INK, 'center', 700);
    const done = B.occurred;
    ui.stats([
      ['Shared Δt', done ? fmt(dt) + ' s' : '…'],
      ['Platform Δx', done ? fmt(dx) + ' m' : '…'],
      ['Carriage Δx′', done ? fmt(dxPrime) + ' m' : '…'],
      ['Clock gap  t − t′', fmt(s.station - s.watch) + ' s'],
    ]);
    const match =
      s.station !== s.watch
        ? 'Match the initial clock readings while keeping the recorded positions different.'
        : !done
          ? 'Complete the replay to compare the logs.'
          : A.x !== A.xi || B.x !== B.xi
            ? '<b>Clocks matched.</b> At least one event has different positions in the two frames.'
            : 'Both logs agree in full. Try another initial position or a moving train.';
    ui.note(
      (same
        ? 'The replay includes ' +
          fmt(T) +
          ' s of approach. The lamps flash <b>simultaneously</b> at opposite ends, so both frames measure 12 m.'
        : 'Both events occur at the same place in the carriage. The platform displacement is <b>V Δt</b>.') +
        ' After elapsed time u, the platform assigns x = b + Vu + x′. ' +
        match,
    );
  }
  let scrubbing = false;
  function pointer(x, y, type) {
    if (type === 'down') scrubbing = y >= 406;
    if (scrubbing) {
      ui.playing = false;
      ui.set('prog', Math.max(0, Math.min(100, Math.round((1000 * (x - 80)) / 644) / 10)));
    }
    if (type === 'up') scrubbing = false;
  }
  return {
    draw,
    step,
    pointer,
    reset() {
      scrubbing = false;
      preset();
      challenge = s.mode === 'tap' ? 0 : s.mode === 'ends' ? 1 : 2;
      quiz();
    },
  };
});

lab(5, (ui) => {
  const { ctx: c, s } = ui;
  ui.select(
    'mode',
    'Experiment',
    [
      ['drop', 'Ship and falling drop'],
      ['steady', 'Disc · uniform train'],
      ['brake', 'Disc · braking train'],
      ['curve', 'Disc · left bend'],
    ],
    'drop',
  );
  ui.range('speed', 'Initial speed', 0, 12, 0.5, 4, 'm/s');
  ui.range('duration', 'Fall time', 0.3, 0.8, 0.05, 0.5, 's');
  ui.range('cup', 'Cup offset', -0.45, 0.45, 0.05, 0, 'm');
  ui.range('brake', 'Braking magnitude', 0.5, 4, 0.5, 2, 'm/s²');
  ui.range('target', 'Target ahead', 0, 2, 0.05, 0.5, 'm');
  ui.range('radius', 'Bend radius', 10, 60, 1, 24, 'm');
  ui.range('p', 'Replay', 0, 100, 0.1, 100, '%');
  ui.check('hide', 'Hide the outside view', false);
  let mystery = false;
  function controls() {
    ui.show('mode', !mystery);
    ui.show('speed', !mystery);
    ui.show('cup', s.mode === 'drop');
    ui.show('duration', s.mode === 'drop');
    ui.show('brake', !mystery && s.mode === 'brake');
    ui.show('target', !mystery && s.mode === 'brake');
    ui.show('radius', !mystery && s.mode === 'curve');
  }
  function quiz() {
    if (s.hide && s.mode !== 'drop') {
      const answer = s.speed === 0 || s.mode === 'steady' ? 0 : s.mode === 'brake' ? 1 : 2;
      ui.quiz(
        'Watch the disc for the full second. Which motion fits its trail?',
        ['Rest or uniform straight motion', 'Braking in a straight line', 'A left bend'],
        answer,
        [
          'The disc stays centred. This experiment cannot distinguish rest from uniform straight motion.',
          'As the table slows, the free disc continues forward. Compare the two speeds in the ground view.',
          'The disc travels along the initial tangent while the train turns to the left. The cabin sees the disc drift right.',
        ][answer],
      );
      return;
    }
    if (s.mode === 'drop')
      ui.quiz(
        'At constant speed, which way should the cup move relative to the bottle as the ship goes faster?',
        ['Forward', 'Stay directly below', 'Backward'],
        1,
        'The released drop has the same horizontal velocity as the ship. Both travel the same horizontal distance during the fall.',
      );
    else if (s.mode === 'brake')
      ui.quiz(
        'Starting at 10 m/s, a train brakes at 2 m/s² for one second. How far does the free disc advance on the table?',
        ['1 m', '2 m', '10 m'],
        0,
        'The relative velocity rises uniformly from 0 to 2 m/s. The average is 1 m/s over one second.',
      );
    else if (s.mode === 'steady')
      ui.quiz(
        'Can a free disc inside a closed carriage distinguish rest from steady straight motion?',
        ['Yes, by its speed', 'Only at high speeds', 'No'],
        2,
        'In Newtonian mechanics these frames are equally inertial. Both predict zero relative velocity if the disc begins at rest on the table.',
      );
    else
      ui.quiz(
        'Which way does the free disc head in the ground frame at the start of a bend?',
        ['Along the train’s curve', 'Along the initial tangent', 'Toward the centre'],
        1,
        'With no horizontal force, the disc keeps its original velocity. The train turns underneath it.',
      );
  }
  ui.onchange = (k) => {
    if (k === 'mode') {
      ui.set('speed', s.mode === 'drop' ? 4 : 10);
      ui.set('p', 100);
    }
    // Keep the classification and its feedback visible during comparison.
    if (k === 'hide') {
      mystery = false;
      controls();
    }
    if (k === 'mode' || (k === 'hide' && s.hide) || k === 'speed') {
      controls();
      quiz();
    }
    ui.playing = false;
  };
  controls();
  quiz();
  ui.button('Release again', () => {
    ui.set('p', 0);
    ui.playing = true;
  });
  ui.button('Mystery trial', () => {
    mystery = true;
    ui.set('hide', true);
    ui.set('mode', ['steady', 'brake', 'curve'][Math.floor(Math.random() * 3)]);
    ui.set('speed', 10);
    ui.set('p', 0);
    ui.playing = true;
    controls();
    quiz();
  });
  function step(dt) {
    const p = (s.p >= 100 ? 0 : s.p) + ((100 * dt) / (s.mode === 'drop' ? s.duration : 1)) * 0.35;
    ui.set('p', Math.min(100, p));
    if (p >= 100) ui.playing = false;
  }
  function pane(l, r, ground, mobile) {
    rect(c, 12, 10, 460, 389, '#eef6f0', 15);
    rect(c, 482, 10, 306, 389, '#f0f4fa', 15);
    if (!s.hide) {
      txt(c, 30, 40, l, 19, TEAL, 'left', 700);
      txt(c, 30, 71, ground, 15, MUTED);
    }
    txt(c, 500, 40, r, 19, BLUE, 'left', 700);
    txt(c, 500, 71, mobile, 15, MUTED);
  }
  function ship() {
    const V = s.speed,
      T = s.duration,
      g = 9.81,
      L = V * T;
    const { t, H, advance, remaining, caught: catchIt } = galMotion.drop(s);
    pane('Shore view', 'Cabin view', 'Level water, uniform velocity', 'Bottle and cup move together');
    function scene(inside) {
      c.save();
      const left = inside ? 482 : 12,
        right = inside ? 788 : 472,
        mid = (left + right) / 2;
      c.beginPath();
      c.rect(left, 90, right - left, 307);
      c.clip();
      const y = 309,
        k = Math.min(163, 174 / H, (right - left - 45) / ((inside ? 0 : L) + 2.0)),
        x0 = mid - k * (inside ? 0 : L / 2),
        X = x0 + (inside ? 0 : V * t * k),
        cup = X + s.cup * k;
      const B = y - H * k;
      rect(c, left, 347, right - left, 50, inside ? '#dbeaf3' : '#d2e9ea');
      for (let j = 0; j < 3; j++) {
        const curve = [];
        for (let x = left; x <= right; x += 2)
          curve.push([x, 345 + 8 * j + 2.7 * Math.sin((x + (inside ? V * t * k : 0)) * 0.1 + j * 0.75)]);
        galDraw.path(c, curve, null, j ? '#89bec1' : '#519ea6', 1.5);
      }
      const w = k * 0.88,
        mast = X - 0.74 * w;
      // The vessel is schematic. Only the cup opening and fall use the
      // instrument scale, so the drop stays visible at all speeds.
      galDraw.path(
        c,
        [
          [X - w - 4, y + 25],
          [X + 0.67 * w, y + 25],
          [X + w + 5, y + 20],
          [X + 0.78 * w, y + 38],
          [X + 0.62 * w, y + 44],
          [X - 0.77 * w, y + 44],
        ],
        inside ? BLUE : TEAL,
        INK,
      );
      line(c, X - w, y + 29, X + 0.88 * w, y + 29, '#ffc369', 2);
      for (let i = -3; i <= 3; i++) dot(c, X + i * w * 0.2, y + 36, 2.2, '#f7efd9', INK);
      line(c, mast, y + 24, mast, B - 27, INK, 3);
      line(c, mast, B - 26, X + 8, B - 26, INK, 3);
      line(c, mast, B - 5, mast + 0.25 * w, B - 26, MUTED, 1.6);
      galDraw.path(
        c,
        [
          [mast - 1, B - 25],
          [mast - 0.26 * w, B - 20],
          [mast - 1, B - 14],
        ],
        RED,
        INK,
        0.75,
      );
      rect(c, X - 9, B - 26, 18, 18, '#b8e3e4', 4, INK);
      rect(c, X - 6, B - 21, 12, 10, '#80bdcf', 2);
      line(c, X - 4, B - 19, X - 4, B - 13, '#eafaf9', 2.1);
      rect(c, X - 3, B - 8, 6, 8, '#c7e7ea', 1, INK);
      line(c, X, B + 3, X, y, GRID, 1.5, [4, 4]);
      const d = k * 0.12;
      galDraw.path(
        c,
        [
          [cup - d, y],
          [cup - 0.7 * d, y + 22],
          [cup + 0.7 * d, y + 22],
          [cup + d, y],
        ],
        '#e7c88c',
        GOLD,
      );
      line(c, cup - d, y, cup + d, y, GOLD, 2);
      line(c, cup, y + 22, cup, y + 25, GOLD, 2);
      for (let j = 0; j <= 10; j++) {
        const u = (T * j) / 10;
        if (u < t) dot(c, x0 + (inside ? 0 : V * u * k), B + 0.5 * g * u * u * k, 2.4, BLUE);
      }
      dot(c, X, y - remaining * k, 5, BLUE, '#fff');
      if (!inside && L > 0.05) {
        line(c, x0, B, x0, y + 42, MUTED, 1, [3, 4]);
        if (V * t * k > 18) arrow(c, x0, 382, X, 382, TEAL, 2);
      }
      c.restore();
    }
    if (!s.hide) {
      scene(false);
      txt(c, 30, 427, 'Drop height   ' + fmt(H, 3) + ' m      ·      Replay ×0.35', 17, INK, 'left', 700);
      txt(c, 30, 456, 'Time  ' + fmt(t, 3) + ' s      Ship speed  ' + fmt(V) + ' m/s', 16, MUTED);
    }
    scene(true);
    txt(
      c,
      635,
      429,
      s.p >= 100 ? (catchIt ? 'Caught' : 'Missed') : 'Falling',
      20,
      catchIt ? TEAL : RED,
      'center',
      700,
    );
    txt(c, 635, 456, 'Drag cup   ·   opening 0.24 m', 15, MUTED, 'center');
    const local = [
      ['Relative Δx', '0 m'],
      ['Height left', fmt(remaining, 3) + ' m'],
    ];
    ui.stats(
      s.hide ? local : [['Ship advance', fmt(advance) + ' m'], ['Drop advance', fmt(advance) + ' m'], ...local],
    );
    ui.note(
      'The blue marker represents a point with no physical extent. Centre the 0.24 m opening under it. Without drag the drop inherits the ship’s horizontal speed. Height above the rim is <b>y = H − gt²/2</b>, with H = gT²/2 and g = 9.81 m/s². Dots mark tenths of the fall time.',
    );
  }
  function disc() {
    const V = s.speed,
      t = s.p / 100,
      turn = s.mode === 'curve',
      braking = s.mode === 'brake';
    const motion = (u) => galMotion.disc(s, u);
    const m = motion(t),
      end = motion(1);
    const inertial = V === 0 || (!turn && !braking) || (braking && m.train === 0);
    pane(
      'Ground view',
      'On the table',
      'Top view  ·  marks every 0.1 s',
      s.hide ? 'Identify the motion' : inertial ? 'Inertial at this instant' : 'Accelerating frame',
    );
    // Ground coordinates have equal physical scale in both axes.
    const k = Math.min(110, 333 / Math.max(1, V), 154 / Math.max(1, end.y)),
      ox = 242 - (V * k) / 2,
      oy = 230 + (end.y * k) / 2;
    for (let j = 0; j <= V; j += 2) line(c, ox + j * k, 106, ox + j * k, 349, '#dce6de', 1);
    line(c, ox, oy, ox + V * k, oy, MUTED, 1.8, [4, 4]);
    const path = [],
      projected = [],
      local = [];
    for (let i = 0; i <= 80; i++) {
      const u = i / 80,
        w = motion(u),
        p = [ox + w.x * k, oy - w.y * k];
      path.push(p);
      if (u <= t) {
        projected.push(p);
        local.push(w);
      }
    }
    projected.push([ox + m.x * k, oy - m.y * k]);
    local.push(m);
    galDraw.path(c, path, null, '#bbcfc8', 13);
    galDraw.path(c, path, null, '#f1f6f0', 9);
    galDraw.path(c, projected, null, TEAL, 2);
    line(c, ox, oy, ox + V * t * k, oy, RED, 1.6, [4, 5]);
    const marks = Array.from({ length: 11 }, (_, i) => i / 10)
      .filter((u) => u < t)
      .map(motion);
    for (const mark of marks) {
      dot(c, ox + mark.x * k, oy - mark.y * k, 4, TEAL, '#fff');
      dot(c, ox + mark.disc * k, oy, 2.4, RED, '#fff');
    }
    const X = ox + m.x * k,
      Y = oy - m.y * k;
    c.save();
    c.translate(X, Y);
    c.rotate(-m.angle);
    rect(c, -32, -16, 64, 32, '#e0f0e9', 7, TEAL);
    rect(c, 15, -10, 9, 20, '#8ec1b7', 3, TEAL);
    for (let j = -24; j < 15; j += 9)
      for (let side of [-1, 1]) line(c, j, side * 13, j + 6, side * 13, TEAL, 2.5);
    if (m.train > 0) arrow(c, 0, 0, 49, 0, TEAL, 2);
    c.restore();
    dot(c, ox + V * t * k, oy, 8, RED, '#fff');
    if (!s.hide) {
      dot(c, 36, 373, 4, TEAL);
      txt(c, 49, 373, 'Table centre', 15, TEAL, 'left', 700);
      dot(c, 317, 373, 4, RED);
      txt(c, 329, 373, 'Free disc', 15, RED, 'left', 700);
    }
    const f = 96 / Math.max(braking ? 2 : 1, Math.abs(end.a), Math.abs(end.b));
    const lx = 635,
      ly = 227;
    for (let j = -2; j <= 2; j++) {
      line(c, lx + 48 * j, 118, lx + 48 * j, 339, '#dce3ec', 1);
      line(c, 516, ly + j * 48, 755, ly + j * 48, '#dce3ec', 1);
    }
    arrow(c, 515, ly, 763, ly, BLUE, 1.5);
    arrow(c, lx, 340, lx, 116, BLUE, 1.5);
    txt(c, lx, 103, 'Left', 14, BLUE, 'center');
    txt(c, 766, ly - 27, 'Forward', 14, BLUE, 'right');
    if (braking && !mystery) {
      const tx = lx + s.target * f,
        hit = galMotion.hitTarget(s);
      const colour = s.p < 100 ? GOLD : hit ? TEAL : RED;
      line(c, tx, ly - 15, tx, ly + 15, colour, 2);
      dot(c, tx, ly, 12, null, colour);
      rect(c, lx - 92, 298, 184, 28, '#f0f4fa', 6);
      txt(
        c,
        lx,
        312,
        s.p < 100 ? 'Aim for t = 1 s' : hit ? 'On target at 1 s' : 'Missed at 1 s',
        15,
        colour,
        'center',
        700,
      );
    }
    galDraw.path(
      c,
      local.map((q) => [lx + q.a * f, ly - q.b * f]),
      null,
      RED,
      2,
    );
    for (const mark of marks) dot(c, lx + mark.a * f, ly - mark.b * f, 3.2, RED, '#fff');
    dot(c, lx, ly, 4, BLUE);
    dot(c, lx + m.a * f, ly - m.b * f, 9, RED, '#fff');
    txt(c, lx, 373, 'Each square   ' + fmt(48 / f, 3) + ' m', 15, MUTED, 'center');
    if (!s.hide) {
      txt(c, 30, 426, 'Time   ' + fmt(t) + ' s      ·      Replay ×0.35', 18, INK, 'left', 700);
      txt(
        c,
        30,
        455,
        'Ground speeds   ·   disc  ' + fmt(V) + ' m/s    table  ' + fmt(m.train) + ' m/s',
        16,
        MUTED,
      );
    }
    txt(c, lx, 426, 'Relative speed', 16, MUTED, 'center');
    txt(c, lx, 453, fmt(m.rel) + ' m/s', 18, RED, 'center', 700);
    const axes = [
      ['Table forward', fmt(m.a) + ' m'],
      ['Table left', fmt(m.b) + ' m'],
    ];
    ui.stats(
      s.hide
        ? axes
        : [['Ground Δx', fmt(m.disc) + ' m'], ...axes, ['Turn angle', fmt((m.angle * 180) / Math.PI, 1) + '°']],
    );
    const note = turn
      ? 'Subtract the train position (R sin θ, R(1 − cos θ)) from (Vt, 0), then rotate by <b>−θ = −Vt/R</b> into cabin axes.'
      : braking
        ? 'Drag the target to catch the disc at 1 s within 0.05 m. It advances by <b>½bt²</b> until the train stops at ' +
          fmt(V / s.brake) +
          ' s. After that it continues at ' +
          fmt(V) +
          ' m/s.'
        : 'With straight, uniform motion the disc stays centred. Its ground speed cannot be inferred from the local experiment.';
    ui.note(
      s.hide
        ? 'Follow the disc relative to the table and classify the motion. Each mark is 0.1 s after the previous one. Uncheck <b>Hide the outside view</b> to compare with the ground.'
        : 'The ideal table is frictionless and unbounded. Its normal force balances weight. The disc keeps its ground velocity. The train arrow shows direction only. ' +
            note,
    );
  }
  let dragging = false;
  function pointer(x, y, type) {
    const drop = s.mode === 'drop';
    if (type === 'down')
      dragging = !mystery && x > 482 && Math.abs(y - (drop ? 316 : 227)) <= 50 && (drop || s.mode === 'brake');
    if (dragging) {
      const k = drop ? Math.min(163, 348 / (9.81 * s.duration ** 2), 261 / 2) : 48;
      const m = Math.round((20 * (x - 635)) / k) / 20;
      ui.set(drop ? 'cup' : 'target', drop ? Math.max(-0.45, Math.min(0.45, m)) : Math.max(0, Math.min(2, m)));
    }
    if (type === 'up') dragging = false;
  }
  return {
    draw() {
      s.mode === 'drop' ? ship() : disc();
      if (s.hide) {
        rect(c, 9, 5, 468, 398, '#eef6f0', 14);
        txt(c, 243, 171, 'Outside view hidden', 22, TEAL, 'center', 700);
        txt(c, 243, 212, 'Look at the motion inside the cabin.', 17, INK, 'center');
        txt(c, 243, 244, 'Reveal the ground to compare paths.', 16, MUTED, 'center');
        rect(c, 12, 405, 460, 65, '#fffdf7');
        txt(
          c,
          25,
          433,
          'Elapsed   ' + fmt((s.p / 100) * (s.mode === 'drop' ? s.duration : 1)) + ' s',
          17,
          INK,
          'left',
          600,
        );
      }
    },
    step,
    pointer,
    reset() {
      dragging = false;
      mystery = false;
      ui.set('speed', s.mode === 'drop' ? 4 : 10);
      controls();
      quiz();
    },
  };
});

lab(6, (ui) => {
  const { s, ctx: c } = ui;
  ui.range('b', 'Rear at t = 0', -10, 15, 1, 5, 'm');
  ui.range('V', 'Carriage velocity V', -12, 12, 0.5, 10, 'm/s');
  ui.range('tau', 'Clock offset τ', -3, 3, 0.5, 0, 's');
  ui.range('u', 'Probe velocity at t = 0', -12, 15, 0.5, 6, 'm/s');
  ui.range('a', 'Probe acceleration', -4, 4, 0.5, 1, 'm/s²');
  ui.range('t', 'Platform time', 0, 4, 0.01, 2, 's');
  ui.range('lag', 'Front reading delay δ', 0, 1, 0.1, 0, 's');
  let challenge = 0;
  ui.button('Coast together', () => {
    ui.playing = false;
    ui.set('u', s.V);
    ui.set('a', 0);
  });
  ui.button('Delay front 0.5 s', () => {
    ui.playing = false;
    ui.set('lag', 0.5);
  });
  ui.button('Synchronise marks', () => {
    ui.playing = false;
    ui.set('lag', 0);
  });
  ui.onchange = () => {
    ui.playing = false;
  };
  function quiz() {
    if (challenge === 0)
      ui.quiz(
        'A probe has velocity 8 m/s and acceleration +1 m/s² at one instant. What does a carriage moving uniformly at 10 m/s measure?',
        ['−2 m/s and +1 m/s²', '+18 m/s and +1 m/s²', '−2 m/s and −1 m/s²'],
        0,
        'Subtract the carriage velocity once. Its derivative is zero, so both observers obtain the same acceleration.',
      );
    if (challenge === 1)
      ui.quiz(
        'The probe accelerates at +1 m/s². When you match the carriage speed and direction to its instantaneous velocity, what vanishes in S′?',
        ['Acceleration alone', 'Velocity alone', 'Both velocity and acceleration'],
        1,
        'The velocity difference is zero at this instant. The carriage moves uniformly, so the probe still accelerates at +1 m/s².',
      );
    if (challenge === 2)
      ui.quiz(
        'Hold the platform event fixed and increase τ by 1 s. What changes?',
        [
          'The moving position shifts by −V × 1 s',
          'Both clocks read 1 s less',
          'Only the moving clock reads 1 s less',
        ],
        2,
        'The clock reads t′ = t − τ. The moving origin is at b + Vt, using platform time. All spatial measurements and velocities stay the same.',
      );
  }
  quiz();
  ui.button('Another prediction', () => {
    challenge = (challenge + 1) % 3;
    quiz();
  });
  function step(dt) {
    const t = (s.t >= 4 ? 0 : s.t) + dt;
    ui.set('t', Math.min(t, 4));
    if (t >= 4) ui.playing = false;
  }
  function draw() {
    const { t, V, b, u, a, lag } = s,
      { event, prime, rear, front: fwd, separation } = galMotion.probe(s);
    // Both rulers use the same metres per pixel. Centre independently
    // and include any interior turning point when fitting the trail.
    const tracks = [false, true].map((train) => {
      const back = train ? 0 : rear,
        front = train ? 12 : fwd,
        initial = train ? u - V : u;
      const probe = (h) => galMotion.probe(s, h)[train ? 'prime' : 'event'].x;
      const apex = a ? -initial / a : 0;
      const values = [0, back, front, back + 12, probe(0), probe(t)];
      if (apex > 0 && apex < t) values.push(probe(apex));
      return { back, front, probe, lo: Math.min(...values), hi: Math.max(...values) };
    });
    const K = Math.min(24, ...tracks.map(({ lo, hi }) => 650 / (hi - lo)));
    const row = (train, offset) => {
      const hue = train ? BLUE : TEAL;
      const { back, front, probe, lo, hi } = tracks[+train],
        local = train ? prime : event;
      const signed = (n) => (n >= 0.005 ? '+' : '') + fmt(n);
      rect(c, 12, offset + 4, 776, 185, train ? '#eff4fa' : '#eef6ef', 14);
      txt(c, 30, offset + 28, train ? 'Carriage   S′' : 'Platform   S', 18, hue, 'left', 700);
      txt(c, 218, offset + 28, (train ? 't′' : 't') + ' = ' + fmt(local.t) + ' s', 16, hue, 'center', 700);
      const suffix = train ? '′' : '';
      const read = (key, unit) => key + suffix + ' ' + signed(local[key]) + ' ' + unit;
      txt(
        c,
        770,
        offset + 28,
        'Probe    ' + read('x', 'm') + '     ' + read('v', 'm/s') + '     ' + read('a', 'm/s²'),
        15,
        INK,
        'right',
        600,
      );
      const X = (x) => 400 + (x - (lo + hi) / 2) * K,
        Y = offset + 146;
      const spacing = [1, 2, 5, 10, 20, 40].find((n) => n * K >= 60) || 50;
      const first = spacing * Math.ceil(((38 - 400) / K + (lo + hi) / 2) / spacing);
      line(c, 26, Y, 774, Y, MUTED, 1.5);
      for (let q = first; X(q) <= 744; q += spacing) {
        const xx = X(q);
        line(c, xx, Y - 6, xx, Y + 7, MUTED, 1.3);
        txt(c, xx, Y + 23, fmt(q, 0), 14, q === 0 ? hue : MUTED, 'center', q === 0 ? 700 : 500);
        if (q === 0) line(c, xx, Y - 7, xx, offset + 52, hue, 1, [2, 5]);
      }
      txt(c, 771, Y + 24, 'm', 14, MUTED, 'left');
      const y = offset + 139;
      galDraw.carriage(c, X(back), y, K, hue);
      line(c, X(back), y - 3.05 * K, X(back), Y, hue, 2.2);
      if (!train && lag > 0 && V !== 0) line(c, X(back + 12), y + 0.4, X(front), y + 0.4, RED, 3, [5, 3]);
      line(c, X(front), y - 3.05 * K, X(front), Y, lag ? RED : hue, 2.2, lag ? [5, 3] : []);
      if (lag) dot(c, X(front), Y, 4, RED, 'white');
      const level = offset + 53;
      for (let j = 0; j <= 8; j++) {
        dot(c, X(probe((j * t) / 8)), level, 2.2, '#e2ae84');
      }
      const xp = X(local.x),
        speed = local.v;
      if (Math.abs(speed) > 1e-12) arrow(c, xp, level, xp + Math.sign(speed) * 36, level, RED, 2.5);
      dot(c, xp, level, 7, RED, '#fffcf3');
    };
    row(false, 0);
    row(true, 194);
    txt(c, 30, 405, 'S     Rear   →   front', 15, TEAL, 'left', 700);
    txt(c, 302, 405, 'S′    Rear   →   front', 15, BLUE, 'left', 700);
    txt(c, 30, 432, fmt(rear) + ' m   →   ' + fmt(fwd) + ' m', 17, TEAL, 'left', 700);
    txt(c, 302, 432, '0 m   →   12 m', 17, BLUE, 'left', 700);
    for (const [origin, clock] of [
      [30, t],
      [302, prime.t],
    ])
      txt(c, origin, 458, fmt(clock) + ' s   →   ' + fmt(clock + lag) + ' s', 15, MUTED);
    txt(c, 765, 413, lag ? 'Different instants' : 'Same instant', 16, lag ? RED : TEAL, 'right', 700);
    txt(c, 765, 442, 'δ = ' + fmt(lag) + ' s', 17, MUTED, 'right');
    ui.stats([
      ['Probe x′', fmt(prime.x) + ' m'],
      ['Probe v′', fmt(prime.v) + ' m/s'],
      ['Probe a′', fmt(prime.a) + ' m/s²'],
      [lag ? 'Δx on platform' : 'Length', fmt(separation) + ' m'],
    ]);
    const timing = !lag
      ? 'Simultaneous marks give <b>12 m</b> in both frames.'
      : V === 0
        ? 'The front is read late. A stationary carriage hides this mistake because Vδ = 0. Synchronise the marks.'
        : 'The dashed front mark is late. The platform difference is <b>12 m + Vδ</b>. Synchronise the marks for a length.';
    const match =
      Math.abs(prime.v) < 1e-12
        ? a === 0
          ? 'The probe stays at x′ = ' + fmt(-b) + ' m.'
          : '<b>At rest in S′ for an instant.</b> Acceleration is still ' + fmt(a) + ' m/s².'
        : Math.abs(event.v) > 12 || Math.abs(2 * event.v - Math.round(2 * event.v)) > 1e-10
          ? 'No exact rest frame is available on the V slider here. Try u = 6 m/s, a = 1 m/s² at 2 s.'
          : 'Adjust V to make v′ vanish. What happens to a′?';
    ui.note(
      timing +
        ' ' +
        match +
        ' This is a passive change of observer. The red arrow gives direction only. Vary τ with the probe fixed at the same platform event, x = ut + at²/2.',
    );
  }
  return {
    draw,
    step,
    reset() {
      challenge = 0;
      quiz();
    },
  };
});

// Matrices use metres, seconds and a final homogeneous 1.
const galGroup = (() => {
  const I = () => Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => +(i === j)));
  const apply = (A, x) => A.map((row) => row.reduce((s, v, i) => s + v * x[i], 0));
  const mul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, v, i) => s + v * B[i][j], 0)));
  const compose = (list) => list.reduce((partial, m) => mul(m, partial), I());
  function inv(A) {
    const B = I();
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        B[i][j] = A[j][i];
        B[i][3] -= A[j][i] * A[j][3];
        B[i][4] += A[j][i] * (A[j][3] * A[3][4] - A[j][4]);
      }
    }
    B[3][4] = -A[3][4];
    return B;
  }
  const residual = (A, B) => Math.max(...A.flatMap((row, i) => row.map((n, j) => Math.abs(n - B[i][j]))));
  function diagnose(moves, A = compose(moves)) {
    const first = moves[0] || I(),
      second = moves[1] || I(),
      tail = compose(moves.slice(2));
    const R = A.slice(0, 3).map((row) => row.slice(0, 3));
    const transpose = R.map((_, i) => R.map((row) => row[i]));
    const inverse = inv(A);
    return {
      rotation: R,
      boost: A.slice(0, 3).map((row) => row[3]),
      translation: A.slice(0, 3).map((row) => row[4]),
      tau: A[3][4],
      orthogonal: residual(
        mul(transpose, R),
        I()
          .slice(0, 3)
          .map((row) => row.slice(0, 3)),
      ),
      inverseLeft: residual(mul(inverse, A), I()),
      inverseRight: residual(mul(A, inverse), I()),
      regrouping: residual(mul(tail, mul(second, first)), mul(mul(tail, second), first)),
    };
  }
  return { I, apply, mul, compose, inv, residual, diagnose };
})();
// The registers use quarter turns and reflections for exact arithmetic.
function galOp(name, k = 1) {
  const M = galGroup.I();
  switch (name) {
    case 'shift':
      M[3][4] = k;
      break;
    case 'east':
      M[0][4] = k;
      break;
    case 'north':
      M[1][4] = k;
      break;
    case 'boost':
      M[0][3] = k;
      break;
    case 'left':
      M[0][0] = M[1][1] = 0;
      M[0][1] = -1;
      M[1][0] = 1;
      break;
    case 'mirror':
      M[0][0] = -1;
      break;
  }
  return M;
}
lab(7, (ui) => {
  const { s, ctx: c } = ui,
    { I, apply, mul, compose, inv } = galGroup;
  ui.playable = false;
  ui.select(
    'scene',
    'Starting sequence',
    [
      ['order', 'Clock, then boost'],
      ['restore', 'Find the inverse'],
      ['test', 'Turn, reflect, boost'],
      ['empty', 'Build from identity'],
      ['commute', 'Two translations'],
      ['square', 'Square symmetry · H R H'],
    ],
    'order',
  );
  ui.range('x', 'Initial x', -5, 5, 1, 0, 'm');
  ui.range('y', 'Initial y', -5, 5, 1, 0, 'm');
  ui.range('t', 'Initial time', -3, 6, 1, 1, 's');
  ui.select(
    'op',
    'Next move',
    [
      ['shift', 'Shift the clock'],
      ['boost', 'Boost along x'],
      ['east', 'Translate along x'],
      ['north', 'Translate along y'],
      ['left', 'Rotate 90° CCW'],
      ['mirror', 'Reflect in y-axis'],
      ['identity', 'Identity'],
    ],
    'boost',
  );
  ui.range('n', 'Magnitude with sign', -5, 5, 1, 3, '');
  ui.check('compact', 'Reduce to x and t if possible', false);
  const G = (op, k = 1) => {
    const label = (n, inverse = false) => {
      const z = (n >= 0 ? '+' : '−') + Math.abs(n);
      return {
        shift: 'T' + z,
        boost: 'V' + z,
        east: 'X' + z,
        north: 'Y' + z,
        left: inverse ? 'R−90°' : 'R90°',
        mirror: 'H',
        identity: 'I',
      }[op];
    };
    return { name: label(k), inverseName: label(-k, true), M: galOp(op, k) };
  };
  let chain = [],
    message = '';
  const opening = () => [G('boost', 3), G('east', 4), G('shift', 2)];
  function seed() {
    const a = s.scene;
    chain = {
      order: [G('shift', 2), G('boost', 3)],
      restore: opening(),
      test: [G('left'), G('mirror'), G('boost', 3)],
      empty: [],
      commute: [G('east', 4), G('north', 3)],
      square: [G('mirror'), G('left'), G('mirror')],
    }[a];
    ui.set('x', a === 'restore' ? 5 : a === 'test' || a === 'square' ? 2 : 0);
    ui.set('y', a === 'test' || a === 'square' ? 1 : 0);
    ui.set('t', a === 'restore' ? 3 : 1);
    ui.show('n', ['shift', 'boost', 'east', 'north'].includes(s.op));
    message = '';
    quiz();
  }
  seed();
  ui.onchange = (k) => {
    message = '';
    if (k === 'scene') seed();
    if (k === 'op') ui.show('n', ['shift', 'boost', 'east', 'north'].includes(s.op));
  };
  ui.button('Add move', () => {
    if (chain.length >= 6) {
      message = 'Six moves fill the strip. Remove a move before adding another.';
      return;
    }
    chain.push(G(s.op, s.n));
    message = '';
  });
  ui.button('Swap first two', () => {
    if (chain.length < 2) {
      message = 'Add at least two moves before swapping.';
      return;
    }
    [chain[0], chain[1]] = [chain[1], chain[0]];
    message = 'Compare the complete matrices, even when one particular event lands in the same place.';
  });
  ui.button('Remove last', () => {
    message = chain.length ? '' : 'The empty sequence already represents the identity.';
    chain.pop();
  });
  ui.button('Invert sequence', () => {
    const A = compose(chain.map((o) => o.M)),
      p = apply(A, [s.x, s.y, 0, s.t, 1]);
    chain = chain.reverse().map((o) => ({ M: inv(o.M), name: o.inverseName, inverseName: o.name }));
    const q = apply(compose(chain.map((o) => o.M)), p);
    message =
      'Inverse check on the previous output (' +
      p[0] +
      ', ' +
      p[1] +
      ' m, ' +
      p[3] +
      ' s) returns (' +
      q[0] +
      ', ' +
      q[1] +
      ' m, ' +
      q[3] +
      ' s). The diagram now applies the inverse to the unchanged input.';
  });
  ui.button('Clear', () => {
    chain = [];
    message = 'The empty product is the identity.';
  });
  function quiz() {
    if (s.scene === 'square')
      ui.quiz(
        'H reflects in the y-axis and R turns 90° anticlockwise. What does H R H do?',
        ['Turn 90° clockwise', 'Turn 90° anticlockwise', 'Reflect in the x-axis'],
        0,
        'The two reflections cancel the orientation reversal but reverse the sense of the turn. H R H = R⁻¹.',
      );
    else if (s.scene === 'commute')
      ui.quiz(
        'Swap two pure spatial translations. Which events end at the same place as before?',
        ['Only events at t = 0', 'Only the origin', 'Every event'],
        2,
        'The displacements add in either order. Both matrix products agree on every event.',
      );
    else if (s.scene === 'test')
      ui.quiz(
        'A, B and C act in that order. Which product gives C(BA)?',
        ['(CB)A', '(AB)C', '(BC)A'],
        0,
        'Regrouping leaves the order unchanged. Evaluate the two products using all matrix entries.',
      );
    else if (s.scene === 'empty' || s.scene === 'restore')
      ui.quiz(
        'What proves a proposed inverse undoes a transformation G?',
        ['It restores the origin', 'It preserves one distance', 'Both matrix products equal the identity'],
        2,
        'The complete products test every event. A nontrivial rotation can fix the origin and preserve every distance.',
      );
    else
      ui.quiz(
        'An event starts at x = 0 m and t = 1 s. Which sequence reaches x = 9 m at t = 3 s?',
        ['Boost +3 m/s, then shift +2 s', 'Shift +2 s, then boost +3 m/s', 'Both sequences'],
        1,
        'The second operation sees the updated time. Clock first gives 3 × 3 = 9 m. Boost first gives 3 × 1 = 3 m. The 6 m difference is V₂τ₁.',
      );
  }
  function draw() {
    const p = [s.x, s.y, 0, s.t, 1],
      f = [s.x + 2, s.y + 1, 0, s.t, 1],
      moves = chain.map((o) => o.M),
      A = compose(moves),
      q = apply(A, p),
      g = apply(A, f);
    const eq = (u, v) => galGroup.residual(u, v) === 0;
    const same = eq(A, I()),
      swap = moves.slice();
    if (swap.length >= 2) [swap[0], swap[1]] = [swap[1], swap[0]];
    const B = compose(swap),
      r = apply(B, p),
      partner = apply(B, f);
    const planar = A[0][1] === 0 && A[1][0] === 0 && A[1][1] === 1 && A[1][3] === 0 && A[1][4] === 0;
    const compact = s.compact && planar,
      idx = compact ? [0, 3, 4] : [0, 1, 2, 3, 4];
    const matrix = idx.map((i) => idx.map((j) => A[i][j]));
    txt(c, 22, 26, 'Apply from left to right', 17, INK, 'left', 700);
    txt(c, 778, 26, 'T   s     ·     V   m/s     ·     X, Y   m', 15, MUTED, 'right', 600);
    for (let j = 0; j < 6; j++) {
      const x = 20 + 128 * j;
      rect(c, x, 45, 114, 39, chain[j] ? '#d9eee3' : '#f4f1e7', 7);
      txt(c, x + 57, 64, chain[j] ? chain[j].name : '·', 18, chain[j] ? TEAL : MUTED, 'center', 700);
      if (j < 5) txt(c, x + 121, 64, '›', 21, MUTED, 'center');
    }
    const all = [p, f, q, g, r, [0, 0]],
      xs = all.map((pt) => pt[0]),
      ys = all.map((pt) => pt[1]);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs),
      minY = Math.min(...ys),
      maxY = Math.max(...ys);
    const k = Math.min(49, 288 / (maxX - minX), 146 / (maxY - minY));
    const X = (x) => 212 + (x - (maxX + minX) / 2) * k,
      Y = (y) => 244 - (y - (maxY + minY) / 2) * k;
    rect(c, 17, 98, 390, 286, '#f0f5ed', 12);
    txt(c, 33, 121, 'Input', 16, INK, 'left', 700);
    txt(c, 117, 121, 'Output', 16, TEAL, 'left', 700);
    txt(c, 391, 121, 'Swap first two', 15, RED, 'right', 600);
    const stride = [1, 2, 5, 10, 20, 50, 100, 200].find((v) => v * k >= 25) || 500;
    for (let i = 0; i < 400; i++) {
      const a = (Math.ceil(((30 - 212) / k + (maxX + minX) / 2) / stride) + i) * stride;
      if (X(a) > 395) break;
      line(c, X(a), 141, X(a), 348, a === 0 ? MUTED : GRID, a === 0 ? 1.4 : 0.9);
    }
    for (let i = 0; i < 400; i++) {
      const a = (Math.ceil(((244 - 348) / k + (maxY + minY) / 2) / stride) + i) * stride;
      if (Y(a) < 141) break;
      line(c, 30, Y(a), 395, Y(a), a === 0 ? MUTED : GRID, a === 0 ? 1.4 : 0.9);
    }
    txt(c, 392, Y(0) - 10, 'x', 15, MUTED, 'right');
    txt(c, X(0) + 7, 146, 'y', 15, MUTED);
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) * k > 25)
      line(c, X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), MUTED, 1.5, [4, 5]);
    for (const [u, v, hue, outer] of [
      [p, f, INK, true],
      [q, g, TEAL, false],
    ]) {
      line(c, X(u[0]), Y(u[1]), X(v[0]), Y(v[1]), hue, outer ? 4 : 2.5);
      dot(c, X(u[0]), Y(u[1]), outer ? 8 : 5.5, hue);
      dot(c, X(v[0]), Y(v[1]), outer ? 7 : 5, '#fffdf7', hue);
    }
    c.beginPath();
    c.arc(X(r[0]), Y(r[1]), 11, 0, Math.PI * 2);
    c.strokeStyle = RED;
    c.lineWidth = 2;
    c.stroke();
    const distance = Math.hypot(q[0] - g[0], q[1] - g[1]);
    txt(
      c,
      212,
      365,
      'Grid   ' + stride + ' m     ·     pair   √5 ≈ ' + fmt(distance, 3) + ' m',
      15,
      MUTED,
      'center',
    );
    rect(c, 418, 98, 365, 286, '#eff3fa', 12);
    txt(
      c,
      600,
      122,
      'Composite matrix   ·   ' + (compact ? '[x, t, 1]' : '[x, y, z, t, 1]'),
      17,
      BLUE,
      'center',
      700,
    );
    const n = idx.length,
      dx = 56,
      dy = 34,
      ox = 600 - ((n - 1) * dx) / 2,
      oy = 241 - ((n - 1) * dy) / 2;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const item = matrix[i][j];
        txt(
          c,
          ox + j * dx,
          oy + i * dy,
          item === 0 ? '0' : String(item),
          18,
          item === 0 ? '#718390' : idx[j] === 4 ? RED : idx[j] === 3 ? BLUE : INK,
          'center',
          item === 0 ? 400 : 700,
        );
      }
    for (const z of [-1, 1]) {
      const x = 600 + z * dx * n * 0.5,
        a = 241 - n * dy * 0.5,
        b = 241 + n * dy * 0.5;
      galDraw.path(
        c,
        [
          [x - z * 9, a],
          [x, a],
          [x, b],
          [x - z * 9, b],
        ],
        null,
        INK,
        2,
      );
    }
    const product =
      chain
        .map((o) => o.name)
        .reverse()
        .join(' · ') || 'I';
    txt(c, 600, 341, 'G = ' + product, product.length > 33 ? 12 : 14, BLUE, 'center', 700);
    txt(
      c,
      600,
      366,
      s.compact && !planar ? 'The y component is active.' : 'Rightmost first   ·   z fixed',
      15,
      MUTED,
      'center',
    );
    const pos = (p) => '(' + p[0] + ', ' + p[1] + ') m    ' + p[3] + ' s';
    const crowded = distance * k < 17;
    for (const [x, h, piece, mate, col] of [
      [22, 'Input', p, f, INK],
      [283, 'Output', q, g, TEAL],
      [543, 'Swapped', r, partner, RED],
    ]) {
      txt(c, x, crowded ? 403 : 411, h, 15, col, 'left', 700);
      txt(c, x, crowded ? 428 : 443, pos(piece), 18, col, 'left', 700);
      if (crowded) {
        // At high boosts the true-scale pair can be only two pixels apart.
        // Repeat just its separation in a common magnification under each log.
        txt(c, x, 456, 'Partner (' + mate[0] + ', ' + mate[1] + ') m', 14, MUTED);
        const dx = (mate[0] - piece[0]) * 6,
          dy = (mate[1] - piece[1]) * 6;
        const a = x + 195 - dx,
          b = 454 + dy,
          u = x + 195 + dx,
          v = 454 - dy;
        line(c, a, b, u, v, col, 2);
        dot(c, a, b, 5, col);
        dot(c, u, v, 5, '#fffdf7', col);
      }
    }
    const report = galGroup.diagnose(moves, A);
    const both = report.inverseLeft === 0 && report.inverseRight === 0;
    ui.stats([
      ['Map', same ? 'Identity' : A[0][0] * A[1][1] - A[0][1] * A[1][0] === 1 ? 'Direct' : 'Reversing'],
      ['First two commute', chain.length < 2 ? '—' : eq(A, B) ? 'Yes' : 'No'],
      ['Inverse both ways', both ? 'Verified' : 'Check'],
      ['Regrouping', chain.length < 3 ? 'Need ≥3 moves' : report.regrouping === 0 ? 'Equal' : 'Different'],
    ]);
    const track = [p];
    for (const m of moves) track.push(apply(m, track[track.length - 1]));
    const chainText = track.map((x) => '(' + x[0] + ', ' + x[1] + ', ' + x[3] + ')').join(' → ');
    const prefix = opening().every((o, i) => moves[i] && eq(o.M, moves[i]));
    const challenge =
      s.scene === 'restore'
        ? !prefix
          ? 'Reset to restore the original three moves. '
          : same && chain.length === 6 && both
            ? '<b>Identity reached.</b> Every event returns to its initial coordinates. '
            : 'Append three moves to restore the full identity. Undo the last operation first. '
        : s.scene === 'square'
          ? 'H reflects across the y-axis. R turns anticlockwise. ' +
            (eq(A, inv(galOp('left')))
              ? '<b>H R H = R⁻¹.</b> This is a clockwise quarter-turn. '
              : 'Compare your matrix with a clockwise quarter-turn. ')
          : s.scene === 'empty'
            ? 'Six slots limit this puzzle only. Any finite sequence defines another transformation. '
            : s.scene === 'commute'
              ? 'Swap the two translations, then compare with Clock, then boost. '
              : 'The hollow partner starts 2 m right and 1 m up, at the same instant. The red ring shows the event after swapping the first two moves. ';
    const vec = (v) => '(' + v.slice(0, 2).join(', ') + ')';
    const coeff =
      'R = [' +
      vec(A[0]) +
      ', ' +
      vec(A[1]) +
      '], V = ' +
      vec(report.boost) +
      ' m/s, b = ' +
      vec(report.translation) +
      ' m, τ = ' +
      report.tau +
      ' s.';
    const assoc =
      chain.length >= 3
        ? ' C(BA) and (CB)A differ by at most ' +
          report.regrouping +
          ' per entry, with C the remaining moves after A and B.'
        : '';
    ui.note(
      challenge +
        message +
        (crowded ? ' The three enlarged pairs below the plot use the same scale.' : '') +
        '<br><b>Event trail (x, y, t)</b> &nbsp;' +
        chainText +
        '<br><b>Active map in the plane</b> &nbsp;' +
        coeff +
        ' ' +
        (report.orthogonal === 0 ? 'RᵀR = I. ' : 'Check the rotation. ') +
        'Rotations preserve orientation. Including reflections allows reversal. G⁻¹G and GG⁻¹ differ from I by at most ' +
        Math.max(report.inverseLeft, report.inverseRight) +
        ' per entry.' +
        assoc,
    );
  }
  return { draw, reset: seed, product: () => compose(chain.map((o) => o.M)) };
});
