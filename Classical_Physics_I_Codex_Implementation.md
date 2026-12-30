# Classical Physics I — Ten interactive laboratories

**Codex implementation brief for TPSS**  
**Delivery** One self-contained `index.html` for a GitHub repository, with ten individually selectable tabs grouped into four lectures.

## Instructions for Codex

Build the complete application in the selected repository, test it, and leave a working release file. If the accompanying `index.html` is available, use it as an executable starting point, preserve its working experiments, and check every requirement below. If only this Markdown file is available, implement the application from these specifications. Neither the lecture notes nor the earlier activity guide is a runtime dependency.

Read the repository instructions and inspect its current structure first. Work on the designated branch. Keep existing unrelated work intact. Place the release at the project root unless the repository already serves from another directory. In that case place it at the root of the existing publishing source and document the path. Keep unrelated landing pages intact. Use a dedicated project subdirectory in a shared repository.

Complete all ten tabs in this task. Deliver working interactions, animated states, predictions and feedback for every listed experiment. Do not publish, change visibility or create a remote without the repository owner's instruction. A local build and its tests should run independently of permission to publish.

## How to run the companion

Open `index.html` in a modern browser. Select a numbered tab, change one input, predict the result, and use the replay or construction controls. Each activity includes a practical task with a collapsible solution, a conceptual check and a short fact. For example, load `index.html#lab-3` for the frog or `index.html#lab-10` for phase flow. The file works as a standalone classroom resource and also serves as the starting implementation for Codex.

**Suggested instruction to paste into Codex**

> Read this specification in full and implement the ten-tab Classical Physics I laboratory in this repository. Inspect any existing companion HTML, retain working features and close every gap against the numbered requirements. Produce one offline release, reproducible tests and a concise README. Run the checks, fix failures and report the measured results. Keep all ten tabs in the stated order. Leave deployment settings unchanged unless I have requested a deployment.

## Student experience

Target students from upper secondary school to first-year university. Begin with an observable question, offer a controllable experiment, and reveal the mathematics alongside the measurements. A student should be able to learn by trying the activity before reading the equation.

| Lecture | Tab | Student activity | Central question | Lecture-note figures |
|---|---:|---|---|---|
| 1 | 01 | Through another creature’s eyes | How much of an object can the observer actually detect? | 1, extended to higher spatial dimensions |
| 1 | 02 | Three worlds of geometry | When do locally straight paths meet? | 2, extended to curved geometry |
| 1 | 03 | The frog and the current | Is the quickest crossing also the shortest route? | 3, 4, 11 |
| 2 | 04 | Two taps on a train | Can two clocks disagree while measuring the same interval? | 5, 18 |
| 2 | 05 | Inside a moving carriage | Which motions can be detected in a closed cabin? | 6, 7 |
| 2 | 06 | A moving coordinate system | Which quantities change when the observer changes? | 8, 18 |
| 2 | 07 | The order of operations | Can a sequence be undone, and can it be reordered? | 14–22, centred on the Galilean group |
| 3 | 08 | From a path to a derivative | How can slopes and areas reconstruct a journey? | 3, 9, 23–24, 26–28 |
| 3 | 09 | The mechanics bench | How do forces and initial conditions determine motion? | 9, 29–33, plus oblique launch |
| 4 | 10 | A map of possible motions | Where does a phase point go when the body stops? | 34–41, extended to several systems |

The table follows the proposed teaching order. The river crossing moves into Lecture 1 and all moving-frame topics sit together in Lecture 2. Preserve this order even where the figure numbers come from another lecture. Each row is one tab. Use experiment selectors inside a tab for its variations.

## Interaction and presentation contract

- Use a compact laboratory notebook layout. Set a deep ink header, cream paper, dark legible text, fine construction lines, restrained teal and rust accents and a clear serif heading. Give the diagram most of the screen. Use original vector or canvas drawings generated from model coordinates. Keep mathematical construction lines precise. Give the frog, train, ship, wheel and apparatus identifiable silhouettes.
- On wide screens show grouped navigation, one large experiment and adjacent controls. On smaller screens provide a scrollable tab strip, previous and next controls and a stacked diagram, readouts and settings. Support `#lab-1` through `#lab-10` and a visible activity number. Reopening a tab restores its current inputs, time and selections. Pause the old activity when changing tabs.
- Start paused with a meaningful scene. Offer Play, Pause, a short time step, replay or a time scrubber, and Reset for moving scenes. For constructions use discrete tools and undoable or resettable actions. Reset affects only the active experiment. Allow pointer, touch and keyboard operation. Every essential drag has a slider, selector or button equivalent. Provide an enlarged diagram and an obvious way back.
- Keep live measurements next to the diagram, with variable names, signed values, units and consistent precision. Show model equations and one short explanation in ordinary language. Include the trivia item specified for each tab in a “Did you know?” area. Explanations remain readable while motion is paused.
- Each tab has at least one prediction with plausible distractors, a retry cue after an incorrect choice and an explanation after success. Include the practical tasks specified below. Grade quantitative goals from the model state before rounding. Keep instructional checks separate from physical success conditions. A correct answer earns one check per tab, at most ten per session. Replaying a tab cannot inflate the count.
- Show the governing assumptions and indicate when a result is impossible, undefined or outside the displayed domain. Never manufacture a direction for a zero vector or convert a failed geometry construction into a plausible picture. Use a marker of visible size for an ideal point and state that the marker has no physical extent.
- Label directions, values and symbols in addition to colour. Use a logical focus order, labelled controls, visible focus rings, named tabs and panels, readable text equivalents for the canvas, and polite feedback announcements. Avoid rapid announcements at every frame. Respect reduced motion and require a user action to start animation. Include a compact guide for keyboard and touch users.

## Common scientific conventions

Use a right-handed coordinate system. In two dimensions take east or right as positive x, north or up as positive y. Convert the canvas y direction only at the rendering boundary. Angles shown in degrees must become radians before any trigonometry. Use SI units unless the scene gives model coordinates. The standard value of g in these examples is 9.81 m/s². Distinguish an event time from an animation time, a vector component from a magnitude and an observer change from an active transformation.

Keep state, model and rendering separate. A slider change and an animated step at the same state must yield the same values. Use one animation clock for the active tab. Pause on hidden documents, clamp unusually long frame gaps, and derive every simultaneous view from a common physical instant. Evaluate exact solutions directly when available. A velocity arrow may have a different scale from an acceleration arrow. State whether an arrow encodes direction only. Draw simultaneous x and y distances to a common spatial scale unless the axes are separately labelled.

---

# Lecture 1 — Geometry and vectors

