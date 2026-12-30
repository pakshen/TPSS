const trials = {
  point: [
    'One point, two detectors',
    'Place the point at distance 4.50 on the right, then on the left. How many directions report a hit?',
    'Exactly one detector reports the range 4.50. A point has a position but no length.',
  ],
  flat: [
    'Turn the target edge-on',
    'Centre the target, then rotate it through 90°. How can its image shrink to an edge without changing its intrinsic dimension?',
    'The target now lies along the line of sight. Its projected width vanishes. A marker shows the ideal edge even when a finite array of rays misses it.',
  ],
  equal: [
    'Range and apparent size',
    'Compare distances 2 and 7 with the object centred. Which measurements change?',
    'The forward ray first hits at distance d − 1.50. In a plane or in space the angular diameter is 2 asin(1.50/d), so it decreases even though the radius stays fixed.',
  ],
  construct: [
    'Test the compass',
    'Join A to B and extend the line. Draw the circle and move B. Switch to perpendiculars. What stays equal?',
    'The circle radius is always the intrinsic distance AB. A perpendicular meets the geodesic at 90° in each geometry. On a globe the projected angle can look quite different.',
  ],
  parallel: [
    'Find the limiting tilt',
    'Test 150° with the upper point at 0.40. Predict the side of the crossing in the plane. Then switch to the disc and snap to the limiting direction.',
    'In the plane the lines meet on the right at x = 0.40/tan 30° ≈ 0.693. In the disc 30° is disjoint. At 2 atan(0.40) ≈ 43.60° they share only an ideal endpoint.',
  ],
  flag: [
    'Aim for a chosen pad',
    'With a 40 m river and swim speed 2 m/s, set the current to 1.5 m/s. Choose a pad 10 m east and refine the aim until the signed error is within 0.50 m.',
    'The condition is 40(1.5 − 2 sin α)/(2 cos α) = 10. A heading near 32.6° upstream works. A positive error means you land too far east.',
  ],
  ends: [
    'Two ends at once',
    'Change the time before the lamps flash. Reverse the train. Does either change the measured length?',
    'The flashes occur together after the approach. Their interval is zero, so V Δt vanishes and both separations remain 12 m.',
  ],
  rear: [
    'Watch the rear lamp',
    'Set V to 5 m/s with a two-second interval. Reverse the velocity. What changes sign?',
    'The platform separation changes from +10 m to −10 m. The passenger always records 0 m because the lamp is fixed to the train.',
  ],
  cup: [
    'Catch a falling drop',
    'Choose 4 m/s and a fall time of 0.50 s. Adjust the cup to catch the point drop. Try two other speeds.',
    'The drop falls 1.22625 m. Both cup and drop advance 2 m. At every constant speed an offset within ±0.12 m catches the drop.',
  ],
  bend: [
    'Compare the two trails',
    'Watch the disc as the carriage turns left. Double the bend radius at fixed speed. How does the cabin trail change?',
    'In one second the frame turns through V/R radians. Doubling R halves that angle. In the ground frame the disc still travels along the original tangent.',
  ],
  square: [
    'Reflect a rotation',
    'Apply H, R and H in order. Compare the matrix with that of three anticlockwise quarter-turns.',
    'The two reflections reverse the sense of the turn. Both products give a single clockwise quarter-turn, so HRH = R⁻¹.',
  ],
  commute: [
    'Test the order',
    'Swap the two spatial translations. Then try Clock, then boost and swap again. Which full products agree?',
    'Time-independent translations add in either order. A boost uses the current event time. Shifting time first contributes the extra translation Vτ.',
  ],
  test: [
    'Group three moves',
    'Read A, B, C from left to right. Compare C(BA) and (CB)A in the matrix checks. Then swap the first two moves.',
    'Changing parentheses preserves every matrix entry. Swapping a rotation and reflection changes the map.',
  ],
  empty: [
    'Build the identity',
    'Starting from the empty sequence, add a boost and its negative. Check the product on the full matrix.',
    'With no intervening change of time, the boosts cancel at every event. The identity has ones only on its diagonal.',
  ],
  1: [
    'Find the invisible visitor',
    'Choose a 2D creature and a higher-dimensional visitor. Sweep h from −2 to +2. Pause at −0.90, 0 and +0.90. Then turn on the full projection. Can the eye tell which side the visitor is on?',
    'The section radii are 1.20, 1.50 and 1.20. Only the section changes. At |h| = 1.50 there is one point, and beyond it there is no intersection. Repeat in 3D with a four-dimensional ball.',
  ],
  2: [
    'Build a triangle with three right angles',
    'Choose Three right angles. Change only the geometry and compare the three angle sums. Then choose Test 150° and swap the geometry again. Which lines actually meet?',
    'The spherical octant totals 270°. The plane gives 180°, and the hyperbolic triangle has a deficit. In Test 150°, the plane has one intersection to the right. At the same map height, the disc has none and the complete great circles meet twice.',
  ],
  3: [
    'Reach the opposite lily pad',
    'Start with a 40 m river, current 1.5 m/s and swimming speed 2 m/s. Swim straight, then choose the opposite-pad mission. Find a heading that lands within 0.50 m. Then sketch two straight legs. Add their displacements tip to tail and compare the length of the result with the distance swum in the bank frame.',
    'Straight across takes 20 s with 30 m of drift. For zero drift, choose an angle whose sine equals 1.5/2. At 48.6° upstream the frog takes about 30.24 s. The slower crossing follows the shorter path on the map. For two legs the net displacement is the vector sum. Its magnitude is less than the sum of the lengths unless the nonzero legs have the same direction.',
  ],
  4: [
    'Reconcile two event logs',
    'Start the station clock at 12 s and the stopwatch at 7 s. Replay two taps 3 s apart at 10 m/s. Then try simultaneous end lamps. Which pair measures length? Finally, make the clocks agree while the taps have different spatial records.',
    'The tap clocks finish at 15 s and 10 s. The platform records 30 m between taps, the carriage 0 m. The simultaneous pair gives 12 m in either frame. Set both clocks to 7 s to match timestamps while retaining the spatial difference for taps.',
  ],
  5: [
    'Close the cabin',
    'Hide the ground view. Compare a disc on a steady train at rest and at 10 m/s. Then brake at 2 m/s². Set the target where the disc will be after one second. Reveal the ground to check.',
    'The two steady trials give identical internal motion. Under braking the relative speed reaches 2 m/s. Its average over the second is 1 m/s, giving a 1 m advance.',
  ],
  6: [
    'Catch a faulty length measurement',
    'Set V to 10 m/s. Delay the front reading by half a second. Why does the apparent carriage length change? Synchronise the marks. At t = 2 s, with u = 6 m/s and a = 1 m/s², find a frame that makes the probe momentarily stationary. Change only τ.',
    'The front travels another 5 m before it is read, giving 17 m between the two recorded positions. Simultaneous readings restore the length of 12 m. V = 8 m/s makes v′ zero but keeps a′ at 1 m/s². Changing τ affects only the moving clock.',
  ],
  7: [
    'Undo a three-move transformation',
    'Choose Find the inverse. Append exactly three moves to the existing sequence so the final matrix restores every possible input. Use Add move after each choice.',
    'Shift the clock by −2 s, translate x by −4 m, then boost x by −3 m/s. The full product must be the identity. As a second puzzle, try a reflection, a quarter turn and another reflection. Together they give a clockwise quarter turn.',
  ],
  turn: [
    'Make a round trip',
    'Choose nonzero starting velocity and constant acceleration. Return to the starting mark at 4 s without ever waiting at rest. Where does the velocity change sign?',
    'Try +4 m/s and −2 m/s². At 2 s the trolley reverses. The two signed areas +4 and −4 m cancel, while both add to distance.',
  ],
  wheel: [
    'Freeze the pin at the top',
    'Set R to 0.20 m and ω to 5 rad/s. Jump to the top. Compare both components. Is the pin stationary?',
    'Its velocity is (−1, 0) m/s and its acceleration is (0, −5) m/s². Only the vertical component of velocity is zero.',
  ],
  tracks: [
    'One position, two tracks',
    'Follow both carts. At what time do their x coordinates match? Does this mean they collide?',
    'At 2 s both project to 4 m. They occupy different lanes. The configuration (4, 4) tells us the positions along those lanes but omits the velocities.',
  ],
  rise: [
    'Measure a journey with rectangles',
    'Choose From secant to tangent. At 2 s, shrink the secant interval. Then move to 4 s and start with four left-edge rectangles. Try the right edges. How many equal rectangles bring both errors below 1 m? Why is a single midpoint rectangle exact here?',
    'The derivative at 2 s is 4 m/s. Try h = 0.05 s to get within 0.05 m/s. Four rectangles give 12 m from the left and 20 m from the right. The true displacement is 16 m. With n rectangles the endpoint error is 16/n metres, so 17 suffice. A linear velocity averages to its midpoint value on any interval, even with one rectangle.',
  ],
  shot: [
    'Hit the flag',
    'Launch horizontally from 19.62 m. Keep vertical velocity zero. Reach the 18 m flag within 0.25 m, then double the mass.',
    'The fall lasts 2.00 s. A horizontal velocity of 9 m/s hits the flag. Drag is absent, so the same velocity works at either mass.',
  ],
  drop: [
    'Land together',
    'Pick a height that gives a 2.00 s fall. Compare the stones at equal times. Which quantity doubles with mass?',
    'Set H = ½gt² = 19.62 m. The stones arrive together at −19.62 m/s. The weight and potential energy lost both double.',
  ],
  coast: [
    'Reach a mark on the left',
    'Choose an initial velocity that moves the trolley 6 m left in exactly 2 s. Change its mass without changing that velocity.',
    'Use −3 m/s. Position evolves as x₀ + vt. Doubling mass doubles momentum while leaving the path unchanged.',
  ],
  push: [
    'Find the reaction',
    'Use 1 kg and 2 kg masses and an initial push of 6 N. Compare both accelerations at release, then add a common velocity of 4 m/s.',
    'The initial accelerations are −6 and +3 m/s². Both reactions act on the spring. A common boost adds 12 kg·m/s to total momentum and leaves relative motion unchanged.',
  ],
  pair: [
    'Move the whole experiment',
    'Rotate, shift and boost the joined pair. Watch the separation graph. Then adjust initial extension. Which operation changes the graph?',
    'Only the change in initial extension changes this separation history. The uniform velocity of the centre of mass cancels from the velocity difference.',
  ],
  hooke: [
    'Retune the spring',
    'Start at 2 kg, 8 N/m and 0.50 m. Double the mass. Restore the period by changing only stiffness.',
    'The period is 2π√(m/k). Doubling both m and k gives the original period of π s, so use 16 N/m.',
  ],
  pend9: [
    'Test the small-angle shortcut',
    'Set the length to 1 m and compare releases at 10° and 60°. Which restoring force is within 1% of the exact one at release?',
    'Only the 10° trial passes. Compare the angles in radians with their sines. The exact periods are approximately 2.010 s and 2.153 s respectively.',
  ],
  spring: [
    'Compare two photographs',
    'At 2 kg and 8 N/m, select both launches at +0.30 m. Predict which one speeds up. Then release at +0.50 m. Advance four times with +Δt and compare with equilibrium. Try scaled axes.',
    'The force points left. The negative-velocity state speeds up, while the positive-velocity state slows down. Each has a = −1.20 m/s², U = 0.36 J and kinetic energy 0.64 J. Each quarter from release gives (0, −1), (−0.5, 0), (0, 1), then (0.5, 0) in metres and m/s. Scaled axes give a unit circle except at rest, where the amplitude is zero.',
  ],
  well: [
    'Cross the ridge',
    'From the left minimum compare all three moving presets, then drag the energy level. Try Two steps from 0 followed by Apply inverse. Advance every trial by the same time, watching the current point and its neighbours.',
    'From −1 m, the speeds 0.8, 1.0 and 1.2 m/s give 0.64, 1.00 and 1.44 J. Only the last crosses. At the barrier the centre is approached asymptotically. Each blue state keeps its own energy. Two steps must match a single longer step, and inverse time restores the cloud.',
  ],
  pend10: [
    'Pass through the chart edge',
    'Select Above the barrier and follow the point across the seam. Compare with On the separatrix.',
    'The right and left edges represent the same upright orientation. At 1 m length, the critical angular speed at the bottom is 2√g rad/s. Above this speed the rigid rod can rotate fully.',
  ],
  free: [
    'Shear and rewind',
    'Show the cloud and advance by a positive time. Which row moves farthest to the right? Apply the inverse.',
    'The highest row has greatest velocity. Each point moves by vt with fixed velocity. Reversing the elapsed time restores the original cloud.',
  ],
  gravity: [
    'Stop without staying still',
    'Choose initial height 0.50 m and upward speed 2 m/s. Find the time when vertical velocity changes sign. Watch the phase arrow there.',
    'The apex occurs after 2/9.81 ≈ 0.204 s. The vertical phase arrow still points down because acceleration is −9.81 m/s². This reversible model has no ground contact.',
  ],
};
function fieldTask(id, s) {
  let k = id;
  if (id === 1 && s.kind !== 1) k = s.kind === 0 ? 'equal' : s.dim === 1 ? 'point' : 'flat';
  if (id === 2) k = ['construct', 2, 'parallel'][s.mode];
  if (id === 3 && s.mission === 'flag') k = 'flag';
  if (id === 4 && s.mode !== 'tap') k = s.mode;
  if (id === 5 && !s.hide) k = { drop: 'cup', curve: 'bend' }[s.mode] || id;
  if (id === 7 && !['restore', 'order'].includes(s.scene)) k = s.scene;
  if (id >= 8) k = s.mode === 'pend' ? 'pend' + id : s.mode;
  const e = $('#trial');
  if (e.task === k) return;
  e.task = k;
  const [heading, prompt, answer] = trials[k];
  let d = dom('details');
  d.append(dom('summary', '', 'Show the reasoning'), dom('p', '', answer));
  const h = dom('h2', '', heading);
  h.prepend(icon('task'));
  e.replaceChildren(h, dom('p', '', prompt), d);
}

