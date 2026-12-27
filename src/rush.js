// Optional single-wave scenario with all of the special troops visible in the first ten seconds.
globalThis.SiegeRush=class SiegeRush extends GardenSim {
 constructor() {
  super(3);this.rush=true;this.waves=1;this.dew=425;this.heroGoals=[4,8,12];
  this.bugs.length=0;this.plants.length=0;
  for(const [k,r,c] of [[0,0,1],[1,1,0],[0,1,1],[1,2,0],[2,2,2],[1,3,0],[2,3,2],[0,4,1],[0,0,2],[0,1,2],[0,3,1],[0,4,2],[3,0,4],[3,4,4]])this._plant(k,r,c);
  for(const [k,r,x] of [[7,0,7.3],[4,1,7.9],[8,2,7.1],[5,3,8.1],[6,4,7.35]])this._spawn(k,r,x);
  this.bugs[2].hp=this.bugs[2].maxHp=2140;
  this.events.length=0;
  this._orders=[[.5,1,1],[1,3,0],[1,4,0],[2,0,2],[3,3,3],[4,1,6],[4.6,4,1],[5,0,0],[6,2,1],[7.5,1,0],[9,0,4],[10,3,2],[10.5,4,0],[12,4,1],[13,1,1],[13.5,0,1],[15,3,0]].map(([time,row,k])=>[time*60,row,k]);
  this._total=this._orders.length+this.bugs.length;
 }
 start(){
  if(!super.start())return false;
  this._event('boss',this.bugs[2],this.bugs[2].hp);return true;
 }
};
