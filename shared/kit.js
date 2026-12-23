/* The kit: everything the games share. Load it before a game's own script. Pages open from disk too, so these are plain
   scripts and not modules. Its names are visible to every game script; a game keeps its own names in a block. */
const ROOT=new URL('..',document.currentScript.src).href;
const $=i=>document.getElementById(i), rnd=n=>Math.floor(Math.random()*n), pickOne=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* the prefix dates from when Cambio was the only game; keep it, or players lose their settings */
const store={get(k,d){try{return JSON.parse(localStorage.getItem('cambio-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cambio-'+k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const red=c=>c.s%2===1;
const BOTS=[
 {n:'Rosa',skin:'#e9a77c',hair:'#3a1a12',bg:'#ffcb2e',d:'<path d="M5 20C3 5 27 3 27 20l-4 6V14Q16 13 13 9 11 14 9 15v11z"/><circle cx="24" cy="9" r="4" fill="#fff"/>'},
 {n:'Tomás',skin:'#c98255',hair:'#1b1512',bg:'#8fd0e8',d:'<path d="M7 14Q7 5 16 5t9 9Q20 9 7 14zM11 21q5-4 10 0-5 1-10 0z"/>'},
 {n:'Inés',skin:'#f3c6a0',hair:'#c4511d',bg:'#3557cf',d:'<circle cx="16" cy="5" r="4"/><path d="M7 15Q7 6 16 6t9 9Q19 13 16 9 13 13 7 15z"/>'},
 {n:'Bruno',skin:'#8d5535',hair:'#e8e1d8',bg:'#f58d7e',d:'<path d="M8 17h16q0 11-8 11T8 17zm4 3h8q-4 4-8 0z" fill-rule="evenodd"/><path d="M6 11h20l-3-6H9z" fill="#1f3fa8"/>'},
 {n:'Lola',skin:'#d9966b',hair:'#5a2a7a',bg:'#fffdf8',d:'<path d="M6 22Q4 5 16 5t10 17h-3V13H9v9z"/>'}];
const face=b=>`<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="${b.bg}"/><path d="M5 32q2-7 11-7t11 7z" fill="${b.hair}" opacity=".55"/><ellipse cx="16" cy="17" rx="8" ry="9.500" fill="${b.skin}"/><g fill="#1b1512"><circle cx="13" cy="17" r="1.200"/><circle cx="19" cy="17" r="1.200"/></g><path d="M13.500 22q2.500 2 5 0" stroke="#1b1512" fill="none" stroke-linecap="round"/><g fill="${b.hair}">${b.d}</g></svg>`;

/* What a page fills in through boot(): render() draws the round, redraw() draws anything besides cards again after a
   change of language or theme, and mood() picks the arcade background: home, play, last or won. */
const page={render(){},redraw(){},mood:()=>'home'};
/* the current round of whatever game is open, or null on a start screen */
let G=null;

/* ---------- languages ---------- */
const RN={en:['joker','ace','2','3','4','5','6','7','8','9','10','jack','queen','king'],nl:['joker','aas','2','3','4','5','6','7','8','9','10','boer','vrouw','heer']};
const SN={en:['spades','hearts','clubs','diamonds'],nl:['schoppen','harten','klaveren','ruiten']};
const num=n=>n<0?'−'+-n:''+n;
const bot=p=>BOTS[p-1].n;
const nameOf=c=>!c.r?'joker':lang==='nl'?SN.nl[c.s]+(c.r>1&&c.r<11?' ':'')+RN.nl[c.r]:`${RN.en[c.r]} of ${SN.en[c.s]}`;
const TEXT={
en:{allGames:'All games',settings:'Settings',language:'Language',theme:'Theme',rules:'Rules',newGame:'New game',close:'Close',
 opponents:'Opponents',level:'Difficulty',lvl0:'Easy',lvl1:'Medium',lvl2:'Hard',deal:'Deal the cards',you:'You',faceDown:'face down',again:'Deal again',change:'Change setup'},
nl:{allGames:'Alle spellen',settings:'Instellingen',language:'Taal',theme:'Thema',rules:'Regels',newGame:'Nieuw spel',close:'Sluiten',
 opponents:'Tegenstanders',level:'Niveau',lvl0:'Makkelijk',lvl1:'Gemiddeld',lvl2:'Moeilijk',deal:'Deel de kaarten',you:'Jij',faceDown:'gesloten',again:'Deel opnieuw',change:'Wijzig spelopties'}};
/* a game adds its own texts, in both languages */
const addText=x=>{for(const l in TEXT)Object.assign(TEXT[l],x[l])};
/* a saved choice wins, then the first browser language we have, then English */
let lang=store.get('lang',null);
if(!TEXT[lang])lang=(navigator.languages||[navigator.language]).map(l=>String(l).slice(0,2).toLowerCase()).find(l=>TEXT[l])||'en';
const t=(k,...a)=>{const x=TEXT[lang][k];return typeof x==='function'?x(...a):x};

/* ---------- themes ---------- */
/* A deck gives front(card) and back as HTML. fileDeck makes one from a folder with one picture per card, named rank then
   suit: AS, 2H, TD (ten), KC, the jokers 1J (red) and 2J (black), and 1B for the back. */
const fileDeck=(dir,ext='svg')=>{
  const src=n=>`${ROOT}decks/${dir}/${n}.${ext}`,img=n=>`<img src="${src(n)}" alt="" draggable="false">`,name=c=>c.r?'A23456789TJQK'[c.r-1]+'SHCD'[c.s]:c.s?'1J':'2J';
  let kept;
  return {front:c=>img(name(c)),back:img('1B'),
    /* fetch every picture up front, so no card turns over blank */
    load(){kept??=['1B','1J','2J',...[...'A23456789TJQK'].flatMap(r=>[...'SHCD'].map(s=>r+s))].map(n=>Object.assign(new Image,{src:src(n)}))}};
};
/* Drawn decks: SVG made here instead of picture files, on a card of 100 by 140. drawnDeck takes the style of one deck:
   ink [black, red], paper(card) for the background, art(card) for the middle, and back. */
const SUITS=['M0-10C4-5 10-2 10 3A5 5 0 0 1 1.5 5.5L3.5 10H-3.5L-1.5 5.5A5 5 0 0 1-10 3C-10-2-4-5 0-10Z','M0 9C-4 4-10 1-10-4A5 5 0 0 1 0-5A5 5 0 0 1 10-4C10 1 4 4 0 9Z','M0-10A4.6 4.6 0 0 1 4-3.2A4.6 4.6 0 1 1 1.5 4L3.5 10H-3.5L-1.5 4A4.6 4.6 0 1 1-4-3.2A4.6 4.6 0 0 1 0-10Z','M0-10L8 0L0 10L-8 0Z'];
const STAR='M0-10L2.6-3.6L9.5-3.1L4.2 1.4L5.9 8.1L0 4.5L-5.9 8.1L-4.2 1.4L-9.5-3.1L-2.6-3.6Z';
const at=(d,x,y,k=1,more='')=>`<path d="${d}" transform="translate(${x} ${y}) scale(${k})" ${more}/>`;
const around=(n,f)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n})">${f(i)}</g>`).join('');
const rankName=c=>c.r?c.r===10?'10':'A23456789TJQK'[c.r-1]:'';
/* the usual places for the suit marks, as [column, height] */
const PIPS=(()=>{
  const two=(...ys)=>ys.flatMap(y=>[[0,y],[2,y]]),mid=(...ys)=>ys.map(y=>[1,y]),four=two(28,56,84,112);
  return {2:mid(28,112),3:mid(28,70,112),4:two(28,112),5:[...two(28,112),...mid(70)],6:two(28,70,112),7:[...two(28,70,112),...mid(49)],8:[...two(28,70,112),...mid(49,91)],9:[...four,...mid(70)],10:[...four,...mid(42,98)]};
})();
const pips=c=>c.r===1?at(SUITS[c.s],50,70,2.6):PIPS[c.r].map(([x,y])=>at(SUITS[c.s],34+x*16,y,y>70?-.8:.8)).join('');
const drawnDeck=o=>{
  const svg=x=>`<svg viewBox="0 0 100 140" aria-hidden="true">${x}</svg>`;
  const corner=c=>c.r?`<text x="13" y="24" text-anchor="middle" font-size="22" font-weight="700" ${c.r===10?'textLength="19" lengthAdjust="spacingAndGlyphs"':''}>${rankName(c)}</text>${at(SUITS[c.s],13,35,.7)}`:at(STAR,13,17,.9);
  return {back:svg(o.back),front:c=>{
    const k=corner(c),word=c.r?'':'<text x="50" y="127" text-anchor="middle" font-size="13" font-weight="700" textLength="44">JOKER</text>';
    return svg(`${o.paper(c)}<g fill="${o.ink[c.s%2]}">${k}<g transform="rotate(180 50 70)">${k}</g>${o.art(c)}${word}</g>`);
  }};
};

/* neon: glowing tubes on dark cards. The glow is a wide see-through line below the thin bright one. */
const NEON=['#4de8ff','#ff5fa8'];
const tube=(d,x,y,k,col,w=2.4)=>[[w*3.6,.2],[w*2,.35],[w,1]].map(([sw,op])=>at(d,x,y,k,`fill="none" stroke="${col}" stroke-width="${sw/Math.abs(k)}" stroke-opacity="${op}" stroke-linejoin="round" stroke-linecap="round"`)).join('');
const neonDeck=drawnDeck({ink:NEON,
  paper:c=>`<path d="M0 0H100V140H0Z" fill="#120a2a"/><rect x="3" y="3" width="94" height="134" rx="7" fill="none" stroke="${NEON[c.s%2]}" stroke-opacity=".55" stroke-width="1.5"/>`,
  art(c){
    const col=NEON[c.s%2],gold='#ffd84d';
    if(!c.r)return tube('M4-30L-16 6H-2L-6 30L16-8H2Z',50,66,1.2,col)+tube(STAR,24,96,.6,gold,1.6)+tube(STAR,76,42,.6,gold,1.6);
    if(c.r===1)return tube(SUITS[c.s],50,70,2.9,col,3);
    if(c.r<11)return PIPS[c.r].map(([x,y])=>tube(SUITS[c.s],34+x*16,y,y>70?-.72:.72,col,1.6)).join('');
    const top={11:'M-15 5V-5L-7 0L0-8L7 0L15-5V5Z',12:'M-18 6Q0 0 18 6L14-6L7-1L0-12L-7-1L-14-6Z',13:'M-18 6H18L21-12L10-3L0-16L-10-3L-21-12Z'}[c.r];
    return tube(top,50,40,1,gold,2)+tube({11:'M8-20V8Q8 20-3 20Q-13 20-13 9',12:'M0-20A15 20 0 1 1-.1-20ZM4 8L15 21',13:'M-11-20V20M13-20L-11 3M-3-4L14 20'}[c.r],50,76,1,col,3)+tube(SUITS[c.s],50,113,.7,col,1.6);
  },
  back:'<path d="M0 0H100V140H0Z" fill="#1c0f45"/><rect x="5" y="5" width="90" height="130" rx="6" fill="none" stroke="#ff5fa8" stroke-width="2"/>'+[44,33,22].map((r,i)=>tube(`M0-${r*1.3}L${r*.8} 0L0 ${r*1.3}L-${r*.8} 0Z`,50,70,1,NEON[i%2],2)).join('')+tube(STAR,50,70,.9,'#ffd84d',1.8),
});

/* sun and moon: indigo and rust on cream. The jack is a comet, the queen the moon and the king the sun. */
const SKY=['#1f3a6e','#b8452a'],GOLD='#e3a63a',CREAM='#f7eeda';
const calmFace=(y=0)=>`<g fill="none" stroke="${CREAM}" stroke-width="1.8" stroke-linecap="round"><path d="M-8 ${y-4}q3-3 6 0M2 ${y-4}q3-3 6 0M0 ${y-2}v5M-5 ${y+7}q5 4 10 0"/></g>`;
const rays=(n,a,b,w)=>around(n,i=>`<path d="M${-w} ${-a}L0 ${i%2?-b:-b+5}L${w} ${-a}Z"/>`);
const skyDeck=drawnDeck({ink:SKY,
  paper:()=>`<path d="M0 0H100V140H0Z" fill="${CREAM}"/>`,
  art(c){
    const ink=SKY[c.s%2],mid=x=>`<g transform="translate(50 70)">${x}</g>`,stars=(...p)=>`<g fill="${GOLD}">${p.map(([x,y,k])=>at(STAR,x,y,k)).join('')}</g>`;
    if(!c.r)return mid(`<g fill="${GOLD}">${rays(16,19,33,4)}</g><circle r="20"/><path d="M-14 0Q0-14 14 0Q0 14-14 0Z" fill="${CREAM}"/><circle r="6" fill="${GOLD}"/><circle r="2.8"/>`);
    if(c.r===1)return mid(`<g fill="${GOLD}">${rays(20,30,42,3)}</g>`)+at(SUITS[c.s],50,70,2.3);
    if(c.r<11)return pips(c);
    if(c.r===11)return `<path d="M58 58Q44 78 27 113Q52 96 72 74Z" fill="${GOLD}"/><path d="M56 62Q46 82 40 104Q56 88 68 70Z"/>`+at(STAR,62,55,2.1)+stars([32,62,.5],[72,96,.5],[40,38,.4]);
    if(c.r===12)return mid(`<path d="M12-32A33 33 0 1 0 28 18A26 26 0 0 1 12-32Z"/><g transform="translate(-14 2) scale(.8)">${calmFace()}</g>`)+stars([70,58,1],[78,78,.5],[62,82,.5]);
    return mid(`<g fill="${GOLD}">${rays(16,18,37,5)}</g><circle r="21"/>${calmFace()}`);
  },
  back:`<path d="M0 0H100V140H0Z" fill="${CREAM}"/><rect x="5" y="5" width="90" height="130" rx="3" fill="${SKY[0]}"/><g fill="none" stroke="${GOLD}" stroke-width="1.6"><path d="M9 9H91V131H9Z"/><circle cx="50" cy="70" r="32"/></g><g fill="${GOLD}"><g transform="translate(50 70)">${rays(16,15,29,4)}<circle r="16"/></g><path d="M56 57A14 14 0 1 0 56 83A11 13 0 0 1 56 57Z" fill="${SKY[0]}"/>${[[20,20],[80,20],[20,120],[80,120]].map(([x,y])=>at(STAR,x,y,.8)).join('')}</g>`,
});

/* critters: a frog for the jack, a cat for the queen, a bear for the king and a fox for the joker */
const CRIT=['#22595c','#d5503f'];
const eyes=(x,y,r=2.8)=>`<g fill="#2b2b33"><circle cx="${-x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r}"/></g><g fill="#fff"><circle cx="${1-x}" cy="${y-1}" r="${r/3}"/><circle cx="${x+1}" cy="${y-1}" r="${r/3}"/></g>`;
const mouth=(y,w=4)=>`<path d="M${-w} ${y}q${w/2} ${w*.8} ${w} 0q${w/2} ${w*.8} ${w} 0" fill="none" stroke="#2b2b33" stroke-width="1.6" stroke-linecap="round"/>`;
const crown=(y,d)=>`<path d="${d}" transform="translate(0 ${y})" fill="#ffc94d" stroke="#d99a1e" stroke-width="1.2" stroke-linejoin="round"/>`;
const CRITTER={
  11:'<g fill="#7dbb57"><circle cx="-12" cy="-15" r="8"/><circle cx="12" cy="-15" r="8"/><ellipse rx="23" ry="18"/></g><g fill="#fff"><circle cx="-12" cy="-16" r="5.4"/><circle cx="12" cy="-16" r="5.4"/></g>'+eyes(12,-16,3.2)+'<path d="M-12 4Q0 14 12 4" fill="none" stroke="#2b2b33" stroke-width="1.8" stroke-linecap="round"/><g fill="#f59a8b"><circle cx="-16" cy="3" r="3"/><circle cx="16" cy="3" r="3"/></g>',
  12:'<g fill="#8d86a8"><path d="M-20-2L-19-25L-5-15ZM20-2L19-25L5-15Z"/><ellipse rx="21" ry="18"/></g><path d="M-16-10L-16-19L-9-14ZM16-10L16-19L9-14Z" fill="#f7b7b2"/><ellipse cy="7" rx="10" ry="7" fill="#f3eef8"/>'+eyes(9,-2,3)+'<path d="M-2.5 4H2.5L0 7Z" fill="#e0706a"/>'+mouth(8,3.5)+'<path d="M-14 6l-11-2M-14 9l-11 2M14 6l11-2M14 9l11 2" stroke="#5d5678" stroke-width="1.2" stroke-linecap="round"/>'+crown(-17,'M-9 4L-10-6L-4-1L0-9L4-1L10-6L9 4Z'),
  13:'<g fill="#a8703f"><circle cx="-17" cy="-14" r="8"/><circle cx="17" cy="-14" r="8"/><ellipse rx="23" ry="20"/></g><g fill="#e8bf8c"><circle cx="-17" cy="-14" r="4"/><circle cx="17" cy="-14" r="4"/><ellipse cy="8" rx="11" ry="8.5"/></g>'+eyes(9,-3,3)+'<ellipse cy="4" rx="4" ry="2.8" fill="#2b2b33"/>'+mouth(9)+crown(-19,'M-13 5V-11L-6-4L0-13L6-4L13-11V5Z'),
  0:'<g fill="#ee8a3c"><path d="M-23-24L-3-14L-20 2ZM23-24L3-14L20 2Z"/><path d="M-23-4Q-20-17 0-17Q20-17 23-4Q16 12 0 20Q-16 12-23-4Z"/></g><path d="M-23-4Q-12-2 0 8Q12-2 23-4Q16 12 0 20Q-16 12-23-4Z" fill="#fff6e8"/>'+eyes(9,-4,3)+'<ellipse cy="17" rx="3.6" ry="2.8" fill="#2b2b33"/>',
};
const critterDeck=drawnDeck({ink:CRIT,
  paper:c=>`<path d="M0 0H100V140H0Z" fill="#fffaf0"/>${c.r>1&&c.r<11?'':`<rect x="24" y="22" width="52" height="96" rx="16" fill="${c.s%2?'#fbd9cf':'#cfe8e0'}"/>`}`,
  art(c){
    if(c.r===1)return at(SUITS[c.s],50,70,2.3)+`<g transform="translate(50 ${[78,64,66,68][c.s]}) scale(.8)">${eyes(7,0,3)}<path d="M-3 5q3 3 6 0" fill="none" stroke="#2b2b33" stroke-width="1.8" stroke-linecap="round"/></g>`;
    if(c.r&&c.r<11)return pips(c);
    const hat=c.r?'':'<g stroke="#fffaf0" stroke-width="1"><path d="M0-14Q-8-34-24-29Q-19-22-17-12Z" fill="#d5503f"/><path d="M0-14Q8-34 24-29Q19-22 17-12Z" fill="#22898c"/></g><g fill="#ffc94d"><circle cx="-25" cy="-28" r="3.4"/><circle cx="25" cy="-28" r="3.4"/></g>';
    return `${c.r?`<path d="M28 116Q28 88 50 88Q72 88 72 116Q72 118 60 118H40Q28 118 28 116Z"/>${at(SUITS[c.s],50,107,.8,'fill="#fffaf0"')}`:''}<g transform="translate(50 ${c.r?70:74})">${CRITTER[c.r]}${hat}</g>`;
  },
  back:(()=>{const paw='<ellipse cy="4" rx="6.5" ry="5.2"/><circle cx="-7" cy="-3" r="2.6"/><circle cx="-2.6" cy="-6.6" r="2.7"/><circle cx="2.6" cy="-6.6" r="2.7"/><circle cx="7" cy="-3" r="2.6"/>';
    return `<path d="M0 0H100V140H0Z" fill="#fffaf0"/><rect x="6" y="6" width="88" height="128" rx="8" fill="#ef8354"/><g fill="#ffd9b8">${[[27,30,-15],[73,30,15],[50,50,0],[27,70,-15],[73,70,15],[50,90,0],[27,110,-15],[73,110,15]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})">${paw}</g>`).join('')}</g>`})(),
});

/* To add a theme, add a line here. `table` is the look around the cards: a [data-table] block in the style sheet. */
const THEMES={
  balatro:{name:{en:'Balatro',nl:'Balatro'},table:'arcade',deck:fileDeck('balatro','png')},
  classic:{name:{en:'Classic cards',nl:'Klassieke kaarten'},table:'felt',deck:fileDeck('classic')},
  neon:{name:{en:'Neon',nl:'Neon'},table:'neon',deck:neonDeck},
  sky:{name:{en:'Sun and moon',nl:'Zon en maan'},table:'sky',deck:skyDeck},
  critters:{name:{en:'Critters',nl:'Beestjes'},table:'meadow',deck:critterDeck},
};
let theme=store.get('theme','balatro');if(!Object.hasOwn(THEMES,theme))theme='balatro';
const cardHTML=c=>{const d=THEMES[theme].deck;return `<span class="f back">${d.back}</span><span class="f front">${d.front(c)}</span>`};
/* a card from its code: 'QS', 'TH', '1J' */
const cardOf=x=>x[1]==='J'&&'12'.includes(x[0])?{r:0,s:x[0]==='1'?1:0}:{r:'A23456789TJQK'.indexOf(x[0])+1,s:'SHCD'.indexOf(x[1])};
const drawFans=()=>document.querySelectorAll('[data-fan]').forEach(e=>e.innerHTML=e.dataset.fan.split(' ').map(x=>`<div class="c up">${cardHTML(cardOf(x))}</div>`).join(''));

/* ---------- cards on the table ---------- */
const els=new Map();
const elOf=c=>{
  if(!els.has(c.id)){const e=document.createElement('button');e.type='button';e.className='c';e.dataset.id=c.id;e.card=c;e.innerHTML=cardHTML(c);els.set(c.id,e)}
  return els.get(c.id);
};
const clearCards=()=>{els.forEach(e=>e.remove());els.clear()};
/* where every card is now. Take it before a render, and pass each card's old place to glide() after. */
const places=()=>{const m=new Map();els.forEach((e,id)=>{if(e.isConnected)m.set(id,e.getBoundingClientRect())});return m};
function glide(e,b,z=''){
  if(calm.matches)return;
  const n=e.getBoundingClientRect(),dx=b.left-n.left,dy=b.top-n.top;
  if(!n.width||Math.abs(dx)+Math.abs(dy)<=3)return;
  e.getAnimations().forEach(x=>x.cancel());
  e.style.zIndex=90;const an=e.animate([{transformOrigin:'0 0',transform:`translate(${dx}px,${dy}px) scale(${b.width/n.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:380,easing:'cubic-bezier(.3,.8,.3,1)'});
  an.onfinish=()=>e.style.zIndex=z;
}
const flipOver=e=>{if(!calm.matches)e.querySelectorAll('.f').forEach(f=>f.animate([{transform:'scaleX(0)'},{transform:'none'}],{duration:200}))};
function put(slot,cards){
  const want=cards.filter(Boolean).map(elOf);
  [...slot.children].forEach(e=>{if(!want.includes(e))e.remove()});
  want.forEach(e=>{if(e.parentNode!==slot)slot.append(e)});
}

/* ---------- messages and questions ---------- */
const wait=ms=>{const g=G;return new Promise(ok=>{const go=()=>{if(G!==g)return;if(g.hold||document.querySelector('dialog[open]'))setTimeout(go,150);else ok()};setTimeout(go,ms)})};
/* messages are kept as key and values, so a language change can rewrite them */
const say=(...m)=>{G.msg=m;$('say').textContent=t(...m)};
function acts(){
  const a=G.asks[G.asks.length-1],had=$('acts').contains(document.activeElement);
  $('acts').innerHTML='';
  (a?.btns||[]).forEach(([k,v,go],i)=>{const b=document.createElement('button');b.className='b'+(go?' go':'');b.id='act'+i;b.dataset.t=k;b.textContent=t(k);b.onclick=()=>answer({v});$('acts').append(b)});
  if(had)$('acts').firstChild?.focus();
}
/* a question for the human: resolves {v} for a button, or whatever the game passes to answer() for a card */
function ask(o){return new Promise(ok=>{o.ok=ok;G.asks.push(o);say(...o.msg);acts();page.render()})}
function answer(r){const a=G.asks.pop();if(!a)return;const n=G.asks[G.asks.length-1];if(n)say(...n.msg);acts();page.render();a.ok(r)}

/* ---------- background and card effects ---------- */
/* arcade background: a slow paint swirl, drawn small and scaled up so the pixels show */
const sky=(()=>{
  const cv=$('sky'),gl=cv.getContext('webgl',{antialias:false});if(!gl)return()=>{};
  const sh=(k,src)=>{const o=gl.createShader(k);gl.shaderSource(o,src);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec2 z;uniform float t;uniform vec3 a,b,c;
void main(){vec2 u=(gl_FragCoord.xy-.5*z)/min(z.x,z.y);float r=length(u),g=atan(u.y,u.x)+2.6*exp(-1.5*r)+t*.03;
vec2 p=r*vec2(cos(g),sin(g))*5.;
for(int i=1;i<6;i++){float f=float(i);p+=vec2(sin(p.y*1.25+t*.21+f),cos(p.x*1.1-t*.17+f*1.7))*.95/(1.+.2*f);}
float v=.5+.5*sin(p.x+p.y*.8),w=.5+.5*cos(p.x*.7-p.y);
vec3 k=mix(a,b,smoothstep(.42,.5,v));k=mix(k,c,smoothstep(.7,.76,w)*.85);gl_FragColor=vec4(k*(1.-.22*r),1.);}`));
  gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return()=>{};
  gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.bindAttribLocation(pr,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n),uz=U('z'),ut=U('t'),uc=['a','b','c'].map(U);
  const MOOD={home:[.66,.17,.17,.08,.33,.55,.09,.14,.18],play:[.13,.37,.31,.09,.27,.25,.17,.46,.37],last:[.42,.14,.38,.22,.10,.30,.62,.20,.27],won:[.72,.43,.10,.50,.25,.07,.13,.35,.52]};
  let now=[...MOOD.home],raf=0,seen=0;
  const draw=ms=>{
    raf=0;if(THEMES[theme].table!=='arcade')return;
    const still=calm.matches;
    if(still||ms-seen>33){
      seen=ms;const w=Math.ceil(innerWidth/4),h=Math.ceil(innerHeight/4);
      if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
      const m=MOOD[page.mood()];
      now=now.map((x,i)=>still?m[i]:x+(m[i]-x)*.05);
      gl.uniform2f(uz,w,h);gl.uniform1f(ut,still?20:ms/1000);uc.forEach((l,i)=>gl.uniform3fv(l,now.slice(i*3,i*3+3)));gl.drawArrays(gl.TRIANGLES,0,3);
    }
    if(!still)raf=requestAnimationFrame(draw);
  };
  const start=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  addEventListener('resize',start);calm.addEventListener('change',start);
  return start;
})();
/* cards lean towards the pointer */
document.addEventListener('pointermove',ev=>{
  const e=ev.pointerType==='mouse'&&ev.target.closest?.('.c');if(!e)return;
  const b=e.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width-.5,y=(ev.clientY-b.top)/b.height-.5;
  e.style.setProperty('--rx',(-y*28).toFixed(1)+'deg');e.style.setProperty('--ry',(x*28).toFixed(1)+'deg');
});
/* ---------- page: header, settings, language and theme ---------- */
const opts=(f,name,list,cur)=>$(f).insertAdjacentHTML('beforeend',list.map(([v,l,k])=>`<label><input type="radio" name="${name}" id="${name}${v}" value="${v}" ${v===cur?'checked':''}><span ${k?`data-t="${k}"`:''}>${l}</span></label>`).join(''));
function setLang(){
  document.documentElement.lang=$('lang').value=lang;document.title=t('title');
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  document.querySelectorAll('[data-ta]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.ta)));
  document.querySelectorAll('#rules>[lang]').forEach(e=>e.hidden=e.lang!==lang);
  $('theme').innerHTML=Object.entries(THEMES).map(([k,x])=>`<option value="${k}">${x.name[lang]}</option>`).join('');$('theme').value=theme;
  redraw();
  if(!G)return;
  if(G.msg)say(...G.msg);page.render();
}
/* draw every card again, after a change of language or theme */
function redraw(){drawFans();els.forEach(e=>e.innerHTML=cardHTML(e.card));page.redraw()}
function setTheme(){document.documentElement.dataset.table=THEMES[theme].table;THEMES[theme].deck.load?.();sky()}
/* start screen or table */
function showTable(on){$('start').hidden=on;$('table').hidden=$('newBtn').hidden=!on;sky()}
/* Call once, at the end of a page's script. Adds the header and the settings dialog, and wires the rules dialog when the
   page has one. `name` is the text key of the heading. */
function boot(o){
  Object.assign(page,o);
  const game=!!$('rules'),icon=d=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  $('app').insertAdjacentHTML('afterbegin',`<header>${game?`<a class="b quiet" id="homeBtn" href="${ROOT}index.html" data-ta="allGames">${icon('<path d="M15 5l-7 7 7 7"/>')}</a>`:''}<h1 data-t="${o.name}"></h1>${game?'<button class="b quiet" id="rulesBtn" data-t="rules"></button><button class="b quiet" id="newBtn" data-t="newGame" hidden></button>':''}<button class="b quiet" id="setBtn" data-ta="settings">${icon('<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>')}</button></header>`);
  document.body.insertAdjacentHTML('beforeend',`<dialog id="settings" data-ta="settings"><button class="b go x" id="closeSet" data-t="close"></button><div>
<h2 data-t="settings"></h2>
<label><span data-t="language"></span><select class="b quiet" id="lang"><option value="en" lang="en">English</option><option value="nl" lang="nl">Nederlands</option></select></label>
<label><span data-t="theme"></span><select class="b quiet" id="theme"></select></label>
</div></dialog>`);
  if(game)$('rules').insertAdjacentHTML('afterbegin','<button class="b go x" id="closeRules" data-t="close"></button>');
  for(const [d,open,close] of [['rules','rulesBtn','closeRules'],['settings','setBtn','closeSet']]){
    if(!$(d))continue;
    $(open).onclick=()=>$(d).showModal();
    $(close).onclick=()=>$(d).close();
    $(d).onclick=e=>{if(e.target===$(d))$(d).close()};
  }
  $('lang').onchange=e=>{lang=e.target.value;store.set('lang',lang);setLang()};
  $('theme').onchange=e=>{theme=e.target.value;store.set('theme',theme);setTheme();redraw();if(G)page.render()};
  setTheme();setLang();
}
