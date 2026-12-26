// Builds the inner pages from the home page's own header, footer, booking form, styles and logic.
// Site:   node build/pages.mjs
// Design: node build/pages.mjs <folder holding Main.dc.html and Mobile.dc.html>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import treatments from './treatments.mjs'; import seo from './seo.mjs'; import gallery from './gallery.mjs';
const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), design = process.argv[2];
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
const need = (v, what) => { if (!v) throw new Error('not found on the home page: ' + what); return v; };
const cut = (s, a, b, what = a) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); need(i >= 0 && j >= 0, what); return s.slice(i, j + b.length); };
const siteHome = read(site, 'index.html'), sitePhone = read(site, 'mobile.html');
const home = design ? read(design, 'Main.dc.html') : siteHome, phone = design ? read(design, 'Mobile.dc.html') : sitePhone;

// pictures: the design keeps them under other addresses, in the same order as the site
const pics = new Map();
if (design) for (const [a, b] of [[siteHome, home], [sitePhone, phone]]) {
  const list = (s) => [...cut(s, '<x-dc>', '</x-dc>').matchAll(/<img\b[^>]*?src="([^"]+)"/g)].map((m) => m[1]);
  const x = list(a), y = list(b); if (x.length !== y.length) throw new Error('design and site show different pictures');
  x.forEach((p, i) => pics.set(p, y[i]));
}
if (design) for (const [n, id] of Object.entries(JSON.parse(read(design, 'pictures.json')))) pics.set(`img/${n}.webp`, '/_blob/' + id);
const img = (n) => design ? need(pics.get(`img/${n}.webp`), n) : `img/${n}.webp`;

// pieces of the home page
const desk = cut(home, '<style>', '</style>').slice(8, -8).split('\n').filter((l) => !/^\.(peek|boy|woman|grandpa|grandma|skin|glint|done|lashes|eye[LR]|lash|iris|say|proof|strip|track|half)\b|^@keyframes (nod|peek|glint|eye|lash)|^main:has|\.proof/.test(l)).join('\n');
const small = cut(phone, '\n.strip{margin:0 -8px', '\n@keyframes zoom-in').replace('\n@keyframes zoom-in', '').split('\n').filter((l) => !/^\.(strip|half)/.test(l)).join('\n');
const headD = cut(home, '<header', '</header>'), headM = cut(phone, '<header', '</header>');
const menu = cut(phone, '<dialog ref="{{ menuRef }}"', '</dialog>'), foot = cut(home, '<footer', '</footer>'), book = cut(home, '<dialog ref="{{ bookRef }}"', '</dialog>');
const section = (id) => cut(home, `<section id="${id}"`, '</section>');
const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"></path></svg>';
const tick = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const plus = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

let logic = cut(home, 'class Component', '\n</script>').replace('\n</script>', '');
const drop = (a, b) => { const i = logic.indexOf(a), j = logic.indexOf(b); need(i >= 0 && j > i, a); logic = logic.slice(0, i) + logic.slice(j); };
drop('timers = [];', 'componentDidMount'); drop('componentDidMount', '// headings and cards rise'); drop('stripRef =', 'bookRef ='); drop('trioRef =', 'openBook ='); drop('revsRef =', 'closeBook =');
logic = logic.replace('// headings and cards rise', 'componentDidMount() { this.reveal(); }\ncomponentWillUnmount() { this.seen?.disconnect(); }\n// headings and cards rise')
  .replace("'section h2, ", "'section h2, .points li, .deep, .kinds dl div, .care, .more a, .docs li, .way > *, ")
  .replace('slide = (e)', `bookDoctor = (e) => { const d = e.currentTarget.dataset.doctor; this.openBook(); setTimeout(() => { if (this.form) this.form.elements.doctor.value = d; }); };\nshots = () => [...document.querySelectorAll('.shot-open')];
zoom = (e) => { this.shown = this.shots().indexOf(e.currentTarget); this.show(); if (!this.view.open) this.view.showModal(); };
turnShot = (e) => { const n = this.shots().length; this.shown = (this.shown + Number(e.currentTarget.dataset.by) + n) % n; this.show(); };
show = () => {
const f = this.shots()[this.shown].closest('figure'), a = f.querySelector('img'), b = this.view.querySelector('img');
b.src = a.src; b.alt = a.alt; b.width = a.getAttribute('width'); b.height = a.getAttribute('height');
this.view.querySelector('b').textContent = f.querySelector('b').textContent; this.view.querySelector('span').textContent = f.querySelector('span').textContent;
};
viewRef = (el) => { this.view = el; };
closeView = () => this.view.close();
slide = (e)`)
  .replace(/\b(trioRef|stripRef|revsRef|prevReview|nextReview|swipeStart|swipeEnd|look|lookAhead), /g, '').replaceAll('bookService, back', 'bookService, bookDoctor, zoom, turnShot, viewRef, closeView, back');
