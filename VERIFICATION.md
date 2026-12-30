# Classical Physics I verification

**All 30 automated tests and all three browser jobs passed.** [GitHub Actions run 52689190256](https://github.com/pakshen/TPSS/actions/runs/52689190256) verified the release in Chromium, Firefox and WebKit. Each engine covered all ten laboratories and all 51 configurations from disk and again over HTTP.

The tested [index.html](index.html) is 256,492 bytes. Rebuilding produced the same SHA-256 digest, `91a639e9cef25dd167bf3748b036f771ceaaf8e18cb8e00b5e312c57008af10a`. The release test compares the HTML byte for byte with the assembled sources and checks for external asset loads.

## Test environment and commands

The local run used Linux, Node.js 24.22.3, Playwright 1.58.2 and Chromium Headless Shell 147.0.7727.0. The executable and review images stayed outside the repository.

```sh
npm ci
npm run build
npm test
CHROMIUM_PATH=/workspace/scratch/chromium CAPTURES=/workspace/scratch/release-renders npm run test:ui
sha256sum index.html
node build.mjs
sha256sum index.html
```

For a fresh checkout, use the [setup commands in the README](README.md#editing-and-verification). Neither Node.js nor a local server is needed to use the release.

## Scientific checks

The [model tests](tests/) exercise the same functions bundled into the release. They use named cases and seeded sweeps, compare unrounded quantities against the reference formulas and use independent integration where indicated. The brief sets a direct comparison tolerance of 10⁻⁸ in the stated units or relative at large scales. Values below are the largest differences observed in the indicated samples. Errors for mixed quantities use each quantity's own display units.

| Lab | Cases exercised | Result |
| --- | --- | --- |
| 01 · Dimensions | All nine combinations, near and far, both directions, off-axis first hits, tangency, empty and edge-on sections | Maximum ray distance error of 6.93 × 10⁻¹⁴ world units. The signed slice sweep preserves symmetry. |
| 02 · Geometry | Three models and three tools, diameters, right angles, thin triangles, antipodes and limiting rays | The spherical octant sums to 270°. Euclidean angle sums differ from π by at most 8.88 × 10⁻¹⁶ rad. Spherical distance error reached 8.33 × 10⁻¹⁵ rad. Hyperbolic deficits and ideal endpoints passed. |
| 03 · River | Straight, drift-free and targeted crossings, zero, equal and faster currents, negative offsets and unreachable targets | The 40 m reference crossing takes 20 s and drifts 30 m, giving 50 m relative to the bank and 40 m relative to water. Maximum path error was 1.14 × 10⁻¹³ m. |
| 04 · Clocks | Independent offsets, reversed velocity, simultaneous and delayed events | Intervals and frame-dependent separations passed 10,837 comparisons. Maximum difference was 7.11 × 10⁻¹⁵. |
| 05 · Cabin | Moving cups, braking through the stop time, rotating coordinates, zero speed and hidden trials | The catch depends on relative position and braking stops without reversal. Maximum difference over 12,127 comparisons was 2.31 × 10⁻¹⁴. |
| 06 · Frames | Delayed and simultaneous rulers, mixed accelerations, translations, boosts, clock offsets and inverse maps | Simultaneous length remained 12 m. Maximum difference over 16,816 comparisons was 1.42 × 10⁻¹⁴. |
| 07 · Transformations | 2,048 seeded sequences of 0–6 moves, sequential and matrix evaluations, both inverse products, associativity, orthogonality and distances | The random sweep gave zero discrepancy in 224,966 comparisons. First pairs included 1,083 commuting and 379 noncommuting examples. |
| 08 · Calculus | Four modes, forward and backward secants, boundaries, reversal, rest, wheel derivatives, signed component areas and speed integrals | The reversal covered 8 m with zero displacement. Across 292 motions the largest component integral error against Simpson quadrature was 3.45 × 10⁻¹¹ m. |
| 09 · Mechanics | Seven experiments, first ground contact, changing masses, finite contact, transformed pairs, spring retuning and both pendulum clocks | Maximum momentum error was 3.55 × 10⁻¹⁵ kg·m/s. The nonlinear period differed from quadrature by at most 6.66 × 10⁻¹⁵ s. Normalized energy error reached 2.05 × 10⁻¹⁵. |
| 10 · Phase flow | Five systems, equilibria, turning points, well confinement, barrier energies, pendulum seam, signed time, energy selection and nine-point clouds | Analytic trajectories differed from independent fourth-order Runge–Kutta integration by at most 1.31 × 10⁻¹¹ per component. All topology, energy and reversibility checks passed. |

The residual sweeps in labs 01–03 used 10,000 seeded samples per observable. In lab 10, the suite sampled 321 evenly spaced times per orbit, including both ends of the full signed interval. That gave 225,342 energy samples. At every sixteenth sample it also compared a single evolution with two successive evolutions and ran the inverse from the computed end state.

| Phase-flow measurement | Maximum observed | Required maximum |
| --- | ---: | ---: |
| Absolute energy change divided by max(1 J, absolute initial energy) | 3.00 × 10⁻¹⁴ | 10⁻⁶ |
| Zero-time identity | 1.84 × 10⁻¹⁵ | 10⁻⁸ |
| Composition | 1.08 × 10⁻¹² | 10⁻⁵ |
| Forward followed by inverse | 2.06 × 10⁻¹³ | 10⁻⁵ |

State errors use the larger of the two component errors divided by the respective axis half-range, with the shortest wrapped angle for the pendulum. Near a separatrix, small perturbations can grow rapidly. Separate tests check connected branches, saddle states and motion on either side of the critical energy. The measured bounds apply to the sampled states and times.

## Browser acceptance

| Check | Browser results |
| --- | --- |
| Offline and project subpath | Fresh contexts opened the actual file with networking disabled and the same bytes at `/course/TPSS/index.html` on a temporary loopback server. Each run passed 1,005 render checks and 2,557 model-to-readout comparisons. No unexpected requests, console errors or page exceptions occurred. |
| Navigation and clock ownership | All ten fragments, previous and next, keyboard focus, touch taps, guide, pause and return, and 90 rapid switches passed. A simulated hidden tab and Chromium's native hidden event during reload both stopped playback and cleared the pending callback. |
| Responsive presentation | Checked 1440 × 900, 820 × 1180, 390 × 844, 844 × 390, 320 × 650 and the 200% zoom equivalent of 720 × 450 CSS pixels at 2× density. Checked page and control overflow, enlargement, close and Escape. |
| Controls and diagrams | Exercised sliders, keyboard adjustments, selectors, toggles, presets, drags, replay, step and reset. Captured 204 diagrams at initial, minimum, midpoint and maximum settings. Reviewed render sheets and representative full-size layouts. Automated checks sampled text bounds, label overlap and invalid readings. |
| Predictions and teaching material | Each tab received a wrong answer, a correct retry, another wrong answer, reset and another correct answer. Earned checks persisted without duplication. All 51 configurations had instructions, a prediction with feedback, a worked solution, a fact and diagram text. |
| Measurements | Sampled readouts against the same-time model to half the last displayed unit, with a small floating-point allowance. Reviewed graph signs, units, symbols and overlapping objects visually. The numerical comparison covers readings and model states. Individual chart pixels were outside its scope. |
| Timing and prolonged use | Playback at 25, 60 and 120 Hz agreed at a common simulated time. Tested a 60 s stall and 18,000 time steps per moving tab, equivalent to five simulated minutes each at 60 Hz. Across 144,000 steps, sampled DOM and label counts stayed bounded. Peak pending animation callbacks were one during playback and zero after pause. |

## Cross-browser verification and limits

The [read-only check workflow](.github/workflows/check.yml) used Node.js 22 and the official Playwright 1.58.2 Ubuntu 24.04 container. Each job rebuilt the page and compared it with the committed HTML before running the tests. Chromium and Firefox used Playwright offline mode for local files. WebKit blocks file navigation in that mode, so its test blocked HTTP, HTTPS and WebSocket traffic before opening the file. All three engines checked for unexpected requests.

Touch and zoom used browser emulation. Physical devices, a manual background-window switch and native browser zoom controls were not tested. The native visibility event check ran in Chromium. All engines received a simulated visibility change.
