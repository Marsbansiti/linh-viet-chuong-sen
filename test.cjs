const assert=require("node:assert/strict");
const {adventure,routes,newSave}=require('./dist/world.js');
for(let level=0;level<3;level++){
 for(let method of ['mouse','keys']){
  const s=newSave();s.level=level;let hits=0,falls=0,route=[],encounters=new Set();
  const w=adventure(s,(e,x,y,t)=>{if(e==='hit'){hits++;if(t)falls++}});
  const p=w.hero;
  function go(x){
   if(method==='mouse')w.walk(x);
   let attempt=0;
   while(++attempt<600){
    if(w.bird.cool===0)w.sing();
    if(method==='keys'){
     w.keys.right=p.x<x-20;
     const f=w.floors[p.ground];
     if(f&&x>f.x+f.w&&p.x>f.x+f.w-48)w.jump();
     if(!f&&p.jumps===1&&p.vy>=120)w.jump();
    }
    w.tick(.01);
    if(route.at(-1)!==p.ground&&p.ground>=0)route.push(p.ground);
    if(w.near())encounters.add(w.near().id);
    if(Math.abs(p.x-x)<34&&p.ground>=0&&Math.abs(p.vx)<2)return
   }
   throw Error('Level '+level+' '+method+' target '+x+' failed '+JSON.stringify({p,hits,falls,route}))
  }
  for(const f of w.floors){
   for(let n of w.people.filter(n=>n.floor===f))go(n.x);
   if(f.id<w.floors.length-1)go(f.x+f.w-65);
   else go(w.bell.x);
  }
  assert.equal(w.near().id,'bell');
  assert.equal(route.length,w.floors.length);
  assert.equal(encounters.size,w.people.length+1);
  assert.equal(falls,0);assert.equal(s.found[level].length,12);
  assert.equal(s.calm[level].length,w.foes.length);
  const loaded=adventure(JSON.parse(JSON.stringify(s)),()=>{});
  assert.equal(loaded.hero.ground,w.floors.length-1);
  assert(loaded.flowers.every(o=>o.got));
  console.log({level,method,encounters:[...encounters],lotuses:s.found[level].length,calmed:s.calm[level].length,hits,falls})
 }
}
let s=newSave(),drops=0;const w=adventure(s,e=>{if(e==='down')drops++});
for(let tries=0;tries<4;tries++){w.keys.right=true;for(let n=0;n<250;n++)w.tick(.01)}
assert.equal(drops,1);
for(let level=0;level<3;level++){
 for(let i=0;i<routes[level].land.length;i++){
  const save=newSave();save.level=level;save.spots[level]=i;
  const game=adventure(save,()=>{});
  for(const spirit of game.foes)assert([spirit.x,spirit.y].every(Number.isFinite));
  for(let t=0;t<10;t++)game.tick(.01);
  assert.equal(game.hero.ground,i);
  assert.equal(game.hero.hp,4)
 }
}
console.log('All 39 checkpoint loads, restart and heart depletion passed')