// Inline line drawings use the current text colour, including forced-colour modes.
const pictograms = {
  1: 'M2 12Q12 -2 22 12Q12 26 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  2: 'M3 19 12 3l9 16ZM8 19a5 5 0 0 0-2.5-4.3M9.6 7.4q2.4 1.6 4.8 0',
  3: 'M2 9q2.5 2.8 5 0t5 0 5 0 5 0M2 15q2.5 2.8 5 0t5 0 5 0 5 0M10 4h7l-2-2m2 2-2 2',
  4: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  5: 'M5 16V6Q5 3 8 3h8q3 0 3 3v10q0 2-2 2H7q-2 0-2-2M5 11h14M12 4v7M8 14h1m6 0h1M8 18l-3 3m11-3 3 3',
  6: 'M4 20V3L1 6m3-3 3 3M4 20h17l-3-3m3 3-3 3M9 15 19 5h-5m5 0v5',
  7: 'M9 4H4v16h5M15 4h5v16h-5M8 9h1m6 0h1m-8 6h1m6 0h1',
  8: 'M3 3v17h18M4 16C11 16 9 4 15 5q4 0 6 9M6 12l9-9',
  9: 'M3 4h18M12 4l6 11M9 4l-4 9m4 3a4 4 0 1 1-8 0 4 4 0 1 1 8 0m13 2a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  10: 'M1 12h22M12 1v22M20 5C26 13 6 26 4 18S16 0 20 5ZM17 9l3 1 2-3',
  play: 'M6 4 19 12 6 20Z',
  pause: 'M5 4h4v16H5ZM15 4h4v16h-4Z',
  tick: 'M5 5 15 12 5 19ZM19 5v14',
  reset: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  expand: 'M4 10V4h6M14 4h6v6m0 4v6h-6m-4 0H4v-6',
  close: 'M5 5l14 14M19 5 5 19',
  guide: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1V20',
  quiz: 'M3 4h18v13H11l-5 4v-4H3ZM10 9a2 2 0 1 1 3 1.8l-1 1M12 14h.1',
  panel: 'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  task: 'M4 6H2v15h17v-5M7 6h4M7 16l1-4L18 2l4 4-10 10-5 1ZM16 4l4 4',
  fact: 'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4',
};
function icon(k) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.innerHTML =
    '<path fill="' +
    (['play', 'pause'].includes(k) ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="' +
    pictograms[k] +
    '"/>';
  return svg;
}

