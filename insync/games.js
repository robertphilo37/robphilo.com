// Game rules. These run on the TV, which is the referee; phones only send taps and text.
// Each game: begin(g), act(g,p,m), tick(g), view(g,p) = what one phone is told, tv(g) = the TV's middle, side(g).
const AWAY=14000,NOW=()=>Date.now();
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const inn=g=>g.players.filter(p=>p.in);
const isHere=p=>NOW()-p.seen<AWAY;
const here=g=>inn(g).filter(isHere);
const count=g=>g.players.filter(isHere).length;
const captain=g=>(g.players.find(isHere)||{}).id;
const clearYes=g=>g.players.forEach(p=>p.yes=false);
const allYes=g=>{const h=here(g);return h.length>0&&h.every(p=>p.yes)};
const go=(g,ph)=>{g.phase=ph;g.n=(g.n||0)+1;g.at=NOW();clearYes(g)};
const byId=(g,id)=>g.players.find(p=>p.id===id);
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const COLORS=['#ff7a59','#ffd166','#5fd4c4','#c79bff','#8fd14f','#ff8fc0','#6db8ff','#ffffff'];
const color=(g,p)=>COLORS[inn(g).indexOf(p)%8];
// Prompts already used are remembered on the TV, so they don't repeat from one night to the next.
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
function deck(name,len){
  let used=store.get('used-'+name)||[];if(used.length>=len)used=[];
  const i=pick(Array.from({length:len},(_,i)=>i).filter(i=>!used.includes(i)));
  used.push(i);store.set('used-'+name,used);return i;
}
// Turn-taking, shared by On the Dial and Act My Age
function turnsFor(g,each){const o=shuffle(inn(g).map(p=>p.id));g.turns=[];for(let i=0;i<each;i++)g.turns.push(...o);g.turn=-1}
function nextTurn(g,start){
  do g.turn++;while(g.turn<g.turns.length&&!(byId(g,g.turns[g.turn])||{}).in);
  if(g.turn>=g.turns.length){go(g,'over');return}
  start(g);
}
const boss=g=>byId(g,g.turns[g.turn]);
const board=(g,rows)=>`<div class="board">${rows.map(r=>`<div><i style="background:${r.c}"></i><b>${esc(r.name)}</b><span>${esc(r.v)}</span></div>`).join('')}</div>`;