for (const w of ['faces', 'strip', 'revs']) if (logic.includes('this.' + w)) throw new Error('left over: ' + w);

const extra = `
.root{box-sizing:border-box;padding:0 16px 16px;background:#fff;color:#0A3A4F;font-family:Inter,system-ui,sans-serif}
.on-phone{display:none}
nav [aria-current]{text-decoration:underline!important;text-underline-offset:6px;text-decoration-thickness:2px!important}
.big{margin:0 0 20px;font-size:clamp(40px,5vw,72px);line-height:1.02;font-weight:800;letter-spacing:-.05em;text-wrap:balance}
.top{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;min-height:540px;padding:56px clamp(24px,5vw,88px);border-radius:32px;background:#B9E3EC}
.top .shot{position:absolute;top:0;right:0;z-index:-1;width:min(62%,900px);height:100%;object-fit:cover;object-position:100% 50%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 42%);mask-image:linear-gradient(90deg,transparent,#000 42%)}
.top .big{max-width:9.2em}
.top .kind{margin:0 0 14px;font-size:17px;line-height:24px}
.top .lead{max-width:24em;font-size:21px;line-height:31px;color:#1F4A5A}
.go{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.solid.glass{background:rgba(255,255,255,.72);color:#0A3A4F;box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 10px 24px rgba(8,100,134,.12)}
.points,.care-wrap,.more,.docs-wrap,.way,.about,.kinds{padding:64px clamp(8px,5vw,88px) 48px}
.points h2,.care h2,.more h2,.way h2,.about h2,.kinds h2{margin:0 0 28px;max-width:13em;font-size:clamp(34px,4vw,54px);line-height:1.05;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.about{display:grid;grid-template-columns:5fr 7fr;gap:20px clamp(32px,6vw,96px);padding-bottom:16px}
.about h2{margin:0}
.about p{margin:0 0 18px;max-width:36em;font-size:20px;line-height:31px;font-weight:500;color:#1F4A5A;text-wrap:pretty}
.kinds dl{margin:0;border-bottom:1px solid #B5E0EB}
.kinds dl div{display:grid;grid-template-columns:5fr 7fr;gap:6px clamp(32px,6vw,96px);padding:24px 0;border-top:1px solid #B5E0EB}
.kinds dt{font-size:26px;line-height:32px;font-weight:800;letter-spacing:-.04em;text-wrap:balance}
.kinds dd{margin:0;max-width:36em;font-size:18px;line-height:28px;font-weight:500;color:#35606F;text-wrap:pretty}
.photos.page{padding-top:64px}
.shot-open{display:block;width:100%;padding:0;border:0;overflow:hidden;border-radius:24px;background:none;cursor:zoom-in}
.shots span{display:block;margin:3px 4px 0;font-size:16px;line-height:23px;font-weight:500;color:#35606F;text-wrap:pretty}
.shots b,.shots .ba figcaption b{font-weight:800;font-size:19px;line-height:25px}
.shots .ba figcaption{margin:0}
.album h2{font-size:clamp(28px,2.8vw,38px)}
.way dd a{display:inline-block;padding:3px 0;color:#087EA4;font-weight:700}
.shots .ba b.tag{margin:0;font-size:14px;line-height:20px;font-weight:600}
.see{display:inline-flex;align-items:center;min-height:44px;color:#087EA4;font-size:17px;font-weight:600;text-underline-offset:5px}
.album+.album{padding-top:24px}
.tabs{display:inline-flex;gap:6px;margin-top:28px;padding:6px;border-radius:32px;background:#EAF8FB}
.tabs a{display:flex;align-items:center;min-height:48px;padding:0 26px;border-radius:24px;color:#0A3A4F;font-size:17px;font-weight:600;text-decoration:none}
.tabs a[aria-current]{background:#0A7EA4;color:#fff;text-decoration:none!important}
.view{box-sizing:border-box;width:min(94vw,980px);max-width:none;max-height:94dvh;padding:16px;border:0;border-radius:32px;background:#fff;color:#0A3A4F;font-family:inherit}
.view img{display:block;width:100%;height:auto;max-height:calc(94dvh - 150px);object-fit:contain;border-radius:20px;background:#EAF8FB}
.view>div{display:flex;align-items:center;gap:10px;padding:14px 4px 0}
.view p{flex:1;margin:0;min-width:0}
.view b{display:block;font-size:21px;line-height:27px;font-weight:800;letter-spacing:-.03em}
.view span{display:block;font-size:16px;line-height:23px;font-weight:500;color:#35606F}
.view button{flex:none;display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding:0;border:0;border-radius:24px;background:#CFEFF6;color:#0A3A4F;cursor:pointer}
.points{display:grid;grid-template-columns:7fr 5fr;gap:clamp(32px,6vw,96px);align-items:start}
.points ul{margin:0;padding:0;list-style:none}
.points>div:first-child li{padding:20px 0;border-top:1px solid #B5E0EB;font-size:21px;line-height:29px;font-weight:600;letter-spacing:-.02em;text-wrap:pretty}
.deep{box-sizing:border-box;padding:36px;border-radius:32px;background:#0B5A78;color:#fff}
.deep h2{margin:0 0 14px;font-size:28px;line-height:32px;letter-spacing:-.04em}
.deep li{display:flex;gap:12px;padding:10px 0;font-size:18px;line-height:26px;font-weight:500}
.deep li svg{flex:none;margin-top:2px;color:#8FDDEF}
.deep .who{margin:20px 0 0;padding:22px 0 0;border-top:1px solid rgba(255,255,255,.22);font-size:16px;line-height:24px;font-weight:500;color:#D6F1F7}
.deep .who b{display:block;font-size:20px;line-height:28px;font-weight:800;letter-spacing:-.03em;color:#fff;white-space:nowrap}
.deep a{display:inline-flex;align-items:center;min-height:44px;margin-top:10px;color:#fff;font-size:16px;font-weight:600;text-underline-offset:5px}
.first ol.four{grid-template-columns:repeat(4,minmax(0,1fr));gap:20px clamp(20px,2.4vw,40px)}
.first ol.four h3{font-size:24px;line-height:29px}
.first ol.four p{font-size:17px;line-height:25px}
.care-wrap{padding-bottom:24px}
.care{display:grid;grid-template-columns:5fr 7fr;gap:28px clamp(32px,6vw,96px);padding:48px clamp(28px,4vw,64px);border-radius:32px;background:#EAF8FB}
.care h2{margin:0;font-size:clamp(32px,3.4vw,46px)}
.care ul{display:grid;gap:16px;margin:0;padding:0;list-style:none;font-size:18px;line-height:27px;font-weight:500;color:#1F4A5A}
.care li{display:flex;gap:14px;text-wrap:pretty}
.care li svg{flex:none;margin-top:2px;color:#087EA4}
.more>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.more a{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-start;height:270px;padding:26px;border-radius:32px;background:#CFEFF6;color:#0A3A4F;text-decoration:none}
.more a img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:100% 50%;transition:scale .6s cubic-bezier(.2,.8,.2,1)}
.more a::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(226,246,251,.92) 0%,rgba(226,246,251,.6) 45%,rgba(226,246,251,0) 72%)}
.more a:hover img{scale:1.04}
.more h3{margin:0;max-width:7em;font-size:26px;line-height:30px;font-weight:800;letter-spacing:-.04em}
.more i{position:absolute;left:24px;bottom:22px;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:24px;background:#0A7EA4;color:#fff}
.doctor .big{font-size:clamp(34px,4vw,56px);white-space:nowrap}
.plain-top{padding:56px clamp(8px,5vw,88px) 0}
.plain-top .big{margin-bottom:16px}
.docs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:0;padding:0;list-style:none}
.docs-wrap{padding-top:16px}
.docs li{box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;min-height:300px;padding:36px;border-radius:32px;background:#CFEFF6}
.docs h2{margin:0;font-size:clamp(25px,2.7vw,38px);line-height:1.1;font-weight:800;letter-spacing:-.045em;white-space:nowrap}
.docs p{margin:12px 0 0;max-width:26em;font-size:18px;line-height:27px;font-weight:500;color:#1F4A5A}
.docs p b{color:#0A3A4F}
.docs .solid{margin-top:auto}
.docs p:last-of-type{margin-bottom:28px}
.way{display:grid;grid-template-columns:5fr 7fr;gap:clamp(32px,6vw,96px);align-items:center}
.way>img{display:block;width:100%;height:560px;object-fit:cover;border-radius:32px}
.way dl{margin:0}
.way dl div{padding:22px 0;border-top:1px solid #B5E0EB}
.way dt{font-size:24px;line-height:30px;font-weight:800;letter-spacing:-.035em}
.way dd{margin:6px 0 0;font-size:18px;line-height:27px;font-weight:500;color:#35606F}
.results.all{padding-top:40px}
.note{margin:36px 0 0;max-width:44em;font-size:16px;line-height:25px;font-weight:500;color:#35606F}
@media (min-width:768px){.results.all .bas{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:1080px){.first ol.four{grid-template-columns:repeat(2,minmax(0,1fr))}.points,.way{grid-template-columns:minmax(0,1fr)}.care{grid-template-columns:minmax(0,1fr)}.way>img{height:380px}.more h3{font-size:22px;line-height:26px}}
@media (min-width:768px){.shots>:first-child:nth-last-child(5){--r:2.05;grid-column:span 2}}
@media (min-width:768px) and (max-width:900px){.docs{grid-template-columns:minmax(0,1fr)}.docs li{min-height:240px}}
@media (max-width:767px){
.root{padding:0 8px 8px}
.on-desk{display:none}.on-phone{display:block}
${small}
.big{margin-bottom:14px;font-size:clamp(36px,10.6vw,48px)}
.top{justify-content:flex-start;min-height:0;padding:30px 20px 250px;border-radius:28px}
.top .shot{top:auto;bottom:0;width:100%;height:270px;-webkit-mask-image:linear-gradient(transparent,#000 40%);mask-image:linear-gradient(transparent,#000 40%)}
.top .kind{margin-bottom:10px;font-size:15px;line-height:20px}
.top .lead{margin:0;font-size:18px;line-height:27px}
.go{align-self:stretch;gap:10px;margin-top:22px}
.go .solid{flex:1 1 100%}
.points,.care-wrap,.more,.docs-wrap,.way,.about,.kinds{padding:40px 8px 32px}
.points h2,.more h2,.way h2,.about h2,.kinds h2{margin:0 4px 18px;font-size:clamp(30px,8.8vw,40px)}
.about{grid-template-columns:minmax(0,1fr);gap:16px;padding-bottom:8px}
.about h2{margin:0 4px}
.about p{margin:0 4px 14px;font-size:17px;line-height:27px}
.kinds dl div{grid-template-columns:minmax(0,1fr);margin:0 4px;padding:17px 0 18px}
.kinds dt{font-size:21px;line-height:27px}
.kinds dd{font-size:16px;line-height:25px}
.photos.page{padding-top:40px}
.shot-open{border-radius:20px}
.shots b,.shots .ba figcaption b{font-size:17px;line-height:22px}
.album h2{font-size:28px}
.shots span{font-size:15px;line-height:21px}
.shots.wide{grid-template-columns:minmax(0,1fr)}
.see{margin-left:4px}
.album+.album{padding-top:12px}
.view{padding:10px;border-radius:28px}
.view>div{flex-wrap:wrap;gap:8px;padding:12px 4px 2px}
.view p{flex:1 0 100%}
.view button:nth-of-type(3){margin-left:auto}
.points{gap:28px}
.points>div:first-child li{margin:0 4px;padding:15px 0;font-size:18px;line-height:25px}
.deep{padding:26px 22px;border-radius:24px}
.deep h2{margin:0 0 8px;font-size:25px;line-height:29px}
.deep li{font-size:17px;line-height:24px}
.deep .who b{font-size:19px}
.first ol.four{grid-template-columns:minmax(0,1fr);gap:0}
.first ol.four h3{font-size:22px;line-height:27px}
.first ol.four p{font-size:16px;line-height:24px}
.care-wrap{padding-bottom:8px}
.care{gap:18px;padding:28px 20px;border-radius:24px}
.care h2{font-size:30px}
.care ul{gap:14px;font-size:16px;line-height:24px}
.more>div{grid-template-columns:minmax(0,1fr);gap:10px}
.more a{height:170px;padding:20px;border-radius:24px}
.more h3{font-size:23px;line-height:26px}
.more i{left:20px;bottom:18px;width:44px;height:44px}
.doctor .big{margin:0 4px 12px;font-size:min(9.2vw,44px)}
.plain-top{padding:28px 12px 0}
.plain-top .lead{margin:0}
.docs-wrap{padding-top:8px}
.docs{grid-template-columns:minmax(0,1fr);gap:10px}
.docs li{min-height:0;padding:26px 20px 20px;border-radius:24px}
.docs h2{font-size:min(7.4vw,32px)}
.docs p{font-size:17px;line-height:25px}
.docs p:last-of-type{margin-bottom:20px}
.docs .solid{width:100%;padding:0 12px}
.way{gap:24px}
.way>img{height:300px;border-radius:24px}
.way dl{margin:0 4px}
.way dt{font-size:21px;line-height:27px}
.way dd{font-size:16px;line-height:24px}
.results.all{padding-top:18px}
.note{margin:24px 4px 0;font-size:15px;line-height:23px}
}
`;
const calm = desk.lastIndexOf('@media (prefers-reduced-motion:reduce)');
const css = (desk.slice(0, calm) + extra.trim() + '\n@media (prefers-reduced-motion:reduce){.more a img{transition:none}}\n' + desk.slice(calm)).trim();

