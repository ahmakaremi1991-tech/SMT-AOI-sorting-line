const { chromium } = require('playwright'); const path = require('path'); const ROOT = path.resolve(__dirname, '../..'); const OUT = path.join(ROOT, 'out/shots/r3');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.addInitScript(() => { window.__step = 0; try { localStorage.setItem('smt-quality', 'high'); localStorage.setItem('smt-side', 'min'); localStorage.removeItem('sort-min'); } catch (e) {} });
  await p.goto('file://' + path.join(ROOT, 'index.html')); await p.waitForFunction(() => window.__sim && __sim.ready, null, { timeout: 60000 });
  const shot = async (n, js, wait = 4000) => { await p.evaluate(js => { eval(js); __sim.endTween(); try { RenderGate.dirty = true; ShadowSched.force = true; } catch (e) {} }, js); await p.waitForTimeout(wait); await p.screenshot({ path: path.join(OUT, n + '.png') }); };
  await shot('1_overview', "__sim.start();__sim.ff(140);__sim.views.over()");
  await shot('2_aoi_insets', "for(let i=0;i<20000&&!(__sim.LINE[3].cur&&__sim.LINE[3].fovI>=7&&__sim.LINE[3].fx.moire>=0);i++)__sim.ff(.01);__sim.views.aoi()");
  await shot('3_room', "__sim.ff(1);for(let i=0;i<20000&&!(__sim.LINE[3].canMark&&__sim.LINE[3].cur&&!__sim.LINE[3].cur.judged);i++)__sim.ff(.05);__sim.markPanel();let w=0;while(!__sim.judgeReady&&w++<4000)__sim.ff(.02);document.getElementById('judge').classList.remove('show');__sim.views.room()");
  await shot('4_minimised', "document.getElementById('judge').classList.add('show');__sim.decide(true);['title','hud','inset','insetR'].forEach(id=>document.querySelector('#'+id+' .mini').click());__sim.views.over()");
  await b.close();
})();