// ---------- In Sync ----------
const heart='<svg viewBox="0 0 24 24" fill="#ff7a59"><path d="M12 21C5 15 2 11.500 2 7.800 2 4.600 4.400 3 7 3c2 0 4 1.200 5 3 1-1.800 3-3 5-3 2.600 0 5 1.600 5 4.800C22 11.500 19 15 12 21z"/></svg>';
const star='<svg viewBox="0 0 24 24" fill="#ffd166"><path d="M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18l-6.500 3.700 1.400-7.400L1.500 9.200l7.300-.9z"/></svg>';
const pips=(n,svg,word)=>`<span class="pips" aria-label="${n} ${word}">${n?svg.repeat(n):'0 '+word}</span>`;
const REWARD={2:'stars',3:'lives',5:'stars',6:'lives',8:'stars',9:'lives'};
const sync={
  name:'In Sync',min:2,blurb:'Play your cards in order without talking',
  begin(g){const n=inn(g).length;Object.assign(g,{level:1,lives:Math.min(5,n),stars:1,top:{2:12,3:10,4:8,5:7,6:6}[n]||5});this.deal(g)},
  deal(g){const d=shuffle(Array.from({length:100},(_,i)=>i+1));inn(g).forEach(p=>p.hand=d.splice(0,g.level).sort((a,b)=>a-b));g.pile=[];g.out=[];g.msg='';go(g,'ready')},
  pause(g,ms){go(g,'pause');g.until=NOW()+ms},
  settle(g){
    if(g.lives<1)return go(g,'over');
    if(inn(g).some(p=>p.hand.length)){go(g,'play');g.out=[];g.msg='';return}
    if(g.level>=g.top){g.out=[];return go(g,'over')}
    const r=REWARD[g.level],cap=r==='stars'?3:5;g.msg='';
    if(r&&g[r]<cap){g[r]++;g.msg=r==='stars'?'You earned a star':'You earned a life'}
    g.out=[];go(g,'clear');g.until=NOW()+4000;
  },
  star(g){if(!allYes(g))return;g.stars--;g.out=inn(g).filter(p=>p.hand.length).map(p=>({n:p.hand.shift(),who:p.name})).sort((a,b)=>a.n-b.n);g.msg='Star used: everyone drops their lowest card';this.pause(g,4500)},
  act(g,p,m){
    if(m.t==='play'&&g.phase==='play'&&p.hand[0]===m.card){
      p.hand.shift();g.pile.push(m.card);
      const out=[];inn(g).forEach(q=>{while(q.hand.length&&q.hand[0]<m.card)out.push({n:q.hand.shift(),who:q.name})});
      if(out.length){g.lives--;g.out=out.sort((a,b)=>a.n-b.n);g.msg=`${p.name} played ${m.card} too soon`;this.pause(g,4500);return 'bad'}
      if(!inn(g).some(q=>q.hand.length)){this.settle(g);return 'win'}
      return 'play';
    }
    if(m.t==='ready'&&g.phase==='ready'){p.yes=true;return 'tick'}
    if(m.t==='star'&&g.phase==='play'&&g.stars>0){go(g,'vote');p.yes=true;g.msg=`${p.name} wants to use a star`;return 'tick'}
    if(m.t==='yes'&&g.phase==='vote'){p.yes=true;return 'tick'}
    if(m.t==='no'&&g.phase==='vote'){go(g,'play');g.msg=''}
  },
  tick(g){
    if(g.phase==='ready'&&allYes(g)){go(g,'play');return 'tick'}
    if(g.phase==='vote'&&allYes(g)){this.star(g);return 'tick'}
    if(g.phase==='pause'&&NOW()>g.until){this.settle(g);return g.phase==='clear'?'win':'tick'}
    if(g.phase==='clear'&&NOW()>g.until){g.level++;this.deal(g);return 'tick'}
  },
  dropped(g){if(g.phase==='play')this.settle(g)},
  view:(g,p)=>({hand:p.hand||[],yes:p.yes,level:g.level,top:g.top,lives:g.lives,stars:g.stars,pile:g.pile[g.pile.length-1]||0,msg:g.msg}),
  side:g=>`Level ${g.level} of ${g.top}<span class="stats">${pips(g.lives,heart,'lives')}${pips(g.stars,star,'stars')}</span>`,
  seat:(g,p)=>`<div class="backs">${'<i></i>'.repeat((p.hand||[]).length)}</div>`,
  bad:g=>g.phase==='pause'&&g.msg.includes('too soon'),
  tv(g){
    const pile=g.pile.slice(-4),tilt=[-7,5,-3,4,-5,6];
    const cards=pile.map((n,i)=>{const k=g.pile.length-pile.length+i,t=i===pile.length-1;return `<div class="card ${t?'new':''}" style="${t?'':`transform:rotate(${tilt[k%6]}deg);opacity:.75`}">${n}</div>`}).join('');
    const lost=g.out.length?`<div class="lost">${g.out.map(o=>`<div><div class="card">${o.n}</div>${esc(o.who)}</div>`).join('')}</div>`:'';
    return {ready:`<p class="big">Level ${g.level}</p><p class="msg">Look at your cards. Tap ready when you’re focused.</p>`,
      play:g.pile.length?`<div class="pile">${cards}</div>`:'<p class="big">Lowest card first</p>',
      vote:`<p class="big">Use a star?</p><p class="msg">${esc(g.msg)}. Everyone has to agree.</p>`,
      pause:`<p class="msg">${esc(g.msg)}</p>${lost}`,
      clear:`<p class="big">Level ${g.level} cleared</p><p class="msg">${esc(g.msg)}</p>`,
      over:g.lives>0?'<p class="big">You did it</p><p class="msg">Every level cleared, perfectly in sync.</p>':`<p class="big">Out of lives</p><p class="msg">You reached level ${g.level} of ${g.top}.</p>${lost}`}[g.phase];
  }
};