## 01. Through another creature’s eyes

**Question.** A round object appears, grows, shrinks and disappears without changing its own size. What could have crossed the observer’s world?

**What appears.** Put a labelled map next to an idealised creature’s instrument. Beneath both, show how the object intersects the world. The map is for the student looking in from outside. The instrument samples rays that stay inside the world. Explain that this is a mathematical model of perception, with no claim about the biology of hypothetical creatures.

| Creature’s spatial world | Lower-dimensional target | Equal-dimensional target | Higher-dimensional visitor | Instrument |
|---|---|---|---|---|
| 1D line | Point | Segment | Filled disc crossing the line | Left and right detectors with range to first contact |
| 2D plane | Segment | Filled disc | Solid ball crossing the plane | One-dimensional strip of ray directions |
| 3D space | Flat filled disc | Solid ball | Solid four-dimensional ball crossing space | Two-dimensional pinhole image |

**Controls and responses.** Implement all nine combinations. Move the target forward and back, change sides in the line, offset it sideways in the plane and vertically in space, and rotate lower-dimensional targets where meaningful. Give students a centre control. A sweep through the extra coordinate should pause briefly at first contact, maximum section and last contact. Let them compare the actual section with an independently toggled orthogonal projection.

**Model.** Use a solid ball of radius R = 1.50 model units. For a visitor with one extra spatial coordinate h, intersect the ball with the observer’s subspace. The squared distances along the observer’s axes sum to at most R² − h². The section radius is therefore

$$
r(h)=\sqrt{R^2-h^2}\quad (|h|\leq R).
$$

At equality there is exactly one point. Beyond it the section is empty. The orthogonal projection of the entire visitor still has radius R. Time parametrises the sweep and does not stand in for the fourth spatial coordinate. For lower-dimensional objects choose a specified embedding. A segment or disc lying inside the world can be seen edge-on. Dimension alone does not determine orientation or visibility.

Use first forward intersections with the actual section. For a ball centred at p and a unit ray d from the origin solve the quadratic for distance λ in ‖λd − p‖² = r² and take the nearest nonnegative hit. Test a flat target by intersecting its supporting line or plane, then checking its bounds. Show field-of-view limits, finite sampling and ideal tangent cases. A single range measurement does not reveal the far surface of an opaque target.

**Challenge.** At h = −0.90, ask for the section radius at +0.90. Then present h = 1.50 and ask whether the visitor has gone. Repeat for a different observer dimension. Include a trial where a centred flat object rotates through 90°. Ask students to explain why its image can become extremely thin while its intrinsic dimension stays fixed.

**Verification.** At h = 0 the section radius is 1.50. At either sign of 0.90 it is 1.20. At 1.50 it is zero with one contact. At 1.51 it is empty. With a centred planar disc of radius 1.20 at distance 4.50 the angular span is 2 asin(1.20/4.50), about 30.93°. Do not replace that angle by the apparent width of the external map.

**Trivia.** An observer given only a still section cannot tell whether an approaching ball lies on the positive or negative side of the extra coordinate. The two offsets produce identical sections.

## 02. Three worlds of geometry

**Question.** A surveyor starts with a line and a point outside it. How many complete lines through the point can avoid the first line?

**What appears.** Use one construction area with Euclidean plane, hyperbolic Poincaré disc and spherical surface choices. Keep labelled control points when changing models, and recalculate geometry from the new metric. Screen positions can agree while intrinsic lengths differ. Draw the globe with a surface outline and use dashed rear arcs. Explain that the disc rim represents infinity. It is not a wall in the hyperbolic plane.

**Three experiments.**

1. **Straightedge and compass.** Join A to B, extend the line, draw the metric circle centred on A through B and construct perpendiculars to compare right angles. Drag A or B and verify that the construction follows the points. Connect these four operations to Euclid’s first four postulates.
2. **Triangle angles.** Move A, B and C. Draw the three geodesic segments, measure tangent angles at all three vertices and display lengths, angle sum and angular excess or deficit. Provide a three-right-angle spherical preset. Flag repeated or collinear vertices and avoid ambiguous antipodal endpoints.
3. **Parallel postulate.** Set a reference line, an external point P and a transversal. Rotate the second line through P. Draw a fan of possible lines. Classify whether the complete lines cross, share only an ideal endpoint or stay disjoint even at infinity. Display out-of-view intersections numerically. Provide a 60° + 90° experiment and a limiting-direction snap in the hyperbolic disc.

| Model | Intrinsic lines | Pairwise behaviour through P | Angle sum for the triangles used here |
|---|---|---|---|
| Euclidean, K = 0 | Ordinary straight lines | Exactly one disjoint line | Sum π |
| Hyperbolic, K = −1 | Diameters and circular arcs orthogonal to the ideal boundary | Infinitely many disjoint lines, including two limiting directions | Sum below π |
| Unit sphere, K = +1 | Great circles | Every distinct pair meets at antipodal points | Convex triangle with short arcs has sum above π |

**Scientific distinction.** Present changing the parallel axiom as a way into non-Euclidean geometry. The Euclidean uniqueness statement is Playfair’s formulation in the usual plane. Hyperbolic geometry replaces that uniqueness with multiple disjoint lines. A sphere requires changes to incidence and global behaviour too. Antipodal points admit many joining great circles, and a complete great circle closes. Explain that failure of a single drawing rule does not uniquely select a geometry. Use the models above to make the alternative assumptions explicit.

**Computation.** In the unit disc use

$$
d(p,q)=\operatorname{arcosh}\left(1+\frac{2\|p-q\|^2}{(1-\|p\|^2)(1-\|q\|^2)}\right).
$$

For a non-diameter geodesic solve 2c·p = 1 + ‖p‖² and 2c·q = 1 + ‖q‖² for its Euclidean circle centre c. Its radius is √(‖c‖² − 1). Use the diameter limit or a disc isometry near singularity. The disc is conformal, so tangent angles are valid. A metric circle has constant intrinsic distance from its centre. On the unit sphere lift a front-map point to (x,y,√(1−x²−y²)). Use arccos of the clamped dot product for distance, great-circle normals from cross products and dot products between normalised tangent vectors for angles. Measure before projecting. Keep draggable points inside the usable map.

**Challenge and checks.** At a planar map height 0.40, tilt the upper line down 30° from horizontal. Predict the side where the lines meet. They meet to the right at x ≈ 0.693. In the disc with the lower line a horizontal diameter, the limiting tilt is 2 atan(0.40) ≈ 43.60°. The 30° case is disjoint. At the limiting direction no finite intersection occurs. The spherical preset uses three mutually perpendicular unit radii, giving three sides π/2, three angles 90° and a total of 270°.