const $ = (q) => document.querySelector(q),
  dom = (tag, cl, txt) => {
    const e = document.createElement(tag);
    if (cl) e.className = cl;
    if (txt != null) e.textContent = txt;
    return e;
  };
const board = $('canvas'),
  ctx = board.getContext('2d'),
  panels = {},
  solved = new Set();
let current = 0,
  active = null,
  last = null,
  pending = 0;
const wide = matchMedia('(min-width:1261px)');
const pad = (i) => String(i).padStart(2, '0');
for (const [q, k] of Object.entries({
  '#help': 'guide',
  '#tick': 'tick',
  '#reset': 'reset',
  '#prev': 'left',
  '#next': 'right',
  '.panel h2': 'panel',
  '.study h2': 'guide',
  '.fact h2': 'fact',
  '.zoom': 'expand',
})) {
  if (['#next', '#prev', '.zoom'].includes(q)) $(q).replaceChildren();
  $(q).prepend(icon(k));
}
function updateCheck() {
  for (let i = 1; i <= 10; i++) {
    $('#tab' + i).classList.toggle('solved', solved.has(i));
    $('.meter').children[i - 1].classList.toggle('done', solved.has(i));
    $('#tab' + i).setAttribute(
      'aria-label',
      pad(i) + ' ' + meta[i][1] + (solved.has(i) ? ', prediction complete' : ''),
    );
  }
  $('#count').replaceChildren(solved.size + ' / 10', dom('span', 'suffix', ' checks'));
  $('#count').title = 'Activities with a correct prediction';
}
function make(id) {
  const s = {},
    controls = dom('div'),
    extra = dom('div'),
    quiz = dom('div'),
    refs = {},
    defaults = {};
  controls.style.display = extra.style.display = 'contents';
  let statOld = '',
    noteOld = '';
  const ui = {
    ctx,
    s,
    controls,
    extra,
    quizBox: quiz,
    id,
    playing: false,
    playable: true,
    set(k, v) {
      const ref = refs[k];
      if (!ref) {
        s[k] = v;
        return;
      }
      const { e, kind, choices, o, unit, prec } = ref;
      s[k] = v;
      if (kind === 'check') e.checked = !!v;
      else if (kind === 'select') e.value = String(choices.findIndex((row) => row[0] === v));
      else {
        e.value = v;
        // Presets such as the critical pendulum speed can lie between slider ticks.
        const digits = id === 10 && /[XV]$/.test(k) && Math.abs(v - Number(e.value)) > 1e-9 ? prec + 2 : prec;
        const value = fmt(v, digits).replace(/^-/, '−') + (unit ? (unit === '°' ? '' : ' ') + unit : '');
        if (o.textContent !== value) {
          o.textContent = value;
          e.setAttribute('aria-valuetext', value);
        }
        e.style.setProperty('--fill', (100 * (+e.value - e.min)) / (e.max - e.min) + '%');
      }
    },
    show(k, v) {
      if (refs[k]) refs[k].node.hidden = !v;
    },
    button(t, f) {
      const b = dom('button', '', t);
      b.onclick = () => {
        f();
        render();
      };
      extra.append(b);
      return b;
    },
    range(k, l, min, max, step, v, unit = '') {
      let e = dom('input');
      e.type = 'range';
      Object.assign(e, { min, max, step });
      const o = dom('output'),
        w = dom('span', 'rlabel');
      w.append(dom('span', '', l), o);
      return register(k, e, 'range', v, [w, e], {
        o,
        unit,
        prec: Math.max(0, (String(step).split('.')[1] || '').length),
      });
    },
    select(k, l, choices, v) {
      const e = dom('select');
      choices.forEach(([val, t], j) => {
        const opt = dom('option', '', t);
        opt.value = j;
        e.append(opt);
      });
      return register(k, e, 'select', v, [dom('span', '', l), e], { choices });
    },
    check(k, l, v) {
      const e = dom('input');
      e.type = 'checkbox';
      return register(k, e, 'check', v, [e, dom('span', '', l)], {});
    },
    stats(data) {
      const st = JSON.stringify(data);
      if (statOld === st) return;
      statOld = st;
      ui.data = data;
    },
    note(t) {
      if (t !== noteOld) {
        ui.explain = t;
        noteOld = t;
      }
    },
    quiz(question, opts, correct, exp) {
      const msg = dom('div', 'feedback');
      msg.setAttribute('aria-live', 'polite');
      const h = dom('h2', '', 'Check your prediction');
      h.prepend(icon('quiz'));
      quiz.replaceChildren(h, dom('p', '', question));
      opts.forEach((t, i) => {
        const b = dom('button', '', t);
        b.onclick = () => {
          for (let item of quiz.querySelectorAll('button')) item.className = '';
          b.className = i === correct ? 'right' : 'wrong';
          if (i === correct) {
            solved.add(id);
            updateCheck();
            msg.textContent = 'Correct. ' + exp;
          } else {
            msg.textContent = 'Try again. Change one setting and compare the measurements.';
          }
        };
        quiz.append(b);
      });
      quiz.append(msg);
    },
  };
  function register(k, e, kind, v, nodes, props) {
    const node = dom('label', 'ctrl');
    e.id = 'control-' + id + '-' + k;
    node.htmlFor = e.id;
    if (props.o) {
      props.o.htmlFor.add(e.id);
      props.o.setAttribute('aria-live', 'off');
    }
    e.setAttribute(
      'aria-label',
      kind === 'check'
        ? nodes[1].textContent
        : kind === 'select'
          ? nodes[0].textContent
          : nodes[0].firstChild.textContent,
    );
    node.append(...nodes);
    controls.append(node);
    refs[k] = { e, kind, node, ...props };
    defaults[k] = v;
    e.dataset.key = k;
    ui.set(k, v);
    e.addEventListener(kind === 'range' ? 'input' : 'change', () => {
      const val = kind === 'range' ? +e.value : kind === 'check' ? e.checked : props.choices[+e.value][0];
      ui.set(k, val);
      ui.onchange?.(k, val);
      render();
    });
    return e;
  }
  ui.module = labs[id](ui);
  ui.defaults = defaults;
  return ui;
}
let statKey = '';
function scaleBoard() {
  const w = Math.ceil(board.getBoundingClientRect().width);
  // Preserve a single 800 × 480 coordinate system even when zooming or switching displays.
  const px = 5 * Math.ceil(Math.max(1600, w * Math.min(3, devicePixelRatio || 1)) / 5);
  if (board.width !== px) {
    board.width = px;
    board.height = (px * 3) / 5;
  }
}
function resize() {
  $('#tabs').setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal');
  scaleBoard();
  render();
}
function render() {
  if (!active) return;
  const u = active;
  fieldTask(current, u.s);
  diagramLabels.length = 0;
  ctx.save();
  ctx.setTransform(board.width / 800, 0, 0, board.height / 480, 0, 0);
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 800, 480);
  try {
    u.module.draw();
  } finally {
    ctx.restore();
  }
  const st = JSON.stringify(u.data);
  const transcript = diagramLabels.join(' · ');
  if ($('#diagramText').textContent !== transcript) $('#diagramText').textContent = transcript;
  if (statKey !== st) {
    statKey = st;
    const parent = $('.stats');
    if (parent.children.length !== (u.data || []).length)
      parent.replaceChildren(
        ...(u.data || []).map(() => {
          let el = dom('div', 'stat');
          el.append(dom('small'), dom('strong'));
          return el;
        }),
      );
    (u.data || []).forEach(([l, v], i) => {
      const el = parent.children[i];
      if (el.firstChild.textContent !== String(l)) el.firstChild.textContent = l;
      if (el.lastChild.textContent !== String(v)) el.lastChild.textContent = v;
    });
  }
  if ($('#note').dataset.labnote !== (u.explain || '')) {
    $('#note').innerHTML = u.explain || '';
    $('#note').dataset.labnote = u.explain || '';
  }
  $('#play').hidden = $('#tick').hidden = !u.playable || !u.module.step;
  $('#tick').disabled = u.playing;
  const title = u.playing ? 'Pause' : 'Play';
  if ($('#play').dataset.title !== title) {
    $('#play').dataset.title = title;
    $('#play').replaceChildren(icon(u.playing ? 'pause' : 'play'), title);
  }
  $('.quiz').hidden = !u.quizBox.children.length;
  if (u.playing && u.module.step && !document.hidden) {
    if (!pending) pending = requestAnimationFrame(frame);
  } else {
    if (pending) cancelAnimationFrame(pending);
    pending = 0;
    last = null;
  }
}
function openTab(id, hash = true) {
  if (!labs[id]) return;
  $('#tabs').setAttribute('aria-orientation', !wide.matches ? 'horizontal' : 'vertical');
  if (active) active.playing = false;
  held = false;
  if (document.body.classList.contains('enlarged')) zoom(false);
  current = id;
  const [l, short, name, desc, why, fact] = meta[id];
  $('#tag').textContent = 'Lecture ' + l + '   /   Activity ' + String(id).padStart(2, '0');
  $('h1').textContent = name;
  $('.intro').textContent = desc;
  $('#why').innerHTML = why;
  $('#fact').innerHTML = fact;
  document.title = name + ' · Classical Physics I';
  board.setAttribute('aria-label', name + '. ' + desc);
  active = panels[id] || (panels[id] = make(id));
  board.style.touchAction = active.module.pointer ? 'pinch-zoom' : 'auto';
  board.style.cursor = active.module.pointer ? 'crosshair' : 'default';
  $('#controls').replaceChildren(active.controls);
  $('.extra').replaceChildren(active.extra);
  $('.quiz').replaceChildren(active.quizBox);
  for (let t of document.querySelectorAll('.tab')) {
    let on = +t.dataset.i === id;
    t.classList.toggle('active', on);
    t.tabIndex = on ? 0 : -1;
    t.setAttribute('aria-selected', String(on));
  }
  $('#prev').disabled = id === 1;
  $('#next').disabled = id === 10;
  $('.jump').value = id;
  $('#main').setAttribute('aria-labelledby', 'tab' + id);
  if (!wide.matches) {
    const bar = $('.nav'),
      tab = $('#tab' + id);
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.clientWidth) * 0.5;
  }
  if (hash && document.querySelector('.lead').getBoundingClientRect().bottom < 0) window.scrollTo(0, 0);
  if (hash && location.hash !== '#lab-' + id) {
    try {
      history.replaceState(null, '', '#lab-' + id);
    } catch {}
  }
  render();
}
function zoom(val) {
  if (val && active?.module.pointer) board.style.touchAction = 'pan-x pan-y';
  else board.style.touchAction = active?.module.pointer ? 'pinch-zoom' : 'auto';
  document.body.classList.toggle('enlarged', val);
  $('.zoom').replaceChildren(icon(val ? 'close' : 'expand'), val ? 'Close' : '');
  $('.zoom').title = val ? 'Close enlarged diagram' : 'Enlarge diagram';
  if (val) active.playing = false;
  $('.scene').scrollTo(0, 0);
  resize();
  $('.zoom').setAttribute('aria-label', val ? 'Close enlarged diagram' : 'Enlarge diagram');
  window.scrollTo(0, 0);
}
$('.zoom').onclick = () => zoom(!document.body.classList.contains('enlarged'));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('enlarged')) zoom(false);
});
$('#play').onclick = () => {
  active.playing = !active.playing;
  render();
};
$('#tick').onclick = () => {
  active.module.step?.(1 / 30);
  render();
};
$('#reset').onclick = () => {
  const ui = active;
  ui.playing = false;
  const keep = { 1: ['dim', 'kind'], 2: ['model', 'mode'], 3: ['mission'], 7: ['scene'] }[current] || ['mode'];
  for (const [k, v] of Object.entries(ui.defaults)) {
    if (keep.includes(k)) continue;
    if (
      [9, 10].includes(current) &&
      ui.controls.querySelector('[data-key="' + k + '"]').closest('label').hidden
    )
      continue;
    ui.set(k, v);
  }
  ui.module.reset?.();
  for (const b of ui.quizBox.querySelectorAll('button')) b.className = '';
  const msg = ui.quizBox.querySelector('.feedback');
  if (msg) msg.textContent = '';
  render();
};
$('#prev').onclick = () => openTab(current - 1);
$('#next').onclick = () => openTab(current + 1);
$('#help').onclick = () => {
  active.playing = false;
  render();
  $('#guide').showModal();
};
$('.jump').onchange = (e) => openTab(+e.target.value);
for (let i = 1; i <= 10; i++) {
  const [l, t] = meta[i];
  if (!meta[i - 1] || meta[i - 1][0] !== l) $('#tabs').append(dom('div', 'unit', 'Lecture ' + l));
  const b = dom('button', 'tab');
  b.append(icon(i), dom('span', '', t), dom('em', '', pad(i)));
  b.dataset.i = i;
  b.id = 'tab' + i;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'main');
  b.onclick = () => openTab(i);
  b.onkeydown = (e) => {
    let v = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowDown: i + 1, Home: 1, End: 10 }[e.key];
    if (v != null) {
      e.preventDefault();
      v = ((v + 9) % 10) + 1;
      openTab(v);
      $('#tab' + v).focus({ preventScroll: true });
    }
  };
  $('#tabs').append(b);
  $('.meter').append(dom('i'));
  const opt = dom('option', '', i + ' · ' + t);
  opt.value = i;
  $('.jump').append(opt);
}
let held = false;
function point(e, type) {
  if (!active.module.pointer) return;
  const r = board.getBoundingClientRect();
  active.module.pointer(((e.clientX - r.left) * 800) / r.width, ((e.clientY - r.top) * 480) / r.height, type);
  render();
}
board.onpointerdown = (e) => {
  if (
    active.module.pointer &&
    e.isPrimary &&
    !(e.pointerType === 'touch' && document.body.classList.contains('enlarged'))
  ) {
    held = true;
    board.setPointerCapture(e.pointerId);
    point(e, 'down');
  }
};
board.onpointermove = (e) => {
  if (held) point(e, 'move');
};
board.onpointerup = board.onpointercancel = (e) => {
  if (held) point(e, 'up');
  held = false;
};
function locationTab() {
  const n = Number(/^#lab-(10|[1-9])$/.exec(location.hash)?.[1]);
  openTab(labs[n] ? n : 1, false);
}
window.addEventListener('hashchange', locationTab);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && active) {
    active.playing = false;
    render();
  }
});
function frame(t) {
  pending = 0;
  const dt = last == null ? 0 : Math.min(0.05, Math.max(0, (t - last) / 1000));
  last = t;
  if (active?.playing && !document.hidden && dt > 0) active.module.step(dt);
  render();
}
updateCheck();
scaleBoard();
locationTab();
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(board);