// ---------- On the Dial ----------
const SCALES=['Cold|Hot','Boring|Exciting','Cheap|Expensive','Quiet|Loud','Easy to spell|Hard to spell','Underrated|Overrated','Bad smell|Good smell','Snack|Meal','Useless superpower|Amazing superpower','Bad gift|Great gift','Easy job|Hard job','Not a sandwich|Definitely a sandwich','Bad pet|Great pet','Soft|Hard','Relaxing|Stressful','Kids’ movie|Grown-up movie','Messy food|Clean food','Smooth|Rough','Rare|Common','Slow|Fast','Forgettable|Unforgettable','Safe|Dangerous','Small talk|Too personal','Worst chore|Best chore','Needs no skill|Takes years to learn','Bad road trip snack|Perfect road trip snack','Old-fashioned|Futuristic','Weird|Normal','Not scary|Terrifying','Tastes bad|Tastes amazing','Acceptable at work|Only at home','Tiny|Enormous','Casual|Fancy','Bad first date|Perfect first date','Loved by kids|Loved by grandparents','Healthy|Unhealthy','Low effort|High effort','Terrible band name|Perfect band name','Happens every day|Once in a lifetime','Bad habit|Good habit','Better cold|Better hot','Sad song|Happy song','Boring vacation|Dream vacation','Hero|Villain','Dry|Wet','Lightweight|Heavy','Bad breakfast|Perfect breakfast','Guilty pleasure|Proud of it','A want|A need','Dad thing to say|Teenager thing to say','Lasts a second|Lasts forever','Easy to lose|Impossible to lose','Bad tattoo|Great tattoo','Would not survive in the wild|Would thrive in the wild','Bad idea at 2 a.m.|Great idea at 2 a.m.','Unlucky|Lucky','Round|Pointy','Not a sport|Definitely a sport','Inside voice|Outside voice','Summer|Winter','Bad theme park ride|Great theme park ride','Easy to assemble|Impossible to assemble','Plain|Spicy','Would return it|Would keep it forever','Not worth waiting in line for|Worth a two-hour line'];
const bandScore=d=>d<=4?4:d<=9?3:d<=15?2:0;
// The dial: 0 is far left, 100 far right.
const at=(v,r)=>{const a=Math.PI*(1-v/100);return [250+r*Math.cos(a),240-r*Math.sin(a)].map(x=>x.toFixed(1))};
const wedge=(a,b,r,f)=>{a=Math.max(0,a);b=Math.min(100,b);return `<path d="M250 240L${at(a,r)}A${r} ${r} 0 0 1 ${at(b,r)}Z" fill="${f}"/>`};
function dialSvg({target=null,needles=[],cover=false}){
  const ticks=Array.from({length:21},(_,i)=>{const v=i*5;return `<path d="M${at(v,206)}L${at(v,i%5?198:190)}" stroke="#123f49" stroke-width="${i%5?2:4}" opacity=".5"/>`}).join('');
  return `<svg class="dial" viewBox="0 0 500 246" role="img" aria-label="Dial"><path d="M18 240A232 232 0 0 1 482 240Z" fill="#062b33"/><path d="M38 240A212 212 0 0 1 462 240Z" fill="${cover?'#2b8c94':'#fff3e4'}"/>
  ${target===null?'':wedge(target-15,target+15,212,'#ffd166')+wedge(target-9,target+9,212,'#ff9f5a')+wedge(target-4,target+4,212,'#f0503f')+[[-12,2],[-6.500,3],[0,4],[6.500,3],[12,2]].filter(([o])=>target+o>1&&target+o<99).map(([o,n])=>{const [x,y]=at(target+o,176);return `<text x="${x}" y="${+y+7}" text-anchor="middle" font-size="20" font-weight="700" fill="#3a1035">${n}</text>`}).join('')}
  ${ticks}${needles.map(n=>`<g class="needle"${n.live?' data-needle':''} style="transform:rotate(${(n.v*1.8-90).toFixed(1)}deg)"><path d="M245 240L248 ${n.live?48:62}h4L255 240Z" fill="${n.c}" stroke="#062b33" stroke-width="1.500"/><circle cx="250" cy="${n.live?48:62}" r="9" fill="${n.c}" stroke="#062b33" stroke-width="2.500"/></g>`).join('')}
  <path d="M224 240a26 26 0 0 1 52 0z" fill="#ff7a59"/></svg>`;
}
const dial={
  name:'On the Dial',min:2,blurb:'Give a clue, find the hidden spot on the scale',
  begin(g){const n=inn(g).length;g.team=0;g.shown=0;inn(g).forEach(p=>p.score=0);turnsFor(g,n<3?3:n<5?2:1);nextTurn(g,g=>this.round(g))},
  round(g){g.scale=deck('dial',SCALES.length);g.target=3+Math.floor(Math.random()*95);g.clue='';g.swapped=false;inn(g).forEach(p=>{p.v=null;p.got=null});go(g,'clue')},
  guessers:g=>inn(g).filter(p=>p!==boss(g)),
  act(g,p,m){
    const b=boss(g)===p;
    if(g.phase==='clue'&&b&&m.t==='clue'){const c=String(m.val||'').trim().slice(0,40);if(c){g.clue=c;go(g,'aim');return 'tick'}}
    if(g.phase==='clue'&&b&&m.t==='swap'&&!g.swapped){g.scale=deck('dial',SCALES.length);g.swapped=true;g.n++;return 'tick'}
    if(g.phase==='aim'&&!b&&m.t==='aim'&&Number.isFinite(m.val)){p.v=Math.max(0,Math.min(100,Math.round(m.val)));p.yes=true;return 'tick'}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
  },
  skip(g){if(g.phase==='aim'&&this.guessers(g).some(p=>p.v!==null))this.reveal(g);else if(g.phase!=='over')nextTurn(g,g=>this.round(g))},
  reveal(g){
    const q=this.guessers(g).filter(p=>p.v!==null);let s=0;
    q.forEach(p=>{p.got=bandScore(Math.abs(p.v-g.target));p.score+=p.got;s+=p.got});
    const b=boss(g);b.got=q.length?Math.round(s/q.length):0;b.score+=b.got;
    if(inn(g).length<3){g.team+=s;g.shown++}
    go(g,'show');return s?'win':'bad';
  },
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='aim'){const q=here(g).filter(p=>p!==boss(g));if(q.length&&q.every(p=>p.yes))return this.reveal(g)}
  },
  view(g,p){const b=boss(g)===p,[l,r]=SCALES[g.scale].split('|');return {boss:b,who:(boss(g)||{}).name,l,r,clue:g.clue,swapped:g.swapped,yes:p.yes,c:color(g,p),got:p.got,mine:g.phase==='show'?p.v:null,target:b||g.phase==='show'?g.target:null,rows:g.phase==='over'?this.rows(g):null,note:g.phase==='over'?this.note(g):''}},
  rows:g=>inn(g).length<3?null:inn(g).slice().sort((a,b)=>b.score-a.score).map(p=>({name:p.name,v:p.score,c:color(g,p)})),
  note(g){if(inn(g).length<3){const f=g.shown?g.team/(g.shown*4):0;return `${g.team} of ${g.shown*4} points. ${f>.8?'You two share a brain.':f>.55?'Very much on the same page.':f>.3?'Getting there.':'Opposites attract.'}`}return `${this.rows(g)[0].name} wins`},
  side:g=>g.phase==='over'?'':`Clue ${g.turn+1} of ${g.turns.length}`,
  seat:(g,p)=>inn(g).length<3?'':`<b>${p.score}</b>${g.phase==='show'&&p.got!==null?` <em>+${p.got}</em>`:''}`,
  tv(g){
    if(g.phase==='over')return `<p class="big">${esc(this.note(g))}</p>${this.rows(g)?board(g,this.rows(g)):''}`;
    const [l,r]=SCALES[g.scale].split('|'),b=boss(g),show=g.phase==='show';
    const needles=show?this.guessers(g).filter(p=>p.v!==null).map(p=>({v:p.v,c:color(g,p)})):[];
    return `<div class="dialbox"><p class="msg clue">${g.phase==='clue'?`${esc(b.name)} is thinking of a clue`:`“${esc(g.clue)}”`}</p>${dialSvg({target:show?g.target:null,needles,cover:!show})}<div class="ends"><b>${esc(l)}</b><b>${esc(r)}</b></div>${show&&inn(g).length<3?`<p class="msg">${g.team} of ${g.shown*4} points so far</p>`:''}</div>`;
  }
};

