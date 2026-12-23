/* The deck page: every card of a deck and its history, on top of whatever page is open. Load it after kit.js; boot() calls
   mountDecks(). */
/* The history on the deck page. `about` says where the deck comes from. `past` is a list of [when, what], oldest first. */
const STORY={
en:{
 balatro:{about:'The card art from the video game Balatro, with the back of its Red Deck. The pictures come from the Balatro Wiki.',past:[
  ['2021','An anonymous solo developer, known as LocalThunk, starts work on the game. Its name is a Latin word for a jester or buffoon.'],
  ['20 February 2024','Playstack publishes Balatro for Windows and consoles. Phones follow in September.'],
  ['2025','Balatro is Game of the Year at the Game Developers Choice Awards.']]},
 grimaud:{about:'An everyday French-made deck in the English pattern, the best-known card design in the world. B.P. Grimaud of Paris sold it as American Playing Cards, in a wrapper with English text. The joker is called The Best Bower. Three of the aces have a 1 in the corner, as French cards do. The scans come from the French national library, and the small red stamps on some cards are the library’s.',past:[
  ['1848','Baptiste-Paul Grimaud starts his card factory in Paris. It grows into the largest in France.'],
  ['1850s','The joker probably starts in the United States, as an extra trump for the game of euchre. Early versions are often called the best bower.'],
  ['Around 1900','Grimaud publishes this deck, engraved by Bisson-Jacquet. The company wins prizes at the 1900 world fair in Paris.'],
  ['1916','Georges Marteau dies. He was Grimaud’s nephew and ran the company after him, with his brother Léo. His card collection, with this deck, goes to the French national library.']]},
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
  ['1831','Francis Graham Moon publishes it again.']]},
 solis:{about:'A deck of animals, designed and etched by the printmaker Virgil Solis of Nuremberg. Peacocks are spades, parrots are hearts, monkeys are clubs and lions are diamonds. The queens and kings ride horses. The pictures come from The World of Playing Cards.',past:[
  ['1514','Virgil Solis is born. His workshop in Nuremberg goes on to make about 2,000 prints.'],
  ['Around 1545','Solis makes this deck of 52 cards. He signs the four aces with his initials, VS.'],
  ['1562','Solis dies. No coloured copy of the deck is known.'],
  ['Today','The British Museum has a set, made up of originals and copies from the same period.']]},
 muller:{about:'A transformation deck: the suit signs are part of the picture, as hats, faces, lamps or flowers. The number cards show scenes from everyday life. The court cards wear what may be theatre costumes. The pictures come from The World of Playing Cards.',past:[
  ['1809','H.F. Müller publishes the deck in Vienna. His name is on the three of clubs and the king of diamonds.'],
  ['Around 1818','Müller publishes a second transformation deck, called Beatrice.']]},
 matarelli:{about:'An Italian transformation deck by the caricaturist Adolfo Matarelli, first called Album. The suit signs are hidden in street scenes, often with a moral or political hint. The pictures come from The World of Playing Cards.',past:[
  ['1832','Adolfo Matarelli is born. He later draws for the satirical magazine Il Lampione, founded by Carlo Collodi, the writer of Pinocchio.'],
  ['Around 1860','The printer G. Payer publishes the deck in Florence, in versions with 52 and 40 cards.'],
  ['1982','Vito Arienti publishes an uncoloured facsimile in Italy, called Carte Comiche.']]}},
