lab(1, (ui) => {
  const { ctx: c, s } = ui,
    R = 1.5,
    tau = Math.PI * 2;
  const names = ['point', 'segment', 'disc', 'solid ball', '4-ball'];
  const views = ['', 'two directions', 'a row of directions', 'a flat image'];
  const orange = '#e97d45',
    pale = '#fff1df',
    cool = '#edf6f3';
  const buf = document.createElement('canvas');
  buf.width = 320;
  buf.height = 200;
  const bc = buf.getContext('2d'),
    raster = bc.createImageData(320, 200);
  ui.select(
    'dim',
    'Creature’s world',
    [
      [1, '1D · line'],
      [2, '2D · plane'],
      [3, '3D · space'],
    ],
    2,
  );
  ui.select(
    'kind',
    'Object compared with world',
    [
      [-1, 'Lower · D − 1'],
      [0, 'Equal · D'],
      [1, 'Higher · D + 1'],
    ],
    1,
  );
  ui.range('dist', 'Forward distance', 2, 7, 0.1, 4.5, '');
  ui.check('behind', 'Place object on the left', false);
  ui.range('side', 'Shift object to the left', -1.7, 1.7, 0.1, 0, '');
  ui.range('z', 'Vertical offset in 3D', -1.7, 1.7, 0.1, 0, '');
  ui.range('tilt', 'Turn the flat object', 0, 90, 1, 0, '°');
  ui.range('extra', 'Slice offset h', -2, 2, 0.01, -0.9, '');
  ui.check('shadow', 'Show full projection in blue', false);
  ui.check('probe', 'Inspect a ray', false);
  ui.range('az', 'Ray angle · left positive', -45, 45, 0.1, 0, '°');
  ui.range('el', 'Vertical image position', -100, 100, 1, 0, '%');
  let direction = 1,
    q = 0,
    hold = 0;
  function visible() {
    ui.show('behind', s.dim === 1);
    ui.show('side', s.dim > 1);
    ui.show('z', s.dim === 3);
    ui.show('tilt', s.dim > 1 && s.kind < 0);
    ui.show('extra', s.kind === 1);
    ui.show('shadow', s.kind === 1);
    ui.show('probe', s.dim > 1);
    ui.show('az', s.dim > 1 && s.probe);
    ui.show('el', s.dim === 3 && s.probe);
    sweep.hidden = s.kind !== 1;
  }
  function predict() {
    const d = s.dim,
      k = s.kind;
    const a = [
      [
        'A point moves from the right to the left. What changes?',
        ['The point grows', 'The active detector switches', 'It becomes a segment'],
        1,
        'A point has a position but no length. The two detectors distinguish opposite directions along one coordinate.',
      ],
      [
        'A segment or disc faces you head-on. Centre it and rotate it by 90°. What happens to its image?',
        ['It becomes thinner, down to an edge', 'It always keeps the same width', 'It fills the entire view'],
        0,
        'A flat target seen exactly edge-on has zero angular width. The thin mark shows its ideal direction.',
      ],
      [
        'A solid target gets farther away on a line. What can a range detector report?',
        ['Its colour changes', 'An extra direction appears', 'The nearer end is farther away'],
        2,
        'A line allows two senses of travel. A range measurement adds information without adding a spatial dimension.',
      ],
      [
        'Move a centred object farther away. What happens?',
        ['Its angular image shrinks', 'The physical radius shrinks', 'The world loses a dimension'],
        0,
        'The radius stays fixed. Fewer directions from the eye intersect the object.',
      ],
      [
        'A ball of radius 1.50 moves to h = 1.50. What remains in the creature’s world?',
        ['The full ball', 'A single point', 'No contact at all'],
        1,
        'At tangency the section radius is zero. The section disappears only when |h| exceeds 1.50.',
      ],
      [
        'At h = −0.9 the slice has radius 1.2. What is its radius at h = +0.9?',
        ['0.6', '1.5', '1.2'],
        2,
        'The section depends on h squared. Two different positions can produce exactly the same signal.',
      ],
    ];
    const item = k === 1 ? a[5 - (q % 2)] : k === 0 ? a[d === 1 ? 2 : 3] : a[d === 1 ? 0 : 1];
    let sensor = [
      `How many directions can a ${d}D observer sample?`,
      ['Two', 'A 1D range of angles', 'A 2D range of angles'],
      d - 1,
      'A direction on a line is left or right. In a plane one angle suffices. In space two angles are needed.',
    ];
    ui.quiz(...(q % 3 === 2 ? sensor : item));
  }
  ui.onchange = (key) => {
    if (key === 'probe') {
      visible();
      return;
    }
    if (['shadow', 'az', 'el'].includes(key)) return;
    hold = 0;
    ui.playing = false;
    if (['dim', 'kind'].includes(key)) {
      visible();
      direction = 1;
      q = 0;
      predict();
      ui.playing = false;
    }
  };
  ui.button('Centre object', () => {
    hold = 0;
    ui.set('side', 0);
    ui.set('z', 0);
    ui.set('behind', false);
    ui.set('extra', 0);
    ui.set('tilt', 0);
    ui.set('az', 0);
    ui.set('el', 0);
    ui.playing = false;
  });
  const sweep = ui.button('Sweep from −2', () => {
    ui.set('extra', -2);
    hold = 0;
    direction = 1;
    ui.playing = true;
  });
  ui.button('Another prediction', () => {
    q = (q + 1) % 3;
    if (q === 1 && s.kind !== 1) q = 2;
    predict();
  });
  visible();
  predict();
  function reset() {
    hold = 0;
    direction = 1;
    q = 0;
    visible();
    predict();
  }
  function step(dt) {
    const [key, min, max, rate] =
      s.kind === 1 ? ['extra', -2, 2, 0.65] : s.kind < 0 && s.dim > 1 ? ['tilt', 0, 90, 24] : ['dist', 2, 7, 1];
    let v = s[key];
    // Consume the unused fraction of a frame at each contact and reversal.
    while (dt > 1e-12) {
      const pause = Math.min(dt, hold);
      dt -= pause;
      hold -= pause;
      if (dt <= 0) break;
      if (v >= max || v <= min) direction = v >= max ? -1 : 1;
      const stops = key === 'extra' ? [min, -R, 0, R, max] : [min, max];
      const next = (direction === 1 ? stops : stops.reverse()).find((stop) => (stop - v) * direction > 0);
      const travel = Math.abs(next - v) / rate;
      if (travel > dt) {
        v += direction * rate * dt;
        break;
      }
      v = next;
      dt -= travel;
      if (v !== min && v !== max) hold = 0.55;
    }
    ui.set(key, v);
  }
  function pointer(X, Y, type) {
    if (s.dim === 1 || type === 'up' || X < 437 || X > 757 || Math.abs(Y - 173) > (s.dim === 2 ? 38 : 100))
      return;
    ui.playing = false;
    ui.set('probe', true);
    visible();
    ui.set('az', Math.round((1800 / Math.PI) * Math.atan((597 - X) / 160)) / 10);
    if (s.dim === 3) ui.set('el', Math.round(173 - Y));
  }
  function trace(points, col, w = 2, fill = null, dash = []) {
    c.save();
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.setLineDash(dash);
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (col) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    c.restore();
  }
  function loop(point) {
    return Array.from({ length: 97 }, (_, i) => point((tau * i) / 96));
  }
  function ring(x, y, r, col, fill = null, dash = []) {
    trace(
      loop((a) => [x + r * Math.cos(a), y + r * Math.sin(a)]),
      col,
      2,
      fill,
      dash,
    );
  }
  function cap(x, y, t, col = INK, size = 16) {
    txt(c, x, y, t, size, col, 'center', 600);
  }
  function model() {
    const d = s.dim,
      k = s.kind,
      n = d + k,
      x = s.dist,
      y = d === 1 ? 0 : s.side,
      h = k === 1 ? s.extra : 0,
      z = d === 3 ? s.z : 0;
    const empty = Math.abs(h) > R;
    const r = empty || n === 0 ? 0 : Math.sqrt(Math.max(0, R * R - h * h));
    const tangent = !empty && r === 0,
      project = k === 1 && s.shadow;
    const a = ((k < 0 ? s.tilt : 0) * Math.PI) / 180,
      ca = Math.cos(a),
      sa = Math.sin(a);
    const isFlat = k < 0 && d > 1,
      range = Math.hypot(x, y),
      angle = Math.atan2(y, x);
    const shape = empty ? 'Empty' : tangent ? 'Point' : names[Math.min(n, d)];
    const target = n === 4 ? '4D ball' : n + 'D ' + names[n];
    const alpha = isFlat ? Math.atan2(y - r * ca, x + r * sa) : angle - Math.asin(r / range);
    const beta = isFlat ? Math.atan2(y + r * ca, x - r * sa) : angle + Math.asin(r / range);
    const lo = Math.min(alpha, beta),
      hi = Math.max(alpha, beta);
    const edge = isFlat && Math.abs(x * ca + y * sa) < 1e-12;
    const tx = d === 1 && s.behind ? -1 : 1;
    const gap = x * x + y * y + z * z - r * r;
    // Ray f·(1,Y,Z). In 1D the two detectors have signed unit directions.
    // A ray lying in a flat target's support uses the in-plane quadratic.
    function hit(Y = 0, Z = 0) {
      if (empty) return null;
      if (d === 1) return Y === tx ? x - r : null;
      if (isFlat) {
        const normal = ca + Y * sa;
        if (Math.abs(normal) > 1e-12) {
          const f = (ca * x + sa * y) / normal;
          return f >= 0 && (f - x) ** 2 + (f * Y - y) ** 2 + (f * Z - z) ** 2 <= r * r + 1e-12 ? f : null;
        }
        if (!edge) return null;
      }
      if (tangent) return Math.hypot(x * Y - y, x * Z - z) < 1e-12 ? x : null;
      const A = 1 + Y * Y + Z * Z,
        B = x + Y * y + Z * z,
        D = B * B - A * gap;
      const tol = 8 * Number.EPSILON * (B * B + A * gap);
      if (B <= 0 || D < -tol) return null;
      return (B - Math.sqrt(Math.abs(D) <= tol ? 0 : D)) / A;
    }
    function distance(Y, Z = 0) {
      const f = hit(Y, Z);
      return f === null ? null : d === 1 ? f : f * Math.hypot(1, Y, Z);
    }
    const span = empty ? 0 : Math.max(0, Math.min(hi, Math.PI / 4) - Math.max(lo, -Math.PI / 4));
    return {
      d,
      k,
      n,
      x,
      y,
      h,
      z,
      empty,
      r,
      tangent,
      project,
      ca,
      sa,
      isFlat,
      range,
      shape,
      target,
      alpha,
      beta,
      lo,
      hi,
      edge,
      tx,
      hit,
      distance,
      span,
    };
  }
  function draw() {
    const {
      d,
      k,
      n,
      x,
      y,
      h,
      z,
      empty,
      r,
      tangent,
      project,
      ca,
      sa,
      isFlat,
      range,
      shape,
      target,
      alpha,
      lo,
      hi,
      edge,
      tx,
      hit,
      distance,
      span,
    } = model();
    let outside = hi < -Math.PI / 4 || lo > Math.PI / 4,
      missed = false;
    const inspect = d > 1 && s.probe,
      Yd = Math.tan((s.az * Math.PI) / 180),
      Zd = d === 3 ? s.el / 160 : 0;
    const ray = hit(Yd, Zd),
      reach = distance(Yd, Zd);
    rect(c, 12, 12, 383, 329, '#fbfaf4', 13, GRID);
    rect(c, 405, 12, 383, 329, cool, 13, GRID);
    txt(c, 30, 36, 'World map', 19, INK, 'left', 700);
    txt(c, 377, 36, d + 'D', 18, TEAL, 'right', 700);
    txt(c, 423, 36, 'Creature’s view', 19, INK, 'left', 700);
    txt(c, 770, 36, ['', '2 rays', '1D strip', '2D image'][d], 17, TEAL, 'right', 600);
    const ox = tx === 1 ? 72 : 338,
      oy = d === 3 ? 158 : 175;
    const proj = (X, Y, Z = 0) =>
      d === 3
        ? [ox + 28 * (0.93274 * X - 0.36056 * Y), oy + 28 * (0.36 * (0.36056 * X + 0.93274 * Y) - 0.93295 * Z)]
        : [ox + 34 * X * tx, oy - 34 * Y];
    const [u, v] = proj(x, y, z);
    c.save();
    c.beginPath();
    c.rect(15, 55, 376, 238);
    c.clip();
    if (d === 1) {
      line(c, 27, oy, 382, oy, INK, 2);
      for (let i = -1; i <= 9; i++) {
        const X = proj(i, 0)[0];
        line(c, X, oy - 8, X, oy + 8, MUTED, 1.3);
        if (i % 2 === 0) cap(X, oy + 30, String(i * tx), MUTED, 14);
      }
      if (project)
        trace(
          [
            [u - 34 * R, oy - 15],
            [u + 34 * R, oy - 15],
            [u + 34 * R, oy + 15],
            [u - 34 * R, oy + 15],
            [u - 34 * R, oy - 15],
          ],
          BLUE,
          2,
          null,
          [5, 4],
        );
      if (!empty) {
        if (!tangent) line(c, u - 34 * r, oy, u + 34 * r, oy, orange, 12);
        for (const end of [-1, 1]) dot(c, u + end * 34 * r, oy, 5, RED);
        const near = u - tx * 34 * r;
        line(c, ox, oy - 38, near, oy - 38, TEAL, 1.5);
        for (const X of [ox, near]) line(c, X, oy - 43, X, oy - 24, TEAL, 1.5);
        cap((ox + near) / 2, oy - 60, 'Range ' + fmt(x - r, 2), TEAL);
      }
      for (const sign of [-1, 1])
        if (empty || sign !== tx || x - r > 1) arrow(c, ox + sign * 15, oy, ox + sign * 29, oy, TEAL, 2.4);
    } else {
      const ground = d === 2 ? 0 : -1.75;
      for (let i = 0; i <= 9; i++) line(c, ...proj(i, -3, ground), ...proj(i, 3, ground), GRID, 1);
      for (let i = -3; i <= 3; i++) line(c, ...proj(0, i, ground), ...proj(9, i, ground), GRID, 1);
      if (d === 2) {
        trace([proj(0, 0), proj(9, 9), proj(9, -9)], null, 0, 'rgba(8,118,108,.07)');
        for (const sign of [-1, 1]) line(c, ox, oy, ...proj(9, 9 * sign), TEAL, 1.2, [5, 6]);
      } else {
        line(c, ...proj(x, y, ground), u, v, MUTED, 1, [4, 4]);
        line(c, ...proj(0, 0, ground), ox, oy, MUTED, 1, [4, 4]);
      }
      line(c, ox, oy, ...proj(9, 0), TEAL, 1.2, [4, 4]);
      if (!empty) {
        if (d === 2 && !tangent) {
          const l = proj(hit(Math.tan(lo)), hit(Math.tan(lo)) * Math.tan(lo));
          const b = proj(hit(Math.tan(hi)), hit(Math.tan(hi)) * Math.tan(hi));
          trace([[ox, oy], l, b], null, 0, 'rgba(10,126,113,.15)');
          for (const point of [l, b]) line(c, ox, oy, ...point, TEAL, 1.75);
          c.beginPath();
          c.arc(ox, oy, 38, -hi, -lo);
          c.strokeStyle = TEAL;
          c.lineWidth = 2.4;
          c.stroke();
        } else line(c, ox, oy, u, v, TEAL, 1.6);
        if (tangent) dot(c, u, v, 5.5, RED);
        else if (isFlat) {
          if (d === 2) {
            const p = proj(x - r * sa, y + r * ca),
              q = proj(x + r * sa, y - r * ca);
            line(c, ...p, ...q, orange, 7);
            dot(c, ...p, 4, RED);
            dot(c, ...q, 4, RED);
          } else
            trace(
              loop((b) => proj(x - r * sa * Math.cos(b), y + r * ca * Math.cos(b), z + r * Math.sin(b))),
              RED,
              2.3,
              '#f8bb86',
            );
        } else {
          const rad = r * (d === 2 ? 34 : 28);
          let fill = c.createLinearGradient(u - rad, v - rad, u + rad, v + rad);
          fill.addColorStop(0, 'rgba(255,220,160,.9)');
          fill.addColorStop(1, 'rgba(239,117,64,.83)');
          if (d === 3) {
            fill = c.createRadialGradient(u - 0.35 * rad, v - 0.42 * rad, 0.1 * rad, u, v, rad);
            fill.addColorStop(0, '#ffe4ba');
            fill.addColorStop(0.67, '#f6ac69');
            fill.addColorStop(1, '#e17846');
          }
          ring(u, v, rad, RED, fill);
          if (d === 2) {
            c.save();
            c.beginPath();
            c.arc(u, v, rad, 0, tau);
            c.clip();
            for (let shift = -2 * rad; shift <= 2 * rad; shift += 6)
              line(c, u + shift - rad, v + rad, u + shift + rad, v - rad, 'rgba(166,63,29,.17)', 1);
            c.restore();
          }
          if (d === 2 && rad > 30) {
            line(c, u, v, u + rad, v, RED, 1.5);
            line(c, u + rad, v - 4, u + rad, v + 4, RED, 1.5);
            cap(u + rad * 0.42, v - 12, 'r', RED, 15);
          }
          if (d === 3) {
            trace(
              loop((b) => proj(x + r * Math.cos(b), y + r * Math.sin(b), z)),
              RED,
              1.1,
              null,
              [4, 3],
            );
            trace(
              loop((b) => proj(x, y + r * Math.cos(b), z + r * Math.sin(b))),
              RED,
              1.1,
            );
          }
        }
        dot(c, u, v, 2.8, RED);
      }
      if (project) ring(u, v, R * (d === 2 ? 34 : 28), BLUE, null, [5, 4]);
      if (inspect) {
        const f = ray ?? 9,
          [X, Y] = proj(f, f * Yd, f * Zd);
        line(c, ox, oy, X, Y, INK, 1.7, ray === null ? [6, 3] : []);
        if (ray !== null) dot(c, X, Y, 4, 'white', INK);
      }
    }
    c.save();
    c.translate(ox, oy);
    c.scale(tx, 1);
    if (d !== 1 && x > 2.2) c.scale(1.35, 1.35);
    c.beginPath();
    c.moveTo(-14, 0);
    c.bezierCurveTo(-3, -13, 7, -11, 14, 0);
    c.bezierCurveTo(7, 11, -3, 12, -14, 0);
    c.fillStyle = '#fffefa';
    c.fill();
    c.lineWidth = 1.8;
    c.strokeStyle = INK;
    c.stroke();
    dot(c, 3, 0, 6.5, TEAL);
    dot(c, 3, 0, 3.8, INK);
    dot(c, 5, -2, 1.7, '#fff');
    c.restore();
    cap(ox, oy + (d === 1 ? 58 : 29), 'Eye', TEAL, 15);
    c.restore();
    cap(
      204,
      315,
      empty
        ? 'No contact with this world'
        : tangent
          ? 'One point of contact'
          : d === 3
            ? 'Oblique view of the 3D world'
            : d === 2
              ? 'Top view of the 2D world'
              : 'Positions on the line',
      INK,
      16,
    );
    const cx = 597,
      cy = 173;
    if (d === 1) {
      for (const j of [-1, 1]) {
        const X = cx + j * 83,
          reading = distance(j),
          on = reading !== null;
        rect(c, X - 75, 85, 150, 181, on ? pale : '#fcfefa', 12, on ? orange : GRID);
        arrow(c, X - 15 * j, 119, X + 15 * j, 119, on ? RED : MUTED, 2.5);
        cap(X, 156, j === -1 ? 'Left' : 'Right', INK, 17);
        dot(c, X, 190, 10, on ? orange : '#fff', on ? RED : GRID);
        cap(X, 232, on ? fmt(reading, 2) + ' units' : 'No return', on ? RED : MUTED, 17);
      }
    } else if (d === 2) {
      rect(c, cx - 161, cy - 21, 322, 42, '#fffefa', 5, '#88a7a0');
      for (let i = -45; i <= 45; i += 3) {
        const X = cx + 160 * Math.tan((Math.PI * i) / 180),
          length = i % 15 === 0 ? 10 : 5;
        line(c, X, cy + 22, X, cy + 22 + length, MUTED, 1.1);
      }
      for (let i = 0; i < 320; i++) {
        const f = hit((159.5 - i) / 160);
        if (f !== null) rect(c, cx - 160 + i, cy - 19, 1.05, 38, orange);
      }
      if (!empty && !outside) {
        const L = cx + Math.max(-160, -160 * Math.tan(hi)),
          U = cx + Math.min(160, -160 * Math.tan(lo));
        for (const X of [L, U]) line(c, X, cy - 26, X, cy + 21, RED, 2);
        if (U - L > 8) {
          line(c, L, cy - 36, U, cy - 36, RED, 1.4);
          for (const X of [L, U]) line(c, X, cy - 40, X, cy - 32, RED, 1.4);
        }
      }
      cap(cx - 134, cy + 52, 'Left 45°', MUTED, 14);
      cap(cx, cy + 52, 'Ahead', MUTED, 14);
      cap(cx + 134, cy + 52, 'Right 45°', MUTED, 14);
      cap(
        cx,
        98,
        empty ? 'No contact' : outside ? 'Outside field of view' : fmt((span * 180) / Math.PI, 2) + '° visible',
        TEAL,
        23,
      );
      cap(cx, 265, '320 ray samples  ·  90° field of view', MUTED, 15);
    } else {
      rect(c, cx - 160, cy - 100, 320, 200, '#fdfefa', 0, GRID);
      for (let i = -3; i <= 3; i++) line(c, cx + i * 40, cy - 100, cx + i * 40, cy + 100, GRID, 1);
      for (let i = -2; i <= 2; i++) line(c, cx - 160, cy + i * 40, cx + 160, cy + i * 40, GRID, 1);
      if (!empty && !tangent && !edge) {
        const data = raster.data;
        let seen = false;
        data.fill(0);
        for (let i = 0; i < 320; i++) {
          const Y = (159.5 - i) / 160,
            A = 1 + Y * Y;
          for (let j = 0; j < 200; j++) {
            const Z = (99.5 - j) / 160;
            const f = hit(Y, Z);
            if (f === null) continue;
            const light = isFlat
              ? Math.max(0, Math.min(1, (x - f) / 3 + 0.5))
              : (x + Y * y + Z * z - f * (A + Z * Z)) / (Math.sqrt(A + Z * Z) * r);
            seen = true;
            const idx = (j * 320 + i) * 4;
            data[idx] = 189 + 59 * light;
            data[idx + 1] = 73 + 80 * light;
            data[idx + 2] = 42 + 48 * light;
            data[idx + 3] = 255;
          }
        }
        missed = !seen;
        bc.putImageData(raster, 0, 0);
        c.drawImage(buf, cx - 160, cy - 100);
      }
      if ((edge || tangent) && !empty && !outside) {
        const X = cx - (160 * y) / x;
        if (tangent) {
          outside = Math.abs(z / x) > 0.625;
          if (!outside) dot(c, X, cy - (160 * z) / x, 4, RED);
        } else {
          const b = Math.atan2(z, range),
            w = Math.asin(r / Math.hypot(range, z));
          const top = Math.max(-100, ((-160 * range) / x) * Math.tan(b + w)),
            bottom = Math.min(100, ((-160 * range) / x) * Math.tan(b - w));
          outside = bottom < top;
          if (!outside) line(c, X, cy + top, X, cy + bottom, RED, 2.4);
        }
      }
      if (!inspect) {
        line(c, cx - 7, cy, cx + 7, cy, INK, 1.3);
        line(c, cx, cy - 7, cx, cy + 7, INK, 1.3);
      }
    }
    if (inspect) {
      const X = cx - 160 * Yd,
        Y = cy - 160 * Zd;
      dot(c, X, Y, 5, '#fffdf7', INK);
      dot(c, X, Y, 2, INK);
      line(c, X - 10, Y, X + 10, Y, INK, 1.2);
      line(c, X, Y - 10, X, Y + 10, INK, 1.2);
    }
    const label = inspect
      ? ray === null
        ? 'Selected ray misses'
        : 'First contact at ' + fmt(reach, 3) + ' units'
      : empty
        ? 'Nothing to detect'
        : d > 1 && outside
          ? 'Outside the field of view'
          : missed
            ? 'No sampled ray hits'
            : tangent && d > 1
              ? 'Point enlarged for visibility'
              : edge
                ? 'Edge enlarged for visibility'
                : [
                    '',
                    'Nearest contact in each direction',
                    'Tap the strip to inspect a ray',
                    'Pinhole view · 90° across',
                  ][d];
    cap(cx, 315, label, TEAL, 16);
    rect(c, 12, 353, 776, 115, '#f3f1e8', 13, GRID);
    if (k === 1) {
      const X = 110,
        Y = 410,
        S = 26;
      ring(X, Y, S * R, BLUE, '#e1e9f6');
      trace(
        loop((a) => [X + S * R * Math.cos(a), Y + 0.31 * S * R * Math.sin(a)]),
        BLUE,
        0.9,
        null,
        [3, 4],
      );
      line(c, X - S * 2.25, Y + h * S, X + S * 2.25, Y + h * S, TEAL, 1.7);
      if (!empty) {
        line(c, X - r * S, Y + h * S, X + r * S, Y + h * S, orange, 5);
        if (tangent) dot(c, X, Y + h * S, 4, RED);
      }
      if (Math.abs(h) > 0.2) {
        line(c, X, Y, X, Y + h * S, BLUE, 1.4, [3, 3]);
        line(c, X - 4, Y, X + 4, Y, BLUE, 1.4);
      }
      dot(c, X, Y, 3, BLUE);
      txt(c, 182, 378, 'Slice through the ball', 16, INK, 'left', 700);
      txt(c, 182, 410, 'h = ' + fmt(h, 2) + '     R = 1.50', 17, BLUE, 'left', 600);
      txt(c, 182, 443, empty ? '|h| > R, so the slice is empty.' : 'r = √(R² − h²) = ' + fmt(r, 2), 16, INK);
      line(c, 467, 368, 467, 453, GRID);
      txt(
        c,
        488,
        378,
        empty
          ? 'The visitor is outside.'
          : tangent
            ? 'One ideal point remains.'
            : 'Orange shows the real slice.',
        16,
        RED,
        'left',
        600,
      );
      txt(c, 488, 410, project ? 'Blue dashes show a projection.' : 'Try moving h through zero.', 16, INK);
      txt(c, 488, 443, 'The eye cannot look along h.', 16, MUTED);
    } else {
      const fields = [
        ['Object', target],
        ['World', d + ' independent ' + (d === 1 ? 'axis' : 'axes')],
        ['Sensor samples', views[d]],
      ];
      [128, 384, 650].forEach((X, i) => {
        if (i) line(c, X - 132, 375, X - 132, 446, GRID);
        cap(X, 392, fields[i][0], MUTED, 15);
        cap(X, 427, fields[i][1], INK, 18);
      });
    }
    ui.stats([
      ['Object', target],
      ['In this world', shape],
      ['Section radius', empty ? '—' : fmt(r, 2)],
      ['Eye', d === 1 ? '2 directions' : d === 2 ? '1D strip' : '2D image'],
    ]);
    const info =
      k === 1
        ? 'Only the intersection with the creature’s world can send a signal. The small diagram pairs one world axis with the extra direction. The green line cuts the ball at offset h. ' +
          (project
            ? 'The blue projection keeps its full radius even when the real slice disappears.'
            : 'Move through the centre to see the widest section.')
        : k === 0
          ? 'The object fills as many dimensions as its world. Moving it changes what the creature can sense, while its physical size stays fixed.'
          : d === 1
            ? 'The point has no length. Change its position and compare the two detectors. The marker has been enlarged to show it.'
            : 'The thin ' +
              names[n] +
              ' lies entirely in the creature’s world. Centre it, then turn it edge-on. A change in apparent width does not change its dimension.';
    const instrument =
      d === 1
        ? 'Left and right detectors give only the nearest range.'
        : d === 2
          ? 'Each strip sample is a direction. Only its horizontal position matters. The visible span is ' +
            fmt((span * 180) / Math.PI, 2) +
            '°.'
          : 'The pinhole samples 320 × 200 rays over 90° horizontally and 64° vertically. A narrow image can fall between samples.';
    const selected = inspect
      ? ' <b>Selected ray</b> ' +
        (ray === null
          ? 'misses the section.'
          : 'hits at ' + fmt(reach, 3) + ' units.' + (isFlat || tangent ? '' : ' The far surface is hidden.'))
      : '';
    ui.note(
      '<b>' +
        target +
        ' in a ' +
        d +
        'D world.</b> ' +
        info +
        ' ' +
        instrument +
        selected +
        (tangent ? ' The enlarged marker has no physical extent.' : ''),
    );
  }
  return { draw, step, reset, model, pointer };
});