for (const t of treatments) { const { faq, ...more } = need(seo[t.slug], t.slug); Object.assign(t, more, { faq: [...t.faq, ...faq] }); }
const by = new Map(treatments.map((t) => [t.slug, t]));
const ask = (list) => list.map(([q, a], i) => `<details name="faq"${i ? '' : ' open="{{ true }}"'}><summary><span>${q}</span>${plus}</summary><p>${a}</p></details>`).join('\n');
const back = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"></path></svg>', cross = plus.replace('<svg ', '<svg style="rotate:45deg" ');
const shot = (p) => `<figure${p.at ? ` style="--at: ${p.at}"` : ''}><button type="button" class="shot-open" onClick="{{ zoom }}" aria-label="Enlarge: ${esc(p.t)}"><img src="${img(p.img)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></button><figcaption><b>${p.t}</b><span>${p.d}</span></figcaption></figure>`;
const view = `<dialog ref="{{ viewRef }}" onClick="{{ backdrop }}" aria-label="Photo" class="view"><img alt=""><div><p><b></b><span></span></p><button type="button" data-by="-1" onClick="{{ turnShot }}" aria-label="Previous photo">${back}</button><button type="button" data-by="1" onClick="{{ turnShot }}" aria-label="Next photo">${arrow}</button><button type="button" onClick="{{ closeView }}" aria-label="Close">${cross}</button></div></dialog>`;
const album = (g, title, link, cls) => `<section class="photos ${cls}"${cls === 'album' ? ` id="${g.id}"` : ''}><div><h2>${title}</h2><p class="lead">${g.text}</p></div>${link ? `<a href="${link[0]}.html" class="see">${link[1]}</a>` : ''}
<div class="shots" style="--n: ${g.n}; --m: ${g.m ?? 3}; --r: ${g.r}">${g.photos.map(shot).join('')}</div></section>`;
const pair = (n) => need([...section('results').matchAll(/<figure class="ba"[\s\S]*?<\/figure>/g)].map((m) => m[0]).find((f) => f.includes(img(n + '-after'))), n).replace(/<figure class="ba"[^>]*>/, '<figure class="ba" data-on>').replace(/<figcaption><b>(.*?)<\/b>(.*?)<\/figcaption>/, '<figcaption><b>$1</b><span>$2</span></figcaption>');
const work = (t) => {
  if (t.photos) return album(need(gallery.find((g) => g.id === t.photos), t.photos), t.photos === 'root-canal' ? 'X-rays from our clinic' : 'Photos of our work', ['before-and-after', 'See all dental photos'], 'page');
  if (!t.pair) return '';
  const p = need(gallery.flatMap((g) => g.photos).find((x) => x.img === t.photo), t.photo);
  return `<section class="photos page"><div><h2>Photos of our work</h2><p class="lead">Two upper teeth before and after new crowns, and a crown being checked on a model.</p></div><a href="before-and-after.html" class="see">More before and after</a>
<div class="shots wide" style="--n: 2; --m: 2; --r: 5/4">${pair(t.pair)}${shot(p)}</div></section>`;
};
const treatment = (t) => `<main class="top">
<img src="${img(t.img)}" alt="" width="760" height="504" class="shot" decoding="async">
<p class="kind">${t.kind}</p>
<h1 class="big">${t.h1}</h1>
<p class="lead">${t.lead}</p>
<div class="go"><button type="button" class="tap solid" data-service="${esc(t.book ?? t.name)}" onClick="{{ bookService }}">Book an appointment</button><a href="tel:+918870886988" class="tap solid glass">Call +91 88708 86988</a></div>
</main>
<section class="about"><h2>${t.about[0]}</h2><div>${t.about[1].map((x) => `<p>${x}</p>`).join('')}</div></section>
<section class="points">
<div><h2>${t.when[0]}</h2><ul>${t.when[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div class="deep"><h2>What we offer</h2><ul>${t.offer.map((x) => `<li>${tick}${x}</li>`).join('')}</ul>${t.who ? `<p class="who"><b>${t.who[0]}</b>${t.who[1]}</p><a href="doctors.html">Meet our doctors</a>` : ''}</div>
</section>
<section class="kinds"><h2>${t.kinds[0]}</h2><dl>${t.kinds[1].map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('')}</dl></section>
<section class="first"><h2>What happens, step by step</h2>
<ol class="four">${t.steps.map(([h, p], i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</section>
${work(t)}
<section class="care-wrap"><div class="care"><h2>${t.after[0]}</h2><ul>${t.after[1].map((x) => `<li>${tick}<span>${x}</span></li>`).join('')}</ul></div></section>
<section class="faq"><div><h2>Common questions</h2><p class="lead">Something else on your mind? Call us and ask.</p></div>
<div>${ask(t.faq)}</div></section>
<section class="more"><h2>Other treatments</h2><div>${t.more.map((s) => need(by.get(s), s)).map((o) => `<a href="${o.slug}.html"><img src="${img(o.img)}" alt="" width="760" height="504" loading="lazy" decoding="async"><h3>${o.name}</h3><i>${arrow}</i></a>`).join('')}</div></section>`;

