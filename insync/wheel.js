// Spin & Solve: spin for a value, guess letters, buy vowels, solve the puzzle.
const PUZZLES=[
...['A piece of cake','Better late than never','Break a leg','Actions speak louder than words','Don’t judge a book by its cover','The early bird catches the worm','When pigs fly','Hold your horses','Curiosity killed the cat','A penny for your thoughts','Barking up the wrong tree','Let the cat out of the bag','Once in a blue moon','Practice makes perfect','The best of both worlds','You can’t have your cake and eat it too','Back to the drawing board','Easier said than done','Two peas in a pod','Kill two birds with one stone','It takes two to tango','Speak of the devil','Under the weather','Beating around the bush','Cat got your tongue','Look before you leap','Home sweet home','Money doesn’t grow on trees','Bite off more than you can chew','A blessing in disguise'].map(p=>['Phrase',p]),
...['Chicken and waffles','Peanut butter and jelly sandwich','Hot fudge sundae','Fried green tomatoes','Shrimp and grits','Strawberry cheesecake','Chips and guacamole','Buttered popcorn','Grilled cheese and tomato soup','Freshly squeezed lemonade','Blueberry pancakes','Spaghetti and meatballs','Sausage biscuit with gravy','Chocolate chip cookie dough','Warm peach cobbler','Sweet potato fries','Breakfast burrito','Pepperoni pizza','Iced caramel latte','Buffalo wings and ranch'].map(p=>['Food and drink',p]),
...['The Grand Canyon','Niagara Falls','Times Square','The Great Wall of China','Yellowstone National Park','Myrtle Beach','The Great Smoky Mountains','Buckingham Palace','The Florida Keys','Central Park','Downtown Atlanta','New Orleans','The Golden Gate Bridge','The Leaning Tower of Pisa','Cape Cod'].map(p=>['Place',p]),
...['Walking the dog','Roasting marshmallows','Watching my favorite show','Building a snowman','Folding the laundry','Planning a surprise party','Riding a roller coaster','Baking chocolate chip cookies','Wrapping birthday presents','Taking a quick power nap','Looking for my car keys','Jumping to conclusions','Mowing the lawn','Making homemade ice cream','Changing a diaper','Playing hide and seek','Waiting for the plumber','Rearranging the furniture'].map(p=>['What are you doing?',p]),
...['Wool socks','Leftover pizza','Bobby pins','Jumper cables','Crumpled wrapping paper','Expired coupons','A junk drawer full of batteries','Squeaky dog toys','Mismatched coffee mugs','Dusty picture frames','Holiday decorations','A cozy fleece blanket','Bunk beds','A cuckoo clock','Refrigerator magnets'].map(p=>['Around the house',p]),
...['The Wizard of Oz','Raiders of the Lost Ark','Beauty and the Beast','Honey, I Shrunk the Kids','The Princess Bride','Mrs. Doubtfire','Finding Nemo','Jurassic Park','Miracle on 34th Street','Top Gun','The Karate Kid','Night at the Museum'].filter(p=>!/\d/.test(p)).map(p=>['Movie title',p]),
...['Hot dog days of summer','French toast of the town','Ice cream of the crop','Jump rope swing','Birthday party animal','Apple pie chart','Rocking chair lift','Swimming pool table','Couch potato salad','Teddy bear hug','Fishing pole vault','Rain check engine light'].map(p=>['Before and after',p]),
...['Family reunion','High school graduation','Backyard barbecue','Fourth of July fireworks','Wedding reception','Baby shower','Friday night football','Black Friday sale','Neighborhood yard sale','Mother’s Day brunch'].map(p=>['Event',p]),
...['Hidden talents','Funny memes','Inside jokes','Rainbow sprinkles','Baby giraffes','Fuzzy slippers','Lightning bugs','Paper airplanes','Traffic cones','Bubble wrap'].map(p=>['Things',p])
];
const BONUS=[['Thing','Bumpy hayride'],['Phrase','Good vibes only'],['Thing','Fluffy white cloud'],['Food and drink','Mac and cheese'],['Thing','Jigsaw puzzle'],['Phrase','Why not both'],['Place','Cozy cabin'],['Thing','Whoopee cushion'],['What are you doing?','Chopping wood'],['Food and drink','Cup of hot cocoa'],['Phrase','Happy as a clam'],['Thing','Pocket watch'],['Place','Hockey arena'],['What are you doing?','Giving a high five'],['Phrase','Mind your own business'],['Food and drink','Pumpkin pie'],['Thing','Magic wand'],['Phrase','Oh my goodness'],['Around the house','Humming fridge'],['Thing','Bubble bath']];
const WEDGE=[500,900,700,300,800,550,400,'BUST',600,350,1000,450,'SKIP',650,300,2500,500,'BUST',850,400,750,600,300,950],WCOL=['#ff5f7e','#ffd166','#4cc9f0','#8fd14f','#c79bff','#ff9f45','#2ec4b6','#ff8fc0'];
const VOWEL='AEIOU',CONS='BCDFGHJKLMNPQRSTVWXYZ',VCOST=250,ROUNDS4=4,isL=c=>/[A-Z]/.test(c);
/** Breaks a phrase into at most four rows of twelve, as evenly as it can. */
function rowsOf(text){
  const w=text.toUpperCase().replace(/’/g,"'").split(' ');let best=null;
  for(let max=12;max>=4;max--){const r=[''];w.forEach(x=>{const l=r[r.length-1];if(!l)r[r.length-1]=x;else if((l+' '+x).length<=max)r[r.length-1]+=' '+x;else r.push(x)});if(r.length>4||r.some(l=>l.length>12))continue;if(!best||r.length===best.length)best=r;else if(best.length===1&&best[0].length<=12)break}
  return best||[];
}
const PB=g=>g.bonus?BONUS[g.pz]:PUZZLES[g.pz],flat=g=>rowsOf(PB(g)[1]).join('|');
const pboard=(rows,open,hot,cls='')=>{let i=0;return `<div class="pb ${cls}">${rows.map(r=>{const h=`<div>${[...r].map(c=>{const k=i++;return c===' '?'<s></s>':`<i class="${!isL(c)||open.includes(k)?'up':''} ${hot&&hot===c&&open.includes(k)?'hot':''}">${!isL(c)||open.includes(k)?c:''}</i>`}).join('')}</div>`;i++;return h}).join('')}</div>`};
const wheelSvg=(()=>{const n=WEDGE.length,a=2*Math.PI/n,p=(r,t)=>`${(50+r*Math.sin(t)).toFixed(2)} ${(50-r*Math.cos(t)).toFixed(2)}`;
  return m=>`<svg viewBox="0 0 100 100">${WEDGE.map((w,i)=>{const t=i*a,big=typeof w==='string',txt=big?w:'$'+w*m;return `<path d="M50 50L${p(49,t-a/2)}A49 49 0 0 1 ${p(49,t+a/2)}z" fill="${w==='BUST'?'#17131f':w==='SKIP'?'#fff':w===2500?'#ffe45c':WCOL[i%8]}" stroke="#fff6" stroke-width=".3"/><text transform="rotate(${i*360/n} 50 50) translate(50 7) rotate(90)" dominant-baseline="central" font-size="${big?4.6:5}" font-weight="700" fill="${w==='BUST'?'#fff':'#1a1226'}">${txt}</text>`}).join('')}<circle cx="50" cy="50" r="13" fill="#2a1150" stroke="#ffd166" stroke-width="1.5"/><path d="M50 42l2.400 5.200 5.600.6-4.200 3.800 1.200 5.600-5-2.900-5 2.900 1.200-5.600-4.200-3.800 5.600-.6z" fill="#ffd166"/></svg>`})();
