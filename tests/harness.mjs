// Load the same kernels as the standalone build, with an inert canvas for model tests.
import { modelSource as code } from '../src/bundle.mjs';
const noop = () => {};
function canvasContext() {
  return new Proxy(
    {
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      measureText: (t) => ({ width: String(t).length * 8 }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
    },
    { get: (o, k) => o[k] ?? noop },
  );
}
const document = {
  createElement: () => ({ getContext: canvasContext, style: {}, append: noop, addEventListener: noop }),
};
const models = new Function(
  'document',
  code + '\nreturn {labs,galMotion,galGroup,galOp,dynamics910,diagramLabels}',
)(document);
export const globalValue = (name) => models[name];
export function labUI(id) {
  const s = {},
    controls = {},
    buttons = {};
  const register = (k, v) => {
    s[k] = v;
    return (controls[k] = { value: v, style: {}, hidden: false });
  };
  const ui = {
    s,
    ctx: canvasContext(),
    id,
    playing: false,
    playable: true,
    buttons,
    controls,
    set(k, v) {
      s[k] = v;
      if (controls[k]) controls[k].value = v;
    },
    range: (k, l, min, max, step, v) => Object.assign(register(k, v), { min, max, step }),
    select: (k, l, choices, v) => Object.assign(register(k, v), { options: choices.map(() => ({})) }),
    check: (k, l, v) => register(k, v),
    button: (name, fn) => (buttons[name] = { onclick: fn }),
    show: (k, v) => {
      if (controls[k]) controls[k].hidden = !v;
    },
    quiz: noop,
    note(t) {
      ui.explain = t;
    },
    stats(data) {
      ui.data = data;
    },
  };
  ui.module = globalValue('labs')[id](ui);
  return ui;
}
