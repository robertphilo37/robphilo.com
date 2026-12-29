// Four more games: Know Me, Bluff, Higher Stakes and Defuse It. Same shape as the ones in games.js.
const ranked=(g,key,show)=>inn(g).slice().sort((a,b)=>b[key]-a[key]).map(p=>({name:p.name,v:show?show(p):p[key],c:color(g,p)}));
const winner=(g,key)=>{const s=inn(g).slice().sort((a,b)=>b[key]-a[key]);return s[1]&&s[0][key]===s[1][key]?'It’s a tie':s[0].name+' wins'};
const others=g=>inn(g).filter(p=>p!==boss(g));
const overTv=(g,note,rows)=>`<p class="big">${esc(note)}</p>${board(g,rows)}`;
const perPlayer=(g,two,few,many)=>{const n=inn(g).length;return n<3?two:n<5?few:many};

// ---------- Know Me ----------
const GRADES=[['Nope',0],['Close',1],['Nailed it',2]];
GAMES.know={
  name:'Know Me',min:2,blurb:'Guess how someone answered',
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,5,2,1));nextTurn(g,g=>this.round(g))},
  round(g){g.q=deck('know',KNOW.length);g.swaps=3;inn(g).forEach(p=>{p.ans='';p.got=null});go(g,'write')},
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='write'&&m.t==='answer'){const a=String(m.val||'').trim().slice(0,60);if(a){p.ans=a;p.yes=true;return 'tick'}}
    if(g.phase==='write'&&m.t==='swap'&&b&&g.swaps>0&&!others(g).some(q=>q.yes)){g.q=deck('know',KNOW.length);g.swaps--;g.n++;p.yes=false;return 'tick'}
    if(g.phase==='grade'&&m.t==='grade'&&b){const q=byId(g,m.id2);if(q&&q!==p&&q.ans&&GRADES[m.k]){q.got=GRADES[m.k][1];return q.got?'play':'tick'}}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  skip(g){if(g.phase==='write'&&boss(g).ans&&others(g).some(q=>q.ans))go(g,'grade');else if(g.phase!=='over')nextTurn(g,g=>this.round(g))},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='write'&&allYes(g)&&boss(g).ans){go(g,'grade');return 'play'}
    if(g.phase==='grade'&&others(g).every(q=>!q.ans||q.got!==null)){others(g).forEach(q=>q.score+=q.got||0);const hit=others(g).some(q=>q.got);go(g,'show');return hit?'win':'bad'}
  },
  view(g,p){const b=boss(g)===p,open=g.phase!=='write';return {boss:b,who:(boss(g)||{}).name,q:KNOW[g.q],yes:p.yes,swaps:others(g).some(q=>q.yes)?0:g.swaps,ans:p.ans,real:open&&boss(g)?boss(g).ans:'',items:b&&g.phase==='grade'?others(g).filter(q=>q.ans).map(q=>({id:q.id,name:q.name,text:q.ans,got:q.got})):[],got:p.got,last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score'):null,note:g.phase==='over'?winner(g,'score'):''}},
  side:g=>g.phase==='over'?'':`Question ${g.turn+1} of ${g.turns.length}`,
  seat:(g,p)=>`<b>${p.score}</b>`,
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score'));
    const b=boss(g),q=esc(KNOW[g.q]);
    if(g.phase==='write')return `<p class="msg">${esc(b.name)} answers. Everyone else guesses.</p><p class="big quest">${q}</p>`;
    return `<p class="msg">${q}</p><p class="big reveal">${esc(b.ans)}</p><div class="finds ${others(g).length>4?'many':''}">${others(g).map(p=>`<div class="t${p.got===2?2:p.got===1?1:0}"><b>${esc(p.ans||'No guess')}</b><span>${esc(p.name)}${p.got===null?'':': '+GRADES[p.got][0]}</span><strong>${p.got===null?'?':'+'+p.got}</strong></div>`).join('')}</div>`;
  }
};

