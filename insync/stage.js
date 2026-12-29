// The Spin & Solve set, drawn in 3D on the TV: a big top at night, a marquee letter board, a prize wheel and the players.
// If 3D can't load, the flat version in wheel.js takes over.
const SHOW3={ready:false,last:0,cam:null};
const BX=-3.2,BY=5.15,BZ=-8,TW=.95,TH=1.2,WX=7.7,WY=4.95,WZ=-7.6,WR=3.45;
function pic3(w,h,f){const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'),w,h);const t=new THREE.CanvasTexture(e);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
const FONT3='Fredoka, "Arial Rounded MT Bold", sans-serif';
function tileMat(o,ch,hot){
  const k=ch+(hot?'*':'');return o.tiles[k]||(o.tiles[k]=new THREE.MeshBasicMaterial({map:pic3(128,164,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);(ch==='off'?['#3b1b6b','#241046']:hot?['#ffe98a','#ffb52e']:['#fffdf6','#ece2d2']).forEach((x,i)=>g.addColorStop(i,x));c.fillStyle=g;c.fillRect(0,0,w,h);
    if(ch==='off'){c.strokeStyle='#ffffff14';c.lineWidth=5;for(let i=-2;i<4;i++){c.beginPath();c.moveTo(i*42,h);c.lineTo(i*42+h*.6,0);c.stroke()}}
    else if(ch!=='blank'){c.fillStyle='#231038';c.font=`700 122px ${FONT3}`;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,w/2,h/2+8)}
    c.strokeStyle=ch==='off'?'#5a3296':'#00000022';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6)})}));
}
function wheelPic(m){return pic3(1024,1024,c=>{
  const n=WEDGE.length,a=Math.PI*2/n;c.translate(512,512);
  WEDGE.forEach((w,i)=>{const t=i*a-Math.PI/2;c.beginPath();c.moveTo(0,0);c.arc(0,0,508,t-a/2,t+a/2);c.closePath();const base=w==='BUST'?'#14101c':w==='SKIP'?'#f7f3ff':w===2500?'#ffe45c':WCOL[i%8];const g=c.createRadialGradient(0,0,110,0,0,508);g.addColorStop(0,'#00000070');g.addColorStop(.35,'#00000000');g.addColorStop(1,'#ffffff30');c.fillStyle=base;c.fill();c.fillStyle=g;c.fill();c.strokeStyle='#fff';c.lineWidth=4;c.stroke();
    c.save();c.rotate(t);c.textAlign='right';c.textBaseline='middle';const txt=typeof w==='string'?w:'$'+w*m;c.font=`700 ${txt.length>5?56:64}px ${FONT3}`;c.lineWidth=9;c.strokeStyle=w==='BUST'?'#e5394a':'#1a102b';c.fillStyle=w==='SKIP'?'#1a102b':'#fff';if(w!=='SKIP')c.strokeText(txt,462,3);c.fillText(txt,462,3);c.restore()})})}
