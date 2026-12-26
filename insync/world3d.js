// The 3D engine and two 3D games: Camouflage and Undercover.
// Every phone draws its own private view. The TV referees and draws a shared camera.
const NET={pub:null,snap:null,skins:{}};
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
let threeWait=null;
const loadThree=()=>window.THREE?Promise.resolve():threeWait||(threeWait=new Promise((ok,no)=>{const s=document.createElement('script');s.src=THREE_URL;s.onload=ok;s.onerror=()=>{threeWait=null;no()};document.head.append(s)}));

// ---------- maps: plain numbers, so the TV can referee without drawing ----------
const box=(x,z,w,d,h,t,y=0,solid=true)=>({x,z,w,d,h,t,y,solid});
const DOOR=1.7;
function room(x0,z0,x1,z1,wall,floor,doors){ // four papered walls with doorways, and a floor
  const out=[box((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,.1,floor,-.1,false)],T=.12,H=3;
  const side=(name,a,b,fixed,flat)=>{
    const gaps=doors.filter(d=>d[0]===name).map(d=>d[1]).sort((p,q)=>p-q);let from=a;
    const put=(p,q,h,y)=>{if(q-p<.02)return;const m=(p+q)/2;out.push(flat?box(m,fixed,q-p,T,h,wall,y,y<1):box(fixed,m,T,q-p,h,wall,y,y<1))};
    gaps.forEach(c=>{put(from,c-DOOR/2,H,0);put(c-DOOR/2,c+DOOR/2,.7,2.3);from=c+DOOR/2});put(from,b,H,0)};
  side('n',x0,x1,z0+T/2,true);side('s',x0,x1,z1-T/2,true);side('w',z0,z1,x0+T/2,false);side('e',z0,z1,x1-T/2,false);
  return out;
}
const MAPS={
  house:buildHouse(),
  gallery:{w:30,d:20,sky:'#1c1430',boxes:[
    ...room(-15,-10,15,10,'damask','marble',[]),
    box(-7.5,-5.5,.4,5,2.7,'damask2'),box(7.5,-5.5,.4,5,2.7,'damask2'),box(-7.5,5.5,.4,5,2.7,'damask2'),box(7.5,5.5,.4,5,2.7,'damask2'),
    ...[[-3.6,-4],[3.6,-4],[-3.6,4],[3.6,4]].map(([x,z])=>box(x,z,.8,.8,3,'marble2')),
    box(0,-9.2,3.4,.8,1,'gold'),box(-11.2,0,2.4,.7,.5,'wood'),box(11.2,0,2.4,.7,.5,'wood'),
    box(0,0,5.4,3.6,.03,'carpet',0,false),box(-11.2,-5.6,4,4,.03,'plaid',0,false),box(11.2,5.6,4,4,.03,'plaid',0,false),
    ...[-12.5,-9.8,9.8,12.5].map((x,i)=>box(x,-9.8,1.5,.08,1.2,['zig','leaves','dots','brick'][i],1.2,false)),...[-12,-4,4,12].map((x,i)=>box(x,9.8,1.8,.08,1.2,['stripes','check','zig','books'][i],1.2,false))]}
};
const LOOT=[['Ruby',300,-12.8,-7.6],['Gold crown',500,0,0],['Emerald',300,12.8,7.6],['Pearls',200,-4.6,-7.6],['Diamond',400,4.6,7.6],['Old coin',150,12.6,-7.4],['Silver cup',150,-12.6,7.4],['Sapphire',250,4.8,-7.4],['Jade frog',250,-4.8,7.4],['Tiny violin',200,-13,-.1+2.6],['Dinosaur egg',350,13,-2.6]];
LOOT.forEach(l=>MAPS.gallery.boxes.push(box(l[2],l[3],.8,.8,1,'marble2')));
Object.values(MAPS).forEach(m=>m.solid=m.boxes.filter(b=>b.solid));
/** Keeps a round body out of walls and furniture. */
const STEP=.3;
function bump(map,x,z,r=.32,y=0,tall=1.7){
  const m=MAPS[map];
  for(let k=0;k<2;k++)for(const b of m.solid){if(b.y+b.h<=y+STEP||b.y>=y+tall)continue;const hx=b.w/2,hz=b.d/2,dx=x-b.x,dz=z-b.z,cx=Math.max(-hx,Math.min(hx,dx)),cz=Math.max(-hz,Math.min(hz,dz)),ex=dx-cx,ez=dz-cz,d=Math.hypot(ex,ez);
    if(d>=r)continue;
    if(d>1e-6){x+=ex/d*(r-d);z+=ez/d*(r-d)}else{const px=hx-Math.abs(dx),pz=hz-Math.abs(dz);if(px<pz)x=b.x+(dx<0?-1:1)*(hx+r);else z=b.z+(dz<0?-1:1)*(hz+r)}}
  return [Math.max(-m.w/2+r+.12,Math.min(m.w/2-r-.12,x)),Math.max(-m.d/2+r+.12,Math.min(m.d/2-r-.12,z))];
}
/** The highest thing you could be standing on at this spot. */
const floorAt=(map,x,z,y)=>{let h=0;for(const b of MAPS[map].solid){const t=b.y+b.h;if(t>h&&t<=y+STEP+.02&&Math.abs(x-b.x)<b.w/2+.15&&Math.abs(z-b.z)<b.d/2+.15)h=t}return h};
const clearAt=(map,x,z,r=.34)=>{const [a,b]=bump(map,x,z,r);return Math.hypot(a-x,b-z)<.01};
const freeSpot=map=>{const m=MAPS[map];for(;;){const x=(Math.random()-.5)*(m.w-1.5),z=(Math.random()-.5)*(m.d-1.5);if(clearAt(map,x,z,.5)&&route(map,x,z,...(MAPS[map].start||[0,-7])).length)return [x,z]}};
// Walking routes for the guests: a half-meter grid, then straightened
const grids={};
function route(map,x0,z0,x1,z1){
  const m=MAPS[map],S=.5,W=Math.round(m.w/S),H=Math.round(m.d/S);
  const g=grids[map]||(grids[map]=Array.from({length:W*H},(_,i)=>clearAt(map,(i%W+.5)*S-m.w/2,(Math.floor(i/W)+.5)*S-m.d/2,.36)));
  const id=(x,z)=>Math.max(0,Math.min(H-1,Math.floor((z+m.d/2)/S)))*W+Math.max(0,Math.min(W-1,Math.floor((x+m.w/2)/S)));
  const a=id(x0,z0),b=id(x1,z1),from=new Int32Array(W*H).fill(-1),q=[b];from[b]=b;
  for(let i=0;i<q.length&&from[a]<0;i++){const c=q[i],cx=c%W;[[1,cx<W-1],[-1,cx>0],[W,c+W<W*H],[-W,c>=W]].forEach(([d,ok])=>{const n=c+d;if(ok&&from[n]<0&&(g[n]||n===a)){from[n]=c;q.push(n)}})}
  if(from[a]<0)return [];
  const pts=[];for(let c=a;c!==b;c=from[c])pts.push([(c%W+.5)*S-m.w/2,(Math.floor(c/W)+.5)*S-m.d/2]);pts.push([x1,z1]);
  const sees=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.25);for(let i=1;i<n;i++)if(!clearAt(map,p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,.33))return false;return true};
  const out=[];let p=[x0,z0],i=0;while(i<pts.length){let j=Math.min(pts.length-1,i+14);while(j>i&&!sees(p,pts[j]))j--;out.push(pts[j]);p=pts[j];i=j+1}
  return out;
}
const turnTo=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*k};
const r2=x=>Math.round(x*100)/100;

// ---------- Camouflage ----------
const PAINT_MS=180000,HUNT_MS=120000;
GAMES.camo={
  name:'Camouflage 3D',min:2,blurb:'Paint your body, hide in the house',staged:true,three:'house',
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,2,1,1));nextTurn(g,g=>this.round(g))},
  round(g){g.rid=rnd(1e9);g.shots=hiders(g).length*2+8;g.eye={x:0,y:0,z:-1.1,yaw:0,pitch:0};inn(g).forEach(p=>{const [x,z]=freeSpot('house');p.h={x:r2(x),y:0,z:r2(z),yaw:0,pose:0,m:'g'};p.skin=null;p.found=null;p.got=0});go(g,'paint');g.until=NOW()+PAINT_MS},
  act(g,p,m){
    const b=boss(g)===p;
    if(m.t==='p3'){if(b&&g.phase==='seek'&&[m.x,m.y,m.z,m.yaw,m.pitch].every(Number.isFinite))g.eye={x:m.x,y:m.y,z:m.z,yaw:m.yaw,pitch:m.pitch};return}
    if(m.t==='need'){this.share(g);return}
    if(g.phase==='paint'&&!b&&m.t==='skin'&&m.rid===g.rid&&!p.yes&&Array.isArray(m.d)&&m.d.length<=24000&&m.d.every(Number.isInteger)&&Array.isArray(m.pal)&&m.pal.length<=60&&m.pal.every(c=>/^#[0-9a-f]{6}$/.test(c))&&[m.x,m.y,m.z,m.yaw].every(Number.isFinite)){
      const M=MAPS.house;p.h={x:r2(Math.max(-M.w/2,Math.min(M.w/2,m.x))),y:r2(Math.max(0,Math.min(TOP,m.y))),z:r2(Math.max(-M.d/2,Math.min(M.d/2,m.z))),m:['g','w','c'].includes(m.m)?m.m:'g',yaw:r2(m.yaw),pose:[0,1,2,3].includes(m.pose)?m.pose:0};p.skin={d:m.d,pal:m.pal};p.yes=true;return 'tick'}
    if(g.phase==='seek'&&b&&g.shots>0&&m.n===g.n){
      if(m.t==='hit'){const q=byId(g,m.id2);if(q&&q!==p&&q.found===null&&q.h){q.found=Math.max(1,Math.round((NOW()-g.at)/1000));if(hiders(g).every(h=>h.found!==null))this.end(g);return 'win'}}
      if(m.t==='miss'){g.shots--;if(g.shots<1)this.end(g);return 'bad'}
    }
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  share(g){if(NET.pub&&g.phase!=='paint')hiders(g).forEach(p=>NET.pub('b',{rid:g.rid,id:p.id,skin:p.skin}))},
  end(g){hiders(g).forEach(p=>{p.got=p.found===null?HUNT_MS/1000:p.found;p.score+=p.got});go(g,'show')},
  seek(g){go(g,'seek');g.until=NOW()+HUNT_MS;this.share(g)},
  skip(g){if(g.phase==='paint')this.seek(g);else if(g.phase==='seek')this.end(g)},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='paint'){const h=here(g).filter(p=>p!==boss(g));if(NOW()>g.until+2500||h.length&&h.every(p=>p.yes)){this.seek(g);return 'win'}}
    if(g.phase==='seek'&&NOW()>g.until){this.end(g);return 'bad'}
  },
  view(g,p){const b=boss(g)===p,open=g.phase!=='paint';return {boss:b,who:(boss(g)||{}).name,rid:g.rid,yes:p.yes,h:p.h,left:g.until-NOW(),shots:g.shots,found:p.found,got:p.got,
    hid:open&&g.phase!=='over'?hiders(g).map(q=>({id:q.id,name:q.name,c:color(g,q),found:q.found,...q.h})):[],last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score',p=>p.score+' sec'):null,note:g.phase==='over'?winner(g,'score'):''}},
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,seat:()=>'',
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score',p=>p.score+' sec hidden'));
    const b=boss(g),h=hiders(g),left=h.filter(p=>p.found===null).length;
    return `<div class="view3">${g.phase==='seek'?'<i class="cross"></i>':''}</div><div class="foot">${{
      paint:`<span>${esc(b.name)}, learn the house. ${h.length>1?h.length+' people are':esc(h[0].name)+' is'} hiding in it.</span><b class="t" data-left="${g.until}"></b>`,
      seek:`<span>${esc(b.name)}’s view. ${left} still hidden</span><b class="t" data-left="${g.until}"></b><span><b>${g.shots}</b> ${g.shots===1?'shot':'shots'} left</span>`,
      show:`<span>${h.map(p=>`${esc(p.name)} ${p.found===null?`was never found, +${p.got} sec`:`lasted ${p.got} sec`}`).join('. ')}</span>`}[g.phase]}</div>`;
  },
  frame(g,force){tv3(g,force)}
};

