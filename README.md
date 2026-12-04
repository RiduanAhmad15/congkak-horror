# Mini-Congkak Horror

*Our bloodz is the same!* — **v2.3.0 Snowy Story Edition**

A lightweight, spooky browser version of Congkak, the traditional Malay seed-sowing game. Developed by MohdRiduan. Inspired by multiple historical stories; a fictional creation. Apologies for any resemblance.

**Play:** https://mini-congkak.listedin.org/ (also https://congkak-horror.ridbuildvalue.workers.dev/)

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