function glow3(c1){return pic3(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,c1);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,w,w)})}
function buildStage(){
  const T=THREE,s=new T.Scene(),o={s,tiles:{},people:{},cells:[],on:'',bits:null};s.background=new T.Color('#12062a');s.fog=new T.Fog('#12062a',26,60);
  const add=(g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);s.add(q);return q},basic=(c,x={})=>new T.MeshBasicMaterial({color:c,...x}),lam=c=>new T.MeshLambertMaterial({color:c}),light=new T.MeshBasicMaterial({color:'#fff'});
  s.add(new T.HemisphereLight('#ffe9ff','#4a2468',2.1));const sun=new T.DirectionalLight('#ffe0b0',1.9);sun.position.set(-3,9,12);s.add(sun);
  // striped tent wall and roof
  const stripes=(n,a,b)=>pic3(1024,64,(c,w,h)=>{for(let i=0;i<n;i++){const g=c.createLinearGradient(i*w/n,0,(i+1)*w/n,0);g.addColorStop(0,i%2?a:b);g.addColorStop(.5,i%2?a:b);g.addColorStop(1,'#0c0420');c.fillStyle=g;c.fillRect(i*w/n,0,w/n+1,h)}});
  add(new T.CylinderGeometry(24,24,16,64,1,true),new T.MeshBasicMaterial({map:stripes(48,'#6b1f8f','#2a1a78'),side:T.BackSide,fog:false}),0,7,2);
  add(new T.ConeGeometry(24.5,11,64,1,true),new T.MeshBasicMaterial({map:stripes(48,'#8a2a9f','#35208c'),side:T.BackSide,fog:false}),0,20.4,2);
  const shade=add(new T.PlaneGeometry(70,14),new T.MeshBasicMaterial({map:pic3(8,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0c042000');g.addColorStop(1,'#0c0420f0');c.fillStyle=g;c.fillRect(0,0,w,h)}),transparent:true,depthWrite:false,fog:false}),0,3,-17);shade.renderOrder=1;
  // stage floor
  const fl=add(new T.CircleGeometry(24,64),new T.MeshBasicMaterial({map:pic3(1024,1024,(c,w)=>{c.fillStyle='#2a1052';c.fillRect(0,0,w,w);for(let i=0;i<24;i++){c.beginPath();c.moveTo(512,512);c.arc(512,512,740,i*.2618,i*.2618+.1309);c.fillStyle='#3a1870';c.fill()}[[90,'#ffd166'],[150,'#ff5f9e'],[300,'#4cc9f0']].forEach(([r,k])=>{c.beginPath();c.arc(512,512,r,0,7);c.strokeStyle=k;c.lineWidth=7;c.stroke()});const g=c.createRadialGradient(512,512,40,512,512,512);g.addColorStop(0,'#ffffff40');g.addColorStop(.5,'#00000000');g.addColorStop(1,'#0c0420e0');c.fillStyle=g;c.fillRect(0,0,w,w)})}));fl.rotation.x=-Math.PI/2;fl.position.set(1.5,0,-3);
  // the marquee
  const W=12*TW,H=4*TH;add(new T.BoxGeometry(W+1.5,H+1.5,.7),lam('#e63370'),BX,BY,BZ-.45);add(new T.BoxGeometry(W+.75,H+.75,.75),lam('#ffd166'),BX,BY,BZ-.44);add(new T.BoxGeometry(W+.4,H+.4,.8),basic('#180a33'),BX,BY,BZ-.44);
  [-1,1].forEach(q=>{add(new T.CylinderGeometry(.28,.38,3,16),lam('#ffd166'),BX+q*(W/2-.6),1.2,BZ-.5);add(new T.SphereGeometry(.62,20,14),lam('#ff9f45'),BX+q*(W/2+.72),BY+H/2+.8,BZ-.45)});
  const crown=new T.Shape();crown.moveTo(-3.2,0);crown.quadraticCurveTo(0,2.7,3.2,0);crown.lineTo(-3.2,0);add(new T.ExtrudeGeometry(crown,{depth:.5,bevelEnabled:false,curveSegments:20}),lam('#4cc9f0'),BX,BY+H/2+.72,BZ-.75);
  o.sign=add(new T.PlaneGeometry(4.6,1),new T.MeshBasicMaterial({map:pic3(512,112,(c,w,h)=>{c.font=`700 84px ${FONT3}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=12;c.strokeStyle='#3a1060';c.strokeText('Spin & Solve',w/2,h/2+4);c.fillStyle='#fff3e4';c.fillText('Spin & Solve',w/2,h/2+4)}),transparent:true}),BX,BY+H/2+1.2,BZ-.2);
  const tg=new T.PlaneGeometry(TW*.92,TH*.93),bg=new T.InstancedMesh(new T.BoxGeometry(TW*.95,TH*.96,.12),lam('#4a2787'),48),M=new T.Matrix4();
  for(let r=0;r<4;r++)for(let c=0;c<12;c++){const x=BX+(c-5.5)*TW,y=BY+(1.5-r)*TH,i=r*12+c;bg.setMatrixAt(i,M.makeTranslation(x,y,BZ-.02));const q=add(tg,tileMat(o,'off'),x,y,BZ+.06);o.cells.push({q,want:'off',at:0,face:'off'})}s.add(bg);
  // bulbs around the board and the wheel, chasing each other
  const spots=[],bw=W/2+.56,bh=H/2+.56;for(let i=0;i<=22;i++)[-1,1].forEach(q=>spots.push([BX-bw+i*bw/11,BY+q*bh,BZ-.02,i*q]));for(let i=1;i<9;i++)[-1,1].forEach(q=>spots.push([BX+q*bw,BY-bh+i*bh/4.5,BZ-.02,i*q+23]));for(let i=0;i<30;i++){const a=i/30*6.283;spots.push([WX+Math.cos(a)*(WR+.42),WY+Math.sin(a)*(WR+.42),WZ+.12,i])}
  o.bulbs=new T.InstancedMesh(new T.SphereGeometry(.115,8,6),light,spots.length);o.phase=spots.map(p=>p[3]);spots.forEach((p,i)=>{o.bulbs.setMatrixAt(i,M.makeTranslation(p[0],p[1],p[2]));o.bulbs.setColorAt(i,new T.Color('#fff'))});s.add(o.bulbs);
  // the prize wheel
  const ring=add(new T.TorusGeometry(WR+.36,.3,12,64),lam('#e63370'),WX,WY,WZ);ring.scale.z=.8;[-1,1].forEach(q=>{const l=add(new T.CylinderGeometry(.22,.34,WY+.6,12),lam('#ffd166'),WX+q*1.6,WY/2-.2,WZ-.8);l.rotation.z=q*.3});
  add(new T.BoxGeometry(6,.5,2.4),lam('#4cc9f0'),WX,.25,WZ-.5);add(new T.CylinderGeometry(WR+.2,WR+.2,.3,48).rotateX(Math.PI/2),lam('#3a1870'),WX,WY,WZ-.35);
  o.wheel=new T.Group();o.wheel.position.set(WX,WY,WZ);s.add(o.wheel);o.face=new T.Mesh(new T.CircleGeometry(WR,72),new T.MeshBasicMaterial());o.wheel.add(o.face);
  const pegs=new T.InstancedMesh(new T.CylinderGeometry(.06,.06,.34,8).rotateX(Math.PI/2),lam('#ffe9b0'),24);for(let i=0;i<24;i++){const a=(i+.5)*Math.PI/12;pegs.setMatrixAt(i,M.makeTranslation(Math.sin(a)*(WR-.1),Math.cos(a)*(WR-.1),.17))}o.wheel.add(pegs);
  const hub=new T.Mesh(new T.SphereGeometry(.85,28,18),lam('#ffb52e'));hub.scale.z=.45;hub.position.z=.05;o.wheel.add(hub);const star=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.24:.55;star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}const st=new T.Mesh(new T.ExtrudeGeometry(star,{depth:.1,bevelEnabled:false}),lam('#fff3e4'));st.position.z=.4;o.wheel.add(st);
  o.flip=new T.Group();o.flip.position.set(WX,WY+WR+.55,WZ+.35);const arrow=new T.Shape();arrow.moveTo(-.3,.15);arrow.lineTo(.3,.15);arrow.lineTo(0,-1);arrow.lineTo(-.3,.15);o.flip.add(new T.Mesh(new T.ExtrudeGeometry(arrow,{depth:.14,bevelEnabled:false}),lam('#ffffff')));const cap=new T.Mesh(new T.SphereGeometry(.24,16,12),lam('#e63370'));cap.position.z=.12;o.flip.add(cap);s.add(o.flip);
  // spotlights that sway, balloons, bunting
  o.beams=[];[['#ff7ac8',-11],['#7ad7ff',-5],['#ffe08a',1.5],['#c79bff',7],['#8dffb0',13]].forEach(([c,x],i)=>{const g=new T.ConeGeometry(2,15,24,1,true).translate(0,-7.5,0),m=new T.Mesh(g,new T.MeshBasicMaterial({map:pic3(4,64,(k,w,h)=>{const q=k.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffffff');q.addColorStop(1,'#000000');k.fillStyle=q;k.fillRect(0,0,w,h)}),color:c,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(x,15,-10.5);s.add(m);o.beams.push(m)});
  const bal=new T.InstancedMesh(new T.SphereGeometry(.5,14,10),new T.MeshLambertMaterial(),44),K=['#ff5f7e','#ffd166','#4cc9f0','#8fd14f','#c79bff','#ff9f45'];let n=9;const R=()=>(n=(n*16807)%2147483647)/2147483647;for(let i=0;i<5;i++)R();
  for(let i=0;i<44;i++){const side=i%2?1:-1,k=.7+R()*.7;M.makeScale(k,k*1.15,k);M.setPosition(side<0?-11.6-R()*2.6:13-0+R()*2.4,.6+R()*6.5,-9.5+R()*3);bal.setMatrixAt(i,M);bal.setColorAt(i,new T.Color(K[i%6]))}s.add(bal);
  const fg=[];for(let r=0;r<2;r++)for(let i=0;i<34;i++){const u=i/33,x=-17+u*36,y=11.6+r*1.2-Math.sin(u*Math.PI*3)**2*1.1,h=new T.Shape();h.moveTo(-.32,0);h.lineTo(.32,0);h.lineTo(0,-.8);h.lineTo(-.32,0);fg.push({geo:new T.ShapeGeometry(h),m:new T.Matrix4().makeTranslation(x,y,-11-r),c:K[(i+r*2)%6]})}s.add(new T.Mesh(mergeGeo(fg),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})));
  // confetti, waiting for a winner
  o.conf=new T.InstancedMesh(new T.PlaneGeometry(.16,.1),new T.MeshBasicMaterial({side:T.DoubleSide}),170);o.cv=Array.from({length:170},(_,i)=>({x:R()*9-4.5,y:R()*7,z:R()*4-2,v:1.4+R()*1.7,r:R()*6}));o.cv.forEach((_,i)=>o.conf.setColorAt(i,new T.Color(K[i%6])));o.conf.visible=false;o.conf.frustumCulled=false;s.add(o.conf);
  o.halo=add(new T.PlaneGeometry(3.4,3.4),new T.MeshBasicMaterial({map:glow3('#fff0b0'),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}),0,1.4,-3.9);
  return o;
}
/** One player: a character from Undercover's cast behind a striped podium with their name and money on it. */
function contestant(o,g,p,i,n){
  const T=THREE;let q=o.people[p.id];
  if(!q){let h=0;for(const c of p.id)h=(h*31+c.charCodeAt(0))%997;const b=staff(h%26,false),pod=new T.Group(),col=COLORS[i%8],m=c=>new T.MeshLambertMaterial({color:c});
    const base=new T.Mesh(new T.CylinderGeometry(.62,.5,1.02,24),m(col));base.position.y=.51;const top=new T.Mesh(new T.CylinderGeometry(.72,.72,.1,24),m('#fff3e4'));top.position.y=1.05;const sign=new T.Mesh(new T.PlaneGeometry(1.25,.72),new T.MeshBasicMaterial({transparent:true}));sign.position.set(0,.55,.66);pod.add(base,top,sign);b.scale.setScalar(1.28);
    const root=new T.Group();b.position.z=-.75;b.position.y=.12;const box=new T.Mesh(new T.CylinderGeometry(.6,.66,.12,20),m('#ffd166'));box.position.set(0,.06,-.75);root.add(b,box,pod);o.s.add(root);q=o.people[p.id]={b,root,sign,text:''}}
  const gap=Math.min(2.1,15/n);q.x=1+(i-(n-1)/2)*gap;q.root.position.set(q.x,0,-3.2);q.root.scale.setScalar(Math.min(1,gap/1.75));
  const money=bucks(g.round&&!g.bonus&&g.phase!=='show'?p.pot:p.total),text=p.name+money;
  if(q.text!==text){q.text=text;if(q.sign.material.map)q.sign.material.map.dispose();q.sign.material.map=pic3(256,148,(c,w,h)=>{c.fillStyle='#1d0d38';c.beginPath();c.roundRect?c.roundRect(4,4,w-8,h-8,22):c.rect(4,4,w-8,h-8);c.fill();c.strokeStyle='#ffd166';c.lineWidth=6;c.stroke();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.font=`600 ${p.name.length>9?32:42}px ${FONT3}`;c.fillText(p.name,w/2,46);c.fillStyle='#ffd166';c.font=`700 52px ${FONT3}`;c.fillText(money,w/2,102)});q.sign.material.needsUpdate=true}
  return q;
}
GAMES.spin.frame=function(g,force){
  const now=performance.now(),dt=Math.min(.1,(now-SHOW3.last)/1000);if(force||now-SHOW3.last<30)return;SHOW3.last=now;
  if(!window.THREE){loadThree().catch(()=>{});return}
  if(E3.dead)return;let r;
  try{r=renderer3(true);if(!E3.scenes.stage){Object.keys(E3.scenes).forEach(k=>{if(E3.scenes[k].place)delete E3.scenes[k]});E3.scenes.stage=buildStage()}}catch(e){E3.dead=true;SHOW3.ready=false;hide3();return}
  if(!SHOW3.ready){SHOW3.ready=true;E3.w=0}
  E3.slow=(E3.slow||33)*.97+dt*1000*.03;if(E3.slow>52&&(E3.lite||1)>.4){E3.lite=(E3.lite||1)*.72;E3.slow=33;E3.w=0}
  const o=E3.scenes.stage,T=THREE,t=now/1000,cam=E3.cam,ph=g.phase,age=(NOW()-g.at)/1000,pl=inn(g),wheelTime=ph==='spin'||ph==='letter'&&age<1.3||ph==='note'&&/^(Bankrupt|Lose)/.test(g.msg)&&age<1.7;
  // letters: each found tile lights up gold, then turns over to show its letter
  const rows=rowsOf(PB(g)[1]),key=g.round+'-'+g.bonus+'-'+g.pz,skip=rows.length<3?1:0;if(o.key!==key){o.key=key;o.cells.forEach(c=>{c.want='';c.face=''})}
  const want=Array(48).fill('off');let i=0,turning=0;rows.forEach((row,r)=>{const pad=Math.floor((12-row.length)/2);[...row].forEach((c,x)=>{const k=i++;if(c!==' ')want[(r+skip)*12+pad+x]=!isL(c)||g.open.includes(k)?c:'blank'});i++});
  o.cells.forEach((c,n)=>{const w=want[n];if(c.want!==w){const reveal=w!=='off'&&w!=='blank'&&c.want==='blank';c.want=w;c.at=now+(reveal?(turning++)*(ph==='show'?45:240)+(ph==='show'?0:260):n%12*16);c.gold=reveal}
    const d=(now-c.at)/420,hot=c.gold&&ph!=='show'&&(ph==='note'||ph==='toss'&&d<2.2);let face=d<0?(c.gold?'blank':c.face||'off'):d<.5&&c.gold?'blank':w;const lit=c.gold&&(d<0&&d>-.62||d<.5&&d>=0||hot&&d>=.5);
    const id=face+(lit?'*':'');if(c.shown!==id){c.shown=id;c.q.material=tileMat(o,face,lit)}if(d>=1)c.face=w;c.q.rotation.y=d>0&&d<1&&c.gold?(d<.5?d*Math.PI:(d-1)*Math.PI):0;c.q.position.z=BZ+.06+(d>0&&d<1&&c.gold?.5*Math.sin(d*Math.PI):0)});
  // wheel
  const m=GAMES.spin.times(g);if(o.mult!==m){o.mult=m;if(o.face.material.map)o.face.material.map.dispose();o.face.material.map=wheelPic(m);o.face.material.needsUpdate=true}
  const p=ph==='spin'?Math.min(1,age/4.8):1,e=1-Math.pow(1-p,2.8),deg=ph==='spin'?g.from+(g.ang-g.from)*e:g.ang||0,speed=ph==='spin'?Math.pow(1-p,1.8):0;o.wheel.rotation.z=-deg*Math.PI/180;
  const peg=((deg+7.5)%15+15)%15/15;o.flip.rotation.z=ph==='spin'&&p<1?-(speed>.3?.32+Math.sin(t*60)*.1:Math.max(0,peg-.45)*.95):0;
  // bulbs, beams
  const C=o.col||(o.col=new T.Color()),win=ph==='show'&&g.won,bust=ph==='note'&&/^(Bankrupt|Lose)/.test(g.msg);
  o.phase.forEach((q,k)=>{const f=win?Math.floor(t*8+q)%2:Math.floor(t*(ph==='spin'?9:3)-q+300)%4===0;C.set(bust?(f?'#ff3b4e':'#6b1226'):f?'#fffbe0':'#c98a2f');o.bulbs.setColorAt(k,C)});o.bulbs.instanceColor.needsUpdate=true;
  o.beams.forEach((b,k)=>{b.rotation.z=Math.sin(t*.5+k*1.7)*(win?.5:.24);b.rotation.x=.12;b.material.opacity=win?.3:.16});
  // players
  const keep=new Set();o.halo.visible=false;pl.forEach((q,k)=>{keep.add(q.id);const w=contestant(o,g,q,k,pl.length),on=q.id===g.cp&&ph!=='toss'&&ph!=='show',won=ph==='show'&&g.wid===q.id;animate(w.b,won?5:0,t+k*1.3);if(won)w.b.userData.inner.position.y=Math.abs(Math.sin(t*7))*.22;else if(on)w.b.userData.inner.position.y=Math.abs(Math.sin(t*3))*.05;if(on||won){o.halo.visible=true;o.halo.position.set(w.x,1.5,-4.7);o.halo.scale.setScalar(1.35)}});
  Object.keys(o.people).forEach(k=>{if(!keep.has(k)){o.s.remove(o.people[k].root);delete o.people[k]}});
  // cameras: wide on a turn, in on the wheel for a spin, in on the board to read and solve, then the winner
  const w=g.wid&&o.people[g.wid],shot=wheelTime?(ph==='spin'&&p<.72?'wheel':'land'):ph==='show'&&w&&age>2.4?'winner':ph==='turn'&&!g.bonus?'wide':'board';
  const V={wide:[1.2,4.6,12.2,1.2,3.35,-8],board:[BX,5,4.3,BX,4.75,-8],wheel:[6.4,4.2,3.2,WX-.3,4.7,WZ],land:[WX,6.7,-1,WX,6.85,WZ],winner:w?[w.x+1,2.2,2.5,w.x,1.2,-3.8]:[0,3,5,0,3,-8]}[shot].slice();V[0]+=Math.sin(t*.3)*(shot==='wide'?.7:.18);V[1]+=Math.sin(t*.23)*.1;
  o.sign.visible=SHOW3.cam?SHOW3.cam[2]>6.5:true;if(!SHOW3.cam)SHOW3.cam=V.slice();const k=1-Math.exp(-dt*(shot==='land'?2.6:3.2));SHOW3.cam=SHOW3.cam.map((x,n)=>x+(V[n]-x)*k);cam.fov=40;cam.near=.2;cam.updateProjectionMatrix();cam.position.set(...SHOW3.cam.slice(0,3));cam.lookAt(...SHOW3.cam.slice(3));
  o.conf.visible=!!win;if(win){const cx=w&&shot==='winner'?w.x:1,cz=w&&shot==='winner'?-2.6:-4,D=o.dum||(o.dum=new T.Object3D());o.cv.forEach((c,n)=>{const wide=shot==='winner'?1:2.4;D.position.set(cx+c.x*wide+Math.sin(t*2+n)*.2,((c.y-t*c.v)%7+7)%7*(shot==='winner'?.75:1.35),cz+c.z);D.rotation.set(t*3+c.r,t*2+c.r,0);D.scale.setScalar(shot==='winner'?.8:1.6);D.updateMatrix();o.conf.setMatrixAt(n,D.matrix)});o.conf.instanceMatrix.needsUpdate=true}
  cam.far=80;r.render(o.s,cam);
};
Object.defineProperties(GAMES.spin,{staged:{get:()=>SHOW3.ready&&!E3.dead},three:{get:()=>SHOW3.ready&&!E3.dead&&'stage'}});
{const flat=GAMES.spin.tv;GAMES.spin.tv=function(g){
  if(!SHOW3.ready||E3.dead||g.phase==='over')return flat.call(this,g);
  const [line,timer,used]=this.words(g);
  return `<div class="view3"><p class="plate">${esc(PB(g)[0])}</p><div class="low"><p class="say3 ${g.phase==='note'?'loud':''}">${line}${timer}</p>${used}<div class="cash">${inn(g).map(p=>`<span class="${p.yes?'on':''}">${esc(p.name)} <b>${bucks(g.round&&!g.bonus&&g.phase!=='show'?p.pot:p.total)}</b></span>`).join('')}</div></div></div>`}}