// ---------- Undercover ----------
// One detective, everyone else is a thief hiding among the guests. Trade roles every round.
const GUESTS=26,HEIST_MS=120000,STROLL=1.45,DASH=3.1,PATROL=2.3,REWARD3=500,COP=GUESTS;
GAMES.under={
  name:'Undercover 3D',min:2,blurb:'A thief, a detective, 26 guests',staged:true,three:'gallery',
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,2,1,1));nextTurn(g,g=>this.round(g))},
  round(g){
    g.e=Array.from({length:GUESTS},()=>{const [x,z]=freeSpot('gallery');return {x,z,yaw:Math.random()*6.28,a:0,wait:Math.random()*4,path:[]}});g.e.push({x:0,z:-7,yaw:0,a:0,wait:0,path:[]});
    g.items=LOOT.map(()=>0);g.toast='';g.tries=hiders(g).length+2;const o=shuffle(Array.from({length:GUESTS},(_,i)=>i));
    inn(g).forEach((p,i)=>{p.ent=p===boss(g)?COP:o[i];p.gen=rnd(1e6);p.cash=0;p.stun=0;p.caught=false;p.got=0});go(g,'brief');
  },
  say(g,t){g.toast=t;g.toastAt=NOW()},
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='brief'&&m.t==='ready'){p.yes=true;return 'tick'}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
    if(g.phase!=='run'||p.caught||NOW()<p.stun)return;const e=g.e[p.ent];
    if(m.t==='p3'){if(m.gen!==p.gen||![m.x,m.z,m.yaw].every(Number.isFinite))return;const [x,z]=bump('gallery',m.x,m.z,.25);Object.assign(e,{x,z,yaw:m.yaw,a:[0,1,2,3].includes(m.a)?m.a:0});return}
    if(!b&&m.t==='steal'){const l=LOOT[m.k];if(!l||g.items[m.k]>NOW()||Math.hypot(e.x-l[2],e.z-l[3])>2.2)return;p.cash+=l[1];g.items[m.k]=NOW()+25000;this.say(g,`The ${l[0].toLowerCase()} is gone!`);return 'good'}
    if(b&&m.t==='bust'){const t=g.e[m.k];if(!t||m.k===COP||t.a===5||g.tries<1||Math.hypot(e.x-t.x,e.z-t.z)>4)return;
      const v=hiders(g).find(q=>q.ent===m.k&&!q.caught);t.a=5;
      if(v){v.caught=true;this.say(g,`Got ${v.name}! The loot is recovered`);if(hiders(g).every(q=>q.caught))this.end(g);return 'win'}
      t.free=NOW()+3500;g.tries--;p.stun=NOW()+2500;this.say(g,'That was just a guest!');if(g.tries<1)this.end(g);return 'bad'}
  },
  end(g){const b=boss(g),h=hiders(g);h.forEach(p=>{p.got=p.caught?0:p.cash;p.score+=p.got});if(b){b.got=h.filter(p=>p.caught).length*REWARD3;b.score+=b.got}go(g,'show')},
  skip(g){if(g.phase==='brief')this.start(g);else if(g.phase==='run')this.end(g)},
  start(g){go(g,'run');g.until=NOW()+HEIST_MS},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='brief'&&allYes(g)){this.start(g);return 'win'}
    if(g.phase==='run'){if(NOW()>g.until){this.end(g);return 'bad'}const u=g.items.map(t=>t>NOW()?1:0).join('');if(u!==g.seen){g.seen=u;return 'tick'}}
  },
  move(g,dt){
    const mine={};inn(g).forEach(p=>mine[p.ent]=p);
    g.e.forEach((e,i)=>{
      const p=mine[i];if(i===COP||g.phase==='show')return;
      if(p&&g.phase==='run')return;
      if(e.free){if(NOW()<e.free)return;e.free=0;e.a=0}
      if(e.wait>0){e.wait-=dt;if(e.look!==undefined)e.yaw=turnTo(e.yaw,e.look,Math.min(1,dt*4));if(e.bend>0){e.bend-=dt;e.a=2}else e.a=0;return}
      if(!e.path.length){ // pick somewhere to go: often a display case, like a thief would
        if(Math.random()<.65){const l=pick(LOOT),a=Math.random()*6.28;const [x,z]=bump('gallery',l[2]+Math.cos(a)*1.05,l[3]+Math.sin(a)*1.05,.36);e.path=route('gallery',e.x,e.z,x,z);e.goal=l}
        else{const [x,z]=freeSpot('gallery');e.path=route('gallery',e.x,e.z,x,z);e.goal=null}
        if(!e.path.length)e.wait=1;return}
      const [tx,tz]=e.path[0],dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz);
      if(d<.12){e.path.shift();if(!e.path.length||Math.random()<.06){e.wait=.7+Math.random()*4;e.look=undefined;e.bend=0;if(!e.path.length&&e.goal){e.look=Math.atan2(e.goal[2]-e.x,e.goal[3]-e.z);if(Math.random()<.45){e.bend=1.6;e.wait=Math.max(e.wait,2.2)}}}return}
      const s=Math.min(d,STROLL*dt);e.x+=dx/d*s;e.z+=dz/d*s;e.yaw=turnTo(e.yaw,Math.atan2(dx,dz),Math.min(1,dt*7));e.a=1;
    });
  },
  view(g,p){const b=boss(g)===p,at=g.e&&g.e[p.ent];return {boss:b,who:(boss(g)||{}).name,rid:0,ent:p.ent,gen:p.gen,cash:p.cash,tries:g.tries,caught:p.caught,many:hiders(g).length,stun:Math.max(0,(p.stun||0)-NOW()),items:(g.items||[]).map(t=>t>NOW()?1:0).join(''),at:at?[r2(at.x),r2(at.z),r2(at.yaw)]:null,yes:p.yes,left:(g.until||0)-NOW(),toast:NOW()-(g.toastAt||0)<3500?g.toast:'',got:p.got,score:p.score,
    last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score',q=>'$'+q.score):null,note:g.phase==='over'?winner(g,'score'):''}},
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,seat:()=>'',
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score',p=>'$'+p.score));
    const b=boss(g),h=hiders(g),names=h.map(p=>esc(p.name)).join(' and '),loot=h.reduce((s,p)=>s+p.cash,0);
    return `<div class="view3">${g.phase==='run'?'<p class="toast3" id="toast3"></p>':''}</div><div class="foot">${{
      brief:`<span><b>${esc(b.name)}</b> is the detective. <b>${names}</b> ${h.length>1?'are thieves':'is the thief'}, somewhere in this crowd.</span>`,
      run:`<span>Stolen so far: <b>$${loot}</b></span><b class="t" data-left="${g.until}"></b><span>${esc(b.name)}: <b>${g.tries}</b> wrong ${g.tries===1?'arrest':'arrests'} left</span>`,
      show:`<span>${h.map(p=>p.caught?`${esc(p.name)} was arrested and lost $${p.cash}`:`${esc(p.name)} got away with $${p.cash}`).join('. ')}.${b.got?` ${esc(b.name)} earns $${b.got}.`:''}</span>`}[g.phase]}</div>`;
  },
  frame(g,force){tv3(g,force)}
};

// ---------- drawing ----------
const TEX={
  stripes:['#ff8fab','#fff0f3','#ff4d6d'],dots:['#4cc9f0','#ffffff','#ffd60a'],check:['#ffb703','#fb8500','#fff3d6'],leaves:['#2d6a4f','#52b788','#95d5b2'],brick:['#b5523b','#d98066','#f1d9c9'],plaid:['#5a4fcf','#8f7ff0','#ffd6e8'],
  wood:['#c98d5b','#b27845'],tile:['#e8f4f8','#a9d6e5'],grass:['#7cb95a','#5f9e41'],check2:['#3d405b','#f4f1de'],carpet:['#c1121f','#e85d75'],books:['#6f4518','#e63946','#ffd166','#2a9d8f','#457b9d'],zig:['#2ec4a6','#fff8e7','#ff7a59'],
  marble:['#efe9f4','#d9cfe6'],marble2:['#fbf8ff','#dcd2ec'],damask:['#7a1f3d','#93304f'],damask2:['#1f4e5f','#2f6b7f'],gold:['#e9b949','#c9962c'],
  beams:['#f3e3c7','#8a5a34'],clouds:['#8fd3ff','#ffffff'],vines:['#40916c','#74c69d','#d8f3dc'],metal:['#aab4c0','#8792a0'],stars:['#1d2a5e','#ffe08a'],concrete:['#b8b8b4','#a5a5a0'],rug:['#e07a5f','#f4f1de','#3d405b'],crate:['#d9a566','#a8743a'],abc:['#ffd166','#ef476f','#06d6a0'],
  fur:['#a9714b','#8f5a37'],rainbow:['#ff595e','#ffca3a','#8ac926'],bark:['#7f5539','#5e3c26'],spots:['#e63946','#ffffff'],stone:['#a3a9b2','#8a919c'],water:['#5cc8f0','#a8e6ff'],tools:['#d8b98a','#3a4048','#e63946'],quilt:['#ffafcc','#a2d2ff','#fdf0d5'],art1:['#f4a261','#264653','#e9c46a'],art2:['#cdb4db','#ff006e','#3a86ff'],art3:['#0b3954','#ff7f50','#ffe066']};
