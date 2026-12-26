// Two hiding games with a live scene on the TV: Face in the Crowd and Wallflower.
// The TV simulates and draws everything; phones send a joystick direction, or a painted disguise.
const imgs={};
const svgImg=s=>{let i=imgs[s];if(!i){i=imgs[s]=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(s)}return i};
const hiders=g=>inn(g).filter(p=>p!==boss(g));
const label=(c,t,x,y,size,fill='#fff',back='#000a')=>{c.font=`600 ${size}px Fredoka,sans-serif`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText(t).width+size;if(back){c.fillStyle=back;c.beginPath();if(c.roundRect)c.roundRect(x-w/2,y-size*.75,w,size*1.5,size*.5);else c.rect(x-w/2,y-size*.75,w,size*1.5);c.fill()}c.fillStyle=fill;c.fillText(t,x,y+size*.06)};

// ---------- Face in the Crowd ----------
const FOLKS=['Barb','Carl','Deb','Doug','Earl','Fern','Gary','Gus','Hank','Jan','Jean','Ken','Linda','Lou','Marge','Norm','Pam','Phil','Rita','Stan','Tina','Walt'];
const SHIRT=['#ff5f57','#ffd23f','#3fa7ff','#3ddc84','#c77dff','#ff9f43','#f8f4ea','#ff7ac0'],SKIN=['#f6cfa8','#d89a68','#8f5a35','#ffe0c2'],HAIR=['#3a2418','#e8b84a','#1d1a22','#b5482a','#b9b4b0','#7a4a24'];
function person(i){
  const s=SHIRT[i%8],k=SKIN[(i*3+(i>>3))%4],h=HAIR[(i*5+1)%6],t=(i*5+(i>>3))%7;
  const back=t===1?`<path d="M14 24c0-26 36-26 36 0v20H14z" fill="${h}"/>`:t===5?`<circle cx="32" cy="20" r="21" fill="${h}"/>`:'';
  const top={0:`<path d="M16 22c-1-20 33-20 32 0-6-9-26-9-32 0z" fill="${h}"/>`,1:`<path d="M16 22c0-20 32-20 32 0-10-8-22-8-32 0z" fill="${h}"/>`,2:`<path d="M19 13L33-9l12 22c-8-5-18-5-26 0z" fill="#ff7ac0"/><path d="M24 5l16 2M22 10l22 1" stroke="#ffd23f" stroke-width="3"/><circle cx="33" cy="-9" r="4" fill="#fff"/>`,3:`<path d="M15 19c0-20 34-20 34 0zM45 16h14v5H40z" fill="#2f4b8f"/>`,4:`<circle cx="32" cy="2" r="8" fill="${h}"/><path d="M16 22c-1-20 33-20 32 0-6-9-26-9-32 0z" fill="${h}"/>`,5:`<path d="M17 17c6-9 24-9 30 0-10-3-20-3-30 0z" fill="${h}"/>`,6:`<path d="M16 22c-1-20 33-20 32 0-6-9-26-9-32 0z" fill="${h}"/><path d="M19 26h11v7H19zM34 26h11v7H34zM30 28h4" fill="#ffffff66" stroke="#1d1a22" stroke-width="2.500"/>`}[t];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="174" viewBox="0 -14 64 116"><path d="M20 70h10v28H18zM34 70h10l2 28H34z" fill="#2b2f3a"/><path d="M14 98h16v4H14zM34 98h16v4H34z" fill="#111"/>${back}<path d="M12 50q2-10 12-10h16q10 0 12 10l4 22q0 4-4 4t-4-4l-3-12v18H19V60l-3 12q0 4-4 4t-4-4z" fill="${s}"/><path d="M40 40q10 0 12 10l4 22q0 4-4 4t-4-4l-3-12v18h-8z" fill="#000" opacity=".12"/><circle cx="32" cy="25" r="16" fill="${k}"/><circle cx="26" cy="28" r="2" fill="#1d1a22"/><circle cx="38" cy="28" r="2" fill="#1d1a22"/><path d="M27 34q5 4 10 0" fill="none" stroke="#1d1a22" stroke-width="2" stroke-linecap="round"/>${top}</svg>`;
}
const SPOTS=[
  ['DJ booth',210,235,`<path d="M10 60h180v80H10z" fill="#3b2468"/><path d="M10 60h180v12H10z" fill="#6a43b8"/><circle cx="60" cy="50" r="26" fill="#17121f"/><circle cx="60" cy="50" r="9" fill="#ff5f57"/><circle cx="140" cy="50" r="26" fill="#17121f"/><circle cx="140" cy="50" r="9" fill="#3fa7ff"/><path d="M30 92h20v32H30zM60 104h20v20H60zM90 86h20v38H90zM120 98h20v26h-20zM150 90h20v34h-20z" fill="#3ddc84"/>`],
  ['Fish tank',640,215,`<path d="M20 30h160v84H20z" fill="#2d8fd0"/><path d="M20 30h160v12H20z" fill="#8fd8ff"/><path d="M50 74c10-14 28-14 38 0l12-9v18l-12-9c-10 14-28 14-38 0z" fill="#ff9f43"/><path d="M120 92c7-9 19-9 26 0l9-6v13l-9-7c-7 9-19 9-26 0z" fill="#ffd23f"/><path d="M34 114c4-20-6-24 2-40M170 114c-4-16 6-20-2-34" stroke="#3ddc84" stroke-width="6" fill="none"/><path d="M12 114h176v28H12z" fill="#6b4226"/>`],
  ['Photo wall',1070,235,`<path d="M10 0h180v140H10z" fill="#ff7ac0"/><path d="M28 18h144v104H28z" fill="#ffe3f1"/><path d="M100 104C40 66 66 34 100 58c34-24 60 8 0 46z" fill="#ff5f57"/><path d="M10 0h180v8H10zM10 132h180v8H10z" fill="#c43d85"/>`],
  ['Snack table',190,535,`<ellipse cx="100" cy="66" rx="96" ry="26" fill="#fff3e4"/><path d="M4 66c0 40 14 70 14 74h164c0-4 14-34 14-74-20 34-172 34-192 0z" fill="#e8d5bb"/><path d="M36 60c0-24 44-24 44 0z" fill="#ffb347"/><path d="M96 62l12-34 14 34z" fill="#ffd23f"/><circle cx="146" cy="54" r="11" fill="#ff5f57"/><circle cx="162" cy="60" r="11" fill="#c43d3d"/><circle cx="140" cy="64" r="10" fill="#e8574f"/>`],
  ['Punch bowl',640,470,`<ellipse cx="100" cy="82" rx="74" ry="20" fill="#8a5a34"/><path d="M92 90h16v50H92z" fill="#6b4226"/><path d="M66 138h68v6H66z" fill="#55331c"/><path d="M58 36h84c0 32-14 46-42 46S58 68 58 36z" fill="#bfe6ff"/><path d="M63 48h74c-4 20-16 28-37 28S67 68 63 48z" fill="#ff5f8a"/><circle cx="84" cy="50" r="6" fill="#ffd23f"/><circle cx="110" cy="52" r="6" fill="#ff9f43"/>`],
  ['Birthday cake',1085,545,`<ellipse cx="100" cy="92" rx="90" ry="22" fill="#fff3e4"/><path d="M10 92c0 30 10 44 10 48h160c0-4 10-18 10-48-20 28-160 28-180 0z" fill="#e8d5bb"/><path d="M44 52h112v36c0 14-112 14-112 0z" fill="#ff9ecb"/><ellipse cx="100" cy="52" rx="56" ry="13" fill="#fff"/><path d="M68 20h26v0M74 48V24M100 50V22M126 48V24" stroke="#3fa7ff" stroke-width="7"/><path d="M74 8c6 7 3 13 0 13s-6-6 0-13zM100 6c6 7 3 13 0 13s-6-6 0-13zM126 8c6 7 3 13 0 13s-6-6 0-13z" fill="#ffd23f"/>`]];
const spotSvg=i=>`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="146" viewBox="0 0 200 146">${SPOTS[i][3]}</svg>`;
const ROOM=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><rect width="1280" height="190" fill="#4a2a6e"/>${Array.from({length:16},(_,i)=>`<path d="M${i*80} 0h40v190h-40z" fill="#533079"/>`).join('')}<rect y="178" width="1280" height="14" fill="#2c1745"/><rect y="192" width="1280" height="528" fill="#c98d5b"/>${Array.from({length:11},(_,r)=>`<path d="M0 ${192+r*48}h1280" stroke="#b27845" stroke-width="3"/>${Array.from({length:7},(_,c)=>`<path d="M${c*200+(r%2)*100} ${192+r*48}v48" stroke="#b27845" stroke-width="3"/>`).join('')}`).join('')}<ellipse cx="640" cy="500" rx="330" ry="130" fill="#8f3b5e"/><ellipse cx="640" cy="500" rx="296" ry="112" fill="#a84a70"/><path d="M0 14Q160 74 320 14T640 14T960 14T1280 14" fill="none" stroke="#241038" stroke-width="4"/>${Array.from({length:25},(_,i)=>`<circle cx="${i*53+4}" cy="${26+18*Math.abs(Math.sin(i*1.04))}" r="8" fill="${SHIRT[i%8]}"/>`).join('')}</svg>`;
const WALK=88,PARTY=110000,NEAR=95,STAND=1.8,TASKS=4;
const floorX=x=>Math.max(50,Math.min(1230,x)),floorY=y=>Math.max(255,Math.min(690,y));
function wander(f){ // where a guest heads next
  if(Math.random()<.62){const s=SPOTS[rnd(6)],a=Math.random()*6.28,r=25+Math.random()*50;f.tx=floorX(s[1]+Math.cos(a)*r);f.ty=floorY(s[2]+42+Math.sin(a)*r*.5)}
  else{f.tx=60+Math.random()*1160;f.ty=265+Math.random()*415}
  f.wob=Math.random()*6.28;
}
let clockLast=0;
GAMES.crowd={
  name:'Face in the Crowd',min:2,blurb:'Blend in, don’t get caught',staged:true,
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,2,1,1));nextTurn(g,g=>this.round(g))},
  round(g){
    const order=shuffle(FOLKS.map((_,i)=>i));
    g.folk=FOLKS.map(()=>{const f={x:60+Math.random()*1160,y:265+Math.random()*415,wait:Math.random()*3,face:1,step:0};wander(f);return f});
    inn(g).forEach(p=>{p.me=null;p.sel=null;p.todo=[];p.caught=false;p.done=false;p.got=0});
    hiders(g).forEach((p,i)=>{p.me=order[i];p.todo=shuffle([0,1,2,3,4,5]).slice(0,TASKS).map(s=>({s,t:0,ok:false}));p.dx=p.dy=0;p.moved=false});
    g.shots=hiders(g).length+2;g.toast='';go(g,'meet');
  },
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='meet'&&!b&&m.t==='ready'){p.yes=true;return 'tick'}
    if(g.phase==='hunt'&&!b&&m.t==='mv'&&m.n===g.n){if(p.done||p.caught)return;const x=+m.x||0,y=+m.y||0,l=Math.hypot(x,y);p.dx=l>.25?x/l:0;p.dy=l>.25?y/l:0;p.at=NOW();if(l>.25)p.moved=true;return}
    if(g.phase==='hunt'&&b&&m.t==='sus'&&g.folk[m.k]&&!g.folk[m.k].out){p.sel=m.k;return}
    if(g.phase==='hunt'&&b&&m.t==='accuse'&&p.sel!==null&&g.folk[p.sel]&&!g.folk[p.sel].out&&g.shots>0&&m.n===g.n){
      const k=p.sel,h=hiders(g).find(q=>q.me===k);g.shots--;g.folk[k].out=h?2:1;g.folk[k].outAt=NOW();p.sel=null;
      if(h&&!h.done){h.caught=true;p.got+=3;g.toast=`Caught! ${FOLKS[k]} was ${h.name}`}else g.toast=h?`Too late. ${FOLKS[k]} was ${h.name}, already done`:`${FOLKS[k]} was just a guest`;
      g.toastAt=NOW();this.check(g);return h?'win':'bad';
    }
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  check(g){if(g.phase==='hunt'&&(g.shots<1||hiders(g).every(p=>p.caught||p.done)))this.end(g)},
  end(g){
    hiders(g).forEach(p=>{const n=p.todo.filter(t=>t.ok).length;p.got=p.caught?n:p.done?TASKS+2:n+1;p.score+=p.got});
    const b=boss(g);if(b)b.score+=b.got;go(g,'show');
  },
  skip(g){if(g.phase==='meet'){go(g,'hunt');g.until=NOW()+PARTY}else if(g.phase==='hunt')this.end(g)},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='meet'){const h=here(g).filter(p=>p!==boss(g));if(h.length&&h.every(p=>p.yes)){go(g,'hunt');g.until=NOW()+PARTY;return 'win'}}
    if(g.phase==='hunt'){
      if(g.ding){g.ding=false;this.check(g);return g.phase==='show'?'win':'good'}
      if(NOW()>g.until){this.end(g);return 'bad'}
    }
  },
  move(g,dt){
    const mine={};hiders(g).forEach(p=>{if(p.me!==null)mine[p.me]=p});
    g.folk.forEach((f,i)=>{
      if(f.out)return;const p=mine[i];f.walk=false;
      if(p&&g.phase==='hunt'&&p.moved){
        if(NOW()-p.at>900)p.dx=p.dy=0;
        if((p.dx||p.dy)&&!p.done){f.x=floorX(f.x+p.dx*WALK*dt);f.y=floorY(f.y+p.dy*WALK*dt);f.walk=true;if(Math.abs(p.dx)>.2)f.face=p.dx>0?1:-1}
        if(p.done&&!f.free){f.free=true;wander(f);p.moved=false}
      }else if(f.wait>0)f.wait-=dt;
      else{
        const dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy);
        if(d<6||Math.random()<dt*.05){f.wait=.5+Math.random()*3.6;wander(f)}
        else{const w=Math.sin(NOW()/700+f.wob)*.22,a=Math.atan2(dy,dx)+w;f.x=floorX(f.x+Math.cos(a)*WALK*dt);f.y=floorY(f.y+Math.sin(a)*WALK*dt);f.walk=true;if(Math.abs(dx)>12)f.face=dx>0?1:-1}
      }
      f.step=f.walk?f.step+dt*9:0;
      if(p&&g.phase==='hunt'&&!p.done&&!p.caught)p.todo.forEach(t=>{if(t.ok)return;const s=SPOTS[t.s];
        if(!f.walk&&Math.hypot(f.x-s[1],(f.y-s[2]-42)*1.4)<NEAR){t.t+=dt;if(t.t>=STAND){t.ok=true;g.ding=true;if(p.todo.every(x=>x.ok)){p.done=true}}}else t.t=0});
    });
  },
  frame(g,force){
    const el=document.getElementById('stage'),now=performance.now();if(!el)return;
    if(!force&&now-clockLast<30)return;const dt=Math.min(.1,(now-clockLast)/1000);clockLast=now;
    if(!force&&(g.phase==='hunt'||g.phase==='meet'))this.move(g,dt);
    const c=el.getContext('2d'),room=svgImg(ROOM);if(room.complete&&room.naturalWidth)c.drawImage(room,0,0,1280,720);
    const reveal=g.phase==='show',mine={};hiders(g).forEach(p=>{if(p.me!==null)mine[p.me]=p});
    const things=SPOTS.map((s,i)=>({y:s[2],spot:i})).concat(g.folk.map((f,i)=>({y:f.y,f,i}))).sort((a,b)=>a.y-b.y);
    things.forEach(t=>{
      if(t.f){const f=t.f,s=svgImg(person(t.i));if(!s.complete||!s.naturalWidth)return;
        const gone=f.out===1?Math.min(1,(NOW()-f.outAt)/1200):0;if(gone>=1&&!reveal)return;
        c.save();c.globalAlpha=1-gone*(reveal?.6:1);c.translate(f.x,f.y);c.fillStyle='#0003';c.beginPath();c.ellipse(0,0,24,7,0,0,7);c.fill();
        if(reveal&&mine[t.i]){c.fillStyle=color(g,mine[t.i]);c.beginPath();c.ellipse(0,0,46,16,0,0,7);c.fill()}
        c.scale(f.face,1);c.rotate(Math.sin(f.step)*.07);c.drawImage(s,-28,-98-Math.abs(Math.sin(f.step))*4,56,101);c.restore();
        if(reveal&&mine[t.i])label(c,mine[t.i].name,f.x,f.y-122,26,'#111',color(g,mine[t.i]));else if(!reveal||!f.out)label(c,FOLKS[t.i],f.x,f.y+15,15,'#fff','#0007');
        if(f.out===1&&!reveal){c.strokeStyle='#ff3b4e';c.lineWidth=9;c.beginPath();c.moveTo(f.x-26,f.y-80);c.lineTo(f.x+26,f.y-20);c.moveTo(f.x+26,f.y-80);c.lineTo(f.x-26,f.y-20);c.stroke()}
      }else{const [n,x,y]=SPOTS[t.spot],s=svgImg(spotSvg(t.spot));if(s.complete&&s.naturalWidth)c.drawImage(s,x-100,y-136,200,146);label(c,n,x,y-148,20,'#fff','#2c1745cc')}
    });
    if(g.toast&&NOW()-g.toastAt<3200)label(c,g.toast,640,330,44,'#111','#ffd23f');
  },
  view(g,p){
    const b=boss(g)===p,h=hiders(g);
    return {boss:b,who:(boss(g)||{}).name,me:p.me,yes:p.yes,todo:(p.todo||[]).map(t=>[SPOTS[t.s][0],t.ok]),caught:p.caught,done:p.done,left:(g.until||0)-NOW(),shots:g.shots,sel:b?p.sel:null,outs:b?g.folk.map(f=>f.out?1:0).join(''):'',many:h.length>1,got:p.got,last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score'):null,note:g.phase==='over'?winner(g,'score'):''};
  },
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,seat:()=>'',
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score'));
    const b=boss(g),h=hiders(g),left=h.reduce((s,p)=>s+p.todo.filter(t=>t.ok).length,0),all=h.length*TASKS;
    const foot={meet:`<span>${h.length>1?h.length+' guests are':'One guest is'} really a player. ${esc(b.name)} is hunting.</span>`,
      hunt:`<span>Tasks done: <b>${left} of ${all}</b></span><b class="t" data-left="${g.until}"></b><span>${esc(b.name)} has <b>${g.shots}</b> ${g.shots===1?'guess':'guesses'} left</span>`,
      show:`<span>${h.map(p=>`${esc(p.name)} ${p.caught?'got caught':p.done?'finished every task':'didn’t get caught'}, +${p.got}`).join('. ')}. ${esc(b.name)} +${b.got}</span>`}[g.phase];
    return `<div class="stagebox"><canvas id="stage" width="1280" height="720"></canvas></div><div class="foot">${foot}</div>`;
  }
};

