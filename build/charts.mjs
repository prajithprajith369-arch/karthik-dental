// Charts and tooth drawings as plain HTML and SVG. Every value is also printed as text, so nothing depends on colour or on seeing the picture.
const pct = (v, lo, hi) => +((v - lo) / (hi - lo) * 100).toFixed(2);
const ramp = ['#FFFFFF', '#D9F1F7', '#A5DDEB', '#5DBAD3', '#0A7EA4'];
const bars = (c) => `<ul class="bars">${c.rows.map(([n, v, shown]) => `<li><span>${n}</span><b>${shown}</b><i aria-hidden="true"><u style="width: ${pct(v, 0, c.max)}%"></u></i></li>`).join('')}</ul>`;
const spans = (c) => { const lo = c.min ?? 0;
  return `<ul class="bars spans">${c.rows.map(([n, list, shown]) => `<li><span>${n}</span><b>${shown}</b><i aria-hidden="true">${list.map(([a, z]) => `<u style="left: ${pct(a, lo, c.max)}%; width: ${pct(z - a, 0, c.max - lo)}%"></u>`).join('')}</i></li>`).join('')}</ul>
<div class="ticks" aria-hidden="true">${c.ticks.map(([v, n]) => { const p = pct(v, lo, c.max); return `<span class="${p < 8 ? 'at0' : p > 92 ? 'at1' : 'at'}" style="left: ${p}%">${n}</span>`; }).join('')}</div>`; };
const dots = (c) => `<div class="dots"><svg viewBox="0 0 200 200" aria-hidden="true">${[...Array(100)].map((_, i) => `<circle cx="${10 + i % 10 * 20}" cy="${10 + Math.floor(i / 10) * 20}" r="7.5" fill="${i < c.n ? '#0A7EA4' : '#D3E9EF'}"></circle>`).join('')}</svg><p><b>${c.n} in 100</b>${c.label}</p></div>`;
// a mouth as a dentist sees it: upper teeth on top, your right side on the left
const mouth = (c) => {
  const milk = c.teeth === 'milk', per = milk ? 5 : 8, size = milk ? [19, 17, 17.5, 21.5, 25] : [15, 13, 14, 14.5, 14.5, 18.5, 18, 17], out = [];
  const angles = milk ? [9, 28, 47, 66.5, 88] : [5.6, 16.6, 27.4, 38.4, 49.4, 62, 76, 89], rx = milk ? 130 : 134, ry = milk ? 132 : 158;
  for (const jaw of ['up', 'down']) for (const side of [-1, 1]) for (let i = 0; i < per; i++) {
    const r = angles[i] * Math.PI / 180, x = 180 + side * rx * Math.sin(r), y = jaw === 'up' ? (milk ? 180 : 186) - ry * Math.cos(r) : 214 + ry * Math.cos(r) + (milk ? 16 : 10);
    const v = c[jaw]?.[i], shade = c.shade?.[v] ?? 1, quad = jaw === 'up' ? (side < 0 ? 1 : 2) : side < 0 ? 4 : 3, text = c.fdi ? `${quad}${v}` : c.quarters ? '' : v;
    out.push(`<rect x="${(x - size[i]).toFixed(1)}" y="${(y - size[i]).toFixed(1)}" width="${size[i] * 2}" height="${size[i] * 2}" rx="${(size[i] * .62).toFixed(1)}" transform="rotate(${(side * (jaw === 'up' ? 1 : -1) * angles[i]).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${ramp[c.quarters ? quad % 2 + 1 : shade]}" stroke="#0A7EA4" stroke-width="1.5"></rect>${text ? `<text x="${x.toFixed(1)}" y="${(y + 4.6).toFixed(1)}" text-anchor="middle" font-size="${milk ? 12.5 : 13.5}" font-weight="800" fill="${shade === 4 ? '#fff' : '#0A3A4F'}">${text}</text>` : ''}`);
  }
  const names = milk ? ['Middle front', 'Side front', 'Pointed', 'First back', 'Second back'] : ['First front', 'Second front', 'Pointed', 'First small back', 'Second small back', 'First big back', 'Second big back', 'Wisdom'];
  const mids = c.quarters ? c.quarters.map((q, i) => `<text x="${i % 2 ? 232 : 128}" y="${i < 2 ? 150 : 264}" text-anchor="middle" font-size="16" font-weight="800" fill="#0A3A4F">${q}</text>`).join('') : `<text x="180" y="${milk ? 150 : 140}" text-anchor="middle" font-size="16" font-weight="800" fill="#0A3A4F">Upper teeth</text><text x="180" y="${milk ? 268 : 280}" text-anchor="middle" font-size="16" font-weight="800" fill="#0A3A4F">Lower teeth</text>`;
  return `<div class="mouth"><svg viewBox="0 0 360 ${milk ? 392 : 406}" aria-hidden="true" font-family="inherit"><path d="M30 ${milk ? 206 : 205}h300" stroke="#B5E0EB" stroke-width="1.5" stroke-dasharray="4 6"></path>${out.join('')}${mids}</svg>
${c.key ? `<ul class="key">${c.key.map(([n, s]) => `<li><i aria-hidden="true" style="background: ${ramp[s]}"></i>${n}</li>`).join('')}</ul>` : ''}${c.up && !c.fdi ? `<table class="unseen"><caption>${c.h}</caption><tbody><tr><th>Tooth</th><th>Upper</th><th>Lower</th></tr>${names.map((n, i) => `<tr><th>${n}</th><td>${c.up[i]}</td><td>${c.down[i]}</td></tr>`).join('')}</tbody></table>` : ''}</div>`;
};
const molar = (d) => `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M20 40C18 14 44 10 60 22C76 10 102 14 100 40C100 62 92 72 90 92C88 116 84 140 76 140C68 140 70 108 60 96C50 108 52 140 44 140C36 140 32 116 30 92C28 72 20 62 20 40Z" fill="#fff" stroke="#0A7EA4" stroke-width="2.5"></path><path d="M30 42C30 26 48 24 60 34C72 24 90 26 90 42C90 60 84 72 82 90C80 112 78 128 75 128C71 126 72 98 60 86C48 98 49 126 45 128C42 128 40 112 38 90C36 72 30 60 30 42Z" fill="#CDEAF2"></path><path d="M46 54C50 47 56 53 60 53C64 53 70 47 74 54C78 63 72 74 75 90C75 104 74 116 73 116C71 110 70 92 60 78C50 92 49 110 47 116C46 116 45 104 45 90C48 74 42 63 46 54Z" fill="#F2A99B"></path>${d ? `<ellipse cx="60" cy="${[0, 25, 32, 40][d]}" rx="${[0, 6, 9, 12][d]}" ry="${[0, 6, 13, 22][d]}" fill="#3B4A50"></ellipse>` : '<circle cx="60" cy="27" r="7" fill="#fff" stroke="#3B4A50" stroke-width="2" stroke-dasharray="3 3"></circle>'}</svg>`;
const pocket = (i) => { const top = [58, 62, 74][i], bone = [84, 98, 118][i], deep = [9, 24, 36][i];
  return `<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M8 ${bone}Q24 ${bone - 5} 60 ${bone}Q96 ${bone - 5} 112 ${bone}V146H8Z" fill="#C9DCE2"></path><path d="M8 ${top + 8}Q26 ${top + 8} 36 ${top}L52 ${bone + 4}Q24 ${bone - 3} 8 ${bone}ZM112 ${top + 8}Q94 ${top + 8} 84 ${top}L68 ${bone + 4}Q96 ${bone - 3} 112 ${bone}Z" fill="#F2A99B"></path><path d="M41 18C41 8 79 8 79 18C84 40 80 58 75 80C71 110 66 138 60 138C54 138 49 110 45 80C40 58 36 40 41 18Z" fill="#fff" stroke="#0A7EA4" stroke-width="2.5"></path><path d="M${38 + i} ${top}L${41 + i * 2} ${top + deep}M${82 - i} ${top}L${79 - i * 2} ${top + deep}" stroke="#0A3A4F" stroke-width="${4 + i}" stroke-linecap="round"></path></svg>`; };
