// Does the page FIT, across the screens and font sizes real people have?
//
// Written on 28 December after the same question, asked of the game, turned up three defects in
// one evening -- the worst of them nine driving-pad buttons sitting below the bottom edge of a
// sideways phone. The game's version is tests/play/fits.js in the lowveld-drive repo; this is the
// site's. It opens the page at eight viewports, crosses the narrow ones with the browser's OWN
// font size (Chrome's "Very large" raises the root from 16px, and rem-based gutters grow with it),
// and asserts three things:
//
//   1. nothing interactive or textual sits off the side of the page,
//   2. no label is cut off by its own box, unless that box is a scroller, which is a choice,
//   3. no 404s and no page errors.
//
// It planted a too-wide link at 1280 as a CONTROL. Without one, a clean run means nothing: it
// could equally be an audit that cannot fail. Keep it.
//
// What it caught on its first run: `repeat(auto-fit, minmax(300px, 1fr))` in five grids. A bare
// pixel minimum cannot shrink below itself, so at 320px the method list sat at exactly 320px --
// flush, nothing in hand -- and at a 22px root it ran 8px off the edge. Fixed as
// minmax(min(300px, 100%), 1fr).
//
// Run it:
//   . ~/.nvm/nvm.sh
//   NODE_PATH=~/lowveld-drive/node_modules node tools/audit_fits.js              # the live site
//   SITE="file://$PWD/index.html" NODE_PATH=~/lowveld-drive/node_modules node tools/audit_fits.js
// Playwright is not vendored here; it is borrowed from the game repo, which is why NODE_PATH is
// needed. Exit code is 1 if anything failed.
const { chromium } = require('playwright');
const URL = process.env.SITE || 'https://joelwpsage.github.io/wps-experiments/';
const AUDIT = () => {
  const vw = innerWidth;
  const vis = (e) => { const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden'; };
  const all = [...document.querySelectorAll('a, button, h1, h2, h3, li, p, figcaption, summary')].filter(vis);
  const nm = (e) => e.tagName + ' ' + (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  const scrollX = (e) => { for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX;
    if ((o === 'auto' || o === 'scroll') && a.scrollWidth > a.clientWidth + 1) return true; } return false; };
  const off = [], clip = [];
  for (const e of all) {
    const r = e.getBoundingClientRect();
    if ((r.right > vw + 1 || r.left < -1) && !scrollX(e)) off.push(nm(e) + ' [' + Math.round(r.left) + '..' + Math.round(r.right) + ']');
    const cs = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll' && e.clientWidth > 0 && e.children.length === 0)
      clip.push(nm(e) + ' needs ' + e.scrollWidth + ' got ' + e.clientWidth);
  }
  return { off, clip, docOverflow: Math.max(0, document.documentElement.scrollWidth - vw) };
};
(async () => {
  let pass = 0, fail = 0;
  const ok = (n, c, x) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); };
  const b = await chromium.launch({ args: ['--mute-audio'] });
  /* The site has no text-size setting of its own, but the browser does -- Chrome's "Very large"
     font setting raises the root from 16px, and that is the same axis that put the game's
     accelerator off the bottom of the screen. fs: the root size to force. */
  for (const cfg of [{w:320,h:568},{w:320,h:568,fs:22},{w:360,h:780},{w:375,h:812},{w:375,h:812,fs:22},
                     {w:414,h:896},{w:667,h:375},{w:667,h:375,fs:22},{w:768,h:1024},{w:1280,h:800},{w:1920,h:1080}]) {
    const p = await b.newPage({ viewport: { width: cfg.w, height: cfg.h } });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url().split('/').pop()); });
    await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForTimeout(1200);
    // scroll the whole page so lazy images load and sticky things settle
    await p.evaluate(async () => { const h = document.body.scrollHeight;
      for (let y = 0; y < h; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      window.scrollTo(0, 0); });
    if (cfg.fs) { await p.addStyleTag({ content: 'html{font-size:' + cfg.fs + 'px !important}' }); await p.waitForTimeout(500); }
    await p.waitForTimeout(600);
    const r = await p.evaluate(AUDIT);
    ok(cfg.w + 'x' + cfg.h + (cfg.fs ? ' root ' + cfg.fs + 'px' : '') + ': the page fits', !r.off.length && !r.clip.length && !r.docOverflow, (r.off.length||r.clip.length||r.docOverflow) ? r : undefined);
    ok(cfg.w + 'x' + cfg.h + (cfg.fs ? ' root ' + cfg.fs + 'px' : '') + ': no errors, no 404s', errs.length === 0, errs.slice(0, 3));
    /* The control, once: plant something too wide and the audit has to see it, or every PASS
       above is an audit that cannot fail. */
    if (cfg.w === 1280) {
      await p.evaluate(() => { const d = document.createElement('a');
        d.href = '#top'; d.textContent = 'planted overflow'; d.style.cssText = 'position:absolute;left:0;top:200px;width:' + (innerWidth + 300) + 'px;white-space:nowrap';
        document.body.appendChild(d); });
      await p.waitForTimeout(300);
      const c = await p.evaluate(AUDIT);
      ok('control: a planted too-wide link is seen', c.off.length > 0 || c.docOverflow > 0, { off: c.off.slice(0,2), docOverflow: c.docOverflow });
    }
    await p.close();
  }
  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  await b.close();
  process.exit(fail ? 1 : 0);
})();
