// Remote judgement: mark → technician walks to the remote PC → PASS/FAIL enabled → decide; defect magazine path.
const { chromium } = require('playwright'); const path = require('path'); const ROOT = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 820 } });
  await p.addInitScript(() => { window.__step = 0; try { localStorage.setItem('smt-quality', 'high'); localStorage.setItem('smt-side', 'min'); } catch (e) {} });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.join(ROOT, process.env.PAGE || 'index.html'));
  await p.waitForFunction(() => window.__sim && (window.__sim.ready === undefined || window.__sim.ready), null, { timeout: 60000 });
  await p.evaluate(() => { const S = __sim.SET; S.active = true; S.side = 'TOP'; S.prog = 'Program 2'; S.magW = 175; S.pitch = 4; S.cap = 3; S.mags = 2; __sim.rebuild(); __sim.start(); });
  for (let n = 0; n < 4; n++) {
    const r = await p.evaluate(() => { for (let i = 0; i < 6000 && !(__sim.LINE[3].canMark && __sim.LINE[3].cur && !__sim.LINE[3].cur.judged); i++) __sim.ff(.05); __sim.markPanel();
      const a = { held: __sim.hold, ready0: __sim.judgeReady, passDisabled: document.getElementById('jPass').disabled, wait: document.getElementById('jWait').textContent.slice(0, 40) };
      let w = 0; while (!__sim.judgeReady && w < 2000) { __sim.ff(.05); w++; } a.walkS = (w * .05).toFixed(1); a.ready = __sim.judgeReady; a.passDisabled2 = document.getElementById('jPass').disabled; a.tech = __sim.people[1];
      document.getElementById('jFail').click(); a.after = __sim.hold; return a; });
    console.log('judgement', n + 1, JSON.stringify(r));
  }
  await p.evaluate(() => __sim.ff(900));
  console.log(JSON.stringify(await p.evaluate(() => ({ state: __sim.state, cnt: __sim.CNT, unl: [0, 1, 2].map(i => __sim.magCount(i)).join('/'), racks: __sim.racks, people: __sim.people, hq: __sim.HQ }))));
  await p.evaluate(() => __sim.ff(300));
  console.log(JSON.stringify(await p.evaluate(() => ({ state: __sim.state, racks: __sim.racks, people: __sim.people }))));
  console.log(errs.slice(0, 3).join('\n')); await b.close();
})();