// ---------- Wallflower ----------
const AW=1600,AH=900,GW=60,GH=80,UNIT=1.6,HIDE=80000,SEEK=45000;
const prng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const SETS=[['#ff5a4f','#ffc93c','#1c6dd0','#fff4e0','#1b1b2f','#2ec4a6'],['#f72585','#7209b7','#3a0ca3','#4cc9f0','#ffd60a','#fdf0ff'],['#264653','#2a9d8f','#e9c46a','#f4a261','#e76f51','#fff8ec'],['#ff8fab','#ffc2d1','#fb6f92','#8ac926','#1982c4','#fffbe6'],['#0b3954','#087e8b','#bfd7ea','#ff5a5f','#c81d25','#f7f7f2'],['#5f0f40','#9a031e','#fb8b24','#e36414','#0f4c5c','#ffe8c9']];
/** Draws the same picture on every screen from one number. */
function paintArt(c,seed){
  const r=prng(seed),P=SETS[Math.floor(r()*SETS.length)],col=()=>P[Math.floor(r()*P.length)],style=seed%5;
  c.fillStyle=P[5];c.fillRect(0,0,AW,AH);
  const blob=(x,y,s)=>{c.beginPath();const n=7;for(let i=0;i<=n;i++){const a=i/n*6.2832,q=s*(.75+r()*.5);const px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;i?c.quadraticCurveTo(x+Math.cos(a-.45)*s*1.25,y+Math.sin(a-.45)*s*1.25,px,py):c.moveTo(px,py)}c.fill()};
  if(style===0){ // nested circles in a grid
    const S=150;for(let y=0;y<6;y++)for(let x=0;x<11;x++){c.fillStyle=col();c.fillRect(x*S,y*S,S,S);let q=S*.48;while(q>10){c.fillStyle=col();c.beginPath();c.arc(x*S+S/2,y*S+S/2,q,0,7);c.fill();q-=14+r()*22}}
  }else if(style===1){ // triangle quilt
    const S=100;for(let y=0;y<9;y++)for(let x=0;x<16;x++){const a=[[0,0],[S,0],[S,S],[0,S]],f=r()<.5?0:1;c.fillStyle=col();c.fillRect(x*S,y*S,S,S);c.fillStyle=col();c.beginPath();[0,1,2].forEach(i=>{const p=a[(i+f*1)%4];c.lineTo(x*S+p[0],y*S+p[1])});c.fill();if(r()<.35){c.fillStyle=col();c.beginPath();c.arc(x*S+S/2,y*S+S/2,18+r()*14,0,7);c.fill()}}
  }else if(style===2){ // rolling waves
    for(let i=0;i<17;i++){const y0=i*58-50,a=22+r()*26,f=.004+r()*.006,ph=r()*6;c.fillStyle=col();c.beginPath();c.moveTo(0,AH);for(let x=0;x<=AW;x+=16)c.lineTo(x,y0+Math.sin(x*f+ph)*a);c.lineTo(AW,AH);c.fill();
      if(i%2){c.fillStyle=col();for(let k=0;k<9;k++){c.beginPath();const x=r()*AW;c.arc(x,y0+34+Math.sin(x*f+ph)*a,9+r()*9,0,7);c.fill()}}}
  }else if(style===3){ // big blobs, dots and squiggles
    for(let i=0;i<46;i++){c.fillStyle=col();blob(r()*AW,r()*AH,60+r()*130)}
    for(let i=0;i<60;i++){c.fillStyle=col();c.beginPath();c.arc(r()*AW,r()*AH,8+r()*26,0,7);c.fill()}
    c.lineWidth=13;c.lineCap='round';for(let i=0;i<26;i++){c.strokeStyle=col();const x=r()*AW,y=r()*AH;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+50,y-90,x+70,y+90,x+130,y+r()*40);c.stroke()}
  }else{ // overgrown garden
    for(let i=0;i<9;i++){c.fillStyle=P[i%5];c.fillRect(0,i*100,AW,100)}
    for(let i=0;i<115;i++){const x=r()*AW,y=r()*AH,s=34+r()*46,n=5+Math.floor(r()*4);c.fillStyle=col();for(let k=0;k<n;k++){const a=k/n*6.2832;c.beginPath();c.arc(x+Math.cos(a)*s*.6,y+Math.sin(a)*s*.6,s*.42,0,7);c.fill()}c.fillStyle=col();c.beginPath();c.arc(x,y,s*.36,0,7);c.fill()}
  }
}
let artCache={};
function art(seed){if(artCache.seed!==seed){const e=document.createElement('canvas');e.width=AW;e.height=AH;paintArt(e.getContext('2d',{willReadFrequently:true}),seed);artCache={seed,e}}return artCache.e}
const POSES=[
  {name:'Standing',eyes:[[25,13],[35,13]],d:['M30 2a12 12 0 1 1 0 24a12 12 0 1 1 0-24z','M25 20h10v12H25z','M18 28h24q6 0 7 7l3 20q0 4-4 4t-4-4l-2-12v32q0 4-5 4h-2q-3 0-3-4V56h-4v20q0 4-3 4h-2q-5 0-5-4V43l-2 12q0 4-4 4t-4-4l3-20q1-7 7-7z']},
  {name:'Star',eyes:[[25,13],[35,13]],d:['M30 2a12 12 0 1 1 0 24a12 12 0 1 1 0-24z','M24 20h12v12H24z','M20 28h20l16-9q5 4 2 9L42 41v9l12 24q-2 6-8 4L30 59 14 78q-6 2-8-4L18 50v-9L2 28q-3-5 2-9z']},
  {name:'Curled up',eyes:[[22,40],[38,40]],d:['M30 22a28 28 0 1 1 0 56a28 28 0 1 1 0-56z']}];