**Trivia.** Walk along the equator for a quarter turn and close a route through the North Pole using two meridians. This three-right-angle triangle covers one eighth of the sphere.

## 03. The frog and the current

**Question.** Can the frog minimise travel time and arrive directly opposite its starting lily pad in the same swim?

**What appears.** Draw a north-up river with two parallel banks, a frog, moving water traces, launch point, target, forecast toggle and travelled path. Show a separate head-to-tail velocity triangle. Label each vector by its reference frame. Include the two signed ground components, elapsed time, vector displacement, bank-frame path length and distance swum relative to the water.

**Controls.** River width W from 20 to 60 m, swim speed u from 0.5 to 4 m/s, uniform eastward current w from 0 to 3 m/s, heading α from −75° to +75° in steps of 0.1°, target offset and replay progress. North is zero. Positive heading points west of north. Hold the heading fixed during each scored trial. Changing it starts a fresh run. Freeze all motion exactly at the far bank. Keep the frog visible during large drifts and mark off-screen targets.

**Model.** Treat the frog as an ideal swimmer. Use a uniform current with no acceleration period or bank effects.

$$
\mathbf v_{F/W}=(-u\sin\alpha,u\cos\alpha),\qquad \mathbf v_{F/B}=\mathbf v_{F/W}+(w,0).
$$

$$
t_f=\frac{W}{u\cos\alpha},\qquad x_f=(w-u\sin\alpha)t_f.
$$

For elapsed t show displacement (vₓt, vᵧt), bank distance ‖v‖t and water distance ut. State that the first distance equals displacement magnitude here because every constant-heading run is straight. In a follow-up task, ask students to sketch a two-leg swim, add the two vector displacements and compare their sum’s magnitude with the sum of the two distances. For a future angular range that includes zero northward speed, show “no crossing” explicitly.

**Missions.**

1. Finish anywhere as quickly as possible. Compare against the theoretical minimum W/u. Keep a best time for identical conditions.
2. Finish within 0.50 m of the opposite pad. With w < u, the zero-drift heading satisfies sin α = w/u. Check whether the control range permits the required angle.
3. Pick a landing pad between −30 and +60 m. Show signed landing error and let the student refine the aim. Check attainability over the permitted headings. If unreachable, explain which parameter to change. Never move the target silently.

**Verification.** Set W = 40 m, w = 1.5 m/s and u = 2 m/s. Point north. The crossing takes 20 s, drifts 30 m east, has bank speed 2.5 m/s, travels 50 m relative to the bank and 40 m relative to the water. Aiming approximately 48.59° upstream gives a crossing time of about 30.24 s and zero drift. A 48.6° input passes the pad tolerance.

**Trivia.** At w = u the only way to cancel the current is to point directly upstream. That also removes the northward velocity, so the frog cannot cross with zero drift.

---

# Lecture 2 — Newtonian observers and transformations

## 04. Two taps on a train

**Question.** A passenger taps the same spot twice. Why does the platform observer mark two places?

**Scene and interaction.** Synchronise a moving carriage in platform frame S and a stationary carriage with passing scenery in frame S′. Draw two independent, equally ticking clocks and event markers A and B. Show the two event records as coordinates and times. Give students a draggable replay line, a button to restart the events and a way to zero both clocks. Inputs change carriage velocity, initial platform location, elapsed interval and each clock’s initial reading. Negative train velocity must reverse signed displacement.

Offer three event pairs. The first uses a window 6 m from the rear and two taps separated by 3 s. The second uses simultaneous flashes 12 m apart at opposite ends. The third uses two flashes from the rear lamp separated by 2 s. In the simultaneous case the initial approach time is separate from the interval between flashes, which is zero. Report times assigned to the events. Light propagation and visual delays are outside this Newtonian exercise.

**Model.** Let u be elapsed time measured from the start of replay, ξ the point marked in the carriage, b the initial rear position and V the signed train speed. Then x = b + Vu + ξ, x′ = ξ, t = t₀ + u and t′ = t′₀ + u. Thus Δt′ = Δt and Δx = Δξ + VΔt. Clock zero, spatial origin and relative velocity are three independent choices.

**Game.** Match the passenger’s log to the station log. First reconstruct the missing clock reading. Next decide which event pair measures the carriage length. Finally choose the clock offsets that make both logs show equal readings while the spatial records remain different. Reveal traces and differences on replay.

**Verification.** At 10 m/s with b = 0, tap records at 12 and 15 s have x = 6 and 36 m. The passenger at x′ = 6 m records 0 and 3 s, or 7 and 10 s if the stopwatch starts at 7 s. Simultaneous end flashes give 12 m in both frames. At 5 m/s the two rear flashes 2 s apart give 0 m and 10 m in the two frames.

**Trivia.** Changing every clock reading by the same offset changes the timestamps but leaves the measured duration unchanged. A different clock zero is as harmless as a different zero on a ruler.

## 05. Inside a moving carriage

**Question.** Can an observer diagnose motion from a drop of water or a disc sliding on a table?

**Scene and interaction.** Present the ground view and cabin view side by side. Use the same underlying event in both. Students select one of four trials, replay slowly, pause, drag the cup or target, and change the speed, release height through fall time, braking magnitude or bend radius. Mark times at equal intervals. Include a challenge where students cover the ground view, classify the cabin’s motion and then compare with the ground track. Provide a hide and reveal control for this comparison.

| Trial | What the student does | What to draw and calculate |
|---|---|---|
| Ship and bottle | Position a cup before releasing a drop. Repeat at another speed. | The drop inherits V. With height H and zero initial vertical velocity, x = Vt and y = H − gt²/2. The cabin path is vertical. |
| Steady train | Predict the fate of a disc initially at rest on a frictionless table. | Both bodies coast at V. Normal force balances weight. The relative position stays fixed. |
| Braking train | Put a catcher where the free disc will be after one second. | For constant braking magnitude b, before stopping the train travels Vt − bt²/2. The disc travels Vt. Relative advance is bt²/2 and relative speed bt. |
| Left bend | Predict the disc’s trail in fixed and turning axes, then vary the radius. | The train follows a circle at constant speed. The free disc follows the initial tangent. Rotate the displacement into train axes at every instant. |

**Physics details.** For positive initial speed, clamp braking duration to u = min(t,V/b). Thereafter train position is Vu − bu²/2 and velocity zero. The disc continues moving. For a left bend starting along +x put θ = Vt/R, rₜ = (R sin θ, R(1 − cos θ)), r_d = (Vt,0). Compute the cabin coordinates as Rot(−θ)(r_d − rₜ). Subtracting positions without rotating the axes would draw the wrong cabin path. A force-free disc has zero ground-frame acceleration. Do not add fictitious forces to its ground-frame equation. If displaying an apparent force, identify the non-inertial coordinates in which it appears.

