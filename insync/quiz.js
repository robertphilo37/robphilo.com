// Buzz Board: pick a clue off the board, buzz in first, type your answer.
// Each category runs from the easiest clue to the hardest. Answers list every spelling that counts, split by |.
const CLUES=[
['State Capitals',['Peachtree Street runs through this capital of Georgia','Atlanta'],['Music City is the nickname of this Tennessee capital','Nashville'],['The bats under the Congress Avenue Bridge are a nightly show in this Texas capital','Austin'],['California’s capital shares its name with the river it sits on','Sacramento'],['It’s the only state capital with three words in its name','Salt Lake City']],
['Under the Sea',['Australia is home to this giant coral reef, the largest in the world','Great Barrier Reef|Barrier Reef'],['In this fish with a horse-like head, the dads carry the babies','Seahorse|Sea horse'],['An octopus has this many arms','8|Eight'],['An octopus also has this many hearts','3|Three'],['The deepest spot in the ocean is in this Pacific trench','Mariana Trench|Mariana|Marianas|Marianas Trench']],
['Rhyme Time',['An overweight kitty','Fat cat'],['A large hog','Big pig'],['An angry father','Mad dad'],['A comical rabbit','Funny bunny'],['A little rodent’s home','Mouse house']],
['It Starts With Q',['The wife of a king','Queen'],['It’s worth 25 cents','Quarter'],['The sound a duck makes','Quack'],['An old-fashioned pen made from a feather','Quill|Quill pen'],['Any shape with four sides','Quadrilateral|Quad']],
['Disney and Pixar',['This snowman in Frozen loves warm hugs','Olaf'],['He’s the cowboy in Toy Story','Woody|Sheriff Woody'],['He’s Simba’s father in The Lion King','Mufasa'],['Nemo is this kind of fish','Clownfish|Clown fish|Clown'],['Moana sets out to return the heart of this goddess','Te Fiti|Tefiti']],
['US Presidents',['His face is on the one-dollar bill','George Washington|Washington'],['He gave the Gettysburg Address','Abraham Lincoln|Lincoln|Abe Lincoln'],['The teddy bear is named after him','Theodore Roosevelt|Teddy Roosevelt|Roosevelt'],['This peanut farmer came from Plains, Georgia','Jimmy Carter|Carter'],['After he was president, he became chief justice of the Supreme Court','William Howard Taft|Taft|William Taft']],
['Outer Space',['It’s nicknamed the Red Planet','Mars'],['It’s the closest star to Earth','Sun'],['He was the first person to walk on the moon','Neil Armstrong|Armstrong'],['It was demoted to a dwarf planet in 2006','Pluto'],['This moon of Jupiter is the largest in the solar system','Ganymede']],
['Good Eats',['Mash up avocados to make this chip dip','Guacamole|Guac'],['This red fruit wears its seeds on the outside','Strawberry|Strawberries'],['This Italian dessert is layered with espresso-soaked ladyfingers','Tiramisu'],['Tofu is made from these beans','Soybeans|Soy|Soya|Soya beans|Soy beans'],['By weight, it’s the world’s most expensive spice','Saffron']],
['Fast Food',['Chick-fil-A is closed on this day','Sunday|Sundays'],['It’s the home of the Whopper','Burger King|BK'],['The Colonel is its mascot','KFC|Kentucky Fried Chicken'],['A girl with red pigtails is the face of this square-burger chain','Wendy’s|Wendys'],['It’s named after its founder, Glen','Taco Bell']],
['The 90s',['This big purple dinosaur sang “I Love You”','Barney|Barney the Dinosaur'],['You had to feed this egg-shaped digital pet or it died','Tamagotchi|Tamagochi|Giga pet'],['This furry talking toy looked a little like an owl','Furby|Furbies'],['Will Smith’s sitcom character moved to this rich neighborhood','Bel Air|Belair'],['This dance hit by Los del Río swept the world in 1996','Macarena']],
['Sports',['Each basketball team has this many players on the court','5|Five'],['The Masters in Augusta is played in this sport','Golf'],['The NHL champions win this trophy','Stanley Cup'],['In tennis, it means zero','Love'],['It’s the bird name for three strikes in a row in bowling','Turkey']],
['Georgia on My Mind',['Georgia is known as this fruit’s state','Peach|Peaches'],['An Atlanta pharmacist invented this soda in 1886','Coca-Cola|Coke|Coca Cola'],['Three Confederate leaders are carved into this mountain near Atlanta','Stone Mountain'],['It’s Georgia’s oldest city, famous for its squares','Savannah'],['It’s the giant swamp on the Georgia-Florida line','Okefenokee|Okefenokee Swamp']],
['World Capitals',['The Eiffel Tower is in this capital','Paris'],['The Great Pyramids are just outside this capital','Cairo'],['It’s the capital of South Korea','Seoul'],['This capital of Peru is spelled like a bean','Lima'],['It’s the capital of New Zealand','Wellington']],
['Wild Animals',['It’s the tallest animal in the world','Giraffe'],['It’s the fastest animal on land','Cheetah'],['It’s what you call a baby kangaroo','Joey'],['It’s what you call a group of lions','Pride'],['It’s the only mammal that can truly fly','Bat|Bats']],
['The Human Body',['It pumps your blood','Heart'],['The patella is the bone in front of this joint','Knee'],['It’s the longest bone in your body','Femur|Thigh bone|Thighbone'],['The three smallest bones in your body are in this part of it','Ear|Middle ear|Ears'],['This pigment gives skin and hair their color','Melanin']],
['Spanish Class',['“Agua” means this','Water'],['“Gato” means this','Cat'],['“Azul” is this color','Blue'],['“Feliz cumpleaños” is what you say on this day','Birthday|Happy birthday'],['“Mariposa” is this insect','Butterfly']],
['Bible Stories',['He built an ark','Noah'],['He beat Goliath with a sling','David'],['A great fish swallowed him','Jonah'],['It’s how many plagues hit Egypt','10|Ten'],['This man’s wife turned into a pillar of salt','Lot']],
['Board Games',['Passing Go gets you $200 in this game','Monopoly'],['Colonel Mustard is a suspect in this game','Clue|Cluedo'],['You hope for a triple word score in this game','Scrabble'],['Touch the sides in this game and the patient’s nose lights up','Operation'],['Armies fight for the whole world in this 1950s strategy game','Risk']],
['Christmas',['This reindeer’s nose glows red','Rudolph'],['He tried to steal Christmas from Whoville','Grinch'],['In the song, my true love gave me five of these','Golden rings|Gold rings|Rings'],['Sugar plums dance in this Tchaikovsky ballet','Nutcracker'],['The Christmas tree tradition is usually traced to this country','Germany']],
['Music',['This instrument has 88 keys','Piano'],['He’s known as the King of Pop','Michael Jackson'],['Dolly Parton begged this woman not to take her man','Jolene'],['Galileo and Scaramouche turn up in this Queen song','Bohemian Rhapsody'],['She’s known as the Queen of Soul','Aretha Franklin|Aretha']],
['Superheroes',['It’s Bruce Wayne’s secret identity','Batman'],['This green rock makes Superman weak','Kryptonite'],['T’Challa is king of this country','Wakanda'],['She’s Peter Parker’s aunt','May|Aunt May|May Parker'],['Thor’s hammer goes by this name','Mjolnir|Mjollnir']],
['By the Numbers',['A stop sign has this many sides','8|Eight'],['A baker’s dozen is this many','13|Thirteen'],['A right angle has this many degrees','90|Ninety'],['A leap year has this many days','366|Three hundred sixty six'],['The Roman numeral L is this number','50|Fifty']],
['American Landmarks',['France gave New York Harbor this statue','Statue of Liberty|Lady Liberty'],['Four presidents are carved into this South Dakota mountain','Mount Rushmore|Mt Rushmore|Rushmore'],['The Golden Gate Bridge leads into this city','San Francisco|San Fran'],['Old Faithful erupts in this national park','Yellowstone'],['A 630-foot arch stands in this Midwestern city','St Louis|Saint Louis']],
['Inventions',['The Wright brothers flew the first successful one in 1903','Airplane|Plane|Aeroplane'],['Alexander Graham Bell patented it in 1876','Telephone|Phone'],['Johannes Gutenberg is famous for this machine','Printing press|Press'],['Eli Whitney patented this machine for cleaning a Southern crop','Cotton gin'],['The inventor of dynamite, he left his fortune to fund prizes','Alfred Nobel|Nobel']],
['On the Bookshelf',['He’s the boy wizard with a lightning-bolt scar','Harry Potter'],['She’s the spider who saves Wilbur the pig','Charlotte'],['Captain Ahab hunts this white whale','Moby Dick'],['She wrote To Kill a Mockingbird','Harper Lee'],['He wrote 1984 and Animal Farm','George Orwell|Orwell']],
['Good Dogs',['These white dogs with black spots ride with firefighters','Dalmatian|Dalmatians'],['Named after a Mexican state, it’s one of the smallest dog breeds','Chihuahua'],['Scooby-Doo is this breed','Great Dane'],['Snoopy is this breed','Beagle'],['This African breed is known for not barking','Basenji']],
['Wild Weather',['These balls of ice can fall in a thunderstorm','Hail|Hailstones'],['It’s the calm center of a hurricane','Eye'],['It’s the job title of a weather scientist','Meteorologist'],['The Enhanced Fujita scale rates these','Tornadoes|Tornado|Tornados'],['These clouds are the puffy, cotton-ball kind','Cumulus']],
['Money Money Money',['He’s on the five-dollar bill','Abraham Lincoln|Lincoln|Abe Lincoln'],['It’s the currency of Japan','Yen'],['He’s on the hundred-dollar bill','Benjamin Franklin|Ben Franklin|Franklin'],['A stock market on the way up is named for this animal','Bull'],['Before the euro, Germany used this currency','Mark|Deutsche Mark|Deutschmark|German mark']],
['On the Calendar',['It’s the shortest month','February|Feb'],['It’s the big shopping day after Thanksgiving','Black Friday'],['Wear green for this March 17 holiday','St Patrick’s Day|Saint Patrick’s Day|St Pattys Day|St Paddys Day|St Patricks'],['It’s the summer holiday on the first Monday in September','Labor Day'],['January is named for this two-faced Roman god','Janus']],
['Shape Up',['It has three sides','Triangle'],['It’s the shape of a basketball','Sphere|Ball'],['It has five sides','Pentagon'],['It’s the distance all the way around a circle','Circumference'],['A triangle with three equal sides is called this','Equilateral|Equilateral triangle']],
['Name That Movie',['A great white shark terrorizes Amity Island','Jaws'],['Jack and Rose meet on a doomed ship','Titanic'],['A lost alien wants to phone home','E.T.|ET|ET the Extra Terrestrial'],['Marty travels to 1955 in a DeLorean','Back to the Future'],['Andy Dufresne spends years digging out of prison','Shawshank Redemption|Shawshank']],
['Tech Talk',['She’s the voice in an Amazon Echo','Alexa'],['He started Microsoft with Paul Allen','Bill Gates|Gates'],['It’s what WWW stands for','World Wide Web'],['The first iPhone went on sale this year','2007'],['It’s what the P in PDF stands for','Portable']],
['Fly the Flag',['A maple leaf is on this country’s flag','Canada'],['The US flag has this many stripes','13|Thirteen'],['This country’s flag is a red circle on white','Japan'],['The Union Jack is this country’s flag','United Kingdom|UK|Great Britain|Britain'],['It’s the only country whose flag isn’t a rectangle or a square','Nepal']],
['Myths and Legends',['He’s the king of the Greek gods','Zeus'],['He’s the Greek god of the sea','Poseidon'],['One look at this snake-haired woman turns you to stone','Medusa'],['She’s the Roman goddess of love','Venus'],['This three-headed dog guards the underworld','Cerberus|Kerberos']],
['Bodies of Water',['It’s the largest ocean','Pacific|Pacific Ocean'],['It’s the largest of the Great Lakes','Lake Superior|Superior'],['This river carved the Grand Canyon','Colorado|Colorado River'],['This river runs through London','Thames|River Thames|Thames River'],['It’s so salty you float, and it’s the lowest shore on Earth','Dead Sea']],
['Nursery Rhymes',['He had a great fall off a wall','Humpty Dumpty'],['She went up the hill with Jack','Jill'],['She lost her sheep','Little Bo Peep|Bo Peep'],['Miss Muffet was eating curds and this','Whey'],['He sat in a corner and pulled a plum out of his pie','Little Jack Horner|Jack Horner']]
];
const FINALS=[
['US States','It’s the only state you can type using just one row of a keyboard','Alaska'],
['US States','It’s the only state name with just one syllable','Maine'],
['Countries','Counting its overseas territories, this country has the most time zones','France'],
['Movies','This 1959 movie was the first to win 11 Oscars','Ben-Hur|Ben Hur|Benhur'],
['US Presidents','He was the first US president born in a hospital','Jimmy Carter|Carter'],
['Famous Brands','This toy company’s name comes from Danish words for “play well”','LEGO|Legos'],
['Science','It’s the only letter that isn’t anywhere on the periodic table','J'],
['In the Kitchen','An engineer thought of it after radar equipment melted the candy in his pocket','Microwave|Microwave oven'],
['Geography','It’s the only continent with land in all four hemispheres','Africa'],
['Animals','It shares Australia’s coat of arms with the emu','Kangaroo|Red kangaroo'],
['Space Food','John Glenn squeezed this fruit snack from a tube in orbit in 1962','Applesauce|Apple sauce'],
['The Olympics','In 2012, it became the first city to host the Summer Games three times','London'],
['Words','It’s the name for the dot over a lowercase i','Tittle'],
['US History','It was the last state to join the Union','Hawaii'],
['Famous Addresses','Sherlock Holmes lived at 221B on this street','Baker Street|Baker']
];
const VALS=[100,200,300,400,500];
function apart(a,b){let d=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const e=[i];for(let j=1;j<=b.length;j++)e[j]=Math.min(d[j]+1,e[j-1]+1,d[j-1]+(a[i-1]!==b[j-1]));d=e}return d[b.length]}
/** Is this typed answer right? Forgives “what is”, small typos and missing “the”, but not a wrong number. */
function answered(text,key){
  const clean=s=>norm(s).replace(/^(whats|whos|wheres|(what|who|where|when) (is|are|was|were)) /,'').replace(/^(the|a|an) /,'').replace(/^(it is|its) /,'').replace(/^(the|a|an) /,''),t=clean(text);
  if(!t)return false;
  return key.split('|').some(k=>{const a=clean(k);if(a===t||a.replace(/ /g,'')===t.replace(/ /g,''))return true;if(/\d/.test(a+t)||a.length<5)return false;return apart(a,t)<=(a.length>=10?2:1)});
}
const bucks=n=>(n<0?'−$':'$')+Math.abs(n).toLocaleString('en-US');
GAMES.board={
  name:'Buzz Board',min:2,blurb:'Pick a clue and buzz in first',counts:'answer',
  begin(g){inn(g).forEach(p=>p.cash=0);g.pickr=pick(inn(g)).id;this.board(g,1)},
  board(g,r){
    g.half=r;g.cats=[];while(g.cats.length<5){const i=deck('board',CLUES.length);if(!g.cats.includes(i))g.cats.push(i)}
    g.gone=g.cats.map(()=>[0,0,0,0,0]);g.dbl=[];while(g.dbl.length<r){const k=`${rnd(5)}-${2+rnd(3)}`;if(!g.dbl.includes(k)&&!g.dbl.some(d=>d[0]===k[0]))g.dbl.push(k)}
    if(r===2){const low=inn(g).slice().sort((a,b)=>a.cash-b.cash)[0];g.pickr=low.id}this.choose(g)
  },
  choose(g){g.cur=null;g.who=null;g.tries=[];if(g.gone.every(c=>c.every(x=>x))){g.half===1?go(g,'break'):this.last(g);return}
    if(!byId(g,g.pickr))g.pickr=(here(g)[0]||inn(g)[0]).id;go(g,'board')},
  worth:g=>VALS[g.cur[1]]*g.half,clue:g=>CLUES[g.cats[g.cur[0]]][g.cur[1]+1],
  most:(g,p)=>Math.max(p.cash,500*g.half),
  open(g,c,r){g.cur=[c,r];g.gone[c][r]=1;g.tries=[];g.out=[];g.amt=this.worth(g);if(g.dbl.includes(c+'-'+r)){g.who=g.pickr;go(g,'wager');g.until=NOW()+25000}
    else{go(g,'read');g.until=NOW()+1400+this.clue(g)[0].length*45}},
  buzzers(g){if(inn(g).some(p=>!g.out.includes(p.id)&&isHere(p))){go(g,'buzz');g.until=NOW()+10000}else this.show(g)},
  toAnswer(g,id,ms){g.who=id;const p=byId(g,id);if(p)p.draft='';go(g,'answer');g.until=NOW()+ms},
  judge(g,text){
    const p=byId(g,g.who);if(!p){this.show(g);return 'tick'}
    const ok=answered(text,this.clue(g)[1]),dd=g.dbl.includes(g.cur.join('-'));g.tries.push({id:p.id,ans:String(text||'').slice(0,40),ok,amt:g.amt});p.cash+=ok?g.amt:-g.amt;g.out.push(p.id);
    if(ok){g.pickr=p.id;this.show(g);return 'good'}
    if(dd)this.show(g);else this.buzzers(g);return 'bad'
  },
  show(g){go(g,'show');g.until=NOW()+12000},
  last(g){let i=deck('final',FINALS.length);g.fin=i;g.tries=[];inn(g).forEach(p=>{p.bet=null;p.ans=null;p.draft=''});go(g,'stake');g.until=NOW()+30000},
  wagers(g,p){const m=this.most(g,p);return [...new Set([0,.25,.5,.75,1].map(k=>Math.round(m*k/50)*50))].filter(x=>x||g.phase==='stake')},
  act(g,p,m){
    if(m.n!==g.n)return;
    if(m.t==='tile'&&g.phase==='board'&&p.id===g.pickr){const c=Math.floor(m.k/5),r=m.k%5;if(g.gone[c]&&g.gone[c][r]===0){this.open(g,c,r);return g.phase==='wager'?'win':'play'}}
    if(m.t==='wager'&&g.phase==='wager'&&p.id===g.who){const w=this.wagers(g,p)[m.k];if(w){g.amt=w;this.toAnswer(g,p.id,35000);return 'play'}}
    if(m.t==='buzz'&&g.phase==='buzz'&&!g.out.includes(p.id)){this.toAnswer(g,p.id,20000);return 'play'}
    if(m.t==='draft'&&(g.phase==='answer'&&p.id===g.who||g.phase==='final'&&!p.yes)){p.draft=String(m.val||'').slice(0,40);return}
    if(m.t==='answer'&&g.phase==='answer'&&p.id===g.who&&typeof m.val==='string')return this.judge(g,m.val);
    if(m.t==='count'&&['show','fdone'].includes(g.phase)){const t=g.tries[m.k];if(t&&!t.ok&&t.ans&&t.id!==p.id){t.ok=true;const q=byId(g,t.id);if(q){q.cash+=t.amt*2;if(g.phase==='show'&&g.tries.filter(x=>x.ok).length===1)g.pickr=q.id}return 'good'}return}
    if(m.t==='next'&&g.phase==='show'){this.choose(g);return 'tick'}
    if(g.phase==='break'&&m.t==='go'){this.board(g,2);return 'win'}
    if(g.phase==='break'&&m.t==='last'){this.last(g);return 'win'}
    if(g.phase==='stake'&&m.t==='wager'&&!p.yes){const w=this.wagers(g,p)[m.k];if(w!==undefined){p.bet=w;p.yes=true;return 'tick'}}
    if(g.phase==='final'&&m.t==='answer'&&!p.yes&&typeof m.val==='string'){p.ans=m.val.slice(0,40);p.yes=true;return 'tick'}
    if(g.phase==='fdone'&&m.t==='next'){go(g,'over');return 'win'}
  },
  skip(g){
    if(g.phase==='board'){const open=g.gone.flatMap((c,i)=>c.map((x,r)=>x?null:[i,r])).filter(Boolean);this.open(g,...pick(open))}
    else if(['read','buzz','answer','wager'].includes(g.phase))this.show(g);else if(g.phase==='show')this.choose(g);else if(g.phase==='stake'||g.phase==='final')g.until=0;
  },
  dropped(g){if(!byId(g,g.pickr))g.pickr=(here(g)[0]||inn(g)[0]).id;if(['answer','wager'].includes(g.phase)&&!byId(g,g.who))this.show(g)},
  tick(g){
    const late=NOW()>g.until;
    if(g.phase==='board'){const b=byId(g,g.pickr);if(b&&!isHere(b)&&here(g).length){g.pickr=here(g)[0].id;return 'tick'}}
    if(g.phase==='read'&&late){go(g,'buzz');g.until=NOW()+12000;return 'tick'}
    if(g.phase==='buzz'&&late){this.show(g);return 'bad'}
    if(g.phase==='wager'&&late){g.amt=this.worth(g);this.toAnswer(g,g.who,35000);return 'play'}
    if(g.phase==='answer'&&NOW()>g.until+600){const p=byId(g,g.who);return this.judge(g,p?p.draft:'')}
    if(g.phase==='show'&&late){this.choose(g);return 'tick'}
    if(g.phase==='stake'&&(allYes(g)||late)){inn(g).forEach(p=>{if(p.bet===null)p.bet=0});go(g,'final');g.until=NOW()+45000;return 'play'}
    if(g.phase==='final'&&(allYes(g)||NOW()>g.until+600)){const key=FINALS[g.fin][2];g.tries=inn(g).slice().sort((a,b)=>a.cash-b.cash).map(p=>{const ans=p.ans===null?p.draft||'':p.ans;return {id:p.id,ans,ok:answered(ans,key),amt:p.bet}});g.step=0;go(g,'freveal');g.until=NOW()+2500;return 'play'}
    if(g.phase==='freveal'&&late){const t=g.tries[g.step];if(!t){go(g,'fdone');return 'tick'}const p=byId(g,t.id);if(p)p.cash+=t.ok?t.amt:-t.amt;g.step++;g.until=NOW()+3200;return t.ok?'good':'bad'}
  },
  view(g,p){
    const ph=g.phase,b=byId(g,g.pickr)||{},w=byId(g,g.who)||{},fin=['stake','final','freveal','fdone'].includes(ph),live=g.cur&&!fin;
    return {cash:p.cash,mine:ph==='board'&&p.id===g.pickr,me:p.id===g.who,who:ph==='board'?b.name:w.name,half:g.half,left:g.until-NOW(),yes:p.yes,
      cats:ph==='board'&&p.id===g.pickr?g.cats.map((c,i)=>[CLUES[c][0],g.gone[i]]):null,
      cat:fin?FINALS[g.fin][0]:live?CLUES[g.cats[g.cur[0]]][0]:'',q:ph==='final'?FINALS[g.fin][1]:live&&ph!=='wager'?this.clue(g)[0]:'',amt:g.amt,
      out:live&&(g.out||[]).includes(p.id),wagers:ph==='stake'||ph==='wager'&&p.id===g.who?this.wagers(g,p):null,bet:p.bet,ans:p.ans,
      right:ph==='show'?this.clue(g)[1].split('|')[0]:ph==='fdone'?FINALS[g.fin][2].split('|')[0]:'',
      tries:['show','fdone'].includes(ph)?g.tries.map((t,k)=>({k,name:(byId(g,t.id)||{}).name||'',me:t.id===p.id,ans:t.ans,ok:t.ok,amt:t.amt})):[],
      rows:ph==='over'?ranked(g,'cash',q=>bucks(q.cash)):null,note:ph==='over'?winner(g,'cash'):''};
  },
  side:g=>g.phase==='over'?'':['stake','final','freveal','fdone'].includes(g.phase)?'The last clue':g.half===2?'Round 2: double money':'Round 1',
  seat:(g,p)=>`<b class="${p.cash<0?'neg':''}">${bucks(p.cash)}</b>`,
  tv(g){
    const ph=g.phase,nm=id=>esc((byId(g,id)||{}).name||'');
    if(ph==='over')return overTv(g,winner(g,'cash'),ranked(g,'cash',p=>bucks(p.cash)));
    if(ph==='board')return `<div class="qb">${g.cats.map(c=>`<b>${esc(CLUES[c][0])}</b>`).join('')}${VALS.map((v,r)=>g.cats.map((_,c)=>`<i class="${g.gone[c][r]?'off':''}">${g.gone[c][r]?'':'$'+v*g.half}</i>`).join('')).join('')}</div><p class="msg qbm">${nm(g.pickr)} picks</p>`;
    if(ph==='break')return `<p class="big">Round 1 is done</p><p class="msg">Play a second board for double money, or jump to the last clue?</p>`;
    if(ph==='wager')return `<p class="stamp yes">Double Down</p><p class="msg">Only ${nm(g.who)} can answer this one, and picks what it’s worth</p>`;
    if(ph==='stake')return `<p class="msg soft">The last clue is about</p><p class="big">${esc(FINALS[g.fin][0])}</p><p class="msg">Everyone bets in secret, then everyone answers</p>`;
    if(ph==='final')return `<p class="msg soft">${esc(FINALS[g.fin][0])}</p><p class="big quest">${esc(FINALS[g.fin][1])}</p><p class="count" data-until="${g.until}"></p>`;
    if(ph==='freveal'||ph==='fdone')return `<p class="msg">${esc(FINALS[g.fin][1])}</p><p class="big reveal">${esc(FINALS[g.fin][2].split('|')[0])}</p>${this.said(g,ph==='fdone'?g.tries:g.tries.slice(0,g.step))}`;
    const c=this.clue(g),t=g.tries[g.tries.length-1];
    return `<p class="msg soft">${esc(CLUES[g.cats[g.cur[0]]][0])} for ${bucks(g.amt)}</p><p class="big quest">${esc(c[0])}</p>${
      ph==='show'?`<p class="big reveal">${esc(c[1].split('|')[0])}</p>${this.said(g,g.tries)}`:
      ph==='answer'?`<p class="msg"><b>${nm(g.who)}</b> is answering</p><p class="count" data-until="${g.until}"></p>`:
      ph==='buzz'?`${this.said(g,g.tries)}<p class="msg buzznow">Buzz in!</p>`:`<p class="msg soft">Get ready to buzz</p>`}`;
  },
  said:(g,tries)=>tries.length?`<div class="names mid said">${tries.map(t=>`<span class="${t.ok?'ok':'no'}">${esc((byId(g,t.id)||{}).name||'')}: ${t.ans?esc(t.ans):'no answer'} <b>${t.ok?'+':'−'}$${t.amt.toLocaleString('en-US')}</b></span>`).join('')}</div>`:''
};
function quizPhone(v,local,{btn,wait,next,over}){
  const top=v.q?`<p class="soft">${esc(v.cat)}${v.amt&&v.phase!=='final'?` for ${bucks(v.amt)}`:''}</p><h2 class="q">${esc(v.q)}</h2>`:'',
    type=`<div class="full"><input type="text" id="answer" aria-label="Your answer" placeholder="Your answer" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${btn('answer','That’s my answer','data-send')}</div>`,
    bets=()=>`<div class="full">${v.wagers.map((w,k)=>btn('wager',w?bucks(w):'Bet nothing',`data-k="${k}" class="${w?'':'alt'}"`)).join('')}</div>`,
    said=()=>v.tries.map(t=>`<div class="vote"><p>${t.me?'You':esc(t.name)}: <b>${t.ans?esc(t.ans):'no answer'}</b> ${t.ok?'+':'−'}$${t.amt.toLocaleString('en-US')}</p>${!t.ok&&t.ans&&!t.me?btn('count','That should count',`class="alt" data-k="${t.k}"`):''}</div>`).join('');
  return {board:{
    board:()=>v.mine?`<h2>Your pick</h2><div class="full tiles">${v.cats.map(([n,gone],c)=>`<p>${esc(n)}</p><div>${VALS.map((x,r)=>`<button data-t="tile" data-k="${c*5+r}" ${gone[r]?'disabled':''}>${gone[r]?'':'$'+x*v.half}</button>`).join('')}</div>`).join('')}</div>`:`<h2>${esc(v.who)} is picking</h2><p class="soft">Get your thumb ready.</p><p class="big">${bucks(v.cash)}</p>`,
    wager:()=>v.me?`<h2>Double Down</h2><p class="soft">Only you can answer this one. It’s about ${esc(v.cat)}. How much will you bet?</p>${bets()}`:`<h2>${esc(v.who)} found Double Down</h2><p class="soft">Only they can answer this one.</p>`,
    read:()=>`${top}${v.out?'':btn('buzz','Wait for it','class="stop buzz" disabled')}`,
    buzz:()=>`${top}${v.out?'<p class="soft">You already had a try at this one.</p>':btn('buzz','Buzz','class="stop buzz"')}`,
    answer:()=>v.me?`<p class="lead"><span data-until="${local.until}"></span> seconds</p>${top}${type}`:`${top}<p class="soft">${esc(v.who)} is answering.</p>`,
    show:()=>`<h2>${esc(v.right)}</h2><div class="full">${said()||'<p class="soft">Nobody got that one.</p>'}${next('Next clue')}</div>`,
    break:()=>`<h2>Round 1 is done</h2><p class="soft">You have ${bucks(v.cash)}.</p>${btn('go','Play round 2 for double money')}${btn('last','Skip to the last clue','class="alt"')}`,
    stake:()=>v.yes?`<h2>You bet ${bucks(v.bet)}</h2>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, you have ${bucks(v.cash)}</p><h2>The last clue is about ${esc(v.cat)}</h2><p class="soft">Right wins your bet. Wrong loses it.</p>${bets()}`,
    final:()=>v.yes?`<h2>Answer’s in</h2><p>${esc(v.ans)}</p>${wait('Waiting for the others')}`:`<p class="lead"><span data-until="${local.until}"></span> seconds, ${bucks(v.bet)} on the line</p>${top}${type}`,
    freveal:()=>'<h2>Watch the TV</h2>',
    fdone:()=>`<h2>${esc(v.right)}</h2><div class="full">${said()}${next('See the winner')}</div>`,over}};
}