const texCanvas={};
function patch(k){ // one 2-meter square of wallpaper, flooring or fabric
  if(texCanvas[k])return texCanvas[k];
  const e=document.createElement('canvas'),S=256,c=e.getContext('2d',{willReadFrequently:true}),[a,b,d]=TEX[k];e.width=e.height=S;c.fillStyle=a;c.fillRect(0,0,S,S);c.fillStyle=b;
  const dot=(x,y,r,f)=>{c.fillStyle=f;for(const i of [-S,0,S])for(const j of [-S,0,S]){c.beginPath();c.arc(x+i,y+j,r,0,7);c.fill()}};
  if(k==='stripes')for(let i=0;i<4;i++){c.fillStyle=b;c.fillRect(i*64,0,32,S);c.fillStyle=d;c.fillRect(i*64+12,0,8,S)}
  else if(k==='dots')for(let i=0;i<16;i++)dot((i%4)*64+(Math.floor(i/4)%2?48:16),Math.floor(i/4)*64+32,18,i%3?b:d);
  else if(k==='check'||k==='check2')for(let i=0;i<16;i++){if((i+Math.floor(i/4))%2){c.fillStyle=b;c.fillRect(i%4*64,Math.floor(i/4)*64,64,64)}if(d&&i%5===0){c.fillStyle=d;c.fillRect(i%4*64+20,Math.floor(i/4)*64+20,24,24)}}
  else if(k==='leaves'||k==='grass')for(let i=0;i<34;i++){const x=(i*97)%S,y=(i*61)%S,r=k==='grass'?9:24;c.fillStyle=i%3===0&&d?d:b;for(const p of [-S,0,S])for(const q of [-S,0,S]){c.save();c.translate(x+p,y+q);c.rotate(i*1.7);c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.8,r,0);c.quadraticCurveTo(0,r*.8,-r,0);c.fill();c.restore()}}
  else if(k==='brick'){c.fillStyle=d;c.fillRect(0,0,S,S);for(let y=0;y<8;y++)for(let x=-1;x<4;x++){c.fillStyle=(x+y*3+8)%4?a:b;const X=x*64+(y%2)*32;c.fillRect(X+2,y*32+2,60,28);if(x===3&&y%2){c.fillRect(X-S+2,y*32+2,60,28)}}}
  else if(k==='plaid'||k==='carpet'){const f=d||b;c.globalAlpha=.6;for(let i=0;i<4;i++){c.fillStyle=b;c.fillRect(i*64,0,26,S);c.fillRect(0,i*64,S,26)}c.globalAlpha=1;c.fillStyle=f;for(let i=0;i<4;i++){c.fillRect(i*64+42,0,5,S);c.fillRect(0,i*64+42,S,5)}}
  else if(k==='wood')for(let i=0;i<8;i++){c.fillRect(0,i*32,S,3);c.fillRect((i%2)*128+40,i*32,3,32)}
  else if(k==='tile')for(let i=0;i<5;i++){c.fillRect(i*64-2,0,4,S);c.fillRect(0,i*64-2,S,4)}
  else if(k==='books'){for(let r=0;r<4;r++){let x=4,i=r*3;while(x<S-14){const w=12+(i*7)%13,h=40+(i*5)%14;c.fillStyle=TEX.books[1+i%4];c.fillRect(x,r*64+60-h,Math.min(w,S-6-x),h);x+=w+2;i++}}}
  else if(k==='zig')for(let r=0;r<4;r++){c.fillStyle=r%2?b:d;c.beginPath();for(let x=0;x<=8;x++)c.lineTo(x*32,r*64+(x%2?32:0));for(let x=8;x>=0;x--)c.lineTo(x*32,r*64+26+(x%2?32:0));c.fill()}
  else if(k==='beams'){for(let i=0;i<2;i++){c.fillStyle=b;c.fillRect(i*128,0,36,S);c.fillStyle='#6f4526';c.fillRect(i*128+30,0,6,S)}}
  else if(k==='clouds')[[60,60],[190,170]].forEach(([x,y])=>[[0,0,34],[30,8,26],[-30,8,24],[8,14,28]].forEach(([p,q,r])=>dot(x+p,y+q,r,b)));
  else if(k==='vines'){c.lineWidth=7;for(let i=0;i<4;i++){c.strokeStyle='#1b4332';c.beginPath();for(let y=-8;y<=S+8;y+=8)c.lineTo(i*64+32+Math.sin(y/S*Math.PI*4+i)*14,y);c.stroke();for(let y=0;y<8;y++)dot(i*64+32+(y%2?18:-14),y*32+10,11,y%3?b:d)}}
  else if(k==='metal'){for(let i=0;i<8;i++){c.fillRect(i*32,0,12,S)}}
  else if(k==='stars')for(let i=0;i<22;i++){const x=(i*83)%S,y=(i*137)%S,q=i%4?4:9;c.fillStyle=b;c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5,w=j%2?q*.45:q;c.lineTo(x+Math.sin(a)*w,y-Math.cos(a)*w)}c.fill()}
  else if(k==='concrete')for(let i=0;i<60;i++)dot((i*71)%S,(i*113)%S,3+i%6,b);
  else if(k==='rug')for(let i=0;i<4;i++){c.fillStyle=b;c.fillRect(0,i*64+8,S,10);c.fillStyle=d;for(let x=0;x<4;x++){c.beginPath();c.moveTo(x*64+32,i*64+24);c.lineTo(x*64+50,i*64+42);c.lineTo(x*64+32,i*64+60);c.lineTo(x*64+14,i*64+42);c.fill()}}
  else if(k==='crate')for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.strokeStyle=b;c.lineWidth=14;c.strokeRect(i*128+7,j*128+7,114,114);c.lineWidth=11;c.beginPath();c.moveTo(i*128+14,j*128+14);c.lineTo(i*128+114,j*128+114);c.stroke();for(let y=1;y<4;y++){c.fillStyle='#bf8b4e';c.fillRect(i*128+14,j*128+y*30,100,3)}}
  else if(k==='abc')for(let i=0;i<16;i++){c.fillStyle=[a,b,d,'#118ab2'][(i+Math.floor(i/4))%4];c.fillRect(i%4*64,Math.floor(i/4)*64,64,64);c.fillStyle='#ffffff';c.font='bold 44px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ABCDEFGHIJKLMNOP'[i],i%4*64+32,Math.floor(i/4)*64+35)}
  else if(k==='fur')for(let i=0;i<150;i++){c.fillRect((i*53)%S,(i*97)%S,3,11)}
  else if(k==='rainbow')['#ff595e','#ff924c','#ffca3a','#8ac926','#1982c4','#6a4c93','#ff595e','#ff924c'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(0,i*32,S,32)});
  else if(k==='bark')for(let i=0;i<16;i++)c.fillRect(i*16+(i%3)*3,(i*37)%90,5,130+(i%4)*30);
  else if(k==='spots')for(let i=0;i<14;i++)dot((i*79)%S,(i*47)%S,13+i%3*7,b);
  else if(k==='stone')for(let i=0;i<20;i++){c.fillStyle=i%2?b:'#b7bdc6';dot((i*89)%S,(i*61)%S,12+i%5*5,c.fillStyle)}
  else if(k==='water'){c.strokeStyle=b;c.lineWidth=6;for(let y=0;y<8;y++){c.beginPath();for(let x=0;x<=S;x+=8)c.lineTo(x,y*32+16+Math.sin(x/S*Math.PI*8+y)*5);c.stroke()}}
  else if(k==='tools'){for(let i=0;i<64;i++)dot(i%8*32+16,Math.floor(i/8)*32+16,2.500,'#a88a5e');c.fillStyle=b;c.fillRect(30,40,14,90);c.fillRect(14,30,46,22);c.fillRect(110,40,12,110);dot(116,40,20,b);dot(116,34,10,a);c.fillStyle=d;c.fillRect(180,30,18,60);c.fillStyle=b;c.fillRect(186,90,6,70);c.fillStyle=d;c.fillRect(40,170,120,14);c.fillStyle=b;c.fillRect(30,164,20,60)}
  else if(k==='quilt')for(let i=0;i<16;i++){c.fillStyle=[a,b,d,'#bde0fe'][(i*3+Math.floor(i/4))%4];c.fillRect(i%4*64,Math.floor(i/4)*64,64,64);c.strokeStyle='#ffffff';c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(i%4*64+6,Math.floor(i/4)*64+6,52,52);c.setLineDash([])}
  else if(k==='art1'){c.fillStyle=b;c.beginPath();c.moveTo(0,S);c.lineTo(80,110);c.lineTo(140,180);c.lineTo(190,90);c.lineTo(S,S);c.fill();c.fillStyle=d;c.beginPath();c.arc(70,65,30,0,7);c.fill()}
  else if(k==='art2'){c.fillStyle=b;c.beginPath();c.arc(95,110,64,0,7);c.fill();c.fillStyle=d;c.beginPath();c.arc(165,150,58,0,7);c.fill();c.fillStyle='#ffbe0b';c.fillRect(100,30,26,190)}
  else if(k==='art3'){c.fillStyle=b;c.beginPath();c.arc(128,170,70,Math.PI,0);c.fill();c.fillStyle=d;for(let i=0;i<4;i++)c.fillRect(0,178+i*20,S,7)}
  else if(k==='marble'){c.fillRect(0,0,128,128);c.fillRect(128,128,128,128)}
  else if(k.startsWith('damask')||k==='gold'||k==='marble2')for(let i=0;i<8;i++){const x=(i%2)*128+(Math.floor(i/2)%2)*64+32,y=Math.floor(i/2)*64+32;c.beginPath();c.moveTo(x,y-26);c.quadraticCurveTo(x+22,y,x,y+26);c.quadraticCurveTo(x-22,y,x,y-26);c.fill()}
  return texCanvas[k]=e;
}
const E3={r:null,scenes:{},cam:null};
const PARTS=6,TILE=256; // torso, head, arms, legs on one 384x256 picture
function mergeGeo(list){
  const T=THREE,g=new T.BufferGeometry(),pos=[],nor=[],uv=[],col=[];let colored=false;
  list.forEach(({geo,m,c})=>{const q=geo.index?geo.toNonIndexed():geo.clone();if(m)q.applyMatrix4(m);const P=q.attributes.position,k=c&&new T.Color(c);if(c)colored=true;
    for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(q.attributes.normal.getX(i),q.attributes.normal.getY(i),q.attributes.normal.getZ(i));uv.push(q.attributes.uv.getX(i),q.attributes.uv.getY(i));if(k)col.push(k.r,k.g,k.b)}});
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(colored)g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  return g;
}
const shift=(x,y,z,rx=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,0,rz)).setPosition(x,y,z);
function boxGeo(b){const fit=b.t&&b.t.startsWith('art');const g=new THREE.BoxGeometry(b.w,b.h,b.d),u=g.attributes.uv,f=[[b.d,b.h],[b.d,b.h],[b.w,b.d],[b.w,b.d],[b.w,b.h],[b.w,b.h]];for(let i=0;i<24;i++){const [p,q]=f[i>>2];if(!fit)u.setXY(i,u.getX(i)*p/2,u.getY(i)*q/2)}return g}
function propGeo(q){const T=THREE;let g,c=2*Math.PI*q.r/2,h=(q.h||q.r*3)/2;
  if(q.k==='ball')g=new T.SphereGeometry(q.r,18,12);else if(q.k==='wheel'){g=new T.CylinderGeometry(q.r,q.r,q.h,20);g.rotateZ(Math.PI/2)}else g=new T.CylinderGeometry(q.r2,q.r,q.h,20);
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(c)),u.getY(i)*h);return {geo:g,m:shift(q.x,q.k==='cyl'?q.y+q.h/2:q.y,q.z)}}
function scene3(name){
  if(E3.scenes[name])return E3.scenes[name];
  const T=THREE,m=MAPS[name],s=new T.Scene(),by={},world=[];s.background=new T.Color(m.sky);
  const plain=[],put=(t,q)=>{if(t[0]==='#')plain.push({...q,c:t});else (by[t]=by[t]||[]).push(q)};
  m.boxes.forEach(b=>b.t&&put(b.t,{geo:boxGeo(b),m:shift(b.x,b.y+b.h/2,b.z)}));(m.shapes||[]).forEach(q=>put(q.t,propGeo(q)));
  if(plain.length){const mesh=new T.Mesh(mergeGeo(plain),new T.MeshLambertMaterial({vertexColors:true}));mesh.userData.plain=true;s.add(mesh);world.push(mesh)}
  Object.entries(by).forEach(([t,l])=>{const tx=new T.CanvasTexture(patch(t));tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;const mesh=new T.Mesh(mergeGeo(l),new T.MeshLambertMaterial({map:tx}));mesh.userData.tex=t;s.add(mesh);world.push(mesh)});
  if(name!=='house'){const roof=new T.Mesh(new T.PlaneGeometry(m.w,m.d),new T.MeshBasicMaterial({color:'#2a1e44'}));roof.rotation.x=Math.PI/2;roof.position.y=3;s.add(roof)}
  s.add(new T.HemisphereLight('#ffffff','#b9b0c9',2.5));const sun=new T.DirectionalLight('#fff4dd',1.3);sun.position.set(4,9,6);s.add(sun);
  const o={s,world,bodies:{},loot:[]};
  if(name==='gallery')LOOT.forEach((l,i)=>{const c=['#ff2e4d','#ffc93c','#1fd17a','#fff1f6','#bff4ff','#c98a4b','#dfe6ee','#2f6bff','#39b98a','#a8582a','#f3ead2'][i],geo=[()=>new T.OctahedronGeometry(.2),()=>new T.TorusGeometry(.17,.06,8,16),()=>new T.OctahedronGeometry(.2),()=>new T.TorusGeometry(.16,.045,8,16),()=>new T.OctahedronGeometry(.24),()=>new T.CylinderGeometry(.16,.16,.05,18),()=>new T.CylinderGeometry(.16,.07,.32,14),()=>new T.OctahedronGeometry(.18),()=>new T.SphereGeometry(.18,12,9),()=>new T.CapsuleGeometry(.09,.2,4,10),()=>new T.SphereGeometry(.2,14,10)][i]();const q=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.35,roughness:.25,emissive:c,emissiveIntensity:.25}));q.position.set(l[2],1.3,l[3]);s.add(q);o.loot.push(q)});
  return E3.scenes[name]=o;
}
// A body: torso and head together, plus four limbs that swing from shoulder and hip
function limbs(){const T=THREE;return E3.limb||(E3.limb={
  torso:new T.CapsuleGeometry(.23,.44,7,20),head:new T.SphereGeometry(.21,20,16),arm:new T.CapsuleGeometry(.078,.44,5,12),leg:new T.CapsuleGeometry(.1,.5,5,12)})}