// ---------- Rare Find ----------
const TIERS=[['Everyone says that',10],['Familiar',30],['Uncommon',50],['Rare',75],['One of a kind',100]],OFFLIST=['Off the list',85];
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[’'`.]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(the|a|an) /,'');
const single=s=>s.replace(/ies$/,'y').replace(/([^s])s$/,'$1');
function dist(a,b){let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let d=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,d+(a[i-1]===b[j-1]?0:1));d=t}}return r[b.length]}
/** Finds an answer on a prompt's list, forgiving plurals and small typos. */
function lookup(prompt,text){
  const n=norm(text);if(!n)return null;const all=[];
  prompt.t.forEach((line,tier)=>line.split(',').forEach(a=>{const forms=a.split('/');forms.forEach(f=>all.push({k:norm(f),tier,name:forms[0]}))}));
  let hit=all.find(x=>x.k===n)||all.find(x=>single(x.k)===single(n))||all.find(x=>x.k.replace(/ /g,'')===n.replace(/ /g,''));
  if(hit)return hit;
  let best=null,bd=99,tie=false;const max=n.length>=9?2:n.length>=5?1:0;
  all.forEach(x=>{if(Math.abs(x.k.length-n.length)>max+2)return;const d=Math.min(dist(x.k,n),dist(single(x.k),single(n)));if(d<=max&&d<bd){bd=d;best=x;tie=false}else if(d===bd&&best&&x.name!==best.name)tie=true});
  return tie?null:best;
}
const ASK=30000,ROUNDS=7;
const rare={
  name:'Rare Find',min:2,blurb:'Name something nobody else would think of',
  begin(g){g.round=0;inn(g).forEach(p=>p.score=0);this.ask(g)},
  ask(g){g.round++;g.q=deck('rare',RARE.length);inn(g).forEach(p=>{p.ans='';p.res=null;p.votes={}});go(g,'ask');g.until=NOW()+ASK},
  act(g,p,m){
    if(g.phase==='ask'&&(m.t==='answer'||m.t==='draft')&&m.n===g.n&&!p.yes){p.ans=String(m.val||'').trim().slice(0,40);if(m.t==='answer'&&p.ans){p.yes=true;return 'tick'}return}
    if(g.phase==='judge'&&m.t==='vote'&&byId(g,m.id2)&&m.id2!==p.id){p.votes[m.id2]=!!m.ok;return 'tick'}
    if(g.phase==='show'&&m.t==='next'&&m.n===g.n){if(g.round>=ROUNDS){go(g,'over');return 'win'}this.ask(g);return 'tick'}
  },
  skip(g){if(g.phase==='ask')this.check(g);else if(g.phase==='judge')this.score(g)},
  check(g){
    const P=RARE[g.q];
    inn(g).forEach(p=>{const h=lookup(P,p.ans);p.res=!p.ans?null:h?{key:h.name,tier:h.tier}:{key:norm(p.ans),tier:-1}});
    if(inn(g).some(p=>p.res&&p.res.tier<0)&&here(g).length>1){go(g,'judge');g.until=NOW()+45000}else this.score(g);
  },
  pending:g=>inn(g).filter(p=>p.res&&p.res.tier<0),
  score(g){
    const say={};inn(g).forEach(p=>{if(p.res)say[p.res.key]=(say[p.res.key]||0)+1});
    this.pending(g).forEach(p=>{const v=inn(g).filter(q=>q!==p&&p.id in q.votes).map(q=>q.votes[p.id]);const y=v.filter(x=>x).length;p.res.ok=v.length>0&&y*2>=v.length});
    inn(g).forEach(p=>{p.got=0;if(!p.res){p.label='No answer';return}
      const off=p.res.tier<0;if(off&&!p.res.ok){p.label='Didn’t count';return}
      const [l,pts]=off?OFFLIST:TIERS[p.res.tier],twin=say[p.res.key]>1;p.got=twin?Math.round(pts/2):pts;p.label=twin?l+', but shared':l;p.score+=p.got});
    const P=RARE[g.q],used=new Set(inn(g).map(p=>p.res&&p.res.key));
    g.missed=shuffle(P.t[4].split(',').map(a=>a.split('/')[0]).filter(a=>!used.has(a))).slice(0,4);go(g,'show');
  },
  tick(g){
    if(g.phase==='ask'&&(allYes(g)||NOW()>g.until+700)){this.check(g);return 'tick'}
    if(g.phase==='judge'){const w=this.pending(g);if(NOW()>g.until||here(g).every(p=>w.every(q=>q===p||q.id in p.votes))){this.score(g);return 'win'}}
  },
  view(g,p){return {q:RARE[g.q].q,yes:p.yes,left:g.until-NOW(),ans:g.phase==='ask'&&!p.yes?'':p.ans,items:g.phase==='judge'?this.pending(g).filter(q=>q!==p).map(q=>({id:q.id,name:q.name,text:q.ans,vote:p.votes[q.id]})):[],got:p.got,label:p.label,last:g.round>=ROUNDS,rows:g.phase==='over'?this.rows(g):null,note:g.phase==='over'?this.note(g):''}},
  rows:g=>inn(g).slice().sort((a,b)=>b.score-a.score).map(p=>({name:p.name,v:p.score,c:color(g,p)})),
  note(g){const r=this.rows(g);return r[1]&&r[0].v===r[1].v?'It’s a tie':r[0].name+' wins'},
  side:g=>`Question ${g.round} of ${ROUNDS}`,
  seat:(g,p)=>`<b>${p.score}</b>`,
  tv(g){
    const q=esc(RARE[g.q].q);
    if(g.phase==='ask')return `<p class="big">${q}</p><p class="msg">The rarer, the better. A shared answer is worth half.</p><p class="huge" data-until="${g.until}"></p>`;
    if(g.phase==='judge')return `<p class="big">Does it count?</p><p class="msg">${q}. Vote on your phones.</p><div class="names mid">${this.pending(g).map(p=>`<span>${esc(p.ans)}</span>`).join('')}</div>`;
    if(g.phase==='over')return `<p class="big">${esc(this.note(g))}</p>${board(g,this.rows(g))}`;
    return `<p class="msg">${q}</p><div class="finds">${inn(g).slice().sort((a,b)=>b.got-a.got).map(p=>`<div class="t${p.got>=75?2:p.got>=30?1:0}"><b>${esc(p.ans||'—')}</b><span>${esc(p.name)}: ${esc(p.label)}</span><strong>${p.got}</strong></div>`).join('')}</div><p class="soft">Nobody said: ${g.missed.map(esc).join(', ')}</p>`;
  }
};

