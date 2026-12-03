// Boy Casper Kuda: original SVG mascot with 6 expressions.
export const MOODS = ['happy','excited','wow','thinking','shy','wink'];
export function casper(mood = 'happy', size = 110) {
  const o = 'stroke="#12343b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const eye = (x, r = 9) => `<ellipse cx="${x}" cy="56" rx="${r}" ry="${r + 3}" fill="#12343b"/><circle cx="${x + 3}" cy="51" r="3.5" fill="#fff"/>`;
  const arc = x => `<path d="M${x - 9} 58q9-12 18 0" fill="none" ${o}/>`;
  const eyes = { happy: eye(46) + eye(74), excited: arc(46) + arc(74), wow: eye(46, 11) + eye(74, 11),
    thinking: eye(46, 7) + eye(74, 7) + `<path d="M36 39l18-3M66 33l18 3" ${o}/>`,
    shy: `<path d="M37 56q9 8 18 0M65 56q9 8 18 0" fill="none" ${o}/>`, wink: eye(46) + arc(74) }[mood];
  const mouth = { happy: 'M50 75q10 10 20 0', excited: 'M48 73q12 22 24 0z', wow: 'M60 73a6 8 0 1 0 .1 0z', thinking: 'M52 79h14', shy: 'M52 80q4-5 8 0t8 0', wink: 'M50 75q12 12 22-2' }[mood];
  return `<svg class="casper ${mood}" width="${size}" height="${size * 1.15}" viewBox="0 0 120 138" role="img" aria-label="Boy Casper Kuda, ${mood}">
  <path d="M33 33L24 5q20 4 27 21zM87 33l9-28q-20 4-27 21z" fill="#dff1ff" ${o}/>
  <path d="M32 27l-3-14 12 11zM88 27l3-14-12 11z" fill="#ffc9d6"/>
  <path d="M60 20c28 0 40 22 40 46 0 20 2 30 9 39-10 3-17 0-21-5 0 12 6 22 18 27-24 9-42-1-46-14-5 8-14 11-26 9 9-8 11-16 9-24-4 6-10 8-18 7 8-10-5-15-5-39 0-24 12-46 40-46z" fill="#eaf7ff" fill-opacity=".93" ${o}/>
  <path d="M60 20q-18 6-14 22 4-11 13-10-3 7 2 12 1-12 14-12-1-10-15-12z" fill="#9fd4f5" ${o}/>
  ${eyes}<path d="${mouth}" fill="${mood === 'excited' || mood === 'wow' ? '#b8324a' : 'none'}" ${o}/>
  <g fill="#ff9db4" opacity="${mood === 'shy' ? .9 : .5}"><ellipse cx="33" cy="72" rx="7" ry="4"/><ellipse cx="87" cy="72" rx="7" ry="4"/></g></svg>`;
}
