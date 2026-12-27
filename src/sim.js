/* Whitewatch · rules and fixed-step combat. No browser or rendering dependencies. */
(() => {
  'use strict';
  const HZ = 60, DT = 1 / HZ;
  const CARDS = [
    { name:'林地弓手', cost:100, cd:2.4, hp:112, desc:'向同路最前方的敌人连续射箭' },
    { name:'银叶圣树', cost:50, cd:4, hp:96, desc:'每 9 秒凝聚 25 点辉光' },
    { name:'寒霜法师', cost:125, cd:4.5, hp:102, desc:'冰霜法术使同路目标减速 50%' },
    { name:'矮人盾卫', cost:75, cd:5, hp:520, desc:'高耐久盾墙，拦住同路敌人' },
    { name:'龙焰陨星', cost:125, cd:10, hp:1, desc:'短暂蓄力，重创目标及相邻两路的敌人' }
  ].map(Object.freeze);
  const ENEMIES = [
    // health, units per second, melee damage, attack period
    [112,.36,22,1], [74,.61,14,.75], [300,.295,34,1.13], [920,.235,68,1.24],
    [136,.34,18,1], [112,.295,16,1.03], [152,.52,24,.83], [180,.31,22,1],
    [1800,.68,1,5]
  ];
  const validCell = (r,c) => Number.isInteger(r) && r>=0 && r<5 &&
                               Number.isInteger(c) && c>=0 && c<8;
  const decay = (x,delta) => x<=delta+1e-9 ? 0 : x-delta;

  // Wave groups. Each troop string lists the five lanes top to bottom.
  // - = clear, i infantry, g goblin, a armor, T troll, d drummer,
  // s shaman, w warg, f flag bearer, B final siege beast.
  const formations = [
    [
      [[4,'-i-i-'],[9,'g-i--'],[14,'---gi'],[19,'-a---'],[23,'i-g--'],[27,'---i-']],
      [[0,'g-i-a'],[4,'-g-g-'],[9,'--a--'],[12,'i--dg'],[16,'da---'],[20,'--gi-'],[24,'g---i'],[27,'--i--']],
      [[0,'a-d-a'],[3,'-g-i-'],[7,'i--ag'],[11,'-T-g-'],[15,'--i--'],[18,'g---i'],[22,'--dg-'],[25,'i-B-i'],[29,'---g-']]
    ],
    [
      [[3,'-i-g-'],[7,'i-d--'],[11,'--i-i'],[15,'-a-i-'],[19,'gs--g'],[23,'--g--']],
      [[0,'a--ad'],[3,'-g-i-'],[6,'i---g'],[9,'--a--'],[12,'ga--i'],[16,'-s-g-'],[20,'w-i-a'],[23,'--g--']],
      [[0,'i--ag'],[3,'g-i-g'],[6,'-as--'],[9,'--g-w'],[12,'a---a'],[15,'-iag-'],[18,'--g-i'],[21,'g--id'],[23,'-i---']],
      [[0,'a-d-a'],[3,'-a-s-'],[6,'i-i-g'],[9,'ig-Ti'],[12,'--g--'],[15,'-wa-i'],[18,'i---g'],[21,'gsB--'],[24,'g---i']]
    ],
    [
      [[3,'-i-g-'],[7,'g-d-i'],[10,'-a-i-'],[13,'i-g--'],[16,'-i-ga'],[20,'g--i-']],
      [[0,'a--ag'],[3,'g-g-i'],[6,'-s-i-'],[9,'i-a--'],[12,'-i-gg'],[15,'a--i-'],[18,'--g-f'],[20,'-g--g']],
      [[0,'-gag-'],[3,'a-d-i'],[6,'iw--a'],[9,'---fi'],[12,'-as-g'],[15,'i--gg'],[18,'g-i-a'],[20,'-g-g-']],
      [[0,'a-d-a'],[3,'ii-ai'],[6,'-asg-'],[9,'-gg-w'],[12,'a-f-i'],[15,'g--ag'],[18,'-a-id'],[20,'i-wg-']],
      [[0,'af-ia'],[3,'g-asi'],[6,'ii-gg'],[9,'-T---'],[12,'a-d-a'],[15,'--iw-'],[17,'g--sf'],[19,'i-B-g'],[21,'--ggg']]
    ]
  ];
  class GardenSim {
    constructor(stage=1) {
      this.stage = [1,2,3].includes(stage) ? stage : 1;
      this.hearts=3; this.dew=250; this.time=0; this.kills=0; this.phase='prep';
      this.plants=[]; this.bugs=[]; this.shots=[]; this.drops=[]; this.events=[];
      this.cards=CARDS.slice(); this.cooldowns=[0,0,0,0,0];
      this.heroGoals=[8,18,28]; this.heroUsed=[false,false,false]; this._frost=0;
      this.wave=0; this.progress=0; this.nextWaveIn=null;
      this._uid=0; this._ticks=0; this._acc=0; this._cursor=0; this._sky=0; this._breaches=0;
      this._length=[30,25,22][this.stage-1];
      const groups=formations[this.stage-1];
      this.waves=groups.length;
      this._orders=[];
      groups.forEach((wave,w) => wave.forEach(([at,ranks]) => {
        for(let r=0;r<5;r++) {
          const kind='igaTdswfB'.indexOf(ranks[r]);
          if(kind>=0) this._orders.push([HZ*(w*this._length+at),r,kind]);
        }
      }));
      this._total=this._orders.length+3;
      for (const [k,r,c] of [[0,0,1],[1,1,0],[2,2,2],[1,3,0],[3,3,3],[0,4,1]])
        this._plant(k,r,c);
      this._spawn(0,0,7.45); this._spawn(1,2,8.1); this._spawn(2,4,7.72);
    }
    _event(type,o,value=0) {
      this.events.push({type,id:o.id,x:o.x,row:o.row,kind:o.kind,value});
    }
    _plant(kind,row,col) {
      const hp=CARDS[kind].hp;
      const cool=kind===4 ? .68 : kind===1 ? 9 : 0;
      const p={id:++this._uid,kind,row,col,x:col+.5,hp,maxHp:hp,cool,kick:0,hit:0,aim:0};
      this.plants.push(p);
      return p;
    }
    _spawn(kind,row,x=8.58) {
      const stage=this.stage-1;
      const [base,speed,power,period]=ENEMIES[kind];
      const hp=kind===8 ? [1800,2050,2450][stage] : Math.round(base*(1+stage*.09));
      const b={id:++this._uid,kind,row,x,hp,maxHp:hp,slow:0,frozen:this._frost,hit:0,bite:0,
        walk:0,attacking:false,cool:0,speed:speed*(1+stage*.045),power,period,
        aura:0,boost:0,fury:0,heal:0,pulse:1.3,atGate:false,smashes:0};
      this.bugs.push(b);
      if(kind===8) this._event('boss',b,hp);
    }
    _drop(row,x,kind) {
      const d={id:++this._uid,kind,row,x,value:25,age:0,ttl:7};
      this.drops.push(d); this._event('drop',d,d.value);
    }
    _wave(n) {
      this.wave=n;
      this.nextWaveIn=n<this.waves?n*this._length-this.time:null;
      this._event('wave',{id:0,kind:0,x:4,row:2},n);
    }
    start() {
      if(this.phase!=='prep') return false;
      this.phase='play'; this._wave(1);
      return true;
    }
    place(kind,row,col) {
      if(!validCell(row,col) || !Number.isInteger(kind) || !CARDS[kind] ||
          (this.phase!=='play' && this.phase!=='prep') ||
          this.cooldowns[kind]>0 || this.dew<CARDS[kind].cost ||
          this.plants.some(p=>p.row===row && p.col===col)) return false;
      this.dew-=CARDS[kind].cost;
      if(this.phase==='play') this.cooldowns[kind]=CARDS[kind].cd;
      this._event('plant',this._plant(kind,row,col),CARDS[kind].cost);
      return true;
    }
    remove(row,col) {
      if(!validCell(row,col) || (this.phase!=='play' && this.phase!=='prep')) return false;
      const i=this.plants.findIndex(p=>p.row===row && p.col===col);
      if(i<0) return false;
      const p=this.plants.splice(i,1)[0];
      const refund=Math.floor(CARDS[p.kind].cost/2);
      this.dew+=refund; this._event('remove',p,refund);
      return true;
    }
    collect(id) {
      if(this.phase!=='play') return false;
      const i=this.drops.findIndex(d=>d.id===id);
      if(i<0) return false;
      const d=this.drops.splice(i,1)[0];
      this.dew+=d.value; this._event('collect',d,d.value);
      return true;
    }
    cast(i) {
      if(this.phase!=='play' || !Number.isInteger(i) || i<0 || i>=this.heroGoals.length ||
         this.heroUsed[i] || this.kills<this.heroGoals[i]) return false;
      if(i===1 ? this.hearts>=3 : !this.bugs.length) return false;
      this.heroUsed[i]=true;
      this._event('hero',{id:0,kind:i,x:4,row:2});
      if(i===0) {
        this._frost=5;
        for(const b of this.bugs) b.frozen=this._frost;
      } else if(i===1) {
        this.hearts++;
      } else {
        for(const b of this.bugs) this._strike(b,145,false,true);
        for(let j=this.bugs.length-1;j>=0;j--) if(this.bugs[j].hp===0) this.bugs.splice(j,1);
        this._resolve();
      }
      return true;
    }
    _strike(b,damage,frost,pierce=false) {
      if(b.hp<=0) return;
      // The siege beast's traveling mantle opens at the gate.
      if(b.kind===8 && !b.atGate && !pierce) damage=Math.ceil(damage*.2);
      b.hp=Math.max(0,b.hp-damage); b.hit=1;
      if(frost && b.kind!==8) b.slow=2.65;
      this._event('hit',b,damage);
      if(b.hp<=0) { this.kills++; this._event('death',b); }
    }
    _defenders() {
      const boss=this.bugs.find(b=>b.kind===8 && b.hp>0);
      for(let i=this.plants.length-1;i>=0;i--) {
        const p=this.plants[i];
        p.hit=decay(p.hit,DT*5); p.kick=decay(p.kick,DT*3.75);
        p.cool=decay(p.cool,DT);
        if(p.cool>0 || p.kind===3) continue;
        if(p.kind===1) {
          this._drop(p.row,p.x,1); p.cool=9; p.kick=1;
        } else if(p.kind===4) {
          this.plants.splice(i,1);
          this._event('burst',p,330);
          for(const b of this.bugs)
            if(Math.abs(b.row-p.row)<=1 && Math.abs(b.x-p.x)<=1.65)
              this._strike(b,330,false,true);
        } else {
          // With their own road clear, all defenders focus the siege beast.
          const local=this.bugs.some(b=>b.hp>0 && b.kind!==8 && b.row===p.row && b.x>=p.x-.22);
          if(!local && (!boss || boss.hp<=0)) {p.aim=0;continue;}
          const frost=p.kind===2;
          p.aim=local ? 0 : Math.atan2(boss.row-p.row,boss.x-p.x);
          const speed=frost ? 5.9 : 7.7;
          const ux=Math.cos(p.aim),uy=Math.sin(p.aim);
          this.shots.push({id:++this._uid,kind:p.kind,row:p.row+uy*.16,x:p.x+ux*.16,
            speed,damage:frost ? 19 : 24,target:local ? 0 : boss.id,
            vx:ux*speed,vrow:uy*speed,angle:p.aim});
          p.kick=1; p.cool=frost?1.4:1.06;
          this._event('shoot',p);
        }
      }
    }
    _projectiles() {
      for(let i=this.shots.length-1;i>=0;i--) {
        const s=this.shots[i],x0=s.x;
        if(s.target) {
          const b=this.bugs.find(b=>b.id===s.target && b.hp>0);
          if(!b) {this.shots.splice(i,1);continue;}
          const dx=b.x-s.x,dy=b.row-s.row,d=Math.hypot(dx,dy);
          if(d<=.48+s.speed*DT) {
            this._strike(b,s.damage,s.kind===2); this.shots.splice(i,1);
          } else {
            s.vx=s.speed*dx/d;s.vrow=s.speed*dy/d;s.angle=Math.atan2(dy,dx);
            s.x+=s.vx*DT;s.row+=s.vrow*DT;
          }
          continue;
        }
        s.x+=s.speed*DT;
        let victim=null;
        for(const b of this.bugs) {
          if(b.hp<=0 || b.kind===8 || b.row!==s.row || b.x<x0-.4 || b.x>s.x+(b.kind===3 ? .42 : .24)) continue;
          if(!victim || b.x<victim.x) victim=b;
        }
        if(victim) this._strike(victim,s.damage,s.kind===2);
        if(victim || s.x>9) this.shots.splice(i,1);
      }
    }
    _pulse(source) {
      source.aura=1; source.pulse=3;
      this._event('aura',source);
      for(const ally of this.bugs) {
        if(ally===source || ally.hp<=0 || ally.kind===8 || Math.abs(ally.row-source.row)>1 ||
            Math.abs(ally.x-source.x)>1.8) continue;
        if(source.kind===4) ally.boost=2.7;
        if(source.kind===7) ally.fury=2.7;
        if(source.kind===5 && ally.hp<ally.maxHp) {
          ally.hp=Math.min(ally.maxHp,ally.hp+28); ally.heal=1;
        }
      }
    }
    _siege(b) {
      if(!b.atGate) {
        const stride=Math.min(b.x-.05,b.speed*DT);
        b.walk+=stride; b.x-=stride;
        // A marker for an incoming meteor can never be trampled.
        for(let i=this.plants.length-1;i>=0;i--) {
          const p=this.plants[i];
          if(p.kind!==4 && p.row===b.row && Math.abs(p.x-b.x)<.67) {
            this.plants.splice(i,1); this._event('remove',p); b.bite=1;
          }
        }
        if(b.x<=.05) {
          b.x=.05; b.atGate=true; b.attacking=true; b.cool=4;
          this._event('gate',b,b.cool);
        }
      } else if((b.cool=decay(b.cool,DT))===0) {
        b.bite=1; b.smashes++; b.cool=b.period;
        this.hearts--; this._event('smash',b,this.hearts);
        if(this.hearts===0) this.phase='lose';
      }
    }
    _invaders() {
      for(let i=this.bugs.length-1;i>=0;i--) {
        const b=this.bugs[i];
        if(b.hp<=0) {this.bugs.splice(i,1); continue;}
        b.hit=decay(b.hit,DT*6); b.bite=decay(b.bite,DT*3.4);
        // Freeze suspends movement, auras, melee and the siege countdown.
        if(b.frozen>0) {b.frozen=decay(b.frozen,DT);continue;}
        if(b.kind===8) {
          this._siege(b);
          if(this.phase==='lose') return;
          continue;
        }
        b.slow=decay(b.slow,DT); b.boost=decay(b.boost,DT); b.fury=decay(b.fury,DT);
        b.aura=decay(b.aura,DT*1.8); b.heal=decay(b.heal,DT*1.8);
        if((b.kind===4 || b.kind===5 || b.kind===7) && (b.pulse=decay(b.pulse,DT))===0)
          this._pulse(b);
        const step=DT*(b.slow>0 ? .5 : 1);
        b.cool=decay(b.cool,step);
        let target=null;
        const reach=b.kind===3 ? .76 : .56;
        for(const p of this.plants) {
          if(p.kind===4 || p.row!==b.row || b.x-p.x>reach || p.x-b.x>.22) continue;
          if(!target || p.x>target.x) target=p;
        }
        b.attacking=!!target;
        if(target) {
          if(b.cool===0) {
            target.hp=Math.max(0,target.hp-Math.round(b.power*(b.fury>0 ? 1.35 : 1))); target.hit=1;
            b.cool=b.period; b.bite=1;
            if(target.hp===0) {
              this.plants.splice(this.plants.indexOf(target),1);
              this._event('remove',target);
            }
          }
        } else {
          const stride=b.speed*step*(b.boost>0 ? 1.28 : 1);
          b.walk+=stride; b.x-=stride;
          if(b.x<-.3) {
            this.bugs.splice(i,1); this.hearts--; this._breaches++;
            this._event('breach',b,this.hearts);
            if(this.hearts===0){this.phase='lose';return;}
          }
        }
      }
    }
    _tick() {
      this.time=++this._ticks/HZ;
      if(this.wave<this.waves) {
        if(this._ticks>=this.wave*this._length*HZ) this._wave(this.wave+1);
        else this.nextWaveIn=this.wave*this._length-this.time;
      }
      while(this._cursor<this._orders.length && this._orders[this._cursor][0]<=this._ticks) {
        const [,row,kind]=this._orders[this._cursor++];
        this._spawn(kind,row);
      }
      for(let i=0;i<5;i++) this.cooldowns[i]=decay(this.cooldowns[i],DT);
      for(let i=this.drops.length-1;i>=0;i--) {
        const d=this.drops[i];
        d.age+=DT; d.ttl=decay(d.ttl,DT);
        if(d.ttl===0) this.collect(d.id);
      }
      if((this._ticks-2*HZ)%(5*HZ)===0) {
        const seq=this._sky++;
        this._drop((seq*3+1)%5, 3.5+((seq*7+this.stage)%4),0);
      }
      this._defenders(); this._projectiles(); this._invaders();
      this._frost=decay(this._frost,DT);
      this._resolve();
    }
    _resolve() {
      this.progress=(this.kills+this._breaches)/this._total;
      if(this.phase==='play' && this._cursor===this._orders.length && !this.bugs.length) {
        this.phase='win'; this.progress=1;
      }
      if(this.phase!=='play') {
        for (const d of this.drops) { this.dew+=d.value; this._event('collect',d,d.value); }
        this.shots.length=0; this.drops.length=0; this.nextWaveIn=null;
      }
    }
    step(dt) {
      if(this.phase!=='play' || !Number.isFinite(dt) || dt<=0) return false;
      this._acc+=dt*HZ;
      while(this._acc>=1-1e-9 && this.phase==='play') {this._acc-=1;this._tick();}
      return true;
    }
  }
  globalThis.GardenSim=GardenSim;
})();
