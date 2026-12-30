// End-to-end acceptance against the actual release. No development server or app hooks.
import { chromium, firefox, webkit } from 'playwright';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const file = new URL('../index.html', import.meta.url);
const html = readFileSync(file);
const server = createServer((req, res) => {
  if (req.url != '/course/TPSS/index.html') {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(html);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const http = 'http://127.0.0.1:' + server.address().port + '/course/TPSS/index.html';
const answer = [0, 2, 0, 0, 1, 1, 0, 1, 0, 1, 1];
const captures = process.env.CAPTURES;
if (captures) mkdirSync(captures, { recursive: true });
const modes = [
  ...[0, 1, 2].flatMap((dim) => [0, 1, 2].map((kind) => [1, { dim, kind }])),
  ...[0, 1, 2].flatMap((model) => [0, 1, 2].map((mode) => [2, { model, mode }])),
  ...[0, 1, 2].map((mission) => [3, { mission }]),
  ...[0, 1, 2].map((mode) => [4, { mode }]),
  ...[0, 1, 2, 3].map((mode) => [5, { mode }]),
  [6, {}],
  ...[0, 1, 2, 3, 4, 5].map((scene) => [7, { scene }]),
  ...[0, 1, 2, 3].map((mode) => [8, { mode }]),
  ...[0, 1, 2, 3, 4, 5, 6].map((mode) => [9, { mode }]),
  ...[0, 1, 2, 3, 4].map((mode) => [10, { mode }]),
];
const S = (k) => '#controls [data-key="' + k + '"]';
const click = (p, name) => p.getByRole('button', { name, exact: true }).click();
const select = (p, k, i) => p.selectOption(S(k), String(i));
const range = (p, k, v) =>
  p.locator(S(k)).evaluate((el, v) => {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, v);
const tab = (p, id) => p.click('#tab' + id);
const state = (p) => p.evaluate(() => ({ ...active.s }));
async function drag(p, x, y, X, Y) {
  const canvas = p.locator('canvas');
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  // Send the same whole CSS pixels in engines with different mouse rounding.
  const pixelX = (a) => Math.round(box.x + (a * box.width) / 800);
  const pixelY = (b) => Math.round(box.y + (b * box.height) / 480);
  const move = (a, b, n = 1) =>
    p.mouse.move(pixelX(a), pixelY(b), { steps: n });
  await move(x, y);
  await p.mouse.down();
  await move(X, Y, 5);
  await p.mouse.up();
  return ((pixelX(X) - box.x) * 800) / box.width;
}
function checkErrors(p, errors) {
  p.on('pageerror', (e) => errors.push(e.stack));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  p.on('request', (req) => {
    if (!req.url().startsWith(file.href) && !req.url().startsWith(http) && !req.url().startsWith('data:'))
      errors.push(req.url());
  });
  p.setDefaultTimeout(5000);
}
async function load(browser, url, errors, options = {}) {
  const fromDisk = url.startsWith('file:');
  const webkit = browser.browserType().name() === 'webkit';
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    offline: fromDisk && !webkit,
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
    ...options,
  });
  checkErrors(p, errors);
  // WebKit's offline emulation blocks even file: navigations. Deny network
  // requests before loading the file, keeping the request assertions in place.
  if (fromDisk && webkit) {
    await p.context().route(/^https?:/i, (route) => route.abort('internetdisconnected'));
    await p.context().routeWebSocket(/^wss?:/i, (socket) => socket.close());
  }
  await p.goto(url);
  assert.equal(await p.locator('[role=tab]').count(), 10);
  assert.equal(await p.evaluate(() => active.playing), false);
  return p;
}
async function predictions(p, url) {
  for (let id = 1; id <= 10; id++) {
    await p.goto(url + '#lab-' + id);
    await p.waitForFunction((i) => current === i, id);
    assert.equal(await p.getAttribute('#tab' + id, 'aria-selected'), 'true');
    assert.equal(await p.getAttribute('#main', 'aria-labelledby'), 'tab' + id);
    const choices = p.locator('.quiz button'),
      wrong = (answer[id] + 1) % 3;
    await choices.nth(wrong).click();
    assert.match(await p.innerText('.feedback'), /Try again/);
    assert.equal(await p.evaluate(() => solved.size), id - 1);
    await choices.nth(answer[id]).click();
    assert.match(await p.innerText('.feedback'), /^Correct\. .{10,}/);
    await choices.nth(wrong).click();
    assert.equal(await p.evaluate(() => solved.size), id);
    await p.click('#reset');
    await choices.nth(answer[id]).click();
    assert.equal(await p.locator('.tab.solved').count(), id);
  }
  await p.click('#prev');
  assert.equal(await p.evaluate(() => current), 9);
  await p.click('#next');
  assert.equal(await p.evaluate(() => current), 10);
  await p.focus('#tab10');
  await p.keyboard.press('Home');
  await p.keyboard.press('ArrowRight');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'tab2');
  await p.keyboard.press('End');
  assert.equal(await p.evaluate(() => current), 10);
  await p.click('#help');
  assert.ok(await p.locator('dialog').isVisible());
  await p.keyboard.press('Escape');
  await tab(p, 8);
  await p.focus(S('t'));
  await p.keyboard.press('ArrowRight');
  assert.equal((await state(p)).t, 2.01);
  await p.click('#play');
  await p.waitForFunction(() => active.s.t > 2.02);
  await p.click('#play');
  const pause = await state(p);
  await p.waitForTimeout(120);
  assert.deepEqual(await state(p), pause);
  await tab(p, 6);
  await p.click('#play');
  await p.waitForFunction(() => active.s.t > 2);
  await tab(p, 8);
  assert.deepEqual(await state(p), pause);
  assert.equal(await p.evaluate(() => Object.values(panels).filter((a) => a.playing).length), 0);
  await p.evaluate(() => {
    for (let i = 0; i < 90; i++) {
      openTab(1 + (i % 10), false);
      if (!$('#play').hidden) $('#play').click();
    }
  });
  assert.equal(await p.evaluate(() => Object.values(panels).filter((a) => a.playing).length), 1);
  // Simulate the browser's visibility event in headless engines that never hide pages.
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
  });
  assert.equal(await p.evaluate(() => active.playing || pending !== 0), false);
  console.log(
    '10 deep links and predictions, scoring, reset, keyboard, help, pause, 90 switches and visibility event passed',
  );
}
async function missions(p) {
  await tab(p, 1);
  await drag(p, 597, 173, 625, 180);
  assert.ok((await state(p)).probe);
  await range(p, 'extra', 1.51);
  assert.match(await p.innerText('.stats'), /Empty/i);
  await tab(p, 2);
  await drag(p, 163, 266, 105, 250);
  assert.ok((await state(p)).px < -0.5);
  await click(p, 'Three right angles');
  assert.match(await p.innerText('.stats'), /270/);
  await click(p, 'Test 150°');
  assert.match(await p.textContent('#diagramText'), /0\.693/);
  await select(p, 'model', 1);
  await p.check(S('limit'));
  assert.match(await p.textContent('#diagramText'), /43\.6/);
  await tab(p, 3);
  await range(p, 'pos', 100);
  assert.match(await p.innerText('.stats'), /50\.0 m/);
  await select(p, 'mission', 1);
  await range(p, 'angle', 48.6);
  await click(p, 'Check landing');
  assert.match(await p.innerText('#note'), /Goal reached/);
  await range(p, 'w', 2.5);
  assert.match(await p.innerText('#note'), /reach|impossible/i);
  await select(p, 'mission', 2);
  await p.click('#reset');
  await drag(p, 272, 90, 272, 90);
  assert.equal((await state(p)).goal, 15);
  await tab(p, 4);
  const clockX = await drag(p, 80, 444, 402, 444);
  assert.equal((await state(p)).prog, Math.round(((clockX - 80) * 1000) / 644) / 10);
  await range(p, 'prog', 50);
  assert.equal((await state(p)).prog, 50);
  await click(p, 'Zero both clocks');
  assert.equal((await state(p)).station, 0);
  await click(p, 'Replay events');
  await p.waitForFunction(() => active.s.prog > 0);
  await p.click('#play');
  await tab(p, 5);
  await drag(p, 635, 316, 660, 316);
  assert.ok((await state(p)).cup > 0);
  await select(p, 'mode', 2);
  await drag(p, 635, 227, 683, 227);
  assert.equal((await state(p)).target, 1);
  await click(p, 'Mystery trial');
  assert.equal((await state(p)).hide, true);
  assert.equal(await p.isVisible(S('mode')), false);
  await p.uncheck(S('hide'));
  assert.ok(await p.isVisible(S('mode')));
  await tab(p, 6);
  await p.click('#reset');
  await click(p, 'Delay front 0.5 s');
  assert.match(await p.innerText('.stats'), /17\.00 m/);
  await click(p, 'Synchronise marks');
  assert.match(await p.innerText('.stats'), /12\.00 m/);
  await tab(p, 7);
  await select(p, 'scene', 1);
  for (const [op, n] of [
    [0, -2],
    [2, -4],
    [1, -3],
  ]) {
    await select(p, 'op', op);
    await range(p, 'n', n);
    await click(p, 'Add move');
  }
  assert.match(await p.innerText('#note'), /Identity reached/);
  for (const name of ['Invert sequence', 'Swap first two', 'Remove last', 'Clear']) await click(p, name);
  await tab(p, 8);
  await select(p, 'mode', 1);
  const graphX = await drag(p, 410, 200, 589, 200);
  assert.equal((await state(p)).t, Math.round(((graphX - 409) * 100) / 90) / 100);
  await click(p, 'At 2 s');
  assert.equal((await state(p)).t, 2);
  await click(p, 'At 4 s');
  await range(p, 'n', 17);
  assert.match(await p.innerText('#note'), /Both errors/);
  await select(p, 'mode', 2);
  await click(p, 'Pin at top');
  assert.ok(Math.abs((await state(p)).t - Math.PI / 10) < 1e-10);
  await tab(p, 9);
  await range(p, 'vx', 9);
  await click(p, 'End of run');
  assert.match(await p.innerText('.stats'), /18\.00 m/);
  await select(p, 'mode', 5);
  await drag(p, 584, 150, 386, 150);
  assert.ok((await state(p)).x < 0);
  await select(p, 'mode', 6);
  await drag(p, 300, 155, 231, 179);
  assert.equal((await state(p)).a, 0);
  await tab(p, 10);
  await p.click('#reset');
  await drag(p, 252, 225, 343, 192);
  assert.equal((await state(p)).springStart, 'manual');
  await drag(p, 612, 190, 612, 150);
  assert.match(await p.innerText('#note'), /Launch at/);
  await p.click('#reset');
  await click(p, '+Δt');
  assert.match(await p.innerText('.stats'), /[−-]1\.000 m/);
  await click(p, 'Two steps from 0');
  await click(p, 'Apply inverse');
  assert.equal((await state(p)).springTime, 0);
  await select(p, 'mode', 2);
  await select(p, 'barrier', 2);
  assert.equal((await state(p)).pendV, 2 * Math.sqrt(9.81));
  await p.check(S('back'));
  await p.click('#tick');
  assert.ok((await state(p)).pendTime < 0);
  console.log('Worked missions, presets, replay and direct manipulation passed');
}
async function suite(name, engine) {
  const errors = [];
  const browser = await engine.launch({
    executablePath: name === 'chromium' ? process.env.CHROMIUM_PATH : undefined,
    headless: true,
  });
  try {
    console.log(name, browser.version());
    for (const url of [file.href, http]) {
      const p = await load(browser, url, errors);
      console.log(url);
      await predictions(p, url);
      await p.reload();
      await tab(p, 1);
      await missions(p);
      await p.reload();
      await sweep(p, url === file.href);
      if (url === http && name === 'chromium') {
        // A reload delivers the browser's native hidden event even in headless mode.
        await p.evaluate(() => {
          openTab(8);
          $('#play').click();
          document.addEventListener('visibilitychange', (event) => {
            if (document.hidden)
              sessionStorage.setItem(
                'hidden-pause',
                JSON.stringify([event.isTrusted, active.playing, pending]),
              );
          });
        });
        await p.reload();
        assert.deepEqual(await p.evaluate(() => JSON.parse(sessionStorage.getItem('hidden-pause'))), [
          true,
          false,
          0,
        ]);
        console.log('Native visibility event stopped the animation clock');
      }
      await p.close();
      assert.deepEqual(errors, []);
    }
    await responsive(browser, errors);
    await playback(browser, errors);
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(errors);
    throw e;
  } finally {
    await browser.close();
  }
}
try {
  for (const name of (process.env.BROWSERS || 'chromium').split(','))
    await suite(name, { chromium, firefox, webkit }[name]);
} finally {
  server.close();
}