const HIP=.72,ARMY=1.24;
function rig(meshes){const T=THREE,g=new T.Group(),inner=new T.Group();g.add(inner);const [core,al,ar,ll,lr]=meshes;inner.add(core);
  const piv=(m,x,y,drop)=>{const q=new T.Group();q.position.set(x,y,0);m.position.y=-drop;q.add(m);inner.add(q);return q};
  g.userData={inner,al:piv(al,-.32,ARMY,.24),ar:piv(ar,.32,ARMY,.24),ll:piv(ll,-.125,HIP,.36),lr:piv(lr,.125,HIP,.36)};return g}
const COATS=['#22253a','#5b1f3a','#1f4a44','#4a3520'];
function guest(k){
  const T=THREE,L=limbs(),coat=COATS[k%4],skin=SKIN[(k>>2)%4],hair=HAIR[(k*5+1)%6],mat=E3.gmat||(E3.gmat=new T.MeshLambertMaterial({vertexColors:true})),key='g'+k%4+(k>>2)%4+(k*5+1)%6,c=E3.gc||(E3.gc={});
  if(!c[key]){const eye=x=>({geo:new T.SphereGeometry(.028,8,6),m:shift(x,1.56,.19),c:'#17151f'});
    c[key]={core:mergeGeo([{geo:L.torso,m:shift(0,.98,0),c:coat},{geo:new T.BoxGeometry(.17,.4,.05),m:shift(0,1.08,.215),c:'#ffffff'},{geo:new T.BoxGeometry(.13,.06,.05),m:shift(0,1.24,.235),c:'#d62246'},{geo:L.head,m:shift(0,1.53,0),c:skin},{geo:new T.SphereGeometry(.225,16,9,0,6.29,0,1.35),m:shift(0,1.55,-.02,-.28),c:hair},eye(-.075),eye(.075)]),
      arm:mergeGeo([{geo:L.arm,c:coat},{geo:new T.SphereGeometry(.085,10,8),m:shift(0,-.27,0),c:skin}]),leg:mergeGeo([{geo:L.leg,c:'#15161f'},{geo:new T.BoxGeometry(.17,.1,.3),m:shift(0,-.32,.05),c:'#0a0a0f'}])}}
  const q=c[key];return rig([new T.Mesh(q.core,mat),new T.Mesh(q.arm,mat),new T.Mesh(q.arm,mat),new T.Mesh(q.leg,mat),new T.Mesh(q.leg,mat)]);
}
function cop(){
  const T=THREE,L=limbs(),mat=E3.gmat||(E3.gmat=new T.MeshLambertMaterial({vertexColors:true})),eye=x=>({geo:new T.SphereGeometry(.028,8,6),m:shift(x,1.56,.19),c:'#17151f'}),blue='#2f6bff';
  const core=mergeGeo([{geo:L.torso,m:shift(0,.98,0),c:blue},{geo:new T.CylinderGeometry(.24,.24,.07,16),m:shift(0,.8,0),c:'#111'},{geo:new T.OctahedronGeometry(.06),m:shift(.1,1.16,.21),c:'#ffd23f'},{geo:L.head,m:shift(0,1.53,0),c:'#e8b48a'},{geo:new T.CylinderGeometry(.27,.22,.13,18),m:shift(0,1.74,0),c:'#1b3fa8'},{geo:new T.CylinderGeometry(.24,.24,.025,18),m:shift(0,1.67,.09),c:'#0a0a0f'},{geo:new T.OctahedronGeometry(.045),m:shift(0,1.74,.25),c:'#ffd23f'},eye(-.075),eye(.075)]);
  const arm=mergeGeo([{geo:L.arm,c:blue},{geo:new T.SphereGeometry(.085,10,8),m:shift(0,-.27,0),c:'#e8b48a'}]),leg=mergeGeo([{geo:L.leg,c:'#16306e'},{geo:new T.BoxGeometry(.17,.1,.3),m:shift(0,-.32,.05),c:'#0a0a0f'}]);
  return rig([core,arm,arm,leg,leg].map(q=>new T.Mesh(q,mat)));
}
const person3=i=>i===COP?cop():guest(i);
function painted(id){ // a blank white body whose skin is a picture you can draw on
  const T=THREE,L=limbs(),e=document.createElement('canvas');e.width=TILE*3;e.height=TILE*2;const c=e.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,e.width,e.height);
  const tx=new T.CanvasTexture(e);tx.colorSpace=T.SRGBColorSpace;const mat=new T.MeshLambertMaterial({map:tx});
  const cell=(geo,i,m)=>{ // unroll each part so a centimeter of skin is always the same amount of picture
    const q=geo.clone(),u=q.attributes.uv,P=q.attributes.position,[R,len]=SKINS[i],L=Math.PI*R+len;
    for(let k=0;k<u.count;k++){const y=P.getY(k),ac=x=>Math.acos(Math.max(-1,Math.min(1,x))),a=y<-len/2?R*ac((-len/2-y)/R):y>len/2?L-R*ac((y-len/2)/R):Math.PI*R/2+y+len/2;u.setXY(k,(i%3+EDGE+Math.max(0,Math.min(1,u.getX(k)))*(1-2*EDGE))/3,(Math.floor(i/3)+EDGE+a/L*(1-2*EDGE))/2)}return {geo:q,m}};
  const mk=l=>{const m=new T.Mesh(mergeGeo(l),mat);m.userData.id=id;return m};
  const g=rig([mk([cell(L.torso,0,shift(0,.98,0)),cell(L.head,1,shift(0,1.53,0))]),mk([cell(L.arm,2)]),mk([cell(L.arm,3)]),mk([cell(L.leg,4)]),mk([cell(L.leg,5)])]);
  Object.assign(g.userData,{c,tx,id,meshes:[]});g.traverse(o=>{if(o.isMesh)g.userData.meshes.push(o)});return g;
}
// radius and straight length of torso, head, arms and legs, in meters
const SKINS=[[.23,.44],[.21,0],[.078,.44],[.078,.44],[.1,.5],[.1,.5]],EDGE=.02;
const ringAt=([R,len],a)=>{const L=Math.PI*R+len,q=Math.PI*R/2;return a<q?[R*Math.sin(a/R),-len/2-R*Math.cos(a/R)]:a>L-q?[R*Math.sin((L-a)/R),len/2+R*Math.cos((L-a)/R)]:[R,a-q-len/2]};
/** One round dab, r millimeters across the skin, whatever body part it lands on. */
function dab3(b,x,y,r,col){
  const c=b.userData.c,i=Math.min(2,Math.floor(x/TILE)),row=Math.min(1,Math.floor(y/TILE)),part=(1-row)*3+i,S=SKINS[part],L=Math.PI*S[0]+S[1],W=TILE*(1-2*EDGE),X=i*TILE,Y=row*TILE,R=r/1000;
  const arc=py=>Math.max(0,Math.min(L,(1-(py-Y)/TILE-EDGE)/(1-2*EDGE)*L)),turn=(x-X-TILE*EDGE)/W,[rc,hc]=ringAt(S,arc(y)),n=Math.ceil(R/L*W)+2;
  c.save();c.beginPath();c.rect(X,Y,TILE,TILE);c.clip();c.fillStyle=col;
  for(let py=Math.floor(y)-n;py<=Math.floor(y)+n;py++){if(py<Y||py>=Y+TILE)continue;const [q,h]=ringAt(S,arc(py+.5)),k=R*R-(h-hc)**2-(q-rc)**2;if(k<0)continue;
    const p=2*q*rc,half=p<1e-6?Math.PI:Math.acos(Math.max(-1,1-k/p)),w=Math.max(.8,half/Math.PI*W);
    for(const o of [-1,0,1])c.fillRect(X+TILE*EDGE+(turn+o)*W-w/2,py,w,1)}
  c.restore();b.userData.tx.needsUpdate=true;
}
const fill3=(b,col)=>{const c=b.userData.c;c.fillStyle=col;c.fillRect(0,0,TILE*3,TILE*2);b.userData.tx.needsUpdate=true};
function wear(b,skin){if(!skin)return;for(let i=0;i<skin.d.length;i+=4){const [x,y,r,k]=skin.d.slice(i,i+4),c=skin.pal[k]||'#ffffff';r>900?fill3(b,c):dab3(b,x,y,r,c)}}
/** a: 0 still, 1 walking, 2 bending over, 3 running, 5 hands up. pose (Camouflage): 0 stand, 1 star, 2 ball, 3 lying down. */
function animate(b,a,t,pose=0){
  const u=b.userData,f=a===3?13:8.2,s=a===1||a===3?Math.sin(t*f)*(a===3?.95:.55):0;
  u.inner.position.set(0,a===1||a===3?Math.abs(Math.sin(t*f))*.04:0,0);u.inner.rotation.set(0,0,0);
  [u.al,u.ar,u.ll,u.lr].forEach(p=>p.rotation.set(0,0,0));u.al.rotation.set(-s,0,-.1);u.ar.rotation.set(s,0,.1);u.ll.rotation.x=s;u.lr.rotation.x=-s;
  if(a===2){u.inner.rotation.x=.42;u.al.rotation.x=u.ar.rotation.x=-1.15}
  if(a===5){u.al.rotation.z=-2.7;u.ar.rotation.z=2.7}
  if(pose===1){u.al.rotation.z=-1.75;u.ar.rotation.z=1.75;u.ll.rotation.z=-.42;u.lr.rotation.z=.42;u.inner.position.y=-.06}
  if(pose===2){u.inner.position.y=-.5;u.ll.rotation.x=u.lr.rotation.x=-1.95;u.al.rotation.x=u.ar.rotation.x=-1.1;u.inner.rotation.x=.12}
  if(pose===3){u.inner.rotation.x=-Math.PI/2;u.inner.position.set(0,.24,.85)}
}
/** Puts a body where it belongs: on something, clinging to a wall, or flat on the ceiling. */
function place3(b,h,a,t){
  b.position.set(h.x,h.y||0,h.z);b.rotation.y=h.yaw;const up=h.m==='c',pose=up?(h.pose===1?1:0):h.pose;animate(b,up&&a===1?0:a,t,pose);
  if(up){const u=b.userData;u.inner.rotation.x=Math.PI/2;u.inner.position.set(0,-.25,-.85);if(a===1){const s=Math.sin(t*8)*.5;u.al.rotation.x=-s;u.ar.rotation.x=s;u.ll.rotation.x=s;u.lr.rotation.x=-s}}
}
const bodyMid=h=>h.m==='c'?TOP-.27:(h.y||0)+(h.pose>1?.45:.95);
function renderer3(isTv){
  if(!E3.r){const cv=document.createElement('canvas');cv.id='gl';document.body.prepend(cv);E3.r=new THREE.WebGLRenderer({canvas:cv,antialias:!isTv,powerPreference:'high-performance'});E3.cam=new THREE.PerspectiveCamera(65,1,.06,80);E3.tv=isTv}
  const cv=E3.r.domElement,w=innerWidth,h=innerHeight;if(E3.w!==w||E3.h!==h){E3.w=w;E3.h=h;E3.r.setPixelRatio(isTv?(E3.lite||1)*Math.min(1,900/w):Math.min(2,devicePixelRatio));E3.r.setSize(w,h);E3.cam.aspect=w/h;E3.cam.updateProjectionMatrix()}
  cv.style.display='block';return E3.r;
}
const hide3=()=>{if(E3.r)E3.r.domElement.style.display='none'};
const bodyFor=(o,key,make)=>{if(!o.bodies[key]){o.bodies[key]=make();o.s.add(o.bodies[key])}return o.bodies[key]};
const prune=(o,keep)=>Object.keys(o.bodies).forEach(k=>{if(!keep.has(k)){o.s.remove(o.bodies[k]);delete o.bodies[k]}});
const aimCam=(yaw,pitch)=>{E3.cam.rotation.set(pitch,yaw,0,'YXZ')};