// ---------- Bluff ----------
GAMES.bluff={
  name:'Bluff',min:2,blurb:'Strange fact, or a big fat lie?',
  begin(g){inn(g).forEach(p=>p.score=0);turnsFor(g,perPlayer(g,4,2,1));nextTurn(g,g=>this.round(g))},
  round(g){g.q=deck('bluff',BLUFFS.length);g.truth=null;g.own=false;inn(g).forEach(p=>{p.call=null;p.got=0});go(g,'pick')},
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='pick'&&b&&m.t==='pick'&&[0,1,2].includes(m.k)){g.truth=m.k===0;g.own=m.k===2;go(g,'tell');return 'tick'}
    if(g.phase==='tell'&&!b&&m.t==='call'&&!p.yes){p.call=!!m.k;p.yes=true;return 'tick'}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  skip(g){if(g.phase==='tell'&&others(g).some(p=>p.yes))this.reveal(g);else if(g.phase!=='over')nextTurn(g,g=>this.round(g))},
  reveal(g){const b=boss(g);others(g).forEach(p=>{if(p.call===null)return;if(p.call===g.truth){p.got=1;p.score++}else{b.got++;b.score++}});go(g,'drum');g.until=NOW()+2400},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='tell'){const o=here(g).filter(p=>p!==boss(g));if(o.length&&o.every(p=>p.yes)){this.reveal(g);return 'play'}}
    if(g.phase==='drum'&&NOW()>g.until){const f=boss(g).got;go(g,'show');return f?'bad':'win'}
  },
  view(g,p){const b=boss(g)===p,f=BLUFFS[g.q],open=g.phase==='show';return {boss:b,who:(boss(g)||{}).name,topic:f[0],fact:b||open?f[1]:'',lie:b?f[2]:'',truth:b||open?g.truth:null,own:b?g.own:false,yes:p.yes,got:open?p.got:0,called:p.call!==null,last:g.turn>=g.turns.length-1,rows:g.phase==='over'?ranked(g,'score'):null,note:g.phase==='over'?winner(g,'score'):''}},
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,
  seat:(g,p)=>`<b>${g.phase==='drum'?p.score-p.got:p.score}</b>`,
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'score'),ranked(g,'score'));
    const b=boss(g),f=BLUFFS[g.q];
    return {pick:`<p class="msg">${esc(b.name)} has a fact about</p><p class="big">${esc(f[0])}</p><p class="msg">Will it be the truth?</p>`,
      tell:`<p class="msg">Listen to ${esc(b.name)}’s fact about</p><p class="big">${esc(f[0])}</p><p class="msg">Ask anything you like. Then vote: true or bluff?</p>`,
      drum:`<p class="big">That was…</p><div class="dots"><i></i><i></i><i></i></div>`,
      show:`<p class="stamp ${g.truth?'yes':''}">${g.truth?'True':'Bluff'}</p><p class="msg">${g.truth?'':'The truth: '}${esc(f[1])}</p><p class="msg soft">${b.got?`${esc(b.name)} fooled ${esc(others(g).filter(p=>p.call!==null&&p.call!==g.truth).map(p=>p.name).join(', '))}`:`Nobody fell for it`}</p>`}[g.phase];
  }
};

