/* The catalogue. One entry per game; the home page is built from this list, in this order.
   id: file name in games/. players: how many people the game seats, you included. deck: number of cards.
   minutes: a rough length. fan: four card codes for the picture. aka: other names, only used by the search box. */
const KINDS={
  memory:{en:'Memory',nl:'Geheugen'},
  trick:{en:'Trick-taking',nl:'Slagenspel'},
  solo:{en:'Solitaire',nl:'Solo'},
};
const GAMES=[
  {id:'cambio',kind:'memory',players:[2,6],deck:54,minutes:10,fan:'KH 1J QS 7D',aka:'Cabo Pablo Cactus',
   name:{en:'Cambio',nl:'Cambio'},
   text:{en:'Four face-down cards. Swap, spy and remember your way to the lowest total.',nl:'Vier gesloten kaarten. Ruil, spiek en onthoud tot je het laagste totaal hebt.'}},
  {id:'manille',kind:'trick',players:[4,4],deck:32,minutes:20,fan:'TH AS KD QC',aka:'Manillen Malilla Kaarten',
   name:{en:'Manille',nl:'Manillen'},
   text:{en:'The Belgian café classic. Two against two, and the ten beats the ace.',nl:'De klassieker uit het café. Twee tegen twee, en de tien klopt het aas.'}},
  {id:'patience',kind:'solo',players:[1,1],deck:52,minutes:10,fan:'KS QH JC TD',aka:'Klondike Solitaire Solitair',
   name:{en:'Patience',nl:'Patience'},
   text:{en:'Klondike, the one everybody knows. Build each suit from ace to king.',nl:'Klondike, die iedereen kent. Bouw elke soort op van aas tot heer.'}},
];