const heading = (s, from) => { const m = need(s.match(new RegExp(`<h2( id="[^"]+")>${from}</h2>`)), from); return s.replace(m[0], `<h1${m[1]} class="big">${from}</h1>`); };
const doctors = `<div class="plain-top"><h1 class="big">Our doctors</h1><p class="lead">A root canal specialist, a general dentist and an orthodontist, in one clinic.</p></div>
<main>
${section('doctor').replace('<h2 id="doctor-title">', '<h2 id="doctor-title" class="big">').replace(/<ul class="also">[\s\S]*?<\/ul>\n/, '').replace('onClick="{{ openBook }}"', 'data-doctor="Dr. S. Karthik, MDS" onClick="{{ bookDoctor }}"')}
<div class="docs-wrap"><ul class="docs">
<li><h2>Dr. B. Deepa, BDS</h2><p><b>Dentist, 10 years of experience</b></p><p>General dental care, from check-ups onwards.</p><button type="button" class="tap solid" data-doctor="Dr. B. Deepa, BDS" onClick="{{ bookDoctor }}">Book with Dr. Deepa</button></li>
<li><h2>Dr. S. Dwaragesh, MDS</h2><p><b>Orthodontist, 17 years of experience</b></p><p>Braces and clear aligners, for children and adults.</p><button type="button" class="tap solid" data-doctor="Dr. S. Dwaragesh, MDS (orthodontist)" onClick="{{ bookDoctor }}">Book with Dr. Dwaragesh</button></li>
</ul></div>
<section class="way"><img src="${img('clinic-room-two')}" alt="Treatment room with a dental chair" width="860" height="1000" loading="lazy" decoding="async"><div><h2>How we work</h2><dl>
<div><dt>You hear the plan first</dt><dd>We explain what we found, your options and the cost before we start.</dd></div>
<div><dt>We save your tooth when we can</dt><dd>Our treatment is backed by research and saves as much natural tooth as possible.</dd></div>
<div><dt>We go at your pace</dt><dd>Ask us to stop or slow down at any point.</dd></div>
</dl></div></section>
</main>`;
const contact = `<main>${heading(section('visit'), 'Visit the clinic')}
<section class="way"><img src="${img('clinic-signboard')}" alt="Black Karthik Dental Clinic signboard with a white tooth, above the entrance" width="604" height="579" loading="lazy" decoding="async"><div><h2>Look for this board</h2><dl>
<div><dt>On the road</dt><dd>We are on Aarthi Theatre Road, near Carnival Cinemas. The name is on the board in English and in Tamil.</dd></div>
<div><dt>Cannot find us?</dt><dd>Call <a href="tel:+918870886988">+91 88708 86988</a> and we will guide you.</dd></div>
</dl></div></section>
${section('first-visit')}
<section class="faq"><div><h2>Before you come</h2><p class="lead">Something else on your mind? Call us and ask.</p></div>
<div>${ask([['Do you see emergencies?', 'Yes. For a toothache or a broken tooth, call <a href="tel:+918870886988">+91 88708 86988</a> instead of booking online.'], ['Will I know the cost before treatment?', 'Yes. After your check-up you hear the full cost before anything begins.'], ['How can I pay?', 'By cash or UPI.']])}</div></section></main>`;