// ---------- Higher Stakes ----------
// Two rounds of four questions. There are four sizes of bet, and each can be used once a round.
// Round 1: see the question, then bet. Round 2: see only the four themes, and place all four bets up front.
const HANDS=4,THINK=45000,PLAN=90000,PAYDAY=100,BETS=[[.1,'10%'],[.25,'25%'],[.5,'Half'],[1,'All in']];
const stake=(p,k)=>Math.max(5,Math.round(p.bank*BETS[k][0]/5)*5);
/** A question nobody here has seen, from one theme or from any theme but these. */
function trivia(ok){
  let used=store.get('used-stakes')||[];const all=TRIVIA.map((_,i)=>i).filter(i=>ok(TRIVIA[i][0]));let left=all.filter(i=>!used.includes(i));
  if(!left.length){used=used.filter(i=>!all.includes(i));left=all}const i=pick(left);used.push(i);store.set('used-stakes',used);return i;
}
GAMES.stakes={
  name:'Higher Stakes',min:2,blurb:'Bet on your own trivia answers',counts:'bet',
  begin(g){g.half=1;g.round=0;inn(g).forEach(p=>{p.bank=100;p.spent=[];p.plan=[]});g.themes=[];this.ask(g)},
  ask(g){
    g.round++;if(g.half===1){g.q=trivia(c=>!g.themes.includes(c));g.themes.push(TRIVIA[g.q][0])}else g.q=g.qs[g.round-1];
    g.opts=shuffle(TRIVIA[g.q].slice(2));inn(g).forEach(p=>{p.pick=null;p.bet=g.half===2?p.plan[g.round-1]:null;p.got=0});go(g,'bet');g.until=NOW()+THINK},
  themesFor(g){
    g.half=2;g.round=0;g.qs=[];const seen=[...g.themes];g.themes=[];
    while(g.qs.length<HANDS){const q=trivia(c=>c!=='Random'&&!g.themes.includes(c)&&!seen.includes(c));g.qs.push(q);g.themes.push(TRIVIA[q][0])}
    inn(g).forEach(p=>{p.bank+=PAYDAY;p.spent=[];p.plan=[null,null,null,null]});go(g,'plan');g.until=NOW()+PLAN},
  fill(p){const left=[0,1,2,3].filter(k=>!p.plan.includes(k));p.plan=p.plan.map(k=>k===null?left.shift():k)},
  final:g=>g.half===2&&g.round>=HANDS,
  act(g,p,m){
    if(m.n!==g.n)return;
    if(g.phase==='plan'&&!p.yes){
      if(m.t==='plan'){const i=Math.floor(m.k/4),b=m.k%4;if(!(i>=0&&i<4&&b>=0))return;const was=p.plan.indexOf(b),old=p.plan[i];if(was===i){p.plan[i]=null;return}if(was>=0)p.plan[was]=old;p.plan[i]=b;return}
      if(m.t==='lock'&&p.plan.every(k=>k!==null)){p.yes=true;return 'tick'}
    }
    if(g.phase==='bet'&&!p.yes){
      if(m.t==='pick'&&g.opts[m.k]!==undefined){p.pick=m.k;return}
      if(g.half===1&&m.t==='bet'&&p.pick!==null&&BETS[m.k]&&!p.spent.includes(m.k)){p.bet=m.k;p.yes=true;return 'tick'}
      if(g.half===2&&m.t==='lock'&&p.pick!==null){p.yes=true;return 'tick'}
    }
    if(g.phase==='show'&&m.t==='next'){if(this.final(g)){go(g,'over');return 'win'}if(g.round>=HANDS){this.themesFor(g);return 'win'}this.ask(g);return 'tick'}
  },
  skip(g){if(g.phase==='bet')this.close(g);if(g.phase==='plan')this.plans(g)},
  plans(g){inn(g).forEach(p=>this.fill(p));this.ask(g)},
  // Running out of time still uses up a bet: the smallest one left
  close(g){inn(g).forEach(p=>{if(p.bet===null||p.bet===undefined)p.bet=[0,1,2,3].find(k=>!p.spent.includes(k))??0;p.spent.push(p.bet);const s=stake(p,p.bet);p.risk=s;p.got=p.pick===null?0:g.opts[p.pick]===TRIVIA[g.q][2]?s:-s});go(g,'lock');g.until=NOW()+4000},
  tick(g){
    if(g.phase==='plan'&&(allYes(g)||NOW()>g.until+500)){this.plans(g);return 'play'}
    if(g.phase==='bet'&&(allYes(g)||NOW()>g.until+500)){this.close(g);return 'play'}
    if(g.phase==='lock'&&NOW()>g.until){inn(g).forEach(p=>{p.bust=p.bank+p.got<10;p.bank=Math.max(10,p.bank+p.got)});const up=inn(g).some(p=>p.got>0);go(g,'show');return up?'win':'bad'}
  },
  view(g,p){const o=g.phase==='show',on=g.phase!=='plan';return {cat:on?TRIVIA[g.q][0]:'',q:on?TRIVIA[g.q][1]:'',opts:on?g.opts:[],pick:p.pick,yes:p.yes,bank:p.bank,half:g.half,bets:BETS.map((b,k)=>[b[1],stake(p,k),p.spent.includes(k)]),bet:p.bet,plan:p.plan,themes:g.half===2?g.themes:[],risk:p.risk,left:g.until-NOW(),got:o?p.got:null,bust:o&&p.bust,right:o?TRIVIA[g.q][2]:'',last:this.final(g),turn:g.half===1&&g.round>=HANDS,rows:g.phase==='over'?ranked(g,'bank',p=>'$'+p.bank):null,note:g.phase==='over'?winner(g,'bank'):''}},
  side:g=>g.phase==='over'?'':g.phase==='plan'?'Round 2':`Round ${g.half}, question ${g.round} of ${HANDS}`,
  seat:(g,p)=>`<b>$${p.bank}</b>`,
  tv(g){
    if(g.phase==='over')return overTv(g,winner(g,'bank'),ranked(g,'bank',p=>'$'+p.bank));
    if(g.phase==='plan')return `<p class="big">Round 2: bet first</p><p class="msg">Match each bet to a theme before you see the questions. Everyone gets an extra $${PAYDAY}.</p><div class="opts themes">${g.themes.map((t,i)=>`<div><b>${i+1}. ${esc(t)}</b></div>`).join('')}</div><p class="count" data-until="${g.until}"></p>`;
    const t=TRIVIA[g.q],show=g.phase==='show';
    const opts=`<div class="opts">${g.opts.map((o,i)=>`<div class="${show?(o===t[2]?'right':'wrong'):''}"><b>${esc(o)}</b>${show?`<span>${inn(g).filter(p=>p.pick===i).map(p=>`<i style="background:${color(g,p)}">${esc(p.name)}</i>`).join('')}</span>`:''}</div>`).join('')}</div>`;
    if(g.phase==='lock')return `<p class="big">The bets are in</p><div class="chips">${inn(g).map((p,i)=>`<div style="animation-delay:${i*.35}s"><i style="background:${color(g,p)}">$${p.pick===null?0:p.risk}</i>${esc(p.name)}${p.pick!==null&&p.bet===3?'<br><b>All in!</b>':''}</div>`).join('')}</div>`;
    return `<p class="msg soft">${esc(t[0])}</p><p class="big quest">${esc(t[1])}</p>${opts}${show?`<div class="names mid">${inn(g).map(p=>`<span>${esc(p.name)} ${p.got<0?'−$'+-p.got:'+$'+p.got}</span>`).join('')}</div>`:`<p class="count" data-until="${g.until}"></p>`}`;
  }
};

