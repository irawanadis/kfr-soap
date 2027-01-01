/* node alat/uji.js : uji rumus, lalu alur lengkap di browser ukuran HP (perlu playwright). */
const A = require('assert'), fs = require('fs'), path = require('path'), http = require('http'), S = require('../soap.js');
const dekat = (a, b, e = .01) => A(Math.abs(a - b) < e, `${a} bukan ${b}`);
// dihitung tangan
A.deepEqual(S.umur('2000-03-15', '2026-03-14'), { th: 25, bl: 11 }); A.equal(S.umur('2027-01-01', '2026-01-01'), null);
A.deepEqual(S.imt('60,0', 160), { v: 23.4, k: 'berat lebih' }); A.equal(S.imt(30, 130, 9).k, '');
let r = S.enam({ d: 400, jk: 'L', th: 60, bb: 70, tb: 165 }); // Enright: 1249.05 - 301.2 - 123.2 - 309
dekat(r.pred, 515.65); dekat(r.lln, 362.65); dekat(r.vo2, 15.98); dekat(r.mets, 4.5657); dekat(r.ms, 1.1111); dekat(r.pc, 77.57); A.equal(r.cat[0][0], '');
r = S.enam({ d: 400, jk: 'P', th: 60, bb: 60, tb: 155 }); dekat(r.pred, 327.05 - 137.4 - 346.8 + 667);
r = S.enam({ d: 500, jk: 'P', th: 30, bb: 50, tb: 155, vo: 'nus' }); // 586.254+31.1-41.075-63.343+3.51 ; 26.5+.66+4.96-8.2-2.228-2.287
dekat(r.pred, 516.446); dekat(r.vo2, 19.405);
r = S.enam({ d: 280, s0: 96, s1: 86, lalu: 320 }); A.equal(r.pc, undefined); A.equal(r.cat.filter(c => c[0] === 'bad').length, 3);
A.equal(S.enam({ d: '' }), null);
A.equal(S.ringkas({ big: 'Baik', in: [['Usia (tahun)', '60'], ['Waktu (detik)', '14.3']] }, 'TUG'), 'TUG: Baik (Waktu 14,3 detik)');
A.equal(S.ringkas({ big: 'Risiko', in: [['1Nyeri dada?', 'Ya'], ['2Jatuh', 'Tidak'], ['EF <40%', 'ya'], ['Lingkar perut (cm, opsional)', '80'], ['CRP (mg/L), kosongkan bila tidak ada', '5']] }, 'X'), 'X: Risiko (Nyeri dada? Ya; EF <40%; Lingkar perut 80 cm; CRP 5 mg/L)');
A.equal(S.ringkas({ big: 'BASDAI = 5 · aktif', in: [] }, 'BASDAI'), 'BASDAI = 5, aktif'); A.equal(S.ringkas({ big: 'CDAI 9 → sedang' }, 'RA'), 'RA: CDAI 9: sedang');
A.equal(S.tanpaLabel('Diagnosis kerja : Stroke infark'), 'Stroke infark'); A.equal(S.tanpaLabel('Lab : Hb 12'), 'Hb 12'); A.equal(S.tanpaLabel('Obat pulang habis'), 'Obat pulang habis'); A.equal(S.tanggal('Semarang, 12-05-1961'), '1961-05-12'); A.equal(S.tanggal('3 Agustus 1970'), '1970-08-03'); A.equal(S.tanggal('31/02/1970'), '');
console.log('rumus: lulus');