const masks=[];
function mask(k){if(!masks[k]){const e=document.createElement('canvas');e.width=GW;e.height=GH;const c=e.getContext('2d');POSES[k].d.forEach(d=>c.fill(new Path2D(d)));const d=c.getImageData(0,0,GW,GH).data;masks[k]=Array.from({length:GW*GH},(_,i)=>d[i*4+3]>127)}return masks[k]}
const INK='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function disguise(h){ // a painted figure as a small picture
  const e=document.createElement('canvas');e.width=GW;e.height=GH;const c=e.getContext('2d'),d=c.createImageData(GW,GH),m=mask(h.pose);
  for(let i=0;i<GW*GH;i++)if(m[i]){const k=INK.indexOf(h.px[i]),v=k>=0&&h.pal[k]?parseInt(h.pal[k].slice(1),16):0xffffff;d.data.set([v>>16,v>>8&255,v&255,255],i*4)}
  c.putImageData(d,0,0);return e;
}
const sprites={};
const outline=(c,h,w,s)=>{c.save();c.translate(h.x-GW*UNIT/2,h.y-GH*UNIT/2);c.scale(UNIT,UNIT);c.lineWidth=w/UNIT;c.strokeStyle=s;c.lineJoin='round';POSES[h.pose].d.filter(d=>!d.endsWith('H25z')&&!d.endsWith('H24z')).forEach(d=>c.stroke(new Path2D(d)));c.restore()};
const fig=(c,h,img)=>c.drawImage(img,h.x-GW*UNIT/2,h.y-GH*UNIT/2,GW*UNIT,GH*UNIT);
const inX=x=>Math.max(60,Math.min(AW-60,x)),inY=y=>Math.max(75,Math.min(AH-75,y));
let wallLast=0;
GAMES.wall={
  name:'Wallflower',min:2,blurb:'Paint yourself into the picture',staged:true,
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,2,1,1));nextTurn(g,g=>this.round(g))},
  round(g){let s;do s=rnd(1e9);while(s%5===g.style);g.style=s%5;g.seed=s;g.aim=null;g.miss=[];inn(g).forEach(p=>{p.spot=null;p.found=null;p.got=0});go(g,'hide');g.until=NOW()+HIDE},
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='hide'&&!b&&m.t==='hide'&&m.n===g.n&&!p.yes){
      if(typeof m.px!=='string'||m.px.length!==GW*GH||!Array.isArray(m.pal)||m.pal.length>26||!m.pal.every(c=>/^#[0-9a-f]{6}$/.test(c))||!POSES[m.pose])return;
      p.spot={x:inX(+m.x||0),y:inY(+m.y||0),pose:m.pose,pal:m.pal,px:m.px};p.yes=true;return 'tick';
    }
    if(g.phase==='seek'&&b&&m.t==='mv'&&m.n===g.n){g.aim={x:Math.max(0,Math.min(AW,+m.x||0)),y:Math.max(0,Math.min(AH,+m.y||0))};return}
    if(g.phase==='seek'&&b&&m.t==='grab'&&m.n===g.n&&g.shots>0){
      if(Number.isFinite(m.x)&&Number.isFinite(m.y))g.aim={x:m.x,y:m.y};if(!g.aim)return;g.shots--;
      const hit=hiders(g).filter(q=>q.found===null).find(q=>Math.abs(q.spot.x-g.aim.x)<GW*UNIT/2+14&&Math.abs(q.spot.y-g.aim.y)<GH*UNIT/2+14);
      if(hit){hit.found=Math.max(1,Math.round((NOW()-g.at)/1000));g.shots++}else g.miss.push([g.aim.x,g.aim.y]);
      if(g.shots<1||hiders(g).every(q=>q.found!==null))this.end(g);return hit?'win':'bad';
    }
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  seek(g){hiders(g).forEach(p=>{if(!p.spot)p.spot={x:inX(rnd(AW)),y:inY(rnd(AH)),pose:rnd(3),pal:[],px:'.'.repeat(GW*GH)}});go(g,'seek');g.shots=hiders(g).length+2;g.until=NOW()+SEEK},
  end(g){hiders(g).forEach(p=>{p.got=p.found===null?SEEK/1000:p.found;p.score+=p.got});go(g,'show')},
  skip(g){if(g.phase==='hide')this.seek(g);else if(g.phase==='seek')this.end(g)},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='hide'){const h=here(g).filter(p=>p!==boss(g));if(NOW()>g.until+2500||h.length&&h.every(p=>p.yes)){this.seek(g);return 'win'}}
    if(g.phase==='seek'){if(NOW()>g.until){this.end(g);return 'bad'}const k=Math.floor((NOW()-g.at)/10000);if(k>0&&k!==g.gig){g.gig=k;return 'giggle'}}
  },
  frame(g,force){
    const el=document.getElementById('stage'),now=performance.now();if(!el||!force&&(now-wallLast<60||g.phase==='hide'))return;wallLast=now;
    const c=el.getContext('2d');c.drawImage(art(g.seed),0,0);if(g.phase==='hide')return;
    const t=NOW()-g.at,show=g.phase==='show';
    hiders(g).forEach((p,i)=>{
      if(!p.spot)return;const h=p.spot,key=p.id+g.seed,img=sprites[key]||(sprites[key]=disguise(h)),q=t%10000,wig=!show&&p.found===null&&t>9000&&q<500?Math.sin(q/25)*4:0,at={...h,x:h.x+wig};
      if(show||p.found!==null)outline(c,at,20,color(g,p));fig(c,at,img);
      const open=show||p.found!==null||(t+i*1700)%6000<450||wig;
      if(open)POSES[h.pose].eyes.forEach(([x,y])=>{const ex=at.x+(x-GW/2)*UNIT,ey=at.y+(y-GH/2)*UNIT;c.fillStyle='#fff';c.beginPath();c.arc(ex,ey,6.5,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(ex,ey,3.2,0,7);c.fill()});
      if(show||p.found!==null)label(c,p.name,h.x,h.y-(h.y>150?90:-90),32,'#111',color(g,p));
    });
    g.miss.forEach(([x,y])=>{[['#fff',18],['#e0263c',10]].forEach(([s,w])=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.moveTo(x-24,y-24);c.lineTo(x+24,y+24);c.moveTo(x+24,y-24);c.lineTo(x-24,y+24);c.stroke()})});
    if(g.aim&&!show){const {x,y}=g.aim;[['#fff',14],['#111',6]].forEach(([s,w])=>{c.strokeStyle=s;c.lineWidth=w;c.beginPath();c.arc(x,y,66,0,7);c.moveTo(x-88,y);c.lineTo(x-44,y);c.moveTo(x+44,y);c.lineTo(x+88,y);c.moveTo(x,y-88);c.lineTo(x,y-44);c.moveTo(x,y+44);c.lineTo(x,y+88);c.stroke()})}
  },
  view(g,p){const b=boss(g)===p;return {boss:b,who:(boss(g)||{}).name,seed:g.seed,yes:p.yes,left:g.until-NOW(),shots:g.phase==='seek'?g.shots:0,found:p.found,got:p.got,all:SEEK/1000,caught:g.phase==='show'?hiders(g).filter(q=>q.found!==null).length:0,last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score',p=>p.score+' sec'):null,note:g.phase==='over'?winner(g,'score'):''}},
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,seat:()=>'',
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score',p=>p.score+' sec hidden'));
    const b=boss(g),h=hiders(g),names=h.map(p=>esc(p.name)).join(' and ');
    const foot={hide:`<span>${esc(b.name)}, study the picture. ${h.length>1?h.length+' people are':names+' is'} painting in.</span><b class="t" data-left="${g.until}"></b>`,
      seek:`<span>${esc(b.name)}, find ${h.length>1?h.filter(p=>p.found===null).length+' hidden people':names}</span><b class="t" data-left="${g.until}"></b><span><b>${g.shots}</b> ${g.shots===1?'grab':'grabs'} left</span>`,
      show:`<span>${h.map(p=>`${esc(p.name)} ${p.found===null?`stayed hidden, +${p.got} sec`:`lasted ${p.got} sec`}`).join('. ')}</span>`}[g.phase];
    return `<div class="stagebox"><canvas id="stage" width="${AW}" height="${AH}"></canvas></div><div class="foot">${foot}</div>`;
  }
};

