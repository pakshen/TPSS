# Classical Physics I

Open [index.html](index.html) in a current browser. This single file includes the ten laboratories, diagrams, instruments, problems, and worked solutions. Copy it to a computer or USB drive to use it offline. Only the optional reading links need a connection.

## In class

Choose a numbered tab or open a link such as [the river crossing](index.html#lab-3) or [phase flow](index.html#lab-10). Ask for a prediction before running the experiment. Change one variable, then pause to explain a measurement. Open **Show the reasoning** after the class has tried the task.

| Lecture | Activities | Suggested investigation |
| --- | --- | --- |
| 1 | 01–03 · Dimensions, geometry and vectors | Compare opposite slice offsets. Build a spherical octant. Cross a 40 m river in the least time, then try to land directly opposite. |
| 2 | 04–07 · Observers and transformations | Reconcile the two clocks. Classify a hidden cabin trial. Correct a delayed length reading. Undo the three-move transformation. |
| 3 | 08–09 · Calculus and dynamics | Compare speed area with signed velocity area. Launch a projectile at the flag and retune a spring after doubling the mass. |
| 4 | 10 · Energy and phase flow | Compare a turning point with an equilibrium. Cross the double-well ridge. Reverse the flow of a cloud and inspect the reported error. |

- Switching activities pauses the clock and retains each tab’s state. Reset restores the selected experiment. A correct prediction gives one check per tab. Physical goals are assessed separately. Refreshing starts a new session.
- Use the arrow keys on a tab or slider. Home and End jump to the first or last tab. Draggable coordinates have controls. On a small screen, swipe the tab strip and use **Zoom** to inspect a diagram. Choose **Close** or press Escape to return. **Diagram in words** lists current labels and readings.
- All measurements use the simulated time, which can run at a different rate from playback. The mechanics bench stops falls at first contact. Phase-space gravity has no floor, so time can be reversed.

## GitHub Pages

The lowercase [index.html](index.html) in the project root is the portable release. The `gh-pages` branch contains only this file and an empty `.nojekyll` marker. All ten fragments, from `#lab-1` through `#lab-10`, work under a repository subpath.

To enable publication, open **Settings → Pages**. Choose **Deploy from a branch**, select **gh-pages** and **/ (root)**, then save. The check workflow has read-only repository access. For future releases, update the copy of `index.html` on `gh-pages` after the three browser checks pass.

## Editing and verification

Use Node.js 22 or later for development. Edit the page template, styles, shared code, and experiment modules in [src](src/). The build joins these local sources without any runtime imports. Regenerate the HTML before committing changes.

```sh
npm ci
npm run build
npm test
npx playwright install --with-deps chromium firefox webkit
BROWSERS=chromium,firefox,webkit npm run test:ui
```

The build and numeric suite also run without installing packages via `node build.mjs` and `node --test tests/*.test.mjs`. Playwright is a development dependency for browser tests. The UI suite defaults to Chromium. Set `CHROMIUM_PATH` to use a compatible local executable or `CAPTURES` to a directory for the render review set. Tests start and stop a temporary loopback server automatically.

See [verification results](VERIFICATION.md) for measured errors, coverage and environment limits.

## Sources

The supplied [implementation brief](Classical_Physics_I_Codex_Implementation.md) and TPSS companion HTML are the basis of this edition. They follow the four *Classical Physics I* lectures. The page credits the mathematical and physical references under **Model assumptions and further reading**. The build draws the apparatus, graphs and icons locally. No external images, fonts, analytics or student accounts are used.
