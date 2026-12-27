// Run from project root with Playwright in NODE_PATH. Uses only the local build and a temporary profile.
const openGame = require('./check.cjs');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const began = Date.now();
  const {browser, page:p}=await openGame(1600,900);
  const errors=[], untranslated=[], overlaps=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(2400);
  const click = selector => p.click(selector);
  const lang = () => p.evaluate(()=>document.documentElement.lang);
  const ready = () => p.waitForFunction(()=>typeof init!=='undefined' && init && document.querySelector('#loader').hidden, null,{timeout:5800});
  const identity=async()=>{
    assert.equal(await p.title(),'Whitewatch');
    assert.equal(await p.textContent('h1'),'Whitewatch');
    assert.equal(await p.textContent('#loader b'),'Whitewatch');
    assert.ok((await p.evaluate(()=>document.getElementById('brand').getBoundingClientRect().right <= document.getElementById('fund').getBoundingClientRect().left)));
  };
  const english = async (context, image=false) => {
    const result = await p.evaluate(() => {
      const bad=[],overflow=[],han=/\p{Script=Han}/u;
      if(han.test(document.title)) bad.push(['title', document.title]);
      for(const el of document.body.querySelectorAll('*')) {
        // The switch itself may legitimately show 中文, the destination language.
        if(el.closest('#lang,svg,script,style') || !el.getClientRects().length || getComputedStyle(el).visibility==='hidden') continue;
        const label=el.id || el.className || el.nodeName;
        const copy=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();
        for(const txt of [copy,el.title,el.getAttribute('aria-label'),el.getAttribute('alt'),el.getAttribute('data-t')]) {
          if(txt&&han.test(txt)) bad.push([label,txt]);
        }
        if(el.matches('.nm, .tiny, #wave, #count, #next, #chapter, #coach, #modTitle, .wideBtn, #go b, .entry span, .entry b')&&el.clientWidth&&el.scrollWidth>el.clientWidth+2) overflow.push([label,el.scrollWidth,el.clientWidth]);
      }
      const rects = ['brand','fund','wavewrap','rush','book','speed','sound','full','pause','lang'].map(id=>[id,document.getElementById(id).getBoundingClientRect()]).filter(([,r])=>r.width && r.height);
      for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
        const [a,r]=rects[i], [b,s]=rects[j];
        const w=Math.min(r.right,s.right)-Math.max(r.left,s.left), h=Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top);
        if(w>3&&h>3)overflow.push([a,b,Math.round(w),Math.round(h)]);
      }
      return {bad,overflow,locale:document.documentElement.lang};
    });
    assert.equal(result.locale,'en',context);
    if(result.bad.length) untranslated.push([context,result.bad]);
    if(result.overflow.length) overlaps.push([context,result.overflow]);
    if(image && process.env.SCREENSHOTS) await p.screenshot({path:path.join(__dirname,'en-'+context+'.png')});
  };
  const toggle = async (to, keyboard=false)=>{
    if(keyboard)await p.keyboard.press('l');
    else await click('#lang');
    assert.equal(await lang(),to);await identity();
  };
  const state=()=>p.evaluate(()=>[game.stage,game.dew,game.plants.length,game.phase,held,mode,!!game.rush,game.time,rate]);
  try {
    if (process.argv.includes('--pages')) {
      // Exercise project-relative URLs at a subpath, with external requests still blocked.
      const base = 'https://example.test/Whitewatch/';
      await p.route(base + '**', async route => {
        const name = route.request().url().slice(base.length) || 'index.html';
        if (!/^(index\.html|engine\.js|game\.js|assets\/[a-z-]+\.webp)$/.test(name)) {
          return route.abort();
        }
        return route.fulfill({path:path.resolve(__dirname,'../dist/pages',name)});
      });
      await p.goto(base);
    } else {
      await p.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    }
    await ready();
    assert.equal(await lang(),'en');await identity();
    assert.equal(await p.locator('#muster').count(),0);
    assert.equal(await p.innerText('#lang'),'中文');
    await toggle('zh-CN');assert.equal(await p.innerText('#go b'),'开战');await toggle('en');
    await english('hud',true);
    await p.reload();await ready();await english('saved');
    await click('.card[data-k="0"]');
    const armed=await state();assert.equal(armed[4],0);
    await toggle('zh-CN',true);assert.deepEqual(await state(),armed);
    await toggle('en');assert.deepEqual(await state(),armed);
    await p.mouse.click(435,310);
    assert.equal((await state())[1],150);
    await click('#book');await english('guide',true);
    await click('[data-a=tab1]');
    const text=await p.innerText('#paper');
    await toggle('zh-CN');assert.match(await p.innerText('#paper'),/兽人/);
    await toggle('en',true);
    assert.equal(await p.innerText('#paper'),text);
    await english('enemies',true);
    await click('[data-a=tab2]');await english('heroes',true);
    await click('.close');await click('#go');
    await click('#speed');await p.keyboard.press('1');
    const live=await state();
    await toggle('zh-CN');await toggle('en',true);
    const continued=await state();
    assert.equal(live[3],'play');assert.equal(live[4],0);
    assert.deepEqual(continued.slice(0,7),live.slice(0,7));
    assert.ok(continued[7]>=live[7] && continued[7]>0);assert.equal(continued[8],2);
    await english('battle');
    await click('#pause');const paused=await state();
    await toggle('zh-CN');await toggle('en');
    assert.deepEqual(await state(),paused);await english('pause',true);
    await click('[data-a=restart]');await click('#rush');
    assert.equal((await state())[6],true);await english('boss',true);
    await click('#go');await p.evaluate(()=>{game.kills=12});
    await p.keyboard.press('q');await p.waitForTimeout(170);
    assert.ok(await p.evaluate(()=>game.heroUsed[0]));await english('hero',true);
    await toggle('zh-CN',true);await toggle('en',true);await english('midhero');
    await p.evaluate(()=>{
      game.hearts=1;game._frost=0;
      const b=game.bugs.find(b=>b.kind===8);b.atGate=true;b.x=.05;b.cool=.04;b.frozen=0;
    });
    await p.waitForFunction(()=>mode==='lose');
    await toggle('zh-CN');await toggle('en');
    assert.equal((await state())[5],'lose');await english('lose',true);
    await click('[data-a=normal]');
    await p.evaluate(()=>{reset(2);start();game.bugs=[];game._cursor=game._orders.length;game.kills=76;});
    await p.waitForFunction(()=>mode==='win');await toggle('zh-CN',true);await toggle('en');
    assert.equal((await state())[5],'win');await english('win',true);
    await click('[data-a=next]');assert.equal((await state())[0],3);
    await p.setViewportSize({width:844,height:390});await p.waitForTimeout(80);await english('mobile',true);
    await toggle('zh-CN');await p.reload();await ready();assert.equal(await lang(),'zh-CN');await identity();
    console.log('Locale QA',JSON.stringify({seconds:(Date.now()-began)/1000,untranslated,overlaps,errors}));
    assert.deepEqual(overlaps,[]);assert.deepEqual(errors,[]);assert.deepEqual(untranslated,[]);
    assert.equal(await p.evaluate(()=>unlocked),3);
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
