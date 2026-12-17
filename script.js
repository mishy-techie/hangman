const WORDS={
animals:['PENGUIN','GIRAFFE','DOLPHIN','KANGAROO','ELEPHANT','BUTTERFLY','OCTOPUS','CHEETAH','PARROT','TURTLE','HEDGEHOG','FLAMINGO'],
food:['PANCAKE','SPAGHETTI','CHOCOLATE','WATERMELON','SANDWICH','POPCORN','BROCCOLI','CUPCAKE','AVOCADO','MARSHMALLOW','NOODLES','STRAWBERRY'],
space:['ROCKET','GALAXY','ASTRONAUT','METEOR','COMET','PLANET','ECLIPSE','TELESCOPE','ORBIT','SATURN','NEBULA','GRAVITY'],
fun:['BIRTHDAY','TREASURE','RAINBOW','DRAGON','CASTLE','PIRATE','BALLOON','SKATEBOARD','ADVENTURE','UNICORN','TRAMPOLINE','FIREWORKS']};
const CLUES={
PENGUIN:'A black-and-white bird that can’t fly but loves swimming.',GIRAFFE:'The tallest animal on land.',DOLPHIN:'A smart sea mammal that clicks and whistles.',KANGAROO:'It hops and carries its baby in a pouch.',ELEPHANT:'The biggest land animal, with a long trunk.',BUTTERFLY:'It starts as a caterpillar, then grows colorful wings.',OCTOPUS:'A sea creature with eight arms.',CHEETAH:'The fastest land animal, covered in spots.',PARROT:'A colorful bird that can copy human words.',TURTLE:'A slow walker that carries its home on its back.',HEDGEHOG:'A small spiky animal that curls into a ball.',FLAMINGO:'A pink bird that often stands on one leg.',
PANCAKE:'A flat breakfast treat you flip in a pan, often with syrup.',SPAGHETTI:'Long thin pasta, famous with meatballs.',CHOCOLATE:'A sweet treat made from cocoa beans.',WATERMELON:'A big green summer fruit, red and juicy inside.',SANDWICH:'Fillings tucked between two slices of bread.',POPCORN:'A snack that pops when heated, popular at the movies.',BROCCOLI:'A green vegetable that looks like a tiny tree.',CUPCAKE:'A small cake baked in a paper cup, with frosting.',AVOCADO:'A green fruit with a big pit, used for guacamole.',MARSHMALLOW:'A soft, fluffy candy you can toast over a campfire.',NOODLES:'Long strands often eaten in soup or stir-fry.',STRAWBERRY:'A red fruit with tiny seeds on the outside.',
ROCKET:'A vehicle that blasts off into space.',GALAXY:'A huge group of stars, like the Milky Way.',ASTRONAUT:'A person who travels to space.',METEOR:'A shooting star streaking across the night sky.',COMET:'An icy space traveler with a glowing tail.',PLANET:'Earth, Mars and Venus are all examples.',ECLIPSE:'When the Moon blocks the Sun.',TELESCOPE:'A tool for looking at faraway stars.',ORBIT:'The path the Moon takes around Earth.',SATURN:'The planet with the famous rings.',NEBULA:'A giant colorful cloud of gas and dust in space.',GRAVITY:'The force that keeps your feet on the ground.',
BIRTHDAY:'The day you celebrate with cake and candles.',TREASURE:'Pirates bury it, and X marks the spot.',RAINBOW:'A colorful arch in the sky after rain and sunshine.',DRAGON:'A fire-breathing creature from fairy tales.',CASTLE:'A big stone home with towers, for kings and queens.',PIRATE:'A sailor on the high seas who says Arrr!',BALLOON:'It floats at a party when filled with helium.',SKATEBOARD:'A board with four wheels that you ride at the park.',ADVENTURE:'An exciting journey full of surprises.',UNICORN:'A magical horse with a single horn.',TRAMPOLINE:'You bounce high on this in the backyard.',FIREWORKS:'Colorful explosions in the sky at celebrations.'};
const TOP={animals:['🐾','Animals'],food:['🍕','Yummy Food'],space:['🚀','Outer Space'],fun:['🎉','Fun Stuff'],mix:['🎲','Surprise Mix'],friend:['✍️','Friend’s word']};
const WIN=['Frosty lives! ☃️🎉','Brr-illiant! You saved him!','Cool move! Frosty says thanks.','Chill out, you’re a word wizard!'];
const LOSE=['Splash! Frosty melted into a puddle. 💧','Oh no, he’s a puddle now!','Too hot to handle! The sun wins this time.'];
const OKS=['Nice one!','Ice find!','Cool guess!','Snow problem!'];
const NOS=['Uh-oh, the sun got closer!','Drip drip…','Frosty is sweating!','Not in this word!'];
const MAX=7,ROW=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const $=id=>document.getElementById(id);
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const pick=a=>a[Math.random()*a.length|0];
let cat='mix',word='',guessed=new Set(),wrong=0,over=true,hinted=false,last='',streak=0,bestS=+(store.get('sm-best')||0),soundOn=true,AC=null,custom='',customClue='';

