const { chromium } = require('playwright'); const path = require('path'); const ROOT = path.resolve(__dirname, '../..'); const OUT = path.join(ROOT, 'out/shots/pptx');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1500, height: 860 } });
  await p.addInitScript(() => { window.__step = 0; try { localStorage.setItem('smt-quality', 'high'); localStorage.setItem('smt-side', 'min'); } catch (e) {} });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + path.join(ROOT, 'index.html'));
  await p.waitForFunction(() => window.__sim && __sim.ready, null, { timeout: 60000 });
  const shot = async (n, js, wait = 3500) => { await p.evaluate(js => { eval(js); __sim.endTween(); try { RenderGate.dirty = true; ShadowSched.force = true; } catch (e) {} }, js); await p.waitForTimeout(wait); await p.screenshot({ path: path.join(OUT, n + '.png') }); console.log(n, JSON.stringify(await p.evaluate(() => __sim.people))); };
  const S = process.argv[2] || '';
  if (S) await p.evaluate(s => eval(s), S);
  await shot('1_ready', "__sim.views.over()");
  await shot('2_handler_carry', "__sim.start();let i=0;while(i++<4000&&!(__sim.people[0].includes('loading')&&HAND.carry))__sim.ff(.05);__sim.views.hand()");
  await shot('3_overview_run', "__sim.ff(120);__sim.views.over()");
  await shot('4_room_judge', "for(let i=0;i<6000&&!(__sim.LINE[3].canMark&&__sim.LINE[3].cur&&!__sim.LINE[3].cur.judged);i++)__sim.ff(.05);__sim.markPanel();let w=0;while(!__sim.judgeReady&&w++<2000)__sim.ff(.05);__sim.views.room()");
  await shot('5_modal', "0", 1500);
  await shot('6_loader', "__sim.decide(true);__sim.ff(5);__sim.views.loader()");
  await shot('7_racks', "__sim.ff(420);flyTo([-1200,2600,1200],[-1400,700,-2300]);");
  console.log(errs.slice(0, 3).join('\n')); await b.close();
})();
