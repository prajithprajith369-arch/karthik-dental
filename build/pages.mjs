// Builds the inner pages from the home page's own header, footer, booking form, styles and logic.
// Site:   node build/pages.mjs
// Design: node build/pages.mjs <folder holding Main.dc.html and Mobile.dc.html>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import treatments from './treatments.mjs'; import seo from './seo.mjs'; import gallery from './gallery.mjs'; import subs from './subservices.mjs'; import areas, { best } from './areas.mjs'; import alts from './alts.mjs'; import guide from './guide.mjs'; import local from './guide-areas.mjs'; import landing from './landing.mjs'; import { chart, facts, worth, sources, css as chartCss, cssPhone } from './charts.mjs';
// The address of the site. Change it here on launch day, and set live to true to let search engines in.
const base = 'https://www.karthikdental.in/', live = true;
const site = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), design = process.argv[2];
const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
const need = (v, what) => { if (!v) throw new Error('not found on the home page: ' + what); return v; };
const cut = (s, a, b, what = a) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); need(i >= 0 && j >= 0, what); return s.slice(i, j + b.length); };
// site addresses have no .html at the end; in here they do, so that every rule below can find them
const dotted = (s) => s.replace(/href="\.\/(#[^"]*)?"/g, 'href="index.html$1"').replace(/href="([a-z][a-z0-9-]+)(#[^"]*)?"/g, 'href="$1.html$2"');
const clean = (s) => s.replace(/href="index\.html(#[^"]*)?"/g, 'href="./$1"').replace(/href="([a-z][a-z0-9-]+)\.html(#[^"]*)?"/g, 'href="$1$2"');
const siteHome = dotted(read(site, 'index.html')), sitePhone = dotted(read(site, 'mobile.html'));
const home = design ? read(design, 'Main.dc.html') : siteHome, phone = design ? read(design, 'Mobile.dc.html') : sitePhone;

// pictures: the design keeps them under other addresses, in the same order as the site
const pics = new Map();
if (design) for (const [a, b] of [[siteHome, home], [sitePhone, phone]]) {
  const list = (s) => [...cut(s, '<x-dc>', '</x-dc>').matchAll(/<img\b[^>]*?src="([^"]+)"/g)].map((m) => m[1]);
  const x = list(a), y = list(b); if (x.length !== y.length) throw new Error('design and site show different pictures');
  x.forEach((p, i) => pics.set(p, y[i]));
}
if (design) for (const [n, id] of Object.entries(JSON.parse(read(design, 'pictures.json')))) pics.set(`img/${n}.webp`, '/_blob/' + id);
// alt text and a title for every picture that shows something. Logos, faces and backgrounds stay silent.
const known = new Map();
const label = (html) => {
  if (!known.size) for (const [n, a] of [...Object.entries(alts), ...gallery.flatMap((g) => g.photos).map((p) => [p.img, p.alt])]) known.set(img(n), a);
  return html.replace(/<figure class="ba"[\s\S]*?<\/figure>/g, (f) => { const what = need(f.match(/<figcaption><b>(.*?)<\/b>/), 'caption')[1]; let i = 0; return f.replace(/(<img src="[^"]+" alt=)""(?= width="900")/g, (_, a) => `${a}"${what}, ${i++ ? 'before' : 'after'} treatment"`); })
    .replace(/<img\b[^>]*>/g, (t) => { const a = known.get(t.match(/src="([^"]+)"/)?.[1]); if (a) t = t.replace(/alt=""/, `alt="${esc(a)}"`); const now = t.match(/ alt="([^"]+)"/)?.[1]; return now && !t.includes(' title=') ? t.replace(/ alt="[^"]+"/, `$& title="${now}"`) : t; });
};
const img = (n) => design ? need(pics.get(`img/${n}.webp`), n) : `img/${n}.webp`;

// pieces of the home page
const desk = cut(home, '<style>', '</style>').slice(8, -8).split('\n').join('\n');
const small = cut(phone, '\n.strip{margin:0 -8px', '\n@keyframes zoom-in').replace('\n@keyframes zoom-in', '').split('\n').join('\n');
const headD = cut(home, '<header', '</header>'), headM = cut(phone, '<header', '</header>');
const menu = cut(phone, '<dialog ref="{{ menuRef }}"', '</dialog>'), foot = cut(home, '<footer', '</footer>'), book = cut(home, '<dialog ref="{{ bookRef }}"', '</dialog>');
const section = (id) => cut(home, `<section id="${id}"`, '</section>');
// the map sits above the footer on every page, so the contact page gives up the copy in its first section
const map = need(section('visit').match(/<div id="map"[\s\S]*<\/div>(?=\s*<\/section>)/), 'map')[0];
const spot = `<section class="visit spot" aria-labelledby="spot-title"><div><h2 id="spot-title">Our clinic in Dindigul</h2><p>16F, Hope Villa, near Carnival Cinemas, Aarthi Theatre Road, Dindigul 624001</p>${need(section('visit').match(/<a href="[^"]*maps\/dir[^>]*>Get directions<\/a>/), 'directions')[0]}</div>
${map}</section>`;
const arrow = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"></path></svg>';
const tick = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';
const plus = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"></path></svg>';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const EXTRA = `bookDoctor = (e) => { const d = e.currentTarget.dataset.doctor; this.openBook(); setTimeout(() => { if (this.form) this.form.elements.doctor.value = d; }); };\nshots = () => [...document.querySelectorAll('.shot-open')];
zoom = (e) => { this.shown = this.shots().indexOf(e.currentTarget); this.show(); if (!this.view.open) this.view.showModal(); };
turnShot = (e) => { const n = this.shots().length; this.shown = (this.shown + Number(e.currentTarget.dataset.by) + n) % n; this.show(); };
show = () => {
const f = this.shots()[this.shown].closest('figure'), a = f.querySelector('img'), b = this.view.querySelector('img');
b.src = a.src; b.alt = a.alt; b.width = a.getAttribute('width'); b.height = a.getAttribute('height');
this.view.querySelector('b').textContent = f.querySelector('b').textContent; this.view.querySelector('span').textContent = f.querySelector('span').textContent;
};
viewRef = (el) => { this.view = el; };
closeView = () => this.view.close();
slide = (e)`;
// the area pages are home pages too, so they keep the moving strip and the reviews
const extend = (s) => s.replace('slide = (e)', EXTRA)
  .replaceAll('bookService, back', 'bookService, bookDoctor, zoom, turnShot, viewRef, closeView, back');
let logic = cut(home, 'class Component', '\n</script>').replace('\n</script>', '');
const rise = (s) => s.replace("'section h2, ", "'section h2, .points li, .deep, .kinds dl div, .plot, .worth li, .care, .more a, .docs li, .way > *, ");
const homeLogic = extend(rise(logic));
const drop = (a, b) => { const i = logic.indexOf(a), j = logic.indexOf(b); need(i >= 0 && j > i, a); logic = logic.slice(0, i) + logic.slice(j); };
drop('componentDidMount', '// headings and cards rise'); drop('stripRef =', 'bookRef ='); drop('revsRef =', 'closeBook =');
logic = logic.replace('// headings and cards rise', 'componentDidMount() { this.reveal(); }\ncomponentWillUnmount() { this.seen?.disconnect(); }\n// headings and cards rise')
  .replace(/\b(stripRef|revsRef|prevReview|nextReview|swipeStart|swipeEnd), /g, '');
logic = extend(rise(logic));
for (const w of ['strip', 'revs']) if (logic.includes('this.' + w)) throw new Error('left over: ' + w);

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
.spot>div:first-child{display:flex;flex-wrap:wrap;align-items:center;gap:10px 28px;margin-bottom:28px}
.spot h2{flex-basis:100%;max-width:none;margin:0 0 8px}
.spot p{flex:1 1 280px;margin:0;font-size:19px;line-height:28px;font-weight:500;color:#35606F}
.spot .map{margin-top:0}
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
.deep{box-sizing:border-box;padding:36px;border-radius:32px;background:#087799;color:#fff}
.deep h2{margin:0 0 14px;font-size:28px;line-height:32px;letter-spacing:-.04em}
.deep li{display:flex;gap:12px;padding:10px 0;font-size:18px;line-height:26px;font-weight:500}
.deep li svg{flex:none;margin-top:2px;color:#CFF3FB}
.deep .who{margin:20px 0 0;padding:22px 0 0;border-top:1px solid rgba(255,255,255,.22);font-size:16px;line-height:24px;font-weight:500;color:#EFFAFD}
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
.crumbs{margin:0 0 10px;padding:0 clamp(8px,5vw,88px);font-size:15px;line-height:22px;font-weight:500;color:#35606F}
.crumbs a{display:inline-block;padding:5px 0;color:#087EA4;text-underline-offset:4px}
.crumbs span{margin:0 8px}
.mid{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:540px;padding:64px clamp(24px,6vw,120px);border-radius:32px;background:#CFEFF6;text-align:center}
.mid .kind{margin:0 0 16px;font-size:17px;line-height:25px;font-weight:600;color:#0B5F8A;text-wrap:balance}
.mid .big{max-width:13em}
.mid .lead{max-width:30em;margin:0;font-size:22px;line-height:32px;color:#1F4A5A;text-wrap:balance}
.mid .go{justify-content:center}
.land{min-height:clamp(560px,calc(100vh - 132px),830px);padding:56px 0}
.land .kind{padding:0 20px;font-weight:800;font-size:14px;line-height:20px;letter-spacing:.12em;text-transform:uppercase;color:#0A3A4F}
.land h1{margin:0;font-size:clamp(28px,min(7.4vw,86vw/var(--em),15vh),112px);line-height:1.04;font-weight:800;letter-spacing:-.055em}
.land h1>span{display:flex;align-items:center;justify-content:center;gap:.2em}
.land h1 b{font-weight:inherit;white-space:nowrap}
.land h1 img{width:.96em;height:auto;transform:rotate(-6deg);filter:drop-shadow(0 10px 14px rgba(11,42,74,.24))}
.land h1>span+span img{transform:rotate(5deg)}
#services-title+.lead{margin:-8px 0 28px 4px}
.land .lead{margin-top:min(18px,2vh);padding:0 20px;font-size:20px;line-height:28px}
.far{display:grid;grid-template-columns:5fr 7fr;gap:28px clamp(32px,6vw,96px);align-items:start;padding:64px clamp(8px,5vw,88px) 48px}
.far h2,.tree h2{margin:0 0 18px;font-size:clamp(34px,4vw,54px);line-height:1.05;font-weight:800;letter-spacing:-.045em;text-wrap:balance}
.far .solid{margin-top:22px}
.far ul,.tree ul{margin:0;padding:0;list-style:none}
.far li{display:flex;align-items:baseline;justify-content:space-between;gap:24px;padding:18px 0;border-top:1px solid #B5E0EB;font-size:21px;line-height:29px;font-weight:600;letter-spacing:-.02em}
.far li:last-child{border-bottom:1px solid #B5E0EB}
.far b{flex:none;font-size:30px;line-height:32px;font-weight:800;letter-spacing:-.045em;color:#087EA4;font-variant-numeric:tabular-nums}
.far li a{padding:4px 0;color:#0A3A4F;text-underline-offset:5px}
.far .small{margin:16px 0 0;font-size:15px;line-height:23px;font-weight:500;color:#35606F}
.close{display:flex;flex-wrap:wrap;gap:10px 12px;margin:28px 0 0;padding:0;list-style:none}
.close a,.under a{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:24px;background:#CFEFF6;color:#0A3A4F;font-size:17px;font-weight:600;text-decoration:none}
.close a:hover{background:#B5E0EB}
.kinds dd a,.about a{padding:4px 0;color:#087EA4;font-weight:600;text-underline-offset:4px}
.kinds dd p{margin:10px 0 0;padding:12px 18px;border-radius:20px;background:#EAF8FB;color:#0A3A4F}
.under{padding:64px clamp(8px,5vw,88px) 0}
.under ul{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px;margin:0;padding:0;list-style:none}
.under h2{margin:0 0 28px;font-size:clamp(34px,4vw,54px);line-height:1.05;font-weight:800;letter-spacing:-.045em}
.under a{position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;align-items:flex-start;padding:28px 84px 28px 28px;border-radius:32px;font-size:18px;line-height:27px;font-weight:500;color:#1F4A5A}
.under h3{margin:0 0 6px;font-size:26px;line-height:31px;font-weight:800;letter-spacing:-.04em;color:#0A3A4F}
.under i{position:absolute;right:22px;bottom:22px;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:22px;background:#0A7EA4;color:#fff}
.tree{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:48px clamp(24px,4vw,64px);padding:40px clamp(8px,5vw,88px) 56px}
.tree h2{margin:0 0 10px;font-size:26px;line-height:31px;letter-spacing:-.04em}
.tree a{display:inline-block;padding:8px 0;color:#0A3A4F;font-size:18px;line-height:26px;font-weight:500;text-underline-offset:5px}
.tree h2 a{padding:4px 0;font-size:inherit;line-height:inherit;font-weight:inherit}
${chartCss.trim()}
@media (min-width:768px){.bas.two{grid-template-columns:repeat(2,minmax(0,1fr))}}
.far video{display:block;width:100%;height:auto;border-radius:32px;background:#EAF8FB}
@media (max-width:1080px){.first ol.four{grid-template-columns:repeat(2,minmax(0,1fr))}.points,.way,.far{grid-template-columns:minmax(0,1fr)}.tree{grid-template-columns:repeat(2,minmax(0,1fr))}.care{grid-template-columns:minmax(0,1fr)}.way>img{height:380px;object-position:50% 0}.more h3{font-size:22px;line-height:26px}}
@media (min-width:768px){.shots>:first-child:nth-last-child(5){--r:2.05;grid-column:span 2}}
@media (min-width:768px) and (max-width:1080px){.top{min-height:440px;padding:40px 32px}.top .shot{width:46%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 22%);mask-image:linear-gradient(90deg,transparent,#000 22%)}.top .lead{max-width:17em;font-size:19px;line-height:28px}.top .go{max-width:24em}}
@media (min-width:768px) and (max-width:900px){.docs{grid-template-columns:minmax(0,1fr)}.docs li{min-height:240px}}
@media (max-width:767px){
.root{padding:0 8px 8px}
.on-desk{display:none}.on-phone{display:block}
${small}
.big{margin-bottom:14px;font-size:clamp(36px,10.6vw,48px)}
.top{justify-content:flex-start;min-height:0;padding:24px 18px 352px;border-radius:28px}
.top .big{margin-bottom:8px;font-size:clamp(28px,8.2vw,36px)}
.top .shot{top:auto;bottom:0;width:100%;height:344px;-webkit-mask-image:linear-gradient(transparent,#000 10%);mask-image:linear-gradient(transparent,#000 10%)}
.top .kind{margin-bottom:6px;font-size:14px;line-height:19px}
.top .lead{margin:0;font-size:16px;line-height:23px}
.top .go{margin-top:16px}
.go{align-self:stretch;gap:8px;margin-top:22px}
.go .solid{flex:1 1 auto;height:46px;padding:0 6px;font-size:clamp(13px,3.6vw,14px);letter-spacing:-.01em;white-space:nowrap}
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
.shots .ba-line i{border-radius:50%}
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
.spot{padding-top:32px}
.spot>div:first-child{gap:14px;margin:0 4px 18px}
.spot h2{margin:0}
.spot p{flex-basis:100%;font-size:17px;line-height:25px}
.spot .solid,.far .solid{height:44px;padding:0 18px;border-radius:22px;font-size:14px}
.crumbs{margin-bottom:6px;padding:0 12px;font-size:14px}
.crumbs a{padding:9px 0}
.mid{min-height:0;padding:44px 18px 40px;border-radius:28px}
.mid .kind{margin-bottom:12px;font-size:15px;line-height:22px}
.mid .lead{font-size:18px;line-height:27px}
.land{min-height:min(calc(100svh - 118px),640px);padding:40px 0}
.land h1{font-size:clamp(28px,min(11.4vw,88vw/var(--word)),64px)}
.land h1>span{flex-wrap:wrap;gap:0 .13em}
.land h1 img{width:.88em}
.land .lead{margin-top:14px;font-size:17px;line-height:24px}
.land .go{padding:0 8px}
.land .go .solid{flex:none;padding:0 16px}
.far,.under{padding:40px 8px 24px}
.far{gap:18px}
.far h2,.under h2{margin:0 4px 14px;font-size:clamp(30px,8.8vw,40px)}
.far .lead,.far .small{margin-left:4px;margin-right:4px}
.far .solid{margin:16px 0 0 4px}
.far li{margin:0 4px;padding:14px 0;gap:16px;font-size:18px;line-height:25px}
.far b{font-size:24px}
.close{gap:8px;margin:20px 4px 0}
.under ul{gap:10px}
.under a{padding:20px 74px 20px 20px;border-radius:24px;font-size:16px;line-height:24px}
.under h3{font-size:22px;line-height:27px}
.tree{grid-template-columns:minmax(0,1fr);gap:30px;padding:26px 12px 36px}
.note{margin:24px 4px 0;font-size:15px;line-height:23px}
${cssPhone.trim()}
}
`;
const calm = desk.lastIndexOf('@media (prefers-reduced-motion:reduce)');
const css = (desk.slice(0, calm) + extra.trim() + '\n@media (prefers-reduced-motion:reduce){.more a img{transition:none}}\n' + desk.slice(calm)).trim();

for (const t of treatments) { const { faq, ...more } = need(seo[t.slug], t.slug); Object.assign(t, more, { faq: [...t.faq, ...faq] }); }
const by = new Map([...treatments, ...subs].map((t) => [t.slug, t])), spots = new Map(areas.map((a) => [a.slug, a]));
for (const t of subs) { const up = need(by.get(t.parent), t.parent); Object.assign(t, { up, kind: up.name, book: up.book ?? up.name }); (up.under ??= []).push(t); }
for (const t of by.values()) { t.guide = need(guide[t.slug], 'guide for ' + t.slug); t.faq = [...t.faq, ...(t.guide.faq ?? [])]; }
for (const a of [...areas, best]) a.guide = need(local[a.slug], 'guide for ' + a.slug);
for (const a of areas) { a.land = need(landing[a.slug], 'landing words for ' + a.slug); a.h1 = a.land.hero.flat().join(' '); }
const cited = (g) => sources([g.chart?.src, ...(g.src ?? [])].filter(Boolean));
const bookIcon = '<i class="ic end"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"></path></svg></i>', callIcon = '<i class="ic"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg></i>';
const phoneLink = `<a href="tel:+918870886988" class="tap solid glass">${callIcon}Call</a>`;
const ask = (list) => list.map(([q, a], i) => `<details name="faq"${i ? '' : ' open="{{ true }}"'}><summary><span>${q}</span>${plus}</summary><p>${a}</p></details>`).join('\n');
const back = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 5l-7 7 7 7"></path></svg>', cross = plus.replace('<svg ', '<svg style="rotate:45deg" ');
const shot = (p) => `<figure${p.at ? ` style="--at: ${p.at}"` : ''}><button type="button" class="shot-open" onClick="{{ zoom }}" aria-label="Enlarge: ${esc(p.t)}"><img src="${img(p.img)}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy" decoding="async"></button><figcaption><b>${p.t}</b><span>${p.d}</span></figcaption></figure>`;
const view = `<dialog ref="{{ viewRef }}" onClick="{{ backdrop }}" aria-label="Photo" class="view"><img alt=""><div><p><b></b><span></span></p><button type="button" data-by="-1" onClick="{{ turnShot }}" aria-label="Previous photo">${back}</button><button type="button" data-by="1" onClick="{{ turnShot }}" aria-label="Next photo">${arrow}</button><button type="button" onClick="{{ closeView }}" aria-label="Close">${cross}</button></div></dialog>`;
const album = (g, title, link, cls) => `<section class="photos ${cls}"${cls === 'album' ? ` id="${g.id}"` : ''}><div><h2>${title}</h2><p class="lead">${g.text}</p></div>${link ? `<a href="${link[0]}.html" class="see">${link[1]}</a>` : ''}
<div class="shots" style="--n: ${g.n}; --m: ${g.m ?? 3}; --r: ${g.r}">${g.photos.map(shot).join('')}</div></section>`;
const pair = (n) => need([...section('results').matchAll(/<figure class="ba"[\s\S]*?<\/figure>/g)].map((m) => m[0]).find((f) => f.includes(img(n + '-after'))), n).replace(/<figure class="ba"[^>]*>/, '<figure class="ba" data-on>').replace(/<figcaption><b>(.*?)<\/b>(.*?)<\/figcaption>/, '<figcaption><b>$1</b><span>$2</span></figcaption>');
// the case study is written once, on the home page
const study = (t) => `${t.pairs ? `<section class="results"><h2>Before and after braces</h2><p class="lead">Slide the logo across each photo, or <a href="dental-braces.html">see each stage</a>.</p>
<div class="bas two">${t.pairs.map((n, i) => i ? pair(n).replace(' data-on', '') : pair(n)).join('')}</div>${cut(section('results'), '<div class="ba-nav">', '</div></div>').replace(/of \d+/, 'of ' + t.pairs.length)}</section>\n` : ''}${t.scan ? section('case').replace(/<a [^>]*>About clear aligners<\/a>/, `<button type="button" class="tap solid" data-service="${esc(t.book ?? t.name)}" onClick="{{ bookService }}">Book an appointment${bookIcon}</button>`) + section('sim') + `
<section class="far"><div><h2>What a 3D scan of teeth looks like</h2><p class="lead">Aligner trays are planned on a scan like this one, so each tray fits the teeth it has to move.</p></div>
<video src="${design ? img('aligner-scan.mp4') : 'img/aligner-scan.mp4'}" poster="${img('aligner-scan')}" width="960" height="602" controls muted playsinline preload="none" aria-label="3D scan of upper and lower teeth, turning to show every side"></video></section>` : t.pairs ? section('case') + '\n' + section('sim') : ''}`;
const work = (t) => {
  if (t.pairs || t.scan) return study(t);
  if (t.photos) return album(need(gallery.find((g) => g.id === t.photos), t.photos), t.photos === 'root-canal' ? 'X-rays from our clinic' : t.photos === 'braces' ? 'Braces, stage by stage' : 'Photos of our work', ['before-and-after', 'See all dental photos'], 'page');
  if (!t.pair) return '';
  const p = need(gallery.flatMap((g) => g.photos).find((x) => x.img === t.photo), t.photo);
  return `<section class="photos page"><div><h2>Photos of our work</h2><p class="lead">Two upper teeth before and after new crowns, and a crown being checked on a model.</p></div><a href="before-and-after.html" class="see">More before and after</a>
<div class="shots wide" style="--n: 2; --m: 2; --r: 5/4">${pair(t.pair)}${shot(p)}</div></section>`;
};
const about = (t) => `<section class="about"><h2>${t.about[0]}</h2><div>${t.about[1].map((x) => `<p>${x}</p>`).join('')}</div></section>`;
const kinds = ([h, list]) => `<section class="kinds"><h2>${h}</h2><dl>${list.map(([a, b, ours]) => `<div><dt>${a}</dt><dd>${b}${ours ? `<p>${ours}</p>` : ''}</dd></div>`).join('')}</dl></section>`;
const questions = (list) => `<section class="faq"><div><h2>Common questions</h2><p class="lead">Something else on your mind? Call us and ask.</p></div>
<div>${ask(list)}</div></section>`;
const cards = (title, list) => `<section class="more"><h2>${title}</h2><div>${list.map((s) => need(by.get(s), s)).map((o) => `<a href="${o.slug}.html"><img src="${img(o.img)}" alt="" width="760" height="504" loading="lazy" decoding="async"><h3>${o.name}</h3><i>${arrow}</i></a>`).join('')}</div></section>`;
const treatment = (t) => `<main class="top">
<img src="${img(t.img)}" alt="" width="760" height="504" class="shot" decoding="async">
<p class="kind">${t.kind}</p>
<h1 class="big">${t.h1}</h1>
<p class="lead">${t.lead}</p>
<div class="go"><button type="button" class="tap solid" data-service="${esc(t.book ?? t.name)}" onClick="{{ bookService }}">Book an appointment${bookIcon}</button><a href="tel:+918870886988" class="tap solid glass">${callIcon}Call</a></div>
</main>
${facts(t.guide.facts)}
${about(t)}
${t.under ? `<section class="under"><h2>${t.name}: choose what you need</h2><ul>${t.under.map((o) => `<li><a href="${o.slug}.html"><h3>${o.name}</h3>${o.lead}<i>${arrow}</i></a></li>`).join('')}</ul></section>\n` : ''}<section class="points">
<div><h2>${t.when[0]}</h2><ul>${t.when[1].map((x) => `<li>${x}</li>`).join('')}</ul></div>
<div class="deep"><h2>What we offer</h2><ul>${t.offer.map((x) => `<li>${tick}${x}</li>`).join('')}</ul>${t.who ? `<p class="who"><b>${t.who[0]}</b>${t.who[1]}</p><a href="doctors.html">Meet our doctors</a>` : ''}</div>
</section>
${chart(t.guide.chart)}
${kinds(t.kinds)}
<section class="first"><h2>What happens, step by step</h2>
<ol class="four">${t.steps.map(([h, p], i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
</section>
${work(t)}
${kinds(t.guide.deep)}
<section class="care-wrap"><div class="care"><h2>${t.after[0]}</h2><ul>${t.after[1].map((x) => `<li>${tick}<span>${x}</span></li>`).join('')}</ul></div></section>
${worth(t.guide.plus)}
${questions(t.faq)}
${cards(t.up ? 'Related treatments' : 'Other treatments', t.more)}
${cited(t.guide)}`;

// pages for a place: the words sit in the middle, over the same clinic photo as the home page
const middle = (p, go) => `<main class="mid">
<img src="${img('room1b')}" alt="" width="1800" height="1200" class="room" decoding="async">
<div class="tint"></div>
<p class="kind">${p.kind}</p>
<h1 class="big">${p.h1}</h1>
<p class="lead">${p.lead}</p>
${go ?? `<div class="go"><button type="button" class="tap solid" onClick="{{ openBook }}">Book an appointment${bookIcon}</button>${phoneLink}</div>`}
</main>`;
const kmText = (n) => n < 1 ? `${Math.round(n * 1000)} m` : `${n} km`;
const directions = (from) => `https://www.google.com/maps/dir/?api=1&amp;origin=${encodeURIComponent(from)}&amp;destination=Karthik+dental+clinic+Dindigul`;
const board = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const strip = cut(home, '<div class="strip">', '\n</div>\n</div>\n</div>');
const retitle = (html, h, lead) => { const out = html.replace(/(<h2 id="[^"]+">)[\s\S]*?<\/h2>(\s*<p class="lead">[\s\S]*?<\/p>)?/, (_, open) => `${open}${h}</h2>${lead ? `\n<p class="lead">${lead}</p>` : ''}`); need(out !== html, h); return out; };
const hero = (a) => { const [one, two] = a.land.hero, em = Math.max(...a.land.hero.map((l) => l.join(' ').length)) * .53 + 1.5, word = Math.max(...a.land.hero.flat().map((l) => l.length)) * .53 + 1;
  const line = (l, pic, c, d) => `<span><b style="color: ${c}">${l[0]}</b> <img src="${img(pic)}" alt=""> <b style="color: ${d}">${l[1]}</b></span>`;
  return `<main class="mid land">
<img src="${img('room1b')}" alt="" width="1800" height="1200" class="room" decoding="async">
<div class="tint"></div>
<p class="kind">Karthik Dental, ${kmText(nearest(a)[1])} by road</p>
<h1 style="--em: ${em.toFixed(1)}; --word: ${word.toFixed(1)}">${line(one, 'tooth', '#0A3A4F', '#087EA4')} ${line(two, 'smile', '#0B5F8A', '#0A7E8C')}</h1>
<p class="lead">${a.land.lead.replace(/(\d) km/g, '$1&nbsp;km')}</p>
<div class="go"><button type="button" class="tap solid" onClick="{{ openBook }}">Book an appointment${bookIcon}</button>${phoneLink}</div>
</main>`; };
// the area's own treatments come first; the first two get the wide cards
const treats = (a) => { const s = section('services'), all = s.match(/<details name="services"[\s\S]*?<\/details>/g), first = a.more.map((m) => need(all.find((d) => d.includes(`href="${m}.html"`) || d.includes(`href="${board(m)}.dc.html"`)), m));
  return retitle(s.slice(0, s.indexOf(all[0])) + [...first, ...all.filter((d) => !first.includes(d))].join('\n') + s.slice(s.lastIndexOf('</details>') + 10), ...a.land.treat); };
const smiles = (a) => { const s = section('results'), all = s.match(/<figure class="ba"[\s\S]*?<\/figure>/g);
  const mine = a.land.smiles.map((n, i) => need(all.find((f) => f.includes(img(n + '-after'))), n).replace(/<figure class="ba"[^>]*>/, `<figure class="ba"${i ? '' : ' data-on'}>`));
  return retitle(s.slice(0, s.indexOf(all[0])) + mine.join('\n') + s.slice(s.lastIndexOf('</figure>') + 9), ...a.land.results).replace(/of \d+/, 'of ' + mine.length); };
const relax = (a) => { const [h, p] = a.land.welcome, s = retitle(section('clinic'), a.land.relax), out = s.replace(/<h3>A warm welcome[\s\S]*?<\/p>/, `<h3>${h}</h3><p>${p}</p>`); need(out !== s, 'welcome'); return out; };
const lead = (a) => { const s = section('doctor'), out = s.replace('<p>We practise', `<p>${a.land.doctor}</p>\n<p>We practise`); need(out !== s, 'doctor'); return out; };
const area = (a) => `${hero(a)}
${strip.replaceAll('Healthy gums', a.place)}
${treats(a)}
${smiles(a)}
${a.more.slice(0, 2).includes('braces-and-aligners') ? section('case') : section('photos')}
<section class="far"><div><h2>How far we are from ${a.place.startsWith('Dindigul ') ? 'the ' : ''}${a.place}</h2><p class="lead">Distance by road to Karthik Dental, Aarthi Theatre Road, Dindigul.</p><a href="${directions(a.origin)}" target="_blank" rel="noopener" class="tap solid">Open the route in Google Maps</a></div>
<div><ul>${a.marks.map(([n, km]) => `<li><span>${n}</span><b>${kmText(km)}</b></li>`).join('')}</ul><p class="small">Measured on the map. Your own route may be a little shorter or longer.</p></div></section>
${about(a)}
<section class="first"><h2>${a.route[0]}</h2>
<ol>${a.route[1].map(([h, p], i) => `<li><span aria-hidden="true">${i + 1}</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>
${retitle(section('clinic-photos'), ...a.land.rooms)}
${relax(a)}
${lead(a)}
${section('reviews')}
${chart(a.guide.chart)}
${kinds(a.plan)}
${worth(a.guide.plus)}
${questions(a.faq)}
<section class="under"><h2>Places nearby</h2><ul class="close">${a.near.map((s) => need(spots.get(s), s)).map((o) => `<li><a href="${o.slug}.html">${o.place}</a></li>`).join('')}<li><a href="areas-we-serve.html">All areas</a></li></ul></section>
${cited(a.guide)}`;
const nearest = (a) => a.marks.find(([n]) => n === { 'dentist-near-dindigul-bus-stand': 'Dindigul bus stand', 'dentist-near-nagal-nagar': 'Dindigul Junction railway station', 'dentist-near-begambur': 'Begambur Dargah' }[a.slug] || n.startsWith(a.place)) ?? a.marks.at(-1);
const places = (title, text, list) => `<section class="far"><div><h2>${title}</h2><p class="lead">${text}</p></div><ul>${list.toSorted((a, b) => nearest(a)[1] - nearest(b)[1]).map((a) => `<li><a href="${a.slug}.html">${a.place}</a><b>${kmText(nearest(a)[1])}</b></li>`).join('')}</ul></section>`;
const hub = { slug: 'areas-we-serve', name: 'Areas we serve', h1: 'Dental clinic for Dindigul and nearby towns', kind: 'Areas we serve', title: 'Areas We Serve in and around Dindigul | Karthik Dental',
  desc: 'How far our dental clinic is from Nagal Nagar, Begambur, Palani Road, Chinnalapatti, Vedasandur, Natham and more, with the route from each.',
  lead: 'One clinic, on Aarthi Theatre Road. Pick your place to see the distance, the route and how to plan a visit.' };
hub.body = `${middle(hub)}
${places('In Dindigul', 'Close enough for a visit before work or after school.', areas.filter((a) => !a.town))}
${places('Towns around Dindigul', 'Longer trips, so each page explains what to group into one visit.', areas.filter((a) => a.town))}
${chart({ type: 'bars', h: 'How many trips does each treatment take?', max: 18, rows: [['Cleaning or filling', 1, '1'], ['Crown', 2, '2'], ['Root canal and crown', 4, '3 to 4'], ['Implant and crown', 6, '4 to 6'], ['Braces', 18, 'About 18']], note: 'These are the usual numbers of visits. If you travel to us, tell us when you book, and we group the steps where we can.' })}
${worth(['Before you travel to us', [['Call and describe the problem', 'Tell us which tooth hurts, since when and what sets it off. We can often say how long you need to stay.'], ['Bring old X-rays and reports', 'Carry X-rays from the last year, your list of medicines and your latest sugar reading if you have diabetes.'], ['Eat before you leave', 'Have a proper meal and your usual tablets, because numbness makes eating awkward for a few hours afterwards.'], ['Plan the ride home', 'Come with someone if you expect an extraction or a long treatment.']]])}
<section class="under"><h2>Before your first visit</h2><ul><li><a href="${best.slug}.html"><h3>Best dentist in Dindigul: what to look for</h3>Seven checks, with our own answers.<i>${arrow}</i></a></li></ul></section>`;
best.body = `${middle(best)}
${about(best)}
${chart(best.guide.chart)}
${kinds(best.checks)}
${worth(best.guide.plus)}
${kinds(best.plan)}
${questions(best.faq)}
${cards('Treatments where the choice matters most', best.more)}`;

const heading = (s, from) => { const m = need(s.match(new RegExp(`<h2( id="[^"]+")>${from}</h2>`)), from); return s.replace(m[0], `<h1${m[1]} class="big">${from}</h1>`); };
const doctors = `<div class="plain-top"><h1 class="big">Our doctors</h1><p class="lead">A root canal specialist, a general dentist and an orthodontist, in one clinic.</p></div>
<main>
${section('doctor').replace('<h2 id="doctor-title">', '<h2 id="doctor-title" class="big">').replace(/<ul class="also">[\s\S]*?<\/ul>\n/, '').replace('onClick="{{ openBook }}"', 'data-doctor="Dr. S. Karthik, MDS" onClick="{{ bookDoctor }}"')}
${kinds(['Degrees, registration and training', [['Registered dentist', 'Tamil Nadu Dental Council, registration number 13519.'], ['MDS in conservative dentistry and endodontics', 'SRM University, first class, 2015.'], ['BDS', 'The Tamil Nadu Dr. M.G.R. Medical University, 2008.'], ['Dental implants', 'ABC’s of Implantology, a two-day workshop by Implantree Global Foundation in Madurai.'], ['Fixed braces', 'FRUMA, a symposium and workshop on basic fixed orthodontics.'], ['Basic life support', 'Certificate course, November 2026.']]])}
<div class="docs-wrap"><ul class="docs">
<li><h2>Dr. B. Deepa, BDS</h2><p><b>Dentist, 10 years of experience</b></p><p>General dental care, from check-ups onwards.</p><button type="button" class="tap solid" data-doctor="Dr. B. Deepa, BDS" onClick="{{ bookDoctor }}">Book with Dr. Deepa</button></li>
<li><h2>Dr. S. Dwaragesh, MDS</h2><p><b>Orthodontist, 17 years of experience</b></p><p>Braces and clear aligners, for children and adults.</p><button type="button" class="tap solid" data-doctor="Dr. S. Dwaragesh, MDS (orthodontist)" onClick="{{ bookDoctor }}">Book with Dr. Dwaragesh</button></li>
</ul></div>
${kinds(['Who should you book with?', [['A tooth that throbs or hurts at night', 'Dr. S. Karthik treats root canals and damaged teeth, so start there. See <a href="root-canal.html">root canal treatment</a>.'], ['A check-up, a cleaning or a small filling', 'Dr. B. Deepa looks after general care, from check-ups onwards. See <a href="teeth-cleaning.html">teeth cleaning</a>.'], ['Crooked teeth or a bite that does not meet', 'Dr. S. Dwaragesh plans braces and aligners. See <a href="braces-and-aligners.html">braces and aligners</a>.'], ['You do not know what is wrong', 'Book with any of us. We work in the same clinic, and we will pass you to the right person.']]])}
${chart({ type: 'bars', h: 'Years of experience', max: 20, rows: [['Dr. S. Karthik, MDS', 17, '17'], ['Dr. B. Deepa, BDS', 10, '10'], ['Dr. S. Dwaragesh, MDS', 17, '17']], note: 'A BDS takes five years with the internship, and an MDS adds three more years in one branch. Dr. Karthik studied conservative dentistry and endodontics, which is the branch for saving teeth. Dr. Dwaragesh studied orthodontics, which is the branch for moving them.' })}
${worth(['Five questions to ask any dentist', [['What did you find?', 'Ask to see it on the X-ray or in a mirror. A dentist should be able to point to the problem.'], ['What happens if I wait?', 'Some problems can wait six months and others cannot wait a week. The answer helps you plan.'], ['What are my other options?', 'Most problems have at least two answers, and each one has a good and a bad side.'], ['What will it cost in total?', 'Ask for the full amount, with the X-rays, the crown and the follow-up visits.'], ['How long should it last?', 'Ask what makes it fail early too, because part of that is in your hands.']]])}
<section class="way"><img src="${img('clinic-room-two')}" alt="Treatment room with a dental chair" width="860" height="1000" loading="lazy" decoding="async"><div><h2>How we work</h2><dl>
<div><dt>You hear the plan first</dt><dd>We explain what we found, your options and the cost before we start.</dd></div>
<div><dt>We save your tooth when we can</dt><dd>Our treatment is backed by research and saves as much natural tooth as possible.</dd></div>
<div><dt>We go at your pace</dt><dd>Ask us to stop or slow down at any point.</dd></div>
</dl></div></section>
</main>`;
const contact = `<main>${heading(section('visit').replace(map, ''), 'Visit the clinic')}
<section class="way"><img src="${img('clinic-signboard')}" alt="Black Karthik Dental Clinic signboard with a white tooth, above the entrance" width="604" height="579" loading="lazy" decoding="async"><div><h2>Look for this board</h2><dl>
<div><dt>On the road</dt><dd>We are on Aarthi Theatre Road, near Carnival Cinemas. The name is on the board in English and in Tamil.</dd></div>
<div><dt>Cannot find us?</dt><dd>Call <a href="tel:+918870886988">+91 88708 86988</a> and we will guide you.</dd></div>
</dl></div></section>
${section('first-visit')}
${chart({ type: 'spans', h: 'When can you come?', max: 21, min: 8, ticks: [[9, '9 am'], [12, 'Noon'], [15, '3 pm'], [18, '6 pm'], [21, '9 pm']], rows: [['Monday to Saturday, morning', [[9, 13.5]], '9:00 am to 1:30 pm'], ['Monday to Saturday, evening', [[16, 20]], '4:00 to 8:00 pm'], ['Sunday, morning only', [[10, 13.5]], '10:00 am to 1:30 pm']], note: 'Come early in a session for a long treatment, so nobody has to rush. Call first if you have pain, and we will tell you the soonest time.' })}
${worth(['How to describe a toothache on the phone', [['Say where it is', 'Upper or lower, left or right, front or back. If you cannot tell, say that too, because it helps us.'], ['Say what sets it off', 'Cold, heat, sweets and biting each point to a different problem.'], ['Say how long it lasts', 'Pain that stops with the cold drink is often a cavity. Pain that stays for minutes, or wakes you, points to the nerve.'], ['Say if anything has changed', 'Tell us about swelling, fever, a bad taste or a mouth that will not open. With trouble breathing or swallowing, go to a hospital and do not wait for us.']]])}
<section class="faq"><div><h2>Before you come</h2><p class="lead">Something else on your mind? Call us and ask.</p></div>
<div>${ask([['Do you see emergencies?', 'Yes. For a toothache or a broken tooth, call <a href="tel:+918870886988">+91 88708 86988</a> instead of booking online.'], ['Will I know the cost before treatment?', 'Yes. After your check-up you hear the full cost before anything begins.'], ['How can I pay?', 'By cash or UPI.']])}</div></section></main>`;

// the gallery is two pages: the clinic, and the dental work
const top = (h1, lead) => `<div class="plain-top"><h1 class="big">${h1}</h1><p class="lead">${lead}</p>
<nav aria-label="Photo gallery" class="tabs"><a href="gallery.html">Clinic</a><a href="before-and-after.html">Dental</a></nav></div>`;
const rooms = gallery.find((g) => g.id === 'clinic');
const clinicPhotos = `${top('Clinic gallery', `${rooms.text} Tap a photo to enlarge it.`)}
<main><section class="photos album">
<div class="shots" style="--n: ${rooms.n}; --m: ${rooms.m}; --r: ${rooms.r}">${rooms.photos.map(shot).join('')}</div></section>
${worth(['What to look for in any dental clinic', [['Tools from a sealed pouch', 'Ask the dentist to open the pouch in front of you. The strip on it changes colour after the steam cleaner has done its work.'], ['New gloves for every patient', 'The dentist should put on a fresh pair after touching a phone, a file or a door.'], ['A clear plan on paper or on a screen', 'You should leave with the tooth number, the treatment and the amount.'], ['A calm waiting room', 'Notice how the staff speak to children and older people. They will speak to you the same way.']]])}</main>`;
const dentalPhotos = `${top('Dental gallery', 'Before and after photos, braces, implants, smile design and root canal X-rays.')}
<main>${section('results').replace('class="results"', 'class="results all"').replace('\n</section>', '\n<p class="note">Every mouth is different, so your result may not look the same. We tell you what to expect before you decide.</p>\n</section>')}
${section('case')}
${section('sim')}
${gallery.filter((g) => g !== rooms).map((g) => album(g, g.name, g.more, 'album')).join('\n')}
${worth(['How to read a before and after photo', [['Look for the same angle', 'A photo from above or below changes the length of teeth. Both pictures should show the mouth from the same side.'], ['Compare the light', 'Teeth look whiter under a bright flash. The lips and gums should have about the same colour in both photos.'], ['Look at the gums', 'Healthy pink gums around new crowns tell you more than the shade of the crowns.'], ['Ask about a mouth like yours', 'Tell us which photo looks closest to your own teeth, and we will explain what was different and what you can expect.']]])}</main>`;

const list = (items) => `<ul>${items.map((p) => `<li><a href="${p.slug}.html">${p.name ?? p.place}</a></li>`).join('')}</ul>`;
const inner = [
  { slug: 'doctors', title: 'Our Doctors: Two MDS and One BDS | Karthik Dental, Dindigul', name: 'Our doctors', desc: 'Meet our dentists in Dindigul: Dr. S. Karthik, MDS for root canals, Dr. S. Dwaragesh, MDS for braces, and Dr. B. Deepa, BDS. Book with any of them.', body: doctors },
  { slug: 'before-and-after', title: 'Before and After Dental Photos | Karthik Dental, Dindigul', name: 'Dental gallery', desc: 'Before and after photos, a guided implant, smile design and root canal X-rays of patients treated at Karthik Dental on Aarthi Theatre Road.', body: dentalPhotos },
  { slug: 'gallery', title: 'Clinic Photos, Inside and Out | Karthik Dental, Dindigul', name: 'Clinic gallery', desc: 'See inside Karthik Dental in Dindigul before you visit: the entrance on Aarthi Theatre Road, the reception and the two treatment rooms.', body: clinicPhotos },
  { slug: 'contact', title: 'Contact, Map and Opening Hours | Karthik Dental, Dindigul', name: 'Contact', desc: 'Address, map, phone, WhatsApp and opening hours for Karthik Dental in Dindigul. Near Carnival Cinemas, Aarthi Theatre Road. Open every day.', body: contact },
];
const sitemap = { slug: 'site-map', name: 'Site map', title: 'Site Map: Every Page in Order | Karthik Dental, Dindigul', desc: 'Every page on the Karthik Dental website in one place: treatments and what falls under each, areas around Dindigul, photos, doctors and contact.' };
sitemap.body = `<div class="plain-top"><h1 class="big">Site map</h1><p class="lead">Every page on this site, in order.</p></div>
<main class="tree">
${treatments.map((t) => `<section><h2><a href="${t.slug}.html">${t.name}</a></h2>${list(t.under)}</section>`).join('\n')}
<section><h2><a href="areas-we-serve.html">Areas in Dindigul</a></h2>${list(areas.filter((a) => !a.town))}</section>
<section><h2><a href="areas-we-serve.html">Towns nearby</a></h2>${list(areas.filter((a) => a.town))}</section>
<section><h2><a href="index.html">Karthik Dental</a></h2>${list([...inner, best])}</section>
</main>`;
// in the order of the site map: each treatment, then what falls under it, then places, then the clinic
const pages = [
  ...treatments.flatMap((t) => [t, ...t.under]).map((t) => ({ slug: t.slug, title: t.title, name: t.name, desc: t.desc, body: treatment(t), t, up: t.up, pic: t.img })),
  { ...hub, pic: 'room1b' }, ...areas.map((a) => ({ slug: a.slug, title: a.title, name: a.place, desc: a.desc, body: area(a), a, up: hub, pic: 'room1b' })), { ...best, faq: best.faq, pic: 'room1b' },
  ...inner.map((p) => ({ ...p, pic: 'clinic-reception' })), { ...sitemap, pic: 'clinic-reception' },
];

// what search engines read: the clinic, the treatment or the place, the questions and where the page sits
const url = (slug) => base + (slug === 'index' ? '' : slug), plain = (s) => s.replace(/<[^>]+>/g, '');
const found = JSON.parse(cut(siteHome, '<script type="application/ld+json">', '</script>').slice(35, -9)), schema = found['@context'], { '@context': _, ...clinic } = found['@graph']?.[0] ?? found;
Object.assign(clinic, { '@id': base + '#clinic', url: base, image: url('img/clinic-signboard.webp'), logo: url('icon-180.png'), hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Dental treatments', itemListElement: treatments.map((t) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: t.name, url: url(t.slug) } })) }, geo: { '@type': 'GeoCoordinates', latitude: 10.3657495, longitude: 77.9822296 }, hasMap: 'https://www.google.com/maps/search/?api=1&query=Karthik+dental+clinic+Dindigul', areaServed: ['Dindigul', ...areas.filter((a) => a.town).map((a) => a.place)] });
const answers = (faq) => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
const homeFaq = [...section('faq').matchAll(/<details[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p>/g)].map((m) => [plain(m[1]).trim(), m[2]]);
need(homeFaq.length, 'questions');
const trail = (p) => [{ slug: 'index', name: 'Karthik Dental' }, ...(p.up ? [p.up] : []), p];
const ld = (graph) => `<script type="application/ld+json">\n${JSON.stringify({ '@context': schema, '@graph': graph }).replace(/</g, '\\u003c')}\n</script>`;
const data = (p) => {
  const graph = [clinic, { '@type': 'BreadcrumbList', itemListElement: trail(p).map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: url(x.slug) })) }], faq = (p.t ?? p.a ?? p).faq;
  if (p.t) graph.push({ '@type': 'Service', name: p.t.h1.replace(/<[^>]+>/g, ''), serviceType: p.name, description: p.desc, url: url(p.slug), areaServed: 'Dindigul', provider: { '@id': clinic['@id'] } });
  if (p.a) graph.push({ '@type': 'Service', name: p.a.h1, serviceType: 'Dental care', description: p.desc, url: url(p.slug), areaServed: { '@type': 'Place', name: p.a.place, geo: { '@type': 'GeoCoordinates', latitude: p.a.geo[0], longitude: p.a.geo[1] } }, provider: { '@id': clinic['@id'] } });
  if (faq) graph.push(answers(faq));
  return ld(graph);
};
const icons = '<link rel="icon" href="favicon.ico" sizes="48x48">\n<link rel="apple-touch-icon" href="icon-180.png">';
// shown when an address does not exist
const lost = { slug: '404', name: 'Page not found', title: 'Page Not Found | Karthik Dental, Dindigul', desc: 'This page does not exist. See every page on our site, or call Karthik Dental in Dindigul.', pic: 'room1b',
  body: sitemap.body.replace('Site map', 'We could not find that page').replace('Every page on this site, in order.', 'It may have moved. Pick a page below, or <a href="tel:+918870886988">call us</a>.') };
const head = (title, desc, slug, pic, graph, extra = '') => `<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${live && slug !== lost.slug ? 'index, follow, max-image-preview:large' : 'noindex'}">
<link rel="canonical" href="${url(slug)}">
${extra}<meta property="og:type" content="website">
<meta property="og:site_name" content="Karthik Dental">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(slug)}">
<meta property="og:image" content="${base}img/${pic}.webp">
${graph}
`;
const crumbs = (p) => `<nav aria-label="Where you are" class="crumbs">${trail(p).map((x) => x === p ? x.name : `<a href="${x.slug}.html">${x.name}</a><span aria-hidden="true">/</span>`).join('')}</nav>`;
const slugs = pages.map((p) => p.slug).join('|');
// links that move within the home page have to lead back to it from here
const links = (html, p, phoneBoard) => {
  if (design) html = html.replace(/href="before-and-after\.html#[^"]+"/g, 'href="before-and-after.html"');
  html = html.replace(/href="#(services|clinic|reviews|first-visit|faq|results|visit|doctor)"/g, (m, id) => html.includes(`id="${id}"`) ? m : `href="index.html#${id}"`)
    .replace(/<a href="#"(?= style)/g, '<a href="index.html"').replace(new RegExp(`<a href="${p.slug}\\.html"`, 'g'), '$& aria-current="page"');
  if (!design) return clean(html);
  // the footer comes from the desktop home, so on a phone board its links need the phone boards
  if (phoneBoard) html = html.replace(/href="(?!Main|Mobile)([A-Z]\w+?)(Mobile)?\.dc\.html"/g, 'href="$1Mobile.dc.html"');
  return html.replace(/href="index\.html(#[^"]*)?"/g, `href="${phoneBoard ? 'Mobile' : 'Main'}.dc.html"`).replace(new RegExp(`href="(${slugs})\\.html"`, 'g'), (_, s) => `href="${board(s)}${phoneBoard ? 'Mobile' : ''}.dc.html"`);
};
const page = (p, phoneBoard) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${design ? `<title>${p.name}, ${phoneBoard ? 'mobile' : 'desktop'}</title>\n` : `${head(p.title, p.desc, p.slug, p.pic, data(p))}${icons}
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
${links(label(`<div class="on-desk">${headD}</div>
<div class="on-phone">${headM}</div>
${crumbs(p)}
${p.body}
${spot}
${foot}
${book}
${menu}${p.body.includes('shot-open') ? '\n' + view : ''}`), p, phoneBoard)}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${phoneBoard ? 390 : 1440},"height":${phoneBoard ? 844 : 900}}}'>
${p.a ? homeLogic : logic}
</script>
</body>
</html>
`;
const write = (dir, f, s) => fs.writeFileSync(path.join(dir, f), s);
if (design) {
  for (const p of pages) for (const ph of [false, true]) write(design, board(p.slug) + (ph ? 'Mobile' : '') + '.dc.html', page(p, ph));
  write(design, 'Main.dc.html', label(home)); write(design, 'Mobile.dc.html', label(phone));
  write(design, 'order.json', JSON.stringify(pages.map((p) => ({ board: board(p.slug), name: p.name, group: p.a || ['areas-we-serve', best.slug].includes(p.slug) ? 'areas' : p.t?.up ? 'subs' : 'main' }))));
} else {
  // a page keeps its date in the site map until its words change
  const old = fs.existsSync(path.join(site, 'sitemap.xml')) ? read(site, 'sitemap.xml') : '', today = new Date().toISOString().slice(0, 10);
  const words = (s) => plain(s.replace(/<(script|style)[\s\S]*?<\/\1>/g, '')).replace(/\s+/g, ' ');
  const dated = (slug, f, s) => { const was = fs.existsSync(path.join(site, f)) ? read(site, f) : '', day = old.match(new RegExp(`<loc>[^<]*/${slug === 'index' ? '' : slug}</loc><lastmod>([^<]+)`))?.[1]; write(site, f, s); return `<url><loc>${url(slug)}</loc><lastmod>${day && words(was) === words(s) ? day : today}</lastmod></url>`; };
  const homeHead = (s, extra) => { const t = s.match(/<title>(.*?)<\/title>/)[1], d = s.match(/<meta name="description" content="(.*?)">/)[1]; return clean(label(s)).replace(/<title>[\s\S]*?<link rel="icon"[^>]*>(\n<link rel="apple-touch-icon"[^>]*>)?/, () => head(t, d, 'index', 'room1b', ld([clinic, { '@type': 'WebSite', name: 'Karthik Dental', url: base, inLanguage: 'en-IN', publisher: { '@id': clinic['@id'] } }, answers(homeFaq)]), extra) + icons); };
  const rows = [dated('index', 'index.html', homeHead(siteHome)), ...pages.map((p) => dated(p.slug, p.slug + '.html', page(p)))];
  write(site, 'mobile.html', homeHead(sitePhone));
  write(site, 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>\n`);
  write(site, '404.html', page(lost));
  // a plain list of the site for AI assistants
  const line = (p) => `- [${plain(p.name)}](${url(p.slug)}): ${p.desc}`, part = (t, l) => `## ${t}\n\n${l.map(line).join('\n')}\n`, isArea = (p) => p.a || p.slug === hub.slug || p.slug === best.slug;
  const hour = (t) => { const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`; }, hours = clinic.openingHoursSpecification.map((o) => `${Array.isArray(o.dayOfWeek) ? `${o.dayOfWeek[0]} to ${o.dayOfWeek.at(-1)}` : o.dayOfWeek} ${hour(o.opens)} to ${hour(o.closes)}`);
  write(site, 'llms.txt', `# Karthik Dental\n\n> ${clinic.description}\n\n- Address: ${clinic.address.streetAddress}, Dindigul ${clinic.address.postalCode}, Tamil Nadu, India\n- Phone and WhatsApp: ${clinic.telephone}\n- Opening hours: ${hours.join('; ')}\n- Dentists: ${clinic.employee.map((d) => `${d.name}, ${d.honorificSuffix} (${d.jobTitle})`).join('; ')}\n- Languages: Tamil and English\n- Website: ${base}\n\n${part('Treatments', pages.filter((p) => p.t))}\n${part('Areas', pages.filter(isArea))}\n${part('Clinic', pages.filter((p) => !p.t && !isArea(p)))}`);
  write(site, 'robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
}
console.log(pages.length + ' pages built');
