const { chromium } = require('playwright');
const fs = require('fs');
const BASE = 'http://localhost:8765/index.html';
const res = [];
const ok = (id, name, pass, detail) => { res.push({ id, name, pass: !!pass, detail: detail || '' }); console.log((pass ? 'PASS ' : 'FAIL ') + id + ' ' + name + (detail ? ' :: ' + detail : '')); };
const T = async (p, sel) => (await p.innerText(sel || '#phone .screen'));
const logTxt = async (p) => p.evaluate(() => { const l = document.querySelector('.log'); return l ? l.innerText : ''; });

(async () => {
  const browser = await chromium.launch();
  const errs = [];
  // ================= DESKTOP (console visible) =================
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: 'allow' });
  const reqs = []; ctx.on('request', r => reqs.push(r.url()));
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(String(e))); p.on('dialog', d => { errs.push('DIALOG ' + d.message()); d.dismiss(); });
  await p.goto(BASE); await p.waitForLoadState('networkidle');

  const third = reqs.filter(u => !u.startsWith('http://localhost:8765'));
  ok('K08a', 'no third-party request on first load (D-028)', third.length === 0, third.length ? third.join(',') : '0 external requests');
  const fontReq = reqs.filter(u => /prompt-.*woff2/.test(u));
  const fontOk = await p.evaluate(() => document.fonts.check('16px Prompt'));
  ok('K08b', 'self-hosted Prompt font requested and applied', fontReq.length > 0 && fontOk, fontReq.length + ' woff2 requests, document.fonts.check=' + fontOk);

  await p.click('[data-act="lang"][data-v="en"]'); const l1 = await p.evaluate(() => document.documentElement.lang);
  await p.click('[data-act="lang"][data-v="th"]'); const l2 = await p.evaluate(() => document.documentElement.lang);
  ok('K20a', 'html lang follows language toggle', l1 === 'en' && l2 === 'th', l1 + '/' + l2);

  // ---- organizer: create, start early so some friends are late joiners
  await p.click('[data-act="kcreate"]');
  await p.waitForTimeout(1100);
  const s1 = await T(p);
  ok('K24a', 'organizer sees counts, never friend names or who is silent (D-027)', !/(^|[\s·])(มิ้นท์|ต้น|เบส|ฟ้า|อ้อม)([\s·]|$)/m.test(s1) && /ตอบแล้ว/.test(s1) && /เฉพาะจำนวน/.test(s1), '');
  await p.click('[data-act="kstart"]');
  await p.waitForTimeout(4600);
  const s2 = await T(p);
  ok('K05a', 'late joiners vote from the locked list and a notice says so (D-025)', /เข้าร่วมหลังเริ่มโหวต/.test(s2), (s2.match(/มี \d+ คนเข้าร่วมหลังเริ่มโหวต/) || [''])[0]);
  ok('K05b', 'fit label keeps a fixed denominator', /ตรงใจ \d+ จาก \d+ คนที่ตอบตอนเริ่ม/.test(s2), (s2.match(/ตรงใจ \d+ จาก \d+ คนที่ตอบตอนเริ่ม/) || [''])[0]);
  const lg = await logTxt(p);
  ok('K12a', 'late voters flagged in event log (late_joiner:true) and all events carry group_id', /late_joiner":true/.test(lg), '');
  const noGid = lg.split('\n').filter(l => /group_/.test(l) && !/group_id|group_cta|group_participant/.test(l));
  ok('K12b', 'every group_* event in the log has group_id', noGid.length === 0, noGid.slice(0, 3).join(' // '));

  // names / aria
  const names = await p.$$eval('#phone [data-act="kvote"]', a => a.map(x => x.getAttribute('aria-label')));
  ok('K20b', 'vote buttons have unique accessible names', new Set(names).size === names.length && names.length >= 3, names.slice(0, 2).join(' | '));
  await (await p.$$('#phone [data-act="kvote"]'))[0].click();
  await (await p.$$('#phone [data-act="kvote"]'))[1].click();
  let st = await p.$$eval('#phone [data-act="kvote"]', a => a.map(x => x.getAttribute('aria-pressed')));
  ok('K01a', 'organizer can change vote until close', st[0] === 'false' && st[1] === 'true', st.join(','));
  await p.click('#phone [data-act="kunsure"]');
  st = await p.$$eval('#phone [data-act="kvote"]', a => a.map(x => x.getAttribute('aria-pressed')));
  ok('K01b', '"not sure" clears the vote and counts as abstain', st.every(x => x === 'false') && /ยังไม่แน่ใจ \(งดออกเสียง\)/.test(await T(p)), '');

  // cancel confirmation (K16)
  await p.click('#phone [data-act="kreset"]');
  ok('K16a', 'cancel asks for confirmation first', (await T(p)).includes('ยกเลิกนัดนี้?') && !!(await p.$('#phone [role="alertdialog"]')), '');
  await p.click('#phone [data-act="kkeep"]');
  ok('K16b', 'keep going returns to the vote', (await T(p)).includes('โหวตร้านที่อยากไป'), '');

  // D2: below quorum at deadline must not close, even after a later second vote
  await (await p.$$('#phone [data-act="kunsure"]'))[0].click(); // organizer abstains; friends may have voted already
  // make sure fewer than 2 voices: start a fresh group with only organizer vote
  await p.click('#phone [data-act="kreset"]'); await p.click('#phone [data-act="kreset"]');
  await p.click('#phone [data-act="kcreate"]'); await p.waitForTimeout(800);
  await p.click('#phone [data-act="kstart"]'); // Mint joined, Ton etc. late; friends vote ~1.2s-3s later
  await p.click('#phone [data-act="kunsure"]');
  await p.click('[data-act="skipvote"]');
  await p.waitForTimeout(300);
  let t3 = await T(p);
  const voicesNow = await p.evaluate(() => (document.body.innerText.match(/โหวตแล้ว (\d+) จาก/) || [])[1]);
  console.log('voices at deadline:', voicesNow);
  const warned = /กลุ่มจะไม่ปิดเอง/.test(t3);
  if (warned) {
    ok('K05c', 'below 2 voices at deadline: warning, no auto-close (D-025)', true, 'voices=' + voicesNow);
    await p.waitForTimeout(3500); // more friends vote
    t3 = await T(p);
    ok('K05d', 'later votes do NOT trigger auto-close after the warning', /โหวตร้านที่อยากไป/.test(t3), 'still on voting screen');
    await p.click('#phone [data-act="kext"]');
    ok('K06a', 'extend +5 min clears the warning', !/กลุ่มจะไม่ปิดเอง/.test(await T(p)), '');
  } else {
    ok('K05c', 'below 2 voices at deadline: warning, no auto-close (D-025)', false, 'friends voted before deadline; voices=' + voicesNow + ' (test setup, retried below)');
  }
  await p.click('#phone [data-act="kreset"]'); await p.click('#phone [data-act="kreset"]');

  // ---- tie -> choose+confirm in one tap; share; map
  await p.click('#phone [data-act="kcreate"]'); await p.waitForTimeout(4200);
  await p.click('#phone [data-act="kstart"]'); await p.waitForTimeout(5200);
  const vb = await p.$$('#phone [data-act="kvote"]'); await vb[vb.length - 1].click();
  await p.click('#phone [data-act="kclose"]');
  let sc = await T(p);
  let tiedNow = /คะแนนเท่ากัน/.test(sc);
  if (!tiedNow) { console.log('no tie from votes; text:', sc.slice(0, 120)); }
  if (tiedNow) {
    await (await p.$$('#phone [data-act="kpick"]'))[0].click();
    sc = await T(p);
    ok('K17', 'tie: choose-and-confirm in one tap lands on the confirmed result', /ทั้งกลุ่มได้ร้านแล้ว/.test(sc), '');
  } else {
    // winner path
    ok('K17', 'tie path reachable in this run', false, 'a winner emerged instead of a tie; see note');
    await p.click('#phone [data-act="kconfirm"]');
  }
  await p.evaluate(() => { window.__shared = null; navigator.share = function (d) { window.__shared = d; return Promise.resolve(); }; });
  await p.click('#phone [data-act="kcopy2"]'); await p.waitForTimeout(200);
  const sh = await p.evaluate(() => window.__shared);
  ok('K03a', 'result share uses Web Share with place, area, walk time, map link and group link', !!sh && /google\.com\/maps/.test(sh.text) && /kinnai\.example\/k\//.test(sh.text) && /→/.test(sh.text) && /นาที/.test(sh.text), sh ? sh.text.replace(/\n/g, ' | ') : 'no share');
  const mh = await p.$eval('#phone [data-act="kmap"]', a => a.href);
  ok('K03b', 'map link targets the winning place name, not a generic cuisine search', /query=/.test(mh) && !/restaurant/i.test(decodeURIComponent(mh)), decodeURIComponent(mh).slice(-50));
  const lg2 = await logTxt(p);
  ok('K03c', 'map_opened/result_shared carry decision_id', /decision_id/.test(lg2.split('\n').filter(l => /group_result_shared/.test(l))[0] || ''), '');
  const order = await p.$$eval('#phone [data-act="offerauth"]', a => a.map(x => x.dataset.v));
  ok('K22a', 'sign-in button order follows platform (non-iOS: Google first)', order[0] === 'google', order.join(','));

  // ---- participant view
  await p.click('[data-act="tab"][data-v="kampai"]');
  await p.click('#phone [data-act="kreset"]');
  await p.click('.console [data-act="povstart"]');
  const pv0 = await T(p);
  ok('K24b', 'participant view has no nickname field (D-027)', !(await p.$('#pnick')) && /ไม่เห็นชื่อของคุณ/.test(pv0), '');
  ok('K02a', 'participant sees a live, ticking countdown (not fixed text)', await (async () => { const a = await p.innerText('#cdP'); await p.waitForTimeout(1300); const b = await p.innerText('#cdP'); return a !== b; })(), '');
  await p.click('#phone [data-act="pjoin"]');
  await (await p.$$('#phone [data-act="pvote"]'))[0].click();
  await (await p.$$('#phone [data-act="pvote"]'))[1].click();
  st = await p.$$eval('#phone [data-act="pvote"]', a => a.map(x => x.getAttribute('aria-pressed')));
  ok('K01c', 'participant can change vote after voting; stays on vote screen', st[0] === 'false' && st[1] === 'true' && /เปลี่ยนได้จนกว่าผู้จัดปิดโหวต/.test(await T(p)), st.join(','));
  await p.click('#phone [data-act="punsure"]');
  ok('K01d', 'participant "not sure" counts as abstain', /ยังไม่แน่ใจ.*งดออกเสียง|งดออกเสียง/.test(await T(p)), '');
  await (await p.$$('#phone [data-act="pvote"]'))[0].click();
  // persisted membership across reload (K22)
  await p.reload(); await p.waitForLoadState('networkidle');
  await p.click('.console [data-act="povstart"]');
  const back = await T(p);
  ok('K22b', 'reopening the link resumes the same participant (vote kept)', /คุณโหวตร้านนี้/.test(back) && !/เข้าร่วม$/m.test(back.split('\n')[0] || ''), back.split('\n').slice(0, 3).join(' / '));
  await p.click('.console [data-act="pclose"]');
  const rs = await T(p);
  ok('K02b', 'result appears when organizer closes (no fixed "organizer chose" text without a tie)', /กลุ่มได้ร้านแล้ว/.test(rs), '');
  const lg3 = await logTxt(p);
  ok('K12c', 'participant side never emits group_decision_confirmed (uses group_result_viewed)', !/group_decision_confirmed.*g_pov/.test(lg3) && /group_result_viewed/.test(lg3), '');
  ok('K12d', 'participant events carry member_pseudo_id, is_existing_kinnai_user at open', /group_link_opened.*is_existing_kinnai_user/.test(lg3), '');
  await p.evaluate(() => { window.__shared = null; navigator.share = function (d) { window.__shared = d; return Promise.resolve(); }; });
  await p.click('#phone [data-act="pshare"]'); await p.waitForTimeout(200);
  const ps = await p.evaluate(() => window.__shared);
  ok('K03d', 'participant share sends the RESULT text (not the invite link only)', !!ps && /→/.test(ps.text) && /google\.com\/maps/.test(ps.text), ps ? ps.text.replace(/\n/g, ' | ').slice(0, 140) : 'no share');
  await p.click('#phone [data-act="pcta"]');
  await p.click('#phone [data-act="kcreate"]'); await p.waitForTimeout(300);
  await p.click('#phone [data-act="kreset"]'); await p.click('#phone [data-act="kreset"]');
  await p.click('#phone [data-act="kcreate"]'); await p.waitForTimeout(300);
  const kp = await p.innerText('.console .ktab:nth-of-type(1)');
  console.log('K panel counts:', kp.replace(/\n/g, ' '));
  ok('K12e', 'K panel: repeat organizer is not double-counted as new organizer', /\b1\s+ผู้จัดใหม่/.test(kp.replace(/\n/g, ' ')), kp.replace(/\n/g, ' '));

  // ---- service worker: 404 must not overwrite the cached shell (K15)
  const sw = await ctx.newPage();
  await sw.goto(BASE); await sw.waitForLoadState('networkidle'); await sw.waitForTimeout(1200);
  const ctl = await sw.evaluate(() => !!navigator.serviceWorker.controller);
  ok('K15a', 'service worker controls the page', ctl, '');
  const r404 = await sw.goto('http://localhost:8765/definitely-missing-page').catch(e => null);
  console.log('404 status', r404 && r404.status());
  await sw.waitForTimeout(500);
  await ctx.setOffline(true);
  await sw.goto(BASE).catch(() => { });
  const offTxt = await sw.evaluate(() => document.body ? document.body.innerText.slice(0, 80) : '');
  ok('K15b', 'after a 404 navigation, offline reload still shows the app (not "Error 404")', /KinNai/.test(offTxt) && !/404/.test(offTxt), offTxt.replace(/\n/g, ' '));
  await ctx.setOffline(false);
  const cacheKeys = await sw.evaluate(async () => (await caches.keys()).join(','));
  ok('K15c', 'cache version bumped and fonts precached', /kinnai-shell-v3/.test(cacheKeys) && await sw.evaluate(async () => !!(await caches.match('fonts/prompt-thai-400-normal.woff2'))), cacheKeys);
  await ctx.close();

  // ================= MOBILE (appmode) =================
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const m = await mctx.newPage(); m.on('pageerror', e => errs.push('m:' + e)); m.on('dialog', d => { errs.push('DIALOG ' + d.message()); d.dismiss(); });
  await m.goto(BASE); await m.waitForLoadState('networkidle');
  const small = await m.evaluate(() => { const out = []; document.querySelectorAll('#phone button, #phone a.btn, #phone input').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && (r.height < 43.5 || r.width < 43.5)) out.push((e.dataset.act || e.tagName) + ':' + Math.round(r.width) + 'x' + Math.round(r.height)); }); return out; });
  ok('K20c', 'all interactive targets >= 44px (Kampai create screen, 390px)', small.length === 0, small.slice(0, 8).join(' '));
  const cr = await m.evaluate(() => { const b = document.querySelector('#phone .btn:not(.ghost):not(.dark)'); const cs = getComputedStyle(b); const f = s => s.match(/\d+/g).slice(0, 3).map(Number).map(c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }); const L = a => .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; const a = L(f(cs.color)), b2 = L(f(cs.backgroundColor)); return ((Math.max(a, b2) + .05) / (Math.min(a, b2) + .05)).toFixed(2); });
  ok('K20d', 'primary button text contrast >= 4.5:1', parseFloat(cr) >= 4.5, cr + ':1');
  await m.click('[data-act="kcreate"]'); await m.waitForTimeout(900);
  await m.click('[data-act="kstart"]'); await m.waitForTimeout(2500);
  const overflowX = await m.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
  ok('K20e', 'no horizontal overflow on the vote screen at 390px', !overflowX, '');
  // last vote button reachable by scrolling the screen container
  const reach = await m.evaluate(() => { const sc = document.querySelector('#phone .screen'); sc.scrollTop = sc.scrollHeight; const btns = [...document.querySelectorAll('#phone [data-act="kvote"]')]; const last = btns[btns.length - 1]; const r = last.getBoundingClientRect(), cta = document.querySelector('#phone .cta').getBoundingClientRect(); return { lastBottom: Math.round(r.bottom), ctaTop: Math.round(cta.top) }; });
  ok('K20f', 'last vote button is not covered by the sticky bar after scrolling to end', reach.lastBottom <= reach.ctaTop + 1, JSON.stringify(reach));
  await mctx.close();
  await browser.close();
  console.log('page errors/dialogs:', errs.length ? errs.join(' | ') : 'none');
  ok('ERR', 'no JS errors or dialogs during the run', errs.length === 0, errs.join(' | '));
  fs.writeFileSync('/home/user/kinnai/docs/uat/round3/results.json', JSON.stringify(res, null, 1));
  const f = res.filter(r => !r.pass).length;
  console.log('\nSUMMARY: ' + (res.length - f) + ' pass / ' + f + ' fail of ' + res.length);
})().catch(e => { console.error('SCRIPT ERROR', e); process.exit(1); });