// ---------- Defuse It ----------
const WIRE={red:'#e5394a',blue:'#3f7df0',yellow:'#ffd23f',white:'#f5f5f5',green:'#37b26c'},WIRES=Object.keys(WIRE);
const nth=['1st','2nd','3rd','4th','5th','6th'],rnd=n=>Math.floor(Math.random()*n);
// Sixteen odd little symbols that are hard to put into words
const GLYPHS=['M10 38C10 14 38 14 38 30S16 40 22 26','M24 6v36M10 16h28M14 32h20','M8 24a16 16 0 1 0 32 0M24 8v18','M10 40L24 8l14 32M8 28c10 6 22-6 32 0','M12 10h24L12 38h24','M24 8a10 10 0 1 0 .1 0M24 28v14M16 36h16','M10 24a14 14 0 1 1 14 14M24 38v-14h12','M8 12c16 0 16 24 32 24M8 36c16 0 16-24 32-24','M12 40V20a12 12 0 0 1 24 0v20M24 20v20','M8 24h32M24 8a16 16 0 0 1 0 32a8 8 0 0 1 0-16','M14 8v32M14 12c26-8 26 20 0 14M22 28l14 12','M24 6l16 18-16 18L8 24zM24 16v16','M10 10c0 34 28 34 28 0M24 34v8M10 10h6M32 10h6','M24 24m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M8 24a16 10 0 0 1 32 0a16 10 0 0 1-32 0M14 8l4 6M34 8l-4 6','M12 36c-6-12 6-26 14-18s-4 16-8 10 10-16 20-8','M10 12h28M24 12v28M24 40c-8 0-12-6-12-12M24 40c8 0 12-6 12-12'];
const glyph=i=>`<svg viewBox="0 0 48 48"><path d="${GLYPHS[i]}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const WORDS=[['YOU','YOUR','YOU’RE'],['THERE','THEIR','THEY’RE'],['TO','TOO','TWO'],['RIGHT','WRITE','RITE'],['SITE','SIGHT','CITE'],['UH HUH','UH UH','UH OH'],['NO','KNOW','NOPE'],['C','SEE','SEA'],['BLANK','NOTHING','EMPTY'],['WAIT','WEIGHT','WHAT']];
const MODS={
  wires(){
    const w=Array.from({length:4+rnd(3)},()=>WIRES[rnd(5)]),num=c=>w.filter(x=>x===c).length;
    const rule=()=>{const c=WIRES[rnd(5)],d=pick(WIRES.filter(x=>x!==c)),spot=rnd(4),place=`the ${nth[spot]} wire`;
      return pick([
        {if:`there are no ${c} wires`,ok:num(c)===0,do:place,cut:spot},
        {if:`there is more than one ${c} wire`,ok:num(c)>1,do:`the last ${c} wire`,cut:w.lastIndexOf(c)},
        {if:`there is exactly one ${c} wire`,ok:num(c)===1,do:`that ${c} wire`,cut:w.indexOf(c)},
        {if:`the last wire is ${c}`,ok:w[w.length-1]===c,do:place,cut:spot},
        {if:`the first wire is ${c}`,ok:w[0]===c,do:'the last wire',cut:w.length-1},
        {if:`there are more ${c} wires than ${d} wires`,ok:num(c)>num(d),do:`the first ${c} wire`,cut:w.indexOf(c)}])};
    const rules=[];while(rules.length<4){const r=rule();if(!rules.some(x=>x.if===r.if))rules.push(r)}
    const last=rnd(4),hit=rules.find(r=>r.ok);
    return {see:{wires:w,cut:[]},key:hit?hit.cut:last,man:{rules:rules.map(r=>[r.if,r.do]),other:`the ${nth[last]} wire`}};
  },
  symbols(){
    for(;;){const cols=[0,1,2].map(()=>shuffle(GLYPHS.map((_,i)=>i)).slice(0,6)),c=rnd(3),four=shuffle(cols[c].slice()).slice(0,4);
      if(cols.filter(x=>four.every(s=>x.includes(s))).length===1)return {see:{keys:four,down:[]},key:cols[c].filter(s=>four.includes(s)),man:{cols}}}
  },
  button(){
    const cs=['red','blue','yellow'],ws=['PRESS','HOLD','STOP'],t=cs.map(()=>ws.map(()=>rnd(10))),c=rnd(3),w=rnd(3);
    return {see:{color:cs[c],word:ws[w]},key:t[c][w],man:{cs,ws,grid:t}};
  },
  words(){
    const all=shuffle(WORDS.slice()).slice(0,2).flat(),lists=all.map(()=>shuffle(all.slice()));
    const stage=()=>{const i=rnd(6);const b=shuffle(all.slice()).slice(0,4);return {show:all[i],btns:b,ans:lists[i].find(x=>b.includes(x))}};
    const a=stage(),b=stage();return {see:{show:a.show,btns:a.btns,step:1},key:[a.ans,b.ans],then:b,man:{all:all.map((x,i)=>[x,lists[i]])}};
  },
  switches(b){
    const last=+b.serial[5],first=+b.serial[2],col=pick(['red','blue','green','white']);
    const tests=[['the last digit of the serial number is even',last%2===0],['the first digit of the serial number is 5 or higher',first>=5],['there are 3 or more batteries',b.bat>=3],['the number of batteries is odd',b.bat%2===1],[`the sticker is ${col}`,b.sticker===col],['the last digit of the serial number is higher than the first digit',last>first]];
    const use=shuffle(tests).slice(0,4).map(([t,v])=>{const up=Math.random()<.5;return {t,up,ans:v===up}});
    const key=use.map(u=>u.ans);let on;do on=key.map(()=>Math.random()<.5);while(on.every((x,i)=>x===key[i]));
    return {see:{on},key,man:{rows:use.map((u,i)=>['ABCD'[i],u.up?'UP':'DOWN',u.t,u.up?'DOWN':'UP'])}};
  }
};
const BOMBS=[[['wires','symbols'],180],[['wires','button','switches'],180],[['symbols','words','button'],180],[['wires','switches','words','symbols'],210],[['wires','symbols','button','words','switches'],240]];
const caseSvg=(done,total,strikes)=>`<svg class="case" viewBox="0 0 600 70"><g>${Array.from({length:total},(_,i)=>`<circle cx="${300+(i-(total-1)/2)*62-120}" cy="35" r="19" fill="${i<done?'#3ddc84':'#2c3138'}" stroke="#0c0e11" stroke-width="5"/>`).join('')}</g><g>${[0,1,2].map(i=>`<path d="M${455+i*48} 18l32 34M${487+i*48} 18l-32 34" stroke="${i<strikes?'#ff3b4e':'#3a4048'}" stroke-width="10" stroke-linecap="round"/>`).join('')}</g></svg>`;
GAMES.defuse={
  name:'Defuse It',min:2,blurb:'One bomb, one manual, two phones',
  begin(g){g.wins=0;g.log=[];const o=shuffle(inn(g).map(p=>p.id));g.turns=BOMBS.map((_,i)=>o[i%o.length]);g.turn=-1;nextTurn(g,g=>this.build(g))},
  build(g){
    const b={serial:Array.from({length:2},()=>pick([...'BCDFGHJKLMNPRSTVWXZ'])).join('')+Array.from({length:4},()=>rnd(10)).join(''),bat:1+rnd(5),sticker:pick(['red','blue','green','white']),strikes:0};
    b.mods=BOMBS[g.turn][0].map(t=>({t,done:false,...MODS[t](b)}));g.bomb=b;go(g,'ready');
  },
  act(g,p,m){
    const b=g.bomb;
    if(g.phase==='ready'&&m.t==='go'&&m.n===g.n){go(g,'run');g.until=NOW()+BOMBS[g.turn][1]*1000;return 'tick'}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.build(g));return g.phase==='over'?'win':'tick'}
    if(g.phase!=='run'||m.t!=='bomb'||p!==boss(g)||m.n!==g.n)return;
    const x=b.mods[m.i],s=x&&x.see;if(!x||x.done)return;
    if(x.t==='wires'){if(!s.wires[m.k]||s.cut.includes(m.k))return;s.cut.push(m.k);return m.k===x.key?this.solved(g,x):this.strike(g)}
    if(x.t==='symbols'){if(!s.keys.includes(m.k)||s.down.includes(m.k))return;if(x.key[s.down.length]===m.k){s.down.push(m.k);return s.down.length===4?this.solved(g,x):'tick'}s.down=[];return this.strike(g)}
    if(x.t==='button'){const d=Math.ceil((g.until-NOW())/1000);return [d-1,d,d+1].some(v=>((v%10)+10)%10===x.key)?this.solved(g,x):this.strike(g)}
    if(x.t==='words'){if(s.btns[m.k]!==x.key[s.step-1])return this.strike(g);if(s.step===2)return this.solved(g,x);Object.assign(s,{show:x.then.show,btns:x.then.btns,step:2});return 'tick'}
    if(x.t==='switches'){if(m.k===9)return s.on.every((v,i)=>v===x.key[i])?this.solved(g,x):this.strike(g);if(s.on[m.k]!==undefined){s.on[m.k]=!s.on[m.k];return 'tick'}}
  },
  solved(g,x){x.done=true;if(g.bomb.mods.every(m=>m.done)){this.end(g,true);return 'win'}return 'good'},
  strike(g){g.bomb.strikes++;g.until-=15000;if(g.bomb.strikes>2||NOW()>=g.until){this.end(g,false);return 'boom'}return 'bad'},
  end(g,ok){g.ok=ok;g.left=Math.max(0,Math.ceil((g.until-NOW())/1000));if(ok)g.wins++;g.log.push(ok);go(g,'show')},
  skip(g){if(g.phase==='run')this.end(g,false);else if(g.phase==='ready')nextTurn(g,g=>this.build(g))},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.build(g));return 'tick'}
    if(g.phase==='run'){if(NOW()>g.until){this.end(g,false);return 'boom'}}
  },
  note:g=>`${g.wins} of ${BOMBS.length} bombs defused`,
  view(g,p){
    const b=g.bomb,me=boss(g)===p,run=g.phase==='run';
    return {boss:me,who:(boss(g)||{}).name,level:g.turn+1,mods:me&&run?b.mods.map(m=>({t:m.t,done:m.done,...m.see})):null,facts:me&&run?{serial:b.serial,bat:b.bat,sticker:b.sticker}:null,man:!me&&run?b.mods.map(m=>({t:m.t,...m.man})):null,ok:g.ok,strikes:b.strikes,last:g.turn>=BOMBS.length-1,note:g.phase==='over'?this.note(g):'',rows:null};
  },
  side:g=>g.phase==='over'?'':`Bomb ${g.turn+1} of ${BOMBS.length}`,
  seat:(g,p)=>g.phase==='over'?'':`<small>${boss(g)===p?'has the bomb':'has the manual'}</small>`,
  tv(g){
    const b=g.bomb,done=b.mods.filter(m=>m.done).length;
    if(g.phase==='over')return `<p class="big">${this.note(g)}</p><p class="msg">${['The kitchen will never be the same.','Well, one of them didn’t go off.','Not bad under pressure.','Solid work, partners.','So close to perfect.','A flawless record. Nerves of steel.'][g.wins]}</p>`;
    if(g.phase==='ready')return `<p class="big">${esc(boss(g).name)} has the bomb</p><p class="msg">Everyone else has the manual. Don’t look at each other’s phones. Just talk, fast.</p><p class="msg soft">${b.mods.length} parts to solve, ${clock(BOMBS[g.turn][1])} on the clock. Three strikes and it blows. Each strike costs 15 seconds.</p>`;
    if(g.phase==='run')return `<div class="bomb"><p class="led" data-left="${g.until}"></p>${caseSvg(done,b.mods.length,b.strikes)}</div>`;
    return g.ok?`<p class="big">Defused!</p><p class="msg">With ${clock(g.left)} to spare</p>`:`<div class="boom"><svg viewBox="-100 -100 200 200"><path d="${Array.from({length:28},(_,i)=>{const r=i%2?52:i%4?78:96,a=i*Math.PI/14;return (i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="#ff5a2b"/><path d="${Array.from({length:24},(_,i)=>{const r=i%2?34:58,a=i*Math.PI/12+.1;return (i?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('')}Z" fill="#ffd23f"/></svg><b>BOOM</b></div><p class="msg">${b.strikes>2?'Three strikes':'Out of time'}, with ${done} of ${b.mods.length} parts solved</p>`;
  }
};

