// More places for Undercover: a museum and a bank. Same builder, same lighting as the office.
/** Walls with doorways, floors, ceilings and lights for any set of rooms. */
function placeKit({rooms,H,frame='#241811',base='#4a3220',ceil='#b99a72',floors,tex,warm=[1,.79,.5],tone={},power=6.6,lamps={},sunny=[]}){
  const boxes=[],shapes=[],lights=[],suns=[];
  const b=(x,z,w,d,h,c,o={})=>boxes.push({x,z,w,d,h,c,y:0,solid:true,tex:'flat',...o}),deco=(x,y,z,w,h,d,c,o={})=>b(x,z,w,d,h,c,{y,solid:false,...o}),
    s=(k,x,y,z,r,h,c,o={})=>shapes.push({k,x,y,z,r,r2:r,h,c,...o}),bone=(a,q,r,c,o={})=>shapes.push({k:'bone',a,b:q,r,r2:r,c,...o}),ball=(x,y,z,r,c,o)=>s('ball',x,y,z,r,0,c,o),post=(x,y,z,r,h,c,o)=>s('cyl',x,y,z,r,h,c,o);
  const wall=wallMaker(rooms,H,deco,b,frame,base);
  const DAY='#cfe8f7',norm=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)};
  /** A hanging ring of lights. */
  const chandelier=(x,z,y,top,R=.9,c='#d9a94a',n=8,k=11)=>{post(x,y,z,.025,top-y,c);ball(x,y,z,.14,c);for(let i=0;i<n;i++){const a=i/n*6.283,e=(i+1)/n*6.283,p=[x+Math.cos(a)*R,y,z+Math.sin(a)*R];bone(p,[x+Math.cos(e)*R,y,z+Math.sin(e)*R],.025,c);bone([x,y+.05,z],p,.016,c);bone([x,y+.75,z],p,.01,c);ball(p[0],y+.12,p[2],.085,'#ffe9bd',{glow:1.2})}lights.push([x,y-.2,z,warm,k,11])},
    /** Glass in the ceiling, with sun falling through it. */
    skylight=(x,z,w,d,room,dir=[.32,.9,.24],k=1.25)=>{const y=(rooms[room][5]||H),nx=Math.max(1,Math.round(w/1.4)),nz=Math.max(1,Math.round(d/1.4));deco(x,y-.03,z,w,.04,d,DAY,{glow:1.05});for(let i=0;i<=nx;i++)deco(x-w/2+w*i/nx,y-.12,z,.09,.12,d+.1,'#5a4630');for(let i=0;i<=nz;i++)deco(x,y-.12,z-d/2+d*i/nz,w+.1,.12,.09,'#5a4630');
      suns.push({room,ax:1,u:0,v:2,at:y-.15,r:[x-w/2,x+w/2,z-d/2,z+d/2],dir:norm(dir),k});[-1,1].forEach(a=>[-1,1].forEach(c=>lights.push([x+a*w*.28,y-.4,z+c*d*.28,[.86,.95,1],3.6,13])))},
    /** A tall window. side is the way the room lies from it. */
    windowed=(x,y,z,w,h,side,room,{dir,drape,trim='#efe6d2',k=1.35,sun=true}={})=>{const flat=side==='n'||side==='s',f=side==='s'||side==='e'?1:-1,P=(u,v,l,q,t,c,o)=>flat?deco(x+u,y+v,z+f*t,l,q,.04,c,o):deco(x+f*t,y+v,z+u,.04,q,l,c,o);
      P(0,-.1,w+.24,h+.2,.02,trim);P(0,0,w,h,.035,DAY,{glow:1.05});P(0,0,w,h*.16,.045,'#9cbf8a',{glow:.85});P(-w*.2,h*.12,w*.34,h*.1,.05,'#86ad78',{glow:.85});P(w*.24,h*.13,w*.3,h*.07,.05,'#a9c896',{glow:.85});
      const n=Math.max(2,Math.round(w/.75)),m=Math.max(2,Math.round(h/1.1));for(let i=1;i<n;i++)P(-w/2+w*i/n,0,.05,h,.07,trim);for(let i=1;i<m;i++)P(0,h*i/m,w,.05,.07,trim);P(0,-.16,w+.4,.1,.09,trim);P(0,h+.06,w+.4,.14,.09,trim);
      if(drape){[-1,1].forEach(q=>{P(q*(w/2+.05),-.2,.34,h+.35,.12,drape);P(q*(w/2-.1),h*.45,.16,h*.6,.13,drape)});P(0,h+.02,w+.6,.34,.15,drape)}
      const d=dir||(flat?[.3,.66,-f*.7]:[-f*.7,.66,.3]);if(sun)suns.push({room,ax:flat?2:0,u:flat?0:2,v:1,at:(flat?z:x)+f*.1,r:[(flat?x:z)-w/2,(flat?x:z)+w/2,y,y+h],dir:norm(d),k});lights.push([x+(flat?0:f*.7),y+h*.62,z+(flat?f*.7:0),[.86,.95,1],2+w*h*.17,11])},
    /** Molding around the top of a grand room. */
    molding=(i,c='#efe6d2',y=(rooms[i][5]||H)-.34)=>{const r=rooms[i],x=(r[1]+r[3])/2,z=(r[2]+r[4])/2,w=r[3]-r[1],d=r[4]-r[2];[[0,.34,.3],[-.14,.14,.2]].forEach(([o,h,t])=>{[-1,1].forEach(q=>{deco(x,y+o,z+q*(d/2-.1-t/2),w-.2,h,t,c);deco(x+q*(w/2-.1-t/2),y+o,z,t,h,d-.2,c)})})},
    column=(x,z,h,c='#e6dcc8',r=.26,cap='#efe6d2')=>{b(x,z,r*2.5,r*2.5,.3,cap);post(x,.3,z,r,h-.62,c,{r2:r*.86});post(x,.3,z,r*1.18,.1,cap);post(x,h-.4,z,r*.95,.12,cap,{r2:r*1.2});deco(x,h-.3,z,r*2.7,.3,r*2.7,cap);b(x,z,r*1.8,r*1.8,h,'#000',{hide:true})};
  rooms.forEach((r,i)=>{const w=r[3]-r[1],d=r[4]-r[2],x=(r[1]+r[3])/2,z=(r[2]+r[4])/2,H0=H;{const H=r[5]||H0,nx=Math.max(1,Math.round(w/5.5)),nz=Math.max(1,Math.round(d/5.5));
    deco(x,-.1,z,w,.1,d,floors[i],{tex:tex[i],ground:true,sunny:sunny.includes(i)});deco(x,H,z,w,.1,d,ceil,{tex:'wall',roof:true});
    if(lamps[i]!==0)for(let a=0;a<nx;a++)for(let c=0;c<nz;c++){const lx=r[1]+w*(a+.5)/nx,lz=r[2]+d*(c+.5)/nz;deco(lx,H-.08,lz,1.5,.08,.6,'#fff0cc',{glow:1.12});deco(lx,H-.05,lz,1.7,.05,.8,frame);lights.push([lx,H-.13,lz,tone[i]||warm,power*(H>4.9?2.6:H>4?1.9:H>3.5?1.6:1.25),H>4?11:7.5])}}});
  const stand=(x,z,c='#7a4f2e',top='#2b1d13',t='wood')=>{b(x,z,.8,.8,.92,c,{tex:t});deco(x,.92,z,.9,.07,.9,top)},
    bench=(x,z,w,d,c='#5e4330')=>{b(x,z,w,d,.45,c,{tex:'wood'})},
    plant=(x,z,q=1)=>{b(x,z,.45,.45,.45*q,'#a5532e');[[0,.75,0,.3],[.14,1.02,.06,.22],[-.13,.98,-.08,.23],[.02,1.25,.02,.17]].forEach(([a,y,c,r])=>ball(x+a,y*q,z+c,r*q,'#3f6b3a'))},
    rope=(list,c='#a3262e')=>list.forEach(([x,z],i)=>{post(x,0,z,.13,.04,'#b98a3a');post(x,0,z,.025,.92,'#d9a94a');ball(x,.95,z,.05,'#d9a94a');const n=list[i+1];if(n){const m=[(x+n[0])/2,.62,(z+n[1])/2];bone([x,.85,z],m,.025,c);bone(m,[n[0],.85,n[1]],.025,c)}}),
    /** A framed picture on a wall. side is the way it faces. */
    art=(x,y,z,w,h,side,cs,kind=0)=>{const flat=side==='n'||side==='s',f=side==='s'||side==='e'?1:-1,P=(u,v,l,k,t,c,o)=>flat?deco(x+u,y+v,z+f*t,l,k,.04,c,o):deco(x+f*t,y+v,z+u,.04,k,l,c,o);
      P(0,0,w,h,.02,'#8a6428');P(0,.07,w-.14,h-.14,.035,cs[0]);const W=w-.16,K=h-.16;
      if(kind===0){P(0,.08,W,K*.38,.045,cs[1]);P(W*.22,.08+K*.6,W*.18,W*.18,.045,cs[2])}
      if(kind===1){P(-W*.2,.08,W*.34,K,.045,cs[1]);P(W*.25,.08+K*.5,W*.4,K*.5,.045,cs[2]);P(W*.1,.08+K*.42,W*.7,.04,.055,'#1a1410')}
      if(kind===2)for(let i=0;i<9;i++)P(-W/2+W*(.1+(i*37%80)/100),.12+K*((i*53)%75)/100,W*.17,K*.13,.045+i*.002,cs[1+i%2]);
      if(kind===3){P(0,.08,W*.5,K*.38,.045,cs[1]);P(0,.08+K*.36,W*.3,K*.42,.05,cs[2]);P(0,.08+K*.7,W*.34,K*.14,.055,'#2a1a12');[-1,1].forEach(q=>P(q*W*.07,.08+K*.57,W*.05,K*.05,.06,'#1a1410'))}};
  return {boxes,shapes,lights,suns,chandelier,skylight,windowed,molding,column,b,deco,s,bone,ball,post,wall,stand,bench,plant,rope,art};
}
function buildMuseum(){
  const rooms=[['Dinosaur hall',-6,-11,6,3,7.4],['Painting gallery',-16,-11,-6,0,4.4],['Egypt room',6,-11,16,0,5.4],['Sculpture room',-16,0,-6,11,6],['Space room',6,0,16,11,5],['Front lobby',-6,3,6,11,8]],H=4,
    k=placeKit({rooms,H,frame:'#5a3f1f',base:'#3a2a1c',ceil:'#c4ab84',floors:['#c9bba0','#7a4f33','#c79d5c','#b9b2a4','#2b3050','#b8a88c'],tex:['marble','wood','tile','marble','carpet','marble'],tone:{4:[.62,.72,1]},lamps:{0:0,3:0,5:0},sunny:[0,3,5]}),{b,deco,bone,ball,post,wall,stand,bench,plant,rope,art,chandelier,skylight,windowed,molding,column}=k;
  wall(true,-10.95,-16,16);wall(true,10.95,-16,16);wall(false,-15.95,-11,11);wall(false,15.95,-11,11);
  wall(false,-6,-10.9,10.9,[-6.5,1.5,7]);wall(false,6,-10.9,10.9,[-6.5,1.5,7]);wall(true,0,-15.9,-6.1,[-11]);wall(true,0,6.1,15.9,[11]);wall(true,3,-5.9,5.9,[[0,4.6,4.4]]);
  skylight(0,-4.3,7,6.5,0);skylight(-11,5.5,5,5.5,3);skylight(0,6.2,4.4,3.4,5,[.2,.95,-.3],1);[0,5].forEach(i=>molding(i,'#d8c8a4'));molding(3,'#d8d2c4');chandelier(-3.7,.3,4.4,7.4,.7,'#b98a3a',8,8);chandelier(3.7,.3,4.4,7.4,.7,'#b98a3a',8,8);
  windowed(0,3.1,10.84,3.6,4,'n',5,{trim:'#5a3f1f'});[-4,4].forEach(x=>windowed(x,2.3,10.84,1.7,4.8,'n',5,{trim:'#5a3f1f'}));[-13.4,-9].forEach(x=>windowed(x,2.9,10.84,1.7,2.3,'n',3,{trim:'#5a3f1f',sun:false}));
  const loot=[['Dinosaur egg',400,-4.6,-9.6,'egg'],['Fossil tooth',150,4.6,-9.6,'tooth'],['Tiny painting',300,-14.6,-9.6,'tiny'],['Golden frame',200,-9,-5,'frame'],['Mummy’s mask',500,11,-9.6,'mask'],['Pharaoh’s cat',300,14.6,-2.6,'cat'],['Marble bust',250,-14.6,5.5,'bust'],['Shiny orb',200,-9,9.4,'orb'],['Moon rock',350,14.6,5.4,'rock'],['Space helmet',300,9,9.4,'helmet'],['Donation box',150,4.4,9.5,'donate']];
  loot.forEach((l,i)=>stand(l[2],l[3],['#d8ccb4','#7a4f2e','#c79d5c'][i<2||i>9||i===6||i===7?0:i<4?1:2],'#3a2a1c',i===2||i===3?'wood':'flat'));
  // the skeleton, long tail and all, on a low stage
  b(0,-4.3,8.6,3.1,.4,'#6b4a2e',{tex:'wood'});deco(0,.4,-4.3,8.3,.02,2.8,'#a8885a');const Z=-4.3,B='#f0e4c4',D='#dccba4';
  const F=1.34,sc=p=>[p[0]*F,.4+(p[1]-.4)*F,Z+(p[2]-Z)*F],dB=(a,q,r,c)=>bone(sc(a),sc(q),r*F,c),dS=(x,y,z,r,c)=>ball(...sc([x,y,z]),r*F,c),dD=(x,y,z,w,h,d,c)=>deco(...sc([x,y,z]),w*F,h*F,d*F,c);
  const sp=[[-3.1,1.05],[-2.6,1.12],[-2.1,1.3],[-1.6,1.55],[-1.1,1.78],[-.6,1.92],[-.1,1.98],[.4,2],[.9,2.08],[1.3,2.3],[1.6,2.6],[1.85,2.88]];
  sp.forEach(([x,y],i)=>{dS(x,y,Z,.07+.05*Math.sin(i/11*Math.PI),D);dB([x,y,Z],[x-.05,y+.17,Z],.025,B);if(i)dB([...sp[i-1],Z],[x,y,Z],.045,B)});
  [-.7,-.3,.1,.5,.9].forEach((x,i)=>[-1,1].forEach(q=>{const l=.5+.12*Math.sin(i/4*Math.PI);dB([x,1.96,Z],[x-.03,1.7,Z+q*l*.8],.028,B);dB([x-.03,1.7,Z+q*l*.8],[x+.06,1.28,Z+q*l*.35],.026,B)}));
  [-1,1].forEach(q=>{dB([-.95,1.75,Z+q*.2],[-.55,1.2,Z+q*.42],.075,B);dB([-.55,1.2,Z+q*.42],[-.95,.75,Z+q*.44],.06,B);dB([-.95,.75,Z+q*.44],[-.72,.46,Z+q*.44],.055,B);dB([-.75,.46,Z+q*.44],[-.35,.45,Z+q*.5],.05,D);dS(-.55,1.2,Z+q*.42,.09,D);dB([.95,1.75,Z+q*.35],[1.25,1.5,Z+q*.42],.035,B);dB([1.25,1.5,Z+q*.42],[1.45,1.62,Z+q*.4],.03,B)});
  dD(2.25,2.86,Z,.85,.3,.46,B);dD(2.62,2.8,Z,.55,.26,.4,D);dD(2.4,2.56,Z,.8,.1,.36,D);dD(2,3.1,Z,.4,.12,.4,D);[-1,1].forEach(q=>dD(2.15,2.98,Z+q*.22,.17,.15,.05,'#2a1c12'));for(let i=0;i<7;i++)[-1,1].forEach(q=>{dD(2.2+i*.1,2.72,Z+q*.17,.04,.1,.04,'#fffaf0');dD(2.22+i*.09,2.65,Z+q*.14,.03,.07,.03,'#fffaf0')});
  post(-2.5,.4,Z,.035,1.25,'#2b2b2b');post(1.3,.4,Z,.035,2.1,'#2b2b2b');rope([[-4.5,-2.2],[-2.25,-2.2],[0,-2.2],[2.25,-2.2],[4.5,-2.2]]);rope([[-4.5,-6.4],[-2.25,-6.4],[0,-6.4],[2.25,-6.4],[4.5,-6.4]]);
  art(-5.86,1.2,-3,1.9,1.3,'e',['#a9c08a','#4f6a4a','#ffe0a0']);art(5.86,1.2,-3,1.9,1.3,'w',['#e0a860','#7a4f2e','#fff0cc']);bench(0,.6,2.4,.6);[-5.3,5.3].forEach(x=>{[2.2,-9.9].forEach(z=>column(x,z,7.4,'#d8ccb4',.3))});[-4.9,4.9].forEach(x=>column(x,3.9,8,'#d8ccb4',.3));
  [[-5.8,-2.2,'#8f2f3a'],[5.8,-2.2,'#2f4f7a'],[-5.8,-8.6,'#c98a2f'],[5.8,-8.6,'#4f6a4a']].forEach(([x,z,c])=>{deco(x,3.1,z,.06,3.2,1.3,c);deco(x*.996,3.35,z,.06,.14,1.3,'#e8c060');deco(x*.996,5.7,z,.06,.14,1.3,'#e8c060');deco(x,6.3,z,.1,.08,1.6,'#5a3f1f')});
  // a flying reptile over the front lobby
  {const y=5.2,z=6.4,W='#f0e4c4';for(let i=0;i<7;i++){ball(0,y+i*.02,z-.9+i*.24,.085,W);if(i)bone([0,y+(i-1)*.02,z-1.14+i*.24],[0,y+i*.02,z-.9+i*.24],.05,W)}bone([0,y+.1,z+.55],[0,y+.42,z+1.05],.045,W);ball(0,y+.46,z+1.1,.15,W);bone([0,y+.44,z+1.15],[0,y+.3,z+1.95],.05,W);bone([0,y+.55,z+1.05],[0,y+.86,z+.55],.045,W);[-1,1].forEach(q=>{const p=[[0,y+.1,z+.4],[q*.75,y+.32,z+.55],[q*1.6,y+.18,z+.95],[q*2.9,y+.5,z+.1],[q*3.7,y+.35,z-1]];for(let i=0;i<4;i++)bone(p[i],p[i+1],.055-.008*i,W);for(let i=1;i<6;i++)bone([q*(.5+i*.5),y+.25,z+.6],[q*(.25+i*.42),y-.02,z-.7-i*.08],.014,'#dccba4');for(let i=0;i<4;i++)bone([0,y+.02,z-.5+i*.24],[q*.24,y-.18,z-.5+i*.24],.022,W);bone([0,y,z-.9],[q*.35,y-.12,z-1.6],.035,W);post(q*1.6,y+.2,z+.9,.008,8-y-.2,'#555')})}
  // paintings, floor to ceiling color
  const P=[['#7fa8b0','#3d5a6b','#ffe0a0'],['#f3ead6','#c4322a','#2f5fc4'],['#22365e','#ffd23f','#ff7a5c'],['#6b3f31','#8c2f24','#e3a070'],['#e8b0c0','#7a2f58','#ffe9a8'],['#f0eee6','#2f6b5a','#e0a030']];
  [-12.6,-10.4,-8.2].forEach((x,i)=>art(x,1.15,-10.84,1.7,i===1?1.9:1.4,'s',P[i],i));[[-8,3],[-5.6,2],[-3.2,1],[-1.2,0]].forEach(([z,n],i)=>art(-15.84,1.15,z,i%2?1.5:1.3,i%2?1.2:1.8,'e',P[(i+3)%6],n));[-14,-8.2].forEach((x,i)=>art(x,1.2,-.12,1.7,1.4,'n',P[4+i],i+1));art(-6.12,1.2,-3.4,2,1.5,'w',P[2],2);
  bench(-11.6,-6.8,2.6,.6);bench(-12.4,-3,2.2,.6);rope([[-12.8,-9.9],[-10.4,-9.9],[-8,-9.9]],'#7a2f28');
  // Egypt
  const G='#d9a63a',S='#c9a05c';[8.2,13.9].forEach((x,i)=>{const z=-5.4;b(x,z,1.1,.9,2.2,'#000',{hide:true});deco(x,0,z,1.05,.2,.85,'#8a6a3a');deco(x,.2,z,.82,1.2,.6,i?'#2f5fa0':'#b8322a');for(let q=0;q<5;q++)deco(x,.3+q*.22,z,.84,.08,.62,G);deco(x,1.4,z,.9,.62,.62,'#2f5fa0');deco(x,1.46,z+.05,.5,.52,.6,G);[-1,1].forEach(q=>deco(x+q*.12,1.72,z+.36,.11,.06,.02,'#1a1410'));deco(x,1.32,z+.36,.12,.2,.05,'#2f5fa0');for(let q=0;q<4;q++)deco(x,1.95-q*.14,z,.92,.05,.64,G);deco(x,.9,z+.33,.6,.09,.08,G)});
  post(11,0,-4.4,1.3,1.5,S,{r2:.02,seg:4,flat:true});b(11,-4.4,1.8,1.8,1.2,'#000',{hide:true});[7,15].forEach(x=>{b(x,-10.1,.62,.62,2.9,S);deco(x,2.9,-10.1,.7,.12,.7,G);for(let q=0;q<6;q++)deco(x,.35+q*.42,-9.785,[.3,.16,.24][q%3],.16,.02,['#7a4f2e','#2f5fa0','#b8322a'][q%3])});
  for(let r=0;r<3;r++)for(let i=0;i<13;i++)deco(15.82,1+r*.6,-9.4+i*.55,.03,[.3,.16,.36,.22][(i+r)%4],[.12,.3,.16,.22][(i*3+r)%4],['#7a4f2e','#2f5fa0','#b8322a','#3a2a1c'][(i*5+r*2)%4]);plant(15.2,-.8,1.2);plant(6.9,-.8,1.2);
  // sculpture
  const M='#ece6da';[[-13,3],[-9.2,5.4]].forEach(([x,z],i)=>{b(x,z,.9,.9,.5,'#a59c8c');post(x-.13,.5,z,.1,.75,M);post(x+.13,.5,z,.1,.75,M);post(x,1.2,z,.26,.72,M,{r2:.2});ball(x,2.12,z,.2,M);if(i){bone([x-.22,1.85,z],[x-.6,2.35,z],.07,M);bone([x+.22,1.85,z],[x+.6,2.35,z],.07,M);ball(x,2.75,z,.3,'#d9a94a');bone([x-.6,2.35,z],[x-.25,2.62,z],.055,M);bone([x+.6,2.35,z],[x+.25,2.62,z],.055,M)}else{bone([x-.24,1.82,z],[x-.42,1.4,z+.1],.07,M);bone([x-.42,1.4,z+.1],[x-.05,1.5,z+.25],.06,M);bone([x+.24,1.82,z],[x+.2,2,z+.22],.07,M);bone([x+.2,2,z+.22],[x+.05,2,z+.2],.055,M)}});
  b(-12.4,8,1.6,1,.35,'#3a3a40');for(let i=0;i<14;i++){const a=i/14*6.283,c=(i+1)/14*6.283;bone([-12.4+Math.cos(a)*.8,1.35+Math.sin(a)*.85,8],[-12.4+Math.cos(c)*.8,1.35+Math.sin(c)*.85,8],.13,['#c4322a','#e0a030','#2f5fa0'][i%3])}
  bench(-10,2,2,.55);plant(-15.2,10.2,1.2);plant(-6.9,.9);art(-15.84,1.2,2.4,1.6,1.3,'e',P[5],1);art(-11,1.3,10.84,2.4,1.4,'n',P[2],2);
  // space
  for(let i=0;i<46;i++){const u=(i*.7549)%1,y=.6+(i*.5698)%1*3;if(i%2)deco(15.83,y,.4+u*10.2,.02,.05,.05,'#fff6d0',{glow:1.1});else deco(6.4+u*9.2,y,10.83,.05,.05,.02,'#cfe2ff',{glow:1.1})}
  [[9,2.9,3,.42,'#d98a4a'],[12.6,3,3.6,.55,'#4a90c4'],[10.8,3.05,6.4,.36,'#c4583a'],[13.6,2.9,8,.62,'#e0c080']].forEach(([x,y,z,r,c],i)=>{ball(x,y,z,r,c);post(x,y+r,z,.012,H-y-r,'#888');if(i===3)for(let q=0;q<16;q++){const a=q/16*6.283,e=(q+1)/16*6.283;bone([x+Math.cos(a)*1,y+Math.sin(a)*.2,z+Math.sin(a)*1],[x+Math.cos(e)*1,y+Math.sin(e)*.2,z+Math.sin(e)*1],.05,'#f0dca8')}});
  b(11,5.2,1.1,1.1,2.4,'#000',{hide:true});post(11,.35,5.2,.42,1.5,'#f0ece2');post(11,1.85,5.2,.42,.75,'#c4322a',{r2:.02});post(11,0,5.2,.22,.35,'#33353a',{r2:.3});ball(11,1.4,5.6,.15,'#7fd0ff',{glow:.8});[0,1,2].forEach(i=>{const a=i*2.094+.5;bone([11+Math.cos(a)*.4,.75,5.2+Math.sin(a)*.4],[11+Math.cos(a)*.72,.02,5.2+Math.sin(a)*.72],.09,'#c4322a')});bench(13.8,10,1.8,.55,'#3a3f5a');
  // front lobby
  b(0,6.6,3.2,.8,1.05,'#7a4f2e',{tex:'wood'});deco(0,1.05,6.6,3.4,.07,.95,'#d8ccb4');deco(-.7,1.12,6.6,.46,.34,.05,'#15161a');deco(-.7,1.14,6.56,.4,.28,.01,'#9fd8ff',{glow:.75});deco(.8,1.12,6.6,.4,.05,.3,'#c4322a');
  [-.95,.95].forEach(x=>{deco(x,0,10.8,1.5,2.5,.1,'#5a3f1f');deco(x-.33,.12,10.76,.6,2.2,.08,'#cfe8f7',{glow:.95});deco(x+.33,.12,10.76,.6,2.2,.08,'#cfe8f7',{glow:.95})});rope([[-2.8,9.4],[-2.8,8.2],[-1.4,8.2]]);b(-4.6,9.6,1.6,.6,1.7,'#7a4f2e',{tex:'wood'});for(let r=0;r<3;r++)for(let i=0;i<6;i++)deco(-5.2+i*.24,.28+r*.5,9.28,.16,.24,.08,['#c4322a','#e0a030','#2f6b5a','#2f5fa0'][(i+r*2)%4]);plant(-5.3,3.7);plant(5.3,3.7);
  return {w:32,d:22,H,sky:'#120c08',rooms,walls:['#b9a47e','#8f3f3a','#cfa458','#a9aa9c','#262c52','#c9ab78'],crowd:'visitor',place:'museum',boxes:k.boxes,shapes:k.shapes,lights:k.lights,suns:k.suns,loot,start:[0,8.7],yaw:Math.PI,cams:[[5,-5.2,10.2],[0,-4.6,1.6],[1,-15.4,-.6],[2,6.6,-.6],[3,-6.6,10.4],[4,6.6,.6],[0,3.4,-10.5,-1.5,2.4,-1]]};
}
function buildBank(){
  const rooms=[['Bank lobby',-7,-1,7,10,7.6],['Teller desks',-7,-6,7,-1,3.6],['Back hall',-7,-10,7,-6,3.1],['Vault',7,-10,14,-1,3.8],['Safe deposit room',7,-1,14,10,3.2],['Manager’s office',-14,-10,-7,-1,4],['Loan office',-14,-1,-7,10,3.4]],H=3.4,
    k=placeKit({rooms,H,frame:'#33231a',base:'#33231a',ceil:'#c4ab84',floors:['#cbbfa8','#6a4a34','#7a6a58','#8d9298','#6d6a68','#5c3a2c','#5a6a5a'],tex:['marble','wood','carpet','tile','carpet','wood','carpet'],tone:{3:[.8,.88,1]},lamps:{0:0},sunny:[0]}),{b,deco,bone,ball,post,wall,stand,bench,plant,rope,art,chandelier,skylight,windowed,molding,column}=k;
  wall(true,-9.95,-14,14);wall(true,9.95,-14,14);wall(false,-13.95,-10,10);wall(false,13.95,-10,10);
  wall(false,-7,-9.9,9.9,[-8,-3.5,4]);wall(false,7,-9.9,9.9,[-8,4]);wall(true,-6,-6.9,6.9,[-4,3.5]);wall(true,-1,-13.9,-7.1,[-10.5]);wall(true,-1,7.1,13.9,[10.5]);
  const loot=[['Gold bars',500,10.5,-8.6,'gold'],['Sack of cash',400,12.6,-3,'sack'],['Diamond necklace',450,12.6,8.6,'necklace'],['Vault key',250,-5.6,-8.8,'key'],['Rare coin',300,8.9,8.6,'coin'],['Secret ledger',200,1.6,-8.9,'ledger'],['Cash drawer',250,0,-4.7,'drawer'],['Manager’s watch',350,-12.6,-8.6,'watch'],['Piggy bank',150,-12.6,1,'pig'],['Old bonds',200,-8.7,8.6,'bonds'],['Fancy pen',100,4.6,8.6,'pen']];
  loot.forEach((l,i)=>stand(l[2],l[3],i<2||i===2||i===4?'#8a9098':'#6b4429','#231711',i<2||i===2||i===4?'flat':'wood'));
  // the counter splits the lobby from the tellers, with brass bars and a way around each end
  b(0,-1,9.2,.6,1.08,'#6b4429',{tex:'wood'});deco(0,1.08,-1,9.4,.08,.78,'#e8dfcc');[-4.6,-2.3,0,2.3,4.6].forEach(x=>{deco(x,1.16,-1,.14,1.3,.3,'#4a2f1c',{tex:'wood'});b(x,-1,.1,.1,1.1,'#000',{hide:true})});deco(0,2.46,-1,9.4,.24,.36,'#4a2f1c',{tex:'wood'});
  for(let i=0;i<36;i++){const x=-4.4+i*.25;if(Math.abs((x+4.6)%2.3-1.15)>.42)post(x,1.16,-1,.014,1.3,'#d9a94a')}[-3.45,-1.15,1.15,3.45].forEach((x,i)=>{deco(x,1.16,-.9,.34,.02,.2,'#f3ead6');deco(x,2.5,-.8,.5,.15,.03,'#d9a94a');deco(x-.3,1.16,-1.25,.36,.28,.05,'#15161a');deco(x-.3,1.18,-1.285,.32,.23,.01,'#9fd8ff',{glow:.75});b(x,-2.05,.4,.4,.62,'#5a1f1a')});
  [[-5.6,-5.3],[5.6,-5.3]].forEach(([x,z])=>{b(x,z,1.3,.6,1.35,'#6e7468');for(let r=0;r<4;r++)deco(x,.08+r*.31,z+.31,1.2,.26,.02,'#848a7c')});plant(6.3,-1.8);
  // lobby: sun through tall windows, columns, rope line, writing desk, clock
  deco(0,2.7,-1,13.8,4.9,.3,'room',{tex:'wall',wall:true});deco(0,2.7,-.8,13.8,.3,.12,'#d9a94a');deco(0,3.5,-.82,13.8,.12,.1,'#efe6d2');molding(0);skylight(0,3.4,5.4,3.6,0,[.2,.95,-.3],1.1);
  windowed(0,3,9.84,3.6,3.6,'n',0);[-3.6,3.6].forEach(x=>windowed(x,1.1,9.84,2,5.5,'n',0));
  [-5,-1.7,1.7,5].forEach(x=>{deco(x,3.7,-.8,.5,3.4,.14,'#d8c8a0');deco(x,6.9,-.78,.66,.2,.18,'#efe6d2')});chandelier(-4.6,4.3,4.3,7.6,.75,'#d9a94a',8,8);chandelier(4.6,4.2,4.3,7.6,.75,'#d9a94a',8,8);
  [[-5.1,2],[5.1,2],[-5.1,6.6],[5.1,6.4]].forEach(([x,z])=>column(x,z,7.6,'#e2d8c4',.3));
  rope([[-2.4,.9],[-2.4,2.6],[-.8,2.6]]);rope([[2.4,.9],[2.4,2.6],[.8,2.6]]);b(0,5.6,1.9,.7,1,'#6b4429',{tex:'wood'});deco(0,1,5.6,2,.06,.8,'#e8dfcc');[-.5,.5].forEach(x=>{deco(x,1.06,5.6,.3,.015,.22,'#fbf6ea');bone([x+.25,1.06,5.6],[x+.3,1.24,5.5],.008,'#d9a94a')});deco(0,.004,4.2,4.4,.015,2,'#7a2f28',{tex:'carpet'});
  [-.9,.9].forEach(x=>{deco(x,0,9.8,1.5,2.5,.1,'#33231a');deco(x-.33,.12,9.76,.6,2.2,.08,'#22365e',{glow:.8});deco(x+.33,.12,9.76,.6,2.2,.08,'#cfe8f7',{glow:.95})});
  bone([0,5.1,-.84],[0,5.1,-.72],.8,'#33231a');bone([0,5.1,-.74],[0,5.1,-.7],.7,'#f6efdd');bone([0,5.1,-.68],[.27,5.42,-.68],.03,'#1a1410');bone([0,5.1,-.68],[-.12,5.66,-.68],.024,'#1a1410');
  bench(-6.3,7.4,.6,2.2,'#8c2f24');bench(6.3,6.9,.6,2.2,'#8c2f24');plant(-6.3,9.2,1.2);plant(6.3,9.2,1.2);b(6.45,1.2,.75,.95,1.75,'#3d6a8a');deco(6.06,1.05,1.2,.02,.4,.6,'#9fd8ff',{glow:.8});deco(6.06,.8,1.2,.03,.14,.5,'#c9cdd2');deco(6.07,1.52,1.2,.02,.16,.8,'#ffd23f',{glow:.7});art(-6.86,1.3,1,1.8,1.2,'e',['#a9c08a','#4f6a4a','#ffe0a0']);
  // the vault, its great round door standing open
  const V='#a4abb2',W2='#6f767e';bone([7.55,1.32,-5.6],[7.85,1.32,-5.6],1.25,V);bone([7.85,1.32,-5.6],[7.95,1.32,-5.6],1,W2);bone([7.95,1.32,-5.6],[8.05,1.32,-5.6],.24,'#d9a94a');for(let i=0;i<8;i++){const a=i*.785,c=Math.cos(a),n=Math.sin(a);bone([7.9,1.32+n*1.12,-5.6+c*1.12],[7.99,1.32+n*1.12,-5.6+c*1.12],.07,'#e8e4da');if(i%2)bone([8.02,1.32,-5.6],[8.02,1.32+n*.55,-5.6+c*.55],.03,'#d9a94a')}b(7.75,-5.6,.6,2.3,2.5,'#000',{hide:true});
  const cash=(x,y,z,n)=>{for(let i=0;i<n;i++){deco(x+(i%3)*.34-.34,y+Math.floor(i/6)*.17,z+(Math.floor(i/3)%2)*.22-.11,.3,.15,.19,'#5f8f5a');deco(x+(i%3)*.34-.34,y+.003+Math.floor(i/6)*.17,z+(Math.floor(i/3)%2)*.22-.11,.09,.152,.2,'#efe6c8')}};
  b(13.2,-7.4,1,2.6,.2,'#8a6a42',{tex:'wood'});b(13.2,-7.4,.9,1.4,.9,'#000',{hide:true});cash(13.2,.2,-7.9,24);cash(13.2,.2,-7.35,18);cash(13.2,.2,-6.8,12);b(10.2,-4.4,1.4,.9,.2,'#8a6a42',{tex:'wood'});b(10.2,-4.4,1.2,.7,.75,'#000',{hide:true});for(let l=0;l<4;l++)for(let i=0;i<4-l;i++)for(let q=0;q<2;q++)deco(9.78+i*.28+l*.14,.2+l*.13,-4.6+q*.42,.25,.12,.38,q?'#e8b030':'#ffcb3d');
  for(let i=0;i<9;i++)[0,1,2,3].forEach(r=>{deco(9.2+i*.5,.35+r*.55,-9.82,.46,.5,.05,(i+r)%4?'#9aa1a8':'#868d95');deco(9.2+i*.5,.58+r*.55,-9.78,.07,.07,.03,'#d9a94a')});
  // safe deposit boxes, floor to ceiling
  for(let i=0;i<13;i++)for(let r=0;r<5;r++){const z=-.3+i*.76;deco(13.82,.2+r*.5,z,.06,.46,.7,(i*3+r)%5?'#a8a08c':'#948b76');deco(13.78,.4+r*.5,z,.03,.07,.1,'#d9a94a')}for(let i=0;i<7;i++)for(let r=0;r<5;r++){const x=8.1+i*.76;deco(x,.2+r*.5,9.82,.7,.46,.06,(i+r*2)%5?'#a8a08c':'#948b76');deco(x,.4+r*.5,9.78,.1,.07,.03,'#d9a94a')}
  b(10.6,4.2,2.2,1,.78,'#6b4429',{tex:'wood'});deco(10.6,.78,4.2,2.3,.05,1.1,'#2b3a34');deco(10.2,.83,4.2,.5,.14,.34,'#a8a08c');post(11.3,.83,4.1,.09,.04,'#2b2b2b');post(11.3,.87,4.1,.02,.3,'#d9a94a');post(11.3,1.15,4.1,.16,.14,'#7fe0a0',{glow:.8,r2:.1});plant(8,.0+.1);
  // back hall
  art(-2.4,1.3,-9.84,1.6,1.1,'s',['#7fa8b0','#3d5a6b','#ffe0a0']);art(4.4,1.3,-9.84,1.8,1.2,'s',['#e0a860','#a5532e','#f3ead6'],1);b(-.5,-9.3,.95,.75,1.5,'#4a5258');bone([-.5,.85,-8.92],[-.5,.85,-8.86],.18,'#d9a94a');plant(6.2,-9.3);deco(6.86,2.5,-8,.06,.3,.8,'#1c7a48',{glow:.9});
  // manager
  b(-10.4,-7,2.4,1,.78,'#4a2a18',{tex:'wood'});deco(-10.4,.78,-7,2.55,.06,1.12,'#2b1710');deco(-10.9,.84,-7,.5,.38,.05,'#15161a');deco(-10.9,.86,-6.965,.44,.32,.01,'#9fd8ff',{glow:.75});b(-10.4,-7.95,.6,.55,.48,'#5a1f1a');deco(-10.4,.48,-8.2,.62,.8,.1,'#5a1f1a');b(-8,-9.4,1.5,.6,2.3,'#4a2a18',{tex:'wood'});for(let r=0;r<4;r++)for(let i=0;i<8;i++)deco(-8.6+i*.17,.2+r*.54,-9.1,.12,.3+((i*7+r*3)%4)*.035,.06,['#8c2f24','#2f5d50','#c98a2f','#3d4a6b'][(i*3+r)%4]);
  deco(-10.4,.01,-4.4,4,.02,2.6,'#2f5d50',{tex:'carpet'});art(-13.86,1.2,-4.6,1.3,1.6,'e',['#6b3f31','#22365e','#e3a070'],3);bench(-13.3,-3,.7,1.8,'#5a1f1a');plant(-7.9,-1.8);
  // loan office
  [[-10.6,3],[-10.6,6.4]].forEach(([x,z])=>{b(x,z,1.7,.8,.74,'#7a4f2e',{tex:'wood'});deco(x,.74,z,1.8,.05,.9,'#9a6b41',{tex:'wood'});deco(x-.4,.79,z-.1,.5,.36,.05,'#15161a');deco(x-.4,.81,z-.065,.44,.3,.01,'#9fd8ff',{glow:.75});deco(x+.4,.79,z,.24,.04,.32,'#f3ead6');b(x,z+.95,.5,.5,.46,'#3d5a6b');b(x,z-.95,.5,.5,.46,'#c98a2f')});deco(-13.82,1.1,5,.06,1.2,2.4,'#241811');deco(-13.78,1.17,5,.04,1.06,2.26,'#f0eee6',{glow:.55});bone([-13.74,1.4,4.1],[-13.74,1.55,4.7],.02,'#4a8a4a');bone([-13.74,1.55,4.7],[-13.74,1.5,5.2],.02,'#4a8a4a');bone([-13.74,1.5,5.2],[-13.74,2.05,5.9],.02,'#4a8a4a');plant(-13.2,9.2,1.2);
  return {w:28,d:20,H,sky:'#120c08',rooms,walls:['#d0b07c','#b98f5a','#a3906c','#8f979e','#7d8a86','#5a3a2c','#7d8f78'],crowd:'customer',place:'bank',yaw:Math.PI,boxes:k.boxes,shapes:k.shapes,lights:k.lights,suns:k.suns,loot,start:[0,7.6],cams:[[0,-2.4,9.5,1,2.3,0],[1,6.5,-5.6],[3,13.5,-1.5],[5,-7.5,-1.5],[4,7.5,.0],[2,-6.6,-6.5],[0,6.5,3.9,-2,2.6,8],[6,-7.5,9.5]]};
}
function buildWhiteHouse(){
  const rooms=[['Oval Office',-6.5,-11,6.5,-1,5.6],['Press room',-17,-11,-6.5,-1,3.7],['State dining room',6.5,-11,17,-1,5.2],['Cross hall',-17,-1,17,3,5],['Entrance hall',-6,3,6,11,7.6],['Situation room',-17,3,-6,11,3.1],['Bowling alley',6,3,17,11,3.3]],H=4,W='#f4efe2',Gd='#d9a94a',
    k=placeKit({rooms,H,frame:'#f4efe2',base:'#f4efe2',ceil:'#e6dcc8',floors:['#a9743f','#4a5670','#a0703f','#d8d0c0','#e2dac8','#3f3a38','#8f7a5a'],tex:['wood','carpet','wood','marble','marble','carpet','carpet'],tone:{5:[.75,.85,1]},lamps:{0:0,2:0,3:0,4:0},sunny:[0,4]}),{b,deco,s,bone,ball,post,wall,stand,bench,plant,rope,art,chandelier,windowed,molding,column}=k;
  wall(true,-10.95,-17,17);wall(true,10.95,-17,17);wall(false,-16.95,-11,11);wall(false,16.95,-11,11);
  wall(false,-6.5,-10.9,-1.1,[-6]);wall(false,6.5,-10.9,-1.1,[-6]);wall(true,-1,-16.9,16.9,[-13.5,-9,[0,2,2.7],9,14]);wall(true,3,-16.9,16.9,[-11.5,[0,5,3.9],11.5]);wall(false,-6,3.1,10.9,[7.4]);wall(false,6,3.1,10.9,[7.4]);
  const loot=[['Big red button',500,0,-8.4,'button'],['Golden eagle',400,-3.5,-3.3,'eagle'],['Jelly beans',100,3.5,-3.3,'beans'],['Press microphone',150,-15.4,-3,'mic'],['Giant turkey',200,15.4,-9.4,'turkey'],['Fancy silverware',300,8.2,-2.8,'silver'],['Top secret folder',400,-15.4,9.4,'folder'],['Locked briefcase',350,-7.8,4.6,'case'],['Golden bowling pin',300,15.4,4.6,'pin'],['Antique clock',250,-15.6,1,'clock'],['Old portrait',300,15.6,1,'tiny']];
  loot.forEach((l,i)=>{if(i)stand(l[2],l[3],i===6||i===7?'#4a2f1c':W,i===6||i===7?'#231711':Gd,i===6||i===7?'wood':'flat')});
  // Oval Office: a curved wall inside a square one, with stepped blocks for bumping into
  const cx=0,cz=-6,A=6.35,B=4.75,N=44,curve=(a,q=1)=>[cx+Math.cos(a)*A*q,cz+Math.sin(a)*B*q],panel=(a0,a1,y0,y1,c,q=1,t=.08,o={})=>{const p=curve(a0,q),e=curve(a1,q);k.shapes.push({k:'panel',p,e,y0,y1,t,c,...o})};
  for(let i=0;i<N;i++){const a=i/N*6.283,e=(i+1)/N*6.283,m=(a+e)/2,p=curve(m),side=Math.abs(p[1]+6)<.98,door=p[1]>cz&&Math.abs(p[0])<1.05,win=p[1]<cz&&Math.abs(p[0])<3.2,low=side?2.35:door?2.72:0;
    panel(a,e,low,5.6,'#efe0b8');if(!low){panel(a,e,0,.95,W,.992,.05);panel(a,e,.95,1.03,Gd,.988,.06)}panel(a,e,5.15,5.6,W,.975,.12);panel(a,e,5.02,5.1,Gd,.972,.1)}
  for(let z=-10.75;z<-1;z+=.5){const d=(z-cz)/B,x=Math.abs(d)<1?A*Math.sqrt(1-d*d):0;if(z>-7&&z<-5)continue;const inner=z>-1.9?Math.max(x,1):x,w=6.4-inner;if(w>.05)[-1,1].forEach(q=>b(q*(inner+w/2),z,w,.5,5,'#000',{hide:true}))}
  // three tall windows behind the desk, with gold drapes
  [-2.35,0,2.35].forEach(x=>{const z=cz-B*Math.sqrt(1-(x/A)**2)+.12;windowed(x,.75,z,1.35,3.7,'s',0,{drape:'#c9962f',dir:[-.22,.62,-.75],k:1.3})});
  b(0,-8.4,2.7,1.15,.82,'#6b3f22',{tex:'wood'});deco(0,.82,-8.4,2.9,.08,1.3,'#4a2a16');[-.95,0,.95].forEach(x=>deco(x,.14,-7.81,.72,.56,.03,'#7f4e2c'));deco(-.95,.9,-8.5,.4,.03,.3,'#fbf6ea');post(1.05,.9,-8.6,.1,.04,'#3a2a14');post(1.05,.94,-8.6,.02,.34,Gd);post(1.05,1.24,-8.6,.2,.2,'#f0e6c8',{glow:.85,r2:.12});b(0,-9.5,.62,.5,.5,'#3a1d14');deco(0,.5,-9.72,.68,.85,.1,'#3a1d14');
  [-1.9,1.9].forEach((x,i)=>{post(x,0,-9.7,.14,.06,Gd);post(x,.06,-9.7,.02,2.4,Gd);ball(x,2.5,-9.7,.06,Gd);if(i){deco(x,1.1,-9.7,.16,1.25,.3,'#24407a')}else{for(let q=0;q<6;q++)deco(x,1.1+q*.21,-9.7,.17,.21,.3,q%2?'#f4efe2':'#b8322a');deco(x,1.95,-9.7,.18,.42,.31,'#24407a')}});
  post(0,.005,-5,2.5,.015,'#24407a',{flat:true});post(0,.012,-5,2.32,.015,'#e6d9b4');post(0,.018,-5,1.1,.015,'#24407a');for(let i=0;i<5;i++){const a=i*1.2566-1.57;bone([0,.03,-5],[Math.cos(a)*.85,.03,-5+Math.sin(a)*.85],.05,Gd)}
  [-1.75,1.75].forEach(x=>{b(x,-5,.85,2,.42,'#e0cfa4');b(x+Math.sign(x)*.36,-5,.24,2,.85,'#e0cfa4');[-1,1].forEach(q=>deco(x,.42,-5+q*.93,.8,.2,.18,'#d4c090'))});b(0,-5,.75,1.1,.4,'#6b3f22',{tex:'wood'});ball(0,.55,-5,.14,'#8c2f3a');
  chandelier(0,-5,4,5.6,.8,Gd,10,12);
  // press room: rows of blue seats facing a podium
  deco(-11.75,.02,-10.4,6,.2,1,'#3a4a6b');deco(-11.75,0,-10.75,6.4,3.4,.16,'#2f4f8a');for(let i=0;i<17;i++)deco(-14.75+i*.375,.2,-10.64,.12,3.1,.1,'#3a5f9f');deco(-11.75,1.7,-10.56,1.5,.95,.04,W);deco(-11.75,1.78,-10.53,1.34,.78,.04,'#2f4f8a');[-.36,0,.36].forEach(x=>deco(-11.75+x,1.9,-10.5,.08,.4,.04,W));deco(-11.75,2.3,-10.5,.98,.08,.04,W);deco(-11.75,1.86,-10.5,.98,.06,.04,W);
  b(-11.75,-9.4,.85,.55,1.1,'#4a2f1c',{tex:'wood'});deco(-11.75,1.1,-9.4,.95,.06,.65,'#33231a');[-.1,.1].forEach(q=>bone([-11.75+q,1.15,-9.45],[-11.75+q*.4,1.42,-9.55],.014,'#1a1a1c'));
  [-7.4,-6.1,-4.8].forEach(z=>[-13.7,-12.9,-10.6,-9.8].forEach(x=>{b(x,z,.58,.55,.46,'#2f4f8a');deco(x,.46,z+.24,.58,.5,.09,'#3a5f9f')}));[-14.9,-8].forEach(x=>{[0,2.1,4.2].forEach(a=>bone([x,1.35,-3.9],[x+Math.cos(a)*.35,0,-3.9+Math.sin(a)*.35],.02,'#1c1c20'));deco(x,1.32,-3.9,.22,.24,.42,'#2a2b30');bone([x,1.44,-4.1],[x,1.44,-4.3],.07,'#111')});
  // state dining room
  b(11.75,-6,5.6,1.5,.76,'#6b3f22',{tex:'wood'});deco(11.75,.76,-6,5.8,.05,1.7,'#fbf6ea');for(let i=0;i<5;i++)[-1,1].forEach(q=>{const x=9.55+i*1.1;post(x,.81,-6+q*.55,.17,.015,Gd);post(x,.82,-6+q*.55,.13,.015,'#fff');b(x,-6+q*1.2,.46,.44,.46,'#a8322f');deco(x,.46,-6+q*1.4,.46,.62,.07,'#c98a2f')});[10.3,13.2].forEach(x=>{post(x,.81,-6,.07,.3,Gd);[-.16,0,.16].forEach(q=>{post(x+q,1.1,-6,.025,.24,'#fff');ball(x+q,1.39,-6,.032,'#ffd98a',{glow:1.2})})});ball(11.75,.98,-6,.17,'#c4583a');ball(11.95,.94,-6.05,.12,'#e8c060');
  deco(11.75,0,-10.72,2.6,1.5,.3,W);deco(11.75,0,-10.55,1.5,1.05,.05,'#1a1410');deco(11.75,.05,-10.51,.9,.35,.05,'#ff9a3a',{glow:1.1});deco(11.75,1.5,-10.68,2.9,.12,.45,Gd);art(11.75,1.95,-10.84,1.9,2.3,'s',['#5a3a2c','#22365e','#e3a070'],3);[8.3,15].forEach(x=>windowed(x,1,-10.84,1.4,3.2,'s',2,{drape:'#c9962f',dir:[.25,.62,-.75],k:1}));chandelier(11.75,-6,3.3,5.2,1,Gd,12,13);molding(2,W);
  // cross hall: red carpet, columns, gold light
  deco(0,.004,1,33,.015,1.9,'#a3262e',{tex:'carpet'});[-.98,.98].forEach(q=>deco(0,.008,1+q,33,.015,.09,Gd));[-12.6,-6.3,6.3,12.6].forEach(x=>chandelier(x,1,3.5,5,.6,Gd,8,8));[-7.5,7.5].forEach(x=>[-.45,2.45].forEach(z=>column(x,z,5,W,.2,'#fffaf0')));molding(3,W);
  [[-4,['#e0a860','#8c4a2f','#fff0cc'],3],[4,['#7fa8b0','#3d5a6b','#ffe0a0'],3],[-11.3,['#a9c08a','#4f6a4a','#ffe0a0'],0],[11.4,['#c9b0d8','#5a4a7a','#ffd27a'],0]].forEach(([x,c,n])=>art(x,1.3,-.86,1.3,1.7,'s',c,n));plant(-3.6,2.5,1.15);plant(3.6,2.5,1.15);
  // entrance hall: checkered marble, tall columns, a curving stair of steps, sunlight
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)if((i+j)%2)deco(-5.25+i*1.5,.002,3.75+j*1.5,1.06,.01,1.06,'#4a4540');deco(0,.012,7,2.2,.015,7.9,'#a3262e',{tex:'carpet'});[-1.13,1.13].forEach(q=>deco(q,.014,7,.09,.018,7.9,Gd));
  [[-3.3,4.2],[3.3,4.2],[-3.3,8.2],[3.3,8.2]].forEach(([x,z])=>column(x,z,7.6,W,.32,'#fffaf0'));molding(4,W);chandelier(0,6.4,4.4,7.6,1.25,Gd,14,15);
  windowed(0,3,10.84,3.4,3.7,'n',4);[-4.3,4.3].forEach(x=>windowed(x,1.1,10.84,1.6,5.6,'n',4,{drape:'#a3262e'}));[-.9,.9].forEach(x=>{deco(x,0,10.8,1.5,2.5,.1,W);deco(x-.33,.12,10.76,.6,2.2,.08,'#cfe8f7',{glow:.95});deco(x+.33,.12,10.76,.6,2.2,.08,'#cfe8f7',{glow:.95})});b(5.3,4.6,.9,1.5,.9,'#1a1613');deco(5.3,.9,4.6,1,.08,1.6,'#0f0d0c');deco(4.8,.72,4.6,.25,.05,1.3,'#fbf6ea');bench(-5.4,4.8,.6,1.7,'#a3262e');
  // situation room
  b(-11.5,7,5,1.5,.74,'#3a2416',{tex:'wood'});deco(-11.5,.74,7,5.2,.06,1.7,'#5a3820',{tex:'wood'});for(let i=0;i<5;i++)[-1,1].forEach(q=>{const x=-13.5+i;b(x,7+q*1.3,.5,.46,.48,'#17181c');deco(x,.48,7+q*1.52,.5,.66,.08,'#22242a');deco(x,.8,7+q*.5,.3,.015,.22,i%2?'#f3ead6':'#9fd8ff',i%2?{}:{glow:.6})});
  deco(-16.8,1,7,.08,1.7,3.6,'#0d0f14');deco(-16.75,1.08,7,.04,1.54,3.44,'#12304a',{glow:.9});[[-1.1,1.75,.8,.4],[-.75,1.35,.35,.5],[.2,1.8,.6,.35],[.3,1.3,.4,.5],[1.05,1.7,.9,.5],[1.25,1.25,.35,.25]].forEach(([z,y,w,h])=>deco(-16.72,y,7+z,.03,h,w,'#4fc08a',{glow:.9}));[[-.7,1.6],[.5,1.9],[1.2,1.45]].forEach(([z,y])=>ball(-16.68,y,7+z,.05,'#ff4b3e',{glow:1.2}));
  [-14.4,-12.4,-10.4,-8.4].forEach((x,i)=>{deco(x,1.25,10.8,1.7,1.05,.08,'#0d0f14');deco(x,1.31,10.76,1.58,.93,.04,['#1d4a6a','#2a2f4a','#1f4a3a','#4a2f2a'][i],{glow:.8});for(let q=0;q<4;q++)deco(x-.55+q*.35,1.4,10.73,.22,.2+((q*3+i*2)%4)*.15,.03,['#7fd0ff','#ffd27a','#7fe0a0','#ff9a7a'][i],{glow:.9})});
  // bowling alley
  [4.6,6.6].forEach((z,q)=>{});[8.6,10.4,12.2].forEach((x,i)=>{deco(x,.004,7.9,1.25,.02,5.4,'#d9a45c',{tex:'wood'});[-.74,.74].forEach(q=>deco(x+q,.004,7.9,.2,.03,5.4,'#3a342e'));for(let a=0;a<4;a++)for(let c=0;c<=a;c++){const X=x-a*.14+c*.28,Z=9.7+a*.22;post(X,.02,Z,.05,.2,'#fbf6ea',{r2:.065});post(X,.22,Z,.065,.12,'#fbf6ea',{r2:.03});post(X,.3,Z,.034,.03,'#c4322a');ball(X,.38,Z,.045,'#fbf6ea')}});
  deco(10.4,1.05,10.55,5.7,1.6,.3,'#24407a');deco(10.4,1.2,10.38,5.4,1.3,.04,'#1a2f5c');for(let i=0;i<7;i++)deco(8.1+i*.77,1.5+(i%2)*.4,10.34,.26,.26,.04,['#ff4b3e','#ffd23f','#fff'][i%3],{glow:.95});b(13.9,7.2,.7,1.8,.55,'#4a4540');['#c4322a','#2f5fc4','#4a8a4a','#7a3f8a'].forEach((c,i)=>ball(13.9,.68,6.6+i*.4,.15,c));b(15.9,8.4,.75,2.4,.45,'#a3262e');deco(16.3,.45,8.4,.15,.5,2.4,'#a3262e');
  for(let i=0;i<9;i++)deco(16.82,1.2+(i%3)*.5,4+i*.7,.03,.34,.34,['#ff4b3e','#ffd23f','#4cc9f0'][i%3]);
  return {w:34,d:22,H:7.6,sky:'#120c08',rooms,walls:['#efe0b8','#d8d3c4','#c9b27a','#ead9ac','#f0e6cc','#5a4a3c','#3f6a7a'],crowd:'staffer',where:'in the White House',place:'White House',yaw:Math.PI,boxes:k.boxes,shapes:k.shapes,lights:k.lights,suns:k.suns,loot,start:[0,8.6],cams:[[4,1.4,10.5,-.8,2.3,2],[0,4.2,-3],[3,-16.4,1],[2,7.2,-1.6],[1,-7.2,-1.6],[5,-6.6,3.6],[6,16.3,3.6],[3,16.4,1]]};
}
/** The small things worth stealing. */
const LOOTGEO=({B,Y,S,O,C})=>({
  button:()=>[B(0,.05,0,.36,.1,.36,'#d9dde0'),B(0,.105,0,.3,.02,.3,'#ffd23f'),Y(0,.14,0,.12,.07,'#33353a'),S(0,.17,0,.105,'#ff2e2e',.75)],
  eagle:()=>[Y(0,.05,0,.13,.1,'#3a2a1c',.1),S(0,.25,0,.09,'#ffcb3d',1.5),S(0,.43,.02,.06,'#fff0c0'),C(0,.42,.09,.022,.07,'#e08a1e'),...[-1,1].flatMap(q=>[B(q*.13,.34,0,.2,.08,.04,'#ffcb3d'),B(q*.2,.27,0,.12,.14,.035,'#e8a820'),B(q*.24,.42,0,.07,.12,.03,'#ffcb3d')]),B(0,.12,-.05,.13,.06,.03,'#e8a820')],
  beans:()=>[Y(0,.16,0,.15,.3,'#dff0f5',.15),Y(0,.33,0,.12,.05,'#d9a94a'),...Array.from({length:16},(_,i)=>S(Math.cos(i*2.4)*.135,.05+i*.015,Math.sin(i*2.4)*.135,.035,['#ff4b3e','#ffd23f','#4cc9f0','#6fc060','#c06fd0'][i%5]))],
  mic:()=>[Y(0,.02,0,.13,.04,'#22242a'),Y(0,.2,0,.018,.34,'#8a8f94'),Y(0,.38,0,.05,.1,'#22242a',.06),S(0,.46,0,.075,'#b0b6bc')],
  turkey:()=>[Y(0,.02,0,.26,.03,'#e8eaec'),S(0,.17,0,.17,'#b8682e',.8),S(0,.15,.14,.1,'#c47638',.8),...[-1,1].flatMap(q=>[S(q*.16,.14,-.06,.075,'#a85a26',.9),Y(q*.2,.15,-.16,.02,.12,'#f3ead6',.02,1.2),S(q*.2,.17,-.22,.03,'#f3ead6')]),...[0,1,2,3,4].map(i=>S(Math.cos(i*1.25)*.21,.05,Math.sin(i*1.25)*.21,.035,i%2?'#6fa050':'#c4322a'))],
  silver:()=>[B(0,.05,0,.42,.1,.28,'#5a1f1a'),B(0,.103,0,.36,.01,.22,'#2b3a6b'),...[-.12,-.04,.04,.12].map(x=>B(x,.115,.03,.02,.015,.16,'#e4e8ec')),...[-.12,-.04].map(x=>B(x,.115,-.07,.045,.015,.05,'#e4e8ec')),S(.04,.115,-.07,.026,'#e4e8ec',.4),S(.12,.115,-.07,.026,'#e4e8ec',.4)],
  folder:()=>[B(0,.03,0,.34,.05,.42,'#e8c878'),B(0,.06,0,.31,.012,.39,'#fbf6ea'),B(0,.075,.01,.34,.012,.42,'#d9b45e'),B(0,.085,0,.22,.006,.07,'#c4322a')],
  case:()=>[B(0,.17,0,.44,.3,.13,'#1c1a1a'),B(0,.17,.067,.4,.02,.01,'#d9a94a'),B(-.12,.22,.07,.05,.04,.02,'#d9a94a'),B(.12,.22,.07,.05,.04,.02,'#d9a94a'),O(0,.33,0,.06,.016,'#1c1a1a')],
  pin:()=>[Y(0,.13,0,.06,.24,'#ffcb3d',.09),Y(0,.31,0,.09,.14,'#ffcb3d',.035),Y(0,.4,0,.038,.04,'#c4322a'),S(0,.47,0,.055,'#ffcb3d')],
  clock:()=>[B(0,.06,0,.32,.1,.18,'#6b3f22'),B(0,.26,0,.24,.32,.15,'#7f4e2c'),Y(0,.3,.08,.09,.02,'#fbf6ea',.09,1.57),B(0,.33,.095,.012,.06,.01,'#1a1410'),B(.02,.3,.095,.045,.012,.01,'#1a1410'),C(0,.48,0,.12,.1,'#d9a94a')],
  egg:()=>[Y(0,.03,0,.2,.05,'#8a6a42'),S(0,.24,0,.17,'#e8ddb8',1.3),...[0,1,2,3,4,5,6].map(k=>S(Math.cos(k*2.4)*.13,.13+k*.035,Math.sin(k*2.4)*.13,.035,'#7a9a6a'))],
  tooth:()=>[B(0,.03,0,.26,.06,.2,'#4a2a18'),C(0,.27,0,.09,.42,'#f6edd2',.12),Y(0,.09,0,.1,.08,'#b98a5a')],
  tiny:()=>[B(0,.22,0,.4,.42,.04,'#d9a63a',-.15),B(0,.22,.022,.31,.33,.02,'#7fb0c4',-.15),B(0,.14,.032,.3,.13,.02,'#4f7a4a',-.15),S(.07,.31,.02,.035,'#ffe08a')],
  frame:()=>[B(0,.44,0,.46,.07,.06,'#ffcb3d'),B(0,.06,0,.46,.07,.06,'#ffcb3d'),B(-.2,.25,0,.07,.4,.06,'#ffcb3d'),B(.2,.25,0,.07,.4,.06,'#ffcb3d'),...[-1,1].map(q=>S(q*.2,.46,0,.055,'#ffe08a')),...[-1,1].map(q=>S(q*.2,.05,0,.055,'#ffe08a'))],
  mask:()=>[B(0,.03,0,.24,.06,.2,'#3a2a1c'),S(0,.3,0,.16,'#ffcb3d',1.25),B(0,.3,-.05,.42,.4,.14,'#2f5fa0'),B(0,.22,-.045,.43,.05,.15,'#ffcb3d'),B(0,.34,-.045,.43,.05,.15,'#ffcb3d'),S(-.06,.33,.145,.022,'#1a1410',.6),S(.06,.33,.145,.022,'#1a1410',.6),Y(0,.1,.12,.025,.12,'#2f5fa0')],
  cat:()=>[B(0,.03,0,.3,.05,.22,'#ffcb3d'),S(0,.17,-.02,.11,'#26222c',1.3),S(0,.39,.02,.085,'#26222c'),C(-.05,.49,.02,.03,.08,'#26222c'),C(.05,.49,.02,.03,.08,'#26222c'),O(0,.31,.01,.065,.014,'#ffcb3d',1.57),S(-.03,.4,.095,.014,'#ffcb3d'),S(.03,.4,.095,.014,'#ffcb3d')],
  bust:()=>[Y(0,.05,0,.1,.1,'#cfc6b4'),S(0,.18,0,.17,'#f0eadc',.6),Y(0,.27,0,.055,.12,'#f0eadc'),S(0,.42,0,.105,'#f0eadc',1.2),S(0,.41,.1,.022,'#f0eadc'),...[0,1,2,3,4].map(k=>S(Math.cos(k*1.25)*.07,.52,Math.sin(k*1.25)*.07-.01,.05,'#ddd4c0'))],
  orb:()=>[Y(0,.05,0,.13,.1,'#3a2a1c',.09),S(0,.26,0,.17,'#b48cff'),S(.05,.32,.09,.05,'#efe4ff')],
  rock:()=>[Y(0,.03,0,.17,.05,'#2b3050'),S(0,.2,0,.16,'#a6a8ae',.9),S(.1,.24,.05,.09,'#8f9198'),S(-.09,.16,.07,.09,'#b9bbc0'),S(.02,.3,.1,.03,'#74767c')],
  helmet:()=>[Y(0,.06,0,.17,.1,'#d9dde0'),S(0,.25,0,.2,'#f4f2ec'),S(0,.27,.07,.155,'#e0a030',.8),B(.19,.24,0,.05,.12,.12,'#c4322a'),B(-.19,.24,0,.05,.12,.12,'#c4322a')],
  donate:()=>[B(0,.2,0,.34,.38,.26,'#9cc8d8'),B(0,.41,0,.38,.05,.3,'#4a2a18'),B(0,.44,0,.14,.012,.03,'#0c0a08'),B(0,.2,.135,.24,.12,.01,'#fbf6ea'),B(.03,.47,0,.1,.08,.01,'#5f8f5a')],
  gold:()=>[-.13,0,.13].map(x=>B(x,.05,0,.11,.09,.36,'#ffcb3d')).concat([-.065,.065].map(x=>B(x,.15,0,.11,.09,.36,'#f0b428')),B(0,.25,0,.11,.09,.36,'#ffd95e')),
  sack:()=>[S(0,.19,0,.2,'#c9a878',.95),Y(0,.38,0,.06,.1,'#c9a878',.1),O(0,.36,0,.065,.018,'#7a4f2e',1.57),B(0,.2,.19,.03,.18,.02,'#2f6b3a'),B(0,.27,.19,.11,.03,.02,'#2f6b3a'),B(0,.2,.195,.11,.03,.02,'#2f6b3a'),B(0,.13,.19,.11,.03,.02,'#2f6b3a')],
  necklace:()=>[Y(0,.18,-.02,.07,.34,'#2b1d3a',.05),S(0,.12,0,.14,'#2b1d3a',.9),...Array.from({length:11},(_,k)=>{const a=-1.4+k*.28;return S(Math.sin(a)*.13,.2-Math.cos(a)*.1+.05,.09+Math.cos(a)*.06,.022,'#dff6ff')}),S(0,.08,.155,.045,'#8fe4ff',1.3)],
  key:()=>[O(0,.4,0,.1,.028,'#ffcb3d'),Y(0,.18,0,.025,.32,'#ffcb3d'),B(.06,.06,0,.1,.04,.04,'#ffcb3d'),B(.05,.14,0,.08,.04,.04,'#ffcb3d')],
  coin:()=>[B(0,.03,0,.26,.05,.16,'#2b1d13'),Y(0,.24,0,.18,.035,'#ffcb3d',.18,1.57),Y(0,.24,.012,.14,.03,'#e8a820',.14,1.57),B(0,.24,.03,.04,.14,.01,'#fff0b0')],
  ledger:()=>[B(0,.06,0,.36,.09,.28,'#f3ead6'),B(0,.11,0,.38,.02,.3,'#8c2f24'),B(0,.01,0,.38,.02,.3,'#8c2f24'),B(-.19,.06,0,.02,.12,.3,'#8c2f24'),B(.02,.125,0,.18,.01,.1,'#ffcb3d')],
  drawer:()=>[B(0,.05,0,.46,.08,.34,'#33353a'),...[-.15,-.05,.05,.15].map((x,i)=>B(x,.11,-.05,.08,.05,.2,['#5f8f5a','#6fa068','#5f8f5a','#7fae74'][i])),...[-.15,-.05,.05,.15].map((x,i)=>Y(x,.105,.11,.03,.03,i%2?'#d9dde0':'#e0a030'))],
  watch:()=>[B(0,.03,0,.22,.05,.18,'#5a1f1a'),O(0,.23,0,.13,.028,'#ffcb3d'),Y(0,.23,0,.12,.03,'#fbf6ea',.12,1.57),B(0,.27,.02,.012,.08,.01,'#1a1410'),B(.03,.23,.02,.06,.012,.01,'#1a1410'),Y(0,.4,0,.03,.06,'#ffcb3d')],
  pig:()=>[S(0,.19,0,.17,'#ff9fb8',.9),S(0,.2,.15,.06,'#ff7f9f',.8),S(-.05,.27,.13,.018,'#1a1410'),S(.05,.27,.13,.018,'#1a1410'),C(-.09,.35,.06,.04,.08,'#ff7f9f'),C(.09,.35,.06,.04,.08,'#ff7f9f'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,q])=>Y(a*.09,.05,q*.08,.035,.1,'#ff7f9f')),B(0,.345,-.02,.09,.01,.02,'#3a1520')],
  bonds:()=>[B(0,.06,0,.4,.1,.26,'#efe2b8'),B(0,.115,0,.34,.008,.2,'#7fa87a'),B(0,.06,0,.08,.115,.27,'#c4322a'),S(.1,.125,.05,.03,'#c4322a',.4)],
  pen:()=>[B(0,.04,0,.34,.07,.18,'#2b1d13'),Y(0,.22,0,.022,.32,'#1f3f94',.022,.35),Y(.0,.1,-.045,.004,.1,'#ffcb3d',.018,.35),O(0,.27,.018,.024,.008,'#ffcb3d',1.9)]
});
const PLACES={office:'Office',museum:'Museum',bank:'Bank',white:'White House'};
