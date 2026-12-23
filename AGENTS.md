# Card games

A collection of card games for the browser, in English and Dutch: Cambio, Manille and Patience, played against computer
players or alone. There is no build step, dependency list or test suite. Google Fonts is the only external resource. The
repo is still called `cambio`, after the first game.

## Git

- No pull requests in this repo. Work in a worktree branch, then land it on `main` directly.

## Publishing

`.github/workflows/publish.yml` puts `index.html`, `games/`, `shared/` and `decks/` on https://pdeveltere.github.io/cambio/
after each push to `main` that changes them. If a page needs another file or folder, add it to the workflow, both in
`paths` and in the copy step. Never publish by hand, also not with
`gh workflow run`: only CI publishes, when a commit lands on `main`.

## Layout

| File                 | What it holds                                                                          |
|----------------------|----------------------------------------------------------------------------------------|
| `index.html`         | Home page: search, filter by kind, and one tile per game                               |
| `shared/games.js`    | The catalogue: `GAMES` and `KINDS`                                                     |
| `shared/kit.js`      | What games share: settings, languages, themes, decks, card elements, questions, header |
| `shared/decks.js`    | The deck page: every card of a deck, and its history in `STORY`                        |
| `shared/style.css`   | Shared layout and the table looks                                                      |
| `games/<id>.html`    | One game: its own styles, markup, rules text and script                                |
| `decks/`             | Card pictures for the picture decks                                                    |

Pages must also work when opened from disk, so the scripts are plain scripts, not modules. Everything in `kit.js` is
visible to the game script. A game puts its own script in a `{ }` block, so its names can't clash.

What the kit gives a game:

- `G` is the current round, or `null` on the start screen. It needs `asks: []` when the game uses `ask()`.
- `store` keeps settings in `localStorage` with a `cambio-` prefix: `lang`, `theme`, and one key per game (`cfg` is
  Cambio's, for historical reasons). Don't rename the prefix, or players lose their settings.
- A card is `{r, s, id}`: `r` 0 is the joker and 1 to 13 are ace to king, `s` is spades, hearts, clubs, diamonds, and odd
  suits are red. `elOf(card)` gives its element.
- `ask()` waits for the human's choice, and `answer()` resolves it. Questions stack in `G.asks`.
- `places()` before a render and `glide()` after it make cards travel to their new place.
- `boot()` runs last. It adds the header and the settings dialog, and takes the game's `render`, `redraw` and `mood`.

Player 0 is the human. The others are computer players, named in `BOTS`.

## Adding a game

1. Add an entry to `GAMES` in `shared/games.js`, and a kind to `KINDS` if none fits.
2. Make `games/<id>.html`. Copy the skeleton (start screen, table, rules dialog) from the closest game: `patience` for one
   player, `manille` for tricks, `cambio` for hidden cards and reactions.
3. Add the texts with `addText()` and write the rules dialog in both languages, with a "Choices this version makes" part.
4. Name the game in `README.md` and in the description in `index.html`.

## The games

- Cambio follows [cambiocardgame.com](https://cambiocardgame.com/). Its cards also have `know`, the set of players who have
  seen them. `val()` gives a card's points and `power()` its power. `cards` can contain `null` where a card was stuck: use
  `slots(p)` to get only the real cards.
- Manille follows [pagat.com](https://www.pagat.com/manille/manillen.html). `allowed()` decides which cards may be played.
  Computer players deal the unseen cards at random (`imagine()`) and play those deals out.
- Patience is Klondike, turning one or three cards. `G.piles` holds every pile.

## Themes and decks

`THEMES` lists every theme, and the theme list in the settings dialog is built from it. A theme has a name in both
languages, a `deck` and a `table` (the look around the cards).

Every theme is a picture deck from `decks/`: `balatro` (default), `grimaud`, `cloisters`, `atlas`, `astronomia`,
`solis`, `muller` and `matarelli`. Use real, published decks that are in the public domain or CC0. Don't design cards
ourselves.

The deck page (`#decks`) shows all cards of one deck and its history. The address picks the deck, for example
`index.html#deck=grimaud`, and `viewed` holds it while the page is open. The page borrows that deck's table look without
changing the player's theme. The history is in `STORY`, in both languages; check facts there against a source. A game can
give the line under a card with `cardInfo` in `boot()`.

To add a picture deck:

1. Make a folder `decks/<name>/` with 55 pictures in a 5:7 shape. Names are rank then suit: `AS`, `2H`, `TD` (ten), `JC`,
   `QS`, `KH`, the jokers `1J` (red) and `2J` (black), and `1B` for the back. The ZIP files from
   [me.uk/cards](https://www.me.uk/cards/makeadeck.cgi) already use these names.
2. For scans and other heavy pictures, make 200×280 copies in `decks/<name>/small/` and pass `{small:true}` as the third
   argument of `fileDeck`. Games and the deck page use the copies; only the large view fetches the full pictures. When a
   picture changes, make its copy again: `cwebp -q 75 -m 6 -resize 200 280 <in> -o <out>`.
3. Add one line to `THEMES`: `name:{name:{en:'…',nl:'…'},table:'<look>',deck:fileDeck('<folder>')}`. For pictures other than
   SVG, pass the extension: `fileDeck('<folder>','webp')`.
4. Add its history to `STORY` in English and Dutch. The deck page needs it for every theme. Only tell the
   history of the deck itself: never mention when it was added to this game or what we changed.

Each deck has its own table look, with colours and a background pattern taken from its cards: `lacquer` for `grimaud`,
`tapestry` for `cloisters`, `lattice` for `atlas`, `night` for `astronomia`, `engraving` for `solis`, `salon` for `muller`
and `curtain` for `matarelli`. White text sits straight on the background, so keep it dark and the pattern faint, and make
sure the card back stands out. Patterns are inline SVG in the style sheet.

To add a table look, add a `[data-table=<name>]` block at the end of the style sheet. Every look except `arcade` starts from
the felt block, so a new block only holds what differs. `--r` is the corner radius as a share of the card width.

`decks/balatro` is the card art from the game Balatro, taken from the [Balatro Wiki](https://balatrowiki.org/), with
the red deck back.

`decks/grimaud` is a deck by B.P. Grimaud in Paris, about 1900, from the French national library. The scans are on
[Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Jeu_de_cartes_au_portrait_am%C3%A9ricain_-_jeu_de_cartes,_estampe_-_Bisson-Jacquet_-_btv1b10509996z)
(public domain). The printed corner numbers are tiny and piles overlap, so we enlarged the deck's own numbers in the top left
and bottom right corners. The deck has one joker, so the red joker is the same card in red.

`decks/cloisters` and `decks/astronomia` are Mardeg's [Cloisters Deck](https://opengameart.org/content/cloisters-deck), on a
plain parchment background, and [Astronomia Deck](https://opengameart.org/content/astronomia-deck) (both CC0).
`decks/atlas` is Dmitry Fomin's Atlasnye deck in the
[version with English letters](https://commons.wikimedia.org/wiki/File:Atlasnye_playing_cards_deck_2_modified-eng.svg) by
Dbojan77 (CC0), with white added at the sides to get the 5:7 shape.

`decks/solis`, `decks/muller` and `decks/matarelli` are scans from The World of Playing Cards:
[Virgil Solis](https://www.wopc.co.uk/germany/virgil-solis),
[H.F. Müller](https://www.wopc.co.uk/transformation/hfmuller) and
[Matarelli](https://www.wopc.co.uk/italy/adolfo-matarelli-transformation). The designs are old enough to be in the public
domain, but the site itself says "all rights reserved". The Matarelli scans show a modern facsimile. We put each scan on a
plain background with a corner letter and suit, because old cards have none and hands overlap. Pictures wider than high
are turned. Solis has animal suits: peacocks are spades, parrots hearts, monkeys clubs, lions diamonds. These decks never
had jokers, so they use Dmitry Fomin's
[Atlas jester](https://commons.wikimedia.org/wiki/File:Atlas_deck_joker_red.svg) (CC0) with our own "Joker" letters. Müller has its own back; the other two use a recoloured back from Adrian Kennard's
[me.uk/cards](https://www.me.uk/cards/) deck (CC0).

## Rules to keep

- Computer players may only use what they have seen. In Cambio, decide with `est()` or check `know` first. In Manille, go
  through `imagine()`; never read another player's `G.hands`, except its length.
- In Cambio, when a card is seen, record it with `know()`. Showing it to the human also needs `G.show`.
- In async code, use `wait()` for pauses. It pauses while the rules or settings are open, and never resolves once
  the round is replaced, so an old round can't act on a new one. In a `setTimeout`, compare `G` with the saved round
  before rendering.
- Add every visible text and `aria-label` in both English and Dutch, with `addText()` or in the two rules blocks. Read it with
  `t(key)`. Pass message keys and values to `say()`, not finished text, so a language change can rewrite the message.
- When game behavior changes, update both language blocks in that game's `#rules` dialog too, including "Choices this
  version makes".
- Keep the number of moving cards low: with about 30 swaying at once, Chrome stops painting some.
- Keep it accessible: `aria-label` on cards, the `aria-live` message line, keyboard focus kept across renders, and no
  movement when `prefers-reduced-motion` is set.

## Checking a change

Don't test the card decks in a browser with Claude in Chrome: it burns too many tokens. Check a deck with cheap means, such
as counting its files, `node --check` on the scripts and at most one contact sheet of the cards. Say in the report that the
deck was not checked in a browser. The steps below are for changes to the games.

Open the game in a browser and play a full round. A change in `shared/` touches every game, so play them all. For changes to turns, sticking or powers in Cambio, also try different
numbers of opponents and difficulty levels. For visual or text changes to a game, check both languages. Check the
console for errors.

## Docs

- `docs/domain-names.md`: domain name research from 2026-12-22. No name has been chosen yet.