**Scoring and verification.** Use a 0.24 m cup opening and a point drop. At 4 m/s and a 0.5 s fall, the drop height is 1.22625 m. Both advance 2 m, so the cup centre can stay below the bottle. Give a braking catch tolerance of 0.05 m. For V = 10 m/s and b = 2 m/s², after 1 s the speeds are 10 and 8 m/s, the disc is 1 m ahead and relative speed is 2 m/s. If V = 0 there is no turn merely because a finite radius was selected. A passenger cannot distinguish uniform rectilinear motion from rest with this internal experiment.

**Trivia.** Galileo asked readers to imagine mechanical experiments below decks on a smoothly moving ship. A falling drop keeps the ship’s original horizontal velocity after leaving the bottle.

## 06. A moving coordinate system

**Question.** Can two observers agree on acceleration when they obtain different positions, velocities and speeds?

**Scene and interaction.** Show two calibrated tracks with a probe, position dots, velocity arrows and a 12 m carriage. Use a common time cursor. Let students set the initial rear location b, constant carriage velocity V, clock offset τ, probe initial velocity u and constant acceleration a. Provide a front-reading delay δ, a control to synchronise both marks and a coasting preset. Each view shows signed probe position, velocity, acceleration and local clock reading. Mark any mismatched measurement times visibly.

**Model.** This is a passive observer change. Parallel axes, uniform relative translation and a constant clock offset are essential. Use the original platform time t inside Vt.

$$
x(t)=ut+\tfrac12 at^2,\qquad x'=x-b-Vt,\qquad t'=t-\tau,
$$

$$
v'=u+at-V,\qquad a'=a.
$$

The rear at t has position b + Vt. The front at t + δ has position b + V(t + δ) + 12. Their difference is 12 + Vδ. This is an apparent separation assembled from two instants. It is a valid length measurement only when the endpoints are measured simultaneously in this protocol. A stationary carriage can conceal the timing mistake.

**Game.** Recover the correct carriage length from deliberately mismatched marks. Then give the probe a uniformly moving frame in which it is instantaneously at rest. Ask whether this makes acceleration vanish. Finally alter τ while holding the observed event fixed. Require the student to identify the readings that change.

**Verification.** Set b = 5 m, V = 10 m/s, u = 6 m/s, a = 1 m/s², t = 2 s. The endpoints are 25 and 37 m, or 0 and 12 m in S′. The probe is at 14 m and −11 m with velocities +8 and −2 m/s. Both accelerations are +1 m/s². A 0.5 s delay gives 17 m on the platform. With τ = 1 s, the same event reads t′ = 1 s.

**Trivia.** A scalar can depend on the observer. The two speeds in the example are 8 m/s and 2 m/s. Merely moving the origin by a fixed distance cannot produce that difference.

## 07. The order of operations

**Question.** If two operations can each be undone, does swapping them leave the result unchanged?

**Scene and interaction.** Make a six-slot transformation puzzle. Display the starting event, a simultaneous companion offset by (2,1,0) m, the transformed pair, a ghost showing the first two moves swapped, and the matrix product. Students add and remove time shifts, boosts, spatial shifts, quarter-turns, reflections and the identity. They can swap the first two moves, clear the chain, invert it and compare regroupings. Read the strip chronologically left to right. With column vectors the rightmost matrix acts first. Show both readings explicitly.

Keep the playable puzzle planar with z fixed and label that restriction. Let quarter turns and reflections demonstrate the square-symmetry relation. The matrix panel retains the three spatial rows for context. Provide a reduced 3 × 3 display in one spatial dimension whenever the transformation permits it. Specify that including reflections gives the version allowing orientation reversal. Proper rotations alone preserve orientation.

**Model.** This is an active operation on an event. Preserve the distinction from tab 06 throughout. With g = (τ,b,V,R), R orthogonal, use

$$
g(\mathbf r,t)=(R\mathbf r+\mathbf Vt+\mathbf b,\ t+\tau),\qquad
G=\begin{pmatrix}R&\mathbf V&\mathbf b\\0^T&1&\tau\\0^T&0&1\end{pmatrix}.
$$

The final entry of (x,y,z,t,1) is a constant that carries translations. For g₁ followed by g₂, compute

$$
g_2g_1=(\tau_1+\tau_2,\ R_2 b_1+\tau_1 V_2+b_2,\ R_2 V_1+V_2,\ R_2 R_1).
$$

$$
e=(0,0,0,I),\qquad g^{-1}=(-\tau,\ R^T(\tau V-b),\ -R^TV,\ R^T).
$$

**Progression.**

1. **Closure.** Combine moves and identify the new rotation, translation, boost and time shift. Check that the rotation block stays orthogonal and simultaneous distances stay fixed.
2. **Identity and inverse.** Start with the empty chain. Restore an event with reverse moves, then require both products of the complete matrix and its inverse to equal the identity. Returning a single event is insufficient evidence of the identity.
3. **Associativity.** With three moves A, B and C, compare C(BA) with (CB)A numerically. Changing parentheses leaves the sequence fixed.
4. **Noncommutativity.** Swap the first two operations and show the difference. Compare a commuting pair of pure translations with a boost and time shift. With H a reflection in the y-axis and R a quarter turn verify HRH = R⁻¹.
5. **Six-move test.** Apply a +3 m/s boost, a +4 m spatial translation and a +2 s clock shift to (5 m,3 s). Recover the original transformation with three more moves. The undo sequence is time −2 s, space −4 m, boost −3 m/s.

**Verification.** For the event (0 m,1 s), a +2 s time shift followed by a +3 m/s boost gives (9 m,3 s). Reversing their order gives (3 m,3 s). The six-move test reaches (18 m,5 s) halfway. The simultaneous pair always has distance √5 m. Test matrix equality on the whole map. The six-slot limit is a user-interface constraint and places no mathematical limit on group closure.

**Trivia.** Swapping a time shift and a boost leaves a measurable spatial translation equal to their product. Here a difference of 6 m comes entirely from the order of the operations.

---

# Lecture 3 — Calculus and dynamics

## 08. From a path to a derivative

**Question.** How can a body travel 8 m and finish with zero displacement, or accelerate continuously without changing its speed?

**Scene.** Display the real-space path on the left and synchronised position, velocity and acceleration graphs on the right. Run one time cursor through all three graphs. Let students drag the cursor, step, play and choose exact times of 0, 2 or 4 s. Show vectors as arrows and magnitudes as scalar readouts. For the rotating pin make the displayed component selectable. Identify every axis, time unit, projection and arrow meaning.

