// Undercover's office: the building, its lighting, and the people who work there.
// The lighting is worked out once and stored in the walls, so a cheap TV stick can draw it.
const OFFICE_LOOT=[['Espresso machine',300,-14.2,-9.1],['Last donut',150,-9.6,-5.6],['Wi-Fi router',200,-1.6,-9.2],['Lucky mug',150,3.6,-9.2],['Gold stapler',400,10.4,-6.4],['Petty cash',500,14.2,-9.2],['Signed baseball',350,-14.2,9.2],['Boss’s laptop',300,-10.4,5.9],['Office trophy',250,-.5,9.2],['Backup drive',250,14.2,9.2],['Fancy vase',200,14.2,0]];
const ROOMS3=[['Break room',-15,-10,-5,-1.6],['Desks',-5,-10,6,-1.6],['Boss’s office',6,-10,15,-1.6],['Meeting room',-15,1.6,-6,10],['Lobby',-6,1.6,5,10,5.6],['Storage',5,1.6,15,10],['Hallway',-15,-1.6,15,1.6]];
const roomAt=(R,x,z)=>R.findIndex(r=>x>=r[1]&&x<=r[3]&&z>=r[2]&&z<=r[4]);
const WALLS3=['#c9a06a','#d8c7a4','#6f7d5a','#8f5f4a','#d9b98a','#8c8578','#dcc6a0'],FLOORS3=['#b98d62','#7d6a58','#6b3f31','#5d5a55','#a77f5a','#77716a','#806a55'];
/** Walls with doorways. Each stretch rises to the taller of the two rooms it divides. A door is a center, or [center, width, height]. */
function wallMaker(rooms,H,deco,b,frame,base){
  const high=(x,z)=>{const i=roomAt(rooms,x,z);return i<0?0:rooms[i][5]||H};
  return (flat,at,from,to,doors=[],T=.2)=>{let p=from;const P=(m,y,l,h,t,c,o)=>deco(flat?m:at,y,flat?at:m,flat?l:t,h,flat?t:l,c,o),
      tall=m=>flat?Math.max(high(m,at-.35),high(m,at+.35)):Math.max(high(at-.35,m),high(at+.35,m)),
      cuts=[...new Set(rooms.flatMap(r=>flat?[r[1],r[3]]:[r[2],r[4]]))].sort((a,c)=>a-c),
      put=(a,z,y)=>{let q=a;[...cuts.filter(c=>c>a+.05&&c<z-.05),z].forEach(c=>{const m=(q+c)/2,h=tall(m)-y;if(c-q>.02&&h>.02)P(m,y,c-q,h,T,'room',{tex:'wall',solid:y<1,wall:true});q=c})},
      skirt=(a,z)=>{if(z-a>.1)P((a+z)/2,0,z-a,.16,T+.05,base)};
    doors.forEach(d=>{const [c,w,h]=Array.isArray(d)?d:[d,1.7,2.3],u=w/2,f=w>2?.26:.16;put(p,c-u,0);skirt(p,c-u);put(c-u,c+u,h);[-1,1].forEach(q=>P(c+q*(u-f/2+.02),0,f,h,T+.14,frame));P(c,h-.1,w+.16,w>2?.32:.18,T+(w>2?.2:.14),frame);p=c+u});put(p,to,0);skirt(p,to)};
}
function buildOffice(){
  const boxes=[],shapes=[],lights=[],H=3;
  const b=(x,z,w,d,h,c,o={})=>boxes.push({x,z,w,d,h,c,y:0,solid:true,tex:'flat',...o}),
    deco=(x,y,z,w,h,d,c,o={})=>b(x,z,w,d,h,c,{y,solid:false,...o}),
    s=(k,x,y,z,r,h,c,o={})=>shapes.push({k,x,y,z,r,r2:r,h,c,...o});
  const wall=wallMaker(ROOMS3,H,deco,b,'#241811','#4a3220');
  wall(true,-9.95,-15,15);wall(true,9.95,-15,15);wall(false,-14.95,-10,10);wall(false,14.95,-10,10);
  wall(true,-1.6,-15,15,[-12,-7,-2.5,3,10]);wall(true,1.6,-15,15,[-10,-2.5,2,8,12.5]);
  wall(false,-5,-9.9,-1.7,[-4]);wall(false,6,-9.9,-1.7,[-4]);wall(false,-6,1.7,9.9,[4]);wall(false,5,1.7,9.9,[6]);
  // floors, ceiling, beams, light panels
  ROOMS3.forEach((r,i)=>{const w=r[3]-r[1],d=r[4]-r[2],x=(r[1]+r[3])/2,z=(r[2]+r[4])/2,H=r[5]||3;
    deco(x,-.1,z,w,.1,d,FLOORS3[i],{tex:i===0||i===5?'tile':i===4?'wood':'carpet',ground:true});
    deco(x,H,z,w,.1,d,'#b99a72',{tex:'wall',roof:true});
    const hall=i===6,nx=hall?7:2,nz=hall?1:2;
    for(let a=0;a<nx;a++)for(let c=0;c<nz;c++){const lx=r[1]+w*(a+.5)/nx,lz=r[2]+d*(c+.5)/nz;if(!hall&&(a+c+i)%4===3)continue; // one tube is always out
      deco(lx,H-.07,lz,hall?.9:1.7,.07,hall?1.7:.5,'#fff0cc',{glow:1.15});deco(lx,H-.05,lz,hall?1.1:1.9,.05,hall?1.9:.7,'#2b1d13');lights.push([lx,H-.12,lz,i===5?[.72,.86,1]:[1,.79,.5],(hall?4.1:6.6)*(H>4?2.1:1),H>4?10:7.5])}
    for(let a=1;a<(hall?14:5);a++)hall?deco(r[1]+w*a/14-.0,H-.16,z,.22,.16,d,'#5b3a22',{skip:a%2===0}):0});
  const desk=(x,z,f=1)=>{b(x,z,1.6,.8,.06,'#9a6b41',{y:.72,tex:'wood',solid:false});b(x,z,1.5,.7,.72,'#5e4330',{});
    deco(x-.1,.78,z-.12*f,.62,.4,.05,'#15161a');deco(x-.1,.8,z-.12*f+.03*f,.56,.34,.012,'#9fd8ff',{glow:.75});deco(x-.1,.78,z+.16*f,.5,.03,.17,'#d8d3c6');deco(x+.5,.78,z+.05,.24,.04,.32,'#f3ead6');s('cyl',x+.55,.78,z-.24*f,.045,.1,'#c4472f')},
    chair=(x,z,c,f=1)=>{b(x,z,.5,.5,.46,'#1f1c1a',{y:0,solid:true});deco(x,.46,z,.52,.08,.52,c);deco(x,.5,z+.24*f,.5,.55,.08,c)},
    plant=(x,z,q=1)=>{b(x,z,.45,.45,.45*q,'#a5532e');[[0,.75,0,.3],[.14,1.02,.06,.22],[-.13,.98,-.08,.23],[.02,1.25,.02,.17]].forEach(([a,y,c,r])=>s('ball',x+a,y*q,z+c,r*q,0,'#3f6b3a'))},
    art=(x,y,z,w,h,flat,cs)=>{const D=.05;deco(x,y,z,flat?w:D,h,flat?D:w,'#241811');deco(x,y+.07,z,flat?w-.14:D+.02,h-.14,flat?D+.02:w-.14,cs[0]);deco(x,y+.07,z,flat?w-.14:D+.03,(h-.14)*.4,flat?D+.03:w-.14,cs[1]);deco(flat?x+w*.15:x,y+h*.5,flat?z:z+w*.15,flat?w*.22:D+.04,w*.22,flat?D+.04:w*.22,cs[2])},
    stand=(x,z,c)=>{b(x,z,.8,.8,.92,c,{tex:'wood'});deco(x,.92,z,.9,.07,.9,'#2b1d13')};
  OFFICE_LOOT.forEach((l,i)=>stand(l[2],l[3],['#7a4f2e','#9a6b41','#5e4330'][i%3]));
  // break room
  b(-11.6,-9.45,4,.75,.9,'#6d4a30',{tex:'wood'});deco(-11.6,.9,-9.45,4.1,.06,.8,'#d9cdb8');deco(-11.6,1.75,-9.65,3.6,.7,.4,'#6d4a30',{tex:'wood'});deco(-12.6,.96,-9.5,.6,.36,.4,'#2a2b2f');deco(-12.68,1.01,-9.29,.36,.25,.02,'#ffb765',{glow:.7});
  b(-8.6,-9.4,.95,.85,2,'#c9c4b8');deco(-8.92,.9,-8.95,.05,.6,.05,'#55504a');b(-5.6,-7.3,.85,1.1,2.05,'#8c2f24');deco(-6.04,.85,-7.4,.02,1,.7,'#ffd27a',{glow:.85});for(let i=0;i<9;i++)deco(-6.06,.95+Math.floor(i/3)*.3,-7.62+i%3*.22,.02,.17,.12,['#c4472f','#3f6b9a','#4a8a4a'][i%3],{glow:.8});
  [[-12.6,-4.4],[-7.4,-3.6]].forEach(([x,z])=>{s('cyl',x,.72,z,.6,.06,'#d9cdb8');s('cyl',x,0,z,.07,.72,'#2b2b2b');b(x,z,.7,.7,.72,'#0000',{hide:true});chair(x-.95,z,'#c98a2f');chair(x+.95,z,'#c98a2f',-1)});plant(-14.3,-2.3);
  // desks
  [[-3.2,-6.6],[-.6,-6.6],[2.2,-6.6]].forEach(([x,z])=>{desk(x,z);chair(x-.1,z+.85,'#3d5a6b')});[[.2,-3.9],[3.2,-4.9]].forEach(([x,z])=>{desk(x,z,-1);chair(x-.1,z-.85,'#6b3f3a',-1)});
  b(5.45,-7,.6,1.9,1.35,'#6e7468');for(let i=0;i<8;i++)deco(5.14,.1+(i%4)*.31,-7.45+Math.floor(i/4)*.92,.02,.26,.84,'#848a7c');plant(5.3,-9.3);b(-4.5,-6.6,.4,.4,1,'#dfe6ea');s('cyl',-4.5,1,-6.6,.16,.42,'#7fb8d8');
  // boss
  b(10.5,-8.6,2.6,1,.78,'#4a2a18',{tex:'wood'});deco(10.5,.78,-8.6,2.75,.06,1.12,'#2b1710');deco(9.8,.84,-8.7,.5,.02,.35,'#f3ead6');s('cyl',11.4,.84,-8.75,.09,.04,'#3a2a14');s('cyl',11.4,.88,-8.75,.02,.3,'#b08a3a');s('cyl',11.4,1.16,-8.75,.16,.14,'#7fe0a0',{glow:.8,r2:.1});chair(10.5,-9.4,'#5a1f1a',-1);
  b(7,-9.4,1.4,.6,2.3,'#4a2a18',{tex:'wood'});for(let r=0;r<4;r++)for(let i=0;i<8;i++)deco(6.42+i*.165,.2+r*.54,-9.1,.12,.3+((i*7+r*3)%4)*.035,.06,['#8c2f24','#2f5d50','#c98a2f','#3d4a6b','#d9cdb8'][(i*3+r)%5]);
  deco(10.5,.01,-5,4.6,.02,3,'#7a2f28',{tex:'carpet'});deco(10.5,.02,-5,4.1,.02,2.5,'#b0803f',{tex:'carpet'});b(13.9,-4.6,.95,2.3,.45,'#4f6a4a');b(14.35,-4.6,.3,2.3,.95,'#4f6a4a');plant(14.3,-2.3,1.15);art(12.4,1.2,-9.82,1.5,1.05,true,['#e0a860','#8c4a2f','#fff0cc']);
  // meeting room
  b(-10.4,5.9,.1,.1,.1,'#0000',{hide:true});b(-10.4,7.6,3.6,1.3,.74,'#7a4f2e',{tex:'wood'});deco(-10.4,.74,7.6,3.8,.07,1.5,'#9a6b41',{tex:'wood'});[-11.6,-10.4,-9.2].forEach(x=>chair(x,8.75,'#2f4a6b'));
  deco(-14.8,1.05,6,.06,1.3,2.6,'#241811');deco(-14.76,1.12,6,.04,1.16,2.46,'#f0eee6',{glow:.55});[[-.8,.75,'#c4472f'],[-.4,.45,'#3f6b9a'],[0,.9,'#4a8a4a'],[.4,.3,'#c98a2f'],[.8,.6,'#c4472f']].forEach(([z,h,c])=>deco(-14.73,1.2,6+z,.02,h,.26,c,{glow:.6}));plant(-14.2,2.4);plant(-6.7,9.2);
  // lobby
  b(-.5,5.6,3,.75,1.05,'#7a4f2e',{tex:'wood'});deco(-.5,1.05,5.6,3.2,.07,.9,'#2b1d13');deco(.3,1.12,5.65,.5,.36,.05,'#15161a');deco(.3,1.14,5.69,.45,.31,.01,'#9fd8ff',{glow:.75});
  b(-5.3,7.6,.9,2.4,.45,'#a5532e');b(-5.7,7.6,.3,2.4,.95,'#a5532e');b(3.4,9.3,2,.9,.45,'#a5532e');b(3.4,9.65,2,.3,.95,'#a5532e');plant(4.4,2.4,1.1);plant(-5.3,9.3,1.2);
  [-3.7,-.5,2.7].forEach(x=>{const y=x===-.5?1.9:1.15,h=5.05-y;deco(x,y-.07,9.83,2.3,h+.14,.06,'#241811');deco(x,y,9.81,2.16,h,.06,'#1f3360',{glow:.8});deco(x,y,9.79,2.16,h*.3,.05,'#4a4a78',{glow:.7});for(let i=0;i<9;i++)deco(x-.96+i*.24,y,9.78,.21,h*(.2+((i*5)%4)*.11),.05,'#131c33',{glow:.8});for(let i=0;i<14;i++)deco(x-.92+(i%9)*.24,y+.12+(i*7%5)*.16,9.75,.05,.07,.05,'#ffd27a',{glow:1});[-.36,.36].forEach(q=>deco(x+q*1,y,9.74,.05,h,.05,'#241811'));deco(x,y+h*.6,9.74,2.16,.05,.05,'#241811')});
  s('cyl',-.5,4,4.2,.02,1.6,'#2b1d13');[0,1,2,3,4,5].forEach(i=>{const a=i*1.047;s('ball',-.5+Math.cos(a)*.6,3.95,4.2+Math.sin(a)*.6,.13,0,'#ffe2a8',{glow:1.15})});s('cyl',-.5,3.9,4.2,.66,.05,'#4a3220');
  // storage
  [[8.2,9.4],[10.8,9.4]].forEach(([x,z])=>{b(x,z,2.1,.7,2.2,'#0000',{hide:true});[0,.7,1.4,2.1].forEach(y=>deco(x,y+.04,z,2.1,.05,.7,'#8a8f94'));[-1,1].forEach(q=>[-1,1].forEach(w=>deco(x+q*1.02,0,z+w*.32,.06,2.2,.06,'#5a5f64')));for(let i=0;i<9;i++)deco(x-.7+i%3*.68,.09+Math.floor(i/3)*.7,z,.55,.32+(i*3%4)*.07,.5,['#b98d5a','#a5774a','#c9a06a'][i%3])});
  b(8.7,4.9,1.3,.85,1.05,'#d5d0c4');deco(8.7,1.05,4.9,1.2,.12,.75,'#55585c');deco(8.3,1.17,4.6,.3,.03,.16,'#7fe0a0',{glow:.8});
  [[12.2,5,.8,.8],[12.9,5.6,.6,.6],[13.9,3,.9,.8],[6,3,.8,.8]].forEach(([x,z,w,h])=>{b(x,z,w,w,h,'#b98d5a');deco(x,h,z,.14,.012,w,'#e0c48e')});b(12.2,5,.55,.55,.5,'#a5774a',{y:.8});
  // hallway: framed prints, an exit sign, a bench
  [[-9.4,'n',['#7fa8b0','#3d5a6b','#ffe0a0']],[.3,'n',['#e0a860','#a5532e','#f3ead6']],[6.4,'n',['#c9b0d8','#5a4a7a','#ffd27a']],[-6.2,'s',['#d98a6a','#7a2f28','#fff0cc']],[5.3,'s',['#a9c08a','#4f6a4a','#ffe0a0']]].forEach(([x,w,cs])=>art(x,1.15,w==='n'?-1.48:1.48,1.25,.95,true,cs));
  deco(-14.8,2.35,0,.08,.32,.9,'#1c7a48',{glow:.9});deco(-14.75,2.43,0,.02,.16,.6,'#e8ffe8',{glow:1});b(-13.9,-1.1,1.2,.5,.45,'#5e4330',{tex:'wood'});plant(-14.4,1.1,.9);plant(6,1.2,.9);
  const clean=boxes.filter(q=>!q.skip);
  return {w:30,d:20,H:3,sky:'#120c08',rooms:ROOMS3,walls:WALLS3,crowd:'coworker',place:'office',loot:OFFICE_LOOT,cams:[[6,-14.4,0],[1,-4.5,-9.4],[4,4.5,9.3],[0,-5.4,-2.1],[6,14.4,.9],[2,14.4,-2.1],[3,-6.5,2.1],[5,5.5,2.1]],boxes:clean,shapes,lights,start:[0,0]};
}
// ---------- baked lighting ----------
function officeLight(M){
  const occ=M.boxes.filter(q=>(q.solid||q.wall)&&!q.hide&&q.h*Math.max(q.w,q.d)>.2),R=7.5;
  const L=M.lights.map(l=>({l,near:occ.filter(q=>Math.abs(q.x-l[0])<q.w/2+(l[5]||R)&&Math.abs(q.z-l[2])<q.d/2+(l[5]||R)).map(q=>[q.x-q.w/2,q.y,q.z-q.d/2,q.x+q.w/2,q.y+q.h,q.z+q.d/2])}));
  const blocked=(near,x,y,z,dx,dy,dz)=>{for(let i=0;i<near.length;i++){const q=near[i];let a=.001,b=.97;
    let t1=(q[0]-x)/dx,t2=(q[3]-x)/dx;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>a)a=t1;if(t2<b)b=t2;if(a>=b)continue;
    t1=(q[1]-y)/dy;t2=(q[4]-y)/dy;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>a)a=t1;if(t2<b)b=t2;if(a>=b)continue;
    t1=(q[2]-z)/dz;t2=(q[5]-z)/dz;if(t1>t2){const t=t1;t1=t2;t2=t}if(t1>a)a=t1;if(t2<b)b=t2;if(a<b)return true}return false};
  const suns=(M.suns||[]).map(a=>{const q=M.rooms[a.room];return {...a,near:occ.filter(o=>!o.wall&&o.x>q[1]&&o.x<q[3]&&o.z>q[2]&&o.z<q[4]).map(q=>[q.x-q.w/2,q.y,q.z-q.d/2,q.x+q.w/2,q.y+q.h,q.z+q.d/2])}});
  return (x,y,z,nx,ny,nz)=>{ // brightness arriving at a point on a surface facing (nx,ny,nz)
    let r=.17+ny*.02,g=.125+ny*.012,b=.092;const px=x+nx*.03,py=y+ny*.03,pz=z+nz*.03,ro=roomAt(M.rooms,px,pz),top=ro<0?M.H:M.rooms[ro][5]||M.H;
    for(const {l,near} of L){const dx=l[0]-px+1e-5,dy=l[1]-py+1e-5,dz=l[2]-pz+1e-5,d2=dx*dx+dy*dy+dz*dz;const Q=l[5]||R;if(d2>Q*Q)continue;
      const d=Math.sqrt(d2),wrap=ny<-.5?.24:Math.max(0,((nx*dx+ny*dy+nz*dz)/d+.22)/1.22),fade=1-d/Q,k=l[4]*wrap*(.3+.7*Math.max(0,dy/d))*fade*fade/(1.6+d2*.42);
      if(k<.004||blocked(near,px,py,pz,dx,dy,dz))continue;r+=l[3][0]*k;g+=l[3][1]*k;b+=l[3][2]*k}
    for(const a of suns){if(a.room!==ro)continue;const D=a.dir,face=nx*D[0]+ny*D[1]+nz*D[2];if(face<=.02)continue;const p=[px,py,pz],t=(a.at-p[a.ax])/D[a.ax];if(t<=0)continue;
      const u=p[a.u]+D[a.u]*t,v=p[a.v]+D[a.v]*t,in1=Math.min(u-a.r[0],a.r[1]-u),in2=Math.min(v-a.r[2],a.r[3]-v),soft=Math.min(1,Math.min(in1,in2)/.16+.5);if(soft<=0||blocked(a.near,px,py,pz,D[0]*t+1e-5,D[1]*t+1e-5,D[2]*t+1e-5))continue;const k=soft*face*a.k;r+=k;g+=k*.9;b+=k*.7}
    const edge=ny>.5||ny<-.5?1:Math.min(1,.62+Math.min(y,Math.max(0,top-y))*.9);const m=Math.max(r,g,b)*edge,q=edge*(m>.8?(.8+.55*(1-Math.exp(-(m-.8)/.75)))/m:1);return [r*q,g*q,b*q]};
}
function officeTex(k){
  const e=document.createElement('canvas');e.width=e.height=256;const c=e.getContext('2d');let n=7;const R=()=>(n=(n*16807)%2147483647)/2147483647;
  c.fillStyle='#fff';c.fillRect(0,0,256,256);const speck=(m,lo,hi,w,h)=>{for(let i=0;i<m;i++){const v=Math.floor(lo+R()*(hi-lo));c.fillStyle=`rgba(${v},${v},${v},.5)`;c.fillRect(R()*256,R()*256,w,h)}};
  if(k==='wall')speck(1500,215,255,3,3);
  if(k==='carpet'){speck(5000,165,255,2,2);c.strokeStyle='rgba(40,28,20,.55)';c.lineWidth=2.5;for(let i=0;i<9;i++){const x=R()*256,y=R()*256,a=R()*3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*11,y+Math.sin(a)*11);c.stroke()}}
  if(k==='marble'){speck(300,225,255,4,4);c.strokeStyle='rgba(120,105,90,.4)';c.lineWidth=1.5;for(let i=0;i<9;i++){let x=R()*256,y=R()*256;c.beginPath();c.moveTo(x,y);for(let q=0;q<5;q++){x+=R()*50-12;y+=R()*44-16;c.lineTo(x,y)}c.stroke()}c.fillStyle='rgba(90,70,50,.13)';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128);c.strokeStyle='rgba(80,65,50,.6)';c.lineWidth=2;c.strokeRect(0,0,128,128);c.strokeRect(128,128,128,128)}
  if(k==='tile'){c.fillStyle='#d9d4cc';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128);speck(900,200,255,3,2);c.strokeStyle='#8a8178';c.lineWidth=3;c.strokeRect(0,0,128,128);c.strokeRect(128,128,128,128)}
  if(k==='wood'){for(let i=0;i<4;i++){const v=[238,215,246,224][i];c.fillStyle=`rgb(${v},${v-4},${v-8})`;c.fillRect(0,i*64,256,64);c.fillStyle='#8f8478';c.fillRect(0,i*64,256,2);c.fillRect((i*97)%256,i*64,2,64)}c.strokeStyle='rgba(90,70,50,.22)';for(let i=0;i<46;i++){const y=R()*256;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(80,y+4,170,y-4,256,y);c.stroke()}}
  return e;
}
function officeScene(M){
  const T=THREE,s=new T.Scene(),world=[],lit=officeLight(M),by={},C=new T.Color();s.background=new T.Color(M.sky);
  const bucket=k=>by[k]||(by[k]={p:[],u:[],c:[],i:[]});
  const tint=(out,c,l)=>{out.c.push(C.r*l[0],C.g*l[1],C.b*l[2])};
  M.boxes.forEach(b=>{if(b.hide)return;const o=bucket(b.glow?'flat':b.tex),lo=[b.x-b.w/2,b.y,b.z-b.d/2],sz=[b.w,b.h,b.d],step=b.ground?b.sunny?.2:.36:b.wall&&b.h>4?.7:.55;
    for(let ax=0;ax<3;ax++)for(const q of [-1,1]){
      if(b.ground&&!(ax===1&&q===1)||b.roof&&!(ax===1&&q===-1)||ax===1&&q===-1&&b.y<=0)continue;
      const f=lo[ax]+(q>0?sz[ax]:0);if(ax===0&&Math.abs(f)>M.w/2-.01||ax===2&&Math.abs(f)>M.d/2-.01)continue;
      const U=ax===0?2:0,V=ax===1?2:1,big=b.wall||b.ground||b.roof||Math.max(sz[U],sz[V])>1.2&&Math.min(sz[U],sz[V])>.2,nu=big?Math.max(1,Math.ceil(sz[U]/step)):1,nv=big?Math.max(1,Math.ceil(sz[V]/step)):1,at=o.p.length/3,n=[0,0,0];n[ax]=q;
      for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const P=[0,0,0];P[ax]=f;P[U]=lo[U]+sz[U]*i/nu;P[V]=lo[V]+sz[V]*j/nv;o.p.push(...P);o.u.push(P[U]/2,P[V]/2);
        // judge the light a hair inside the edge, so corners don't come out black
        const S=P.slice();S[U]=Math.max(lo[U]+.04,Math.min(lo[U]+sz[U]-.04,S[U]));S[V]=Math.max(lo[V]+.04,Math.min(lo[V]+sz[V]-.04,S[V]));
        C.set(b.c==='room'?M.walls[Math.max(0,roomAt(M.rooms,S[0]+n[0]*.15,S[2]+n[2]*.15))]:b.c);tint(o,b.c,b.glow?[b.glow,b.glow,b.glow]:lit(...S,...n))}
      const flip=(ax===0?q<0:ax===1?q<0:q>0);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at+j*(nu+1)+i,c=a+nu+1;flip?o.i.push(a,a+1,c,a+1,c+1,c):o.i.push(a,c,a+1,a+1,c,c+1)}}});
  M.shapes.forEach(q=>{if(q.k==='bone'){const a=new T.Vector3(...q.a),d=new T.Vector3(...q.b).sub(a),h=d.length();q.x=q.a[0]+d.x/2;q.y=q.a[1]+d.y/2;q.z=q.a[2]+d.z/2;q.geo=new T.CylinderGeometry(q.r,q.r,h,q.r>.3?28:q.r>.1?10:6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))}
    if(q.k==='panel'){const dx=q.e[0]-q.p[0],dz=q.e[1]-q.p[1],l=Math.hypot(dx,dz),h=q.y1-q.y0;q.x=(q.p[0]+q.e[0])/2;q.z=(q.p[1]+q.e[1])/2;q.y=q.y0+h/2;q.geo=new T.BoxGeometry(l*1.03,h,q.t,1,h>1?Math.ceil(h/.6):1,1).rotateY(-Math.atan2(dz,dx))}
    const g=q.geo||(q.k==='ball'?new T.IcosahedronGeometry(q.r,q.r<.2?1:2):new T.CylinderGeometry(q.r2,q.r,q.h,q.seg||(q.r<.05?6:16),1,false,q.seg===4?Math.PI/4:0)),o=bucket('flat'),P=g.attributes.position,N=g.attributes.normal,at=o.p.length/3,cy=q.k==='cyl'?q.y+q.h/2:q.y;C.set(q.c);
    for(let i=0;i<P.count;i++){const x=P.getX(i)+q.x,y=P.getY(i)+cy,z=P.getZ(i)+q.z;o.p.push(x,y,z);o.u.push(0,0);tint(o,q.c,q.glow?[q.glow,q.glow,q.glow]:lit(x,y,z,N.getX(i),N.getY(i),N.getZ(i)))}
    if(g.index)for(const i of g.index.array)o.i.push(at+i);else for(let i=0;i<P.count;i++)o.i.push(at+i)});
  Object.entries(by).forEach(([k,o])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.i);
    let map=null;if(k!=='flat'){map=new T.CanvasTexture(officeTex(k));map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
    const m=new T.Mesh(g,new T.MeshBasicMaterial({map,vertexColors:true}));s.add(m);world.push(m)});
  if(M.suns&&M.suns.length){ // soft shafts of light under each window and skylight
    const p=[],c=[];M.suns.forEach(a=>{const at=(u,v)=>{const q=[0,0,0];q[a.ax]=a.at;q[a.u]=u;q[a.v]=v;return q},k=[at(a.r[0],a.r[2]),at(a.r[1],a.r[2]),at(a.r[1],a.r[3]),at(a.r[0],a.r[3])],low=k.map(q=>{const R=M.rooms[a.room],D=a.dir,stop=(p,d,lo,hi)=>Math.abs(d)<1e-4?99:d>0?(p-lo-.1)/d:(p-hi+.1)/d,t=Math.max(0,Math.min((q[1]-.05)/D[1],stop(q[0],D[0],R[1],R[3]),stop(q[2],D[2],R[2],R[4])));return [q[0]-D[0]*t,q[1]-D[1]*t,q[2]-D[2]*t]});
      for(let i=0;i<4;i++){const j=(i+1)%4;[[k[i],1],[k[j],1],[low[i],0],[k[j],1],[low[j],0],[low[i],0]].forEach(([q,f])=>{p.push(...q);const w=Math.min(1,1.5/M.suns.filter(o=>o.room===a.room).length)*f;c.push(.03*w,.026*w,.019*w)})}});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})))}
  // how bright each spot is, so people darken as they walk out of the light
  const W=M.w*2+1,D=M.d*2+1,hw=M.w/2,hd=M.d/2,grid=new Float32Array(W*D*3);for(let j=0;j<D;j++)for(let i=0;i<W;i++){const l=lit(i*.5-hw,1.5,j*.5-hd,0,1,0);for(let k=0;k<3;k++)grid[(j*W+i)*3+k]=Math.min(1.25,.4+l[k]*.85)}
  const glow=(x,z,c)=>{const fx=Math.max(0,Math.min(W-1.01,(x+hw)*2)),fz=Math.max(0,Math.min(D-1.01,(z+hd)*2)),i=Math.floor(fx),j=Math.floor(fz),a=fx-i,b=fz-j,v=k=>{const p=(j*W+i)*3+k;return (grid[p]*(1-a)+grid[p+3]*a)*(1-b)+(grid[p+W*3]*(1-a)+grid[p+W*3+3]*a)*b};c.setRGB(v(0),v(1),v(2))};
  s.add(new T.HemisphereLight('#fff1d8','#5a3a28',1.9));const sun=new T.DirectionalLight('#ffdca8',1.7);sun.position.set(2.5,7,4);s.add(sun);
  const o={s,world,bodies:{},loot:[],glow,place:true};M.loot.forEach((l,i)=>{const q=new T.Mesh(lootGeo(l[4]??i),new T.MeshLambertMaterial({vertexColors:true,emissive:'#ffb84d',emissiveIntensity:.12}));q.position.set(l[2],1.02,l[3]);s.add(q);o.loot.push(q)});
  return o;
}
const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
function lootGeo(i){
  const T=THREE,B=(x,y,z,w,h,d,c,rx=0)=>({geo:new T.BoxGeometry(w,h,d),m:M4(x,y,z,rx),c}),Y=(x,y,z,r,h,c,r2=r,rx=0,rz=0)=>({geo:new T.CylinderGeometry(r2,r,h,16),m:M4(x,y,z,rx,0,rz),c}),S=(x,y,z,r,c,sy=1)=>({geo:new T.SphereGeometry(r,14,10),m:M4(x,y,z,0,0,0,1,sy,1),c}),O=(x,y,z,r,t,c,rx=0,ry=0)=>({geo:new T.TorusGeometry(r,t,8,18),m:M4(x,y,z,rx,ry),c});
  const C=(x,y,z,r,h,c,rz=0)=>({geo:new T.ConeGeometry(r,h,12),m:M4(x,y,z,0,0,rz),c});
  if(typeof i==='string')return mergeGeo(LOOTGEO({B,Y,S,O,C})[i]());
  return mergeGeo([
    ()=>[B(0,.24,-.06,.4,.48,.26,'#b8322a'),B(0,.04,.08,.4,.08,.34,'#2a2b2f'),B(0,.4,.1,.3,.12,.12,'#d9dde0'),Y(0,.13,.12,.05,.1,'#fff')],
    ()=>[Y(0,.02,0,.24,.03,'#f3ead6'),O(0,.1,0,.12,.07,'#c98a4b',Math.PI/2),O(0,.125,0,.12,.062,'#ff8fb0',Math.PI/2),...[0,1,2,3,4,5].map(k=>B(Math.cos(k)*.12,.19,Math.sin(k)*.12,.035,.015,.012,['#ffd60a','#4cc9f0','#fff'][k%3]))],
    ()=>[B(0,.06,0,.4,.09,.26,'#22252b'),Y(-.15,.25,-.08,.015,.34,'#22252b'),Y(.15,.25,-.08,.015,.34,'#22252b'),...[0,1,2].map(k=>B(-.08+k*.08,.07,.135,.03,.02,.01,'#5cff8a'))],
    ()=>[Y(0,.14,0,.12,.26,'#ffd23f'),Y(0,.265,0,.1,.02,'#4a2a18'),O(.13,.14,0,.07,.022,'#ffd23f')],
    ()=>[B(0,.04,0,.11,.06,.42,'#d99a1e'),B(0,.14,-.02,.1,.07,.4,'#ffcb3d',-.13)],
    ()=>[B(0,.17,0,.4,.3,.32,'#3f5a4a'),B(0,.17,.165,.34,.24,.01,'#4f6f5c'),Y(.07,.18,.18,.045,.03,'#ffcb3d',.045,Math.PI/2),B(0,.35,0,.26,.05,.12,'#7fc48a')],
    ()=>[Y(0,.04,0,.1,.07,'#4a2a18'),S(0,.22,0,.15,'#fbf6ea'),O(.05,.22,0,.142,.007,'#c4322a',0,1.1),O(-.05,.22,0,.142,.007,'#c4322a',0,2)],
    ()=>[B(0,.02,.04,.46,.03,.3,'#b8bcc2'),B(0,.18,-.13,.46,.3,.025,'#8a8f94',-.2),B(0,.18,-.112,.41,.25,.02,'#7fd0ff',-.2)],
    ()=>[B(0,.05,0,.22,.1,.22,'#4a2a18'),Y(0,.16,0,.04,.12,'#ffcb3d'),Y(0,.33,0,.06,.24,'#ffcb3d',.16),O(.17,.35,0,.07,.018,'#ffcb3d'),O(-.17,.35,0,.07,.018,'#ffcb3d')],
    ()=>[B(0,.1,0,.3,.18,.2,'#2f3a52'),B(0,.1,.105,.24,.03,.01,'#5cc8ff'),B(.1,.16,.105,.03,.02,.01,'#5cff8a')],
    ()=>[S(0,.18,0,.16,'#2f7a8c',1.1),Y(0,.38,0,.06,.14,'#2f7a8c',.1),O(0,.2,0,.158,.014,'#f3ead6',Math.PI/2),S(.03,.55,0,.07,'#ff7a5c'),S(-.07,.5,.03,.06,'#ffd23f')]
  ][i]());
}
// ---------- the staff: soft one-piece bodies, big eyes, worried faces ----------
const SHIRTS3=['#a8562a','#4f6f3a','#8c2f2f','#3d5f7a','#c98a2f','#6a4a72','#4a7a6e','#b56a5a','#7a6a3a','#55606e','#d0b48a','#9a3f5a','#2f6b5a'],PANTS3=['#3a2a20','#33445e','#4a4438','#22252b','#5a4632'],SKINS3=['#f0b98c','#e3a070','#c07c4e','#8f5635','#f4c9a4','#6d412a'],HAIRS3=['#4a2616','#241612','#a5602a','#d6a24a','#8a8580','#7a2a18','#3a3434'];
const shade3=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
function staff(k,cop){
  const T=THREE;let n=(k+3)*7919+17;const R=()=>(n=(n*16807)%2147483647)/2147483647,pk=a=>a[Math.floor(R()*a.length)];for(let i=0;i<4;i++)R();
  const wide=cop?.27:.2+R()*.1,tall=cop?1.03:.9+R()*.16,skin=cop?SKINS3[0]:pk(SKINS3),shirt=cop?'#2f5fc4':SHIRTS3[k%13],pants=cop?'#1c2f66':pk(PANTS3),hair=cop?'#3a2416':pk(HAIRS3),style=cop?0:Math.floor(R()*7),stache=cop||R()<.33,beard=!stache&&R()<.2,specs=!cop&&R()<.28,tie=!cop&&R()<.28,sad=R()-.5,big=.064+R()*.02;
  const L=[],add=(geo,m,c)=>L.push({geo,m,c}),ball=(x,y,z,r,c,sx=1,sy=1,sz=1,rx=0,rz=0)=>add(new T.SphereGeometry(r,...(r<.03?[7,5]:r<.05?[9,6]:[11,8])),M4(x,y,z,rx,0,rz,sx,sy,sz),c),
    spin=(pts,c,z=.84,seg=16)=>add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),M4(0,0,0,0,0,0,1,1,z),c);
  const neck=.185+wide*.08;
  spin([[0,.64],[wide*.98,.64],[wide*1.1,.67],[wide*1.1,.72],[wide*1.04,.735]],shade3(shirt,.6));
  spin([[wide*1.04,.73],[wide*1.07,.86],[wide*1.02,1],[wide*.93,1.12],[neck+.035,1.24],[neck+.012,1.285]],shirt);
  spin([[neck+.025,1.27],[neck+.03,1.29],[neck+.005,1.31],[neck-.01,1.3]],shade3(shirt,.6));
  spin([[neck+.004,1.27],[neck+.006,1.36],[neck,1.5],[neck-.012,1.62],[neck-.05,1.72],[neck-.12,1.79],[0,1.815]],skin);
  const face=y=>(neck-(y>1.5?(y-1.5)*.1:0))*.84;
  // eyes that stick out, looking slightly worried
  [-1,1].forEach(q=>{const x=q*.074,z=face(1.58)-.012;ball(x,1.58,z,big,'#fbf7ee',1,1.05,.85);ball(x-q*.012+sad*.02,1.572,z+big*.74,big*.34,'#17110d',1,1,.5);ball(x,1.58+big*.72,z-.014,big*1.03,shade3(skin,.88),1,.5,.82);
    add(new T.CapsuleGeometry(.0125,.075,2,6),M4(x,1.58+big+.05,z+.02,0,0,Math.PI/2-q*(.2+sad*.3)),shade3(hair,.8));ball(q*(neck-.004),1.53,0,.045,shade3(skin,.9),.5,1.1,.8)});
  ball(0,1.505,face(1.5)+.012,.036,shade3(skin,.84),1,1.15,1);
  if(stache)[-1,1].forEach(q=>add(new T.CapsuleGeometry(.024,.07,3,7),M4(q*.042,1.455,face(1.45)+.012,0,0,Math.PI/2-q*.38),shade3(hair,1.1)));
  if(beard)spin([[neck+.012,1.3],[neck+.03,1.36],[neck+.022,1.43],[neck+.004,1.45]],hair);
  add(new T.CapsuleGeometry(.011,.06+R()*.04,3,8),M4((R()-.5)*.02,stache?1.41:1.43,face(1.42)+(beard?.024:.002),0,0,Math.PI/2+(R()-.5)*.25),'#3a1510');
  if(specs)[-1,1].forEach(q=>add(new T.TorusGeometry(big+.012,.009,4,14),M4(q*.074,1.58,face(1.58)+.04),'#241811')),add(new T.BoxGeometry(.03,.01,.01),M4(0,1.585,face(1.58)+.045),'#241811');
  // hair
  const cap=(h,dz=-.018,q=1.05,rx=-.3)=>add(new T.SphereGeometry(neck*q,14,7,0,6.29,0,1.45),M4(0,h,dz,rx,0,0,1,1,.9),hair);
  if(style<6)cap(1.635);
  if(style===1){spin([[neck+.03,1.36],[neck+.045,1.45],[neck+.03,1.62]],hair,.6);L[L.length-1].m=M4(0,0,-.075,0,0,0,1,1,.55)}
  if(style===2)ball(0,1.86,-.05,.09,hair);if(style===3)for(let i=0;i<11;i++)ball(Math.cos(i*2.4)*.13,1.73+(i%3)*.045,Math.sin(i*2.4)*.11-.03,.078,hair);
  if(style===4){spin([[neck+.022,1.66],[neck+.03,1.7],[neck,1.78],[.08,1.87],[0,1.89]],pk(SHIRTS3),.9);spin([[neck+.02,1.63],[neck+.04,1.65],[neck+.04,1.69],[neck+.02,1.7]],'#e8dcc0',.9)}
  if(style===5)[-1,0,1].forEach(q=>add(new T.ConeGeometry(.05,.15,8),M4(q*.08,1.85,.02,.25,0,-q*.4),hair));
  if(style===6)[-1,1].forEach(q=>ball(q*neck*.93,1.58,-.05,.06,hair,.6,1.2,1.4));
  if(tie){add(new T.BoxGeometry(.055,.36,.02),M4(0,1.07,wide*.84+.004,-.13),pk(['#c4472f','#e0b040','#2b3a5e']));add(new T.BoxGeometry(.05,.05,.04),M4(0,1.255,neck*.84+.03),'#5a1f1a')}
  else if(!cop&&R()<.4)spin([[wide*1.075,.88],[wide*1.085,.9],[wide*1.06,.98],[wide*1.045,.98]],shade3(shirt,1.6));
  if(cop){spin([[neck+.03,1.68],[neck+.03,1.74],[neck+.07,1.82],[neck+.03,1.86],[0,1.87]],'#1f3f94',.95);add(new T.CylinderGeometry(neck+.02,neck+.04,.025,18),M4(0,1.69,.075,.18),'#0c0d14');ball(0,1.78,neck+.045,.035,'#ffd23f',1,1,.5);ball(.1,1.1,wide*.83,.04,'#ffd23f',1,1.2,.5);spin([[wide*1.1,.7],[wide*1.12,.76],[wide*1.09,.77]],'#17110d')}
  // noodle arms with a bent elbow, skinny legs, heavy shoes
  const limb=(ax,ay,bx,by,r0,r1,c,z=0)=>{const l=Math.hypot(bx-ax,by-ay);return {geo:new T.CylinderGeometry(r0,r1,l,8),m:M4((ax+bx)/2,(ay+by)/2,z,0,0,Math.atan2(-(bx-ax),by-ay)+Math.PI),c}};
  const arm=q=>mergeGeo([{geo:new T.SphereGeometry(.068,8,6),m:M4(0,0,0),c:shirt},limb(0,0,q*.07,-.24,.066,.058,shirt),limb(q*.062,-.2,q*.074,-.26,.07,.07,shade3(shirt,.6)),limb(q*.07,-.24,q*.045,-.47,.038,.032,skin),{geo:new T.SphereGeometry(.05,8,6),m:M4(q*.04,-.52,.005,0,0,0,.8,1.25,.95),c:skin},{geo:new T.CapsuleGeometry(.014,.045,2,5),m:M4(q*.012,-.5,.035,.5),c:skin}]);
  const leg=mergeGeo([limb(0,.06,0,-.5,.092,.058,pants),limb(0,-.48,0,-.53,.066,.066,shade3(pants,.6)),limb(0,-.52,0,-.62,.036,.036,skin),{geo:new T.SphereGeometry(.08,8,6),m:M4(0,-.645,.05,0,0,0,.92,.7,1.75),c:cop?'#111218':'#2f2a20'},{geo:new T.BoxGeometry(.13,.03,.26),m:M4(0,-.7,.05),c:'#120d0a'}]);
  const mat=new T.MeshLambertMaterial({vertexColors:true}),g=new T.Group(),inner=new T.Group();g.add(inner);inner.scale.setScalar(tall);inner.add(new T.Mesh(mergeGeo(L),mat));
  const piv=(geo,x,y)=>{const p=new T.Group();p.position.set(x,y,0);p.add(new T.Mesh(geo,mat));inner.add(p);return p};
  g.userData={inner,mat,goof:true,al:piv(arm(-1),-(wide*.9+.015),1.14),ar:piv(arm(1),wide*.9+.015,1.14),ll:piv(leg,-wide*.42,.715),lr:piv(leg,wide*.42,.715)};
  if(!E3.blob){const e=document.createElement('canvas');e.width=e.height=64;const c=e.getContext('2d'),r=c.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(10,5,0,.62)');r.addColorStop(1,'rgba(10,5,0,0)');c.fillStyle=r;c.fillRect(0,0,64,64);E3.blob=new T.MeshBasicMaterial({map:new T.CanvasTexture(e),transparent:true,depthWrite:false});E3.blobG=new T.PlaneGeometry(1.05,1.05).rotateX(-Math.PI/2)}
  const sh=new T.Mesh(E3.blobG,E3.blob);sh.position.y=.045;g.add(sh);return g;
}
/** The detective's own hand, seen in first person, with the handcuffs ready. */
function cuffHand(){
  const T=THREE,g=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true}),sk=SKINS3[0],ring=(x,y,z,ry)=>({geo:new T.TorusGeometry(.085,.015,10,26),m:M4(x,y,z,.15,ry,0),c:'#cfd6de'});
  const L=[{geo:new T.CylinderGeometry(.075,.1,.42,16),m:M4(.06,-.13,.3,1.25,0,.12),c:'#2f5fc4'},{geo:new T.CylinderGeometry(.084,.084,.06,16),m:M4(.035,-.072,.11,1.25,0,.12),c:'#1c2f66'},{geo:new T.SphereGeometry(.075,16,12),m:M4(.02,-.035,.02,0,0,0,.95,.85,1.15),c:sk}];
  for(let i=0;i<4;i++)L.push({geo:new T.CapsuleGeometry(.021,.05,5,10),m:M4(-.045+i*.002,-.005-i*.026,-.045+i*.012,0,.5,1.45),c:shade3(sk,.95-i*.03)});L.push({geo:new T.CapsuleGeometry(.023,.055,5,10),m:M4(.01,.035,-.045,1.2,0,.5),c:sk});
  L.push(ring(-.04,.085,-.07,.5),ring(-.13,-.085,-.09,-.5),{geo:new T.BoxGeometry(.05,.05,.03),m:M4(-.05,.002,-.075),c:'#9aa3ad'});for(let i=0;i<3;i++)L.push({geo:new T.TorusGeometry(.016,.005,6,10),m:M4(-.07-i*.012,-.0-i*.012,-.08,0,i%2*1.5),c:'#aab4c0'});
  g.add(new T.Mesh(mergeGeo(L),mat));g.userData.mat=mat;return g;
}