const stages = (list, draw) => `<ol class="stages">${list.map((s, i) => `<li>${draw(s, i)}</li>`).join('')}</ol>`;
const kinds = { bars, spans, dots, mouth,
  tooth: (c) => stages(c.stages, ([h, text, d]) => `${molar(d)}<h3>${h}</h3><p>${text}</p>`),
  gum: (c) => stages(c.stages, ([h, mm, text], i) => `${pocket(i)}<h3>${h}</h3><b>${mm}</b><p>${text}</p>`) };
const cite = ([name, href]) => `<a href="${href}" target="_blank" rel="noopener">${name}</a>`;
export const chart = (c) => `<section class="chart is-${c.type}"><div><h2>${c.h}</h2><p>${c.note}</p>${c.src ? `<p class="src">Source: ${cite(c.src)}</p>` : ''}</div>
<div class="plot">${kinds[c.type](c)}</div></section>`;
export const facts = (list) => `<section class="facts" aria-label="At a glance"><dl>${list.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`;
export const worth = ([h, list]) => `<section class="worth"><div><h2>${h}</h2><ul>${list.map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ul></div></section>`;
export const sources = (list) => `<section class="sources"><p>Updated December 2026. This page gives general information, and a check-up tells you what your own teeth need.</p>${list.length ? `<h2>Where the facts come from</h2><ul>${list.map((s) => `<li>${cite(s)}</li>`).join('')}</ul>` : ''}</section>`;
export const css = `
.facts{padding:44px clamp(8px,5vw,88px) 0}
.facts dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:0 clamp(20px,2.4vw,40px);margin:0}
.facts div{padding:18px 0 0;border-top:2px solid #0A7EA4}
.facts dt{font-size:16px;line-height:23px;font-weight:600;color:#35606F}
.facts dd{margin:4px 0 0;font-size:19px;line-height:26px;font-weight:800;letter-spacing:-.025em;text-wrap:pretty}
.chart{display:grid;grid-template-columns:5fr 7fr;gap:28px clamp(32px,6vw,96px);align-items:center;padding:64px clamp(8px,5vw,88px) 48px}
.chart h2{margin:0 0 18px;font-size:clamp(30px,3.2vw,44px);line-height:1.08;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.chart p{margin:0;max-width:34em;font-size:18px;line-height:28px;font-weight:500;color:#1F4A5A;text-wrap:pretty}
.chart .src{margin-top:14px;font-size:15px;line-height:22px;color:#35606F}
.chart a,.sources a{color:#087EA4;text-underline-offset:4px}
.plot{box-sizing:border-box;min-width:0;padding:36px;border-radius:32px;background:#EAF8FB}
.bars{margin:0;padding:0;list-style:none}
.bars li{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 20px;padding:0 0 22px}
.bars li:last-child{padding-bottom:0}
.bars span{font-size:18px;line-height:26px;font-weight:600;color:#1F4A5A}
.bars b{font-size:28px;line-height:32px;font-weight:800;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.bars i{position:relative;flex:1 0 100%;height:18px;margin-top:6px;border-radius:4px;background:#D3E9EF;overflow:hidden}
.bars u{position:absolute;top:0;bottom:0;left:0;border-radius:0 4px 4px 0;background:#0A7EA4}
.spans u{border-radius:4px}
.spans b{font-size:18px;line-height:26px;letter-spacing:-.02em}
.ticks{position:relative;height:24px;margin-top:8px}
.ticks span{position:absolute;top:0;font-size:14px;line-height:20px;font-weight:600;color:#35606F;white-space:nowrap}
.ticks .at{translate:-50% 0}.ticks .at1{translate:-100% 0}
.dots{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:28px;align-items:center}
.dots svg{display:block;width:100%;height:auto}
.dots b{display:block;margin:0 0 8px;font-size:clamp(34px,3.4vw,48px);line-height:1.05;font-weight:800;letter-spacing:-.05em;color:#0A3A4F}
.dots p{font-size:18px;line-height:27px}
.mouth svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
.key{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 20px;margin:20px 0 0;padding:0;list-style:none;font-size:16px;line-height:22px;font-weight:600}
.key li{display:flex;align-items:center;gap:8px}
.key i{width:18px;height:18px;border-radius:6px;box-shadow:inset 0 0 0 1.5px #0A7EA4}
.unseen{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.chart.is-tooth,.chart.is-gum{grid-template-columns:minmax(0,1fr)}
.stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px clamp(20px,2.4vw,40px);margin:0;padding:0;list-style:none}
.stages svg{display:block;width:150px;height:auto;margin:0 0 14px}
.stages h3{margin:0 0 6px;font-size:23px;line-height:28px;font-weight:800;letter-spacing:-.04em}
.stages b{display:block;margin:0 0 6px;font-size:19px;line-height:25px;font-weight:800;color:#087EA4}
.stages p{font-size:17px;line-height:25px}
.worth{padding:40px clamp(8px,5vw,88px) 48px}
.worth>div{padding:48px clamp(28px,4vw,64px);border-radius:32px;background:#CFEFF6}
.worth h2{margin:0 0 30px;max-width:16em;font-size:clamp(32px,3.6vw,48px);line-height:1.06;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.worth ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:26px clamp(32px,4vw,64px);margin:0;padding:0;list-style:none}
.worth h3{margin:0 0 6px;font-size:23px;line-height:29px;font-weight:800;letter-spacing:-.035em}
.worth p{margin:0;max-width:34em;font-size:18px;line-height:27px;font-weight:500;color:#1F4A5A;text-wrap:pretty}
.worth a{color:#0B5F8A;font-weight:600;text-underline-offset:4px}
.sources{padding:8px clamp(8px,5vw,88px) 56px;font-size:15px;line-height:23px;font-weight:500;color:#35606F}
.sources p{margin:0;max-width:44em}
.sources h2{margin:18px 0 6px;font-size:17px;line-height:24px;font-weight:800;letter-spacing:-.02em;color:#0A3A4F}
.sources ul{margin:0;padding:0;list-style:none}
.sources a{display:inline-block;padding:3px 0}
@media (max-width:1080px){.chart{grid-template-columns:minmax(0,1fr)}}`;
export const cssPhone = `
.facts{padding:22px 12px 0}
.facts dl{grid-template-columns:minmax(0,1fr)}
.facts div{display:grid;grid-template-columns:4fr 7fr;gap:14px;padding:12px 0;border-top:1px solid #B5E0EB}
.facts dt{font-size:15px;line-height:22px}
.facts dd{margin:0;font-size:16px;line-height:22px}
.chart{gap:20px;padding:40px 8px 28px}
.chart h2{margin:0 4px 12px;font-size:clamp(28px,8vw,36px)}
.chart p{margin:0 4px;font-size:16px;line-height:25px}
.plot{padding:24px 18px;border-radius:24px}
.bars span{font-size:16px;line-height:23px}
.spans b{font-size:16px;line-height:23px}
.ticks span{font-size:13px}
.dots{grid-template-columns:minmax(0,1fr);gap:18px}
.dots svg{max-width:240px}
.dots p{margin:0;font-size:17px;line-height:25px}
.key{font-size:15px}
.stages{grid-template-columns:minmax(0,1fr);gap:22px}
.stages li{display:grid;grid-template-columns:84px minmax(0,1fr);column-gap:18px;align-content:start}
.stages svg{grid-row:1/span 4;width:84px;margin:0}
.stages h3{font-size:20px;line-height:25px}
.stages p{margin:0;font-size:16px;line-height:24px}
.worth{padding:24px 0 28px}
.worth>div{padding:28px 20px;border-radius:24px}
.worth h2{margin-bottom:20px;font-size:clamp(27px,7.8vw,34px)}
.worth ul{gap:20px}
.worth h3{font-size:20px;line-height:26px}
.worth p{font-size:16px;line-height:25px}
.sources{padding:8px 12px 36px;font-size:14px;line-height:22px}
.sources a{padding:7px 0}`;
