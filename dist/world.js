'use strict';
const routes=[
{land:[[-340,700,990],[790,614,260],[1190,675,690],[2010,552,270],[2400,648,540,2],[3050,580,610],[3810,458,245],[4150,585,490,2],[4780,649,590],[5490,510,255],[5860,615,270],[6240,680,920]],
people:[['deer',2,1380],['son',5,3270],['giong',8,5120],['but',11,6580]],
buds:[[0,548,95],[1,722,119],[1,918,96],[2,1780,100],[3,2130,93],[4,2640,98],[5,3550,122],[6,3930,99],[7,4380,100],[9,5620,96],[10,5990,106],[11,6360,105]],
foes:[['tree',4,2740,112],['fox',7,4410,141],['tree',8,4890,57]],bell:6870},
{land:[[-260,680,1110],[995,552,260,1,62],[1400,655,535,2],[2070,540,260],[2440,455,255,1,51],[2840,595,620],[3580,675,390,2],[4160,547,310,1,72],[4620,610,660],[5460,523,370,2,60],[5990,644,445],[6630,495,280,1,50],[7060,653,865]],
people:[['chu',0,641],['tien',5,3180],['thuy',8,4980],['turtle',10,6250],['long',12,7370]],
buds:[[0,490,90],[1,1125,90],[2,1560,120],[3,2200,95],[4,2560,107],[5,2930,85],[6,3760,96],[7,4300,100],[8,5180,96],[9,5640,108],[11,6770,100],[12,7150,100]],
foes:[['fish',2,1700,142],['fish',5,3350,62],['tree',6,3840,70],['fish',8,4740,70],['fish',10,6080,54]],bell:7650},
{land:[[-200,685,1020],[1020,564,270,1,50],[1490,450,245],[1880,620,600],[2670,510,421,2,60],[3310,590,255],[3770,450,246,1,48],[4190,613,570],[4950,500,270,1,70],[5390,638,410,2],[6010,556,610],[6800,444,275,1,65],[7260,565,240],[7670,660,860]],
people:[['cuoi',0,626],['hang',3,2200],['lieu',7,4520],['thach',10,6320],['au',13,7980]],
buds:[[0,493,110],[1,1140,99],[2,1615,92],[3,2020,103],[4,2880,95],[5,3430,95],[6,3890,95],[7,4300,118],[8,5085,98],[9,5580,100],[11,6930,91],[12,7380,97]],
foes:[['fox',3,2350,73],['fish',4,2860,112],['tree',7,4310,73],['fox',9,5620,128],['fish',10,6460,90],['fox',12,7400,48]],bell:8280}];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),REQ=7;
function newSave(){return {level:0,open:0,spots:[0,0,0],found:[[],[],[]],calm:[[],[],[]],met:['tam','bird'],gift:'',done:[false,false,false]}}
function adventure(save,events){
 const level=save.level,route=routes[level],found=save.found[level],calm=save.calm[level];
 const gifts=()=>save.met.includes('lieu'),max=()=>4+Number(save.gift==='heart'||gifts());
 const floors=route.land.map(([x,base,w,type,amp=0],id)=>({x,base,y:base,w,type:type??(w<485?1:0),amp,id}));
 const people=route.people.map(([id,i,x])=>({id,i,x,floor:floors[i]}));
 const final=floors.at(-1),bell={id:'bell',i:final.id,x:route.bell,floor:final};
 const flowers=route.buds.map(([i,x,h],id)=>({id,x,h,floor:floors[i],got:found.includes(id)}));
 const foes=route.foes.map(([name,i,x,range],id)=>({id,name,x,y:floors[i].base,dir:-1,start:x,range,floor:floors[i],gone:calm.includes(id)}));
 const hero={x:0,y:0,vx:0,vy:0,dir:1,hp:max(),inv:0,ground:0,jumps:0,step:0};
 const bird={x:0,y:0,to:null,cool:0},keys={left:false,right:false};
 let t=0,coyote=0,buffer=0,safe,stop=false,target=null;
 function reset(pos=save.spots[level]){
  const f=floors[pos]||floors[0];
  hero.x=pos?f.x+Math.min(f.w*.45,132):320;hero.y=f.y;hero.ground=f.id;
  hero.vx=hero.vy=hero.jumps=0;hero.dir=1;buffer=0;coyote=.115;
  bird.x=hero.x-112;bird.y=hero.y-177;bird.to=null;bird.cool=0;
  safe={id:f.id,x:hero.x};stop=false;target=null;
 }
 reset();
 if(foes.some(o=>!o.gone&&o.floor.id===hero.ground))hero.inv=1.5;
 const near=()=>[bell,...people].find(n=>Math.abs(n.x-hero.x)<155&&Math.abs(n.floor.y-hero.y)<105);
 function grab(o){
  if(o.got)return;
  o.got=true;found.push(o.id);events('lotus',o.x,o.floor.y-o.h,found.length);
 }
 function hurt(fall){
  if(stop||(!fall&&hero.inv>0))return;
  hero.hp--;hero.inv=1.6;events('hit',hero.x,hero.y-80,fall);
  if(hero.hp<=0){stop=true;events('down');return}
  if(fall){const s=safe;reset(s.id);hero.x=s.x;keys.left=keys.right=false;bird.x=s.x-100;safe=s;events('spawn')}
  else{hero.vy=-360;hero.ground=-1;hero.vx=-hero.dir*205}
 }
 function sing(){
  if(stop||bird.cool>0)return;
  const reach=(save.gift==='wing'||gifts())?680:455;
  const dist=o=>Math.hypot(o.x-hero.x,o.floor.y-(o.h||60)-hero.y+80);
  let close=list=>list.filter(o=>dist(o)<reach).sort((a,b)=>dist(a)-dist(b))[0];
  let goal=close(foes.filter(o=>!o.gone))||close(flowers.filter(o=>!o.got));
  bird.to={item:goal,time:0,x0:bird.x,y0:bird.y,x:hero.x+hero.dir*200,y:hero.y-200};
  bird.cool=.67;events('sing',bird.x,bird.y)
 }
 function tick(dt){
  if(stop)return;
  t+=dt;hero.inv=Math.max(0,hero.inv-dt);bird.cool=Math.max(0,bird.cool-dt);
  for(const f of floors){
   f.prev=f.y;f.y=f.base+f.amp*Math.sin(t*1.55+f.id);
   if(hero.ground===f.id)hero.y=f.y;
  }
  let dir=Number(keys.right)-Number(keys.left);
  if(target!=null){
   if(dir||Math.abs(hero.x-target)<9)target=null;
   else {
    dir=Math.sign(target-hero.x);
    const f=floors[hero.ground],next=floors[hero.ground+dir];
    if(f&&next&&((dir>0&&target>f.x+f.w&&hero.x>f.x+f.w-43)||(dir<0&&target<f.x&&hero.x<f.x+43)))buffer=.13;
    if(!f&&hero.jumps===1&&hero.vy>140){
     const edge=floors[safe.id+dir];
     if(edge&&(hero.y>edge.y-42||Math.abs((dir>0?edge.x:edge.x+edge.w)-hero.x)>97))buffer=.1;
    }
   }
  }
  if(dir)hero.dir=dir;
  hero.vx+=clamp(dir*415-hero.vx,-dt*3700,dt*3700);
  if(hero.ground!==-1){coyote=.12;hero.jumps=0}else coyote=Math.max(0,coyote-dt);
  if(buffer>0){
   if(coyote>0||hero.jumps<2){
    hero.jumps=coyote>0?1:2;hero.vy=hero.jumps===1?-895:-815;hero.ground=-1;
    coyote=buffer=0;events('jump',hero.x,hero.y,hero.jumps)
   }else buffer-=dt;
  }
  const old=hero.y;
  hero.x=clamp(hero.x+hero.vx*dt,65,bell.x+133);
  hero.vy=Math.min(1290,hero.vy+2160*dt);hero.y+=hero.vy*dt;
  const prev=hero.ground;hero.ground=-1;
  for(const f of floors){
   if(hero.x<f.x-11||hero.x>f.x+f.w+11)continue;
   if((old<=f.prev+2.2&&hero.y>=f.y&&hero.vy>=0)||prev===f.id){
    if(prev!==f.id&&hero.vy>350)events('land',hero.x,f.y);
    hero.y=f.y;hero.ground=f.id;hero.vy=0;
    if(hero.x>f.x+34&&hero.x<f.x+f.w-34&&f.id!==safe.id){
     safe={id:f.id,x:clamp(hero.x,f.x+58,f.x+f.w-58)};
     if(save.spots[level]!==f.id){save.spots[level]=f.id;events('save')}
    }break
   }
  }
  if(hero.ground>=0)hero.step+=Math.abs(hero.vx)*dt;
  if(hero.y>1030){hurt(true);return}
  for(const o of flowers)if(!o.got&&Math.abs(hero.x-o.x)<62&&o.floor.y-o.h<hero.y+22&&o.floor.y-o.h>hero.y-171)grab(o);
  for(const f of foes){
   if(f.gone)continue;
   const phase=t*1.64+f.id;
   f.x=f.start+Math.sin(phase)*f.range;f.dir=Math.cos(phase)>0?1:-1;
   f.y=f.floor.y-(f.name==='fish'?55+Math.sin(t*3)*28:0);
  }
  if(bird.to){
   const a=bird.to,o=a.item,u=Math.min(1,(a.time+=dt)/.30);
   bird.x=a.x0+((o?o.x:a.x)-a.x0)*u;
   bird.y=a.y0+((o?(o.name?o.y-43:o.floor.y-o.h):a.y)-a.y0)*u-Math.sin(u*Math.PI)*74;
   if(u>=1){
    if(o?.name){o.gone=true;calm.push(o.id);if(!save.met.includes(o.name))save.met.push(o.name);events('calm',o.x,o.y-45,o.name)}
    else if(o)grab(o);
    bird.to=null;
   }
  }else{
   bird.x+=(hero.x-hero.dir*103-bird.x)*Math.min(1,dt*7);
   bird.y+=(hero.y-176+Math.sin(t*3)*12-bird.y)*Math.min(1,dt*6)
  }
  for(const f of foes)if(!f.gone&&Math.abs(f.x-hero.x)<65&&hero.y>f.y-74&&hero.y<f.y+133)hurt(false);
 }
 return {hero,floors,people,flowers,foes,bird,bell,keys,near,max,tick,reset,sing,jump(){buffer=.13},walk(x){target=x},release(){keys.left=keys.right=false;target=null;buffer=0},get time(){return t}}
}
if(typeof module!=='undefined')module.exports={adventure,routes,newSave};
