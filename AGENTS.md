# Cambio

Browser card game: one human against one to five computer players. The game is in `index.html` (CSS, markup and script).
Card pictures for picture decks are in `decks/`. There is no build step, dependency list or test suite. Google Fonts is
the only external resource.

## Git

- No pull requests in this repo. Work in a worktree branch, then land it on `main` directly.

## Publishing

`.github/workflows/publish.yml` puts `index.html` and `decks/` on https://pdeveltere.github.io/cambio/ after each push to
`main` that changes them. If the game needs another file or folder, add it to the workflow, both in `paths` and in the
copy step. To publish by hand: `gh workflow run publish.yml`.

## Layout of the script

Sections in `index.html` are marked with `/* ---------- name ---------- */` comments: languages, themes, state, render,
moves, human turn, computer players, round, background and card effects, setup, deck page.

- `G` is the current round, or `null` on the start screen.
- `store` keeps settings in `localStorage` with a `cambio-` prefix: `cfg` (setup choices), `lang` and
  `theme`.
- There are five themes, `balatro` (default), `classic`, `neon`, `sky` and `critters`, and two languages, English and
  Dutch.
- Player 0 is the human. The others are computer players, named in `BOTS`.
- A card is `{r, s, id, know}`: `r` 0 is the joker and 1 to 13 are ace to king, odd suits are red, and `know` is the set
  of players who have seen it. `val()` gives its points and `power()` its power.
- A player's `cards` can contain `null` where a card was stuck. Use `slots(p)` to get only the real cards.
- `ask()` waits for the human's choice, and `answer()` resolves it. Questions stack in `G.asks`.

## Themes and decks

`THEMES` lists every theme, and the theme list in the settings dialog is built from it. A theme has a name in both
languages, a `deck` and a `table` (the look around the cards).

`balatro` and `classic` are picture decks from `decks/`. `neon`, `sky` and `critters` are our own designs, drawn as SVG in
the script with `drawnDeck()`.

The deck page (`#decks`) shows all cards of one deck and its history. The address picks the deck, for example
`index.html#deck=neon`, and `viewed` holds it while the page is open. The page borrows that deck's table look without
changing the player's theme. The history is in `STORY`, in both languages; check facts there against a source.

To add a picture deck:

1. Make a folder `decks/<name>/` with 55 pictures in a 5:7 shape. Names are rank then suit: `AS`, `2H`, `TD` (ten), `JC`,
   `QS`, `KH`, the jokers `1J` (red) and `2J` (black), and `1B` for the back. The ZIP files from
   [me.uk/cards](https://www.me.uk/cards/makeadeck.cgi) already use these names.
2. Add one line to `THEMES`: `name:{name:{en:'…',nl:'…'},table:'felt',deck:fileDeck('<folder>')}`. For pictures other than
   SVG, pass the extension: `fileDeck('<folder>','webp')`.
3. Add its history to `STORY` in English and Dutch. The deck page needs it for every theme.

To add a table look, copy the `[data-table=neon]` block in the style sheet and give it a new name. Every look except
`arcade` starts from the felt block, so a new block only holds what differs. `--r` is the corner radius as a share of the card width.

`decks/balatro` is the card art from the game Balatro, taken from the [Balatro Wiki](https://balatrowiki.org/), with
the red deck back. `decks/classic` is Adrian Kennard's deck from that site, in the public domain (CC0). We made the
corner letters bigger and changed the colours. Its corner letters are J, Q and K in Dutch too. Its two jokers are the
jester from Dmitry Fomin's [Atlas deck](https://commons.wikimedia.org/wiki/File:Atlas_deck_joker_red.svg) (CC0), recoloured
to match, with our own "Joker" letters.

## Rules to keep

- Computer players may only use what they have seen. Decide with `est()` or check `know` first; never read an unseen
  card's rank or value.
- When a card is seen, record it with `know()`. Showing it to the human also needs `G.show`.
- In async code, use `wait()` for pauses. It pauses while the rules or settings are open, and never resolves once
  the round is replaced, so an old round can't act on a new one. In a `setTimeout`, compare `G` with the saved round
  before rendering.
- Add every visible text and `aria-label` in both English and Dutch, in `TEXT` or the two rules blocks. Read it with
  `t(key)`. Pass message keys and values to `say()`, not finished text, so a language change can rewrite the message.
- The game follows [cambiocardgame.com](https://cambiocardgame.com/). When game behavior changes, update both
  language blocks in the `#rules` dialog too, including "Choices this version makes".
- Keep it accessible: `aria-label` on cards, the `aria-live` message line, keyboard focus kept across renders, and no
  movement when `prefers-reduced-motion` is set.

## Checking a change

Open `index.html` in a browser and play a full round. For changes to turns, sticking or powers, also try different
numbers of opponents and difficulty levels. For visual or text changes, check every theme and both languages. Check the
console for errors.

## Docs

- `docs/domain-names.md`: domain name research from 2026-12-22. No name has been chosen yet.
