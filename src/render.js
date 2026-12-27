(()=>{
const sin=Math.sin,cos=Math.cos,PI=Math.PI,TAU=PI*2,rnd=Math.random,clamp=x=>Math.max(0,Math.min(x,1));
const raw={},svg=(body,w=128,h=w)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*3)+'" height="'+(h*3)+'" viewBox="0 0 '+w+' '+h+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>');
const art={
 ...Object.fromEntries(ART.map((src,i)=>['u'+i,src])),
 sun:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon('sun').replaceAll('100%','192')),
 shine:svg('<path fill="white" d="M64 0 Q67 58 126 64 Q67 70 64 128 Q58 70 2 64 Q58 58 64 0"/>'),
 shadow:svg('<ellipse fill="#274517" cx="64" cy="21" rx="63" ry="20"/>',128,42),
 orb:svg('<circle fill="#fff" cx="32" cy="32" r="30"/>',64),
 bolt:svg('<path d="M6 12L54 12M7 6L16 6 22 12 16 18 7 18 12 12Z" fill="#f8d487" stroke="#422016" stroke-width="5"/><path d="M10 12H52" stroke="#ffd688" stroke-width="2"/><path d="M43 4L63 12 43 20 48 12Z" fill="#f6fff6" stroke="#2e2220" stroke-width="3"/>',64,24),
 frost:svg('<path fill="#148dff" stroke="#283886" stroke-width="2" d="M1 16L25 5 23 9 41 2 56 16 41 30 20 23 23 26Z"/><path d="M8 16L40 7 51 16 41 25Z" fill="#b3ffff"/><path d="M21 16L40 13 51 16 40 19Z" fill="#fff"/>',58,32),
 ice:svg('<g stroke="#e7ffff" fill="#35bded" fill-opacity=".55" stroke-width="3"><path d="M3 91l5-52 15 20 7-47 18 37 16-44 22 49 16-14 9 32 12-13-6 48-42 14-52-8Z"/><path d="M8 39L23 102 48 49 64 112 88 57 102 102 119 74" fill="none"/></g>'),
 ring:svg('<circle cx="64" cy="64" r="59" fill="none" stroke="white" stroke-width="6"/>'),
 halo:svg('<defs><radialGradient id="f"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs><circle cx="64" cy="64" r="64" fill="url(#f)"/>'),
 slash:svg('<path d="M118 11Q15 65 114 120Q-69 67 118 11Z" fill="#fff4b1" stroke="#ffb33b" stroke-width="3"/>'),
 crack:svg('<path d="M32 8L49 33 36 34 61 58 50 40 66 39Z M50 35L13 38 25 45 1 61 33 46 26 42Z M56 53L70 70 57 85 78 119 67 86 86 72Z" fill="#271916" stroke="#ffdaa1" stroke-width="1.5"/>'),
 opened:svg('<path d="M5 125V55C5 -10 123 -10 123 55V125Z" fill="#22151c" stroke="#4a2816" stroke-width="7"/><path fill="#f57332" d="M4 125V76L28 114L46 91L65 116L78 72L91 104L118 70L125 125Z"/>'),
};
const readArt=async k=>{
 const img=new Image();img.src=art[k];await img.decode();
 if(art[k].startsWith('data:image/svg')){
  const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;cv.getContext('2d').drawImage(img,0,0);raw[k]=cv
 }else raw[k]=img
};
function shotFlash(clr,str=.32){
 if(reduced)return;
 $('glare').style.background=clr;
 $('glare').animate([{opacity:str},{opacity:0}],{duration:460,easing:'ease-out'});
}
function heroShow(i){
 let node=$('cutin');clearTimeout(fxTimer);
 showChampion(i);
 node.animate([{transform:'translateX(-102%)'},{transform:'translateX(0)',offset:.16},{transform:'translateX(0)',offset:.83},{transform:'translateX(-102%)'}],{duration:1760,easing:'ease-in-out'});
 fxTimer=setTimeout(()=>node.innerHTML='',1730)
}
const hHero=[104,103,100,97,85],hEnemy=[95,83,105,133,104,105,103,116,172];
class Battle extends Phaser.Scene{
 constructor(){super('battle')}
 create(){
  sc=this;this.pool=[];this.i=0;this.t=0;this.dust=[];this.uiTick=0;this.frames=0;this.frameAt=performance.now();
  for(const k in raw)this.textures.addImage(k,raw[k]);
  this.cameras.main.setZoom(2.4).setScroll(-1120,-630);
  this.resetEffects();
  $('loader').hidden=true;init=true
 }
 resetEffects(){this.dust.length=0;this.age=0;this.kick=0;this.elapsed=0;this.fight=false;this.gateDelay=0;this.gateFx=0;this.spawned=new Map()}
 spr(key,x,y,w,h,opacity=1,color=0xffffff,rot=0,mirror=false){
  let s=this.pool[this.i++];
  if(!s){s=this.add.image(0,0,key);this.pool.push(s)}
  if(s.texture.key!==key)s.setTexture(key);
  s.setVisible(true).setPosition(x,y).setRotation(rot).setFlipX(mirror).setDisplaySize(w,h).setAlpha(clamp(opacity));
  if(s._lastC!==color){s.setTint(color);s._lastC=color}
  return s
 }
 unit(k,x,base,h,alpha=1,color=0xffffff,angle=0,flip=false){
  const img=raw['u'+k],w=h*img.width/img.height;
  return this.spr('u'+k,x,base-h*.5,w,h,alpha,color,angle,flip)
 }
 shadow(x,y,w,a=.3){this.spr('shadow',x,y,w,w*.22,a)}
 glow(x,y,z,c,a){this.spr('halo',x,y,z,z,a,c)}
 hp(x,y,h,m,w,ally){
  if(h>=m||h<=0)return;
  this.spr('__WHITE',x,y,w+4,10,.96,0x2d1f15);
  this.spr('__WHITE',x,y,w,6,1,0x722822);
  this.spr('__WHITE',x-w*(1-h/m)*.5,y,w*(h/m),6,1,ally?0x90fa4c:0xff7244)
 }
 emit(key,x,y,color,n,size=10,str=1){
  if(reduced)n=Math.ceil(n*.3);
  for(let i=0;i<n&&this.dust.length<310;i++){
   let a=TAU*rnd(),v=(55+rnd()*183)*str;
   this.dust.push({key,x,y,c:color,size:size*(.52+rnd()),vx:v*cos(a),vy:v*sin(a)-103*str,gravity:470*str,age:0,life:.25+rnd()*.43})
  }
 }
 ring(x,y,color,size=140){
  this.dust.push({key:'ring',x,y,c:color,size,age:0,life:.39})
 }
 fxDraw(dt){
  const parts=this.dust;
  for(let i=parts.length-1;i>=0;i--){
   const p=parts[i],a=p.age+=dt,f=a/p.life;
   if(f>=1){parts[i]=parts.at(-1);parts.pop();continue}
   if(p.key==='ring'){let w=p.size*(.3+.7*f);this.spr('ring',p.x,p.y,w,w*.65,.86*(1-f),p.c);continue}
   if(p.key==='sun'){this.spr('sun',p.x+(398-p.x)*f,p.y+(64-p.y)*f-100*sin(f*PI),44-f*18,44-f*18,1,0xffffff,f*PI);continue}
   if(p.fall){if(a<0)continue;this.unit(4,p.x-210*(1-f),p.y-425*(1-f),76,clamp((1-f)*5));continue}
   if(p.dead){this.unit(p.unit,p.x+f*40,p.y-sin(f*PI)*34,p.size*(1-.68*f),1-f,0xffffff,1.2*f);continue}
   const sz=p.size*(1-f*f);
   this.spr(p.key,p.x+a*p.vx,p.y+a*p.vy+a*a*p.gravity*.5,sz,sz,(1-f)*1.6,p.c,a*4)
  }
 }
 onEvent(e){
  let x=px(e.x),y=py(e.row),k=e.kind,v=e.value;
  switch(e.type){
   case 'plant':
    this.spawned.set(e.id,this.t);this.ring(x,y+40,0xfffbab,120);this.emit('shine',x,y+16,0xfff189,8);break;
   case 'remove':this.emit('orb',x,y,0xfce5bd,9,16,.63);break;
   case 'collect':
    this.dust.push({key:'sun',x,y,age:0,life:.39});this.emit('shine',x,y,0xffe757,6);
    $('fund').classList.remove('pop');requestAnimationFrame(()=>$('fund').classList.add('pop'));break;
   case 'hit':this.emit('shine',x-17,y,0xfff2be,3,17,.6);break;
   case 'death':
    this.dust.push({key:'',dead:true,unit:5+k,x,y:y+42,age:0,life:.33,size:hEnemy[k]});
    this.emit('orb',x,y+20,0xfff0cd,k===8?39:7,22,k===8?2:.57);break;
   case 'burst':
    this.emit('shine',x,y,0xffef72,30,31,1.65);this.emit('orb',x,y,0xff661d,28,26,1.4);this.ring(x,y,0xff7d23,405);this.ring(x,y,0xffee77,320);this.kick=.15;break;
   case 'aura':this.ring(x,y+10,k===5?0xbd86ff:k===4?0xff9425:0xff4a45,308);break;
   case 'wave':if(v>1)say(v===game.waves?'lastAlarm':()=>choose('第 '+v+' 波兽人来袭！','Wave '+v+'  ·  The drums sound again!'),2100);break;
   case 'boss':say('march',2350);shotFlash('#ff7c25',.22);fx.play('wave');break;
   case 'gate':say('gateAlarm',2200);fx.play('wave');break;
   case 'smash':
   case 'breach':
    this.gateFx=.58;this.kick=e.type==='smash'?.44:.2;
    this.emit('orb',127,428,0x774125,26,20,1.25);
    this.emit('shine',130,447,0xffc249,17,24,1.25);shotFlash('#ff4720',.34);
    if(v>0)say(e.type==='smash'?'smash':'breach',1450);
    if(e.type==='smash')fx.play('burst');break;
   case 'hero':
    heroShow(k);shotFlash(['#9deeff','#beff6f','#ff8430'][k]);
    if(k===2){
      for(let r=0;r<5;r++)for(let j=0;j<4;j++)this.dust.push({key:'u4',x:px(j*2+.75+rnd()),y:py(r)+35,age:-rnd()*.28,life:.29,fall:true});
      fx.play('burst')
    }else if(k===1){this.ring(103,462,0x95ff71,304);this.emit('shine',100,435,0xf4ff89,30,21);fx.play('collect')}
    else {fx.play('shoot',2);for(const b of game.bugs)this.emit('shine',px(b.x),py(b.row),0xbeffff,9,19)}
    break;
  }
  fx.play(e.type,k)
 }
 gate(dt){
  this.gateFx=Math.max(0,this.gateFx-dt);
  const x=103+(reduced?0:sin(this.gateFx*55)*this.gateFx*17),y=519;
  this.shadow(107,y-6,210,.43);
  this.unit(14,x,y,188,1,this.gateFx>.36?0xffb086:0xffffff);
  if(game.hearts<3)this.spr('crack',x-11,y-47,62,80,.98);
  if(game.hearts<2)this.spr('crack',x+23,y-47,62,89,.92,0xffffff,.54,true);
  if(game.hearts===0)this.spr('opened',x,y-46,78,91,1)
 }
 ally(p){
  const x=px(p.x),r=p.row,base=py(r)+45,k=p.kind,T=this.t,
    a=Math.sin(T*3+p.id)*.5+.5,age=T-(this.spawned.get(p.id)??-8),
    born=age>=.36||reduced?1:1-.74*Math.exp(-11*age)*Math.cos(16*age),
    kick=sin(p.kick*PI),flip=Math.cos(p.aim)<-.05;
  if(k===4){
    this.spr('ring',x,base-20,106,51,.98,0xff6810);
    const q=game.phase==='play'?p.cool/.68:0;this.unit(4,x-250*q,base-320*q,86);return;
  }
  this.shadow(x,base-3,102);
  if(k===1){
    this.glow(x,base-60,142,0xffed82,.64);
    this.spr('shine',x+sin(T*1.65+p.id)*51,base-66+cos(T*2)*27,14,14,a,0xfffbea,T*.6)
  }
  const h=hHero[k]*born;
  this.unit(k,x+(flip?1:-1)*kick*10-p.hit*5,base-(reduced?0:2.6*a)-kick*3,h,1,p.hit>.55?0xff9072:0xffffff,(reduced?0:sin(T*2.4+p.id)*.021)+(flip?1:-1)*kick*.08,flip);
  this.hp(x,base+4,p.hp,p.maxHp,65,true)
 }
 foe(b){
  const k=b.kind,huge=k===8,x=px(b.x)+(huge?47:0),y=py(b.row),base=y+(huge?67:45),
   h=hEnemy[k],stuck=b.frozen>0,w=stuck||reduced?0:game.phase==='prep'||b.attacking?sin(this.t*3+b.id)*.4:sin(14*b.walk),
   lunge=sin(b.bite*PI),lift=Math.abs(w)*(huge?2.2:6),dx=huge&&b.atGate?Math.max(0,1-b.cool)*29-lunge*45:-lunge*16,
   color=stuck?0x85dfff:b.hit>.59?0xff8a71:b.heal>.3?0x99ff9a:b.slow>0?0x79ccff:0xffffff;
  this.shadow(x,base,huge?210:h*.96,.35);
  if(b.fury>0||b.boost>0)this.spr('ring',x,base,98,28,.8,b.fury>0?0xff442b:0xffc22e);
  if(huge)this.glow(x,base-70,236,0xff6d07,.58);
  const angle=huge?w*.014-lunge*.05:w*.068-lunge*.14;
  this.unit(k+5,x+dx+b.hit*5,base-lift,h,1,color,angle);
  if(stuck)this.spr('ice',x,base-h*.4,h*.95,h*.9,.8);
  else if(b.bite>.3&&!huge)this.spr('slash',x-54,y,44,76,clamp(b.bite*1.2),0xffffff,lunge*.5);
  if(huge&&b.atGate&&!stuck){
   let t=Math.max(0,1-b.cool/4);
   this.spr('__WHITE',x,y+75,138,13,1,0x332025);
   this.spr('__WHITE',x-66*(1-t),y+75,132*t,7,1,0xff5417)
  }
  if(!huge)this.hp(x,base+5,b.hp,b.maxHp,k===3?95:61,false);
 }
 draw(dt){
  this.i=0;
  if(this.kick>0&&!reduced){
   const a=this.kick*23;this.cameras.main.setScroll(800-480*quality+sin(this.t*180)*a,450-270*quality+cos(this.t*95)*a*.5);this.kick=Math.max(0,this.kick-dt)
  }else this.cameras.main.setScroll(800-480*quality,450-270*quality);
  this.gate(dt);
  if(!reduced){
    for(let i=0;i<27;i++){
     let s=this.t*(.25+i%4*.03)+i*1.49,fire=game.stage===3||i>20,
     x=fire?(i>20?1445:230+i*60)+sin(s)*55:224+((i*217+this.t*11)%1148),y=146+((i*153+100000-(fire?32:10)*this.t)%557),z=(i%5)*1.55+3;
     this.spr('shine',x,y,z,z,.49+.34*sin(s*4),fire?0xffb644:0xfffee2,s)
    }
  }
  if(pointer>=0&&held>=0&&held<5&&!mode&&!tiles[pointer].classList.contains('bad')){
   this.unit(held,px(pointer%8+.5),py(pointer>>3)+44,hHero[held],.53)
  }
  for(let r=0;r<5;r++){
   for(let p of game.plants)if(p.row===r)this.ally(p);
   for(let b of game.bugs)if(b.row===r)this.foe(b)
  }
  for(let s of game.shots){
   let x=px(s.x),y=py(s.row)-5,angle=Math.atan2(s.vrow*ch,s.vx*cw);
   if(s.kind===2){this.glow(x,y,62,0x47fbff,.9);this.spr('frost',x,y,45,25,1,0xffffff,angle)}
   else this.spr('bolt',x,y,54,20,1,0xffffff,angle)
  }
  for(let d of game.drops){
   const [x,y]=dropPos(d),a=sin(this.t*3+d.id),z=55+4*a;
   this.glow(x,y,109,0xfffdb4,.94);this.spr('sun',x,y,z,z,d.ttl<1?.7+a*.2:1,0xffffff,a*.16)
  }
  this.fxDraw(dt);
  for(let j=this.i;j<this.pool.length;j++)this.pool[j].visible=false
 }
 update(time,delta){
  const since=performance.now()-this.frameAt;this.frames++;
  if(since>=800){t('stats',(quality===4?'4K':'1080p')+' · '+Math.round(this.frames*1000/since)+' FPS');this.frames=0;this.frameAt=performance.now()}
  if(mode)return;
  const realDt=Math.min(.1,(this.game.loop.rawDelta||delta)*.001),dt=realDt*rate;
  this.t+=dt;game.step(dt);
  let dirty=game.events.length>0;
  for(const e of game.events)this.onEvent(e);game.events.length=0;
  this.uiTick+=realDt;
  if(dirty||this.uiTick>.12){updateUI();this.uiTick=0}
  if(game.phase==='win'||game.phase==='lose'){
   if(!endT){fx.play(game.phase);held=-1;sync();clearSay();if(game.phase==='win')for(let j=0;j<9;j++)this.emit('shine',200+j*145,360,0xffef6d,18,24,1.2)}
   endT+=realDt;
   if(endT>=1.1)finish()
  }
  this.draw(dt)
 }
}
(async()=>{
 try{
 await Promise.all(Object.keys(art).map(readArt));
 const backdrop=new Image();backdrop.src=BG;await backdrop.decode();
 renderer=new Phaser.Game({type:Phaser.AUTO,width:3840,height:2160,parent:'surface',transparent:true,banner:false,autoFocus:false,disableContextMenu:true,
  input:{keyboard:false,mouse:false,touch:false,gamepad:false},audio:{noAudio:true},render:{antialias:true,antialiasGL:false,roundPixels:false,powerPreference:'high-performance',transparent:true},
  scale:{mode:Phaser.Scale.NONE,autoCenter:Phaser.Scale.NO_CENTER},fps:{target:60,smoothStep:false},scene:[Battle]})
 }catch(e){loadFailed=true;writeLoader();console.error(e)}
})();
})();