// the gallery is two pages: the clinic, and the dental work
const top = (h1, lead) => `<div class="plain-top"><h1 class="big">${h1}</h1><p class="lead">${lead}</p>
<nav aria-label="Photo gallery" class="tabs"><a href="gallery.html">Clinic</a><a href="before-and-after.html">Dental</a></nav></div>`;
const rooms = gallery.find((g) => g.id === 'clinic');
const clinicPhotos = `${top('Clinic gallery', `${rooms.text} Tap a photo to enlarge it.`)}
<main><section class="photos album">
<div class="shots" style="--n: ${rooms.n}; --m: ${rooms.m}; --r: ${rooms.r}">${rooms.photos.map(shot).join('')}</div></section></main>`;
const dentalPhotos = `${top('Dental gallery', 'Before and after photos, implants, smile design and root canal X-rays from our own patients.')}
<main>${section('results').replace('class="results"', 'class="results all"').replace('\n</section>', '\n<p class="note">Every mouth is different, so your result may not look the same. We tell you what to expect before you decide.</p>\n</section>')}
${gallery.filter((g) => g !== rooms).map((g) => album(g, g.name, g.more, 'album')).join('\n')}</main>`;

// what search engines read: the clinic, the treatment, the questions and where the page sits
const clinic = JSON.parse(cut(siteHome, '<script type="application/ld+json">', '</script>').slice(35, -9)), plain = (s) => s.replace(/<[^>]+>/g, '');
const data = (p) => {
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Karthik Dental', item: 'index.html' }, { '@type': 'ListItem', position: 2, name: p.name }] };
  const { '@context': c, ...who } = clinic, list = [who, crumbs];
  if (p.t) list.push({ '@type': 'Service', name: p.t.h1, serviceType: p.name, description: p.desc, areaServed: 'Dindigul', provider: { '@type': 'Dentist', name: who.name, telephone: who.telephone } }, { '@type': 'FAQPage', mainEntity: p.t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
  return `<script type="application/ld+json">\n${JSON.stringify({ '@context': c, '@graph': list }).replace(/</g, '\\u003c')}\n</script>`;
};

const pages = [
  ...treatments.map((t) => ({ slug: t.slug, title: t.title, name: t.name, desc: t.desc, body: treatment(t), t })),
  { slug: 'doctors', title: 'Our doctors | Karthik Dental, Dindigul', name: 'Our doctors', desc: 'Meet Dr. S. Karthik, MDS, Dr. B. Deepa, BDS and Dr. S. Dwaragesh, MDS at Karthik Dental, Dindigul.', body: doctors },
  { slug: 'before-and-after', title: 'Before and After Dental Photos | Karthik Dental, Dindigul', name: 'Dental gallery', desc: 'Before and after photos, a guided implant, smile design and root canal X-rays of patients treated at Karthik Dental, Dindigul.', body: dentalPhotos },
  { slug: 'gallery', title: 'Clinic Photos: Reception and Rooms | Karthik Dental, Dindigul', name: 'Clinic gallery', desc: 'See inside Karthik Dental in Dindigul: the entrance on Aarthi Theatre Road, the reception and the treatment rooms.', body: clinicPhotos },
  { slug: 'contact', title: 'Contact and opening hours | Karthik Dental, Dindigul', name: 'Contact', desc: 'Address, map, opening hours, phone and WhatsApp for Karthik Dental on Aarthi Theatre Road, Dindigul.', body: contact },
];
const board = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const slugs = pages.map((p) => p.slug).join('|');
// links that move within the home page have to lead back to it from here
const links = (html, p, phoneBoard) => {
  if (design) html = html.replace(/href="before-and-after\.html#[^"]+"/g, 'href="before-and-after.html"');
  html = html.replace(/href="#(services|clinic|reviews|first-visit|faq|results|visit|doctor)"/g, (m, id) => html.includes(`id="${id}"`) ? m : `href="index.html#${id}"`)
    .replace(/<a href="#"(?= style)/g, '<a href="index.html"').replace(new RegExp(`<a href="${p.slug}\\.html"`, 'g'), '$& aria-current="page"');
  if (!design) return html;
  // the footer comes from the desktop home, so on a phone board its links need the phone boards
  if (phoneBoard) html = html.replace(/href="(?!Main|Mobile)([A-Z]\w+?)(Mobile)?\.dc\.html"/g, 'href="$1Mobile.dc.html"');
  return html.replace(/href="index\.html(#[^"]*)?"/g, `href="${phoneBoard ? 'Mobile' : 'Main'}.dc.html"`).replace(new RegExp(`href="(${slugs})\\.html"`, 'g'), (_, s) => `href="${board(s)}${phoneBoard ? 'Mobile' : ''}.dc.html"`);
};
const page = (p, phoneBoard) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${design ? `${p.name}, ${phoneBoard ? 'mobile' : 'desktop'}` : p.title}</title>
${design ? '' : `<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="noindex">
${data(p)}
<link rel="icon" href="img/mark.webp">
`}<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;800&amp;display=swap">
<style>
${css}
</style>
</helmet>
<div id="top" class="root">
${links(`<div class="on-desk">${headD}</div>
<div class="on-phone">${headM}</div>
${p.body}
${foot}
${book}
${menu}${p.body.includes('shot-open') ? '\n' + view : ''}`, p, phoneBoard)}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${phoneBoard ? 390 : 1440},"height":${phoneBoard ? 844 : 900}}}'>
${logic}
</script>
</body>
</html>
`;
for (const p of pages) {
  if (!design) fs.writeFileSync(path.join(site, p.slug + '.html'), page(p));
  else for (const ph of [false, true]) fs.writeFileSync(path.join(design, board(p.slug) + (ph ? 'Mobile' : '') + '.dc.html'), page(p, ph));
}
console.log(pages.length + ' pages built');