GAMES.spin={
  name:'Spin & Solve',min:2,blurb:'Spin the wheel, solve the puzzle',counts:'solve',
  begin(g){inn(g).forEach(p=>{p.total=0;p.pot=0});g.ord=shuffle(inn(g).map(p=>p.id));g.round=0;g.bonus=false;g.ang=0;g.from=0;this.toss(g)},
  load(g){g.pz=g.bonus?deck('spinbonus',BONUS.length):deck('spin',PUZZLES.length);g.open=[];g.used='';g.hot='';g.msg='';g.typed='';inn(g).forEach(p=>p.pot=0)},
  spots:g=>[...flat(g)].map((c,i)=>isL(c)?i:-1).filter(i=>i>=0),
  left(g,set){const f=flat(g);return [...set].some(c=>f.includes(c)&&!g.used.includes(c))},
  toss(g){this.load(g);g.order=shuffle(this.spots(g));g.out=[];go(g,'toss');g.until=NOW()+3500},
  cur:g=>byId(g,g.cp),
  start(g){g.round++;this.load(g);g.first=((g.first??-1)+1)%g.ord.length;if(g.round===1&&g.lead&&g.ord.includes(g.lead))g.first=g.ord.indexOf(g.lead);g.cp=g.ord[g.first];if(!byId(g,g.cp)||!isHere(byId(g,g.cp)))this.pass(g,true);this.turn(g)},
  /** Moves to the next person who's still here. */
  pass(g,quiet){let i=g.ord.indexOf(g.cp);for(let k=0;k<g.ord.length;k++){i=(i+1)%g.ord.length;const p=byId(g,g.ord[i]);if(p&&p.in&&isHere(p)){g.cp=p.id;break}}},
  mark(g){const p=this.cur(g);if(p)p.yes=true},
  turn(g){g.hot='';go(g,'turn');g.until=NOW()+45000;this.mark(g)},
  say(g,msg,ms){g.msg=msg;go(g,'note');g.until=NOW()+(ms||2200);this.mark(g)},
  times:g=>g.round>=ROUNDS4?2:1,
  letter(g,c){const f=flat(g),at=[...f].map((x,i)=>x===c?i:-1).filter(i=>i>=0);g.used+=c;g.open.push(...at);g.hot=c;return at.length},
  right(g,p,text){const a=norm(PB(g)[1]).replace(/ /g,''),b=norm(text).replace(/ /g,'');return !!b&&(a===b||a.length>=10&&apart(a,b)<=1)},
  finish(g,p){g.open=this.spots(g);g.hot='';if(p){const win=Math.max(p.pot,500*this.times(g));p.total+=win;g.won=win;g.wname=p.name}else{g.won=0;g.wname=''}g.wid=p?p.id:null;go(g,'show')},
  act(g,p,m){
    if(m.n!==g.n)return;const me=p.id===g.cp,ph=g.phase;
    if(m.t==='draft'){p.draft=String(m.val||'').slice(0,60);return}
    if(m.t==='buzz'&&ph==='toss'&&g.open.length&&!g.out.includes(p.id)){g.cp=p.id;p.draft='';go(g,'tossans');g.until=NOW()+15000;this.mark(g);return 'play'}
    if(m.t==='answer'&&me&&typeof m.val==='string'&&['tossans','solve','bsolve'].includes(ph))return this.answer(g,m.val);
    if(ph==='turn'&&me){
      if(m.t==='spin'&&this.left(g,CONS)){const w=Math.floor(Math.random()*WEDGE.length),deg=360/WEDGE.length;g.wedge=w;g.from=g.ang%360;const stop=(360-w*deg)%360+(Math.random()-.5)*deg*.7;g.ang=g.from+1440+((stop-g.from)%360+360)%360;go(g,'spin');g.until=NOW()+5200;this.mark(g);return 'spin'}
      if(m.t==='vowel'&&p.pot>=VCOST&&this.left(g,VOWEL)){go(g,'vowel');g.until=NOW()+25000;this.mark(g);return 'tick'}
      if(m.t==='solve'){p.draft='';go(g,'solve');g.until=NOW()+30000;this.mark(g);return 'play'}
    }
    if(m.t==='back'&&ph==='vowel'&&me){this.turn(g);return}
    if(m.t==='let'&&me&&(ph==='letter'||ph==='vowel')){const c=(ph==='letter'?CONS:VOWEL)[m.k];if(!c||g.used.includes(c))return;
      if(ph==='vowel')p.pot-=VCOST;const n=this.letter(g,c),val=ph==='letter'?WEDGE[g.wedge]*this.times(g)*n:0;p.pot+=val;g.go2=n?'same':'pass';
      this.say(g,n?`${n===1?'One':['','','Two','Three','Four','Five','Six'][n]||n} ${c}${n>1?'’s':''}${val?` for $${val.toLocaleString('en-US')}`:''}`:`No ${c}`,n?1900:2100);return n?'good':'bad'}
    if(m.t==='let'&&me&&ph==='bpick'){const c=(CONS+VOWEL)[m.k];if(!c||'RSTLNE'.includes(c))return;const v=VOWEL.includes(c),max=v?1:3;if(g.picks.includes(c)){g.picks=g.picks.filter(x=>x!==c);return}if(g.picks.filter(x=>VOWEL.includes(x)===v).length<max)g.picks.push(c);return 'tick'}
    if(m.t==='go'&&me&&ph==='bpick'&&g.picks.length===4){this.bonusOpen(g);return 'win'}
    if(m.t==='next'&&ph==='show'){if(g.bonus){go(g,'over');return 'win'}if(!g.round||g.round<ROUNDS4)this.start(g);else this.bonusStart(g);return 'tick'}
  },
  answer(g,text){
    const p=this.cur(g),ph=g.phase,ok=p&&this.right(g,p,text);g.typed=String(text||'').slice(0,60);
    if(ph==='tossans'){if(ok){g.lead=p.id;p.pot=500;this.finish(g,p);return 'win'}if(p)g.out.push(p.id);if(!inn(g).some(q=>!g.out.includes(q.id)&&isHere(q))){this.finish(g,null);return 'bad'}go(g,'toss');g.until=NOW()+900;return 'bad'}
    if(ph==='bsolve'){g.open=this.spots(g);g.won=ok?10000:0;if(ok)p.total+=10000;g.wid=ok?p.id:null;g.wname=p?p.name:'';go(g,'show');return ok?'win':'bad'}
    if(ok){this.finish(g,p);return 'win'}
    g.go2='pass';this.say(g,`${p?p.name:''} guessed wrong`,2400);return 'bad'
  },
  bonusStart(g){const s=inn(g).slice().sort((a,b)=>b.total-a.total);g.bonus=true;g.cp=s[0].id;this.load(g);g.picks=[];for(const c of 'RSTLNE')this.letter(g,c);g.hot='';go(g,'bpick');g.until=NOW()+45000;this.mark(g)},
  bonusOpen(g){g.picks.forEach(c=>this.letter(g,c));g.hot='';const p=this.cur(g);if(p)p.draft='';go(g,'bsolve');g.until=NOW()+25000;this.mark(g)},
  skip(g){const ph=g.phase;if(ph==='toss'||ph==='tossans')this.finish(g,null);else if(ph==='bpick'||ph==='bsolve'){g.open=this.spots(g);g.won=0;g.wid=null;g.wname='';go(g,'show')}else if(ph==='show'){}else{this.pass(g);this.turn(g)}},
  dropped(g){g.ord=g.ord.filter(i=>byId(g,i));if(!byId(g,g.cp)&&!['toss','show'].includes(g.phase)){if(g.bonus){this.skip(g);return}g.cp=g.ord[0];if(g.phase!=='tossans')this.turn(g);else{go(g,'toss');g.until=NOW()+900}}},
  tick(g){
    const ph=g.phase,late=NOW()>g.until,p=this.cur(g);
    if(ph==='toss'&&late){const i=g.order.find(x=>!g.open.includes(x));if(i===undefined||g.order.length-g.open.length<=1&&g.open.length){this.finish(g,null);return 'bad'}g.open.push(i);g.until=NOW()+(g.order.length-g.open.length<4?1800:1050);return 'tick'}
    if(['tossans','solve','bsolve'].includes(ph)&&NOW()>g.until+600)return this.answer(g,p?p.draft:'');
    if(ph==='turn'&&(late||p&&!isHere(p)&&here(g).length)){this.pass(g);this.turn(g);return 'tick'}
    if(ph==='spin'&&late){const w=WEDGE[g.wedge];if(w==='BUST'){if(p)p.pot=0;g.go2='pass';this.say(g,'Bankrupt',2600);return 'boom'}if(w==='SKIP'){g.go2='pass';this.say(g,'Lose a turn',2300);return 'bad'}go(g,'letter');g.until=NOW()+25000;this.mark(g);return 'good'}
    if((ph==='letter'||ph==='vowel')&&late){g.go2='pass';this.say(g,'Out of time',1800);return 'bad'}
    if(ph==='note'&&late){if(g.go2==='pass')this.pass(g);if(!this.left(g,CONS+VOWEL)){}this.turn(g);return 'tick'}
    if(ph==='bpick'&&late){const f=[...CONS].filter(c=>!'RSTLNE'.includes(c)&&!g.picks.includes(c));while(g.picks.filter(c=>!VOWEL.includes(c)).length<3)g.picks.push(f.splice(rnd(f.length),1)[0]);if(!g.picks.some(c=>VOWEL.includes(c)))g.picks.push('A');this.bonusOpen(g);return 'win'}
  },
  view(g,p){
    const ph=g.phase,c=this.cur(g)||{},me=p.id===g.cp,x=this.times(g),on=!['toss','over'].includes(ph);
    return {me,who:c.name,cat:PB(g)[0],rows:null,brows:on?rowsOf(PB(g)[1]).map(r=>r.replace(/[A-Z]/g,'?')):null,shown:on?this.mask(g):null,used:g.used,pot:p.pot,total:p.total,left:g.until-NOW(),typing:['tossans','solve','bsolve'].includes(ph)&&me,
      worth:ph==='letter'?WEDGE[g.wedge]*x:0,msg:ph==='note'?g.msg:'',can:ph==='turn'?{spin:this.left(g,CONS),vowel:p.pot>=VCOST&&this.left(g,VOWEL),none:!this.left(g,VOWEL)}:null,out:ph==='toss'&&g.out.includes(p.id),
      picks:ph==='bpick'?g.picks.join(''):'',bonus:g.bonus,wrong:ph==='show'&&g.bonus&&!g.won?g.typed:'',won:ph==='show'?g.won:0,wname:ph==='show'?g.wname:'',mine:ph==='show'&&g.wid===p.id,ans:ph==='show'?PB(g)[1]:'',nextup:!g.round?'Start round 1':g.round<ROUNDS4?`On to round ${g.round+1}`:g.bonus?'See the winner':'On to the bonus puzzle',
      board:ph==='over'?ranked(g,'total',q=>bucks(q.total)):null,note:ph==='over'?winner(g,'total'):''};
  },
  /** The rows as a phone may see them: letters not yet found are hidden. */
  mask(g){let i=0;return rowsOf(PB(g)[1]).map(r=>{const s=[...r].map(c=>{const k=i++;return isL(c)&&!g.open.includes(k)?'_':c}).join('');i++;return s})},
  side:g=>g.phase==='over'?'':g.bonus?'Bonus puzzle':!g.round?'First puzzle':g.round>=ROUNDS4?`Round ${g.round}: double money`:`Round ${g.round} of ${ROUNDS4}`,
  seat:(g,p)=>g.round&&!g.bonus&&g.phase!=='show'?`<b>${bucks(p.pot)}</b><small>${bucks(p.total)} won</small>`:`<b>${bucks(p.total)}</b>`,
  /** What the TV says under the board, any countdown, and the letters used so far. */
  words(g){
    const ph=g.phase,p=this.cur(g)||{},nm=esc(p.name||'');
    const w=WEDGE[g.wedge],line={toss:g.open.length?'Buzz in when you know it':'Letters are coming. Buzz in when you know it',tossans:`${nm} is solving`,turn:`${nm}’s turn`,spin:`${nm} is spinning`,letter:`$${(w*this.times(g)||0).toLocaleString('en-US')} a letter. ${nm}, pick a consonant`,vowel:`${nm} is buying a vowel`,solve:`${nm} is solving`,note:esc(g.msg),
      bpick:`${nm} picks three consonants and a vowel`,bsolve:`${nm}, solve it for $10,000`,show:g.bonus?(g.won?`${esc(g.wname)} wins $10,000`:'So close'):g.won?`${esc(g.wname)} wins $${g.won.toLocaleString('en-US')}`:'Nobody got that one'}[ph];
    const used=g.round||g.bonus?`<div class="abc">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>`<i class="${g.used.includes(c)?'off':''}">${c}</i>`).join('')}</div>`:'';
    const timer=['tossans','solve','bsolve','letter','vowel'].includes(ph)?` <b data-until="${g.until}"></b>`:'';
    return [line,timer,used];
  },
  tv(g){
    const ph=g.phase;
    if(ph==='over')return overTv(g,winner(g,'total'),ranked(g,'total',q=>bucks(q.total)));
    const wheel=g.round&&!g.bonus&&ph!=='show',f=PB(g),pb=pboard(rowsOf(f[1]),g.open,ph==='note'?g.hot:'',wheel?'':'wide'),[line,timer,used]=this.words(g);
    return `<div class="sp ${wheel?'':'solo'}"><div><p class="msg soft">${esc(f[0])}</p>${pb}${used}<p class="msg spl ${ph==='note'?'loud':''}">${line}${timer}</p></div>${wheel?`<div class="whl"><u></u><div class="${ph==='spin'?'go':''}" style="--a:${g.from}deg;--b:${g.ang}deg">${wheelSvg(this.times(g))}</div></div>`:''}</div>`;
  }
};
function wheelPhone(v,local,{btn,wait,next,again}){
  const mini=()=>`<p class="soft">${esc(v.cat)}</p><div class="pb mini">${v.shown.map(r=>`<div>${[...r].map(c=>c===' '?'<s></s>':`<i class="${c==='_'?'':'up'}">${c==='_'?'':esc(c)}</i>`).join('')}</div>`).join('')}</div>`,
    keys=(set,off,on='')=>`<div class="lets ${set.length<6?'five':''}">${[...set].map((c,k)=>`<button data-t="let" data-k="${k}" class="${on.includes(c)?'on':''}" ${off.includes(c)?'disabled':''}>${c}</button>`).join('')}</div>`,
    type=`<div class="full"><input type="text" id="answer" aria-label="Your solution" placeholder="Type the whole puzzle" maxlength="60" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${btn('answer','Solve it','data-send')}</div>`,
    secs=`<p class="lead"><span data-until="${local.until}"></span> seconds</p>`,money=`<p class="soft">$${(v.pot||0).toLocaleString('en-US')} this round</p>`,watch=t=>`${v.shown?mini():''}<h2>${t}</h2>${v.bonus?'':money}`,who=esc(v.who||'');
  return {spin:{
    toss:()=>`<h2>First one to solve it goes first</h2><p class="soft">${v.out?'You already had a guess at this one.':'Watch the TV and buzz when you know it.'}</p>${v.out?'':btn('buzz','Buzz','class="stop buzz"')}`,
    tossans:()=>v.me?`${secs}${mini()}${type}`:watch(`${who} is solving`),
    turn:()=>v.me?`${mini()}<h2>Your turn</h2>${money}<div class="full">${btn('spin',v.can.spin?'Spin the wheel':'No consonants left',`class="spinbtn" ${v.can.spin?'':'disabled'}`)}${btn('vowel',v.can.none?'No vowels left':`Buy a vowel for $${VCOST}`,`class="alt" ${v.can.vowel?'':'disabled'}`)}${btn('solve','Solve the puzzle','class="alt"')}</div>`:watch(`${who}’s turn`),
    spin:()=>watch(v.me?'Come on, big money':`${who} is spinning`),
    letter:()=>v.me?`${secs}${mini()}<h2>$${v.worth.toLocaleString('en-US')} a letter</h2>${keys(CONS,v.used)}`:watch(`${who} is picking a letter`),
    vowel:()=>v.me?`${secs}${mini()}<h2>Which vowel?</h2>${keys(VOWEL,v.used)}${btn('back','Never mind','class="alt"')}`:watch(`${who} is buying a vowel`),
    solve:()=>v.me?`${secs}${mini()}${type}`:watch(`${who} is solving`),
    note:()=>watch(esc(v.msg)),
    bpick:()=>v.me?`${mini()}<h2>Pick three consonants and a vowel</h2>${keys(CONS+VOWEL,'RSTLNE',v.picks)}${btn('go','Show my letters',v.picks.length===4?'':'disabled')}`:watch(`${who} is playing for $10,000`),
    bsolve:()=>v.me?`${secs}${mini()}${type}`:watch(`${who} is solving. No helping!`),
    show:()=>`<h2>${v.bonus?(v.won?(v.mine?'You won $10,000':`${esc(v.wname)} won $10,000`):'So close'):v.won?(v.mine?`You won $${v.won.toLocaleString('en-US')}`:`${esc(v.wname)} won $${v.won.toLocaleString('en-US')}`):'Nobody got that one'}</h2><p><b>${esc(v.ans)}</b></p>${v.wrong?`<p class="soft">The guess was “${esc(v.wrong)}”</p>`:''}${next(v.nextup)}`,
    over:()=>`<h2>${esc(v.note)}</h2>${v.board?board(null,v.board):''}${again()}`}};
}