lab(2, (ui) => {
  const { ctx: c, s } = ui,
    pi = Math.PI,
    deg = 180 / pi,
    ox = 224,
    oy = 247,
    S = 186;
  const mag = (v) => Math.hypot(...v),
    mul = (v, k) => v.map((x) => x * k),
    sum = (v, w) => v.map((x, i) => x + w[i]),
    sub = (v, w) => sum(v, mul(w, -1)),
    dotp = (v, w) => v.reduce((z, x, i) => z + x * w[i], 0),
    unit = (v) => mul(v, 1 / mag(v)),
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const sphere = () => s.model === 1,
    disk = () => s.model === -1;
  ui.playable = false;
  ui.select(
    'model',
    'Geometry',
    [
      [0, 'Euclidean plane'],
      [-1, 'Hyperbolic disc'],
      [1, 'Spherical surface'],
    ],
    0,
  );
  ui.select(
    'mode',
    'Experiment',
    [
      [0, 'Straightedge and compass'],
      [1, 'Triangle angles'],
      [2, 'Parallel postulate'],
    ],
    0,
  );
  ui.select(
    'tool',
    'Construction',
    [
      [1, '1 · Join A to B'],
      [2, '2 · Extend both ways'],
      [3, '3 · Circle of radius AB'],
      [4, '4 · Erect perpendiculars'],
    ],
    3,
  );
  const picker = ui.select(
    'vertex',
    'Move point',
    [
      [0, 'A'],
      [1, 'B'],
      [2, 'C'],
    ],
    0,
  );
  ui.range('px', 'Horizontal position', -0.92, 0.92, 0.01, -0.33, '');
  ui.range('py', 'Vertical position', -0.92, 0.92, 0.01, -0.1, '');
  ui.range('tilt', 'Upper line tilt', -70, 70, 0.5, 30, '°');
  ui.range('sep', 'Height on map', 0.15, 0.75, 0.01, 0.4, '');
  ui.check('limit', 'Snap to limiting direction', false);
  ui.check('fan', 'Show more lines through P', false);
  let pts,
    drag = -1;
  function sync() {
    const p = pts[s.vertex];
    ui.set('px', p[0]);
    ui.set('py', p[1]);
  }
  function controls() {
    const par = s.mode === 2;
    ui.show('tool', s.mode === 0);
    ui.show('vertex', !par);
    if (picker?.options) {
      picker.options[2].hidden = picker.options[2].disabled = s.mode !== 1;
    }
    ui.show('px', !par);
    ui.show('py', !par);
    ui.show('limit', par && disk());
    ui.show('tilt', par && !(s.limit && disk()));
    ui.show('sep', par);
    ui.show('fan', par);
  }
  function defaults() {
    pts = [
      [-0.33, -0.1],
      [0.25, 0.13],
      [0.03, 0.68],
    ];
    drag = -1;
    ui.set('vertex', 0);
    sync();
  }
  function quiz() {
    if (s.mode === 2)
      ui.quiz(
        'Through an outside point, how many complete lines avoid the given line here?',
        ['None', 'One', 'Infinitely many'],
        sphere() ? 0 : disk() ? 2 : 1,
        sphere()
          ? 'Two distinct great circles meet at a pair of antipodes.'
          : disk()
            ? 'The two limiting directions and every direction between them avoid the base line in the open disc.'
            : 'The two lines have to point in the same direction. A small tilt sends the crossing far away.',
      );
    else if (s.mode === 1)
      ui.quiz(
        'Where does the angle sum of a nondegenerate triangle lie in this geometry?',
        ['Below 180°', 'Exactly 180°', 'Above 180°'],
        sphere() ? 2 : disk() ? 0 : 1,
        'For a simple triangle with shortest sides the signed difference from π, in radians, is curvature times area in these constant-curvature models.',
      );
    else
      ui.quiz(
        'Keep A fixed and move B. Which length sets the compass opening?',
        [
          'The distance from A to B along a shortest path',
          'The distance to the map edge',
          'The diameter of the circle',
        ],
        0,
        'The circle is the set of points at the same intrinsic distance from A as B. A curved surface can distort its image on the page.',
      );
  }
  function update() {
    controls();
    sync();
    quiz();
  }
  function experiment() {
    drag = -1;
    if (s.mode !== 1 && s.vertex === 2) ui.set('vertex', 0);
    if (s.mode === 1)
      pts = [
        [-0.56, -0.32],
        [0.56, -0.32],
        [0, 0.61],
      ];
    if (s.mode === 0) defaults();
    update();
  }
  function setPoint(i, x, y) {
    const f = Math.max(1, Math.hypot(x, y) / 0.92),
      p = [x / f, y / f];
    pts[i] = p;
    sync();
  }
  ui.onchange = (key) => {
    if (key === 'mode') experiment();
    else if (key === 'model') update();
    else if (key === 'limit') controls();
    else if (key === 'vertex') sync();
    else if (key === 'px' || key === 'py') setPoint(s.vertex, s.px, s.py);
  };
  ui.button('Next experiment', () => {
    if (s.mode === 0 && s.tool < 4) ui.set('tool', s.tool + 1);
    else {
      ui.set('mode', (s.mode + 1) % 3);
      if (s.mode === 0) ui.set('tool', 1);
      experiment();
    }
  });
  ui.button('Three right angles', () => {
    ui.set('mode', 1);
    ui.set('model', 1);
    ui.set('vertex', 0);
    pts = [
      [-Math.SQRT1_2, -Math.sqrt(1 / 6)],
      [Math.SQRT1_2, -Math.sqrt(1 / 6)],
      [0, Math.sqrt(2 / 3)],
    ];
    update();
  });
  ui.button('Test 150°', () => {
    ui.set('mode', 2);
    ui.set('model', 0);
    ui.set('tilt', 30);
    ui.set('sep', 0.4);
    ui.set('fan', false);
    ui.set('limit', false);
    experiment();
  });
  function reset() {
    defaults();
    experiment();
  }
  reset();
  // Orthographic front hemisphere. Work on the unit sphere before projecting.
  function lift(p) {
    return sphere() ? [...p, Math.sqrt(Math.max(0, 1 - dotp(p, p)))] : p.slice();
  }
  function screen(p) {
    return [ox + S * p[0], oy - S * p[1]];
  }
  function pointer(x, y, type) {
    if (s.mode === 2) return;
    if (type === 'up') {
      drag = -1;
      return;
    }
    if (type === 'down') {
      let best = 29;
      drag = -1;
      pts.slice(0, s.mode === 0 ? 2 : 3).forEach((p, i) => {
        const d = mag(sub(screen(p), [x, y]));
        if (d < best) {
          drag = i;
          best = d;
        }
      });
      if (drag >= 0) {
        ui.set('vertex', drag);
        sync();
      }
      return;
    }
    if (drag >= 0) setPoint(drag, (x - ox) / S, (oy - y) / S);
  }
  // Möbius isometry z -> (z+a)/(1+conjugate(a)z) in the open unit disc.
  function shift(a, z) {
    const [x, y] = sum(a, z),
      r = 1 + dotp(a, z),
      i = a[0] * z[1] - a[1] * z[0];
    return [(x * r + y * i) / (r * r + i * i), (y * r - x * i) / (r * r + i * i)];
  }
  function length(a, b) {
    return disk()
      ? 2 * Math.atanh(mag(shift(mul(a, -1), b)))
      : sphere()
        ? Math.atan2(mag(cross(a, b)), dotp(a, b))
        : mag(sub(a, b));
  }
  function tangent(a, b) {
    return unit(disk() ? shift(mul(a, -1), b) : sphere() ? sub(b, mul(a, dotp(a, b))) : sub(b, a));
  }
  function normal(a, t) {
    return sphere() ? unit(cross(a, t)) : [-t[1], t[0]];
  }
  function ray(a, t, u) {
    return sphere()
      ? sum(mul(a, Math.cos(u)), mul(t, Math.sin(u)))
      : disk()
        ? shift(a, mul(t, u))
        : sum(a, mul(t, u));
  }
  function param(len) {
    return disk() ? Math.tanh(len / 2) : len;
  }
  const sample = (f, l, r, n = 128) => Array.from({ length: n + 1 }, (_, i) => f(l + ((r - l) * i) / n));
  function segment(a, b) {
    const t = tangent(a, b);
    return sample((u) => ray(a, t, u), 0, param(length(a, b)));
  }
  function through(a, t) {
    const extent = sphere() ? pi : disk() ? 1 : 4;
    return sample((u) => ray(a, t, u), -extent, extent, 256);
  }
  function compass(a, b) {
    const t = tangent(a, b),
      n = normal(a, t),
      u = param(length(a, b));
    return sample((k) => ray(a, sum(mul(t, Math.cos(k)), mul(n, Math.sin(k))), u), 0, 2 * pi, 384);
  }
  function triangle(P = pts.map(lift)) {
    const sides = P.map((p, i) => length(p, P[(i + 1) % 3]));
    if (Math.min(...sides) < 1e-12) return { sides, error: 'Repeated vertex' };
    if (sphere() && Math.max(...sides) > pi - 1e-12) return { sides, error: 'Antipodal pair' };
    const angles = P.map((p, i) => {
      const T = tangent(p, P[(i + 1) % 3]),
        U = tangent(p, P[(i + 2) % 3]);
      return Math.atan2(Math.abs(dotp(U, normal(p, T))), dotp(T, U));
    });
    if (Math.min(...angles) < 1e-11) return { sides, error: 'Collinear points' };
    const total = angles.reduce((sum, a) => sum + a, 0);
    return { angles, total, sides, excess: total - pi };
  }
  function parallel() {
    const h = s.sep,
      lim = 2 * Math.atan(h),
      a = s.limit && disk() ? lim : s.tilt / deg;
    const limits = disk() && Math.abs(Math.abs(a) - lim) < 1e-13;
    const meet = sphere() || (disk() ? !limits && Math.abs(a) > lim : a !== 0);
    let x = null,
      intersections = [];
    if (sphere()) {
      const p = unit([h * Math.cos(a), 0, Math.sin(a)]);
      intersections = [p, mul(p, -1)];
    } else if (meet) {
      const X = ((1 - h * h) * Math.tan(a)) / (2 * h);
      x = disk() ? Math.sign(X) / (Math.abs(X) + Math.sqrt(Math.max(0, X * X - 1))) : h / Math.tan(a);
      intersections = [[x, 0]];
    }
    return { h, a, lim, limits, meet, x, intersections };
  }
  function stroke(p, col, w = 2, dash = [], fill = null) {
    c.save();
    c.beginPath();
    p.forEach((v, i) => {
      const xy = screen(v);
      i ? c.lineTo(...xy) : c.moveTo(...xy);
    });
    if (fill) {
      c.fillStyle = fill;
      c.closePath();
      c.fill();
    }
    c.strokeStyle = col;
    c.setLineDash(dash);
    c.lineWidth = w;
    c.stroke();
    c.restore();
  }
  function curve(p, col, w = 2, dash = []) {
    if (!sphere()) {
      stroke(p, col, w, dash);
      return;
    }
    let prev = 0,
      back = p[0][2] < -1e-8;
    for (let i = 1; i < p.length; i++) {
      const over = p[i][2] < -1e-8;
      if (over !== back || i === p.length - 1) {
        c.save();
        if (back) c.globalAlpha = 0.46;
        stroke(p.slice(prev, i + 1), col, back ? 0.85 * w : w, back ? [5, 5] : dash);
        c.restore();
        prev = i;
        back = over;
      }
    }
  }
  const labels = [];
  function marker(p, t, col, dx = 0, dy = -24) {
    const [x, y] = screen(p);
    dot(c, x, y, 7, '#fffdf7', col);
    dot(c, x, y, 4.6, col);
    if (t) {
      const base = Math.atan2(dy, dx);
      let X = x + dx,
        Y = y + dy;
      for (const a of [0, 0.79, -0.79, 1.57, -1.57, 2.35, -2.35, pi]) {
        X = x + 24 * Math.cos(base + a);
        Y = y + 24 * Math.sin(base + a);
        if (X < 31 || X > 418 || Y < 65 || Y > 430) continue;
        if (
          labels.every(([u, v]) => Math.hypot(u - X, v - Y) > 23) &&
          pts
            .slice(0, s.mode === 1 ? 3 : s.mode === 0 ? 2 : 0)
            .map(screen)
            .every(([u, v]) => Math.hypot(u - X, v - Y) > 18)
        )
          break;
      }
      labels.push([X, Y]);
      dot(c, X, Y, 11, '#fffdf7');
      txt(c, X, Y, t, 16, col, 'center', 700);
    }
  }
  function plot() {
    labels.length = 0;
    rect(c, 12, 12, 425, 456, '#fbfaf4', 12, GRID);
    rect(c, 452, 12, 336, 456, '#f3f4ec', 12, GRID);
    txt(
      c,
      30,
      35,
      disk() ? 'Poincaré disc' : sphere() ? 'Unit sphere' : 'Euclidean plane',
      18,
      INK,
      'left',
      700,
    );
    txt(c, 421, 35, 'K = ' + (disk() ? '−1' : sphere() ? '+1' : '0'), 16, TEAL, 'right', 600);
    c.save();
    c.beginPath();
    c.rect(16, 51, 418, 392);
    c.clip();
    if (!sphere() && !disk()) {
      for (let i = -5; i <= 5; i++) {
        stroke(
          [
            [-1.2, i / 5],
            [1.2, i / 5],
          ],
          GRID,
          1,
        );
        stroke(
          [
            [i / 5, -1.2],
            [i / 5, 1.2],
          ],
          GRID,
          1,
        );
      }
    } else {
      const wash = c.createRadialGradient(ox - 50, oy - 56, 0, ox, oy, S);
      wash.addColorStop(0, '#fffefa');
      wash.addColorStop(0.78, sphere() ? '#e3f1ee' : '#eff6f3');
      wash.addColorStop(1, sphere() ? '#c8dedb' : '#d3e6e1');
      dot(c, ox, oy, S, wash, MUTED);
      if (disk()) {
        for (let i = 1; i <= 3; i++) {
          c.beginPath();
          c.arc(ox, oy, S * Math.tanh(i / 2), 0, 2 * pi);
          c.strokeStyle = GRID;
          c.stroke();
        }
        for (let i = 0; i < 6; i++) {
          const v = [Math.cos((i * pi) / 6), Math.sin((i * pi) / 6)];
          stroke([v, mul(v, -1)], GRID, 1);
        }
      } else {
        for (let i = -3; i <= 3; i++) {
          const a = (i * pi) / 8;
          stroke(
            sample((t) => [Math.sin(a) * Math.cos(t), Math.sin(t)], -pi / 2, pi / 2),
            '#d0dedb',
            1,
          );
          stroke(
            [
              [-Math.cos(a), Math.sin(a)],
              [Math.cos(a), Math.sin(a)],
            ],
            '#d0dedb',
            1,
          );
        }
      }
    }
  }
  function heading(t) {
    txt(c, 473, 42, t, 19, INK, 'left', 700);
  }
  function item(y, text, color = INK, size = 16, bold = 500) {
    txt(c, 473, y, text, size, color, 'left', bold);
  }
  function row(y, label, value, col = TEAL) {
    item(y, label, INK, 16, 600);
    txt(c, 766, y, value, 17, col, 'right', 700);
  }
  function rule(y) {
    line(c, 473, y, 766, y, GRID, 1.2);
  }
  const num = (x, n = 2) => fmt(x, n);
  const degrees = (x) => num(x, 1) + '°';
  function draw() {
    const [A, B, C] = pts.map(lift);
    const L = length(A, B);
    plot();
    if (s.mode === 0) {
      if (L < 1e-12) {
        marker(A, 'A', TEAL);
        marker(B, 'B', RED, 0, 24);
        c.restore();
        heading('A and B coincide');
        item(95, 'Two distinct points are needed');
        item(123, 'to specify a unique line.');
        item(166, 'Move a point with the sliders.');
        ui.stats([
          ['Curvature', String(s.model)],
          ['AB', '0.000'],
          ['Tool', 'Undefined'],
          ['Point selected', 'ABC'[s.vertex]],
        ]);
        ui.note('<b>Coincident points.</b> The compass radius is zero. Separate A and B to continue.');
        return;
      }
      const t = tangent(A, B);
      if (s.tool > 1) curve(through(A, t), TEAL, 2);
      if (s.tool === 3) curve(compass(A, B), RED, 2.7);
      if (s.tool === 4) {
        [A, B].forEach((P, i) => {
          const T = tangent(P, i ? A : B),
            N = mul(normal(P, T), i ? -1 : 1);
          curve(through(P, N), BLUE, 2.2);
          const rad = 0.105;
          curve(
            sample((k) => ray(P, sum(mul(T, Math.cos(k)), mul(N, Math.sin(k))), rad), 0, pi / 2),
            GOLD,
            3,
          );
        });
      }
      curve(segment(A, B), TEAL, 4);
      marker(A, 'A', TEAL, 0, 23);
      marker(B, 'B', TEAL, 0, -23);
      c.restore();
      heading('Euclid’s first four postulates');
      ['Join A and B', 'Extend the line', 'Draw a circle from A', 'Compare right angles'].forEach((t, i) => {
        const y = 87 + 39 * i,
          active = s.tool === i + 1;
        dot(c, 487, y, 13, active ? TEAL : '#e0e7e0');
        txt(c, 487, y, String(i + 1), 14, active ? '#fff' : MUTED, 'center', 700);
        txt(c, 511, y, t, 16, active ? TEAL : INK, 'left', active ? 700 : 500);
      });
      rule(233);
      row(260, 'Distance AB', num(L, 3));
      if (s.tool === 3) row(296, 'Compass radius', num(L, 3), RED);
      else if (s.tool === 4) row(296, 'Right angles', '90° = 90°', BLUE);
      else row(296, 'Path', s.tool === 2 ? 'Complete line' : 'Shortest path');
      rule(324);
      const info = [
        [],
        ['Drag the dots to move A and B.', 'Their shortest connecting path', 'is a geodesic segment.'],
        ['Extend the same path at both', 'ends. Switch geometry to see', 'how a full line changes.'],
        ['Drag B to open the compass.', 'The red curve stays the same', 'distance from A throughout.'],
        ['Each blue line is perpendicular', 'to AB. Can two perpendiculars', 'to a single line ever meet?'],
      ][s.tool];
      info.forEach((t, i) => item(354 + i * 28, t));
      ui.stats([
        ['Curvature', String(s.model)],
        ['AB', num(L, 3)],
        ['Tool', s.tool === 3 ? 'Compass' : s.tool === 4 ? 'Right angles' : 'Straightedge'],
        ['Point selected', 'ABC'[s.vertex]],
      ]);
      ui.note(
        '<b>Drag A or B on the map.</b> The sliders move the selected point. ' +
          (sphere()
            ? 'The surface uses great circles as straight lines. Dragging is limited to the front hemisphere, so A and B cannot be antipodes.'
            : disk()
              ? 'The disc preserves angles. Distances grow rapidly near its boundary, which lies infinitely far away.'
              : 'Use the construction selector to join points, extend their line, set a compass opening or compare perpendiculars.'),
      );
    } else if (s.mode === 1) {
      const P = [A, B, C],
        { angles: ang, total, sides, error } = triangle(P);
      const colors = [TEAL, RED, BLUE];
      if (!error) {
        const poly = P.flatMap((v, i) => segment(v, P[(i + 1) % 3]));
        stroke(poly, TEAL, 3, [], 'rgba(8,118,108,.12)');
        P.forEach((p, i) => {
          const T = tangent(p, P[(i + 1) % 3]),
            N = normal(p, T),
            side = Math.sign(dotp(N, tangent(p, P[(i + 2) % 3])));
          const radius = Math.min(0.16, ...sides.map((x) => x * 0.26));
          curve(
            sample(
              (k) => ray(p, sum(mul(T, Math.cos(k)), mul(N, Math.sin(k))), param(radius)),
              0,
              side * ang[i],
              36,
            ),
            colors[i],
            3,
          );
        });
      }
      const mean = mul(sum(sum(pts[0], pts[1]), pts[2]), 1 / 3);
      P.forEach((p, i) => {
        let vec = sub(pts[i], mean);
        vec = mag(vec) > 0.01 ? unit(vec) : [0, 1];
        marker(p, 'ABC'[i], colors[i], vec[0] * 21, -vec[1] * 21);
      });
      c.restore();
      heading('Measure the three corners');
      P.forEach((p, i) =>
        row(90 + i * 40, 'Angle ' + 'ABC'[i], error ? '—' : degrees(ang[i] * deg), colors[i]),
      );
      rule(200);
      item(231, 'Angle sum', MUTED, 16, 600);
      item(268, error || degrees(total * deg), INK, error ? 23 : 29, 700);
      const delta = error ? 0 : Math.abs(total - pi) * deg;
      item(
        306,
        error
          ? 'Separate the three directions.'
          : s.model
            ? (sphere() ? 'Excess of ' : 'Deficit of ') + (delta < 0.05 ? '< 0.05°' : degrees(delta))
            : 'Exactly a straight angle.',
        TEAL,
        17,
        600,
      );
      rule(332);
      item(360, 'Change geometry to keep the');
      item(388, 'same dots on the map. Watch');
      item(416, 'the paths and angles change.');
      ui.stats([
        ['Side AB', num(L, 3)],
        ['Side BC', num(sides[1], 3)],
        ['Side CA', num(sides[2], 3)],
        ['Angle sum', error ? '—' : degrees(total * deg)],
      ]);
      if (error) {
        ui.note(
          '<b>' +
            error +
            '.</b> Use the point selector and sliders to move one corner off the shared line. A unique triangle requires three distinct, non-collinear corners.',
        );
        return;
      }
      ui.note(
        '<b>Drag any vertex.</b> Angles are measured between the tangent directions of the two sides at each corner. ' +
          (sphere()
            ? 'The sphere is projected onto the page, so measured angles can look different. The three-right-angle example covers an eighth of the sphere.'
            : disk()
              ? 'The edges are diameters or arcs orthogonal to the ideal boundary. Angles on this map are true to the hyperbolic surface.'
              : 'Try placing the corners around the edge, then bring them close together. The sum stays fixed for any nondegenerate triangle.'),
      );
    } else {
      const { h, a, lim, limits, meet, x, intersections } = parallel();
      const O = lift([0, 0]),
        P = lift([0, h]),
        Q = sphere() ? [1, 0, 0] : [1, 0];
      const dir = (b) =>
        sphere() ? [Math.cos(b), -Math.sin(b) * P[2], Math.sin(b) * h] : [Math.cos(b), -Math.sin(b)];
      if (s.fan)
        for (const b of [-0.9, -0.5, -0.2, 0.2, 0.5, 0.9]) curve(through(P, dir(b)), '#bd9980', 1.2, [4, 4]);
      curve(through(O, Q), TEAL, 3);
      curve(through(P, dir(a)), RED, 3);
      curve(through(O, tangent(O, P)), MUTED, 1.6, [6, 5]);
      const arc = Math.min(0.125, 0.4 * h);
      curve(
        sample((t) => ray(P, dir(t), arc), a, pi / 2),
        GOLD,
        3,
      );
      curve(
        sample(
          (t) => ray(O, sphere() ? [Math.cos(t), Math.sin(t), 0] : [Math.cos(t), Math.sin(t)], arc * 0.9),
          0,
          pi / 2,
        ),
        GOLD,
        3,
      );
      if (limits) dot(c, ...screen([Math.sign(a), 0]), 6, '#fffdf7', GOLD);
      intersections.forEach((t) => {
        if (Math.abs(t[0]) < 1.09) dot(c, ...screen(t), 5.7, t[2] < 0 ? '#fffdf7' : GOLD, GOLD);
      });
      marker(P, 'P', RED, -19, -17);
      if (intersections.some((t) => Math.abs(t[0]) * S < 15)) dot(c, ...screen(O), 3, TEAL);
      else marker(O, '', TEAL);
      c.restore();
      heading('Do the lines meet?');
      row(88, 'Upper angle', degrees(90 - a * deg), RED);
      row(123, 'Lower angle', '90°', TEAL);
      row(158, 'Sum on right', degrees(180 - a * deg), GOLD);
      rule(184);
      const result = sphere()
        ? 'Two crossings'
        : limits
          ? 'Ideal contact only'
          : meet
            ? !disk() && Math.abs(x) > 1.09
              ? 'Crossing off map'
              : a > 0
                ? 'Meet on the right'
                : 'Meet on the left'
            : 'No crossing';
      item(216, result, INK, 20, 700);
      if (disk())
        item(
          255,
          'Limit  ±' +
            num(lim * deg, 2) +
            '°' +
            (meet ? '    x = ' + num(x, 3) : limits ? '    x → 1' : '    No shared end'),
          BLUE,
          16,
          600,
        );
      else if (!sphere())
        item(255, meet ? 'Intersection   x = ' + num(x, 3) : 'The directions coincide.', BLUE, 16, 600);
      else item(255, 'Antipodal intersections', BLUE, 16, 600);
      rule(283);
      item(314, 'Lines through P avoiding the', MUTED, 16, 600);
      item(341, 'entire green line', MUTED, 16, 600);
      item(383, sphere() ? 'None' : disk() ? 'Infinitely many' : 'Exactly one', TEAL, 24, 700);
      item(
        426,
        sphere()
          ? 'Every great circle closes.'
          : disk()
            ? 'The rim is outside the space.'
            : 'Try setting the tilt to 0°.',
        INK,
        16,
      );
      ui.stats([
        ['Curvature', String(s.model)],
        ['Tilt', degrees(a * deg)],
        ['Angle sum', degrees(180 - a * deg)],
        ['Crossings', sphere() ? '2' : meet ? '1' : '0'],
      ]);
      ui.note(
        '<b>The dashed transversal cuts the red and green lines.</b> ' +
          (disk()
            ? 'The hyperbolic model replaces Euclidean uniqueness with many non-intersecting lines. A limiting line shares an ideal endpoint with the green line. They never meet inside the disc. Smaller absolute tilts also avoid the green line.'
            : sphere()
              ? 'Great circles meet twice. A filled dot is on the front or rim, a hollow one on the back. A change to one axiom alone does not specify a geometry. This sphere has different incidence rules too. Antipodes share many great circles.'
              : 'Euclid’s fifth postulate predicts a crossing on the side where the interior angles sum to less than 180°. Playfair’s equivalent axiom in this plane gives exactly one parallel through P.'),
      );
    }
    txt(
      c,
      224,
      453,
      disk()
        ? 'The rim is infinitely far away.'
        : sphere()
          ? 'Faint dashes show the far side.'
          : 'The plane continues beyond this view.',
      14,
      MUTED,
      'center',
      500,
    );
  }
  return { draw, reset, pointer, triangle, parallel, lift, length, segment, compass, tangent, normal };
});