// ---------- the TV's camera ----------
let tvLast=0,wireLast=0,needLast=0;
function tv3(g,force){
  const now=performance.now(),dt=Math.min(.1,(now-tvLast)/1000);if(force)return;
  if(now-tvLast<30)return;tvLast=now;
  if(g.game==='under'){GAMES.under.move(g,dt);if(now-wireLast>125&&NET.pub){wireLast=now;NET.pub('w',{e:g.e.map(e=>[Math.round(e.x*100),Math.round(e.z*100),Math.round(e.yaw*100)%629,e.a])})}
    const el=document.getElementById('toast3');if(el){const t=NOW()-(g.toastAt||0)<3500?g.toast:'';if(el.textContent!==t)el.textContent=t}}
  if(!window.THREE){loadThree().catch(()=>{});return}
  if(E3.dead)return;
  try{renderer3(true)}catch(e){E3.dead=true;const x=document.querySelector('.view3');if(x)x.innerHTML='<p class="msg" style="padding-top:35vh">This TV can’t show 3D, but the game still works on your phones.</p>';return}
  // if this TV is struggling, draw fewer pixels
  E3.slow=(E3.slow||33)*.97+dt*1000*.03;if(E3.slow>75&&!E3.lite){E3.lite=.55;E3.w=0}
  const r=renderer3(true),o=scene3(GAMES[g.game].three),t=now/1000,cam=E3.cam,keep=new Set();
  if(g.game==='under'){
    g.e.forEach((e,i)=>{const k='g'+i;keep.add(k);const b=bodyFor(o,k,()=>person3(i));b.position.set(e.x,0,e.z);b.rotation.y=e.yaw;animate(b,e.a,t+i*.7)});
    o.loot.forEach((l,i)=>{l.visible=!(g.items[i]>NOW());l.rotation.y=t});
    const shot=Math.floor(t/9)%4,c=[[-14,-9],[14,9],[14,-9],[-14,9]][shot];cam.fov=62;cam.updateProjectionMatrix();cam.position.set(c[0],2.8,c[1]);cam.lookAt(-c[0]*.15+Math.sin(t*.35)*6,.4,-c[1]*.2);
  }else{
    const show=g.phase==='show',hs=hiders(g);
    if(g.phase!=='paint')hs.forEach(p=>{const k=p.id+g.rid;keep.add(k);const b=bodyFor(o,k,()=>{const q=painted(p.id);wear(q,p.skin);return q});place3(b,p.found!==null&&!show?{...p.h,pose:0}:p.h,p.found!==null&&!show?5:0,t)});
    cam.fov=68;cam.near=.06;
    if(g.phase==='seek'){const e=E3.eye||(E3.eye={...g.eye}),k=1-Math.exp(-dt*9);e.x+=(g.eye.x-e.x)*k;e.y=(e.y||0)+((g.eye.y||0)-(e.y||0))*k;e.z+=(g.eye.z-e.z)*k;e.yaw=turnTo(e.yaw,g.eye.yaw,k);e.pitch+=(g.eye.pitch-e.pitch)*k;cam.position.set(e.x,(e.y||0)+(e.y>1.28?.9:1.55),e.z);aimCam(e.yaw,e.pitch)}
    else if(show&&hs.length){const p=hs[Math.floor(t/5)%hs.length],a=t*.5;const mid=bodyMid(p.h),up=p.h.m==='c',c=new THREE.Vector3(p.h.x,mid,p.h.z),dir=new THREE.Vector3(Math.sin(a)*.9,up?-.75:.45,Math.cos(a)*.9).normalize(),w=new THREE.Raycaster(c,dir,0,2.8).intersectObjects(o.world,false)[0],d=2.7;cam.position.copy(c).addScaledVector(dir,d);cam.position.y=Math.max(.15,cam.position.y);cam.near=w?Math.max(.06,d-w.distance+.03):.06;cam.lookAt(c)}
    else{const rooms=[[-10,-5.5],[0,-5.5],[10,-5.5],[10,5.5],[0,5.5],[-10,5.5]],p=rooms[Math.floor(t/9)%6],a=t*.7;cam.position.set(p[0]+.6,2.1,p[1]);aimCam(a,-.22)}
    cam.updateProjectionMatrix();
  }
  prune(o,keep);r.render(o.s,cam);
}