const AKAR = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, s) => { const f = path.join(AKAR, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'text/plain' }); s.end(d); }); });
(async () => {
  const { chromium } = require('playwright'); await new Promise(k => srv.listen(0, k)); const U = `http://localhost:${srv.address().port}/`, foto = process.env.FOTO;
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'id-ID', permissions: ['clipboard-read', 'clipboard-write'], serviceWorkers: 'block' });
  const p = await c.newPage(), galat = []; p.on('pageerror', e => galat.push(e.message)); p.on('console', m => m.type() === 'error' && galat.push(m.text())); p.on('request', q => { if (!q.url().startsWith(U) && !/^(data|blob):/.test(q.url())) galat.push('keluar: ' + q.url()); }); p.on('dialog', d => d.accept());
  const potret = async n => foto && p.screenshot({ path: `${foto}/${n}.png`, fullPage: true }), isi = (k, v) => p.fill(`[data-b="${k}"]`, v), ke = h => p.goto(U + '#/' + h);
  const geser = async n => A(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'melebar: ' + n);
  await p.clock.install({ time: new Date('2026-12-01T09:00:00') }); await p.goto(U);
  for (const [k, v] of Object.entries({ nama: 'Pasien Uji', rm: '123', lahir: '1966-01-01', bb: '70', tb: '165', 'S.ku': 'Kelemahan separuh badan kanan' })) await isi(k, v);
  await p.selectOption('[data-b=jk]', 'L'); await p.fill('#kq', 'stroke'); await p.locator('[data-k]').first().click(); await geser('pasien'); await potret('1-pasien');
  // tanda vital dan hitung nadi
  await ke('periksa'); await isi('V.td', '120/80'); await isi('V.spo2', '97'); await p.click('[data-h="V.hr"]'); await p.click('#kt'); for (let i = 0; i < 38; i++) await p.click('#kt'); await p.clock.runFor(30500); A.equal(await p.textContent('#kt span'), 'Waktu habis'); await p.click('#lok'); A.equal(await p.inputValue('[data-b="V.hr"]'), '76'); await geser('periksa'); await potret('2-periksa');
  // 6MWT: bertahan saat dimuat ulang, berhenti sendiri di menit ke-6
  await ke('tes/sixmwt'); await isi('w6.lint', '20'); await p.click('#m6'); for (let i = 0; i < 10; i++) await p.click('#l6'); await p.clock.runFor(61000); A.match(await p.textContent('#k6'), /5 menit/); A.match(await p.textContent('#j6'), /^4:5/);
  await p.reload(); A.match(await p.textContent('#j6'), /^4:5/); for (let i = 0; i < 10; i++) await p.click('#l6'); await p.click('#is6'); A(await p.isDisabled('#sv6')); await potret('3-6mwt-jalan');
  await p.clock.runFor(300000); A.equal(await p.textContent('#j6'), '0:00'); await isi('w6.sisa', '5'); await isi('w6.s1', '92'); await isi('w6.b.hr', '110'); await isi('w6.hr1', '90'); A.match(await p.textContent('#h6'), /405 m/); await geser('6mwt'); await potret('4-6mwt-hasil'); await p.click('#sv6');
  // stopwatch mengisi TUG, hasil masuk SOAP
  await ke('tes/tug'); await p.locator('.tm').first().click(); await p.clock.runFor(14300); await p.locator('.tm').first().click(); await geser('tug'); await potret('5-tug'); await p.getByRole('button', { name: 'Masukkan ke SOAP' }).click();
  await ke('periksa'); A.equal(await p.locator('#hs textarea').count(), 2); await p.fill('#q', 'berg'); A(await p.locator('#ql a').count() > 0);
  // rencana
  await ke('rencana'); const t = p.locator('#k-t .kp').first(); await t.click(); A(await p.inputValue('[data-b="P.tujuan"]')); await t.click(); A.equal(await p.inputValue('[data-b="P.tujuan"]'), ''); await t.click();
  await p.locator('#k-m .kp').first().click(); await p.locator('#k-p .kp').first().click(); await p.locator('#k-e .kp').first().click(); await geser('rencana'); await potret('6-rencana');
  // SOAP
  await ke('soap'); await geser('soap'); await potret('7-soap'); await p.click('#semua'); const s = await p.evaluate(() => navigator.clipboard.readText()); if (foto) console.log('\n' + s + '\n');
  for (const x of [/Pasien Uji, RM 123, Laki-laki, 60 tahun/, /S:\nKeluhan utama: Kelemahan/, /O:\n/, /HR 76 x\/menit/, /Jarak 405 m \(79% dari prediksi 516 m, Enright\)/, /Timed Up|TUG/, /A:\n/, /P:\nTujuan:\n- /, /Program KFR:\n- Latihan jalan/]) A.match(s, x); A(!/undefined|NaN|null|\[object/.test(s), 'teks rusak');
  await p.fill('[data-t=A]', 'diedit'); await ke('rencana'); await isi('A.medis', 'baru'); await ke('soap'); A.equal(await p.inputValue('[data-t=A]'), 'diedit'); await p.click('[data-u=A]'); A.match(await p.inputValue('[data-t=A]'), /baru/);
  // rekap: dua pasien, dikelompokkan per SPV
  await ke('pasien'); await p.selectOption('[data-b=spv]', 'dr. EA'); await isi('dxk', 'Stroke infark'); await p.click('#baru'); A.equal(await p.inputValue('[data-b=spv]'), ''); await isi('nama', 'Pasien Dua'); await p.selectOption('[data-b=spv]', 'dr. SWD'); await geser('spv'); await potret('8-pasien-spv');
  await ke('rekap'); await geser('rekap'); await potret('9-rekap'); A.deepEqual(await p.locator('.spv').allTextContents(), ['dr. SWD', 'dr. EA']); await p.click('#srk'); const k = await p.evaluate(() => navigator.clipboard.readText()); if (foto) console.log('\n' + k + '\n');
  for (const x of [/1\. Pasien Uji, laki-laki, 60 tahun, RM 123/, /Dikonsulkan dengan: Stroke infark\./, /- Uji jalan 6 menit \(6MWT\): Jarak 405 m/, /Program: Latihan jalan/]) A.match(k, x); A(!/undefined|NaN|null|false|\.\./.test(k), 'resume rusak');
  await p.click('[data-sp="dr. EA"]'); A.equal(await p.locator('.rkp').count(), 1); await p.click('[data-bk]'); A.match(await p.textContent('#kpl'), /SPV KFR dr\. EA/); A.match(await p.inputValue('[data-t=A]'), /^Diagnosis pengonsul: Stroke infark/);
  // data hilang 7 hari setelah perubahan terakhir
  await p.clock.runFor(1000); await p.evaluate(() => { const d = JSON.parse(localStorage['kfr-soap-1']); d.px.find(x => x.nama === 'Pasien Uji').at -= 7.1 * 864e5; d.px.find(x => x.nama === 'Pasien Dua').at -= 6 * 864e5; localStorage['kfr-soap-1'] = JSON.stringify(d); }); await p.reload(); A(!(await p.evaluate(() => localStorage['kfr-soap-1'])).includes('Pasien Uji'), 'data lama tidak terhapus'); A((await p.evaluate(() => localStorage['kfr-soap-1'])).includes('Pasien Dua'), 'data 6 hari ikut terhapus');
  A.deepEqual(galat, []); console.log('alur HP: lulus'); await c.close();
  // foto: teks dibaca di perangkat, dipilih, lalu masuk ke isian
  const fc = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'id-ID', serviceWorkers: 'block' }), fp = await fc.newPage(), keluar = []; fp.on('request', q => { if (!q.url().startsWith(U) && !/^(data|blob):/.test(q.url())) keluar.push(q.url()); }); fp.on('pageerror', e => keluar.push(e.message));
  const gb = await fc.newPage(); await gb.setViewportSize({ width: 1100, height: 420 }); await gb.setContent('<body style="background:#eee;font:30px/1.8 sans-serif;padding:30px">Tanggal Lahir : 12-05-1961<br>Diagnosis kerja : Stroke infark hemisfer kiri<br>Hipertensi stage II<br>Terapi : Aspirin 1x80 mg'); const jpg = await gb.screenshot({ type: 'jpeg', quality: 80 });
  await fp.goto(U); await fp.click('#foto summary'); await fp.setInputFiles('#fg', { name: 'a.jpg', mimeType: 'image/jpeg', buffer: jpg }); await fp.waitForSelector('[data-l]', { timeout: 60000 });
  await fp.getByRole('button', { name: /Stroke infark/ }).click(); await fp.getByRole('button', { name: /Hipertensi/ }).click(); await fp.click('[data-t2=dxk]'); A.equal(await fp.inputValue('[data-b=dxk]'), 'Stroke infark hemisfer kiri, Hipertensi stage II');
  await fp.getByRole('button', { name: /Lahir/ }).click(); await fp.click('[data-t2=lahir]'); A.equal(await fp.inputValue('[data-b=lahir]'), '1961-05-12'); A(await fp.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'foto melebar'); if (foto) await fp.screenshot({ path: foto + '/10-foto.png' });
  A.deepEqual(keluar, []); await fc.close(); console.log('foto: lulus');
  // luar jaringan
  const o = await b.newContext(), q = await o.newPage(); await q.goto(U); await q.evaluate(() => navigator.serviceWorker.ready); await q.waitForFunction(async () => (await (await caches.open('kfr-soap-v1')).keys()).length >= 14); srv.closeAllConnections(); await new Promise(k => srv.close(k)); await q.reload(); A.match(await q.textContent('h1'), /Data pasien/); console.log('luar jaringan: lulus'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
