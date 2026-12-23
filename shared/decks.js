/* The deck page: every card of a deck and its history, on top of whatever page is open. Load it after kit.js; boot() calls
   mountDecks(). */
/* The history on the deck page. `about` says where the deck comes from. `past` is a list of [when, what], oldest first. */
const STORY={
en:{
 balatro:{about:'The card art from the video game Balatro, with the back of its Red Deck. The pictures come from the Balatro Wiki.',past:[
  ['2021','An anonymous solo developer, known as LocalThunk, starts work on the game. Its name is a Latin word for a jester or buffoon.'],
  ['20 February 2024','Playstack publishes Balatro for Windows and consoles. Phones follow in September.'],
  ['2025','Balatro is Game of the Year at the Game Developers Choice Awards.']]},
 classic:{about:'A free deck by Adrian Kennard in the English pattern, the best-known card design in the world. The court cards follow 19th-century designs by Charles Goodall & Son.',past:[
  ['Around 1480','Card makers in Rouen, France, start to export cards to England. The English pattern grows out of theirs.'],
  ['1850s','The joker probably starts in the United States, as an extra trump for the game of euchre.'],
  ['19th century','Goodall & Son rework the old Rouen figures. Cards also get corner letters, rounded corners and pictures that read both ways up.'],
  ['2018','Adrian Kennard publishes his deck in the public domain (CC0).']]},
 cloisters:{about:'A hand-painted deck from the Burgundian Netherlands, now in The Met Cloisters in New York. It is the only known complete deck of illuminated ordinary playing cards from the 15th century. The suits come from the hunt: hound tethers are spades, horns are hearts, game nooses are clubs and dog collars are diamonds. The corner letters, crown jokers and back are modern additions by Mardeg (CC0).',past:[
  ['Around 1475-1480','The deck is painted. The cards look hardly used, if at all.'],
  ['1983','The deck enters the Cloisters Collection of the Metropolitan Museum of Art.']]},
 atlas:{about:'The best-known Russian deck, called Atlasnye, or satin. The court cards are by the painter Adolf Charlemagne. These pictures are Dmitry Fomin’s redrawing of the original cards.',past:[
  ['19th century','Charlemagne draws the court cards for the Imperial Playing Card Factory in Saint Petersburg. The design is usually dated to 1862.'],
  ['20th century','The deck stays in print after the revolution and becomes the everyday deck of the Soviet Union.'],
  ['2014','Dmitry Fomin publishes his redrawing in the public domain (CC0).'],
  ['2026','Dbojan77 publishes a version with English corner letters (CC0), the one shown here.']]},
 astronomia:{about:'A deck from London about the night sky. Each suit is a season, and the cards show planets, comets, the sun, the moon and constellations. Neptune is missing, because nobody had found it yet. The suit marks, corner letters, crown jokers and back are modern additions by Mardeg (CC0).',past:[
  ['1829','The deck is printed in London, with illustrations by Henry Corbould.'],
  ['1831','Francis Graham Moon publishes it again.']]}},
nl:{
 balatro:{about:'De kaarten uit de videogame Balatro, met de achterkant van het Red Deck. De plaatjes komen van de Balatro Wiki.',past:[
  ['2021','Een anonieme ontwikkelaar, bekend als LocalThunk, begint solo aan het spel. De naam is een Latijns woord voor nar of potsenmaker.'],
  ['20 februari 2024','Playstack brengt Balatro uit voor Windows en consoles. In september volgen telefoons.'],
  ['2025','Balatro is Game of the Year bij de Game Developers Choice Awards.']]},
 classic:{about:'Een gratis kaartspel van Adrian Kennard in het Engelse patroon, het bekendste kaartontwerp ter wereld. De plaatjes volgen 19e-eeuwse ontwerpen van Charles Goodall & Son.',past:[
  ['Rond 1480','Kaartenmakers in het Franse Rouen beginnen kaarten uit te voeren naar Engeland. Daaruit groeit het Engelse patroon.'],
  ['Jaren 1850','De joker ontstaat waarschijnlijk in de Verenigde Staten, als extra troef voor het spel euchre.'],
  ['19e eeuw','Goodall & Son bewerken de oude figuren uit Rouen. Kaarten krijgen ook letters in de hoeken, ronde hoeken en plaatjes zonder onder- of bovenkant.'],
  ['2018','Adrian Kennard geeft zijn kaarten vrij in het publieke domein (CC0).']]},
 cloisters:{about:'Een met de hand geschilderd kaartspel uit de Bourgondische Nederlanden, nu in The Met Cloisters in New York. Het is het enige bekende volledige spel van verluchte gewone speelkaarten uit de 15e eeuw. De kleuren komen uit de jacht: hondenkoppels zijn schoppen, hoorns zijn harten, wildstrikken zijn klaveren en halsbanden zijn ruiten. De hoekletters, kroonjokers en achterkant zijn moderne toevoegingen van Mardeg (CC0).',past:[
  ['Rond 1475-1480','De kaarten worden geschilderd. Ze zien er nauwelijks of niet gebruikt uit.'],
  ['1983','Het spel komt in de Cloisters-collectie van het Metropolitan Museum of Art.']]},
 atlas:{about:'Het bekendste Russische kaartspel, Atlasnye genoemd, wat satijn betekent. De plaatjes zijn van de schilder Adolf Charlemagne. Dit is de hertekening van de originele kaarten door Dmitry Fomin.',past:[
  ['19e eeuw','Charlemagne tekent de plaatjes voor de keizerlijke speelkaartenfabriek in Sint-Petersburg. Het ontwerp wordt meestal gedateerd op 1862.'],
  ['20e eeuw','Het spel blijft na de revolutie in druk en wordt het gewone kaartspel van de Sovjet-Unie.'],
  ['2014','Dmitry Fomin geeft zijn hertekening vrij in het publieke domein (CC0).'],
  ['2026','Dbojan77 publiceert een versie met Engelse hoekletters (CC0). Die zie je hier.']]},
 astronomia:{about:'Een kaartspel uit Londen over de sterrenhemel. Elke kleur is een seizoen, en de kaarten tonen planeten, kometen, de zon, de maan en sterrenbeelden. Neptunus ontbreekt, want die was nog niet ontdekt. De kleurtekens, hoekletters, kroonjokers en achterkant zijn moderne toevoegingen van Mardeg (CC0).',past:[
  ['1829','Het spel wordt gedrukt in Londen, met tekeningen van Henry Corbould.'],
  ['1831','Francis Graham Moon geeft het opnieuw uit.']]}}};
