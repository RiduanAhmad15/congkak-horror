# Mini-Congkak Horror

*Our bloodz is the same!* — **v3.2.1 Snowy Story Edition**

A lightweight, spooky browser version of Congkak, the traditional Malay seed-sowing game. Developed by MohdRiduan. Inspired by multiple historical stories; a fictional creation. Apologies for any resemblance.

**Play:** https://mini-congkak.listedin.org/ (also https://congkak-horror.ridbuildvalue.workers.dev/)


## What's new in v3.2.1
- Boards now change the rules: Winter Edition +1 seed per hole; Batik +30 for a win; Fireflies (green fireflies) two extra ×2 holes; Golden Lace ×7 instead of ×5; High Council Keris +1 seed and an extra ×7; new **Blood Red** board (35 wins) +1 seed and an extra ×8; new **Windmill, Cow & Dutch Lady** board (50 wins) +2 seeds and an extra ×9. The server checks verified wins before applying a board's rules. Daily boards use classic rules.
- Trophy cabinet shows a winners' stage: No. 1 in the centre, No. 2 and No. 3 at the sides, with their Houses.
- Existing players, scores and titles are kept.

## What's new in v3.1.0
- **Compete** (the main game): 5 seeds per hole, seeds move anticlockwise, your rumah wears your House colours, and your House's legendary warrior rallies you before each match.
- **Princess Aisha** now hides four magic holes per match: ×2, ×2, ×3 and a new **×5**.
- **Ghost bonus**: a capture made while 8+ seeds behind earns 3 extra seeds (for both players). Scoring is unchanged: rumah seeds + 20 for a win, best game per name.
- **Learn to play**: an interactive 30-second practice round (5 holes, 3 seeds) with a coach.
- **Game feel**: seeds hop hole to hole with a wooden tic-tok, the store flashes on extra turns, the board shakes on captures, captured seeds fly home as glowing spirits, whispers on big moves, and a move preview (tap once to preview, again to sow).
- **Progression**: wins, streaks, a daily quest, Casper gets stronger at 3 and 10 wins, and boards unlock at 3, 5 (Winter Edition), 7, 10, 15 and 25 wins.
- **Story**: new mission to rescue Puteri Aisha from a frozen windmill in the Netherlands, read by a lady storyteller over a soft Malay gamelan loop.

## The story

Four short animated chapters: the **Long Snow** falls on Kudrat; a stable boy becomes **Boy Casper Kuda**, ghost keeper of the seeds; the *pahlawan* and *srikandi* of the four houses sail to **Tanah Belanda** to find **Puteri Aisha**, who went *merantau* to Negeri Belanda; and every match played melts a little more snow.

## How to play

- The board has **5 small holes on each side** and one *rumah* (store) per player, with 7 seeds in each hole.
- Pick one of your holes and sow its seeds one at a time around the board, skipping the Council Spirit's rumah.
- End in your own rumah and you play again.
- End in an empty hole on your side and you capture the seeds in the hole opposite.
- Princess Aisha hides **two doublers (×2) and one tripler (×3)** on the board each match; landing on one gives bonus seeds.
- The game ends when one side has no seeds left. More seeds in your rumah wins.

## Features

- **Story mode**: the snowy story plus the guide (real history of congkak, how to play, the four Houses and Princess Aisha) in one place
- Simple start screen: a big **Play** button, Story mode, and corner icons for the Trophy cabinet and sound
- Beat Casper Kuda and he runs away, then your House’s score page appears; lose and he says “Boooo!”

- Storyline intro with narration, and Boy Casper Kuda, an original mascot with six expressions
- Four houses to join, and a display name with no sign-up
- A computer opponent (the Council Spirit), quick matches and a daily challenge
- House rivalry leaderboard, match history and unlockable board skins
- Original sound effects generated in the browser, with a remembered sound on/off switch

## Shared scores and titles

All scores are stored centrally in a Cloudflare D1 database (`congkak`), so every player on every device sees the same boards. The server replays every match to check the score before saving it.

- **Leaderboard:** each name's **best single game** this month (not a total; a higher score replaces the old one), with house totals that add up members' best games.
- **Winners tab:** this week, this month and all-time winners — overall and for each house — plus past weekly winners.
- **Recent scores:** the latest matches from all players.
- **Titles (this month):** the top 2 of each house are called **Abang** or **Kakak**; the top player overall is **Abang Besar** or **Kakak Besar** and is shown as the **Current Winner**, who can add a photo to the winner card.
- **Repo snapshot:** `.github/workflows/scoreboard-snapshot.yml` copies the winners and leaderboard into `data/` once a day.

## Project layout

| Path | What it is |
|---|---|
| `public/` | The game (HTML, CSS, JS), served as static assets |
| `worker/index.js` | Cloudflare Worker: serves `public/` and the shared-score API (`/api/*`) |
| `public/story.js` | Snowy Story Edition chapters and animated scenes |
| `data/` | Daily snapshots of the winners and leaderboard |
| `schema.sql` | D1 tables for the shared scoreboard |
| `test/` | Rule tests (`npm test`) |
| `wrangler.toml` | Cloudflare Worker config |
| `index.html` (root) | Retirement notice for the old v1.0 game on GitHub Pages |

## Deployment

Deployed as the Cloudflare Worker `congkak-horror` from this repository's `main` branch.

- Local preview: `npx wrangler dev`
- Manual deploy: `npx wrangler deploy`

The old v1.0 single-file game on GitHub Pages has been retired; that URL now redirects to the Cloudflare build.