**Calculus instruments.**

- Display a secant between t and t + h beside the tangent. Offer forward and backward nonzero h with magnitudes from 0.01 to 1 s. At an endpoint choose the available side and label the signed h. Do not evaluate a difference quotient with h = 0.
- Shade signed area under the velocity component up to the cursor. Overlay 1–40 adjustable Riemann rectangles sampled on the left, at the midpoint or on the right. Show the numerical estimate, exact component displacement and absolute error. An increasing-velocity example gives left and right bounds. Do not promise this for reversing or oscillatory functions in general.
- Calculate distance from speed. Split one-dimensional motion at interior roots of velocity and sum absolute displacements. For the pin use arc length R|ω|t. Never equate a selected component’s absolute displacement with total path length.

$$
\mathbf v=\frac{d\mathbf r}{dt},\quad \mathbf a=\frac{d\mathbf v}{dt},\quad \Delta\mathbf r=\int_{t_0}^{t_1}\mathbf v\,dt,\quad D=\int_{t_0}^{t_1}\|\mathbf v\|\,dt.
$$

| Experiment | Student action and model | Check |
|---|---|---|
| Reversing trolley | Change x₀, v₀ and a in x = x₀ + v₀t + at²/2. Make a round trip with no pause of finite duration. | With (3 m,4 m/s,−2 m/s²), position goes 3 → 7 → 3 m in 4 s. The areas +4 and −4 m cancel. The distance is 8 m. |
| Secant to tangent | Set x = bt² with b = 1 m/s². Estimate velocity at 2 s to within 0.05 m/s. | A forward interval of 1 s gives 5 m/s. Intervals of ±0.1 s give 4.1 and 3.9 m/s. The limit is 4 m/s. |
| Pin on a wheel | Use r = R(cos ωt,sin ωt), v = Rω(−sin ωt,cos ωt), a = −ω²r. Set R and ω, then freeze at the top. | For R = 0.20 m and ω = 5 rad/s, speed stays 1 m/s and acceleration magnitude stays 5 m/s². At the top vᵧ = 0 and aᵧ = −5 m/s². |
| Two parallel tracks | Compare x₁ = 2t, x₂ = 6 − t on separate tracks. Show both projected world lines and a point in (x₁,x₂) configuration space. | Both read 4 m at 2 s. No collision occurs because the transverse coordinates differ. The configuration alone omits velocity. |

**Game.** On the quadratic track, set the cursor at 4 s with four equal rectangles. Try to put both endpoint estimates within 1 m of the exact integral by refining the partition. Verify the left sum of 12 m, the right sum of 20 m and the exact integral of 16 m. The endpoint error is 16/n metres, so 17 equal rectangles suffice. Ask why the midpoint rule succeeds even with one rectangle for this linear velocity.

**Trivia.** A wheel pin at the top of its path is stationary only in its vertical projection. Its horizontal velocity and downward acceleration are both nonzero.

## 09. The mechanics bench

**Question.** If the same force acts on two different masses, when do their paths agree and when do they diverge?

**Layout.** One tab contains seven experiment choices. Each opens a live apparatus, a time plot, relevant controls only, a short prediction and a quantitative task. The plot cursor and the physical scene show the same state. Offer start, step, quarter-run jump, end and continuous scrubbing. Recalculate the playback interval for each experiment. Distinguish the end of a displayed run from the end of a physical trajectory.

Begin with a uniform, inertial laboratory frame. In all modes specify the relevant forces, initial position and initial velocity. For each mass connect the acceleration to the net force on that body. Show the first-order pair dr/dt = v and dv/dt = F/m alongside the second-order equation. Compare otherwise identical trials by changing one parameter.

### 09A. Free trolley

Let the student release the trolley with a leftward, zero or rightward velocity and vary mass independently. Show equal-time marks, distance, velocity and momentum. With no resultant horizontal force, x = x₀ + v₀t, a = 0 and p = mv₀. The normal force balances the weight. Choose a velocity to arrive 6 m left of the release point after 2 s. The answer is −3 m/s. Changing mass changes momentum but leaves the path unchanged at fixed v₀.

### 09B. Two stones in free fall

Drop masses m and 2m from the same height H without drag. Link their heights to the same graph, letting the two traces coincide. Place markers at equal time intervals. Choose H to make both touch down at 2 s. With y upwards, y = H − gt²/2, vᵧ = −gt, aᵧ = −g. Ground contact occurs at √(2H/g). At H = 19.62 m, time is 2.00 s and impact velocity is −19.62 m/s. Distinguish U = mgy from U/m = gy. The heavier stone loses twice the potential energy. Stop at contact without inventing a bounce.

### 09C. Projectile and flag

Launch from height H with independent horizontal and vertical velocities uₓ and uᵧ. Give the student a flag at x = 18 m and a ±0.25 m landing tolerance. Plot equal-time positions, component velocities, resultant speed and the height graph. Allow reducing uₓ to zero for the vertical limit. Use consistent spatial scaling or a labelled scale on each axis. Show an overshoot or shortfall in metres.

$$
x=u_x t,\quad y=H+u_y t-\tfrac12 gt^2,\quad
t_f=\frac{u_y+\sqrt{u_y^2+2gH}}{g}.
$$

At H = 19.62 m, uᵧ = 0 and uₓ = 9 m/s, flight time is 2 s and the shot hits the flag. At 6 m/s it lands at 12 m. At an apex inside the flight, vertical velocity vanishes and acceleration remains downward. Do not apply the equal-height range formula to an elevated launch.

### 09D. Two trolleys pushed apart

Compress a massless spring by D = 0.50 m between independently adjustable masses m₁ and m₂, with common initial velocity V. Select the initial force F₀ and set k = F₀/D. Show each trolley’s free-body arrows, reaction arrows on the spring and total momentum. Both spring forces change during expansion. Let the spring lose contact at its natural length, after which the trolleys coast.

With reduced mass μ = m₁m₂/(m₁+m₂) and ω = √(k/μ), compression is D cos(ωt) until t_c = π/(2ω). Relative separation increases by D(1 − cos ωt) during contact and by D + Dω(t − t_c) measured from the start after release. Distribute this increase about the uniformly moving centre of mass in inverse proportion to mass. The contact force is zero after t_c.

**Challenge.** Match forces to the bodies that experience them, then choose the larger acceleration. Initially 1 kg and 2 kg under opposite 6 N forces give −6 and +3 m/s². The 6 N forces on the trolleys belong to two separate action–reaction pairs. Each reaction acts on the spring. Total momentum stays at (m₁ + m₂)V.