nl:{
 balatro:{about:'De kaarten uit de videogame Balatro, met de achterkant van het Red Deck. De plaatjes komen van de Balatro Wiki.',past:[
  ['2021','Een anonieme ontwikkelaar, bekend als LocalThunk, begint solo aan het spel. De naam is een Latijns woord voor nar of potsenmaker.'],
  ['20 februari 2024','Playstack brengt Balatro uit voor Windows en consoles. In september volgen telefoons.'],
  ['2025','Balatro is Game of the Year bij de Game Developers Choice Awards.']]},
 grimaud:{about:'Een gewoon Frans kaartspel in het Engelse patroon, het bekendste kaartontwerp ter wereld. B.P. Grimaud uit Parijs verkocht het als American Playing Cards, in een wikkel met Engelse tekst. De joker heet The Best Bower. Drie van de azen hebben een 1 in de hoek, zoals op Franse kaarten. De scans komen van de Franse nationale bibliotheek, en de rode stempeltjes op sommige kaarten zijn van die bibliotheek.',past:[
  ['1848','Baptiste-Paul Grimaud begint zijn kaartenfabriek in Parijs. Die groeit uit tot de grootste van Frankrijk.'],
  ['Jaren 1850','De joker ontstaat waarschijnlijk in de Verenigde Staten, als extra troef voor het spel euchre. De eerste jokers heten vaak best bower.'],
  ['Rond 1900','Grimaud geeft dit spel uit, gegraveerd door Bisson-Jacquet. Het bedrijf wint prijzen op de wereldtentoonstelling van 1900 in Parijs.'],
  ['1916','Georges Marteau sterft. Hij was een neef van Grimaud en leidde het bedrijf na hem, samen met zijn broer Léo. Zijn kaartenverzameling, met dit spel, gaat naar de Franse nationale bibliotheek.']]},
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
  ['1831','Francis Graham Moon geeft het opnieuw uit.']]},
 solis:{about:'Een kaartspel vol dieren, ontworpen en geëtst door de prentmaker Virgil Solis uit Neurenberg. Pauwen zijn schoppen, papegaaien zijn harten, apen zijn klaveren en leeuwen zijn ruiten. De vrouwen en heren zitten te paard. De plaatjes komen van The World of Playing Cards.',past:[
  ['1514','Virgil Solis wordt geboren. Zijn atelier in Neurenberg maakt later ongeveer 2.000 prenten.'],
  ['Rond 1545','Solis maakt dit spel van 52 kaarten. Hij tekent de vier azen met zijn initialen, VS.'],
  ['1562','Solis sterft. Er is geen ingekleurd exemplaar van het spel bekend.'],
  ['Vandaag','Het British Museum heeft een set, met originelen en kopieën uit dezelfde periode.']]},
 muller:{about:'Een transformatiespel: de kleurtekens zijn deel van de tekening, als hoed, gezicht, lamp of bloem. De cijferkaarten tonen taferelen uit het dagelijkse leven. De plaatjes dragen misschien theaterkostuums. De afbeeldingen komen van The World of Playing Cards.',past:[
  ['1809','H.F. Müller geeft het spel uit in Wenen. Zijn naam staat op klaveren 3 en ruiten heer.'],
  ['Rond 1818','Müller geeft een tweede transformatiespel uit, met de naam Beatrice.']]},
 matarelli:{about:'Een Italiaans transformatiespel van de karikaturist Adolfo Matarelli, dat eerst Album heette. De kleurtekens zitten verstopt in straattaferelen, vaak met een morele of politieke knipoog. De plaatjes komen van The World of Playing Cards.',past:[
  ['1832','Adolfo Matarelli wordt geboren. Hij tekent later voor het satirische tijdschrift Il Lampione, opgericht door Carlo Collodi, de schrijver van Pinokkio.'],
  ['Rond 1860','Drukker G. Payer geeft het spel uit in Florence, in versies met 52 en 40 kaarten.'],
  ['1982','Vito Arienti geeft in Italië een facsimile zonder kleur uit, met de naam Carte Comiche.']]}}};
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
/* The address says which deck is on show, as #deck=grimaud, so a deck can be linked and the back button closes it. */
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
  const d=THEMES[viewed].deck;
  $('zoomCard').innerHTML=`<div class="c${c.back?'':' up'}"><span class="f ${c.back?'back':'front'}">${c.back?d.zoomBack:d.zoom(c)}</span></div>`;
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