// ---------- Act My Age ----------
const CAP=180,IDEAS=['Would I be retired?','Could I drive a car?','Would I be in school?','Would I need a babysitter?','Could I be president?','Would I have grandkids?','Would I be learning to walk?','Would I get the senior discount?','Could I have a job?','Would I be going to prom?','Would I remember the moon landing?','Would I need help blowing out the candles?','Could I rent a car?','Would I complain about my back?','Would I be paying for college?','Would I still get carded?','Would I believe in Santa?','Would I be on Medicare?','Would I be having a midlife crisis?','Could I ride a roller coaster?'];
const age={
  name:'Act My Age',min:2,blurb:'Ask yes-or-no questions to guess the secret age, fast',
  begin(g){const n=inn(g).length;g.results=[];turnsFor(g,n<3?3:n<5?2:1);nextTurn(g,g=>this.round(g))},
  round(g){g.num=Math.floor(Math.random()*101);g.ideas=shuffle(IDEAS.slice()).slice(0,3);g.secs=0;go(g,'peek')},
  act(g,p,m){
    const b=boss(g)===p,two=inn(g).length<3;
    if(m.t==='next'&&g.phase==='show'&&m.n===g.n){nextTurn(g,g=>this.round(g));return g.phase==='over'?'win':'tick'}
    if(!b||m.n!==g.n)return;
    if(m.t==='go'&&g.phase==='peek'){go(g,'run');g.started=NOW();return 'tick'}
    if(m.t==='stop'&&g.phase==='run'){g.secs=Math.max(1,(NOW()-g.started)/1000);if(two)this.won(g,inn(g).find(q=>q!==p));else go(g,'who');return 'win'}
    if(m.t==='giveup'&&g.phase==='run'){this.lost(g);return 'bad'}
    if(m.t==='who'&&g.phase==='who'&&byId(g,m.id2)&&m.id2!==p.id){this.won(g,byId(g,m.id2));return 'tick'}
    if(m.t==='resume'&&(g.phase==='who'||(g.phase==='show'&&g.results[g.results.length-1].id))){if(g.phase==='show')g.results.pop();go(g,'run');g.started=NOW()-g.secs*1000;return 'tick'}
  },
  won(g,q){g.results.push({id:q.id,secs:g.secs,num:g.num});go(g,'show')},
  lost(g){const two=inn(g).length<3,q=inn(g).find(q=>q!==boss(g));g.secs=CAP;g.results.push({id:null,miss:two&&q?q.id:null,secs:CAP,num:g.num});go(g,'show')},
  skip(g){if(g.phase!=='over')nextTurn(g,g=>this.round(g))},
  tick(g){
    if(g.phase==='over')return;
    if(!boss(g)){nextTurn(g,g=>this.round(g));return 'tick'}
    if(g.phase==='run'&&NOW()-g.started>CAP*1000){this.lost(g);return 'bad'}
  },
  tally(g){return inn(g).map(p=>{const w=g.results.filter(r=>r.id===p.id),all=g.results.filter(r=>r.id===p.id||r.miss===p.id);return {p,wins:w.length,best:w.length?Math.min(...w.map(r=>r.secs)):Infinity,total:all.reduce((s,r)=>s+r.secs,0),n:all.length}})},
  rows(g){const two=inn(g).length<3,t=this.tally(g);t.sort((a,b)=>two?(a.n?a.total/a.n:1e9)-(b.n?b.total/b.n:1e9):b.wins-a.wins||a.best-b.best);
    return t.map(x=>({name:x.p.name,c:color(g,x.p),v:two?(x.n?clock(x.total)+' total':'No turns'):`${x.wins} right${x.wins?', best '+clock(x.best):''}`}))},
  note(g){return this.rows(g)[0].name+' wins'},
  view(g,p){const b=boss(g)===p;return {boss:b,who:(boss(g)||{}).name,num:b||g.phase==='show'?g.num:null,others:b?inn(g).filter(q=>q!==p).map(q=>({id:q.id,name:q.name})):[],got:g.phase==='show'?!!g.results[g.results.length-1].id:null,time:clock(g.secs||0),last:g.turn>=g.turns.length-1,rows:g.phase==='over'?this.rows(g):null,note:g.phase==='over'?this.note(g):''}},
  side:g=>g.phase==='over'?'':`Round ${g.turn+1} of ${g.turns.length}`,
  seat(g,p){const x=this.tally(g).find(x=>x.p===p),two=inn(g).length<3;return `<b>${two?(x.n?clock(x.total):'0:00'):x.wins}</b>`},
  tv(g){
    if(g.phase==='over')return `<p class="big">${esc(this.note(g))}</p>${board(g,this.rows(g))}`;
    const b=boss(g),r=g.results[g.results.length-1];
    return {peek:`<p class="big">${esc(b.name)} has a secret age</p><p class="msg">Ask yes-or-no questions until you can name the exact number, 0 to 100. The clock starts when ${esc(b.name)} says go.</p>`,
      run:`<p class="huge clock" data-since="${g.started}"></p><p class="msg">Try asking: ${g.ideas.map(esc).join(' ')}</p>`,
      who:`<p class="huge clock">${clock(g.secs)}</p><p class="msg">${esc(b.name)} is picking who got it</p>`,
      show:g.phase==='show'?`<p class="huge">${g.num}</p><p class="msg">${r.id?`${esc((byId(g,r.id)||{name:'Someone'}).name)} got it in ${clock(r.secs)}`:'Out of time. Nobody got it.'}</p>`:''}[g.phase];
  }
};
const GAMES={sync,dial,rare,age};
if(typeof module!=='undefined')module.exports={GAMES,lookup,norm,RARE:typeof RARE==='undefined'?null:RARE};