### 09E. Two masses joined by a spring

Keep both ends attached. Vary the two masses, initial extension q₀, orientation, translation and common velocity. Use a natural length of 2 m, stiffness 8 N/m and zero initial relative velocity. For motion along the initial spring axis in free space, q = q₀ cos(√(k/μ)t). Resolve the two end positions about the moving centre of mass. Display signed extension, separation and force direction.

**Challenge.** Match replays after a translation, rotation or common boost, then change the extension of just one end. The separation history survives the first three operations. Rotating the whole apparatus rotates the forces. At a fixed wall, transforming only the block can change the experiment. This bridges the transformation puzzles and the symmetry of Newton’s equation.

### 09F. Hooke’s law

Drag a block to extend or compress the spring. Change mass and stiffness. Show F = −kx, a = −kx/m, U = kx²/2 and a linked displacement trace. Release from rest at x₀, giving x = x₀ cos ωt and v = −ωx₀ sin ωt with ω = √(k/m). Include the zero-extension equilibrium. Keep k and m positive.

**Challenge.** Double the mass and restore the original period by changing k alone. For m = 2 kg, k = 8 N/m and x₀ = 0.50 m the initial force is −4 N, acceleration −2 m/s² and period π s. Doubling mass alone increases the period by √2. Changing stiffness to 16 N/m restores the original period. Changing amplitude alters maximum speed but leaves this ideal period fixed.

### 09G. Pendulum comparison

Start two pendulums with the same length ℓ and initial angle φ₀, both from rest. One follows the exact pendulum equation and one follows the small-angle approximation. Distinguish them by both label and line pattern. Draw the restoring component of weight and explain that tension has no tangential component. Compare angular traces, periods and accumulated phase difference. To keep a string taut for release from rest, restrict this experiment to angles below 90°. Tab 10 permits complete rotation with a rigid rod.

$$
\ddot\phi=-\frac{g}{\ell}\sin\phi,\qquad
\ddot\phi_{\mathrm{lin}}=-\frac{g}{\ell}\phi_{\mathrm{lin}},\qquad
P_0=2\pi\sqrt{\ell/g}.
$$

Use a converged nonlinear solution. A reference period is 4√(ℓ/g) K(m) where the complete elliptic integral is written with parameter m = sin²(φ₀/2). A library using modulus instead takes √m. Keep the distinction explicit in code and tests.

**Challenge.** Decide whether the initial restoring-force approximation is within 1%. For nonzero φ₀ use 100 |φ₀ − sin φ₀| / |sin φ₀| with radians. Its continuous limit at zero is 0%. At 10° the error is approximately 0.51%, and at 60° it is approximately 20.92%. Independently compare periods. For ℓ = 1 m the small-angle period is 2.006 s and the nonlinear periods are about 2.010 s and 2.153 s respectively.

**Trivia.** A horizontal projectile and a stone dropped from the same height with identical initial vertical velocities land at the same time in uniform gravity. A mass increase leaves their acceleration unchanged. On a spring of fixed stiffness, a mass increase changes the oscillation period.

---

# Lecture 4 — Energy, phase diagrams and phase flow

## 10. A map of possible motions

**Question.** A body stops for an instant. How can its state still be moving?

**What appears.** Use a large phase diagram and a linked potential-energy plot, energy readouts, direction field, physical object and clock. A hollow mark gives the initial state, a solid mark the current state and a small cloud nearby initial conditions. Label both axes and show accessible positions, direction of travel, turning points, stable and unstable equilibria, energy levels, the active orbit and any separating curves. The student must be able to distinguish an energy contour from an actual time-parametrised solution.

### Common mathematics

For a smooth autonomous one-coordinate conservative system, take q as the coordinate and u = dq/dt. Use constant inertia M equal to mass for translation and mℓ² for angle. Compute