function tone(f,d=.12,t=0,type='sine'){
  if(!soundOn)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==='suspended')AC.resume();
  const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(.16,s);g.gain.exponentialRampToValueAtTime(.001,s+d);
  o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+d)}catch(e){}
}
function sfx(k){
  if(k==='ok'){tone(700,.1,0,'triangle');tone(990,.14,.08,'triangle')}
  else if(k==='no'){tone(330,.12,0,'sine');tone(220,.2,.1,'sine')}
  else if(k==='win')[523,659,784,1047,1319].forEach((f,x)=>tone(f,.18,x*.11,'triangle'));
  else if(k==='lose')[392,311,262,196,130].forEach((f,x)=>tone(f,.22,x*.15,'triangle'));
  else if(k==='help')tone(760,.15);
}
function confetti(){
  if(reduced())return;
  const e=['❄️','⭐','☃️','✨','🧣'];
  for(let x=0;x<26;x++){
    const s=document.createElement('span');s.className='fall';
    s.textContent=e[x%e.length];s.style.left=Math.random()*95+'vw';
    s.style.animationDelay=Math.random()*.8+'s';
    document.body.appendChild(s);setTimeout(()=>s.remove(),3200);
  }
}
function setTheme(t){document.documentElement.dataset.theme=t;store.set('sm-theme',t);$('themeBtn').textContent=t==='dark'?'☀️ Light':'🌙 Dark'}
function setSound(on){soundOn=on;store.set('sm-sound',on?'1':'0');$('soundBtn').textContent=on?'🔊 Sound on':'🔇 Sound off'}
function view(id){['menu','game'].forEach(s=>{$(s).classList.toggle('hide',s!==id);if(s===id)$(s).style.display='flex'})}

