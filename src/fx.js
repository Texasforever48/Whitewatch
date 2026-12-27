// The first use of each sound bakes a short mono sample. Combat then only
// needs a buffer source per cue, even for layered impacts and glassy tails.
globalThis.SiegeFX = (() => {
  const rate = 24000, tau = 2 * Math.PI;
  const gap = {shoot:.115, frost:.14, hit:.095, death:.15, burst:.18,
    collect:.065, select:.045, plant:.06, error:.18, breach:.24, wave:.4};
  const levels = {
    select:.135, cancel:.105, start:.34, plant:.22, remove:.16, collect:.18,
    shoot:.105, frost:.094, hit:.098, death:.155, burst:.35, wave:.285,
    breach:.35, win:.26, lose:.315, error:.16, pause:.11
  };

  function bake(ctx, name) {
    const layers = [];
    // Layers use seconds, a peak envelope, then either a swept oscillator
    // or noise band-pass filtered between two cutoff frequencies.
    const add = (at, len, gain, from, to, attack=.002, noise=false) =>
      layers.push({at, len, gain, from, to, attack, noise});
    const air = (at, len, gain, low, high, attack) =>
      add(at, len, gain, low, high, attack, true);
    function knock(at, freq, gain) {
      air(at,.085,gain*.6,220,2400);
      add(at,.14,gain,freq*1.7,freq);
      add(at,.063,gain*.36,freq*3.1,freq*2.4);
    }
    function glint(at, freq, gain, len) {
      add(at,len,gain,freq,freq,.007);
      add(at,len*.91,gain*.55,freq+5,freq+7,.011);
      add(at,len*.49,gain*.55,freq*2.17,freq*2.15,.004);
      air(at,len*.38,gain*.28,1800,5300,.012);
    }
    switch (name) {
      case 'select': knock(0,420,.54); glint(.006,1210,.45,.18); break;
      case 'cancel': air(0,.16,.6,450,1380,.013); knock(.018,302,.58); break;
      case 'pause': knock(0,335,1); air(0,.095,.5,810,3300); break;
      case 'error': knock(0,105,1); air(0,.15,.55,110,530,.006); break;
      case 'plant':
        knock(0,147,1); air(.008,.3,.45,470,2700,.024);
        glint(.048,743,.34,.37); break;
      case 'remove':
        air(0,.28,.75,380,1750,.032); add(0,.18,.55,360,127,.02); break;
      case 'collect':
        glint(0,1075,1,.49); add(0,.097,.72,630,1075,.01); break;
      case 'shoot':
        // Bowstring snap, then a feathered rush.
        add(0,.118,.9,315,173); add(0,.066,.25,650,431);
        air(0,.048,.65,600,4800); air(.015,.23,.56,420,1780,.023); break;
      case 'frost':
        air(0,.32,.69,940,3540,.03); glint(.021,1450,.4,.355);
        add(0,.18,.36,940,1550,.015); break;
      case 'hit': knock(0,192,1); air(0,.067,.75,510,1660); break;
      case 'death':
        air(0,.37,.94,72,390,.023); add(0,.31,.62,137,72,.022);
        add(0,.27,.31,281,139,.018); knock(.117,93,.65); break;
      case 'burst': case 'breach': case 'lose': {
        const loss = name==='lose', gate = name==='breach';
        knock(0,gate ? 139 : 95,1);
        add(0,.63,1.2,142,43,.007);
        air(0,loss ? 1.62 : .92,1.28,36,360,.011);
        air(.02,.48,.48,310,2400,.012);
        if (gate) glint(.012,482,.43,.66);
        if (loss) add(.07,1.36,.64,116,42,.08);
        for(let i=0;i<5;i++) knock(.09+.023*i*i,144+i*31,.42-i*.065);
        break;
      }
      case 'start': case 'wave': {
        const start = name==='start';
        knock(0,97,.91);
        air(.01,.68,.53,70,730,.055);
        // A single, slightly unstable, distant horn blast.
        for(let i=1;i<=5;i++) add(.01,.87,i===2 ? .6 : .68/i,113*i,117*i,.085);
        if (start) glint(.016,613,.41,.65);
        break;
      }
      case 'win':
        air(0,1.35,.72,240,1700,.12);
        glint(.03,692,.56,1.32);
        glint(.035,1535,.22,1.04);
        air(.065,1.05,.28,1000,5300,.15);
        break;
    }
    const n = Math.ceil(rate * Math.max(...layers.map(l => l.at+l.len))) + 1;
    const buf = ctx.createBuffer(1,n,rate), a = buf.getChannelData(0);
    for(const l of layers) {
      const off = Math.round(l.at*rate), length = Math.floor(l.len*rate);
      const low = 1-Math.exp(-tau*l.from/rate), high = 1-Math.exp(-tau*l.to/rate);
      const fall = Math.exp(-5/length), rise = Math.exp(-1/(rate*l.attack));
      const speed = (l.to-l.from) * tau / (length*rate);
      let hp=0, lp=0, phase=0, envelope=1, onset=1;
      for(let i=0;i<length;i++) {
        let s;
        if (l.noise) {
          const w = Math.random()*2-1;
          lp += high*(w-lp); hp += low*(w-hp);
          s = (lp-hp)*2.2;
        } else {
          phase += tau*l.from/rate + speed*i;
          s = Math.sin(phase);
        }
        a[off+i] += l.gain * s * (1-onset)*envelope*Math.min(1,(length-i)/96);
        onset *= rise; envelope *= fall;
      }
    }
    let peak=.001;
    for(let i=0;i<n;i++) peak=Math.max(peak,Math.abs(a[i]));
    const scale = levels[name]/peak;
    for(let i=0;i<n;i++) a[i]*=scale;
    return buf;
  }

  return class SiegeFX {
    constructor(){
      this.ctx=null; this.muted=false; this.active=0;
      this.samples=new Map(); this.last=new Map();
    }
    unlock(){
      try {
        if (!this.ctx || this.ctx.state==='closed') {
          const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
          if (!Audio) return;
          const ctx = new Audio(), bus = ctx.createGain();
          bus.gain.value = this.muted ? 0 : .85;
          bus.connect(ctx.destination);
          this.ctx=ctx; this.bus=bus; this.last.clear();
        }
        if (this.ctx.state!=='running') this.ctx.resume()?.catch(()=>{});
      } catch {}
    }
    setMuted(value){
      this.muted=!!value;
      try {
        if(this.bus) this.bus.gain.setTargetAtTime(this.muted ? 0 : .85, this.ctx.currentTime, .009);
      } catch {}
    }
    play(name,kind=0){
      const ctx=this.ctx;
      if(this.muted || !ctx || ctx.state==='closed') return;
      if(name==='shoot' && kind===2) name='frost';
      if(!Object.hasOwn(levels,name)) return;
      const t=ctx.currentTime;
      if(t-(this.last.get(name) ?? -1)<(gap[name] || .055)) return;
      if(this.active >= (levels[name]<.17 ? 8 : 16)) return;
      try {
        if(!this.samples.has(name)) this.samples.set(name,bake(ctx,name));
        const src=ctx.createBufferSource();
        src.buffer=this.samples.get(name);
        src.playbackRate.value=1+(Math.random()-.5)*(levels[name]<.17 ? .17 : .06);
        src.connect(this.bus);
        src.onended=()=>{ this.active--; src.disconnect(); };
        src.start();
        this.active++;
        this.last.set(name,t);
      } catch {}
    }
  };
})();
