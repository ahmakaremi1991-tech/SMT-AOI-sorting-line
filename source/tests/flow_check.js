// Magazine flow with the handler and technician: START, loading, refills, unloader swaps, run complete.
// node source/tests/flow_check.js "<setup JS>" <sim seconds> [shot names...]
const { chromium } = require('playwright'); const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const [setup, simS] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 820 } });
  await p.addInitScript(() => { window.__step = 0; try { localStorage.setItem('smt-quality', 'high'); localStorage.setItem('smt-side', 'min'); } catch (e) {} });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.join(ROOT, process.env.PAGE || 'index.html'));
  await p.waitForFunction(() => window.__sim && (window.__sim.ready === undefined || window.__sim.ready), null, { timeout: 60000 });
  const st = () => p.evaluate(() => ({ t: Math.round(performance.now()), state: __sim.state, cnt: __sim.CNT.loaded + '/' + __sim.CNT.total + ' g' + __sim.CNT.good + ' b' + __sim.CNT.bad, loader: __sim.loaderMags(), unl: [0, 1, 2].map(i => __sim.magCount(i)).join('/'), racks: JSON.stringify(__sim.racks), hq: __sim.HQ.join(','), people: __sim.people.join(' | '), spare: __sim.spare }));
  await p.evaluate(s => { if (s) eval(s); }, setup || '');
  console.log('setup', JSON.stringify(await st()));
  await p.evaluate(() => __sim.start());
  const total = +simS || 600; let t = 0;
  while (t < total) { const step = Math.min(60, total - t); await p.evaluate(s => __sim.ff(s), step); t += step; console.log('t=' + t, JSON.stringify(await st())); if (await p.evaluate(() => __sim.state === 'st_done')) break; }
  console.log(errs.slice(0, 5).join('\n'));
  await b.close();
})();
