// node tests/simtest.cjs
const assert=require('node:assert/strict');
if(!globalThis.GardenSim) require('../src/sim.js');
const sim=(stage=1)=>new GardenSim(stage);
const checkBoard=g=>{
  assert(g.hearts>=0 && g.hearts<=3);
  assert(g.dew>=0 && Number.isInteger(g.dew));
  assert(g.progress>=0 && g.progress<=1);
  assert(g.wave>=0 && g.wave<=g.waves);
  const slots=new Set(), ids=new Set();
  for(const arr of [g.plants,g.bugs,g.shots,g.drops]) for(const unit of arr) {
    assert(!ids.has(unit.id)); ids.add(unit.id);
    assert(Number.isFinite(unit.x)&&unit.row>=0&&unit.row<5);
    if(!unit.target) assert(Number.isInteger(unit.row));
    if('vx' in unit) assert(Number.isFinite(unit.vx)&&Number.isFinite(unit.vrow)&&Number.isFinite(unit.angle));
    if('hp' in unit) assert(unit.hp>0 && unit.hp<=unit.maxHp);
    if('col' in unit) {
      const slot=8*unit.row+unit.col;
      assert(!slots.has(slot));slots.add(slot);
      assert.equal(unit.x,unit.col+.5);
    }
    for(const key of ['cool','kick','hit','bite','ttl','age','slow','frozen','walk','boost','fury','heal','aura'])
      if(key in unit) assert(Number.isFinite(unit[key])&&unit[key]>=0);
  }
  assert(g.cooldowns.every((cd,i)=>cd>=0 && cd<=g.cards[i].cd));
};
{
  const g=sim();
  assert.equal(g.phase,'prep');
  assert.equal(g.stage,1);
  assert.equal(g.waves,3);
  assert.equal(g.wave,0);
  assert.equal(g.plants.length,6);
  assert.equal(g.bugs.length,3);
  const initial=JSON.stringify(g);
  assert(!g.step(24));
  assert(!g.place(5,0,0)); assert(!g.place(-1,2,4)); assert(!g.place(2,0,1));
  assert(!g.place(1,4,8)); assert(!g.place(0,3,-1)); assert(!g.place(1,5,4));
  assert(!g.place(1,2.5,2)); assert(!g.remove(1,2)); assert(!g.collect(123));
  assert.equal(JSON.stringify(g),initial);
  assert(g.place(2,3,2)); assert(g.place(2,0,0)); assert.equal(g.dew,0);
  assert(!g.place(1,2,3)); assert(g.remove(3,2)); assert.equal(g.dew,62);
  assert(!g.remove(3,2)); assert.equal(g.dew,62); assert(g.place(1,3,2));
  checkBoard(g);
}
{
  const g=sim();
  assert(g.start()); assert(!g.start());
  assert(g.place(0,3,2)); assert(!g.place(0,2,4));
  assert(g.cooldowns[0]>0); g.step(2.4); assert.equal(g.cooldowns[0],0);
  assert(g.place(0,2,4));
  const d=g.drops[0], bal=g.dew;
  assert.equal(d.value,25);
  assert(g.collect(d.id)); assert(!g.collect(d.id)); assert.equal(g.dew,bal+25);
  checkBoard(g);
}
{
  const g=sim(); g.start();
  g.step(8.99); assert.equal(g.dew,250);
  g.step(.01); assert.equal(g.dew,275);
  g.step(7); assert.equal(g.dew,350);
  assert.equal(g.events.filter(e=>e.type==='collect').length,4);
  assert(g.events.some(e=>e.type==='hit'));
  assert(g.events.some(e=>e.type==='drop'));
}
{
  const g=sim(); g.start();g.step(1.2);
  const goblin=g.bugs.find(b=>b.kind===1);
  assert(goblin && goblin.slow>0);
  const startX=goblin.x;
  g.step(.2);assert(Math.abs((startX-goblin.x)-goblin.speed*.1)<1e-7);
}
{
  const g=sim(); g._spawn(2,1,7.45);g.start();
  assert(g.place(4,1,7)); g.step(.65); assert.equal(g.kills,0);
  g.step(.05);assert.equal(g.kills,3);
  assert(!g.plants.some(p=>p.kind===4));
  assert.equal(g.events.filter(e=>e.type==='burst').length,1);
  assert.equal(g.events.filter(e=>e.type==='death').length,3);
  assert.equal(g.bugs[0].row,4);
  assert.equal(g.bugs[0].hp,g.bugs[0].maxHp);
}
{
  const a=sim(3),b=sim(3),c=sim(3);
  for(const g of [a,b,c]) g.start();
  a.step(20);
  for(let i=0;i<1200;i++) b.step(1/60);
  for(let i=0;i<2880;i++) c.step(1/144);
  for(const g of [a,b,c]) delete g._acc;
  assert.deepEqual(a,b); assert.deepEqual(a,c);
}
{
  const g=sim(); g.start(); g.plants=[];g.bugs=[];
  g._spawn(0,1,5);g._spawn(0,4,5);g._spawn(0,2,3.01);
  g._spawn(4,2,5);g._spawn(5,2,5);g._spawn(7,2,5);
  for(const b of g.bugs.slice(0,3)) b.hp=12;
  g.step(1.4);
  const [near,far,behind]=g.bugs;
  assert.equal(near.hp,40);assert(near.boost>0 && near.fury>0 && near.heal>0);
  for(const b of [far,behind])assert(b.hp===12 && !b.boost && !b.fury && !b.heal);
  assert.equal(g.events.filter(e=>e.type==='aura').length,3);
}
{
  const g=sim(); g.start(); g.plants=[];g.bugs=[];g._orders=[];
  g._spawn(8,2,7);
  const b=g.bugs[0];
  g._strike(b,100,true);assert.equal(b.hp,b.maxHp-20);assert.equal(b.slow,0);
  assert(g.place(4,2,6));
  g.step(.8);
  assert.equal(b.hp,b.maxHp-350);
  g.step(10); assert.equal(b.x,.05); assert(b.atGate); assert.equal(b.smashes,0);
  g._strike(b,100,true);assert.equal(b.hp,b.maxHp-450);
  const strikes=[];
  for(let i=0;i<15*60;i++) {
    g.step(1/60);
    if(b.smashes>strikes.length)strikes.push(Math.round(g.time*60));
  }
  assert.equal(g.phase,'lose');assert.equal(g.hearts,0);
  assert.equal(strikes.length,3);
  assert.equal(strikes[1]-strikes[0],300);assert.equal(strikes[2]-strikes[1],300);
  assert.deepEqual(g.events.filter(e=>e.type==='smash').map(e=>e.value),[2,1,0]);
}
{
  const g=sim(); g.start(); g.plants=[];g.bugs=[];g._orders=[];
  g._spawn(8,2,.05);
  g.place(0,0,5);g.step(.1);assert(g.shots[0].vx<0 && g.shots[0].vrow>0);
  g.step(.95);assert.equal(g.bugs[0].hp,g.bugs[0].maxHp-24);
}
{
  const g=sim();
  assert.deepEqual(g.heroUsed,[false,false,false]);
  assert.deepEqual(g.heroGoals,[8,18,28]);
  g.kills=28;assert(!g.cast(0));
  g.start();g.plants=[];g.bugs=[];g._orders=[];
  g._spawn(8,2,.05);g._spawn(4,1,6);
  g.step(1/60);
  const [boss,drummer]=g.bugs, x=drummer.x, pulse=drummer.pulse;
  for(const bad of [-1,3,'0',1.2,NaN])assert(!g.cast(bad));
  g.kills=7;assert(!g.cast(0));g.kills=8;assert(g.cast(0));assert(!g.cast(0));
  assert.equal(boss.frozen,5);assert.equal(drummer.frozen,5);
  g.step(2);g._spawn(1,1,7); assert(Math.abs(g.bugs[2].frozen-3)<1e-8);
  g.step(3);assert.equal(g.bugs[2].x,7);assert.equal(drummer.x,x);assert.equal(drummer.pulse,pulse);
  assert.equal(boss.frozen,0);assert.equal(boss.cool,4);
  g.kills=18;assert(!g.cast(1));assert.equal(g.heroUsed[1],false);
  g.step(4);assert.equal(g.hearts,2);assert.equal(boss.smashes,1);
  g.kills=17;assert(!g.cast(1));g.kills=18;assert(g.cast(1));assert.equal(g.hearts,3);
  g.step(5);assert.equal(g.hearts,2);assert(!g.cast(1));
  g.kills=27;assert(!g.cast(2));g.kills=28;assert(g.cast(2));assert(!g.cast(2));
  assert.equal(boss.hp,boss.maxHp-145);assert.equal(g.bugs.length,1);
  assert.deepEqual(g.heroUsed,[true,true,true]);
  assert.deepEqual(g.events.filter(e=>e.type==='hero').map(e=>[e.kind,e.x,e.row]),[[0,4,2],[1,4,2],[2,4,2]]);
}
{
  const g=sim();g.start();g.plants=[];g.bugs=[];g._orders=[];g.kills=28;
  assert(!g.cast(0));assert(!g.cast(2));assert.deepEqual(g.heroUsed,[false,false,false]);
  g._spawn(8,2,8);g.bugs[0].hp=145;
  assert(g.cast(2));assert.equal(g.phase,'win');assert.equal(g.kills,29);assert(!g.cast(0));
}
for(let stage=1;stage<=3;stage++) {
  // Resolve a failed run in one big step, then confirm terminal states reject input.
  const g=sim(stage);g.start(); g.step(300);
  assert.equal(g.phase,'lose');assert.equal(g.hearts,0); assert(g.time<60);
  assert.equal(g.events.filter(e=>e.type==='breach').length,3);
  checkBoard(g);
  const end=JSON.stringify(g);
  assert(!g.step(1)); assert(!g.start()); assert(!g.remove(0,1)); assert(!g.place(0,0,2));
  assert.equal(JSON.stringify(g),end);
  // Basic automated strategy using only public actions, waiting for passive collection.
  const m=sim(stage);
  assert(m.place(0,1,1));assert(m.place(0,3,1));assert(m.place(1,2,0));assert(m.start());
  const order=[[0,2,1],[0,4,2],[0,0,2],[0,1,2],[0,3,2],[2,4,0],[2,0,0],[2,3,4],
    [2,1,4],[0,2,3],[0,0,3],[0,4,3],[0,1,3],[0,3,3],[0,2,4]];
  let last=0, prev=0, waves=[], deaths=0, bosses=0, troll=0, gate=0, smashes=0;
  while(m.phase==='play' && m.time<170) {
    m.step(.25); checkBoard(m); assert(m.progress>=prev); prev=m.progress;
    if(m.time-last>1 && order.length && m.place(...order[0])) {order.shift();last=m.time;}
    for(const e of m.events.splice(0)) {
      if(e.type==='wave')waves.push(e.value);
      if(e.type==='death') {deaths++; if(e.kind===3)troll++; if(e.kind===8)bosses++;}
      if(e.type==='gate')gate++;
      if(e.type==='smash')smashes++;
    }
  }
  assert.equal(m.phase,'win'); assert.equal(m.progress,1); assert.equal(m.bugs.length,0);
  assert.equal(m.kills,deaths); assert.equal(m.hearts,3-smashes); assert.equal(m.waves,stage+2);
  assert.deepEqual(waves,Array.from({length:m.waves},(_,i)=>i+1));
  assert.equal(troll,1);assert.equal(bosses,1); assert.equal(gate,1);assert(smashes>=1);
  const won=JSON.stringify(m);
  assert(!m.step(1)); assert(!m.start()); assert(!m.remove(0,1)); assert(!m.place(0,0,2));
  assert.equal(JSON.stringify(m),won);
  console.log(`Stage ${stage}: idle loss ${g.time.toFixed(1)}s · win ${m.time.toFixed(1)}s · ${deaths} kills · ${smashes} gate hit(s)`);
}
console.log('All simulation checks passed.');
