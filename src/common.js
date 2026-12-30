'use strict';

const INK = '#182f3a',
  TEAL = '#08766c',
  RED = '#bc492e',
  GOLD = '#a16b14',
  BLUE = '#365da1',
  MUTED = '#566c72',
  GRID = '#d9dfda';
function line(c, x, y, X, Y, color = INK, width = 1.5, dash = []) {
  c.save();
  c.beginPath();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.stroke();
  c.restore();
}
function dot(c, x, y, r, fill, stroke = null) {
  c.save();
  c.beginPath();
  c.arc(x, y, Math.max(r, 0), 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
  c.restore();
}
function arrow(c, x, y, X, Y, color = INK, width = 2) {
  let a = Math.atan2(Y - y, X - x),
    r = Math.min(8 + width, Math.hypot(Y - y, X - x) * 0.45);
  if (r < 0.02) return;
  line(c, x, y, X - r * 0.5 * Math.cos(a), Y - r * 0.5 * Math.sin(a), color, width);
  c.save();
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(X, Y);
  for (let d of [-0.44, 0.44]) c.lineTo(X - r * Math.cos(a + d), Y - r * Math.sin(a + d));
  c.fill();
  c.restore();
}
const diagramLabels = [];
function txt(c, x, y, text, size = 15, color = INK, align = 'left', weight = 500) {
  if (String(text).trim()) diagramLabels.push(String(text));
  c.save();
  c.font =
    (typeof weight === 'number' ? Math.round(weight / 100) * 100 : weight) +
    ' ' +
    size +
    'px system-ui,sans-serif';
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(String(text), x, y);
  c.restore();
}
function rect(c, x, y, w, h, fill, r = 0, stroke = null) {
  c.save();
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
  c.restore();
}
function fmt(v, n = 2) {
  return Number.isFinite(v)
    ? (Math.abs(v) < 0.5 * Math.pow(10, -n) ? 0 : v).toFixed(n)
    : Number.isNaN(v)
      ? '—'
      : v < 0
        ? '−∞'
        : '∞';
}
const labs = {},
  lab = (id, setup) => (labs[id] = setup);
const meta = [
  null,
  [
    1,
    'Dimensions',
    'Through another creature’s eyes',
    'What can a creature sense when an object passes through its world?',
    'Distinguish the diagram of the world from the directions sampled by an eye. An ideal range sensor can also measure distance. A section contains only points in the creature’s space. A projection can include points outside it.<span class="eq">r = √(R² − h²) &nbsp; for |h| ≤ R</span>This mathematical sensor model makes no biological claims. Time controls the sweep through a separate spatial coordinate h. A point marker has no physical extent.',
    'A four-dimensional ball can pass through three-dimensional space as a tiny ball, a growing ball, a shrinking ball and then a point. Offsets +h and −h give identical sections. A still image cannot reveal which side the visitor is on.',
  ],
  [
    1,
    'Geometry',
    'Three worlds of geometry',
    'How many lines through a point outside a given line can avoid it forever?',
    'A geodesic is locally straight. Playfair’s formulation of the Euclidean parallel postulate asserts uniqueness. Changing this axiom alone does not select a unique geometry. For a point off a given line there is one disjoint line through it on a Euclidean plane, infinitely many in the hyperbolic plane, and none on a sphere with great-circle lines. Opposite points on a sphere lie on infinitely many great circles. The sphere changes the incidence rules too.',
    'A spherical triangle can have three right angles. Travel from the North Pole down a meridian, follow a quarter of the equator and return along another meridian. This triangle covers one eighth of the globe.',
  ],
  [
    1,
    'River crossing',
    'The frog and the current',
    'Can the fastest crossing and a landing directly opposite the start be the same swim?',
    'Add the frog’s velocity through the water to the current. Only the northward component reduces the distance to the far bank.<span class="eq">v<sub>bank</sub> = v<sub>swim</sub> + v<sub>water</sub> &nbsp; · &nbsp; t = W / (u cos α)<br>vₓ = w − u sin α &nbsp; · &nbsp; vᵧ = u cos α &nbsp; · &nbsp; x = vₓt</span>We model a point swimmer with a fixed heading during a trial, uniform flow, and parallel banks. The heading angle is measured upstream from straight across.',
    'If the current equals the frog’s swimming speed, cancelling all drift requires pointing directly upstream. That leaves no speed to cross the river.',
  ],
  [
    2,
    'Clocks & events',
    'Two taps on a train',
    'Which measurements agree when a passenger and a platform observer record the same events?',
    'Observe each event in two frames. Each clock can have its own zero. In Newtonian mechanics the interval is common to all observers.<span class="eq">Δt′ = Δt &nbsp; · &nbsp; Δx = Δx′ + V Δt</span>These readings refer to event times, with signal travel time excluded.',
    'Changing a clock’s zero shifts all its timestamps equally. The measured duration stays the same. A simultaneous pair of flashes has the same separation in both frames.',
  ],
  [
    2,
    'Inertial frames',
    'Inside a moving carriage',
    'Can you identify a vehicle’s motion without looking out of the window?',
    'An object with no horizontal force keeps its horizontal velocity in an inertial frame. A drop released in a uniformly moving cabin shares the cabin’s horizontal velocity. A braking or turning cabin changes velocity while an ideal free disc continues along a straight line in the track frame.',
    'Galileo described experiments below decks in a steadily moving ship. Changing a ship’s constant velocity cannot be detected by watching a drop fall inside the sealed cabin.',
  ],
  [
    2,
    'Transformations',
    'A moving coordinate system',
    'Can two observers disagree about velocity and still agree about acceleration?',
    'The moving observer subtracts the position of the moving origin. The axes remain parallel. Only measurements at the same time give the carriage length.<span class="eq">x′ = x − b − Vt &nbsp; · &nbsp; t′ = t − τ &nbsp; · &nbsp; v′ = v − V &nbsp; · &nbsp; a′ = a</span>',
    'Speed is a scalar, but observers in relative motion need not agree on its value. In the starting trial, the same probe has speeds of 8 m/s and 2 m/s. A fixed shift of origin alone cannot explain that difference.',
  ],
  [
    2,
    'Galilean group',
    'The order of operations',
    'If two operations can each be undone, can you also swap their order?',
    'Here the transformation acts on the event. A positive boost adds motion. The rightmost matrix acts first on a column.<span class="eq">r′ = Rr + Vt + b &nbsp; · &nbsp; t′ = t + τ</span>Closure, associativity, identity and inverses define the group. The last column carries translations. A proper rotation preserves orientation. Including a reflection allows orientation reversal. Commuting every pair is an extra condition.',
    'Changing the time by 2 s before a boost of 3 m/s adds 6 m to the result compared with doing it afterwards. A constant 1 at the end of an event column lets a matrix express translations.',
  ],
  [
    3,
    'Motion & calculus',
    'From a path to a derivative',
    'How can a trolley travel eight metres and end up exactly where it started?',
    'The slope of position gives velocity. The slope of velocity gives acceleration. Signed velocity area gives displacement, whereas speed area gives distance.<span class="eq">v = dr/dt &nbsp; · &nbsp; a = dv/dt &nbsp; · &nbsp; Δr = ∫ v dt</span>Coordinates and their derivatives are components. A time graph and a path through space have different axes.',
    'On a wheel turning at constant speed the velocity vector changes direction continuously. At the very top the pin has zero vertical velocity and a nonzero downward acceleration.',
  ],
  [
    3,
    'Mechanics',
    'The mechanics bench',
    'Change the force, initial state or mass. Which features of the motion change with it?',
    'Use an inertial frame and constant mass. Force determines acceleration. Initial position and velocity are also needed to choose a motion.<span class="eq">m d²r/dt² = F &nbsp; · &nbsp; dr/dt = v &nbsp; · &nbsp; dv/dt = F/m</span>F is the net force on that body. Here g = 9.81 m/s² is uniform. Compare the small-angle model using radians with the full pendulum equation.',
    'A horizontal shot and a dropped stone land together from the same height in uniform gravity. Mass leaves their acceleration unchanged. On a spring of fixed stiffness, mass changes the period.',
  ],
  [
    4,
    'Phase flow',
    'A map of possible motions',
    'What moves in the phase diagram when the physical object momentarily stops?',
    'The phase point is (q, u), the coordinate and its rate of change. Inertia M is m for translation or mℓ² for rotation. Each energy contour collects all states at one energy. A critical level may contain both equilibria and moving states.<span class="eq">E = ½Mu² + U(q) &nbsp; · &nbsp; u = ±√(2(E − U)/M)<br>(dq/dt, du/dt) = (u, −U′(q)/M) &nbsp; · &nbsp; Φ<sub>t</sub> ∘ Φ<sub>s</sub> = Φ<sub>t+s</sub></span>Each point in a flow advances by the same time. Uniqueness and time-independent forces let us start the clock again at any point on a trajectory. A time-dependent force need not give this one-parameter group law.',
    'At a spring’s rightmost turning point, velocity is zero and acceleration is negative. The phase point moves straight down even though a photograph of the block hides this motion.',
  ],
];
