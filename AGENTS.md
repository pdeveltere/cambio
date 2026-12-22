# Cambio

Browser card game: one human against one to five computer players. Everything is in `index.html` (CSS, markup and
script). There is no build step, dependency list or test suite. Google Fonts is the only external resource.

## Git

- No pull requests in this repo. Work in a worktree branch, then land it on `main` directly.

## Layout of the script

Sections in `index.html` are marked with `/* ---------- name ---------- */` comments: languages, card drawing, state, render,
moves, human turn, computer players, round, look, setup.

- `G` is the current round, or `null` on the start screen.
- `store` keeps settings in `localStorage` with a `cambio-` prefix: `cfg` (setup choices), `tally` (wins), `lang` and
  `skin`.
- There are two looks, `cloth` (default) and `arcade`, and two languages, English and Dutch.
- Player 0 is the human. The others are computer players, named in `BOTS`.
- A card is `{r, s, id, know}`: `r` 0 is the joker and 1 to 13 are ace to king, odd suits are red, and `know` is the set
  of players who have seen it. `val()` gives its points and `power()` its power.
- A player's `cards` can contain `null` where a card was stuck. Use `slots(p)` to get only the real cards.
- `ask()` waits for the human's choice, and `answer()` resolves it. Questions stack in `G.asks`.

## Rules to keep

- Computer players may only use what they have seen. Decide with `est()` or check `know` first; never read an unseen
  card's rank or value.
- When a card is seen, record it with `know()`. Showing it to the human also needs `G.show`.
- In async code, use `wait()` for pauses. It pauses while the rules are open, and never resolves once the round is
  replaced, so an old round can't act on a new one. In a `setTimeout`, compare `G` with the saved round before rendering.
- Add every visible text and `aria-label` in both English and Dutch, in `TEXT` or the two rules blocks. Read it with
  `t(key)`. Pass message keys and values to `say()`, not finished text, so a language change can rewrite the message.
- The game follows [cambiocardgame.com](https://cambiocardgame.com/). When game behavior changes, update both
  language blocks in the `#rules` dialog too, including "Choices this version makes".
- Keep it accessible: `aria-label` on cards, the `aria-live` message line, keyboard focus kept across renders, and no
  movement when `prefers-reduced-motion` is set.

## Checking a change

Open `index.html` in a browser and play a full round. For changes to turns, sticking or powers, also try different
numbers of opponents and difficulty levels. For visual or text changes, check both looks and both languages. Check the
console for errors.

## Docs

- `docs/domain-names.md`: domain name research from 2026-12-22. No name has been chosen yet.
