// Princess Aisha: original SVG explorer with her silver compass, casting a doubler or tripler.
export function aisha(size = 90, x = 0) {
  const o = 'stroke="#12343b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
  return `<svg class="aisha" width="${size}" height="${size * 1.1}" viewBox="0 0 110 121" role="img" aria-label="Princess Aisha${x ? ` casting times ${x}` : ''}">
  <path d="M30 118c2-24 12-38 25-38s23 14 25 38z" fill="#2f7f8a" ${o}/>
  <path d="M38 96l17 8 17-8" fill="none" stroke="#f2c14e" stroke-width="3"/>
  <path d="M27 58c0-20 12-34 28-34s28 14 28 34c0 14-6 26-12 30H39c-6-4-12-16-12-30z" fill="#7fc3c9" ${o}/>
  <ellipse cx="55" cy="60" rx="17" ry="19" fill="#f6d2b4" ${o}/>
  <path d="M43 29l5-11 7 8 7-8 5 11z" fill="#f2c14e" ${o}/><circle cx="55" cy="21" r="2.5" fill="#b8324a"/>
  <ellipse cx="49" cy="58" rx="2.6" ry="3.4" fill="#12343b"/><ellipse cx="61" cy="58" rx="2.6" ry="3.4" fill="#12343b"/>
  <path d="M49 68q6 6 12 0" fill="none" ${o}/>
  <g fill="#ff9db4" opacity=".6"><circle cx="44" cy="66" r="3"/><circle cx="66" cy="66" r="3"/></g>
  <path d="M74 96q14-10 18-24" fill="none" ${o}/>
  <circle cx="94" cy="66" r="9" fill="#e9eef2" ${o}/><path d="M94 60l2 6-2 6-2-6z" fill="#b8324a"/>
  <g class="sparkle" fill="#f2c14e"><path d="M100 46l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="84" cy="48" r="2"/><circle cx="106" cy="76" r="2"/></g>
  ${x ? `<text x="96" y="30" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="20" fill="#b8324a" stroke="#fff" stroke-width="1">×${x}</text>` : ''}
  </svg>`;
}