// ---------- what phones show for these games ----------
function morePhone(v,local,{btn,wait,next,over,again}){
  const chosen=(on,x='')=>`class="alt ${on?'on':''}" ${x}`;
  const parts={
    wires:(m,i)=>`<h3>Wires</h3><div class="wires">${m.wires.map((c,k)=>`<button class="wire ${m.cut.includes(k)?'snip':''}" data-t="bomb" data-i="${i}" data-k="${k}" ${m.cut.includes(k)?'disabled':''} aria-label="Cut wire ${k+1}, ${c}"><i style="background:${WIRE[c]}"></i><span>${c}</span></button>`).join('')}</div>`,
    symbols:(m,i)=>`<h3>Symbols</h3><div class="keys">${m.keys.map((s,k)=>`<button class="key ${m.down.includes(s)?'lit':''}" data-t="bomb" data-i="${i}" data-k="${s}" ${m.down.includes(s)?'disabled':''} aria-label="Symbol ${k+1}">${glyph(s)}</button>`).join('')}</div>`,
    button:(m,i)=>`<h3>Button</h3><button class="bigbtn" style="background:${WIRE[m.color]};color:${m.color==='yellow'?'#111':'#fff'}" data-t="bomb" data-i="${i}" data-k="0">${m.word}</button>`,
    words:(m,i)=>`<h3>Word screen <small>${m.step} of 2</small></h3><p class="screen">${m.show}</p><div class="two">${m.btns.map((b,k)=>`<button class="alt" data-t="bomb" data-i="${i}" data-k="${k}">${b}</button>`).join('')}</div>`,
    switches:(m,i)=>`<h3>Switches</h3><div class="sw">${m.on.map((on,k)=>`<button class="${on?'up':''}" data-t="bomb" data-i="${i}" data-k="${k}" aria-label="Switch ${'ABCD'[k]}, ${on?'up':'down'}"><i></i><span>${'ABCD'[k]} ${on?'up':'down'}</span></button>`).join('')}</div>${btn('bomb','Test the switches',`class="alt" data-i="${i}" data-k="9"`)}`};
  const pages={
    wires:m=>`<h3>Wires</h3><p>Use the first rule that fits. Count from the top.</p><ol>${m.rules.map(([a,b])=>`<li>If ${a}, cut <b>${b}</b>.</li>`).join('')}<li>Otherwise, cut <b>${m.other}</b>.</li></ol>`,
    symbols:m=>`<h3>Symbols</h3><p>Find the one column that has all four of their symbols. Press them in that column’s order, top to bottom.</p><div class="cols">${m.cols.map(c=>`<div>${c.map(glyph).join('')}</div>`).join('')}</div>`,
    button:m=>`<h3>Button</h3><p>Find the button’s color and word. Press it when the <b>last digit</b> of the clock on the TV matches.</p><table><tr><th></th>${m.ws.map(w=>`<th>${w}</th>`).join('')}</tr>${m.cs.map((c,i)=>`<tr><th>${c}</th>${m.grid[i].map(d=>`<td>${d}</td>`).join('')}</tr>`).join('')}</table>`,
    words:m=>`<h3>Word screen</h3><p>Find the word on their screen. Read across its list. Press the first word that’s on one of their buttons. Do it twice.</p>${m.all.map(([w,l])=>`<div class="wl"><b>${w}</b><span>${l.join(', ')}</span></div>`).join('')}`,
    switches:m=>`<h3>Switches</h3><p>Ask about the label at the top of the bomb. Set all four, then test.</p><ul>${m.rows.map(([s,a,t,b])=>`<li><b>${s}</b> goes <b>${a}</b> if ${t}. If not, <b>${b}</b>.</li>`).join('')}</ul>`};
  return {
    know:{
      write:()=>v.yes?`<h2>${v.boss?'Answer’s in':'Guess is in'}</h2><p>${esc(v.ans)}</p>${wait('Waiting for the others')}`:`<p class="soft">${v.boss?'Answer honestly. Keep it secret.':`Guess what ${esc(v.who)} will say`}</p><h2>${esc(v.q)}</h2><div class="full"><input type="text" id="answer" aria-label="${v.boss?'Your answer':'Your guess'}" placeholder="${v.boss?'Your answer':'Your guess'}" maxlength="60" autocomplete="off">${btn('answer','Lock it in','data-send')}${v.boss&&v.swaps?btn('swap',`Different question (${v.swaps} left)`,'class="alt"'):''}</div>`,
      grade:()=>v.boss?`<h2>How’d they do?</h2><p>You said: <b>${esc(v.real)}</b></p><div class="full">${v.items.map(i=>`<div class="vote"><p><b>${esc(i.text)}</b> from ${esc(i.name)}</p><div class="three">${GRADES.map(([l,p],k)=>btn('grade',l,chosen(i.got===p,`data-id2="${esc(i.id)}" data-k="${k}"`))).join('')}</div></div>`).join('')}</div>`:`<h2>${esc(v.real)}</h2><p>You said: ${esc(v.ans||'nothing')}</p>${wait(esc(v.who)+' is judging')}`,
      show:()=>`<h2>${v.boss?'Now you know':v.got===2?'Nailed it, 2 points':v.got===1?'Close, 1 point':'Nope'}</h2><p>${esc(v.boss?v.real:v.who+' said: '+v.real)}</p>${next(v.last?'See the winner':'Next question')}`,over},
    bluff:{
      pick:()=>v.boss?`<p class="soft">Your topic: ${esc(v.topic)}</p><div class="full"><div class="vote"><p class="soft">The truth</p><p><b>${esc(v.fact)}</b></p>${btn('pick','Tell the truth','data-k="0"')}</div><div class="vote"><p class="soft">A lie, if you want one</p><p><b>${esc(v.lie)}</b></p>${btn('pick','Tell this lie','data-k="1"')}</div>${btn('pick','I’ll make up my own lie','class="alt" data-k="2"')}</div>`:`<h2>${esc(v.who)} is choosing</h2><p class="soft">You’re about to hear a fact about ${esc(v.topic)}. It might be a lie.</p>`,
      tell:()=>v.boss?`<p class="soft">${v.truth?'Tell the truth':v.own?'Make up your own lie':'Sell this lie'}. Say it out loud:</p><h2>${v.own?`Something false about ${esc(v.topic)}`:esc(v.truth?v.fact:v.lie)}</h2><p class="soft">They can ask you questions. Keep a straight face.</p>`:v.yes?`<h2>Vote’s in</h2>${wait('Watch the TV')}`:`<h2>Do you believe ${esc(v.who)}?</h2><div class="full">${btn('call','True','class="yes" data-k="1"')}${btn('call','Bluff','class="no" data-k="0"')}</div>`,
      drum:()=>'<h2>That was…</h2><p class="soft">Watch the TV</p>',
      show:()=>`<h2>${v.boss?(v.got?`You fooled ${v.got===1?'someone':v.got+' people'}`:'They saw right through you'):!v.called?'No vote this time':v.got?'Good call':'They got you'}</h2><p class="soft">It was ${v.truth?'true':'a bluff'}.</p><p>${esc(v.fact)}</p>${next(v.last?'See the winner':'Next round')}`,over},
    stakes:{
      plan:()=>v.yes?`<h2>Your bets are in</h2><div class="full">${v.themes.map((t,i)=>`<p>${esc(t)}: <b>${BETS[v.plan[i]][1]}</b></p>`).join('')}</div>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, $${v.bank} in the bank</p><h2 class="q">How well do you know these?</h2><p class="soft">Use each bet once. Save the big ones for your best themes.</p><div class="full">${v.themes.map((t,i)=>`<p><b>${i+1}. ${esc(t)}</b></p><div class="four">${BETS.map((b,k)=>btn('plan',b[1],`data-k="${i*4+k}" class="alt ${v.plan[i]===k?'on':v.plan.includes(k)?'taken':''}"`)).join('')}</div>`).join('')}${btn('lock',v.plan.includes(null)?'Give every theme a bet':'Lock in my bets',v.plan.includes(null)?'disabled':'')}</div>`,
      bet:()=>v.yes?`<h2>${v.half===2?'Answer’s in':'Bet’s in'}</h2><p>${esc(v.opts[v.pick])}</p>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, $${v.bank} in the bank</p><h2 class="q">${esc(v.q)}</h2><div class="full">${v.opts.map((o,k)=>btn('pick',esc(o),chosen(v.pick===k,`data-k="${k}"`))).join('')}${v.half===2?`<p class="soft">You bet ${v.bet===3?'everything':v.bet===2?'half':BETS[v.bet][1]} on ${esc(v.cat)}: $${v.bets[v.bet][1]}</p>${btn('lock',v.pick===null?'Pick an answer':'Lock it in',v.pick===null?'disabled':'')}`:`<p class="soft">${v.pick===null?'Pick an answer, then bet on it. You get each bet once.':'How sure are you? You get each bet once.'}</p><div class="four">${v.bets.map(([l,n,gone],k)=>btn('bet',`${l}<small>${gone?'Used':'$'+n}</small>`,`data-k="${k}" ${v.pick===null||gone?'disabled':''}`)).join('')}</div>`}</div>`,
      lock:()=>`<h2>${v.pick===null?'No bet this time':`$${v.risk} on ${esc(v.opts[v.pick])}`}</h2><p class="soft">Watch the TV</p>`,
      show:()=>`<h2>${v.got>0?`You won $${v.got}`:v.got<0?`You lost $${-v.got}`:'No bet, no change'}</h2><p>The answer: <b>${esc(v.right)}</b></p>${v.bust?'<p class="soft">Wiped out! Here’s $10 to get back in it.</p>':`<p class="soft">$${v.bank} in the bank</p>`}${next(v.last?'See the winner':v.turn?'On to round 2':'Next question')}`,over},
    defuse:{
      ready:()=>`<h2>${v.boss?'You have the bomb':'You have the manual'}</h2><p class="soft">${v.boss?'Describe what you see. The others will tell you what to do. Don’t show them your phone.':`${esc(v.who)} will describe the bomb. Find the right page and talk them through it. Don’t show them your phone.`}</p>${btn('go','Start the clock')}`,
      run:()=>v.boss?`<div class="full label"><span>Serial <b>${v.facts.serial}</b></span><span>Batteries <b>${v.facts.bat}</b></span><span>Sticker <b>${v.facts.sticker}</b></span></div>${v.mods.map((m,i)=>`<section class="${m.done?'done':''}">${m.done?`<h3>${{wires:'Wires',symbols:'Symbols',button:'Button',words:'Word screen',switches:'Switches'}[m.t]} <small>Solved</small></h3>`:parts[m.t](m,i)}</section>`).join('')}`:v.man.map(m=>`<section class="page">${pages[m.t](m)}</section>`).join(''),
      show:()=>`<h2>${v.ok?'Defused!':'Boom.'}</h2>${next(v.last?'See how you did':'Next bomb')}`,
      over:()=>`<h2>${esc(v.note)}</h2>${again()}`}
  };
}
