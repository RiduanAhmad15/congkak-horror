// Snowy Story Edition: six short pages (plus a rescue page after five wins), each with a small animated scene beside the text.
const board = (frost = true) => `<g class="sb-board"><rect x="30" y="118" width="140" height="42" rx="21" fill="#8a5230" stroke="${frost ? '#e6f4ff' : '#f2c14e'}" stroke-width="4"/>
  ${[0, 1, 2, 3, 4].map(k => `<circle class="sb-hole" style="animation-delay:${k * .3}s" cx="${52 + k * 24}" cy="139" r="8" fill="#3c1f12"/>`).join('')}</g>`;
const snow = n => Array.from({ length: n }, (_, k) => `<circle class="sb-flake" style="animation-delay:${(k * .37) % 3}s;animation-duration:${2.6 + (k % 4) * .5}s" cx="${(k * 37) % 200}" cy="-6" r="${1.5 + (k % 3)}" fill="#fff"/>`).join('');

export const PAGES = [
  { title: 'The Long Snow', scene: () => `<svg viewBox="0 0 200 180" class="scene">
      <rect width="200" height="180" fill="#0b2d4a"/><circle cx="160" cy="34" r="14" fill="#fff8d0" opacity=".85"/>
      <g class="sb-lantern"><rect x="92" y="62" width="16" height="22" rx="4" fill="#f2c14e"/><circle cx="100" cy="73" r="20" fill="#f2c14e" opacity=".25"/></g>
      ${board()}<rect y="160" width="200" height="20" fill="#e6f4ff"/>${snow(22)}</svg>`,
    text: 'Long ago, in the old courts of the Malay world, families sowed seeds on the <i>papan congkak</i> by lantern light. The High Council of Kudrat kept the oldest board of all. Then came the <b>Long Snow</b> — snow, in a land that only knew rain. In the stable, a cheerful horse boy named Casper carried the board in from the cold and played alone… and the board grew warm.' },
  { title: 'Boy Casper Kuda', scene: casper => `<div class="scene"><svg viewBox="0 0 200 180"><rect width="200" height="180" fill="#123a52"/>${board()}
      ${[0, 1, 2, 3, 4, 5].map(k => `<circle class="sb-seed" style="animation-delay:${k * .25}s;--r:${k * 60}deg" cx="100" cy="100" r="4" fill="#f2c14e"/>`).join('')}${snow(14)}</svg>
      <div class="sb-ghost">${casper('wow', 70)}</div></div>`,
    text: 'The board was waking. Seeds rose and swirled, and when the four guardians — <b>Tuah, Jebat, Lekir and Lekiu</b> — reached the stable, Casper was gone. In his place floated a little ghost with horse ears. The council named him <b>Boy Casper Kuda</b>, keeper of the seeds. Every match would warm the board. Every capture would melt a little snow.' },
  { title: 'Ke Tanah Belanda', scene: () => `<svg viewBox="0 0 200 180" class="scene"><rect width="200" height="180" fill="#2a4f7a"/>
      <g transform="translate(150 70)"><rect x="-6" y="0" width="12" height="46" fill="#7a4a2a"/><g class="sb-mill">${[0, 90, 180, 270].map(a => `<rect x="-3" y="-34" width="6" height="34" fill="#e6f4ff" transform="rotate(${a})"/>`).join('')}</g><circle r="4" fill="#3c1f12"/></g>
      ${[0, 1, 2, 3, 4].map(k => `<circle cx="${128 + k * 12}" cy="124" r="4" fill="${['#e64a6a', '#f2c14e', '#e64a6a', '#ff8ab0', '#f2c14e'][k]}"/>`).join('')}
      <rect y="126" width="200" height="54" fill="#5fa3d9"/><path class="sb-wave" d="M0 132q10-6 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#e6f4ff" stroke-width="2" fill="none"/>
      <g class="sb-ship"><path d="M8 118h56l-10 16H18z" fill="#8a5230" stroke="#3c1f12" stroke-width="2"/><path d="M34 82v36" stroke="#3c1f12" stroke-width="3"/><path d="M36 84l22 26H36z" fill="#f2c14e"/>
        <circle cx="22" cy="110" r="5" fill="#a3213b"/><circle cx="50" cy="110" r="5" fill="#13704a"/></g>${snow(12)}</svg>`,
    text: 'But the snow would not end, and Kudrat\'s last hope had gone <i>merantau</i> far away: <b>Puteri Aisha</b>, carrying the last hearth-flame to <b>Negeri Belanda</b>. So the <i>pahlawan</i> and <i>srikandi</i> of the four houses set sail for Tanah Eropah — past windmills, frozen canals and tulip fields — with the board aboard. They play as they sail, warming the seeds and following the light to find her.' },
  { title: 'The Frozen Windmill', scene: () => `<svg viewBox="0 0 200 180" class="scene"><rect width="200" height="180" fill="#16304f"/><circle cx="34" cy="30" r="12" fill="#fff8d0" opacity=".8"/>
      <g transform="translate(100 70)"><path d="M-22 80l8-80h28l8 80z" fill="#6b4a33" stroke="#e6f4ff" stroke-width="2"/><g class="sb-mill slow">${[0, 90, 180, 270].map(a => `<rect x="-4" y="-46" width="8" height="46" fill="#cfe8ff" transform="rotate(${a})"/>`).join('')}</g><circle r="5" fill="#3c1f12"/>
        <rect class="sb-window" x="-7" y="22" width="14" height="16" rx="7" fill="#f2c14e"/><path d="M-26 82l10-40M26 82l-10-40" stroke="#bfe6ff" stroke-width="5" opacity=".8"/></g>
      <rect y="152" width="200" height="28" fill="#bfe6ff"/><path d="M0 160h200" stroke="#fff" stroke-width="2" opacity=".6"/>
      <g class="sb-wraith"><path d="M150 60q12-24 26 0v34l-6-6-6 6-7-6-7 6z" fill="#e6f4ff" opacity=".7"/><circle cx="158" cy="66" r="2.5" fill="#16304f"/><circle cx="168" cy="66" r="2.5" fill="#16304f"/></g>${snow(16)}</svg>`,
    text: 'At the canals of <b>Kinderdijk</b>, a snow-owl brought terrible news. The <b>Hantu Salji</b>, the Snow Wraith who made the Long Snow, had found Puteri Aisha first. He hid her inside a <b>frozen windmill</b>, its sails locked in ice. Through the frost, one small window still glows: Aisha’s silver compass, waiting for the Houses.' },
  { mission: true, title: 'Your Mission', scene: casper => `<div class="scene"><svg viewBox="0 0 200 180"><rect width="200" height="180" fill="#0e2b44"/>
      ${[0, 1, 2, 3, 4].map(k => `<rect class="sb-gate" style="animation-delay:${k * .4}s" x="${14 + k * 36}" y="96" width="28" height="44" rx="6" fill="#bfe6ff" stroke="#fff" stroke-width="2"/>`).join('')}
      <rect y="140" width="200" height="40" fill="#5fa3d9"/><circle class="sb-window" cx="186" cy="70" r="9" fill="#f2c14e"/>${snow(10)}</svg>
      <div class="sb-ghost">${casper('excited', 64)}</div></div>`,
    text: 'Your mission, warrior: <b>rescue Puteri Aisha</b>. Five gates of ice block the canal to the windmill. <b>Every Compete win thaws one gate.</b> Win five matches to break the Wraith’s spell, free the princess and unlock the <b>Winter Edition</b> board. Bring honour to your House, and bring her home.' },
  { title: 'Why We Play', scene: casper => `<div class="scene"><svg viewBox="0 0 200 180"><rect width="200" height="180" fill="#1d3f5c"/>
      <rect class="sb-thaw" width="200" height="180" fill="#f2c14e"/>${board(false)}<rect class="sb-frost" x="30" y="118" width="140" height="42" rx="21" fill="#e6f4ff"/>${snow(8)}</svg>
      <div class="sb-ghost spin">${casper('excited', 70)}</div></div>`,
    text: 'Casper teaches every traveller the rules: <b>five holes, five seeds</b>, sown <b>anticlockwise</b>. Aisha’s compass still reaches the board through the ice, blessing four secret holes: <b>two doublers, one tripler and a mighty ×5</b>. Fall behind and the spirits may lend you a <b>ghost bonus</b>. Rise to the top 2 of your house to be called <b>Abang</b> or <b>Kakak</b>; the best of all becomes <b>Abang Besar</b> or <b>Kakak Besar</b>. "The snow is listening," says Casper. "Every seed you sow tells it to go home."' }
];

// Shown once a player has won five matches.
export const RESCUE = { title: 'Puteri Aisha Is Free!', scene: casper => `<div class="scene"><svg viewBox="0 0 200 180"><rect width="200" height="180" fill="#2a6f8f"/>
    <circle class="sb-sun" cx="100" cy="60" r="26" fill="#f2c14e"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<rect x="98" y="16" width="4" height="14" fill="#f2c14e" transform="rotate(${k * 45} 100 60)"/>`).join('')}
    <rect y="140" width="200" height="40" fill="#5fa3d9"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${30 + k * 34}" cy="134" r="6" fill="${['#e64a6a', '#f2c14e', '#ff8ab0', '#e64a6a', '#f2c14e'][k]}"/>`).join('')}</svg>
    <div class="sb-ghost spin">${casper('excited', 64)}</div></div>`,
  text: 'The fifth gate cracked, the ice sighed, and the windmill sails began to turn. <b>Puteri Aisha</b> stepped out laughing, compass shining. “I knew the Houses would come,” she said. “Now, shall we warm this whole land, one match at a time?” The <b>Winter Edition</b> board is yours, warrior.' };