// Execute actual change/input/click handlers for every branch. Compare DOM numbers,
// including units and rounding, with the state used to draw that instant.
async function sweep(p, record) {
  let count = 0,
    reads = 0;
  for (const [id, options] of modes) {
    const result = await p.evaluate(
      ({ id, options, save }) => {
        const shots = {},
          warnings = [];
        let count = 0,
          reads = 0;
        const error = (msg) => {
          throw Error(JSON.stringify({ id, options, msg, state: active.s }));
        };
        const control = (k) => document.querySelector('#controls [data-key="' + k + '"]');
        function change(k, v) {
          const e = control(k);
          if (e.type === 'checkbox') e.checked = v;
          else e.value = String(v);
          e.dispatchEvent(new Event(e.type === 'range' ? 'input' : 'change', { bubbles: true }));
        }
        openTab(id);
        for (const [k, v] of Object.entries(options)) change(k, v);
        const s = active.s,
          m = active.module;
        const reset = () => {
          document.querySelector('#reset').click();
          for (const [k, v] of Object.entries(options))
            if (+control(k).value !== v) error('Reset changed ' + k);
        };
        reset();
        const old = ctx.fillText,
          labels = [];
        let recording = false;
        ctx.fillText = function (t, x, y, ...a) {
          if (!recording) return old.call(this, t, x, y, ...a);
          const w = this.measureText(t).width;
          const l = x - (this.textAlign === 'center' ? w / 2 : this.textAlign === 'right' ? w : 0);
          if (l < -0.1 || l + w > 800.1 || y < 5 || y > 475) warnings.push(['edge', t, l, y]);
          for (const [L, Y, R, T] of labels)
            if (Math.abs(Y - y) < 10 && Math.min(R, l + w) > Math.max(L, l) + 2)
              warnings.push(['overlap', T, t, y]);
          labels.push([l, y, l + w, t]);
          old.call(this, t, x, y, ...a);
        };
        function verify(tag) {
          count++;
          labels.length = 0;
          recording = true;
          render();
          recording = false;
          const text = document.querySelector('.body').textContent;
          if (/NaN|undefined|Infinity|null/.test(text)) error('invalid reading');
          for (const q of [
            '#why',
            '#fact',
            '#trial summary',
            '#trial p',
            '#note',
            '.quiz p',
            '.quiz button',
            '#diagramText',
            '.stats',
          ])
            if (!document.querySelector(q)?.textContent) error('empty ' + q);
          const values = [...document.querySelectorAll('.stat strong')].map((el) => el.textContent);
          const close = (i, val, n = 2) => {
            const got = parseFloat(values[i].replace('−', '-'));
            if (!(Math.abs(got - val) <= 0.5 * 10 ** -n + 1e-10)) error({ i, got, val, tag, values });
            reads++;
          };
          if (id === 1) {
            const q = m.model();
            if (!q.empty) close(2, q.r);
          } else if (id === 2) {
            if (s.mode === 1 && values[3] !== '—') close(3, (m.triangle().total * 180) / Math.PI, 1);
            if (s.mode === 2) close(1, (m.parallel().a * 180) / Math.PI, 1);
          } else if (id === 3) {
            const a = m.model();
            close(0, a.elapsed);
            close(2, a.bankDistance, 1);
            close(3, a.waterDistance, 1);
          } else if (id === 4) {
            const a = galMotion.records(s);
            if (s.prog === 100) {
              close(0, a.dt);
              close(1, a.dx);
              close(2, a.dxPrime);
            }
            close(3, s.station - s.watch);
          } else if (id === 5) {
            if (s.mode === 'drop') {
              const a = galMotion.drop(s);
              close(values.length - 1, a.remaining, 3);
              if (!s.hide) close(0, a.advance);
            } else {
              const a = galMotion.disc(s, s.p / 100);
              close(+!s.hide, a.a);
              close(1 + !s.hide, a.b);
              if (!s.hide) close(3, (a.angle * 180) / Math.PI, 1);
            }
          } else if (id === 6) {
            const { prime, separation } = galMotion.probe(s);
            [prime.x, prime.v, prime.a, separation].forEach((v, i) => close(i, v));
          } else if (id === 7) {
            if (!values.includes('Verified')) error('matrix inverse');
            reads++;
          } else if (id === 8) {
            const a = m.model();
            [a.dist, a.dx, a.sec, a.v].forEach((v, i) => close(i, v));
          } else if (id === 9) {
            const { state: q, t, orbit } = m.snapshot();
            switch (s.mode) {
              case 'coast':
                close(0, q[0]);
                close(3, s.m * q[1]);
                break;
              case 'shot':
                close(0, q.x);
                close(1, q.y);
                close(2, q.vx);
                close(3, q.vy);
                break;
              case 'drop':
                close(0, q.y);
                close(1, Math.abs(q.vy));
                close(2, s.m * 9.81 * q.y);
                close(3, 2 * s.m * 9.81 * q.y);
                break;
              case 'hooke':
                close(0, q[0]);
                close(1, q[1]);
                close(2, (-s.k * q[0]) / s.m);
                close(3, orbit.period, 3);
                break;
              case 'push':
                close(0, q.f);
                close(1, -q.f / s.m1);
                close(2, q.f / s.m2);
                close(3, (s.m1 + s.m2) * s.boost);
                break;
              case 'pair':
                close(0, q.d);
                close(1, q.v);
                close(2, 8 * q.q);
                close(3, (s.m1 + s.m2) * s.boost);
                break;
              case 'pend':
                close(0, (q[0] * 180) / Math.PI, 1);
                close(1, q[1]);
                close(2, -9.81 * Math.sin(q[0]));
                close(3, (orbit.linear.state(t)[0] * 180) / Math.PI, 1);
                break;
            }
          } else if (id === 10) {
            const {
              M,
              state: [x, v],
            } = m.snapshot();
            [x, v, M.acc(x), M.h].forEach((v, i) => close(i, v, 3));
          }
          if (save && tag) shots[tag] = board.toDataURL('image/png').split(',')[1];
        }
        try {
          verify('initial');
          const choices = Array.from(document.querySelectorAll('.quiz button'));
          if (choices.length < 2) error('Prediction lacks choices');
          for (const b of choices) {
            b.click();
            if (b.classList.contains('right')) break;
          }
          if (!$('.quiz .right') || !$('.feedback').textContent.startsWith('Correct.'))
            error('Missing explanation');
          $('#trial summary').click();
          if (!$('#trial details').open || !$('#trial details p').textContent) error('Missing worked solution');
          $('#trial summary').click();
          reset();
          if (!$('#tick').hidden) {
            $('#tick').click();
            verify();
            reset();
          }
          for (const k of [...document.querySelectorAll('#controls select')].map((e) => e.dataset.key)) {
            if (k in options || !control(k).offsetWidth) continue;
            for (const item of control(k).options)
              if (!item.disabled && !item.hidden) {
                change(k, item.value);
                verify();
              }
            reset();
          }
          for (const e of document.querySelectorAll('#controls input[type=checkbox]')) {
            if (!e.offsetWidth) continue;
            const k = e.dataset.key,
              old = e.checked;
            change(k, !old);
            verify();
            change(k, old);
          }
          for (const [frac, name] of [
            [0, 'min'],
            [0.5, 'mid'],
            [1, 'max'],
          ]) {
            reset();
            for (const e of document.querySelectorAll('#controls input[type=range]')) {
              if (!e.offsetWidth) continue;
              change(e.dataset.key, +e.min + frac * (e.max - e.min));
              verify();
            }
            verify(name);
          }
          reset();
          if (id === 9)
            for (const b of active.extra.querySelectorAll('button'))
              if (!b.hidden) {
                b.click();
                verify();
              }
          if (id === 10)
            for (const b of active.extra.querySelectorAll('button'))
              if (!b.hidden) {
                b.click();
                verify();
              }
        } finally {
          ctx.fillText = old;
        }
        return { shots, count, reads, warnings: Array.from(new Set(warnings.map((w) => JSON.stringify(w)))) };
      },
      { id, options, save: !!captures && record },
    );
    count += result.count;
    reads += result.reads;
    const base = String(id).padStart(2, '0') + '-' + Object.values(options).join('');
    assert.deepEqual(result.warnings, [], base + ' canvas labels ' + result.warnings.slice(0, 8));
    for (const [tag, data] of Object.entries(result.shots))
      writeFileSync(captures + '/' + base + '-' + tag + '.png', Buffer.from(data, 'base64'));
  }
  console.log(modes.length, 'configurations,', count, 'render checks,', reads, 'model/readout comparisons');
}