function menu(){
  const t=$('topics');t.innerHTML='';
  ['animals','food','space','fun'].forEach(k=>{
    const b=document.createElement('button');b.innerHTML='<span>'+TOP[k][0]+'</span>'+TOP[k][1];b.onclick=()=>start(k);t.appendChild(b);
  });
  const m=document.createElement('button');m.className='wide';m.innerHTML='<span>🎲</span>Surprise Mix';m.onclick=()=>start('mix');t.appendChild(m);
  const f=document.createElement('button');f.className='wide fr';f.innerHTML='<span>✍️</span>Challenge a friend';f.onclick=()=>{$('friend').style.display='flex';$('fw').value='';$('ferr').textContent='';$('fw').focus()};t.appendChild(f);
  $('friend').style.display='none';view('menu');
}
function start(k){
  cat=k;
  if(k==='friend')word=custom;
  else{
    const list=k==='mix'?Object.values(WORDS).flat():WORDS[k];
    do{word=pick(list)}while(word===last&&list.length>1);
  }
  last=word;$('clue').textContent='🔎 Clue: '+(k==='friend'?(customClue||'No clue this time. Good luck!'):CLUES[word]);guessed=new Set();wrong=0;over=false;hinted=false;
  $('topic').textContent=TOP[k][1];$('stk').textContent=streak;$('bst').textContent=bestS;
  $('again').classList.add('hide');$('hintBtn').disabled=false;
  $('msg').textContent='Guess a letter to start!';
  buildKb();render();view('game');
}
function buildKb(){
  const kb=$('kb');kb.innerHTML='';
  ROW.forEach(r=>{
    const d=document.createElement('div');d.className='kr';
    [...r].forEach(c=>{const b=document.createElement('button');b.textContent=c;b.dataset.c=c;b.setAttribute('aria-label','Letter '+c);b.onclick=()=>guess(c);d.appendChild(b)});
    kb.appendChild(d);
  });
}
function render(){
  const w=$('word');w.innerHTML='';
  [...word].forEach(c=>{
    const s=document.createElement('span'),shown=guessed.has(c);
    s.textContent=shown||over&&wrong>=MAX?c:'';
    if(!shown&&over&&wrong>=MAX)s.className='miss';
    w.appendChild(s);
  });
  w.setAttribute('aria-label','Word: '+[...word].map(c=>guessed.has(c)||over&&wrong>=MAX?c:'blank').join(' '));
  $('lives').textContent='❄️'.repeat(MAX-wrong)+'💧'.repeat(wrong);
  $('lives').setAttribute('aria-label',(MAX-wrong)+' lives left');
  $('scene').style.setProperty('--w',wrong);
  for(let x=0;x<6;x++)$('p'+x).classList.toggle('gone',wrong>x);
  const man=$('man');
  man.style.transform='scaleY('+(1-wrong*.045)+')';
  man.style.opacity=wrong>=MAX?0:1;
  const p=$('puddle');p.setAttribute('rx',10+wrong*10);p.setAttribute('ry',4+wrong*1.8);
  document.querySelectorAll('.kr button').forEach(b=>{
    const c=b.dataset.c,used=guessed.has(c);
    b.disabled=used||over;
    b.classList.toggle('ok',used&&word.includes(c));
    b.classList.toggle('no',used&&!word.includes(c));
  });
  $('hintBtn').disabled=over||hinted||MAX-wrong<=1;
}
function guess(c){
  if(over||guessed.has(c))return;
  guessed.add(c);
  if(word.includes(c)){
    $('msg').textContent=pick(OKS);sfx('ok');
    if([...word].every(x=>guessed.has(x)))return win();
  }else{
    wrong++;$('msg').textContent=pick(NOS);sfx('no');
    if(wrong>=MAX)return lose();
  }
  render();
}
function win(){
  over=true;streak++;if(streak>bestS){bestS=streak;store.set('sm-best',bestS)}
  $('stk').textContent=streak;$('bst').textContent=bestS;
  $('msg').textContent=pick(WIN);render();$('again').classList.remove('hide');
  confetti();sfx('win');
}
function lose(){
  over=true;streak=0;$('stk').textContent=0;
  $('msg').textContent=pick(LOSE)+' The word was '+word+'.';render();
  $('again').classList.remove('hide');sfx('lose');
}
function hint(){
  if(over||hinted||MAX-wrong<=1)return;
  const left=[...new Set(word)].filter(c=>!guessed.has(c));
  if(!left.length)return;
  const c=pick(left);hinted=true;guessed.add(c);wrong++;sfx('help');
  $('msg').textContent='Hint: the word has the letter '+c+'. Frosty melted a bit!';
  if([...word].every(x=>guessed.has(x)))return win();
  render();
}
$('hintBtn').onclick=hint;
$('again').onclick=()=>{if(cat==='friend'){menu()}else start(cat)};
$('backBtn').onclick=menu;
$('fcancel').onclick=()=>{$('friend').style.display='none'};
$('fgo').onclick=()=>{
  const v=$('fw').value.trim().toUpperCase();
  if(!/^[A-Z]{3,12}$/.test(v)){$('ferr').textContent='Use 3 to 12 letters, A to Z only.';return}
  custom=v;customClue=$('fc').value.trim();$('fw').value='';$('fc').value='';start('friend');
};
$('fw').addEventListener('keydown',e=>{if(e.key==='Enter')$('fgo').click()});
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey||$('game').classList.contains('hide'))return;
  if(/^[a-zA-Z]$/.test(e.key))guess(e.key.toUpperCase());
});
$('themeBtn').onclick=()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
$('soundBtn').onclick=()=>{setSound(!soundOn);tone(660,.1)};
setTheme(store.get('sm-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
setSound(store.get('sm-sound')!=='0');
menu();
