'use strict';
const $=id=>document.getElementById(id), $$=s=>[...document.querySelectorAll(s)], t=(id,str)=>{if($(id).textContent!==String(str))$(id).textContent=str};
const left=216,topY=136,cw=146,ch=116,px=x=>left+cw*x,py=r=>topY+ch*(r+.5);
let guideTab=0, alertText=null, loadFailed=false;
const S=$('stage'),field=$('surface'),fx=new SiegeFX(), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let game=new GardenSim(),held=-1,hover=-1,sc=null,renderer=null,mode='',muted=false,rate=1,quality=4,endT=0,shown=-1,drag=null,pointer=-1,init=false,portal=0,unlocked=1,tipTimer=0,fxTimer=0;
const tiles=[],slots=[],heroSlots=[],keys='qwe';
function saved(key,fb){try{return localStorage.getItem('wc6-'+key)??fb}catch{return fb}}
function storePref(key,value){try{localStorage.setItem('wc6-'+key,value)}catch{}}
unlocked=+saved('campaign',1)||1;
function fit(){let z=Math.min(innerWidth/1600,innerHeight/900);S.style.transform='translate(-50%,-50%) scale('+z+')'}
fit();window.addEventListener('resize',fit);
$('vista').style.backgroundImage='url("'+BG+'")';
Object.assign($('board').style,{left:left+'px',top:topY+'px',width:cw*8+'px',height:ch*5+'px'});
for(let i=0;i<40;i++){let node=document.createElement('div');node.className='tile'+((i+(i>>3))%2?' even':'');$('board').append(node);tiles.push(node)}
$$('[data-ico]').forEach(el=>el.innerHTML=icon(el.dataset.ico));
const palette=[['#39aa6d','#d8ffa9'],['#f29a22','#ffffb6'],['#268de4','#baf9ff'],['#a77c77','#ffe791'],['#d84520','#ffcc53']];
for(let i=0;i<5;i++){
 let c=game.cards[i],btn=document.createElement('button');
 btn.className='card';btn.dataset.k=i;btn.ariaLabel=tr('cards')[i][0];btn.style.cssText='--c:'+palette[i][0]+';--light:'+palette[i][1];
 btn.innerHTML='<div class="art"><img draggable="false" src="'+ART[i]+'"><div class="cool"></div><b class="remain"></b></div><span class="keycap">'+(i+1)+'</span><span class="cost">'+icon('sun')+c.cost+'</span><span class="nm">'+tr('cards')[i][0]+'</span>';
 slots.push({btn,cd:btn.querySelector('.cool'),num:btn.querySelector('.remain')});
 $('deck').append(btn);
 btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=i;coach()}});
 btn.addEventListener('pointerleave',()=>{hover=-1;coach()});
 btn.addEventListener('pointerdown',e=>{
  if(e.button!==0||mode)return;
  const prev=held;
  if(!arm(i,true))return;
  drag={from:i,x:e.clientX,y:e.clientY,id:e.pointerId,prev,moved:false};btn.setPointerCapture(e.pointerId);
 });
 btn.addEventListener('click',e=>{if(e.detail===0)arm(i)});
}
for(let i=0;i<3;i++){
 const b=document.createElement('button');b.className='hero';b.ariaLabel=tr('champions')[i].slice(0,2).join(' ');
 b.style.setProperty('--c',['#54c1ed','#82cb67','#ff8f37'][i]);
 b.innerHTML='<div class="portrait"><img draggable="false" src="'+ART[15+i]+'"></div><div class="tiny"></div>';
 $('heroes').append(b);heroSlots.push(b);
 b.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=6+i;coach()}};
 b.onpointerleave=()=>{hover=-1;coach()};b.onclick=()=>callHero(i);
}
function coach(){
 let i=hover>=0?hover:held,msg='';
 if(i>=0&&i<5)msg=tr('cards')[i].join('  ·  ');
 else if(i===5)msg=tr('recallHint');
 else if(i>5)msg=tr('champions')[i-6].slice(0,2).join('  ·  ')+'  ['+keys[i-6].toUpperCase()+']';
 else if(game.phase==='prep'){
  const gaps=[1,3].filter(r=>!game.plants.some(p=>p.row===r&&(p.kind===0||p.kind===2))).map(r=>r+1);
  msg=game.rush?tr('rushHint'):gaps.length?choose('选弓手，点草地布阵   ·   第'+gaps.join('、')+'路需要火力','Choose the Elf Archer, then guard '+(gaps.length>1?'lanes ':'lane ')+gaps.join(' and ')+'.'):tr('readyHint');
 }else if(game.phase==='play')msg=tr(game.bugs.some(b=>b.kind===8)?'bossHint':game.time<15?'lightHint':'autoHint');
 t('coach',msg)
}
function paintTiles(k){
 pointer=k;
 const has=held>=0&&k>=0&&!mode;
 const occupied=has&&game.plants.some(p=>p.row===(k>>3)&&p.col===(k%8));
 for(let i=0;i<40;i++){
  const a=tiles[i].classList;
  a.toggle('row',has&&held!==5&&(held===4?Math.abs((i>>3)-(k>>3))<2&&Math.abs(i%8-k%8)<2:(i>>3)===(k>>3)));
  const bad=held===5?!occupied:occupied;
  a.toggle('bad',has&&k===i&&bad);a.toggle('target',has&&k===i&&!bad);
 }
}
function sync(){
 for(let i=0;i<5;i++)slots[i].btn.classList.toggle('active',i===held);
 $('undo').classList.toggle('active',held===5);
 field.style.cursor=held>=0?'crosshair':'default';paintTiles(pointer);coach();
}
function say(message,ms=1600){
 clearTimeout(tipTimer);alertText=typeof message==='function'?message:()=>tr(message);
 t('say',alertText());tipTimer=setTimeout(clearSay,ms)
}
function clearSay(){alertText=null;t('say','')}
function err(message){say(message,1350);fx.play('error');return false}
function arm(i,keep=false){
 if(mode||endT)return false;
 if(i===held&&!keep)i=-1;
 if(i>=0&&i<5){
  if(game.cooldowns[i]>0)return err('recharging');
  const lacks=game.cards[i].cost-game.dew;if(lacks>0)return err(()=>choose('还差 '+lacks+' 辉光','You need '+lacks+' more Light.'));
 }
 held=i;sync();fx.play(i===-1?'cancel':'select');return true;
}
function callHero(i){
 const goal=game.heroGoals[i],n=goal-game.kills;
 if(mode||endT||game.phase!=='play')return err(()=>tr('champions')[i][0]+choose('  ·  击败 '+goal+' 名敌人后出战','  ·  Defeat '+goal+' foes to summon.'));
 if(game.heroUsed[i])return err('heroSpent');
 if(n>0)return err(()=>choose('再击败 '+n+' 名敌人就能召唤','Defeat '+n+' more '+(n===1?'foe':'foes')+' to summon.'));
 if(!game.cast(i))return err(i===1?'fullHP':'noFoes');
 sync();updateUI();
}
function updateUI(){
 const g=game,boss=g.bugs.find(b=>b.kind===8&&b.hp>0);
 t('money',g.dew);t('chapter',chapterTitle(g));
 $('rush').hidden=$('go').hidden=g.phase!=='prep';$('trackinfo').hidden=g.phase==='prep';t('killed',g.kills);
 if(shown!==g.hearts){
  shown=g.hearts;$('shield').innerHTML=[0,1,2].map(i=>'<span class="'+(i<shown?'':'empty')+'">'+icon('shield')+'</span>').join('');
 }
 $('wavewrap').classList.toggle('boss',!!boss);
 t('wave',boss?choose('GROND · 铁狼','Grond · Iron Wolf'):g.phase==='prep'?tr('formation'):choose('第 '+g.wave+' / '+g.waves+' 波','Wave '+g.wave+' / '+g.waves));
 t('count',boss?Math.ceil(boss.hp)+' / '+boss.maxHp:g.phase==='prep'?choose('共 '+g.waves+' 波',g.waves+' waves'):tr(g.wave===g.waves?'last':'hold'));
 const secs=boss?Math.ceil(boss.cool+boss.frozen):Math.ceil(g.nextWaveIn);
 t('next',boss?(boss.atGate?choose('撞门倒计时 '+secs+' 秒','Gate strike in '+secs+'s'):tr('charging')):g.nextWaveIn!==null?choose('下波进攻  '+secs+' 秒','Next wave in '+secs+'s'):tr('remnants'));
 $('prog').style.width=(boss?100*boss.hp/boss.maxHp:100*Math.min(1,g.progress))+'%';
 $('marks').hidden=!!boss;
 slots.forEach(({btn,cd,num},i)=>{
  let s=g.cooldowns[i];btn.classList.toggle('dim',g.dew<g.cards[i].cost||s>0);
  let h=(100*s/g.cards[i].cd).toFixed(1)+'%';if(cd.style.height!==h)cd.style.height=h;
  if(num.textContent!==(s?Math.ceil(s)+'':''))num.textContent=s?Math.ceil(s):'';
 });
 heroSlots.forEach((el,i)=>{
  let need=g.heroGoals[i],left=need-g.kills,done=g.heroUsed[i];
  el.classList.toggle('ready',left<=0&&!done);el.classList.toggle('spent',done);el.classList.toggle('locked',left>0);
  let text=done?tr('spent'):left>0?g.kills+'/'+need:keys[i].toUpperCase()+' '+tr('ready');
  if(el.lastChild.textContent!==text)el.lastChild.textContent=text;
 });
 coach()
}
function reset(stage,rush=false){
 mode='';$('modal').hidden=true;game=rush?new SiegeRush():new GardenSim(stage);S.dataset.level=game.stage;$('rush').firstChild.src=ART[rush?0:13];writeRush();held=hover=pointer=-1;shown=-1;endT=0;drag=null;rate=1;setRate(1);
 if(sc)sc.resetEffects();clearSay();$('cutin').innerHTML='';
 $('marks').innerHTML=Array.from({length:game.waves-1},(_,i)=>'<i style="left:'+100*(i+1)/game.waves+'%"></i>').join('');
 sync();updateUI();
}
function pos(e){
 const r=S.getBoundingClientRect(),x=(e.clientX-r.left)*1600/r.width,y=(e.clientY-r.top)*900/r.height,
 c=Math.floor((x-left)/cw),row=Math.floor((y-topY)/ch);
 return {x,y,k:c<0||c>7||row<0||row>4?-1:row*8+c}
}
function dropPos(d){
 let a=Math.min(1,d.age/(d.kind?.65:1.25));
 return [px(d.x)+(d.kind?41:0)+Math.sin(d.id+d.age*1.75)*7,py(d.row)-(d.kind?27:0)-(1-a)*(d.kind?0:py(d.row)-100)-Math.sin(a*Math.PI)*(d.kind?45:0)+Math.sin(3*d.age)*5]
}
function applyAt(k){
 if(mode||endT||k<0)return;
 let row=k>>3,col=k%8,p=game.plants.find(p=>p.row===row&&p.col===col);
 if(held===-1){
  if(p){say(()=>tr('cards')[p.kind][0]+choose('  ·  耐久 ','  ·  HP ')+p.hp+'/'+p.maxHp);return}
  let foe=game.bugs.find(b=>b.row===row&&Math.abs(b.x-col-.5)<.6);
  if(foe){say(()=>tr('foes')[foe.kind].join('  ·  '),2300);return}
  return say('call');
 }
 if(held===5){if(!game.remove(row,col))return err('recallChoose')}
 else if(p)return err('occupied');
 else if(!game.place(held,row,col))return err('notReady');
 held=-1;sync();updateUI()
}
window.addEventListener('pointerdown',e=>{fx.unlock();if(e.button===2)arm(-1)},true);
field.addEventListener('pointerdown',e=>{
 if(e.button!==0||mode||endT||!init)return;
 const o=pos(e);
 const d=game.drops.find(d=>{let [x,y]=dropPos(d);return Math.hypot(x-o.x,y-o.y)<36});
 if(d&&game.collect(d.id)){updateUI();return}
 applyAt(o.k)
});
window.addEventListener('pointermove',e=>{
 if(mode||endT)return;
 let o=pos(e);
 if(drag&&drag.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true;
 if(o.k!==pointer)paintTiles(o.k);
 if(e.target===field){
  const over=game.drops.some(d=>{let [x,y]=dropPos(d);return Math.hypot(x-o.x,y-o.y)<36});
  field.style.cursor=over?'pointer':held>=0?'crosshair':'default'
 }
});
window.addEventListener('pointerup',e=>{
 if(drag&&drag.id===e.pointerId){
  const d=drag;drag=null;if(d.moved){const k=pos(e).k;if(k>=0)applyAt(k);else if(e.pointerType!=='mouse')arm(-1)}
  else if(d.prev===held)arm(-1);
 }
 if(e.pointerType!=='mouse')paintTiles(-1)
});
window.addEventListener('pointercancel',()=>{drag=null;paintTiles(-1)});
S.oncontextmenu=e=>e.preventDefault();
function setRate(n){rate=n;t('speed',n+'×');$('speed').classList.toggle('fast',n===2)}
function fullscreen(){
 try{
 const el=document;
 if(el.fullscreenElement||el.webkitFullscreenElement){(el.exitFullscreen||el.webkitExitFullscreen).call(el);return}
 let p=(el.documentElement.requestFullscreen||el.documentElement.webkitRequestFullscreen).call(el.documentElement);
 p?.catch(()=>say('fullErr'));
 }catch{say('fullErr')}
}
for(let ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{$('full').innerHTML=icon(document.fullscreenElement||document.webkitFullscreenElement?'exit':'full');fit()});
function sound(m){muted=m;fx.setMuted(m);$('sound').innerHTML=icon(m?'mute':'sound');storePref('mute',m?'1':'0')}
function switchResolution(){
 if(!sc||!renderer)return;
 quality=quality===4?2:4;
 renderer.scale.resize(960*quality,540*quality);
 sc.cameras.main.setZoom(.6*quality).setScroll(800-480*quality,450-270*quality);
 say(()=>quality===4?'4K  ·  3840 × 2160':tr('lowRes'))
}
function start(){
 if(mode||endT||!init)return;
 if(game.start()){fx.play('start');held=hover=-1;sync();updateUI()}
}
let lastStage=1; $('rush').onclick=()=>{if(!game.rush)lastStage=game.stage;reset(lastStage,!game.rush);fx.play('wave')};
$('go').onclick=start;$('full').onclick=fullscreen;$('speed').onclick=()=>setRate(rate===1?2:1);
$('undo').onclick=()=>arm(5);$('sound').onclick=()=>{sound(!muted);fx.play('select')};
$('stats').onclick=switchResolution;
sound(saved('mute','0')==='1');
function writeRush(){
 $('rush').lastChild.textContent=tr(game.rush?'back':'rush');
 $('rush').title=tr(game.rush?'campaign':'siegeTip')
}
function writeLoader(){
 $('loader').innerHTML='<b>'+(loadFailed?tr('failed'):document.title)+'</b><p>'+tr(loadFailed?'retry':'loading')+'</p>'
}
function showChampion(i){
 const h=tr('champions')[i];$('cutin').dataset.hero=i;
 $('cutin').innerHTML='<img alt="" src="'+ART[i+15]+'"><div>'+h[0]+'<small>'+h[2]+'</small></div>'
}
function localise(){
 document.documentElement.lang=english?'en':'zh-CN';
 writeLoader();writeRush();S.ariaLabel=tr('stageLabel');field.ariaLabel=tr('fieldLabel');
 t('lang',english?'中文':'EN');
 $('lang').title=$('lang').ariaLabel=choose('Switch to English (L)','切换到中文 (L)');
 $('lang').lang=choose('en','zh-CN');
 for(const [selector,key] of Object.entries({'#fund small':'light','.legend':'heroBar','#trackinfo small':'defeated','#undo b':'recall','#go b':'go','#orient':'landscape'}))document.querySelector(selector).textContent=tr(key);
 ['book','speed','sound','full','pause','shield','stats','undo'].forEach((id,i)=>{
  const key=['B','X','M','F',choose('空格','Space'),'','R','D'][i];
  $(id).ariaLabel=tr('tools')[i];$(id).title=tr('tools')[i]+(key?' ('+key+')':'');
 });
 slots.forEach(({btn},i)=>{
  const name=tr('cards')[i][0];btn.ariaLabel=name+' · '+game.cards[i].cost+' '+tr('light');btn.querySelector('.nm').textContent=name;
 });
 heroSlots.forEach((b,i)=>b.ariaLabel=tr('champions')[i].slice(0,2).join(' '));
 if($('cutin').children.length)showChampion(+$('cutin').dataset.hero);
 if(alertText)t('say',alertText());
 updateUI();
 if(mode==='book')guide(guideTab);
 else if(mode==='pause')pausePage();
 else if(mode==='win'||mode==='lose')resultPage();
 else $('paper').replaceChildren();
}
function toggleLocale(){
 english=!english;storePref('language',english?'en':'zh-CN');localise();$('lang').blur()
}
$('lang').onclick=toggleLocale;
function closeButton(){return '<button class="tool close" data-a="resume" aria-label="'+tr('close')+'">'+icon('close')+'</button>'}
function guide(tab=0){
 mode='book';guideTab=tab;
 const data=tab===0?tr('cards').map(([name,line],i)=>[name+' · '+game.cards[i].cost,line,i]):tab===1?tr('foes').map((e,i)=>[...e,i+5]):tr('champions').map(([name,line],i)=>[name,line,i+15]);
 const hint=[tr('guardLore'),tr('orcsLore'),choose('击败数达到 '+game.heroGoals.join('、')+' 后依次解锁下列英雄。点击头像召唤，每位英雄每关只能出战一次。','These heroes answer after '+game.heroGoals.slice(0,2).join(', ')+' and '+game.heroGoals[2]+' foes fall, in that order. Select a portrait to call a hero once per battle.')][tab];
 const tabs=tr('tabs').map((l,i)=>'<button class="'+(i===tab?'tab':'')+'" data-a="tab'+i+'">'+l+'</button>').join('');
 showModal(tr('guide'),closeButton()+'<div class="epigraph">'+annal(game)+'</div><div class="tabs">'+tabs+'</div><section class="entries">'+data.map(([title,desc,i])=>'<div class="entry"><img alt="" src="'+ART[i]+'"><div><b>'+title+'</b><span>'+desc+'</span></div></div>').join('')+'</section><div class="guideTip">'+hint+'</div><div class="keys">'+tr('shortcuts')+'</div>',true)
}
function showModal(title,html,isGuide=false){
 drag=null;hover=-1;paintTiles(-1);
 $('modal').hidden=false;$('paper').className=isGuide?'guide':'';
 $('paper').innerHTML='<h2 id="modTitle">'+title+'</h2>'+html;
 $('paper').querySelector('button')?.focus({preventScroll:true})
}
const button=(a,key,b=false)=>'<button class="wideBtn'+(b?' brown':'')+'" data-a="'+a+'">'+tr(key)+'</button>';
function pause(){
 if(mode||endT||!init)return;
 mode='pause';fx.play('pause');pausePage()
}
function pausePage(){
 const chapters=[1,2,3].map(i=>'<button '+(i>unlocked?'disabled':'')+' data-a="level'+i+'" class="'+(i===game.stage&&!game.rush?'tab':'')+'">'+choose('第 '+i+' 关','Chapter '+['I','II','III'][i-1])+(i>unlocked?' · '+tr('locked'):'')+'</button>').join('');
 showModal(tr('pause'),closeButton()+'<p>'+chapterTitle(game)+'  ·  '+tr('defeated')+' '+game.kills+'</p><div class="modalButtons">'+button('restart','reset',true)+button('resume','continue')+'</div><div class="tabs">'+chapters+'</div><div class="keys">'+tr('chooseStage')+'</div>')
}
function resume(){
 if(mode!=='pause'&&mode!=='book')return;
 mode='';$('modal').hidden=true;sync()
}
function finish(){
 const g=game;
 mode=g.phase;
 if(mode==='win'){
  if(!g.rush){unlocked=Math.max(unlocked,Math.min(3,g.stage+1));storePref('campaign',unlocked)}
  const record=g.rush?'rushBest':'best'+g.stage;storePref(record,Math.max(g.hearts,+saved(record,'0')))
 }
 resultPage()
}
function resultPage(){
 const g=game,win=g.phase==='win';
 const heading=tr(!win?'defeat':g.rush?'wolfWin':g.stage===3?'finalWin':'victory');
 const top=win?'<div class="stars">'+Array.from({length:3},(_,i)=>i>=g.hearts?icon('star').replace('<svg ','<svg class="empty" '):icon('star')).join('')+'</div>':'<div><img alt="" src="'+ART[13]+'" height="125"></div>';
 const detail=g.rush?tr(win?'wolfText':'wolfLoss'):win?tr('wonText')[g.stage-1]:tr('failedText');
 const actions=g.rush?button('normal','return',true)+button('restart','again'):win?button('restart','replay',true)+button('next',g.stage===3?'restart':'next'):button('restart','reset');
 showModal(heading,top+'<p>'+chapterTitle(g)+'  ·  '+tr('defeated')+' '+g.kills+'  ·  '+Math.floor(g.time)+choose(' 秒','s')+'</p><div class="epigraph">'+detail+'</div><div class="modalButtons">'+actions+'</div>');
}
$('paper').onclick=e=>{
 let m=e.target.closest('button')?.dataset.a;if(!m)return;
 fx.play('select');
 if(m==='resume')resume();
 else if(m.startsWith('tab'))guide(+m.at(-1));
 else if(m==='normal')reset(lastStage);
 else if(m==='restart')reset(game.stage,game.rush);
 else if(m==='next')reset(game.stage%3+1);
 else if(m.startsWith('level')&&+m.at(-1)<=unlocked)reset(+m.at(-1))
};
$('modal').onclick=e=>{if(e.target===$('modal'))resume()};
$('book').onclick=()=>{if(!mode&&!endT)guide()};
$('pause').onclick=pause;
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 fx.unlock();
 const k=e.key.toLowerCase();
 if((k===' '||k==='enter')&&e.target===$('lang')){e.preventDefault();toggleLocale();return}
 if(k===' ')e.preventDefault();
 if(!init)return;
 if(k==='l')return toggleLocale();
 if(k==='f')return fullscreen();
 if(k==='m')return sound(!muted);
 if(mode){
  if((k==='escape'||k===' '||k==='b')&&(mode==='book'||mode==='pause'))resume();
  else if((k===' '||k==='enter')&&(mode==='lose'||mode==='win')){e.preventDefault();reset(mode==='win'?game.stage%3+1:game.stage,game.rush)}
  return
 }
 if(endT)return;
 if(k==='escape'){if(held>=0){drag=null;arm(-1)}else pause()}
 if(k===' '){if(game.phase==='prep')start();else pause()}
 if(k==='b')guide();
 if(k==='r')switchResolution();
 if(k==='x')setRate(3-rate);
 if(k==='d')arm(5);
 if(k>='1'&&k<='5')arm(+k-1);
 if(keys.indexOf(k)>=0)callHero(keys.indexOf(k));
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&game.phase==='play'&&!mode)pause()});
reset(1);localise();