// ---------- a phone's own view ----------
const P3={on:false,key:'',x:0,z:0,yaw:0,face:0,pitch:-.12,a:0,mode:'move',pal:[],d:[],pose:0,ink:'#ffffff',size:22,zoom:2.8,y:0,vy:0,m:'g',px:0,py:0,tool:'paint',undo:[],send:null,v:null,ents:[]};
const STICK=66;
function phone3(v,local,send){
  P3.v=v;P3.send=send;P3.until=local.until;
  const active=v.game==='camo'?(v.phase==='paint'&&!v.boss&&!v.yes)||v.phase==='seek'||v.phase==='show':v.game==='under'&&(v.phase==='run'||v.phase==='brief');
  document.body.classList.toggle('in3d',!!active);
  if(!active){P3.on=false;hide3();return}
  loadThree().then(()=>{if(P3.v!==v&&!P3.on)return;enter3()}).catch(()=>{const e=document.getElementById('hint3');if(e)e.textContent='Couldn’t load the 3D view. Check your internet.'});
  patch3();
}
function enter3(){
  const v=P3.v,key=v.game+v.phase+v.rid+(v.game==='under'?v.gen:'');
  if(E3.dead)return;
  try{renderer3(false)}catch(e){E3.dead=true;hint3('This phone can’t show 3D');return}
  if(P3.key!==key){
    const same=v.game==='camo'&&P3.rid===v.rid;P3.key=key;P3.a=0;P3.mode='move';P3.charge=0;
    if(v.game==='camo'){
      if(v.boss){Object.assign(P3,{x:0,y:0,vy:0,m:'g',z:-1.1,yaw:0,pitch:-.05})}
      else if(!same){Object.assign(P3,{x:v.h.x,y:0,vy:0,m:'g',z:v.h.z,yaw:0,face:0,pitch:-.2,d:[],pal:[],pose:0,ink:'#ffffff',undo:[],trace:false,tool:'paint',zoom:2.8,px:0,py:0});const o=scene3('house');Object.keys(o.bodies).forEach(k=>{o.s.remove(o.bodies[k]);delete o.bodies[k]})}
      else if(v.phase!=='paint'){P3.x=v.h.x;P3.y=v.h.y;P3.m=v.h.m;P3.z=v.h.z;P3.face=v.h.yaw;P3.pose=v.h.pose}
      P3.rid=v.rid;
    }else if(v.at){P3.y=0;P3.m='g';P3.x=v.at[0];P3.z=v.at[1];P3.face=v.at[2];P3.yaw=v.at[2]+Math.PI;P3.pitch=-.18}
  }
  if(!P3.on){P3.on=true;P3.last=performance.now();requestAnimationFrame(loop3)}
  patch3();
}
const hint3=t=>{const e=document.getElementById('hint3');if(e&&e.textContent!==t)e.textContent=t};
function patch3(){
  const v=P3.v,$=i=>document.getElementById(i);if(!v)return;
  if($('cash3'))$('cash3').textContent=v.boss?v.tries+(v.tries===1?' try':' tries'):'$'+v.cash;
  if($('news3'))$('news3').textContent=v.caught?'You’re under arrest!':v.stun>0?'Wrong guest! Apologizing...':v.toast||'';
  if($('shots3'))$('shots3').textContent=v.shots;
  if($('tools3')){const p=P3.mode==='paint';$('tools3').hidden=!p;const m=$('mode3');if(m)m.textContent=p?'Unlock and walk':'Lock spot and paint';const s=document.querySelector('[data-s3]');if(s)s.hidden=p;document.body.classList.toggle('painting',p);const h=$('pal3'),ph=(P3.sw||[]).map(c=>`<button data-c3="${c}" class="${c===P3.ink?'on':''}" style="background:${c}" aria-label="Color ${c}"></button>`).join('');if(h&&P3.palWas!==ph+v.n){P3.palWas=ph+v.n;h.innerHTML=ph}const z=$('dot3');if(z){const w=Math.max(4,Math.min(34,P3.size*.34));z.style.cssText=`width:${w}px;height:${w}px;background:${P3.ink}`}const br=$('brush3');if(br&&document.activeElement!==br)br.value=P3.size;const zo=$('zoom3');if(zo&&document.activeElement!==zo)zo.value=-P3.zoom;const vw=$('view3b');if(vw){vw.textContent=P3.tool==='view'?'Back to paint':'Move view';vw.classList.toggle('on',P3.tool==='view')}const tr=$('trace3');if(tr)tr.classList.toggle('on',!!P3.trace);const un=$('undo3');if(un)un.classList.toggle('dim',!P3.undo.length);const q=$('pose3');if(q)q.textContent=['Standing','Star','Ball','Lying'][P3.pose];const k=$('pick3');if(k)k.classList.toggle('on',!!P3.pick)}
}
function sample3(hit){if(hit.object.userData.plain){const c=hit.object.geometry.attributes.color,i=hit.face.a;return '#'+new THREE.Color(c.getX(i),c.getY(i),c.getZ(i)).getHexString()}const u=hit.uv,k=hit.object.userData.tex;if(!u||!k)return null;const f=q=>((q%1)+1)%1,d=patch(k).getContext('2d').getImageData(Math.min(255,Math.floor(f(u.x)*256)),Math.min(255,Math.floor((1-f(u.y))*256)),1,1).data;return '#'+[d[0],d[1],d[2]].map(q=>q.toString(16).padStart(2,'0')).join('')}
function nearColors(){ // look outward in every direction and collect the colors around the body
  const o=scene3('house'),ray=new THREE.Raycaster(),n={},c=new THREE.Vector3(P3.x,bodyMid(P3),P3.z);ray.far=2.6;
  for(let i=0;i<150;i++){const y=1-2*(i+.5)/150,q=Math.sqrt(1-y*y),a=i*2.39996;ray.set(c,new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q));const h=ray.intersectObjects(o.world,false)[0];if(h){const k=sample3(h);if(k)n[k]=(n[k]||0)+1/(.25+h.distance*h.distance)}}
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),out=[];
  Object.keys(n).sort((a,b)=>n[b]-n[a]).forEach(k=>{if(out.length<8&&!out.some(q=>rgb(q).reduce((s,x,i)=>s+Math.abs(x-rgb(k)[i]),0)<40))out.push(k)});return out.length?out:['#ffffff'];
}
const ink3=()=>{let i=P3.pal.indexOf(P3.ink);if(i<0){if(P3.pal.length>=60)return 0;i=P3.pal.push(P3.ink)-1}return i};
const myBody=()=>scene3('house').bodies['me'];
function paintAt(x,y){
  const o=scene3('house'),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),E3.cam);
  const b=myBody();if(!b)return false;const h=ray.intersectObjects(b.userData.meshes,false)[0];
  if(P3.pick){const w=(ray.near=E3.cam.near,ray.intersectObjects(o.world,false)[0]),c=w&&sample3(w);if(c){P3.ink=c;if(!P3.sw.includes(c)){P3.sw=[c,...P3.sw].slice(0,8)}P3.pick=false;patch3()}return true}
  if(!h||!h.uv)return false;const px=Math.round(h.uv.x*TILE*3),py=Math.round((1-h.uv.y)*TILE*2),l=P3.d.length;
  if(l>=4&&P3.d[l-2]===P3.size&&P3.d[l-1]===P3.pal.indexOf(P3.ink)&&Math.hypot(P3.d[l-4]-px,P3.d[l-3]-py)<Math.max(.7,P3.size*.045))return true;
  if(l<23900){P3.d.push(px,py,P3.size,ink3());dab3(b,px,py,P3.size,P3.ink)}return true;
}
const sendSkin=()=>P3.send({t:'skin',rid:P3.rid,d:P3.d,pal:P3.pal,x:r2(P3.x),y:r2(P3.y),z:r2(P3.z),m:P3.m,yaw:r2(P3.face),pose:P3.pose});
/** The side of the body facing away from the nearest wall: that's what a seeker will see. */
function openSide(){const o=scene3('house'),ray=new THREE.Raycaster();ray.far=9;let best=P3.face,far=-1;const D=[];
  for(let i=0;i<24;i++){const a=i*Math.PI/12;ray.set(new THREE.Vector3(P3.x,bodyMid(P3),P3.z),new THREE.Vector3(Math.sin(a),0,Math.cos(a)));const h=ray.intersectObjects(o.world,false)[0];D.push(h?h.distance:9)}
  D.forEach((d,i)=>{const back=D[(i+12)%24],v=Math.min(d,4)-back*1.2;if(far===-1||v>far){far=v;best=i*Math.PI/12}});return best}