addText({
en:{viewDecks:'View the card decks',viewDeck:'View this deck',pickDeck:'Choose a deck',prevCard:'Previous',nextCard:'Next',extras:'Jokers and back',
 jokerOf:c=>c.s?'red joker':'black joker',back:'back of the cards',
 history:'History of this deck',useDeck:'Play with this deck',inUse:'You are playing with this deck'},
nl:{viewDecks:'Bekijk de kaartspellen',viewDeck:'Bekijk deze kaarten',pickDeck:'Kies een kaartspel',prevCard:'Vorige',nextCard:'Volgende',extras:'Jokers en achterkant',
 jokerOf:c=>c.s?'rode joker':'zwarte joker',back:'achterkant van de kaarten',
 history:'Geschiedenis van deze kaarten',useDeck:'Speel met deze kaarten',inUse:'Je speelt met deze kaarten'}});
function mountDecks(){
document.body.insertAdjacentHTML('beforeend',`<dialog id="decks" aria-labelledby="deckName"><header><h2 id="deckName"></h2><select class="b quiet" id="deckPick" data-ta="pickDeck"></select><button class="b go" id="closeDecks" data-t="close"></button></header>
<div id="deckBody"><div id="suits"></div><section id="story"></section></div></dialog>

<dialog id="zoom" aria-labelledby="zoomName"><div><div id="zoomCard" aria-hidden="true"></div><h2 id="zoomName" aria-live="polite"></h2><p id="zoomInfo"></p>
<nav><button class="b" id="prevCard" data-t="prevCard"></button><button class="b" id="nextCard" data-t="nextCard"></button><button class="b go" id="closeZoom" data-t="close"></button></nav></div></dialog>`);
/* The address says which deck is on show, as #deck=classic, so a deck can be linked and the back button closes it. */
const DECK=[...[0,1,2,3].flatMap(s=>Array.from({length:13},(_,i)=>({r:i+1,s}))),{r:0,s:0},{r:0,s:1},{back:true}];
const cap=x=>x[0].toUpperCase()+x.slice(1);
const showName=c=>cap(c.back?t('back'):c.r?nameOf(c):t('jokerOf',c));
const showCard=c=>c.back?`<span class="f back">${THEMES[viewed].deck.back}</span>`:cardHTML(c,viewed);
let zoomed=0;
function drawDecks(){
  const st=STORY[lang][viewed],mine=viewed===theme;
  $('deckName').textContent=THEMES[viewed].name[lang];
  $('deckPick').innerHTML=Object.entries(THEMES).map(([k,x])=>`<option value="${k}">${x.name[lang]}</option>`).join('');$('deckPick').value=viewed;
  const row=(title,from,to)=>`<section><h3>${title}</h3><div class="row">${DECK.slice(from,to).map((c,i)=>`<button type="button" class="c${c.back?'':' up'}" data-n="${from+i}" aria-label="${showName(c)}">${showCard(c)}</button>`).join('')}</div></section>`;
  $('suits').innerHTML=SN[lang].map((n,s)=>row(cap(n),s*13,s*13+13)).join('')+row(t('extras'),52,55);
  $('story').innerHTML=`<h3>${t('history')}</h3><p>${st.about}</p><ol>${st.past.map(([when,what])=>`<li><b>${when}</b>${what}</li>`).join('')}</ol><button class="b go" id="useDeck" ${mine?'disabled':''}>${t(mine?'inUse':'useDeck')}</button>`;
  $('useDeck').onclick=()=>{useTheme(viewed);location.hash=''};
}
function drawZoom(){
  const c=DECK[zoomed];
  $('zoomCard').innerHTML=`<div class="c${c.back?'':' up'}">${showCard(c)}</div>`;
  $('zoomName').textContent=showName(c);$('zoomInfo').textContent=c.back?'':page.cardInfo(c);
}
const step=n=>{zoomed=(zoomed+n+DECK.length)%DECK.length;drawZoom()};
function syncDeck(){
  const k=location.hash.startsWith('#deck=')?location.hash.slice(6):'',d=$('decks'),next=Object.hasOwn(THEMES,k)?k:null;
  if(next===viewed)return;
  viewed=next;setTheme();$('zoom').close();
  if(!viewed)return d.close();
  $('rules')?.close();$('settings').close();drawDecks();
  if(!d.open)d.showModal();
  d.scrollTop=0;
}
addEventListener('hashchange',syncDeck);
for(const b of [$('decksBtn'),$('viewBtn')])if(b)b.onclick=()=>{location.hash='deck='+theme};
$('deckPick').onchange=e=>location.replace('#deck='+e.target.value);
$('closeDecks').onclick=()=>$('decks').close();
$('decks').onclose=()=>{if(viewed)location.hash=''};
$('suits').onclick=e=>{const b=e.target.closest('[data-n]');if(b){zoomed=+b.dataset.n;drawZoom();$('zoom').showModal()}};
$('prevCard').onclick=()=>step(-1);$('nextCard').onclick=()=>step(1);
$('closeZoom').onclick=()=>$('zoom').close();
$('zoom').onclick=e=>{if(e.target===$('zoom'))$('zoom').close()};
$('zoom').onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();step(n)}};
/* leave the focus on the card that was last looked at */
$('zoom').onclose=()=>{if(viewed)$('suits').querySelector(`[data-n="${zoomed}"]`)?.focus()};
setLang();syncDeck();
}
