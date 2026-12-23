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
   change of language or theme, and mood() picks the arcade background: home, play, last or won.
   cardInfo(card) is the line under a card on the deck page. */
const page={render(){},redraw(){},mood:()=>'home',cardInfo:()=>''};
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
/* A deck gives front(card) and back as HTML, and zoom(card) and zoomBack for the large view. fileDeck makes one from a
   folder with one picture per card, named rank then suit: AS, 2H, TD (ten), KC, the jokers 1J (red) and 2J (black), and 1B
   for the back. With `small`, the folder small/ holds light copies to play with, and the large pictures are only fetched for
   the large view. */
const fileDeck=(dir,ext='svg',{small=false}={})=>{
  const src=(n,sub='')=>`${ROOT}decks/${dir}/${sub}${n}.${ext}`,low=n=>src(n,small?'small/':''),name=c=>c.r?'A23456789TJQK'[c.r-1]+'SHCD'[c.s]:c.s?'1J':'2J';
  const img=n=>`<img src="${low(n)}" alt="" draggable="false">`;
  /* the light copy shows until the large picture is there */
  const big=n=>small?`<img src="${src(n)}" alt="" draggable="false" style="background:url('${low(n)}') 0 0/100% 100%">`:img(n);
  let kept;
  return {front:c=>img(name(c)),back:img('1B'),zoom:c=>big(name(c)),zoomBack:big('1B'),
    /* fetch every picture up front, so no card turns over blank. The back goes first: it is on screen from the start. */
    load(){kept??=['1B','1J','2J',...[...'A23456789TJQK'].flatMap(r=>[...'SHCD'].map(s=>r+s))].map(n=>Object.assign(new Image,{fetchPriority:n==='1B'?'high':'low',src:low(n)}))}};
};
/* To add a theme, add a line here. `table` is the look around the cards: a [data-table] block in the style sheet. */
const THEMES={
  balatro:{name:{en:'Balatro',nl:'Balatro'},table:'arcade',deck:fileDeck('balatro','png')},
  grimaud:{name:{en:'Grimaud, about 1900',nl:'Grimaud, rond 1900'},table:'lacquer',deck:fileDeck('grimaud','webp',{small:true})},
  cloisters:{name:{en:'Cloisters, about 1475',nl:'Cloisters, rond 1475'},table:'tapestry',deck:fileDeck('cloisters','webp',{small:true})},
  atlas:{name:{en:'Atlas, Russia',nl:'Atlas, Rusland'},table:'lattice',deck:fileDeck('atlas','webp',{small:true})},
  astronomia:{name:{en:'Astronomia, 1829',nl:'Astronomia, 1829'},table:'night',deck:fileDeck('astronomia','webp',{small:true})},
  solis:{name:{en:'Virgil Solis, about 1545',nl:'Virgil Solis, rond 1545'},table:'engraving',deck:fileDeck('solis','webp',{small:true})},
  muller:{name:{en:'Müller, Vienna 1809',nl:'Müller, Wenen 1809'},table:'salon',deck:fileDeck('muller','webp',{small:true})},
  matarelli:{name:{en:'Matarelli, about 1860',nl:'Matarelli, rond 1860'},table:'curtain',deck:fileDeck('matarelli','webp',{small:true})},
};
let theme=store.get('theme','balatro');if(theme==='classic')theme='grimaud'; /* the deck that grimaud replaced */
if(!Object.hasOwn(THEMES,theme))theme='balatro';
/* the deck on show on the deck page, or null */
let viewed=null;
const cardHTML=(c,k=theme)=>{const d=THEMES[k].deck;return `<span class="f back">${d.back}</span><span class="f front">${d.front(c)}</span>`};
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
    raf=0;if(THEMES[viewed??theme].table!=='arcade')return;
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
function setTheme(){document.documentElement.dataset.table=THEMES[viewed??theme].table;THEMES[theme].deck.load?.();sky()}
const useTheme=k=>{theme=$('theme').value=k;store.set('theme',k);setTheme();redraw();if(G)page.render()};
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
<button class="b" id="viewBtn" data-t="viewDeck"></button>
</div></dialog>`);
  if(game)$('rules').insertAdjacentHTML('afterbegin','<button class="b go x" id="closeRules" data-t="close"></button>');
  for(const [d,open,close] of [['rules','rulesBtn','closeRules'],['settings','setBtn','closeSet']]){
    if(!$(d))continue;
    $(open).onclick=()=>$(d).showModal();
    $(close).onclick=()=>$(d).close();
    $(d).onclick=e=>{if(e.target===$(d))$(d).close()};
  }
  $('lang').onchange=e=>{lang=e.target.value;store.set('lang',lang);setLang()};
  $('theme').onchange=e=>useTheme(e.target.value);
  setTheme();setLang();mountDecks();
}