/** In Move view, tapping a body part zooms in on it. */
function focus3(x,y){const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),E3.cam);const h=ray.intersectObjects(myBody().userData.meshes,false)[0];if(!h)return;P3.px=(h.point.x-P3.x)*Math.cos(P3.yaw)-(h.point.z-P3.z)*Math.sin(P3.yaw);P3.py=h.point.y-bodyMid(P3);P3.zoom=Math.min(P3.zoom,1.1);patch3()}
function redraw3(){const b=myBody();if(!b)return;fill3(b,'#ffffff');wear(b,{d:P3.d,pal:P3.pal})}
function undo3(){const p=P3.undo.pop();if(p===undefined)return;P3.d=Array.isArray(p)?p:P3.d.slice(0,p);redraw3()}
/** Paints a smooth line between two points on the screen, so thin brushes don't leave gaps. */
function line3(x0,y0,x1,y1){const n=Math.max(1,Math.min(26,Math.ceil(Math.hypot(x1-x0,y1-y0)/2.2)));let hit=false;for(let i=1;i<=n;i++)hit=paintAt(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n)||hit;return hit}
addEventListener('input',e=>{if(e.target.id==='brush3'){P3.size=+e.target.value;patch3()}if(e.target.id==='zoom3'){P3.zoom=-e.target.value}});
function press3(k){
  const v=P3.v;
  if(k==='jump'){if(P3.m!=='g'){P3.m='g';P3.vy=0}else if(P3.land)P3.vy=4.9}if(k==='climb')climb3();if(k==='mode'&&P3.m==='g'&&!P3.land&&P3.mode!=='paint'){hint3('Land on something first');return}
  if(k==='mode'||k==='mode3b'){P3.mode=P3.mode==='paint'?'move':'paint';P3.a=0;if(P3.mode==='paint'){P3.sw=nearColors();if(!P3.sw.includes(P3.ink))P3.ink=P3.sw[0];const up=P3.m==='c';P3.yaw=up?P3.face:openSide();P3.pitch=up?1.25:-.12;P3.zoom=2.8;P3.px=P3.py=0;P3.tool='paint'}else P3.trace=false}
  if(k==='view')P3.tool=P3.tool==='view'?'paint':'view';if(k==='trace')P3.trace=!P3.trace;if(k==='undo')undo3();if(k==='pick'){P3.pick=!P3.pick;P3.tool='paint'}if(k==='pose')P3.pose=(P3.pose+1)%4;if(k==='turn')P3.face+=Math.PI/4;
  if(k==='fill'){P3.undo.push(P3.d.slice());P3.d=[0,0,999,ink3()];fill3(myBody(),P3.ink)}
  if(k==='done')sendSkin();
  if(k==='shoot'&&v.shots>0&&!(P3.cool>Date.now())){P3.cool=Date.now()+500;const o=scene3('house'),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),E3.cam);const targets=[];v.hid.forEach(h=>{const b=o.bodies[h.id+v.rid];if(b&&h.found===null)targets.push(...b.userData.meshes)});
    const a=ray.intersectObjects(targets,false)[0],w=ray.intersectObjects(o.world,false)[0];
    if(a&&(!w||a.distance<w.distance+.05))P3.send({t:'hit',id2:a.object.userData.id});else{P3.send({t:'miss'});if(w){const s=new THREE.Mesh(new THREE.CircleGeometry(.14,14),new THREE.MeshBasicMaterial({color:'#e0263c'}));s.position.copy(w.point).addScaledVector(w.face.normal,.012);s.lookAt(s.position.clone().add(w.face.normal));o.s.add(s);setTimeout(()=>o.s.remove(s),20000)}}P3.kick=1}
  if(k==='bust'&&P3.mark!==null&&P3.mark!==undefined){P3.send({t:'bust',k:P3.mark})}
  patch3();
}
/** Grabs the nearest wall or tall thing. Push up to climb, and keep going to get onto the ceiling. */
const wallBy=()=>{const [x,z]=bump('house',P3.x,P3.z,.62,P3.y+.2,1.2);const dx=x-P3.x,dz=z-P3.z,d=Math.hypot(dx,dz);return d>.02?[dx/d,dz/d]:null};
function climb3(){if(P3.m!=='g'){P3.m='g';P3.vy=0;return}const w=wallBy();if(!w){hint3('Stand next to a wall to climb it');return}P3.m='w';P3.vy=0;P3.pose=0;P3.face=Math.atan2(w[0],w[1]);hint3('Push up to climb. Keep going to reach the ceiling.')}
function walk3(dt,sx,sy,push,speed){
  const s=Math.sin(P3.yaw),c=Math.cos(P3.yaw),k=Math.min(1,push),mx=push>.18?(sx*c+sy*s)/push*k:0,mz=push>.18?(-sx*s+sy*c)/push*k:0,moving=push>.18;P3.a=0;
  if(P3.m==='w'){
    const w=wallBy();if(!w){P3.m='g';return}if(!moving)return;P3.a=1;P3.face=turnTo(P3.face,Math.atan2(w[0],w[1]),Math.min(1,dt*8));
    const tx=-w[1],tz=w[0],along=(c*tx-s*tz)*sx/Math.max(push,.01)*k;let x=P3.x+tx*along*1.6*dt-w[0]*.4*dt,z=P3.z+tz*along*1.6*dt-w[1]*.4*dt;[x,z]=bump('house',x,z,.27,P3.y+.2,1.2);P3.x=x;P3.z=z;
    P3.y=Math.max(0,P3.y-sy*1.5*dt);if(P3.y>=1.24){P3.y=1.24;if(sy<-.55){P3.m='c';P3.y=TOP;P3.pose=0;P3.x+=w[0]*.5;P3.z+=w[1]*.5;P3.pitch=.75;hint3('You’re on the ceiling! Tap Drop to come down.')}}if(P3.y<=0&&sy>.4)P3.m='g';return;
  }
  if(P3.m==='c'){if(!moving)return;P3.a=1;[P3.x,P3.z]=bump('house',P3.x+mx*1.9*dt,P3.z+mz*1.9*dt,.36,TOP-.5,.45);P3.face=turnTo(P3.face,Math.atan2(mx,mz),Math.min(1,dt*7));return}
  const low=P3.y>1.28,tall=low?1:1.7;
  if(moving){P3.a=1;P3.face=turnTo(P3.face,Math.atan2(mx,mz),Math.min(1,dt*10));if(!low)P3.pose=0}
  [P3.x,P3.z]=bump('house',P3.x+mx*speed*dt,P3.z+mz*speed*dt,.3,P3.y,tall);
  P3.vy-=11.5*dt;P3.y+=P3.vy*dt;const f=floorAt('house',P3.x,P3.z,P3.y+(P3.vy<0?.12:0));P3.land=false;if(P3.y<=f){P3.y=f;P3.vy=0;P3.land=true}if(P3.y>TOP-1.02){P3.y=TOP-1.02;P3.vy=Math.min(0,P3.vy)}
  if(P3.y>1.28&&P3.pose<2){P3.pose=2;P3.curl=true}else if(P3.curl&&P3.land&&P3.y<=1.28){P3.curl=false;P3.pose=0}   // no headroom up here, so curl up
}
const touch3={};
addEventListener('pointerdown',e=>{
  if(!P3.on)return;const t=e.target.closest?e.target:null;if(!t)return;
  const c=t.closest('[data-c3]');if(c){P3.ink=c.dataset.c3;P3.pick=false;patch3();return}
  const b=t.closest('[data-b3]');if(b){const k=b.dataset.b3;touch3[e.pointerId]={hold:k};if(k==='run')P3.run=true;else if(k==='steal')P3.stealing=true;else press3(k);return}
  if(t.closest('button,details,.bar,#tools3'))return;
  const s=t.closest('[data-s3]');if(s){const r=s.getBoundingClientRect();touch3[e.pointerId]={stick:true,x:r.left+r.width/2,y:r.top+r.height/2};stick3(e);return}
  const free=Object.values(touch3).filter(q=>!q.stick&&!q.hold);
  if(P3.mode==='paint'&&free.length){ // second finger: this is a pinch, so drop the dab the first finger just made
    free.forEach(q=>{if(q.brush&&Date.now()-q.t<350)undo3();q.brush=false;q.pinch=true});touch3[e.pointerId]={x:e.clientX,y:e.clientY,pinch:true};patch3();return}
  const q=touch3[e.pointerId]={x:e.clientX,y:e.clientY,t:Date.now()};
  if(P3.mode==='paint'&&P3.tool==='paint'){const was=P3.d.length,picking=P3.pick;q.brush=!picking;if(!picking)P3.undo.push(was);q.paint=paintAt(e.clientX,e.clientY);q.busy=picking;if(P3.undo.length>60)P3.undo.shift();patch3()}
});
function stick3(e){const q=touch3[e.pointerId];let x=(e.clientX-q.x)/STICK,y=(e.clientY-q.y)/STICK;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}P3.sx=x;P3.sy=y;const k=document.querySelector('[data-s3] i');if(k)k.style.transform=`translate(${x*46}px,${y*46}px)`}
addEventListener('pointermove',e=>{const q=touch3[e.pointerId];if(!P3.on||!q||q.hold)return;if(q.stick)return stick3(e);
  if(q.pinch){const o=Object.values(touch3).find(p=>p!==q&&p.pinch);if(o){const was=Math.hypot(q.x-o.x,q.y-o.y),now=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(was>10&&now>10)P3.zoom=Math.max(.45,Math.min(6,P3.zoom*was/now));const f=P3.zoom*.0011;P3.px=Math.max(-1,Math.min(1,P3.px-(e.clientX-q.x)*f));P3.py=Math.max(-1.2,Math.min(1.2,P3.py+(e.clientY-q.y)*f));patch3()}q.x=e.clientX;q.y=e.clientY;return}
  if(q.busy)return;if(q.brush){const all=e.getCoalescedEvents?e.getCoalescedEvents():[];(all.length?all:[e]).forEach(p=>{const x=q.x+(p.clientX-q.x)*.55,y=q.y+(p.clientY-q.y)*.55;if(Math.hypot(x-q.x,y-q.y)<.4)return;line3(q.x,q.y,x,y);q.x=x;q.y=y});return}
  q.far=(q.far||0)+Math.hypot(e.clientX-q.x,e.clientY-q.y);
  P3.yaw-=(e.clientX-q.x)*.0062;P3.pitch=Math.max(-1.3,Math.min(1.42,P3.pitch-(e.clientY-q.y)*.005));q.x=e.clientX;q.y=e.clientY});
const lift3=e=>{const q=touch3[e.pointerId];delete touch3[e.pointerId];if(!q)return;if(P3.mode==='paint'&&P3.tool==='view'&&!q.pinch&&!q.stick&&!q.hold&&(q.far||0)<8&&e.type==='pointerup')focus3(e.clientX,e.clientY);
  if(q.brush){line3(q.x,q.y,e.clientX,e.clientY);const u=P3.undo;if(u.length&&u[u.length-1]===P3.d.length)u.pop();patch3()}if(q.stick){P3.sx=P3.sy=0;const k=document.querySelector('[data-s3] i');if(k)k.style.transform=''}if(q.hold==='run')P3.run=false;if(q.hold==='steal')P3.stealing=false};