// ---------- phone screens ----------
function partyPhone(v,local,{btn,wait,next,over}){
  return {
    crowd:{
      meet:()=>v.boss?`<h2>You’re the hunter</h2><p class="soft">${v.many?'Some of these guests are':'One of these guests is'} a real person. Watch the TV for anyone who moves a little too much like a human.</p>${wait('Waiting for them to find themselves')}`:`<p class="soft">You are</p><div class="mug">${person(v.me)}</div><h2>${FOLKS[v.me]}</h2><p class="soft">Find yourself on the TV. Don’t point!</p>${v.yes?wait('Get ready'):btn('ready','I see me')}`,
      hunt:()=>v.boss?`<p class="lead">Who’s the fake? <b>${v.shots}</b> ${v.shots===1?'guess':'guesses'} left</p><div class="faces">${FOLKS.map((n,i)=>`<button class="alt ${v.sel===i?'on':''}" data-t="sus" data-k="${i}" ${v.outs[i]==='1'?'disabled':''}>${person(i)}<span>${n}</span></button>`).join('')}</div><div class="stickybar">${v.sel===null?wait('Tap a face'):btn('accuse',`Accuse ${FOLKS[v.sel]}`,'class="stop small"')}</div>`
        :v.caught?`<h2>Busted</h2>${wait('Act innocent anyway')}`:v.done?'<h2>All done!</h2><p class="soft">You pulled it off. Keep a straight face.</p>'
        :`<div class="mission"><div class="mug small">${person(v.me)}</div><div><b>You’re ${FOLKS[v.me]}</b><ul>${v.todo.map((t,i)=>`<li data-todo="${i}">${t[0]}</li>`).join('')}</ul></div></div><p class="soft">Stand still at each spot for two seconds</p><div class="stick" data-stick><i></i></div>`,
      show:()=>`<h2>${v.boss?(v.got?`You caught ${v.got/3===1?'one':v.got/3}`:'Nobody caught'):v.caught?'They got you':v.done?'Perfect crime':'You never got caught'}</h2><p class="soft">+${v.got} points</p>${next(v.last?'See the winner':'Next round')}`,over},
    wall:{
      hide:()=>v.boss?`<h2>Watch the TV</h2><p class="soft">Study that picture. Soon someone will be hiding in it.</p>`:v.yes?`<h2>You’re in</h2>${wait('Hold still. No giggling.')}`:`<div class="studio"><p class="lead"><b data-until="${local.until}"></b> seconds. Tap a hiding spot, then paint yourself to match.</p><canvas id="mini" width="800" height="450"></canvas><canvas id="zoom" width="720" height="560"></canvas><div class="pal"></div><div class="tools"><button class="alt" data-tool="size">Big brush</button><button class="alt" data-tool="fill">Fill</button><button class="alt" data-tool="pose">Pose</button><button class="alt" data-tool="wipe">Erase</button></div><button data-tool="done">Done hiding</button></div>`,
      seek:()=>v.boss?`<div class="studio"><p class="lead">Slide your finger to aim. Look at the TV. <b>${v.shots}</b> ${v.shots===1?'grab':'grabs'} left</p><canvas id="hunt" width="800" height="450"></canvas><button class="stop small" data-tool="grab">Grab!</button><p class="soft">Watch for blinking eyes. They giggle every ten seconds.</p></div>`:v.found!==null?`<h2>Found you</h2><p class="soft">You lasted ${v.found} seconds</p>`:'<h2>Shhh</h2><p class="soft">Don’t look at yourself on the TV. They’ll follow your eyes.</p>',
      show:()=>`<h2>${v.boss?(v.caught?'Good eye':'They vanished'):v.found===null?'Never found':`Found in ${v.found} seconds`}</h2>${v.boss?'':`<p class="soft">+${v.got} seconds</p>`}${next(v.last?'See the winner':'Next round')}`,over}
  };
}
// Live parts of a phone screen: the joystick, the paint studio and the aiming pad.
const studio={n:-1};
function mountPhone(v,local,send){
  const $=i=>document.getElementById(i);
  if(v.game==='crowd'&&v.phase==='hunt'&&!v.boss)document.querySelectorAll('[data-todo]').forEach(e=>e.classList.toggle('ok',!!v.todo[e.dataset.todo][1]));
  if(v.game!=='wall')return;
  if($('hunt')&&!$('hunt').dataset.on){const c=$('hunt');c.dataset.on=1;c.getContext('2d').drawImage(art(v.seed),0,0,800,450);let sent=0;
    const draw=()=>{const x=c.getContext('2d');x.drawImage(art(v.seed),0,0,800,450);if(studio.aim){x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.arc(studio.aim.x/2,studio.aim.y/2,33,0,7);x.stroke();x.strokeStyle='#111';x.lineWidth=4;x.stroke()}};
    if(studio.huntN!==v.n){studio.huntN=v.n;studio.aim=null}draw();
    const aim=e=>{if(e.type==='pointermove'&&!e.buttons)return;const r=c.getBoundingClientRect();studio.aim={x:Math.round((e.clientX-r.left)/r.width*AW),y:Math.round((e.clientY-r.top)/r.height*AH)};draw();if(Date.now()-sent>70||e.type!=='pointermove'){sent=Date.now();send({t:'mv',...studio.aim})}};
    c.onpointerdown=c.onpointermove=c.onpointerup=aim;
    document.querySelector('[data-tool=grab]').onclick=()=>{if(studio.aim)send({t:'grab',...studio.aim})};
  }
  if($('zoom')&&!$('zoom').dataset.on){
    const S=studio,mini=$('mini'),zoom=$('zoom'),VW=230,VH=VW*560/720,k=720/VW;zoom.dataset.on=1;
    if(S.n!==v.n)Object.assign(S,{n:v.n,x:AW/2,y:AH/2,pose:0,px:new Array(GW*GH).fill('.'),pal:[],ink:null,big:false,sent:false,placed:false});
    const swatches=()=>{ // the colors around the hiding spot, most common first
      const x0=Math.max(0,Math.min(AW-VW,S.x-VW/2)),y0=Math.max(0,Math.min(AH-VH,S.y-VH/2)),d=art(v.seed).getContext('2d').getImageData(x0,y0,VW,Math.floor(VH)).data,n={};
      for(let i=0;i<d.length;i+=12){const h='#'+[d[i],d[i+1],d[i+2]].map(q=>q.toString(16).padStart(2,'0')).join('');n[h]=(n[h]||0)+1}
      const out=[],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
      Object.keys(n).sort((a,b)=>n[b]-n[a]).forEach(h=>{if(out.length<8&&!out.some(o=>rgb(o).reduce((s,q,i)=>s+Math.abs(q-rgb(h)[i]),0)<36))out.push(h)});
      S.sw=out;if(!out.includes(S.ink))S.ink=out[0];
      document.querySelector('.pal').innerHTML=out.map(h=>`<button data-ink="${h}" class="${h===S.ink?'on':''}" style="background:${h}" aria-label="Color ${h}"></button>`).join('');
    };
    const draw=()=>{
      const a=art(v.seed),m=mini.getContext('2d'),z=zoom.getContext('2d'),img=disguise({pose:S.pose,pal:S.pal,px:S.px.join('')});
      m.drawImage(a,0,0,800,450);m.save();m.scale(.5,.5);fig(m,S,img);m.strokeStyle='#fff';m.lineWidth=12;m.strokeRect(S.x-VW/2,S.y-VH/2,VW,VH);m.strokeStyle='#111';m.lineWidth=5;m.strokeRect(S.x-VW/2,S.y-VH/2,VW,VH);m.restore();
      z.fillStyle='#111';z.fillRect(0,0,720,560);z.save();z.scale(k,k);z.translate(VW/2-S.x,VH/2-S.y);z.drawImage(a,0,0);z.imageSmoothingEnabled=false;fig(z,S,img);outline(z,S,1.2,'#0009');z.restore();
    };
    const ink=()=>{let i=S.pal.indexOf(S.ink);if(i<0){if(S.pal.length>=26){const used=new Set(S.px);const free=INK.split('').findIndex((c,j)=>!used.has(c));if(free<0)return 'A';S.pal[free]=S.ink;return INK[free]}i=S.pal.push(S.ink)-1}return INK[i]};
    const dab=(cx,cy)=>{const r=S.big?7:2.6,c=ink(),m=mask(S.pose);for(let y=Math.max(0,Math.floor(cy-r));y<=Math.min(GH-1,cy+r);y++)for(let x=Math.max(0,Math.floor(cx-r));x<=Math.min(GW-1,cx+r);x++)if((x-cx)**2+(y-cy)**2<=r*r&&m[y*GW+x])S.px[y*GW+x]=c};
    const cell=e=>{const r=zoom.getBoundingClientRect();return [((e.clientX-r.left)/r.width*VW-VW/2)/UNIT+GW/2,((e.clientY-r.top)/r.height*VH-VH/2)/UNIT+GH/2]};
    let lastCell=null;
    zoom.onpointerdown=e=>{lastCell=cell(e);dab(...lastCell);draw()};
    zoom.onpointermove=e=>{if(!e.buttons||!lastCell)return;const q=cell(e),n=Math.ceil(Math.hypot(q[0]-lastCell[0],q[1]-lastCell[1])/2)||1;for(let i=1;i<=n;i++)dab(lastCell[0]+(q[0]-lastCell[0])*i/n,lastCell[1]+(q[1]-lastCell[1])*i/n);lastCell=q;draw()};
    zoom.onpointerup=zoom.onpointercancel=()=>{lastCell=null};
    const place=e=>{if(e.type==='pointermove'&&!e.buttons)return;const r=mini.getBoundingClientRect();S.x=Math.round(inX((e.clientX-r.left)/r.width*AW));S.y=Math.round(inY((e.clientY-r.top)/r.height*AH));swatches();draw()};
    mini.onpointerdown=mini.onpointermove=place;
    document.querySelector('.pal').onclick=e=>{const b=e.target.closest('[data-ink]');if(b){S.ink=b.dataset.ink;document.querySelectorAll('[data-ink]').forEach(x=>x.classList.toggle('on',x===b))}};
    const done=()=>{if(S.sent)return;if(send({t:'hide',x:S.x,y:S.y,pose:S.pose,pal:S.pal,px:S.px.join('')}))S.sent=true};
    const names=()=>{document.querySelector('[data-tool=size]').textContent=S.big?'Small brush':'Big brush';document.querySelector('[data-tool=pose]').textContent=['Pose: stand','Pose: star','Pose: curl'][S.pose]};
    document.querySelectorAll('.studio [data-tool]').forEach(b=>b.onclick=()=>{const t=b.dataset.tool;
      if(t==='size')S.big=!S.big;if(t==='pose')S.pose=(S.pose+1)%3;if(t==='wipe')S.px.fill('.');if(t==='fill')S.px.fill(ink());if(t==='done')done();names();draw()});
    clearInterval(S.timer);S.timer=setInterval(()=>{if(!document.getElementById('zoom'))return clearInterval(S.timer);if(Date.now()>local.until-300)done()},200);
    swatches();names();draw();
  }
}