lab(3, (ui) => {
  const { s, ctx: c } = ui;
  ui.select(
    'mission',
    'Mission',
    [
      ['time', 'Fastest crossing'],
      ['aim', 'Land on the opposite pad'],
      ['flag', 'Choose a landing pad'],
    ],
    'time',
  );
  ui.range('W', 'River width', 20, 60, 1, 40, 'm');
  ui.range('u', 'Swimming speed', 0.5, 4, 0.1, 2, 'm/s');
  ui.range('w', 'Eastward current', 0, 3, 0.1, 1.5, 'm/s');
  ui.range('angle', 'Aim upstream', -75, 75, 0.1, 0, '°');
  ui.range('goal', 'Pad offset', -30, 60, 1, 20, 'm');
  ui.check('predict', 'Show forecast', false);
  ui.range('pos', 'Crossing progress', 0, 100, 0.1, 0, '%');
  const tau = Math.PI * 2,
    rad = Math.PI / 180;
  const scores = new Map();
  let record,
    ended = false;
  function model() {
    const a = s.angle * rad,
      ux = -s.u * Math.sin(a),
      uy = s.u * Math.cos(a),
      vx = s.w + ux;
    const goal = s.mission === 'flag' ? s.goal : 0,
      speed = Math.hypot(vx, uy),
      fastest = s.W / s.u;
    if (uy <= 1e-12) return { crosses: false };
    const t = s.W / uy,
      x = vx * t,
      q = s.pos / 100,
      elapsed = t * q,
      error = x - goal;
    // d(x/W)/dα = ((w/u) sin α - 1) / cos² α. A fast current can
    // put the smallest eastward drift inside the control interval.
    const bound = 75 * rad,
      opt = s.w > s.u ? Math.min(bound, Math.asin(s.u / s.w)) : bound;
    const land = (b) => ((s.w - s.u * Math.sin(b)) * s.W) / (s.u * Math.cos(b));
    const xmin = land(opt),
      xmax = land(-bound),
      infeasible = goal < xmin - 0.5 || goal > xmax + 0.5;
    const zeroDrift = s.w <= s.u * Math.sin(bound) ? Math.asin(s.w / s.u) / rad : null;
    const win = q === 1 && (s.mission === 'time' ? s.angle === 0 : Math.abs(error) <= 0.5);
    return {
      crosses: true,
      a,
      ux,
      uy,
      vx,
      t,
      x,
      q,
      goal,
      error,
      speed,
      elapsed,
      fastest,
      win,
      zeroDrift,
      xmin,
      xmax,
      infeasible,
      east: x * q,
      north: s.W * q,
      bankDistance: elapsed * speed,
      waterDistance: elapsed * s.u,
    };
  }
  function view(M) {
    const min = Math.min(0, M.x, M.goal),
      max = Math.max(0, M.x, M.goal);
    const scale = Math.min(304 / s.W, 405 / Math.max(1, Math.min(1.45 * s.W, max - min)));
    // Follow the frog smoothly once its full trip exceeds the viewport.
    const centre = Math.max(M.east - 205 / scale, Math.min(M.east + 205 / scale, (min + max) / 2));
    const origin = 272 - centre * scale,
      X = (p) => origin + scale * p;
    const bottom = 242 + (s.W * scale) / 2,
      top = 242 - (s.W * scale) / 2;
    return { scale, origin, X, bottom, top, Y: bottom - scale * M.north };
  }
  function init() {
    ui.show('goal', s.mission === 'flag');
    ended = false;
    const key = [s.mission, s.u, s.w, s.W, s.mission === 'flag' ? s.goal : 0].join('/');
    record = scores.get(key) || { key, best: Infinity, attempt: 0 };
    if (s.mission === 'time')
      ui.quiz(
        'At fixed swimming speed, which heading reaches the far bank first?',
        ['Straight across', 'Point far upstream', 'Turn with the current'],
        0,
        'The northward component is largest at zero heading. A uniform eastward current cannot contribute to it.',
      );
    else
      ui.quiz(
        'Can the frog land directly opposite if the current is faster than the frog can swim?',
        ['Yes, by starting earlier', 'Only if the river is narrow', 'No, it must drift east'],
        2,
        'The largest possible westward component is the swimming speed. At equality it would leave no speed across the river.',
      );
  }
  init();
  ui.onchange = (k) => {
    if (k === 'predict') return;
    ui.playing = false;
    if (k === 'pos' && s.pos === 100) {
      finish();
      return;
    }
    ended = false;
    if (k !== 'pos') ui.set('pos', 0);
    if (k !== 'pos' && k !== 'angle') init();
  };
  function finish() {
    const M = model();
    if (ended || !M.crosses) return;
    ended = true;
    record.attempt++;
    record.best = Math.min(record.best, s.mission === 'time' ? M.t : Math.abs(M.error));
    scores.set(record.key, record);
  }
  function step(dt) {
    if (!model().crosses) {
      ui.playing = false;
      return;
    }
    if (s.pos >= 100) {
      ui.set('pos', 0);
      ended = false;
    }
    const z = s.pos + (dt * 100 * 5) / model().t;
    if (z >= 100 - 1e-10) {
      ui.set('pos', 100);
      ui.playing = false;
      finish();
    } else ui.set('pos', z);
  }
  ui.button('Back to bank', () => {
    ui.playing = false;
    ui.set('pos', 0);
    ended = false;
  });
  ui.button('Check landing', () => {
    ui.playing = false;
    ui.set('pos', 100);
    finish();
  });
  ui.button('Aim straight', () => {
    ui.set('angle', 0);
    ui.onchange('angle');
  });
  function frog(x, y, a, t) {
    c.save();
    c.translate(x, y);
    c.rotate(-a);
    c.strokeStyle = '#174f42';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.scale(1.24, 1.24);
    const kick = 2.4 * (1 - Math.cos(1.72 * t));
    for (const j of [-1, 1]) {
      line(c, j * 5, 4, j * 14, 1 + kick, '#24573d', 6);
      line(c, j * 14, 1 + kick, j * 11, 13 + kick, '#286448', 5);
      line(c, j * 14, 1 + kick, j * 11, 13 + kick, '#9dbf59', 2);
      for (let k = -1; k <= 1; k++) line(c, j * 11, 13 + kick, j * (11 + k * 3), 17 + kick, '#286448', 1.7);
      line(c, j * 6, -2, j * 13, -7, '#24573d', 3);
    }
    c.beginPath();
    c.ellipse(0, 1, 9, 13, 0, 0, tau);
    c.fillStyle = '#8bb945';
    c.fill();
    c.stroke();
    for (const j of [-1, 1]) {
      dot(c, j * 5, 4, 2, '#598136');
      dot(c, j * 3, 8, 1.5, '#598136');
    }
    dot(c, 0, -7, 10, '#a4ce54', '#235940');
    for (let j of [-1, 1]) {
      dot(c, j * 6, -13, 5.2, '#fffef5', '#235940');
      dot(c, j * 6, -14, 3, INK);
      dot(c, j * 6 + 1, -15, 1, 'white');
    }
    c.restore();
  }
  function pad(x, y, r) {
    c.save();
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r, -0.43, 5.43);
    c.closePath();
    c.fillStyle = '#73ab71';
    c.fill();
    c.lineWidth = 1.2;
    c.strokeStyle = '#477856';
    c.stroke();
    for (let a = 0; a < 5; a += 0.8)
      line(c, x, y, x + r * 0.88 * Math.cos(a), y + r * 0.88 * Math.sin(a), '#97c778', 1.1);
    c.restore();
  }
  function draw() {
    const M = model();
    if (!M.crosses) {
      ui.playing = false;
      ui.stats([['Crossing', 'Impossible']]);
      ui.note('No crossing. A positive northward velocity is required.');
      txt(c, 400, 240, 'No crossing · aim north of the bank', 22, INK, 'center', 600);
      return;
    }
    const { a, ux, uy, vx, t, x, goal, q, east: live, elapsed, speed, win, infeasible, error } = M,
      end = q === 1,
      sw = s.mission === 'time';
    const { scale, origin, X, bottom, top, Y } = view(M);
    rect(c, 17, 17, 510, 446, '#e8ebcd', 12);
    c.save();
    c.beginPath();
    c.roundRect(17, 17, 510, 446, 12);
    c.clip();
    const water = c.createLinearGradient(0, top, 0, bottom);
    water.addColorStop(0, '#a4d0c2');
    water.addColorStop(0.1, '#d3eee8');
    water.addColorStop(0.53, '#afddd9');
    water.addColorStop(0.91, '#c5e7e3');
    water.addColorStop(1, '#93cbbb');
    rect(c, 17, top, 510, bottom - top, water);
    for (let i = 0; i < 8; i++) {
      const y = top + ((bottom - top) * (i + 0.5)) / 8;
      for (let j = -1; j < 7; j++) {
        const u = 17 + j * 97 + ((((i * 57 + origin + s.w * t * q * scale) % 97) + 97) % 97);
        line(c, u, y, u + 37, y, '#83bfb9', 1.4);
        line(c, u + 21, y + 5, u + 32, y + 5, '#fffef6', 1.3);
      }
    }
    for (let j of [top, bottom]) {
      line(c, 17, j, 527, j, '#82ac7b', 3);
      for (let n = -1; n < 26; n++) {
        const xx = 17 + (origin % 21) + n * 21,
          yy = j + (j === top ? -1 : 1) * (9 + 4 * Math.sin(Math.round((xx - origin) / 21) * 31));
        for (let m = -1; m <= 1; m++)
          line(c, xx, yy, xx + m * 4, yy - 8 + m * m * 3, m ? '#799d65' : '#527f57', 1.5);
      }
    }
    for (let j = 0; j < 3; j++)
      if (s.w > 0.001) arrow(c, 91 + j * 150, top + 33, 91 + j * 150 + s.w * 29, top + 33, '#5b9197', 2.2);
    line(c, X(0), bottom, X(0), top, MUTED, 1.5, [4, 6]);
    if (s.predict || end) line(c, X(0), bottom, X(x), top, RED, 1.8, [5, 5]);
    line(c, X(0), bottom, X(live), Y, TEAL, 3);
    pad(X(0), bottom, 24);
    if (!sw) {
      pad(X(goal), top, 20);
      dot(c, X(goal), top, 8, '#f8ce5e', INK);
      line(c, X(goal), top - 6, X(goal), top - 26, INK, 1.7);
      c.beginPath();
      c.moveTo(X(goal), top - 27);
      c.lineTo(X(goal) + 16, top - 22);
      c.lineTo(X(goal), top - 17);
      c.fillStyle = RED;
      c.fill();
    } else line(c, 17, top, 527, top, TEAL, 2.5, [9, 5]);
    if (!end && q > 0) {
      c.save();
      c.translate(X(live), Y);
      c.rotate(-a);
      for (const j of [-1, 1]) line(c, 16 * j, 0, 27 * j, 21, '#fffff6', 1.9);
      c.restore();
    }
    frog(X(live), Y, a, elapsed);
    c.restore();
    txt(c, 33, 41, '↑ N', 15, INK, 'left', 700);
    txt(c, 504, 41, 'E →', 15, INK, 'right', 700);
    txt(
      c,
      270,
      41,
      sw
        ? 'Finish anywhere on the north bank'
        : (X(goal) < 32 ? '← ' : X(goal) > 512 ? '→ ' : '') + 'Target   x = ' + goal + ' m',
      16,
      INK,
      'center',
      640,
    );
    txt(c, 270, 439, 'Width ' + s.W + ' m     ·     Start at x = 0 m', 15, INK, 'center');
    txt(c, 551, 38, 'Velocity triangle', 20, INK, 'left', 680);
    const k = Math.min(151 / uy, 196 / (Math.max(0, ux, vx) - Math.min(0, ux, vx) || 1)),
      p = 666 - ((Math.max(0, ux, vx) + Math.min(0, ux, vx)) * k) / 2,
      h = 219;
    for (let i = -4; i < 5; i++) {
      line(c, 548, 143 + 19 * i, 780, 143 + 19 * i, GRID, 1);
      line(c, 664 + i * 19, 63, 664 + i * 19, 229, GRID, 1);
    }
    arrow(c, p, h, p + ux * k, h - uy * k, TEAL, s.w === 0 ? 6 : 3);
    arrow(c, p + ux * k, h - uy * k, p + vx * k, h - uy * k, BLUE, 3);
    arrow(c, p, h, p + vx * k, h - uy * k, RED, 2.5);
    dot(c, p, h, 3, INK);
    const legend = [
      [TEAL, 'Frog / water', s.u],
      [BLUE, 'Water / bank', s.w],
      [RED, 'Frog / bank', speed],
    ];
    legend.forEach(([clr, name, val], j) => {
      const y = 253 + 25 * j;
      line(c, 548, y, 565, y, clr, 3);
      txt(c, 572, y, name, 15, INK);
      txt(c, 780, y, fmt(val) + ' m/s', 15, clr, 'right', 650);
    });
    line(c, 548, 326, 780, 326, GRID);
    const signed = (x, n = 2) => (x >= 0.5 * 10 ** -n ? '+' : '') + fmt(x, n);
    txt(c, 550, 348, 'Ground components', 15, INK, 'left', 670);
    txt(c, 550, 376, 'East    ' + signed(vx) + ' m/s', 16, RED);
    txt(c, 550, 400, 'North  ' + signed(uy) + ' m/s', 16, TEAL);
    txt(
      c,
      550,
      440,
      s.predict || end ? 'Landing  ' + signed(x, 1) + ' m' : 'Run at 5× time',
      16,
      INK,
      'left',
      620,
    );
    ui.stats([
      ['Elapsed', fmt(elapsed) + ' s'],
      ['Displacement (E, N)', '(' + signed(live, 1) + ', ' + signed(M.north, 1) + ') m'],
      ['Path on bank map', fmt(M.bankDistance, 1) + ' m'],
      ['Swim through water', fmt(M.waterDistance, 1) + ' m'],
    ]);
    const advice =
      goal < M.xmin
        ? 'Increase swim speed or reduce the current.' +
          (s.mission === 'flag' ? ' You can also move the pad east.' : '')
        : 'Move the pad west or increase river width.';
    let tip = sw
      ? 'The quickest possible crossing takes ' + fmt(M.fastest) + ' s.'
      : infeasible
        ? '<b>Pad out of reach.</b> Attainable landings span ' +
          signed(M.xmin) +
          ' to ' +
          signed(M.xmax) +
          ' m. ' +
          advice
        : 'Land within 0.50 m of the target. ' +
          (M.zeroDrift === null ? 'Zero drift is outside the heading range. ' : '');
    if (end && (!infeasible || sw))
      tip =
        '<b>' + (win ? 'Goal reached. ' : sw ? 'Try a shorter time. ' : 'Try another heading. ') + '</b>' + tip;
    if (!sw && (s.predict || end)) tip += ' Signed landing error ' + signed(error, 3) + ' m (east positive).';
    const { attempt, best } = record;
    ui.note(
      tip +
        (attempt
          ? ' Best ' +
            (sw ? 'time ' : 'absolute error ') +
            fmt(best) +
            (sw ? ' s' : ' m') +
            ' in ' +
            attempt +
            ' scored trial' +
            (attempt === 1 ? '' : 's') +
            '.'
          : '') +
        '<br>Positive headings point west of north. The bank path is straight, so its length equals the displacement magnitude.' +
        (!sw ? ' The ground velocity is (w − u sin α, u cos α).' : '') +
        (s.w === 0 ? ' With no current, the two frog arrows coincide.' : '') +
        (s.u === s.w ? ' At this speed, cancelling the current leaves no northward velocity.' : '') +
        (s.mission === 'flag' ? ' Tap the far bank to move the target or use the pad slider.' : ''),
    );
  }
  function pointer(x, y, type) {
    if (type !== 'down' || s.mission !== 'flag' || x < 17 || x > 527) return;
    const { origin, scale, top } = view(model());
    if (Math.abs(y - top) > 29) return;
    const target = Math.round((x - origin) / scale);
    if (target >= -30 && target <= 60) {
      ui.set('goal', target);
      ui.onchange('goal');
    }
  }
  function reset() {
    for (const key of scores.keys()) if (key.startsWith(s.mission + '/')) scores.delete(key);
    init();
  }
  return { draw, step, reset, model, view, pointer };
});
