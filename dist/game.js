'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),g=stage.getContext('2d',{alpha:false}),panel=$('panel');
const art={},sprites={},PI=Math.PI,rand=Math.random;
const crop=(sheet,spec)=>Object.entries(spec).forEach(([id,r])=>sprites[id]=[sheet,...r]);
crop('cast',{tam:[25,4,265,316],run:[405,6,305,305],stride:[795,6,286,310],jump:[1177,1,305,284],
deer:[70,323,270,332],son:[437,312,277,341],thuy:[807,324,325,329],giong:[1217,311,308,344],
au:[74,657,275,361],long:[443,660,294,358],chu:[829,669,233,349],lieu:[1215,656,286,364]});
crop('extras',{lotus:[24,30,370,287],bird:[417,12,313,306],bell:[824,2,247,329],turtle:[1148,64,375,223],
fox:[22,333,362,286],fish:[403,343,356,271],tree:[781,331,351,292],but:[1174,311,330,318],
tien:[61,628,310,391],cuoi:[390,643,347,375],hang:[775,630,365,387],thach:[1166,637,333,381]});
crop('ground',{big:[9,14,1518,337],pad:[12,331,470,278],wood:[499,397,1029,205],leaf:[12,626,579,375],lamp:[615,585,272,414],bloom:[930,611,600,390]});
const getStore=(key,alt)=>{try{return JSON.parse(localStorage.getItem('lv3-'+key))??alt}catch(e){return alt}};
const put=(key,value)=>{try{localStorage.setItem('lv3-'+key,JSON.stringify(value))}catch(e){}};
let save=getStore('tale',newSave()),lang=getStore('lang','vi'),music=getStore('music',true);
const keep=()=>put('tale',save),T=s=>s.split('|')[lang==='vi'?0:1]??s.split('|')[0],icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const artTag=(name,c='art')=>'<canvas class="'+c+'" width="360" height="360" data-sprite="'+name+'"></canvas>';
function fillArt(root=document){
 for(const canvas of root.querySelectorAll('canvas[data-sprite]')){
  const [img,x,y,w,h]=sprites[canvas.dataset.sprite],ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
  const z=Math.min(W/w,H/h);ctx.clearRect(0,0,W,H);ctx.imageSmoothingQuality='high';
  if(canvas.classList.contains('face'))ctx.drawImage(art[img],114,8,161,161,0,0,W,H);
  else ctx.drawImage(art[img],x,y,w,h,(W-w*z)/2,(H-h*z)/2,w*z,h*z)
 }
}
let world,mode='',ready=false,W,H,offsetY,camera=0,particles=[],toastTimer,raf,ac,bus,beat=0,clock=0,wasNear,dialogue,activeBio='tam',songIndex=0,playing=false,repeatID=0;
const isTouch=matchMedia('(pointer:coarse), (max-width:800px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const time=()=>world.time;
function resize(){
 const scale=Math.min(2,devicePixelRatio||1,2550/innerWidth);
 stage.width=Math.round(innerWidth*scale);stage.height=Math.round(innerHeight*scale);
 W=clamp(innerWidth/innerHeight*1090,735,1600)+clamp((innerWidth/innerHeight-1.78)*410,0,175);H=Math.max(815,W*innerHeight/innerWidth);offsetY=(H-900)*(H<900?.39:.56);
 g.setTransform(stage.width/W,0,0,stage.height/H,0,0);
 g.imageSmoothingQuality='high';if(world){camera=aim();scene(0)}
}
const aim=()=>clamp(world.hero.x-Math.max(Math.min(W*.35,525),Math.min(310,W*.44)),0,world.bell.x+260-W);
function wake(){
 if(!music||document.hidden)return;
 try{
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.42;bus.connect(ac.destination);clock=0}
 if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch(e){}
}
function tone(freq,duration=.55,volume=.16,delay=0,kind='sine',bend){
 if(!music||!ac||ac.state!=='running')return;
 const start=ac.currentTime+delay,osc=ac.createOscillator(),v=ac.createGain();
 osc.type=kind;osc.frequency.value=freq;if(bend)osc.frequency.exponentialRampToValueAtTime(bend,start+duration*.65);
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(volume,start+.012);v.gain.exponentialRampToValueAtTime(.0001,start+duration);
 osc.connect(v);v.connect(bus);osc.start(start);osc.stop(start+duration+.02)
}
function pluck(f,delay=0,vol=.2){
 tone(f,1.4,vol,delay);tone(f*2.01,.52,vol*.38,delay);tone(f*3.01,.25,vol*.17,delay);tone(f,1.5,vol*.12,delay+.19)
}
function score(dt){
 if(!music||!ac||mode)return;
 clock-=dt;if(clock>0)return;
 const a=[[0,4,5,7,5,4,2,4,0,2,4,5,7,9,5,4],[0,2,5,4,2,0,4,5,7,4,5,2,0,4,2,0],[4,5,7,9,7,5,4,2,4,2,0,2,5,4,2,0]][save.level];
 const notes=[196,220,247,294,330,392,440,494,588,660];
 let i=beat%16,f=notes[a[i]];
 if(beat%4===0){tone(notes[[0,3,1,0][i/4]]/2,3,.09);tone(105,.27,.15,0,'sine',48)}
 if(beat%4===2)tone(760,.09,.038,0,'triangle',510);
 pluck(f,0,.068);if(i===5||i===12)pluck(f*1.5,.185,.025);
 beat++;clock+=[.57,.55,.51][save.level]*(i%4===3?1.8:1)
}
function toast(s,ms=2600){
 clearTimeout(toastTimer);$('toast').textContent=T(s);$('toast').classList.add('show');
 toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function emit(x,y,n=12,color='#ffda69',speed=150){
 if(reduced)return;for(let i=0;i<n;i++){
 const a=rand()*2*PI;particles.push({x,y,dx:Math.cos(a)*rand()*speed,dy:Math.sin(a)*rand()*speed-42,life:.45+rand()*.5,color,r:2+rand()*5})}
}
function signal(type,x,y,p){
 switch(type){
 case 'lotus':pluck([523,587,659,784,880][(p-1)%5]);emit(x,y,17);if(p===REQ)toast('Đủ sen rồi! Hãy tìm chuông ở cuối đường.|Enough lotuses! Find the bell at the end of the path.');if(p===12){world.hero.hp=world.max();toast('Đã hái đủ 12 đóa sen · Hồi đầy tim|All 12 lotuses · Hearts restored')}break;
 case 'jump':tone(277,.21,.085,0,'sine',p===2?835:560);emit(x,y,p===2?16:7,p===2?'#fff6bf':'#eecc7d',117);break;
 case 'land':tone(107,.11,.09,0,'sine',46);emit(x,y-2,5,'#f4d287',76);break;
 case 'hit':tone(192,.38,.26,0,'triangle',75);emit(x,y,18,'#ff6543');if(world.hero.hp>0)toast(p?'Nhảy hai lần để vượt qua vực.|Jump twice to cross wider gaps.':isTouch.matches?'Chạm vào nút chim để xoa dịu yêu tinh.|Tap the bird to calm nearby spirits.':'Nhấn J để xoa dịu yêu tinh.|Press J to calm nearby spirits.',1900);break;
 case 'sing':tone(932,.18,.1,0,'sine',1480);tone(1360,.22,.09,.10,'sine',1010);break;
 case 'calm':emit(x,y,24,'#b9ffea',210);pluck(392);pluck(587,.12);break;
 case 'spawn':camera=aim();clearKeys();break;
 case 'down':openPanel('down');break;
 }
 if(['save','lotus','calm'].includes(type))keep();
 if(['hit','lotus','calm'].includes(type))meters()
}
function startLevel(i){
 save.level=i;world=adventure(save,signal);camera=aim();particles=[];wasNear=null;
 $('action').hidden=true;$('toast').classList.remove('show');beat=clock=0;
 update();closePanel();keep()
}
function img(name,x,y,h,flip=false,w=0,anchor=.5){
 const [key,sx,sy,sw,sh]=sprites[name];w=w||sw/sh*h;
 if(flip){g.save();g.translate(x,0);g.scale(-1,1);x=0}
 g.drawImage(art[key],sx,sy,sw,sh,x-w*anchor,y-h,w,h);
 if(flip)g.restore()
}
function halo(x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r)
}
function dot(x,y,r,color){g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=color;g.fill()}
function star(x,y,r,c){
 g.fillStyle=c;g.beginPath();g.moveTo(x-r*.77,y);g.quadraticCurveTo(x,y,x,y-r);g.quadraticCurveTo(x,y,x+r*.77,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r*.77,y);g.fill()
}
const flecks=Array.from({length:94},()=>[rand(),rand(),rand()+.1,rand()*6.28]);
function back(){
 const image=art[chapters[save.level].back],t=reduced?0:time(),ratio=innerWidth/innerHeight;
 let bw=Math.max(W*1.025,Math.min(H*1.61,Math.max(1500,W*1.06))),bh=Math.max(925,bw*.5625*ratio*H/W);
 if(H>1110){bh=Math.min(1430,Math.max(1040,H*.82));bw=bh*1.76}
 const pan=clamp(camera/(world.bell.x-W+260),0,1);
 const x=-(bw-W)*(W<1200?.30+.45*pan:.33+.65*pan),y=H<885?-.046*H:offsetY+(900-bh)*.5;
 const edgeY=y+bh;
 g.fillStyle='#061e26';g.fillRect(0,0,W,H);
 g.drawImage(image,x,y,bw,bh);
 if(edgeY<H){
  const base=g.createLinearGradient(0,edgeY-Math.min(190,bh*.16),0,edgeY-1);
  base.addColorStop(0,'#061e2600');base.addColorStop(1,'#061e26');g.fillStyle=base;
  g.fillRect(0,edgeY-Math.min(190,bh*.16),W,Math.min(190,bh*.16)+2)
 }
 if(y>0){
  const shade=g.createLinearGradient(0,y,0,y+156);shade.addColorStop(0,'#061e26');shade.addColorStop(1,'#061e2600');
  g.fillStyle=shade;g.fillRect(0,y-2,W,159)
 }
 if(!reduced&&save.level===0){
  g.save();g.globalCompositeOperation='screen';
  for(const [a,b,s] of [[.157,.226,.065],[.094,.342,.04],[.906,.215,.059],[.95,.46,.031]]){
   g.globalAlpha=.28+.1*Math.sin(2.6*t+a*12);halo(x+a*bw,y+b*bh,s*bw,'#ff8122')
  }
  g.globalAlpha=1;
  for(let j=0;j<16;j++){
   const q=(t*.57+j*.161)%1;
   g.fillStyle='rgba(199,255,247,'+(.3*Math.sin(q*PI))+')';g.fillRect(x+bw*(.713+Math.sin(j*5)*.013-.023*q),y+bh*(.52+q*.214),1.3,18)
  }g.restore()
 }
 for(let i=0;i<flecks.length;i++){
  const [a,b,s,d]=flecks[i],u=((a*W-camera*.2*s+13*t*s+22*Math.sin(d+t*.6))%W+W)%W;
  const v=H-((b*H+18*s*t)%H)+Math.sin(d+t)*14;
  g.globalAlpha=.58+.32*Math.sin(t*1.7+d);
  if(save.level===1){g.strokeStyle='#bffbff';g.lineWidth=1.4;g.beginPath();g.arc(u,v,6*s,0,PI*2);g.stroke()}
  else if(i%5===0){g.save();g.translate(u,v);g.rotate(t*.94+d);g.fillStyle=save.level===0?'#fa6c47':'#f23c38';g.beginPath();g.ellipse(0,0,9*s,3.7*s,0,0,PI*2);g.fill();g.restore()}
  else{halo(u,v,s*12,'#ffe14f95');dot(u,v,2.7*s,'#fffac3')}
 }
 g.globalAlpha=1
}
function floor(f){
 const {x,w,y,type}=f;
 if(type===0){
  const h=clamp(w*.269,185,295);
  if(f.id===0||f===world.bell.floor){
    const grad=g.createLinearGradient(0,y+11,0,y+225);grad.addColorStop(0,'#0a3331');grad.addColorStop(1,'#01151e');
    g.fillStyle=grad;g.beginPath();g.moveTo(x+w*.025,y+35);g.lineTo(x+w*.975,y+35);g.lineTo(x+w*.925,y+85);g.lineTo(x+w*.90,y+126);g.lineTo(x+w*.874,y+140);g.lineTo(x+w*.89,y+197);g.lineTo(x+w*.86,y+230);g.lineTo(x+w*.87,y+520);g.lineTo(x+w*.094,y+520);g.lineTo(x+w*.118,y+172);g.lineTo(x+w*.079,y+122);g.fill();
    img('leaf',x+w*.73,y+323,229,true);img('leaf',x+w*.285,y+302,223);if(H>1200)img('bloom',x+w*.56,y+492,259)
  }
  g.save();g.beginPath();g.rect(x-13,y-h*.32,w+26,h*.96);g.rect(x+.29*w,y+h*.6,w*.69,h*.12);g.clip();
  img('big',x+w/2,y+h*.70,h,false,w+20);g.restore()
 }else if(type===1){
  let h=w*.51;img('pad',x+w/2,y+h*.694,h,false,w+9)
 }else{let h=w*.22;img('wood',x+w/2,y+h*.88,h,false,w+4)}
 if(f.id===0||f===world.bell.floor||f.id===5){
   const start=f.id===0,x0=start?113:f.x+f.w-78,h=start?176:127;
   if(start)img('leaf',20,y+36,223);
   img('lamp',x0,y+6,h);halo(x0,y-h*.64,h*.43,'#ffb02e87');
   if(start)img('bloom',16,y+64,154)
 }
}
function shadow(x,y,r){g.fillStyle='#001b1a88';g.beginPath();g.ellipse(x,y,r,r*.19,0,0,2*PI);g.fill()}
const npcSize={deer:169,son:184,giong:175,turtle:98,cuoi:139,hang:178,long:188,au:191,bell:146};
function marker(x,y,met){
 g.save();g.translate(x,y);g.rotate(PI/4);g.shadowColor='#31210d';g.shadowBlur=6;
 let d=met?8:18;g.fillStyle=met?'#205849':'#842922';g.strokeStyle='#ffe598';g.lineWidth=2.4;
 g.fillRect(-d,-d,d*2,d*2);g.strokeRect(-d,-d,d*2,d*2);g.shadowBlur=0;g.rotate(-PI/4);
 if(!met){g.font='700 28px Lora,serif';g.fillStyle='#fff0b3';g.textAlign='center';g.fillText('!',0,10);star(0,33,5,'#ffda7e')}
 else star(0,0,5,'#fff5b2');
 g.restore()
}
function scene(dt){
 const {floors,hero:p,flowers,foes,bird,people,bell}=world,t=time(),a=reduced?0:t;
 const show=(x,margin=165)=>x-camera>-margin&&x-camera<W+margin;
 camera+=(aim()-camera)*(1-Math.exp(-dt*7.8));
 back();g.save();g.translate(-camera,offsetY);
 for(const f of floors)if(f.x+f.w>camera-90&&f.x<camera+W+90)floor(f);
 const near=world.near();
 for(const n of [...people,bell]){
  if(!show(n.x))continue;
  const h=npcSize[n.id]||161,x=n.x,isl=n===bell,y=n.floor.y+(isl?-47+Math.cos(a*2)*6:4);
  if(isl||n.id==='deer')halo(x,y-h/2,h*.91,isl?'#ffdc61c9':'#fffab38c');
  shadow(x,n.floor.y,56);img(n.id,x,y,h,p.x>x+45&&!isl);
  if(near!==n)marker(x,y-h-52+Math.sin(a*3)*5,isl?save.done[save.level]:save.met.includes(n.id));
 }
 for(const b of flowers){
  if(b.got||!show(b.x,70))continue;
  const x=b.x,y=b.floor.y-b.h+Math.sin(a*2.6+b.id*.84)*7;
  halo(x,y,56,'#ffad1aab');halo(x,y,41,'#ffed85cd');img('lotus',x,y+20,43);
  for(let j=0;j<3;j++)star(x+Math.cos(a+j*2)*34,y+Math.sin(1.31*a+j*2)*28,4+2*Math.sin(a*3+j),'#fffbd3')
 }
 for(const f of foes)if(!f.gone&&show(f.x)){
  const h=f.name==='fish'?78:96;shadow(f.x,f.floor.y,44);halo(f.x,f.y-45,77,'#b0475a77');
  img(f.name,f.x,f.y+3,h,f.dir===1)
 }
 if(p.ground!==-1)shadow(p.x,p.y,47);
 if(p.inv>0&&Math.floor(p.inv*12)%2!==0)g.globalAlpha=.52;
 const run=Math.abs(p.vx)>25,pose=p.ground<0?'jump':run?(Math.floor(p.step/44)%2?'run':'stride'):'tam';
 const h=pose==='jump'?131:pose==='run'?146:151;
 img(pose,p.x,p.y+5,h,p.dir<0,0,pose==='tam'?.66:.58);g.globalAlpha=1;
 halo(bird.x,bird.y,40,'#ffe7747a');
 img('bird',bird.x,bird.y+22,51,bird.to?bird.to.x0>bird.x:p.dir<0);
 if(bird.to&&!reduced)emit(bird.x,bird.y,1,'#ffde75',30);
 for(let i=particles.length-1;i>=0;i--){
  const f=particles[i];f.life-=dt;if(f.life<=0){particles.splice(i,1);continue}
  f.x+=dt*f.dx;f.y+=dt*f.dy;f.dy+=dt*76;
  g.globalAlpha=Math.min(1,f.life*2);star(f.x,f.y,f.r,f.color)
 }
 g.globalAlpha=1;g.restore();
 const drift=(camera*1.16)%(W+790);
 for(let j=-1;j<2;j++){
  const x=j*(W+790)-drift;
  if(x>-490&&x<W+350){img('leaf',x+67,H+70,242);img('bloom',x+245,H+120,213)}
  const u=x+W;
  if(u>-390&&u<W+490){img('leaf',u-204,H+105,213,true);img('bloom',u-45,H+55,271)}
 }
 if(p.inv>1.21&&p.hp<world.max()){g.fillStyle='rgba(178,15,15,'+(p.inv-1.21)*.65+')';g.fillRect(0,0,W,H)}
 if(near){
  $('action').style.left=clamp((near.x-camera)/W*innerWidth,100,innerWidth-100)+'px';
  $('action').style.top=((near.floor.y+offsetY-(npcSize[near.id]||161)-(near===bell?80:31))/H*innerHeight)+'px'
 }
 if(wasNear!==near){
  $('action').hidden=!near;wasNear=near;
  if(near)$('action').innerHTML='<kbd>E</kbd> '+(near===bell?T('Gióng chuông|Ring bell'):cast[near.id][0]);
 }
}
function loop(ms){
 let dt=Math.min(.06,((ms-raf)/1000)||0);raf=ms;
 if(!mode&&!document.hidden){
  score(dt);let left=dt;while(left>0){const d=Math.min(.01,left);world.tick(d);left-=d}
  scene(dt)
 }
 requestAnimationFrame(loop)
}
const controls={left:'Trái|Left',right:'Phải|Right',jump:'Nhảy|Jump',song:'Gọi chim|Call bird',interact:'Tương tác|Interact',journal:'Sổ tay|Journal',map:'Bản đồ|Map',audio:'Âm thanh|Sound',pause:'Tạm dừng|Pause',full:'Toàn màn hình|Full screen',lang:'English|Tiếng Việt'};
const keyName={left:'A',right:'D',jump:'Space',song:'J',interact:'E'};
function meters(){
 $('count').textContent=save.found[save.level].length;
 $('hearts').innerHTML=Array.from({length:world.max()},(_,i)=>'<svg viewBox="0 0 36 33" class="'+(i<world.hero.hp?'':'empty')+'"><use href="#heart"/></svg>').join('');
 $('hearts').ariaLabel=world.hero.hp+' / '+world.max()+' '+T('tim|hearts')
}
function update(){
 document.documentElement.lang=lang;document.title=T('Linh Việt · Chuông Sen|Linh Việt · The Lotus Bell');
 $('number').textContent=T('Chương |Chapter ')+romans[save.level];$('loc').textContent=T(chapters[save.level].title);
 $('lang').innerHTML=lang==='vi'?'<b>VI</b><em></em>EN':'VI<em></em><b>EN</b>';
 $('audio').innerHTML=icon(music?'sound':'mute');$('audio').setAttribute('aria-pressed',music);
 const key=k=>'<kbd data-key="'+k+'">'+keyName[k]+'</kbd>';
 $('keys').innerHTML='<button data-hold="left">'+key('left')+'</button><button data-hold="right">'+key('right')+'<span>'+T('Di chuyển|Move')+'</span></button>'+['jump','song','interact'].map(k=>'<button data-do="'+k+'">'+key(k)+'<span>'+T(controls[k])+'</span></button>').join('');
 for(const b of $('hud').querySelectorAll('button')){
  const id=b.dataset.do||b.dataset.hold;if(!controls[id])continue;b.title=T(controls[id]);b.ariaLabel=b.title
 }
 $('chapter').ariaLabel=$('loc').textContent+' · '+T(controls.map);wasNear=null;meters()
}
const btn=(id,label,type='')=>'<button data-do="'+id+'" class="btn '+type+'">'+T(label)+'</button>';
function currentQuest(){
 const lvl=save.level,c=chapters[lvl],count=save.found[lvl].length;
 if(save.done[lvl])return T('Đã khôi phục tiếng chuông. Bạn có thể tìm các đóa sen còn lại.|Chime restored. You can still find any missed lotuses.');
 if(lvl===0&&world.hero.x<1620&&!save.met.includes('deer'))return T('Đi về bên phải, gặp Hươu Trắng và hái ít nhất 7 đóa sen vàng.|Head right to the white deer and collect at least 7 golden lotuses.');
 if(count<REQ)return T('Hái thêm '+(REQ-count)+' đóa sen rồi tìm '+cast[c.gate][0]+' ở cuối đường.|Collect '+(REQ-count)+' more lotuses, then find '+cast[c.gate][0]+' at the far end.');
 return T('Đến bên chuông ở cuối đường. Gõ lại giai điệu để mở lối.|Find the bell at the far right. Echo its tune to open the way.')
}
function clearKeys(){if(world)world.release();document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'))}
function closePanel(){
 repeatID++;mode='';$('overlay').hidden=true;$('hud').inert=false;panel.innerHTML='';clearKeys();dialogue=null;wasNear=null;
 if(world)scene(0)
}
function show(html,style='',locked=false){
 clearKeys();$('toast').classList.remove('show');$('hud').inert=true;$('overlay').hidden=false;
 panel.className=style;panel.innerHTML=(locked?'':'<button class="close" aria-label="'+T('Đóng|Close')+'" data-do="close">'+icon('close')+'</button>')+html;fillArt(panel);
 panel.scrollTop=0;(panel.querySelector('.current')||panel.querySelector('.primary')||panel.querySelector('button:not(.close)'))?.focus({preventScroll:true})
}
function openPanel(id,arg){
 mode=id;repeatID++;
 const i=save.level,c=chapters[i],found=save.found[i].length;
 const title=text=>'<small>Linh Việt</small><h2>'+T(text)+'</h2>';
 if(id==='pause'){
  show(title('Tạm dừng|Paused')+'<p>'+currentQuest()+'</p><div class="stack">'+btn('close','Tiếp tục|Resume','primary')+btn('guide','Cách chơi|How to play')+btn('restart','Chơi lại chương|Restart chapter')+'<div class="actions">'+btn('lang',controls.lang,'text')+btn('full',document.fullscreenElement?'Thu nhỏ|Exit full screen':controls.full,'text')+btn('credits','Cảm hứng|Art notes','text')+'</div></div>')
 }else if(id==='guide'){
  show(title('Cách chơi|How to play')+'<p>'+T('Qua ba miền để gọi tiếng Chuông Sen trở về. Hái 7 trong 12 đóa sen ở mỗi miền. Hãy đi sang phải và trò chuyện với người giữ chuông.|Restore the Lotus Bell across three realms. Collect 7 of 12 lotuses in each, then head right to meet the keeper at the bell.')+'</p><p>'+T('Dùng A và D hoặc phím mũi tên để di chuyển. Nhấn Space hai lần để nhảy kép. Nhấn J để gọi Vàng Anh lấy sen hoặc xoa dịu yêu tinh. Nhấn E để trò chuyện và gióng chuông.|Move with A and D or the arrow keys. Press Space twice to double-jump. J calls the oriole to collect a lotus or calm a spirit. E starts a conversation or rings the bell.')+'</p><p class="dim">'+T('Trên màn hình cảm ứng, giữ nút di chuyển và chạm nút nhảy hoặc chim. Chạm tên nhân vật để trò chuyện. Trò chơi tự lưu trên trình duyệt này.|On touch screens, hold a direction and tap jump or the bird. Tap a name to talk. Progress saves automatically in this browser.')+'</p>'+btn('close','Đã hiểu|Got it','primary'))
 }else if(id==='credits'){
  show(title('Cảm hứng|Art notes')+'<p>'+T('Chuông Sen là truyện mới kết nối các tích dân gian Việt Nam. Sổ tay kể vắn tắt một vài dị bản. Những cuộc gặp và lời thoại trong trò chơi là hư cấu.|The Lotus Bell is an original adventure weaving together Vietnamese tales. The journal describes a selection of traditional versions. Meetings and dialogue are fictional.')+'</p><p>'+T('Nét mực của tranh Đông Hồ, họa tiết trống đồng và sân khấu đèn lồng gợi nên hình ảnh cho trò chơi. Tranh được tạo với sự hỗ trợ của AI. Nhạc được tổng hợp ngay khi chơi.|The art draws on Đông Hồ outlines, bronze drum motifs and lantern-lit stages. The illustrations are AI-assisted. Music is synthesized as you play.')+'</p><p class="dim"><a target="_blank" rel="noopener" href="https://ich.unesco.org/en/USL/craft-of-making-ong-h-folk-woodblock-printings-01737">UNESCO · Đông Hồ</a> · <a target="_blank" rel="noopener" href="https://special.vietnamplus.vn/2020/10/05/tubattu/">VietnamPlus · Tứ bất tử</a><br><a target="_blank" rel="noopener" href="https://saigoneer.com/saigon-technology/25542-game-concept-v%E1%BB%87-th%E1%BA%A7n-crafts-a-magical-realm-from-vietnam-s-wealth-of-folklore">Vệ Thần</a> · <a target="_blank" rel="noopener" href="https://www.behance.net/diephoho">Phạm Ngọc Diệp</a> · <a target="_blank" rel="noopener" href="https://www.behance.net/gallery/230550666/-DAO-TING-PHACH-GI-HN-AI-D-AN-TT-NGHIP">Ả Đào</a> · <a target="_blank" rel="noopener" href="https://www.behance.net/gallery/258946705/VISUAL-LED-S-KIN-HI-NGH-PALS-2026">PALS</a></p>'+btn('pause','Trở lại|Back'))
 }else if(id==='map'){
  show(title('Bản đồ hành trình|Journey map')+'<div class="places">'+chapters.map((c,k)=>'<button data-do="go'+k+'" class="place '+(k===i?'current':'')+'" '+(k>save.open?'disabled':'')+'><img alt="" src="art/'+c.back+'.webp"><strong>'+T(c.title)+'</strong><span>'+(k>save.open?T('Chưa mở|Locked'):(k===i?T('Bạn ở đây|You are here'):save.done[k]?'✓':T('Đã mở|Unlocked'))+' · '+save.found[k].length+'/12')+'</span></button>').join('')+'</div><p class="quest">'+currentQuest()+'</p><div class="actions">'+btn('start','Về đầu chương|Return to start')+btn('close','Tiếp tục|Resume','primary')+'</div>','wide')
 }else if(id==='journal'){
  if(arg)activeBio=arg;
  const d=cast[activeBio];
  show('<small>'+T('Sổ tay dân gian|Folklore journal')+' · '+save.met.length+' / '+Object.keys(cast).length+'</small><div class="journal">'+artTag(activeBio)+'<div><h2>'+d[0]+'</h2><strong style="color:var(--gold)">'+T(d[1])+'</strong><p>'+T(d[2])+'</p><small>'+(save.met.includes(activeBio)?T('Đã gặp|Encountered'):T('Chưa gặp|Yet to meet'))+'</small></div></div><div class="items">'+Object.keys(cast).map(k=>'<button data-do="bio-'+k+'" title="'+cast[k][0]+'" aria-label="'+cast[k][0]+'" class="portraitTab '+(k===activeBio?'current ':'')+(save.met.includes(k)?'':'unknown')+'">'+artTag(k,'mini')+'</button>').join('')+'</div>','wide')
 }else if(id==='restart'||id==='new'){
  show(title(id==='restart'?'Chơi lại chương?|Restart chapter?':'Hành trình mới?|New journey?')+'<p>'+T(id==='restart'?'Sen và yêu tinh của chương này sẽ trở về vị trí cũ. Bạn vẫn giữ những món quà và các chương đã mở.|Lotuses and spirits in this chapter will reset. Your gifts and unlocked chapters stay with you.':'Tiến trình hiện tại sẽ bị xóa.|This will erase your current progress.')+'</p><div class="actions">'+btn('close','Hủy|Cancel')+btn(id==='restart'?'again':'fresh','Chơi lại|Start over','primary')+'</div>')
 }else if(id==='down'){
  show(title('Nghỉ chân|A moment to rest')+'<p>'+T('Vàng Anh đã giữ những đóa sen cho bạn. Hãy thử lại từ bệ đá gần nhất.|Your oriole kept the lotuses safe. Try again from the last ledge.')+'</p>'+btn('retry','Thử lại|Try again','primary'),'',true)
 }else if(id==='story'){
  const {key,page}=dialogue,d=cast[key],end=key===c.gate,gift=key==='son'&&!save.gift&&!save.met.includes('lieu');
  let buttons=d[page+1]?btn('next','Tiếp|Next','primary'):gift?btn('heart','Thêm một tim|Extra heart','primary')+btn('wing','Chim bay xa hơn|Longer flight'):end?btn('ring','Gióng chuông|Ring bell','primary'):btn('close','Tiếp tục|Continue','primary');
  const line=key==='son'&&!gift?'Núi sẽ luôn nâng bước con.|The mountain will always carry you.':d[page];
  show('<div class="story">'+artTag(key)+'<div><small>'+T(d[1])+'</small><h2>'+d[0]+'</h2><p>'+T(line)+'</p><div class="actions">'+buttons+'</div></div></div>','conversation')
 }else if(id==='missing'){
  show(title('Chuông còn lặng|The silent bell')+'<p>'+T('Bạn cần thêm '+(REQ-found)+' đóa sen. Hãy quay lại tìm những đóa hoa phát sáng hoặc gọi Vàng Anh.|Find '+(REQ-found)+' more lotuses. Retrace your steps or call your oriole near a glowing blossom.')+'</p><div class="actions">'+btn('start','Về đầu chương|Return to start')+btn('close','Tìm sen|Find lotuses','primary')+'</div>')
 }else if(id==='music'){
  songIndex=0;
  const notes=[T('Đô|Do'),'Mi','Sol'];
  show(title('Tiếng Chuông Sen|The Lotus Bell')+'<p>'+T('Gõ chuông theo dãy nốt từ trái sang phải.|Ring the bells in the order shown, reading the notes from left to right.')+'</p><div class="pattern">'+c.song.map(j=>'<b>'+notes[j]+'</b>').join('')+'</div><div class="notes">'+notes.map((n,j)=>'<button data-do="note'+j+'" id="note'+j+'">'+artTag('bell','mini')+n+'</button>').join('')+'</div><div id="feedback" aria-live="polite"></div>'+btn('listen','Nghe lại|Listen again','text'));
  playSequence()
 }else if(id==='won'){
  const all=save.found.flat().length;
  show(artTag(i===2?'bird':'bell','trophy')+'<small>'+T('Chương |Chapter ')+romans[i]+' · '+found+'/12 '+T('đóa sen|lotuses')+'</small><h2>'+T(i<2?'Chuông đã ngân|The bell rings':'Trở về nhà|Homecoming')+'</h2><p>'+T(c.ending)+'</p>'+(i===2?'<p class="dim">'+all+'/36 '+T('đóa sen|lotuses')+' · '+save.met.length+'/19 '+T('nhân vật|characters')+'</p>':'')+'<div class="actions">'+(i<2?btn('go'+(i+1),T('Đến |Travel to ')+T(chapters[i+1].title),'primary'):btn('map','Khám phá tiếp|Keep exploring','primary')+btn('new','Chơi lại|Play again'))+'</div>')
 }
}
function playSequence(){
 const token=++repeatID,song=chapters[save.level].song;playing=true;
 $('feedback').textContent=T('Lắng nghe…|Listen…');
 const next=j=>{
  if(token!==repeatID)return;
  if(j>=song.length){playing=false;$('feedback').textContent=T('Đến lượt bạn · Chạm chuông hoặc nhấn 1, 2, 3|Your turn · Tap a bell or press 1, 2, 3');return}
  note(song[j]);setTimeout(()=>next(j+1),530)
 };setTimeout(()=>next(0),250)
}
function note(j){
 pluck([523.25,659.25,784][j],0,.34);const el=$('note'+j);el.classList.add('lit');setTimeout(()=>el.classList.remove('lit'),360)
}
function chime(j){
 if(mode!=='music'||playing)return;
 const i=save.level,song=chapters[i].song;note(j);
 if(song[songIndex]!==j){
  songIndex=0;panel.querySelectorAll('.played').forEach(q=>q.classList.remove('played'));
  $('feedback').textContent=T('Chưa đúng. Thử lại từ nốt đầu nhé.|Try again from the first note.');return
 }
 $('feedback').textContent='';panel.querySelectorAll('.pattern b')[songIndex++].classList.add('played');
 if(songIndex===song.length){
  playing=true;save.done[i]=true;save.open=Math.max(save.open,Math.min(2,i+1));keep();
  [392,523,659,784].forEach((n,k)=>pluck(n,.08+k*.12,.18));openPanel('won')
 }
}
function speak(k){
 if(!save.met.includes(k)){save.met.push(k);activeBio=k;world.hero.hp=world.max();keep();meters()}
 dialogue={key:k,page:3};pluck(440);openPanel('story')
}
function ring(){
 const c=chapters[save.level];if(!save.met.includes(c.gate)){speak(c.gate);return}
 openPanel(save.found[save.level].length<REQ?'missing':'music')
}
function interact(){
 const n=world.near();if(!n){toast(currentQuest(),3900);return}
 if(n.id==='bell')ring();else speak(n.id)
}
function toggleFull(){
 if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
 if(!document.documentElement.requestFullscreen){toast('Dùng chế độ toàn màn hình của trình duyệt.|Use the browser’s full screen option.');return}
 document.documentElement.requestFullscreen().catch(()=>toast('Trình duyệt đã chặn toàn màn hình.|Full screen was blocked by the browser.'))
}
function act(id){
 if(!ready)return;wake();
 if(id==='close'){if(mode!=='down')closePanel();return}
 if(id.startsWith('go')&&id.length===3){
  const level=Number(id[2]);if(level<=save.open)level===save.level?closePanel():startLevel(level);return
 }
 if(id.startsWith('bio-')){openPanel('journal',id.slice(4));return}
 if(id.startsWith('note')){chime(Number(id[4]));return}
 switch(id){
 case 'audio':music=!music;put('music',music);if(music){wake();if(bus)bus.gain.value=.42;pluck(587)}else if(bus)bus.gain.value=0;update();break;
 case 'lang':lang=lang==='vi'?'en':'vi';put('lang',lang);$('toast').classList.remove('show');update();if(mode)openPanel(mode);break;
 case 'full':toggleFull();break;
 case 'jump':world.jump();break;
 case 'song':world.sing();break;
 case 'interact':interact();break;
 case 'retry':startLevel(save.level);break;
 case 'fresh':save=newSave();activeBio='tam';startLevel(0);break;
 case 'again':save.found[save.level]=[];save.calm[save.level]=[];save.done[save.level]=false;
 case 'start':save.spots[save.level]=0;startLevel(save.level);break;
 case 'heart':case 'wing':save.gift=id;world.hero.hp=world.max();keep();meters();closePanel();toast(id==='heart'?'Đã nhận thêm một tim|Extra heart received':'Vàng Anh bay xa hơn|Your oriole flies farther');break;
 case 'next':dialogue.page++;openPanel('story');break;
 case 'ring':ring();break;
 case 'listen':if(!playing){songIndex=0;panel.querySelectorAll('.played').forEach(q=>q.classList.remove('played'));playSequence()}break;
 default:openPanel(id)
 }
}
const keyboard={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyW:'jump',Space:'jump',ArrowUp:'jump',KeyJ:'song',KeyE:'interact',KeyM:'map',KeyB:'journal',Escape:'pause',KeyP:'pause',KeyF:'full',KeyL:'lang'};
function press(action,on){
 if(!ready)return;
 if(['left','right'].includes(action))world.keys[action]=on;
 document.querySelectorAll('[data-key="'+action+'"],[data-hold="'+action+'"]').forEach(e=>e.classList.toggle('down',on))
}
window.addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.metaKey||e.altKey)return;
 const a=keyboard[e.code];wake();
 if(e.code==='Tab'&&mode){
  const tabs=Array.from(panel.querySelectorAll('button:not(:disabled),a'));
  if((e.shiftKey&&document.activeElement===tabs[0])||(!e.shiftKey&&document.activeElement===tabs.at(-1))){e.preventDefault();tabs[e.shiftKey?tabs.length-1:0]?.focus()}return;
 }
 if(e.code==='Enter'&&e.target.closest('button'))return;
 if(mode){
  if((a||e.code==='Enter')&&e.code!=='Tab')e.preventDefault();
  if(e.repeat)return;
  if(a==='pause'||a===mode){act('close');return}
  if(a==='full')toggleFull();
  if(mode==='music'&&/^Digit[123]$/.test(e.code)){chime(+e.code.slice(-1)-1);return}
  if((a==='interact'||e.code==='Enter'||e.code==='Space')&&['story','won','down','missing','guide','pause'].includes(mode)){
   (panel.querySelector('.primary')||panel.querySelector('.btn'))?.click()
  }return
 }
 if(!a)return;
 e.preventDefault();if(e.repeat)return;press(a,true);if(a!=='left'&&a!=='right')act(a);
});
window.addEventListener('keyup',e=>{if(keyboard[e.code])press(keyboard[e.code],false)});
document.addEventListener('pointerdown',e=>{
 if(!ready)return;wake();const el=e.target.closest('button');if(!el)return;
 if(el.dataset.hold){e.preventDefault();el.setPointerCapture(e.pointerId);press(el.dataset.hold,true)}
 if(el.closest('#touch')&&el.dataset.do){e.preventDefault();act(el.dataset.do)}
});
for(const type of ['lostpointercapture','pointercancel','pointerup'])document.addEventListener(type,e=>{
 const el=e.target.closest('[data-hold]');if(el)press(el.dataset.hold,false)
});
document.addEventListener('click',e=>{
 const el=e.target.closest('button');
 if(el?.dataset.do&&(!el.closest('#touch')||!e.detail))act(el.dataset.do);
 else if(e.target===$('overlay'))act('close')
});
stage.addEventListener('click',e=>{
 if(!ready||mode)return;
 const x=e.clientX/innerWidth*W+camera,y=e.clientY/innerHeight*H-offsetY,h=world.hero;
 const n=[...world.people,world.bell].find(b=>Math.abs(x-b.x)<104&&y>b.floor.y-243&&y<b.floor.y+25);
 if(n&&world.near()===n){interact();return}
 if(Math.hypot(x-world.bird.x,y-world.bird.y)<65){world.sing();return}
 if(Math.abs(x-h.x)<80){world.jump();return}
 const f=world.floors[h.ground],at=world.floors.find(a=>x>=a.x&&x<=a.x+a.w);
 world.walk(at?clamp(x,at.x+36,at.x+at.w-36):x);
 if(f&&f===at&&y<h.y-195)world.jump()
});
window.addEventListener('resize',resize);window.addEventListener('blur',clearKeys);
document.addEventListener('visibilitychange',()=>{clearKeys();if(document.hidden&&ac)ac.suspend().catch(()=>{});else if(!document.hidden)wake()});
document.addEventListener('fullscreenchange',resize);
window.addEventListener('contextmenu',e=>e.preventDefault());
async function boot(){
 let n=0;
 await Promise.all(['forest','water','sky','cast','ground','extras'].map(async name=>{
  const im=art[name]=new Image();im.src='art/'+name+'.webp';await im.decode();$('loading').querySelector('progress').value=++n
 }));
 resize();fillArt();startLevel(save.level);ready=true;$('loading').hidden=true;requestAnimationFrame(loop)
}
boot().catch(err=>{console.error(err);$('loading').innerHTML='<p>Không tải được trò chơi. · Could not load the game.</p><button class="btn" onclick="location.reload()">Thử lại · Retry</button>'});
