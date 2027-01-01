/* node alat/uji-simulator.js : uji aturan nilai, lalu mainkan semua kasus di browser ukuran HP (perlu playwright). */
const A = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), SOAP = require('../soap.js'), SIM = require('../simulator/kasus.js');
const AKAR = path.join(__dirname, '..'), DATA = new Function(fs.readFileSync(path.join(AKAR, 'data.js'), 'utf8') + ';return DATA')();
const benarnya = m => ({ tug: m.T, sm: 6 / m.v, cst: m.n, gon: m.a, '6m': { lap: 14, benar: 14, t: m.t88 + 6, spo2: 87 } })[m.j];
const no = (a, c) => a.map((x, i) => c(x) ? i : -1).filter(i => i >= 0);
function sempurna(k) {
  const s = SIM.baru(); s.tanya = no(k.tanya, t => t[3]); s.sisa -= s.tanya.reduce((a, i) => a + k.tanya[i][2], 0);
  for (const e of k.periksa.filter(e => e.w)) { const h = e.main ? SIM.ukur(k, e, benarnya(e.main), SOAP) : e; s.per[e.id] = { benar: true, mutu: h.mutu, t: h.t, y: h.y }; s.sisa -= e.m; }
  s.mas = no(k.masalah, m => m[1]); s.put = k.darurat ? 'rujuk' : 'lanjut'; s.prog = no(k.program, x => x[1] === 'ya'); return s;
}
for (const k of SIM.KASUS) {
  const kond = DATA.kond.find(x => x.id === k.kond); A(kond, k.id);
  // program yang dinilai tepat harus ada di data tatalaksana dan cocok dengan fasenya, kecuali tindakan gawat darurat
  if (!k.darurat) k.program.filter(x => x[1] === 'ya').forEach(([n]) => { const v = kond.iv.find(y => y.n === n); A(v && (!v.p.length || v.p.includes(k.f)), `${k.id}: ${n}`); });
  for (const e of k.periksa) { A(e.main || (e.op[e.ok] && e.t && e.y), `${k.id}/${e.id}`); if (e.main) { const h = SIM.ukur(k, e, benarnya(e.main), SOAP); A(h.mutu > .99 && h.op[h.ok], `${k.id}/${e.id} ${h.mutu}`); } }
  k.program.filter(x => x[1] !== 'ya').forEach(x => A(x[2], x[0]));
  const s = sempurna(k); A(s.sisa >= 0, `${k.id} butuh waktu lebih dari jatah`); const n = SIM.nilai(k, s); A.equal(n.total, 100, k.id); A.equal(n.lewat.length, 0);
  const g = SOAP.susun(SIM.pasien(k, s, kond)), teks = Object.values(g).join('\n'); A(!/undefined|NaN|null|\[object/.test(teks), teks); for (const b of 'SOAP') A(g[b], k.id + b);
  A.equal(SIM.nilai(k, SIM.baru()).total, 0);
  const b = sempurna(k); b.prog.push(k.program.findIndex(x => x[1] === 'bahaya')); A(SIM.nilai(k, b).total <= 69, 'bahaya harus membatasi nilai');
}
const gawat = SIM.KASUS.find(k => k.darurat), lolos = sempurna(gawat); lolos.put = 'lanjut'; A.equal(SIM.nilai(gawat, lolos).total, 40);
const jalan = SIM.KASUS.find(k => k.id === 'ppok'), e6 = jalan.periksa.find(e => e.id === '6m'); A(SIM.ukur(jalan, e6, { lap: 18, benar: 18, t: e6.main.t88 + 75, spo2: 84 }, SOAP).mutu < .6, 'terlambat berhenti harus turun nilai');
console.log('aturan nilai: lulus');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, s) => { const f = path.join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
(async () => {
  const { chromium } = require('playwright'); await new Promise(r => srv.listen(0, r)); const U = `http://localhost:${srv.address().port}/`, foto = process.env.FOTO;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const main = async k => {
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, locale: 'id-ID', serviceWorkers: 'block' }), p = await c.newPage(), galat = [];
    p.on('pageerror', e => galat.push(e.message)); p.on('console', m => m.type() === 'error' && galat.push(m.text())); p.on('request', q => { if (!q.url().startsWith(U) && !/^(data|blob):/.test(q.url())) galat.push('keluar: ' + q.url()); });
    const tekan = () => p.locator('#aksi').dispatchEvent('pointerdown'), maju = ms => p.clock.fastForward(Math.round(ms));
    await p.clock.install({ time: new Date('2026-12-01T09:00:00') }); await p.goto(U + 'simulator/'); await p.evaluate(() => localStorage['kfr-soap-1'] = '{"px":[]}');
    await p.locator(`[data-k="${SIM.KASUS.indexOf(k)}"]`).click(); for (const i of no(k.tanya, t => t[3])) await p.click(`[data-i="${i}"]`); await p.click('#lanjut');
    for (const e of k.periksa.filter(e => e.w)) {
      await p.click(`[data-e="${k.periksa.indexOf(e)}"]`); const m = e.main;
      if (m) {
        if (m.j === 'gon') { await p.locator('#gs').fill(String(m.a)); await p.click('#catat'); }
        else { await tekan();
          if (m.j === 'tug') { await maju(m.T * 1000); await tekan(); } if (m.j === 'sm') { await maju(2.3 / m.v * 1000); await tekan(); await maju(6 / m.v * 1000); await tekan(); }
          if (m.j === 'cst') { for (let i = 0; i < m.n; i++) await tekan(); await maju(30100); } if (m.j === '6m') { for (let i = 0; i < 14; i++) await tekan(); await maju((m.t88 + 6) / 6 * 1000); await p.waitForFunction(() => /SpO2 8[67]/.test(document.querySelector('#hud').textContent)); if (foto) await p.screenshot({ path: `${foto}/sim-6m.png` }); await p.click('#henti'); } }
        await p.waitForSelector('[data-o]'); const jwb = { tug: 1, sm: 1, cst: 0, gon: 1, '6m': 1 }[m.j]; await p.click(`[data-o="${jwb}"]`);
      } else await p.click(`[data-o="${e.ok}"]`);
      A.match(await p.textContent('.hsil .benar'), /Tepat/); await p.click('#balik');
    }
    await p.click('#lanjut'); for (const i of no(k.masalah, x => x[1])) await p.click(`[data-p="${i}"]`); A(await p.isDisabled('#lanjut')); await p.click(`[data-v="${k.darurat ? 'rujuk' : 'lanjut'}"]`); await p.click('#lanjut');
    for (const i of no(k.program, x => x[1] === 'ya')) await p.click(`[data-p="${i}"]`); await p.click('#lanjut');
    const n = +(await p.textContent('.nilai b')); A(n >= 97, `${k.id}: ${n}`); A(!/undefined|NaN/.test(await p.textContent('#panel')), k.id); A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector('#panel').scrollWidth <= document.querySelector('#panel').clientWidth), 'melebar');
    if (foto) { await p.screenshot({ path: `${foto}/sim-${k.id}.png` }); fs.writeFileSync(`${foto}/sim-${k.id}.txt`, await p.inputValue('textarea')); }
    A.equal(await p.evaluate(() => localStorage['kfr-soap-1']), '{"px":[]}', 'data pasien asli tidak boleh tersentuh'); await p.click('#lain'); A.match(await p.textContent('#panel'), new RegExp('Nilai terbaik ' + n)); A.deepEqual(galat, []); await c.close();
  };
  for (let i = 0; i < SIM.KASUS.length; i += 2) await Promise.all(SIM.KASUS.slice(i, i + 2).map(main));
  // tanpa 3D: kasus tetap bisa dikerjakan. Tautan dari aplikasi utama.
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }), p = await c.newPage(); await p.route('**/adegan.js', r => r.abort()); await p.goto(U); await p.click('a[href="simulator/"]');
  await p.click('[data-k="4"]'); await p.click('[data-l="1"]'); await p.getByRole('button', { name: /Timed Up/ }).click(); A.match(await p.textContent('.hsil'), /17,4 detik/); await c.close();
  console.log('semua kasus di HP: lulus'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