async function responsive(browser, errors) {
  const p = await load(browser, file.href, errors, { hasTouch: true, deviceScaleFactor: 2 });
  for (const [width, height, zoom] of [
    [1440, 900, 1],
    [820, 1180, 1],
    [390, 844, 1],
    [844, 390, 1],
    [720, 450, 2],
    [320, 650, 1],
  ]) {
    // At browser zoom 200% a 1440 × 900 physical viewport reports 720 × 450 CSS pixels.
    await p.setViewportSize({ width, height });
    const problems = await p.evaluate((modes) => {
      const issues = [];
      for (const [i, options] of modes) {
        openTab(i, false);
        for (const [k, v] of Object.entries(options)) {
          const e = document.querySelector('#controls [data-key="' + k + '"]');
          e.value = v;
          e.dispatchEvent(new Event('change', { bubbles: true }));
        }
        for (const e of document.querySelectorAll('#controls input[type=range]')) {
          if (!e.offsetWidth) continue;
          e.value = e.min;
          e.dispatchEvent(new Event('input', { bubbles: true }));
        }
        for (const e of document.querySelectorAll(
          'main button,.ctrl,main select,main input,main output,.stat,.help,.brand,h1,summary',
        )) {
          if (!e.getClientRects().length) continue;
          const { left, right } = e.getBoundingClientRect();
          if (left < -0.1 || right > innerWidth + 0.1 || e.scrollWidth > e.clientWidth + 2)
            issues.push([
              i,
              options,
              e.tagName,
              e.textContent.slice(0, 30),
              left,
              right,
              e.scrollWidth,
              e.clientWidth,
            ]);
        }
        if (document.documentElement.scrollWidth > innerWidth) issues.push([i, 'page overflow']);
        $('#reset').click();
      }
      return issues;
    }, modes);
    assert.deepEqual(
      problems.slice(0, 6),
      [],
      width + 'px viewport, zoom ' + zoom + '× ' + JSON.stringify(problems.slice(0, 6)),
    );
    await p.locator('#tab1').tap();
    assert.equal(await p.evaluate(() => current), 1);
    await p.locator('#next').tap();
    assert.equal(await p.evaluate(() => current), 2);
    await p.locator('#prev').tap();
    await p.locator('.zoom').tap();
    assert.equal(await p.getAttribute('.zoom', 'aria-label'), 'Close enlarged diagram');
    assert.ok(await p.locator('.zoom').isVisible());
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await p.keyboard.press('Escape');
    assert.equal(await p.getAttribute('.zoom', 'aria-label'), 'Enlarge diagram');
    for (let i = 1; i <= 10; i++) {
      await p.evaluate((i) => {
        openTab(i, false);
        zoom(true);
      }, i);
      assert.ok(
        await p.evaluate(
          () =>
            board.clientWidth >= Math.min(800, window.innerWidth - 48) &&
            document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.locator('.zoom').tap();
    }
    console.log(width + ' × ' + height, zoom + '×', 'all modes, touch, expand and close passed');
  }
  await p.close();
}
async function playback(browser, errors) {
  const p = await load(browser, file.href, errors);
  const summary = await p.evaluate(() => {
    const frames = new Map();
    let idx = 0,
      peak = 0,
      steps = 0;
    window.requestAnimationFrame = (f) => {
      frames.set(++idx, f);
      peak = Math.max(peak, frames.size);
      return idx;
    };
    window.cancelAnimationFrame = (i) => frames.delete(i);
    const next = (t) => {
      const [key, f] = frames.entries().next().value;
      frames.delete(key);
      f(t);
    };
    // All moving labs. Compare a common replay instant at 25, 60 and 120 Hz.

    for (const id of [1, 3, 4, 5, 6, 8, 9, 10]) {
      openTab(id);
      const results = [];
      for (const hz of [25, 60, 120]) {
        $('#reset').click();
        $('#play').click();
        next(0);
        for (let frame = 1; frame <= Math.round(0.4 * hz); frame++) next((frame * 1000) / hz);
        $('#play').click();
        if (frames.size) throw Error('Paused frame remained scheduled');
        results.push(JSON.stringify(active.data));
      }
      if (new Set(results).size > 1) throw Error('Frame mismatch ' + id + ' ' + JSON.stringify(results));
      const before = document.querySelectorAll('*').length;
      for (let q = 0; q < 18000; q++) {
        active.module.step(1 / 60);
        steps++;
        if (q % 120 === 0) render();
      }
      const after = document.querySelectorAll('*').length;
      if (after > before + 8 || diagramLabels.length > 250 || frames.size > 1)
        throw Error('Unbounded growth ' + id);
    }
    openTab(6);
    $('#reset').click();
    $('#play').click();
    next(0);
    next(60000);
    if (Math.abs(active.s.t - 2.05) > 1e-9) throw Error('Long delay was not clamped');
    $('#play').click();
    if (peak !== 1 || frames.size !== 0) throw Error('Callback count mismatch');
    return { peak, steps, remaining: frames.size };
  });
  console.log('Playback at 25, 60 and 120 Hz, 60 s stall and five simulated minutes per moving lab', summary);
  await p.close();
}