addEventListener('pointerup',lift3);addEventListener('pointercancel',lift3);
function loop3(now){
  if(!P3.on||!P3.v)return;requestAnimationFrame(loop3);
  const v=P3.v,dt=Math.min(.1,(now-P3.last)/1000);P3.last=now;const t=now/1000,camo=v.game==='camo',map=camo?'house':'gallery',o=scene3(map),r=renderer3(false),cam=E3.cam,keep=new Set(),seeker=camo&&v.boss;
  const frozen=camo?(v.phase!=='paint'&&!seeker)||v.phase==='show'||P3.mode==='paint':v.phase!=='run'||v.caught||P3.stunned>Date.now();
  let sx=frozen||P3.stealing?0:P3.sx||0,sy=frozen||P3.stealing?0:P3.sy||0;const push=Math.hypot(sx,sy);
  if(camo){if(!frozen)walk3(dt,sx,sy,push,seeker?3.1:3.3);else P3.a=0;const jb=document.querySelector('[data-b3=climb]');if(jb){const x=P3.m==='c'?'Drop':P3.m==='w'?'Let go':'Climb';if(jb.textContent!==x)jb.textContent=x}}
  else if(push>.18){
    const sp=v.boss?PATROL:P3.run?DASH:STROLL,s=Math.sin(P3.yaw),c=Math.cos(P3.yaw),ux=sx/push,uy=sy/push,mx=ux*c+uy*s,mz=-ux*s+uy*c;
    const [x,z]=bump(map,P3.x+mx*sp*dt,P3.z+mz*sp*dt);P3.x=x;P3.z=z;P3.face=turnTo(P3.face,Math.atan2(mx,mz),Math.min(1,dt*10));P3.a=P3.run&&!v.boss?3:1;
  }else P3.a=0;
  if(!camo){
    if(v.stun>0&&P3.stunFor!==v.stun){P3.stunFor=v.stun;P3.stunned=Date.now()+v.stun}
    const near=v.boss?-1:LOOT.findIndex((l,i)=>v.items[i]!=='1'&&Math.hypot(l[2]-P3.x,l[3]-P3.z)<1.55),btn=document.querySelector('[data-b3=steal]');
    if(P3.stealing&&near>=0&&!frozen){P3.charge=(P3.charge||0)+dt;P3.a=2;P3.face=turnTo(P3.face,Math.atan2(LOOT[near][2]-P3.x,LOOT[near][3]-P3.z),Math.min(1,dt*8));if(P3.charge>1.5){P3.charge=0;P3.stealing=false;P3.send({t:'steal',k:near});if(navigator.vibrate)navigator.vibrate(60)}}else P3.charge=0;
    if(btn){btn.disabled=false;btn.classList.toggle('dim',near<0);const x=near>=0?`Steal ${LOOT[near][0].toLowerCase()} ($${LOOT[near][1]})`:'Steal';if(btn.textContent!==x)btn.textContent=x;btn.style.setProperty('--p',Math.min(1,(P3.charge||0)/1.5)*100+'%')}
    if(v.caught)P3.a=5;
  }
  if(!camo||seeker){if(now-(P3.sent||0)>95){const q=[r2(P3.x),r2(P3.y),r2(P3.z),r2(camo?P3.yaw:P3.face),r2(P3.pitch),P3.a].join();if(q!==P3.was||now-P3.sent>600){P3.was=q;P3.sent=now;P3.send({t:'p3',x:r2(P3.x),y:r2(P3.y||0),z:r2(P3.z),yaw:r2(camo?P3.yaw:P3.face),pitch:r2(P3.pitch),a:P3.a,gen:v.gen})}}}
  // bodies
  if(camo){
    if(!v.boss&&v.phase==='paint'){keep.add('me');const b=bodyFor(o,'me',()=>{const q=painted('me');wear(q,{d:P3.d,pal:P3.pal});return q});place3(b,{x:P3.x,y:P3.y,z:P3.z,yaw:P3.face,pose:P3.pose,m:P3.m},P3.a,t);const mt=b.userData.meshes[0].material,gh=!!P3.trace&&P3.mode==='paint';if(mt.transparent!==gh){mt.transparent=gh;mt.opacity=gh?.4:1;mt.needsUpdate=true}
      if(Date.now()>P3.until-400&&P3.autoFor!==v.rid){P3.autoFor=v.rid;sendSkin()}}
    else (v.hid||[]).forEach(h=>{const k=h.id+v.rid;keep.add(k);const s=NET.skins[k],b=bodyFor(o,k,()=>painted(h.id));if(s!==undefined&&!b.userData.worn){b.userData.worn=true;wear(b,s)}if(s===undefined&&now-needLast>1500){needLast=now;P3.send({t:'need'})}const up=h.found!==null&&v.phase==='seek';place3(b,up?{...h,pose:0}:h,up?5:0,t)});
  }else{
    const s=NET.snap;P3.mark=null;let best=9;
    if(s)s.e.forEach((q,i)=>{const k='g'+i;keep.add(k);const b=bodyFor(o,k,()=>{const n=person3(i);n.position.set(q[0]/100,0,q[1]/100);return n});
      if(i===v.ent&&v.phase==='run'){b.position.set(P3.x,0,P3.z);b.rotation.y=P3.face;animate(b,P3.a,t);return}
      const k2=1-Math.exp(-dt*9),far=Math.hypot(q[0]/100-b.position.x,q[1]/100-b.position.z)>3;b.position.x+=(q[0]/100-b.position.x)*(far?1:k2);b.position.z+=(q[1]/100-b.position.z)*(far?1:k2);b.rotation.y=turnTo(b.rotation.y,q[2]/100,k2);animate(b,q[3],t+i*.7);
      const dx=b.position.x-P3.x,dz=b.position.z-P3.z,d=Math.hypot(dx,dz);if(v.boss&&d<2.9&&q[3]!==5&&i!==COP){const front=(-Math.sin(P3.yaw)*dx-Math.cos(P3.yaw)*dz)/d;const score=d*.45-front*3;if(front>.7&&score<best){best=score;P3.mark=i}}});
    if(!o.ring){o.ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.05,8,28),new THREE.MeshBasicMaterial({color:'#ff3b4e'}));o.ring.rotation.x=Math.PI/2;o.s.add(o.ring)}
    const mk=P3.mark!==null&&v.phase==='run'?o.bodies['g'+P3.mark]:null;o.ring.visible=!!mk;if(mk)o.ring.position.set(mk.position.x,.06,mk.position.z);
    const bb=document.querySelector('[data-b3=bust]');if(bb)bb.classList.toggle('dim',!mk);
    o.loot.forEach((l,i)=>{l.visible=v.items[i]!=='1';l.rotation.y=t});
    // a red beam marks a fresh theft, but only for the detective
    if(!o.beam){o.beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,3,20,1,true),new THREE.MeshBasicMaterial({color:'#ff2e4d',transparent:true,opacity:.4,side:THREE.DoubleSide,depthWrite:false}));o.s.add(o.beam)}
    if(P3.hadGen!==v.gen){P3.hadGen=v.gen;P3.had=v.items;P3.beamAt=0}for(let i=0;i<LOOT.length;i++)if(v.items[i]==='1'&&P3.had[i]!=='1'){P3.beamK=i;P3.beamAt=now}P3.had=v.items;
    o.beam.visible=!!(v.boss&&v.phase==='run'&&P3.beamAt&&now-P3.beamAt<5000);if(o.beam.visible)o.beam.position.set(LOOT[P3.beamK][2],1.5,LOOT[P3.beamK][3]);
    if(v.phase==='brief'&&v.at&&s){const q=s.e[v.ent];P3.x=q[0]/100;P3.z=q[1]/100;P3.face=q[2]/100}
  }
  prune(o,keep);
  // camera
  if(seeker&&v.phase==='seek'){cam.near=.06;P3.kick=Math.max(0,(P3.kick||0)-dt*6);cam.position.set(P3.x,P3.y+(P3.y>1.28?.9:1.55),P3.z);aimCam(P3.yaw,P3.pitch+(P3.kick||0)*.04)}
  else{
    let cx=P3.x,cz=P3.z,me=camo?P3:{y:0,pose:0,m:'g'};if(camo&&v.phase==='show'&&v.boss&&v.hid[0]){me=v.hid[0];cx=me.x;cz=me.z}
    const paint=camo&&P3.mode==='paint'&&v.phase==='paint',low=me.pose>1;
    if(paint){const mid=bodyMid(P3),cy=Math.cos(P3.yaw),sy=Math.sin(P3.yaw),tx=cx+cy*P3.px,ty=Math.max(.1,mid+P3.py),tz=cz-sy*P3.px,D=P3.zoom;
      cam.position.set(tx+sy*Math.cos(P3.pitch)*D,Math.max(.1,ty-Math.sin(P3.pitch)*D),tz+cy*Math.cos(P3.pitch)*D);cam.lookAt(tx,ty,tz);{const c=new THREE.Vector3(tx,ty,tz),w=new THREE.Raycaster(c,cam.position.clone().sub(c).normalize(),0,1.15).intersectObjects(o.world,false)[0];cam.near=Math.max(.06,D-(w?w.distance-.03:1.15))}P3.dist=undefined;
    }else{cam.near=.06;const from=new THREE.Vector3(cx,me.m==='c'?TOP-.45:me.y+(low?.9:1.5),cz),D=3.1,dir=new THREE.Vector3(Math.sin(P3.yaw)*Math.cos(P3.pitch),-Math.sin(P3.pitch),Math.cos(P3.yaw)*Math.cos(P3.pitch)),ray=new THREE.Raycaster(from,dir,0,D+.2),h=ray.intersectObjects(o.world,false)[0],shut=h&&h.distance<1.7,d=h&&!shut?h.distance-.2:D;if(shut)cam.near=Math.max(.06,D-Math.min(1.05,h.distance)+.03);   // back to a wall: look through it instead of squeezing in close
    
    P3.dist=P3.dist===undefined||d<P3.dist?d:P3.dist+(d-P3.dist)*Math.min(1,dt*5);cam.position.copy(from).addScaledVector(dir,P3.dist);if(cam.position.y<.12)cam.position.y=.12;cam.lookAt(from)}
    cam.position.y=Math.max(.1,cam.position.y);
  }
  cam.fov=innerHeight>innerWidth?74:60;if(camo&&P3.mode==='paint'&&v.phase==='paint')cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.18,innerWidth,innerHeight);else if(cam.view)cam.clearViewOffset();cam.updateProjectionMatrix();r.render(o.s,cam);loupe3(r,o,cam);
}
function loupe3(r,o,cam){ // shows what's under your fingertip, three times bigger
  const el=document.getElementById('loupe3'),q=Object.values(touch3).find(q=>q.brush),on=!!(el&&q&&P3.mode==='paint');if(el)el.hidden=!on;if(!on)return;
  const S=132,z=3,w=innerWidth,h=innerHeight,left=q.x<w*.55,X=left?w-S-14:14,Y=92,f=z*h/(2*P3.zoom*Math.tan(cam.fov*Math.PI/360));el.style.left=X+'px';el.style.top=Y+'px';const d=Math.min(S-10,Math.max(5,P3.size/1000*2*f));el.firstElementChild.style.cssText=`width:${d}px;height:${d}px`;
  cam.setViewOffset(w,h,q.x-S/z/2,h*.18+q.y-S/z/2,S/z,S/z);r.setScissorTest(true);r.setScissor(X,h-Y-S,S,S);r.setViewport(X,h-Y-S,S,S);r.render(o.s,cam);r.setScissorTest(false);r.setViewport(0,0,w,h);cam.setViewOffset(w,h,0,h*.18,w,h);   // put the view back, or the next brush stroke lands in the wrong place
}
function phone3d(v,local,{btn,wait,next,over}){
  const stick='<div class="stick3" data-s3><i></i></div>',b3=(k,l,x='')=>`<button data-b3="${k}" ${x}>${l}</button>`;
  return {
    camo:{
      paint:()=>v.boss?`<h2>Watch the TV</h2><p class="soft">Learn the house. When time’s up, go find whoever’s painted into it.</p>`:v.yes?`<h2>You’re in place</h2>${wait('Don’t give it away')}`
        :`<div class="hud"><p class="pill3"><b data-until="${local.until}"></b> sec</p><p class="tip3" id="hint3">Find a hiding spot. Jump on furniture, climb the walls, even hang from the ceiling.</p></div><div class="ctl">${stick}<div class="col3">${b3('mode','Paint','id="mode3"')}<div class="two">${b3('jump','Jump','class="alt"')}${b3('climb','Climb','class="alt"')}</div>${b3('done','Done hiding','class="alt"')}</div></div><i id="loupe3" hidden><b></b></i><div id="tools3" hidden><div class="pal" id="pal3"></div><div class="slide3"><label><span class="dotbox"><i id="dot3"></i></span><input type="range" id="brush3" min="5" max="110" step="1" aria-label="Brush size"></label><label><span>Zoom</span><input type="range" id="zoom3" min="-6" max="-0.45" step="0.05" aria-label="Zoom"></label></div><div class="tools">${b3('view','Move view','id="view3b" class="alt"')}${b3('trace','Trace','id="trace3" class="alt"')}${b3('undo','Undo','id="undo3" class="alt"')}${b3('fill','Fill all','class="alt"')}${b3('pick','Pick color','id="pick3" class="alt"')}${b3('pose','Pose','id="pose3" class="alt"')}${b3('turn','Turn','class="alt"')}${b3('mode','Walk','id="mode3b" class="alt"')}</div></div>`,
      seek:()=>v.boss?`<i class="cross"></i><div class="hud"><p class="pill3"><b data-until="${local.until}"></b> sec</p><p class="pill3"><b id="shots3"></b> shots</p></div><div class="ctl">${stick}<div class="col3">${b3('shoot','Tag','class="stop round3"')}${b3('jump','Jump','class="alt"')}</div></div>`:v.found!==null?`<div class="hud"><p class="tip3">Found after ${v.found} seconds!</p></div>`:`<div class="hud"><p class="pill3"><b data-until="${local.until}"></b> sec</p><p class="tip3">Hold still. Drag to look around for the seeker.</p></div>`,
      show:()=>`<div class="hud"><p class="tip3">${v.boss?`${v.hid.filter(h=>h.found!==null).length} of ${v.hid.length} found`:v.found===null?`Never found! +${v.got} seconds`:`Found in ${v.found} seconds`}</p></div><div class="ctl">${next(v.last?'See the winner':'Next round')}</div>`,over},
    under:{
      brief:()=>`<div class="hud"><p class="tip3 role3"><b>${v.boss?'You’re the detective':'You’re the thief'}</b><br>${v.boss?`${v.many>1?v.many+' of these guests are thieves':'One of these guests is a thief'}. Walk around, watch for anyone acting strange, and arrest them.`:'This is you. Walk around and steal from the cases, but act like a normal guest. Guests stroll, stop and look at things. They never run.'}</p></div><div class="ctl">${v.yes?wait('Waiting for the others'):btn('ready','I’m ready')}</div>`,
      run:()=>`<div class="hud"><p class="pill3"><b data-until="${local.until}"></b> sec</p><p class="pill3" id="cash3"></p><p class="tip3" id="news3"></p></div><div class="ctl">${stick}<div class="col3">${v.boss?b3('bust','Arrest','class="stop round3"'):b3('run','Run','class="alt"')+b3('steal','Steal','class="charge"')}</div></div>`,
      show:()=>`<h2>${v.boss?(v.got?'Case closed':'They got away'):v.caught?'Busted!':v.cash?'Clean getaway':'You got away with nothing'}</h2><p>${v.boss?`+$${v.got}`:v.caught?`You lost $${v.cash}`:`+$${v.got}`}</p><p class="soft">Your total: $${v.score}</p>${next(v.last?'See the winner':'Trade roles')}`,over}
  };
}
