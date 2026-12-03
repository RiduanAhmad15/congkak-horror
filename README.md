# Mini-Congkak Horror

*Our bloodz is the same!*

A lightweight, spooky browser version of Congkak, the traditional Malay seed-sowing game. Developed by Riduan.

**Play:** https://congkak-horror.ridbuildvalue.workers.dev/

## The story

Long ago, the High Council of Kudrat guarded the Seeds of Harmony. Four houses — Tuah, Jebat, Lekir and Lekiu — swore to protect them. The seeds have scattered across the spirit board, and only a worthy player can gather them again.

## How to play

- The board has **5 small holes on each side** and one *rumah* (store) per player, with 5 seeds in each hole.
- Pick one of your holes and sow its seeds one at a time around the board, skipping the Council Spirit's rumah.
- End in your own rumah and you play again.
- End in an empty hole on your side and you capture the seeds in the hole opposite.
- Each side hides one **magic double hole** that gives bonus seeds when someone lands on it.
- The game ends when one side has no seeds left. More seeds in your rumah wins.

## Features

- Storyline intro with narration, and Boy Casper Kuda, an original mascot with six expressions
- Four houses to join, and a display name with no sign-up
- A computer opponent (the Council Spirit), quick matches and a daily challenge
- House rivalry leaderboard, match history and unlockable board skins
- Original sound effects generated in the browser, with a remembered sound on/off switch

## Leaderboard storage

Scores are kept **in the player's own browser** (localStorage). The leaderboard only shows scores from that device; it is not a shared global ranking.

The Worker already includes an API for a shared leaderboard on Cloudflare D1. To switch it on:

1. `npx wrangler d1 create congkak`
2. Paste the database id into `wrangler.toml` and uncomment the `[[d1_databases]]` block
3. `npx wrangler d1 execute congkak --remote --file=schema.sql`
4. Redeploy

## Project layout

| Path | What it is |
|---|---|
| `public/` | The game (HTML, CSS, JS), served as static assets |
| `worker/index.js` | Cloudflare Worker: serves `public/` and the optional `/api/*` leaderboard |
| `schema.sql` | D1 tables for the optional shared leaderboard |
| `test/` | Rule tests (`npm test`) |
| `wrangler.toml` | Cloudflare Worker config |
| `index.html` (root) | Retirement notice for the old v1.0 game on GitHub Pages |

## Deployment

Deployed as the Cloudflare Worker `congkak-horror` from this repository's `main` branch.

- Local preview: `npx wrangler dev`
- Manual deploy: `npx wrangler deploy`

The old v1.0 single-file game on GitHub Pages has been retired; that URL now redirects to the Cloudflare build.
