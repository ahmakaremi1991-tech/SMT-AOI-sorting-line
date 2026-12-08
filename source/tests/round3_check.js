// Technician stays in the room on bench ↔ PC trips; demo fill of Mag 3; layout distances; minimise buttons.
const { chromium } = require('playwright'); const path = require('path'); const ROOT = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1400, height: 820 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__step = 0; try { localStorage.setItem('smt-quality', 'high'); localStorage.removeItem('sort-min'); } catch (e) {} });
  await p.goto('file://' + path.join(ROOT, process.env.PAGE || 'index.html'));
  await p.waitForFunction(() => window.__sim && (window.__sim.ready === undefined || window.__sim.ready), null, { timeout: 60000 });
  console.log('layout', await p.evaluate(() => { const lineBack = Math.min(...MACH.map(m => m.z0 ?? -1093)), lineFront = 880;
    return JSON.stringify({ lineBack_to_racks: Math.round(-lineBack + RZ1), rowGap: (RZ1 - 450) - RZ2, groupGap: 600 - (-3600 + 6 * 430 + 60), line_to_room: ROOM.Z0 - lineFront, room: (ROOM.X1 - ROOM.X0) + ' × ' + (ROOM.Z1 - ROOM.Z0), otherLineZ: -7600 }); }));
  for (let n = 0; n < 3; n++) console.log('judgement', n + 1, await p.evaluate(n => { if (n === 0) __sim.start();
      for (let i = 0; i < 20000 && !(__sim.LINE[3].canMark && __sim.LINE[3].cur && !__sim.LINE[3].cur.judged); i++) __sim.ff(.05);
      __sim.ff(n * 3); for (let i = 0; i < 2000 && !(__sim.LINE[3].canMark && !__sim.LINE[3].cur.judged); i++) __sim.ff(.05);
      __sim.markPanel(); let out = 0, w = 0; while (!__sim.judgeReady && w++ < 4000) { __sim.ff(.02); if (!inRoom(TECH)) out++; }
      const walk = (w * .02).toFixed(1); document.getElementById('jFail').click(); let back = 0; for (let i = 0; i < 400; i++) { __sim.ff(.02); if (!inRoom(TECH)) back++; }
      return 'walk ' + walk + ' s · samples outside the room: ' + out + ' (to PC), ' + back + ' (back to bench)'; }, n));
  console.log('demo', await p.evaluate(() => { const before = __sim.magCount(2); document.getElementById('bDemo').click(); const a = 'Mag3 ' + before + ' → ' + __sim.magCount(2) + ' · demo button now disabled: ' + document.getElementById('bDemo').disabled;
      let t = 0; while (t < 900 && !(__sim.racks.room > 0)) { __sim.ff(1); t++; } return a + ' · reached analysis room after ' + t + ' s · racks ' + JSON.stringify(__sim.racks) + ' · counted bad ' + __sim.CNT.bad + ' (demo not counted)'; }));
  // minimise buttons
  console.log('minimise', await p.evaluate(() => { const r = []; for (const id of ['title', 'hud', 'inset', 'insetR']) { const el = document.getElementById(id), h0 = el.offsetHeight; el.querySelector('.mini').click(); r.push(id + ' ' + h0 + '→' + el.offsetHeight); } return r.join(' · ') + ' · inset rect after minimise: ' + JSON.stringify(SMT.rect('inset')); }));
  console.log('errors', errs.slice(0, 3).join(' | ') || 'none'); await b.close();
})();