$$
E(q,u)=\tfrac12 Mu^2+U(q),\qquad
(\dot q,\dot u)=(u,-U'(q)/M),\qquad
u=\pm\sqrt{2[E-U(q)]/M}.
$$

Shade the allowed set U(q) ≤ E. Determine connected components before drawing the two signs of velocity. Do not join branches over forbidden regions. At an ordinary turning point u = 0 with U′ ≠ 0, the phase arrow is vertical. At an equilibrium both u and U′ vanish. Display ∂E/∂q = U′ and ∂E/∂u = Mu. Use a local minimum or maximum to classify isolated stable or unstable equilibria in these examples. Handle a constant potential’s entire line of stationary states separately. A critical energy is a value attained at a critical point. Other points on that level can still be regular.

### Five selectable systems

| System | Dynamics and display | Required observation |
|---|---|---|
| Free particle | U = 0, q = q₀ + u₀t and u = u₀ | Horizontal trajectories. Every point with u = 0 stays put. A vertical cloud of initial states shears. |
| Uniform gravity | q = y upwards, U = mgy, y = y₀ + u₀t − gt²/2 and u = u₀ − gt | Energy levels are parabolas opening towards lower y. The apex is a regular turn. Remove the floor in this tab so the flow is reversible. |
| Ideal spring | U = kx²/2, adjustable m and k | Nested ellipses, a stable centre, two velocities at one position, quarter-period motion and a scaled circle. |
| Nonlinear pendulum | A rigid, massless rod of length 1 m with a 1 kg bob. U = mgℓ(1 − cos φ), u = dφ/dt | A cylindrical phase space. Distinguish swings, the separatrix, unstable upright rest and rotations of either sign. |
| Double well | U = U₀(1 − x²/ℓ²)². Use U₀ = 1 J, ℓ = 1 m, m = 2 kg | Two minima, a central saddle, separate wells, the critical figure of eight and a connected orbit above the ridge. |

### Interaction and missions

1. **The two photographs.** Give the spring two states at x = +0.30 m with velocities −0.80 and +0.80 m/s. Ask which block speeds up. At m = 2 kg and k = 8 N/m both have acceleration −1.20 m/s², potential energy 0.36 J and kinetic energy 0.64 J. The left-moving block speeds up at this instant. Highlight its lower phase point.
2. **A turn or a rest?** Let students drag a point in phase space or use coordinate and velocity sliders. Redraw the potential and energy immediately. Compare a release at +0.50 m with exact rest at the spring centre. Include states with zero acceleration but nonzero velocity. Classify the state from both derivatives and show what moves next.
3. **Follow the energy.** Drag the horizontal energy line to change the launch state. When the chosen position cannot support that energy, give a visible explanation and use a physically valid position or reject the input. Show the energy of the actual state after any clamping. Changing the initial state starts a new trajectory. Moving the time cursor follows the current one.
4. **Time one cycle.** For the spring use ω = √(k/m), P = 2π/ω and A = √(x₀² + v₀²/ω²). Verify the phase ellipse has intercepts ±A and ±Aω. In scaled coordinates x/A and v/(Aω) it is a unit circle. With zero amplitude, keep the fixed point and explain why scaling by A would be undefined. For m = 2 kg, k = 8 N/m, release at +0.50 m, the state sequence by quarters is (0.50,0), (0,−1), (−0.50,0), (0,+1), (0.50,0) in SI units.
5. **Cross the ridge.** Choose the left minimum x = −1 m. Try velocities 0.8, 1.0 and 1.2 m/s, giving 0.64, 1.00 and 1.44 J. Below the barrier motion is trapped. At equality a moving particle approaching the ridge needs infinite time to reach it. Above the barrier the particle crosses with nonzero speed. At E = 0 only the two minimum rest states exist. At E = U₀ the energy set contains two loop motions with the saddle excluded plus the saddle equilibrium itself. Prevent numerical tunnelling between loops.
6. **Swing or rotate?** The pendulum threshold is 2mgℓ. Launch from the bottom at 2√(g/ℓ) rad/s for the critical trajectory. A faster launch rotates. Use an unwrapped internal angle or equivalent exact periodic state, split drawn trails at ±π and identify the two edges. Crossing a chart edge must preserve angular velocity. A rigid rod allows both tension and compression.
7. **Move a neighbourhood.** Toggle a 3 × 3 cloud centred on the selected state. Apply the same signed time to all nine initial states. Each follows its own orbit and can have a different energy. Show what happens near a separatrix. No two distinct states of the same smooth autonomous system can coincide at the same finite time under an exact flow.
8. **Undo time.** Provide positive and negative time, reverse playback, fixed increments, “Two steps from 0” and “Apply inverse”. Compare direct evaluation with restarting at the intermediate state. Show the largest discrepancy across the selected states as a fraction of the axis scale. Use the shortest angular difference on the cylinder. A velocity flip at fixed position is a different operation from applying the inverse time map.

### Reference flow and numerical accuracy

For the spring, evaluate from arbitrary initial data:

$$
\Phi_t(x_0,v_0)=\left(x_0\cos\omega t+\frac{v_0}{\omega}\sin\omega t,\ -\omega x_0\sin\omega t+v_0\cos\omega t\right).
$$

Require Φ₀ = identity, Φₜ ∘ Φₛ = Φₜ₊ₛ and Φₜ⁻¹ = Φ₋ₜ where the solutions exist. The smooth inverse permits replay from the intermediate state. Explain that uniqueness and the absence of explicit time dependence support this group law. Do not assume every time-dependent force defines the same one-parameter group.

For the double well implement F = 4U₀x(1 − x²/ℓ²)/ℓ². Use exact solutions or an independently validated solver with error control. At the critical energy the two nonstationary branches may be represented by x = ±√2 ℓ sech[λ(t − t₀)] with λ = 2√(U₀/(mℓ²)), and v = −λx tanh[λ(t − t₀)]. Choose the sign and time offset from the initial state. Treat the central equilibrium separately. Never repair numerical drift by forcing a crossing onto the other branch. For the pendulum handle the infinite-period separatrix separately from the complete elliptic integral. Avoid rounding the exact critical velocity to the nearest slider tick before computing.

**Trivia.** When a spring is momentarily at its rightmost point, its velocity is zero but its acceleration is negative. In the phase diagram the point is moving straight down. The ordinary photograph hides that motion.

---

# Repository delivery and quality assurance

## Working sequence

1. **Inventory.** Read repository guidance, identify the publication directory and establish a baseline. If the companion HTML is present, run it locally first. Preserve the ten working activities and verify their models against this specification.
2. **Build the shared interface.** Implement navigation, independent tab states, time control, units, accessible inputs, prediction grading, facts and source notes. Define a consistent drawing coordinate system with device-pixel-ratio scaling and invert the same transform for pointer events.
3. **Implement the model kernels.** Separate functions for geometry, relative motion, transformations, kinematics, forces and phase flow. Make them independently testable. Finish and test each experiment before using its results as inputs for another view. Share the spring, pendulum, gravity and matrix routines across activities.
4. **Complete the experiences.** Wire all ten tabs and every experiment selector, then add the quantitative tasks, conceptual feedback and worked presets. Keep exactly ten top-level tabs. No unfinished control should appear in a release.
5. **Package.** Use vanilla HTML, CSS and JavaScript, or bundle locally maintained modules into one self-contained `index.html`. Inline the script, styles, artwork and any indispensable data. No external runtime fonts, module imports, CDN calls, analytics, login, database, build service or network requests are required to study. Optional external readings can be ordinary labelled links. All diagrams must remain live under `file://`.
6. **Test and report.** Run the numeric suite and the actual UI suite. Correct discrepancies and retest. Return changed paths, test commands, measured errors, any outstanding limitations and the location of the deployable HTML. Only report a commit, push, Pages build or live URL with evidence that action actually occurred.

## Suggested repository contents

| Path | Purpose |
|---|---|
| `index.html` | Complete portable release. It must be possible to copy just this file to an offline computer. |
| `README.md` | How to open the file, run tests, regenerate it if needed, and serve it from GitHub Pages. Include a short teacher guide and attribution. |
| `src/` | Optional maintainable sources. If used, include a deterministic build command and commit the resulting HTML. |
| `tests/` | Numeric tests, UI tests, sample initial states and regression data. |
| `.github/workflows/check.yml` | Run the repository’s build and tests on pushes and pull requests. Use read-only repository permissions for checks. |
| `docs/Classical_Physics_I_Codex_Implementation.md` | This scientific and interaction specification. |

For a new repository, one suitable implementation is a small Node build script, the built-in test runner for model checks and Playwright for browser checks. Use a lockfile for any test dependencies. Expose commands such as `npm ci`, `npm run build`, `npm test` and `npm run test:ui` if using that toolchain. Do not require Node on a student’s computer. Follow an existing equivalent test setup in a maintained repository.

For a GitHub Pages release from a branch, use a lowercase `index.html` at the root of the chosen publishing folder. Use relative links and fragment navigation so the application also works below a repository subpath. If Pages is already configured via Actions, preserve that deployment method. Keep the original DOCX, private lecture files, credentials, local screenshots and unrelated project materials out of a public release. The application must be fully usable before deployment.

## Regression suite

Use full-precision internal values and round only for display. Test a continuous range of input combinations in addition to the named presets. For direct formula checks use an absolute tolerance of 10⁻⁸ in the quantity’s stated units or 10⁻⁸ relative where the scale is large. Compare rounded displays within half of the final shown unit. Gameplay tolerances, such as a landing radius, are separate. Seed any random testing and print the failing configuration.

| ID | Required test | Pass condition |
|---|---|---|
| 01 | Run all nine target/world combinations at near, far, edge-on and tangent settings where applicable. | Correct instrument dimensionality. No out-of-world object reported as an in-world hit. No square root of a negative radicand. |
| 02 | Exercise all three models in construction, triangle and parallel modes. Include a diameter, a nearly flat triangle and the limiting parallel. | On a unit sphere the octant sums to 270°. Ordinary Euclidean triangles sum to 180°. Hyperbolic triangles have positive deficit. Ideal endpoints never appear as finite points. |
| 03 | Try straight across, zero drift, zero flow, equal and faster currents, negative offset and unreachable pads. | Exact bank crossing, correct times, distances, signed offsets and meaningful infeasibility feedback. |
| 04 | Offset both clocks independently. Reverse train direction and compare the simultaneous pair. | Time intervals unchanged. Only nonsimultaneous separations depend on uniform frame velocity. |
| 05 | Change ship speed and cup position. Test braking past zero speed. Compare the bend with the analytic rotation. | Cup catch depends on its relative offset. No unintended train reversal. Zero speed or zero elapsed time produces zero relative movement. |
| 06 | Sweep b, V and τ with a mix of accelerations. Set delayed readings then restore simultaneity. | Round trip to the original event succeeds. Simultaneous length stays 12 m. Probe acceleration agrees. |
| 07 | Generate at least 1,000 seeded sequences of up to six operations. Compare sequential events with matrix products and compose both inverses. | Identity, associativity, orthogonality and invariants pass. Include both commuting and noncommuting examples. |
| 08 | Exercise each track, endpoint secants, forward and backward samples, zero velocity, reversal and uniform circular motion. | Derivatives, component integrals and speed integrals match the analytic answers. No division by zero. |
| 09 | Exercise all seven experiments. Vary masses, rotate and boost the pair, and compare both pendulum clocks. | Momentum conserved for isolated pairs. Finite contact force vanishes at separation. No sub-ground projectile frames. Exact and approximate pendulum errors stay distinct. |
| 10 | Exercise all five systems at stationary, regular and near-critical states where available. Run the cloud forward and back, including the pendulum seam. | No false crossings. Correctly classified equilibria and turns. Inverse and composition checks report actual discrepancies. |

For conservative systems sample the full displayed time interval. Seek a normalised maximum energy error below 10⁻⁶, using |E(t) − E(0)| divided by max(1 J, |E(0)|). For well-conditioned states target a forward/inverse error below 10⁻⁵ of the displayed axis scale. Treat sensitivity near a separatrix explicitly. Independently verify topology and the correct branch of motion. A small energy error alone cannot prove that no unphysical transition occurred.

## Browser acceptance checklist

- [ ] Start with a new tab and an empty browser cache. Disconnect networking and open the release from disk. Repeat over a local HTTP server under a nested project path. Every experiment works in both cases.
- [ ] Check all ten fragment links, previous and next buttons, touch navigation, keyboard navigation and return to a previously paused scene. Only one simulation clock may run. Test rapid switching and the background-tab pause.
- [ ] Test desktop at 1440 × 900, tablet at 820 × 1180, phone at 390 × 844 and landscape phone. Check 200% zoom, narrow controls, long measurements, minus signs, degree symbols, Greek letters and superscripts. No labels or controls may disappear off the page. Inspect enlarged diagrams as well.
- [ ] Exercise the complete UI in Chromium, Firefox and WebKit where available. Inspect the console for exceptions and undefined values. Test sliders, selectors, drag, keyboard equivalents, replay, reset and feedback. Review default, midpoint, endpoint and extreme parameter renders.
- [ ] Ask and answer a prediction on every tab. Try an incorrect response first, then retry correctly. Verify that achievement is recorded once, that resets do not duplicate it and that an incorrect trial cannot erase a completed check.
- [ ] For each plotted quantity compare the displayed value with the mathematical state at the same time. Check that annotations do not collide and that visually overlapping objects remain distinguishable. Verify the chart units and sign conventions.
- [ ] Compare behaviour under different frame rates and after pausing. The path and measurements at a given simulated time must agree. Run a prolonged playback and check that pose histories, points and animation callbacks do not accumulate without bound.
- [ ] Verify every experiment has usable instructions, at least one question with explanatory feedback and a pertinent fact. State exactly which tests ran and which remain unverified.

## Teaching sequence and source notes

A useful first classroom pass is a sequence of predictions. Ask students to draw a creature’s signal, build a three-right-angle triangle, and swim the frog to a mark. Next let them change the observer and undo a transformation. Finally ask them to explain a trolley reversal, predict a spring’s next state and use a phase diagram to justify whether a particle can escape. In a second pass, hide one reading and ask the class to reconstruct it from the others.

The core examples and figure numbers follow the supplied *Classical Physics I* lecture notes. The questions, additional models and game rules are design proposals. Use these references when checking implementation details.

- [Selected course notes on the fourth dimension, Union College](https://www.math.union.edu/~dpvc/math/4D/welcome.html) for cross-sections and dimensional analogy.
- [Spherical Geometry, Harvey Mudd College](https://math.hmc.edu/funfacts/spherical-geometry/) and [Stony Brook lecture notes on spherical geometry](https://www.math.stonybrook.edu/~cschnell/mae501/notes-apr10.pdf) for spherical geodesics, antipodes and angle sums.
- [Poincaré Hyperbolic Disk, MathWorld](https://mathworld.wolfram.com/PoincareHyperbolicDisk.html) and [University of Manchester hyperbolic geometry notes](https://personalpages.manchester.ac.uk/staff/Charles.Walkden/hyperbolic-geometry/hyperbolic_geometry.pdf) for geodesics and limiting rays.
- [Galilean relativity, Michael Fowler, University of Virginia](https://galileoandeinstein.phys.virginia.edu/7010/CM_04_HamiltonsPrinciple.html) for the enclosed ship experiment. See also V. I. Arnold, *Mathematical Methods of Classical Mechanics*, 2nd edition, chapters 1 and 2, for Galilean space, Newton’s equations, one-dimensional motion and phase flow.
- [OpenStax University Physics Volume 1, Projectile Motion](https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion) for the vertical and horizontal components of an ideal launch.
- [GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) for the repository entry file and release options.
