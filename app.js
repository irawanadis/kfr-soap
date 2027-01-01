(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const { f, angka, isi } = SOAP, app = $('#app');
const KUNCI = 'kfr-soap-1', SIMPAN_HARI = 7;
const SPV = ['dr. SWD', 'dr. EA', 'dr. RT', 'dr. RH', 'dr. NM', 'dr. RDH', 'dr. THA', 'dr. DHIK', 'dr. Intan'];
const hariIni = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const kosong = () => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), nama: '', rm: '', lahir: '', usia: '', jk: '', bb: '', tb: '', ruang: '', dpjp: '', spv: '', dxk: '', tgl: hariIni(),
  S: {}, V: {}, O: {}, A: {}, P: {}, res: [], kond: '', fase: '', w6: null, ed: {} });

/* ---------- penyimpanan: hanya di perangkat ini, dihapus 7 hari setelah terakhir diubah */
let D = { cur: '', px: [], set: {} };
try { const s = JSON.parse(localStorage.getItem(KUNCI) || 'null'); if (s && Array.isArray(s.px)) D = { cur: s.cur, px: s.px.filter(p => p && Array.isArray(p.res)).map(p => ({ ...kosong(), ...p })), set: s.set || {} }; } catch (e) { /* data rusak: mulai kosong */ }
const buang = () => { const n = D.px.length; D.px = D.px.filter(p => Date.now() - p.at < SIMPAN_HARI * 864e5); return n !== D.px.length; };
let tt, pernahGagal = false;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
function tulis() { try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch (e) { if (!pernahGagal) toast('Penyimpanan browser diblokir atau penuh. Jangan tutup halaman sebelum SOAP disalin.'); pernahGagal = true; } }
buang(); if (!D.px.length) D.px.push(kosong()); if (!D.px.some(p => p.id === D.cur)) D.cur = D.px[0].id; tulis();
const P = () => D.px.find(p => p.id === D.cur);
const simpan = () => { P().at = Date.now(); tulis(); };
const ambil = (o, k) => k.split('.').reduce((a, b) => a?.[b], o);
const taruh = (o, k, v) => { const a = k.split('.'), z = a.pop(); a.reduce((x, b) => x[b] = x[b] || {}, o)[z] = v; };
const kond = () => DATA.kond.find(k => k.id === P().kond);
const usia = () => SOAP.usia(P());

/* ---------- komponen isian */
const IK = { pasien: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>', periksa: '<circle cx="12" cy="14" r="7"/><path d="M12 14V10M9.500 3h5M12 3v4"/>', rencana: '<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>', rekap: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.800 2.800-6 6.500-6s6.500 2.200 6.500 6M17 7h4.500M17 11h4.500M18.500 15h3"/>', soap: '<path d="M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6"/>', tema: '<path d="M12 4a8 8 0 1 0 8 8 6.500 6.500 0 0 1-8-8z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ik = n => `<svg viewBox="0 0 24 24" class="ik" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IK[n]}</svg>`;
const teks = (k, l, o = {}) => `<label class="fl ${o.w || ''}">${l}<input class="txt" data-b="${k}" type="${o.t || 'text'}" ${o.m ? `inputmode="${o.m}"` : ''} ${o.ph ? `placeholder="${o.ph}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="off" value="${esc(ambil(P(), k) ?? '')}"></label>`;
const angkaF = (k, l, o = {}) => teks(k, l, { m: 'decimal', max: 7, ...o });
const area = (k, l, o = {}) => `<div class="fl blk ${o.w || ''}"><label for="b-${k}">${l}</label>${o.n ? `<button type="button" class="nrm" data-n="${k}" data-v="${esc(o.n)}">Normal</button>` : ''}<textarea class="txt" id="b-${k}" data-b="${k}" rows="${o.r || 2}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}>${esc(ambil(P(), k) ?? '')}</textarea></div>`;
const pilih = (k, l, a, o = {}) => `<label class="fl ${o.w || ''}">${l}<select class="fsel" data-b="${k}"><option value="">Pilih</option>${a.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}" ${String(ambil(P(), k) ?? '') === v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select></label>`;
const tinggi = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
function ikat(r, cb) {
  $$('textarea', r).forEach(tinggi);
  $$('[data-b]', r).forEach(i => i.addEventListener('input', () => { taruh(P(), i.dataset.b, i.value); simpan(); if (i.tagName === 'TEXTAREA') tinggi(i); cb && cb(i.dataset.b); }));
  $$('[data-n]', r).forEach(b => b.onclick = () => { const t = $(`[data-b="${b.dataset.n}"]`, r); if (t.value.trim() && t.value !== b.dataset.v && !confirm('Ganti isian ini dengan kalimat normal?')) return; t.value = b.dataset.v; t.dispatchEvent(new Event('input')); });
}
/* keping saran: satu ketukan menambah baris, ketukan kedua menghapusnya */
function keping(r, a) {
  const ada = (k, t) => isi(ambil(P(), k)).split('\n').map(x => x.trim()).includes(t);
  r.innerHTML = a.map((x, i) => `<button type="button" class="kp" data-i="${i}" aria-pressed="${ada(x.k, x.t)}"><b>${esc(x.j || x.t)}</b>${x.s ? `<small>${esc(x.s)}</small>` : ''}</button>`).join('');
  $$('.kp', r).forEach(b => b.onclick = () => {
    const x = a[+b.dataset.i], on = b.getAttribute('aria-pressed') === 'true';
    for (const [k, t] of [[x.k, x.t], ...(x.lagi ? [x.lagi] : [])]) {
      let l = isi(ambil(P(), k)).split('\n').filter(q => q.trim());
      if (on) l = l.filter(q => q.trim() !== t); else if (!l.some(q => q.trim() === t)) l.push(t);
      taruh(P(), k, l.join('\n')); const e = $(`[data-b="${k}"]`); if (e) { e.value = l.join('\n'); tinggi(e); }
    }
    simpan(); b.setAttribute('aria-pressed', !on);
  });
}
const pita = (h, p = '') => `<div class="band"><h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const siapa = () => { const p = P(), u = usia(); return [isi(p.nama) || 'Pasien tanpa nama', u != null && `${u} tahun`, kond()?.n].filter(Boolean).map(esc).join(', '); };
const maju = (h, t) => `<div class="maju"><a class="btn" href="#/${h}">${t}</a></div>`;

/* ---------- 1. pasien */
function hPasien() {
  const p = P();
  app.innerHTML = `${pita('Data pasien', `Tersimpan di perangkat ini saja dan terhapus otomatis ${SIMPAN_HARI} hari setelah terakhir diubah.`)}
  <section class="sheet"><div class="pxs">${D.px.map(q => `<button type="button" class="chip" data-px="${q.id}" aria-pressed="${q.id === D.cur}">${esc(isi(q.nama) || 'Tanpa nama')}</button>`).join('')}<button type="button" class="chip baru" id="baru">+ Pasien baru</button></div></section>
  <section class="sheet"><details class="d" id="foto"><summary>Salin dari foto rekam medik</summary><div id="fb"></div></details></section>
  <section class="sheet"><h2>Identitas</h2><div class="g2">${teks('nama', 'Nama pasien', { w: 'dua' })}${teks('rm', 'Nomor RM', { m: 'numeric' })}${pilih('jk', 'Jenis kelamin', [['L', 'Laki-laki'], ['P', 'Perempuan']])}
   ${teks('lahir', 'Tanggal lahir', { t: 'date' })}${angkaF('usia', 'atau usia (tahun)')}${angkaF('bb', 'Berat badan (kg)')}${angkaF('tb', 'Tinggi badan (cm)')}${teks('tgl', 'Tanggal periksa', { t: 'date' })}${teks('ruang', 'Poli atau ruang')}${pilih('spv', 'SPV rehab medik', SPV, { w: 'dua' })}${area('dxk', 'Diagnosis pengonsul', { r: 1, w: 'dua', ph: 'Diagnosis dari bagian yang mengonsulkan' })}${teks('dpjp', 'DPJP', { w: 'dua' })}</div><p class="ket" id="ring"></p></section>
  <section class="sheet"><h2>Kondisi utama</h2><p class="muted">Pilih bila ada. Aplikasi akan menyarankan pemeriksaan, masalah, tujuan, dan program yang sesuai.</p><label class="fl">Cari kondisi<input class="txt" id="kq" type="search" placeholder="Contoh: stroke, OA lutut, PPOK" autocomplete="off"></label><div id="kl"></div></section>
  <section class="sheet"><h2>Subjektif</h2>${area('S.ku', 'Keluhan utama')}${area('S.rps', 'Riwayat penyakit sekarang', { r: 3 })}${area('S.rpd', 'Riwayat penyakit dahulu')}${area('S.obat', 'Obat dan alergi')}
   ${area('S.fungsi', 'Riwayat fungsional', { ph: 'Kemampuan sebelum dan sesudah sakit: jalan, naik tangga, mandi, berpakaian' })}${area('S.sosial', 'Sosial dan pekerjaan', { ph: 'Pekerjaan, rumah, tangga, pendamping' })}${area('S.rpk', 'Riwayat keluarga')}${area('S.harap', 'Harapan pasien')}</section>
  ${maju('periksa', 'Lanjut ke pemeriksaan')}<p class="hps"><button type="button" class="btn ghost del" id="hapus">Hapus data pasien ini</button></p><p class="hps"><a class="tautan" href="simulator/">Latihan dengan pasien virtual</a></p>`;
  const ring = () => { const im = SOAP.imt(P().bb, P().tb, usia()), u = P().lahir && SOAP.umur(P().lahir, P().tgl); $('#ring').textContent = [u && `Usia ${u.th} tahun ${u.bl} bulan`, im && `IMT ${f(im.v)} kg/m²${im.k ? ` (${im.k}, Asia-Pasifik)` : ''}`].filter(Boolean).join('. '); };
  ikat(app, k => { ring(); if (k === 'nama') $(`[data-px="${D.cur}"]`).textContent = isi(P().nama) || 'Tanpa nama'; }); ring();
  $$('[data-px]').forEach(b => b.onclick = () => { D.cur = b.dataset.px; tulis(); rute(); });
  $('#baru').onclick = () => { const q = kosong(); q.dpjp = P().dpjp; q.ruang = P().ruang; D.px.unshift(q); D.cur = q.id; tulis(); rute(); $('[data-b=nama]').focus(); };
  $('#hapus').onclick = () => { if (!confirm('Hapus semua data pasien ini dari perangkat? Tindakan ini tidak bisa dibatalkan.')) return; D.px = D.px.filter(q => q.id !== D.cur); if (!D.px.length) D.px.push(kosong()); D.cur = D.px[0].id; tulis(); rute(); toast('Data pasien dihapus.'); };
  const kl = () => {
    const q = $('#kq').value.toLowerCase().split(/\s+/).filter(Boolean), c = kond(), a = q.length ? DATA.kond.filter(k => q.every(w => (k.n + ' ' + k.al).toLowerCase().includes(w))).slice(0, 12) : [];
    $('#kl').innerHTML = (c ? `<div class="kpil"><b>${esc(c.n)}</b>${c.ph.length ? `<div class="chips">${c.ph.map(h => `<button type="button" class="chip" data-f="${h[0]}" aria-pressed="${P().fase === h[0]}">${esc(h[1])}</button>`).join('')}</div>` : ''}<button type="button" class="tautan" id="kx">Batal pilih</button></div>` : '')
      + (q.length ? a.length ? `<div class="chips">${a.map(k => `<button type="button" class="chip" data-k="${k.id}">${esc(k.n)}</button>`).join('')}</div>` : '<p class="muted">Tidak ada yang cocok. Kondisi boleh dikosongkan.</p>' : '');
    $$('[data-k]').forEach(b => b.onclick = () => { P().kond = b.dataset.k; P().fase = ''; $('#kq').value = ''; simpan(); kl(); });
    $$('[data-f]').forEach(b => b.onclick = () => { P().fase = P().fase === b.dataset.f ? '' : b.dataset.f; simpan(); kl(); });
    if (c) $('#kx').onclick = () => { P().kond = P().fase = ''; simpan(); kl(); };
  };
  $('#kq').oninput = kl; kl(); hFoto(); if (baca) $('#foto').open = true;
}

/* ---------- salin dari foto: teks dibaca di perangkat, foto tidak dikirim dan tidak disimpan */
let baca; // baris hasil baca untuk pasien yang sedang dibuka: { id, l: [teks], p: Set(nomor terpilih) }
const TUJU = [['dxk', 'Diagnosis pengonsul'], ['S.ku', 'Keluhan utama'], ['S.rps', 'Riwayat sekarang'], ['S.rpd', 'Riwayat dahulu'], ['S.obat', 'Obat dan alergi'], ['O.penunjang', 'Penunjang'], ['nama', 'Nama'], ['rm', 'Nomor RM'], ['lahir', 'Tanggal lahir'], ['ruang', 'Ruang']];
async function bacaFoto(berkas, maju) {
  if (!window.Tesseract) await new Promise((ya, tidak) => { const s = document.createElement('script'); s.src = 'ocr/tesseract.min.js'; s.onload = ya; s.onerror = () => { s.remove(); tidak(new Error('unduh')); }; document.head.append(s); });
  const akar = new URL('ocr/', document.baseURI).href, w = await Tesseract.createWorker(['ind', 'eng'], 1, { workerPath: akar + 'worker.min.js', workerBlobURL: false, corePath: akar + 'tesseract-core-simd-lstm.wasm.js', langPath: akar.slice(0, -1), cacheMethod: 'none', logger: m => m.status === 'recognizing text' && maju(m.progress) });
  try {
    await w.setParameters({ thresholding_method: '2', preserve_interword_spaces: '0' }); // ambang setempat, tahan bayangan di foto
    const teks = [];
    for (const b of berkas) {
      const g = await createImageBitmap(b, { imageOrientation: 'from-image' }), k = Math.min(2, 2600 / Math.max(g.width, g.height)), c = document.createElement('canvas'); // huruf kecil perlu dibesarkan, foto 12 MP perlu dikecilkan
      c.width = g.width * k; c.height = g.height * k; c.getContext('2d').drawImage(g, 0, 0, c.width, c.height); g.close();
      const { data } = await w.recognize(c, {}, { text: true }); c.width = 0; teks.push(data.text);
    }
    return teks.join('\n');
  } finally { w.terminate(); }
}
const jadiBaris = t => t.split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(x => (x.match(/[a-z0-9]/gi) || []).length > 1);
function hFoto() {
  const h = $('#fb'); if (!h) return; if (baca && baca.id !== D.cur) baca = null;
  h.innerHTML = `<p class="muted">Foto dibaca di perangkat ini, tidak dikirim dan tidak disimpan aplikasi. Hasil terbaik untuk teks cetak atau layar yang difoto lurus dan dekat. Tulisan tangan umumnya tidak terbaca.</p>
   <div class="btnrow"><label class="btn ghost" for="fk">Ambil foto</label><input type="file" id="fk" class="sr" accept="image/*" capture="environment"><label class="btn ghost" for="fg">Pilih dari galeri</label><input type="file" id="fg" class="sr" accept="image/*" multiple><button type="button" class="btn ghost" id="ft">Tempel teks</button></div><p class="ket" id="fs" role="status"></p>
   <div id="ftb" hidden><textarea class="txt" id="ftx" rows="4" aria-label="Teks yang ditempel" placeholder="Tempel teks dari RME atau dari Live Text di foto"></textarea><div class="btnrow"><button type="button" class="btn ghost" id="fto">Pakai teks ini</button></div></div>
   ${baca ? `<h3>Ketuk baris yang dibutuhkan</h3><div class="brs">${baca.l.map((t, i) => `<button type="button" class="kp" data-l="${i}" aria-pressed="${baca.p.has(i)}">${esc(t)}</button>`).join('')}</div><div class="tuju"><b id="fn"></b><div class="chips">${TUJU.map(([k, l]) => `<button type="button" class="chip" data-t2="${k}">${l}</button>`).join('')}</div></div><button type="button" class="tautan" id="fx">Buang hasil baca</button>` : ''}`;
  const stat = t => { const e = $('#fs'); if (e) e.textContent = t; }, id = D.cur;
  const pakai = t => { const l = jadiBaris(t); if (!l.length) return stat('Tidak ada teks yang terbaca. Coba foto lebih dekat, lurus, dan terang.'); baca = { id, l: [...(baca?.id === id ? baca.l : []), ...l], p: baca?.id === id ? baca.p : new Set() }; if (D.cur === id) hFoto(); };
  const ambilFoto = async e => {
    const b = [...e.target.files]; e.target.value = ''; if (!b.length) return; $$('#fk,#fg').forEach(i => i.disabled = true); stat('Menyiapkan pembaca teks. Pertama kali perlu mengunduh sekitar 8 MB.');
    try { pakai(await bacaFoto(b, p => stat(`Membaca foto ${Math.round(p * 100)}%`))); } catch (x) { stat(x.message === 'unduh' || !navigator.onLine ? 'Pembaca teks belum terunduh. Sambungkan internet, lalu coba lagi.' : 'Foto tidak bisa dibaca. Coba foto lain, atau pakai Tempel teks.'); } finally { $$('#fk,#fg').forEach(i => i.disabled = false); }
  };
  $('#fk').onchange = $('#fg').onchange = ambilFoto;
  $('#ft').onclick = () => { $('#ftb').hidden = false; $('#ftx').focus(); }; $('#fto').onclick = () => pakai($('#ftx').value);
  if (!baca) return;
  const hit = () => $('#fn').textContent = baca.p.size ? `Masukkan ${baca.p.size} baris ke:` : 'Pilih baris dulu, lalu pilih tujuannya.'; hit();
  $$('[data-l]', h).forEach(b => b.onclick = () => { const i = +b.dataset.l, on = !baca.p.has(i); on ? baca.p.add(i) : baca.p.delete(i); b.setAttribute('aria-pressed', on); hit(); });
  $$('[data-t2]', h).forEach(b => b.onclick = () => {
    if (!baca.p.size) return toast('Pilih baris dulu.');
    const k = b.dataset.t2, a = [...baca.p].sort((x, y) => x - y).map(i => SOAP.tanpaLabel(baca.l[i])), satu = ['nama', 'rm', 'lahir', 'ruang'].includes(k), lama = isi(ambil(P(), k));
    const v = k === 'lahir' ? SOAP.tanggal(a.join(' ')) : a.reduce((x, y) => x + (/[.,;:]$/.test(x) || /^[a-z(+\d-]/.test(y) ? ' ' : ', ') + y); // baris sambungan disatukan, butir baru diberi koma
    if (!v) return toast('Tanggal tidak terbaca. Isi manual.');
    if (satu && lama && lama !== v && !confirm(`Ganti isian "${lama}"?`)) return;
    taruh(P(), k, satu || !lama ? v : lama + '\n' + v); simpan(); const e = $(`[data-b="${k}"]`); if (e) { e.value = ambil(P(), k); if (e.tagName === 'TEXTAREA') tinggi(e); e.dispatchEvent(new Event('input')); }
    baca.p.forEach(i => $(`[data-l="${i}"]`, h).classList.add('dip')); baca.p.clear(); $$('[data-l]', h).forEach(x => x.setAttribute('aria-pressed', false)); hit(); toast(`Masuk ke ${b.textContent}. Cocokkan dengan foto.`);
  });
  $('#fx').onclick = () => { baca = null; hFoto(); };
}

/* ---------- 2. periksa */
const SERING = ['nyeri', 'rom', 'mmt', 'sixmwt', 'tug', 'sts', 'gaitspeed', 'bbs', 'sppb', 'tonus', 'barthel', 'grip', 'chestexp', 'pefr', 'cat', 'mmrc'];
const kartu = (id, ket = '') => { const x = KFR.BY[id], n = P().res.filter(r => r.i === id).length; return x ? `<li><a href="#/tes/${id}"><span><b>${esc(x.n)}</b>${ket ? `<small class="muted">${esc(ket)}</small>` : ''}</span>${n ? `<i class="sdh">${n} hasil</i>` : ''}</a></li>` : ''; };
function hPeriksa() {
  const c = kond();
  app.innerHTML = `${pita('Pemeriksaan', siapa())}
  <section class="sheet"><h2>Tanda vital</h2><div class="g3">${teks('V.td', 'TD (mmHg)', { ph: '120/80', max: 7 })}${angkaF('V.hr', 'HR (x/menit)')}${angkaF('V.rr', 'RR (x/menit)')}${angkaF('V.spo2', 'SpO2 (%)')}${angkaF('V.suhu', 'Suhu (°C)')}${angkaF('V.nrs', 'Nyeri NRS (0-10)')}
   ${pilih('V.ku', 'Keadaan umum', ['baik', 'tampak sakit ringan', 'tampak sakit sedang', 'tampak sakit berat'])}${pilih('V.kes', 'Kesadaran', ['compos mentis', 'apatis', 'somnolen', 'sopor', 'koma'])}${teks('V.nyeriDi', 'Lokasi nyeri')}</div>
   <div class="btnrow"><button type="button" class="btn ghost" data-h="V.hr">Hitung nadi</button><button type="button" class="btn ghost" data-h="V.rr">Hitung napas</button></div><div id="vw"></div></section>
  <section class="sheet"><h2>Hasil pemeriksaan</h2><div id="hs"></div></section>
  <section class="sheet"><h2>Pilih tes</h2><label class="fl">Cari dari ${KFR.I.length} tes dan skor<input class="txt" id="q" type="search" placeholder="Contoh: 6MWT, Berg, Lasegue, WOMAC" autocomplete="off"></label><div id="ql"></div>
   <div id="awal">${c && c.as.length ? `<h3>Disarankan untuk ${esc(c.n)}</h3><ul class="ilist">${c.as.map(a => kartu(a[0], a[2])).join('')}</ul>` : ''}<h3>Sering dipakai</h3><ul class="ilist">${SERING.filter(i => !c || !c.as.some(a => a[0] === i)).map(i => kartu(i)).join('')}</ul>
   <h3>Semua tes menurut bidang</h3>${Object.entries(KFR.CAT).map(([k, n]) => `<details class="d"><summary>${esc(n)}</summary><ul class="ilist">${KFR.I.filter(x => x.k == k).map(x => kartu(x.id, x.sub)).join('')}</ul></details>`).join('')}</div></section>
  <section class="sheet"><h2>Pemeriksaan fisik</h2><p class="muted">Tombol Normal mengisi kalimat baku. Pakai hanya untuk bagian yang benar-benar Anda periksa.</p>
   ${area('O.kepala', 'Kepala dan leher', { n: 'konjungtiva tidak anemis, sklera tidak ikterik', r: 1 })}${area('O.cor', 'Cor', { n: 'bunyi jantung I-II reguler, murmur (-), gallop (-)', r: 1 })}${area('O.pulmo', 'Pulmo', { n: 'vesikuler +/+, ronki -/-, wheezing -/-', r: 1 })}
   ${area('O.abdomen', 'Abdomen', { n: 'supel, bising usus normal, nyeri tekan (-)', r: 1 })}${area('O.ekstremitas', 'Ekstremitas', { n: 'akral hangat, edema -/-', r: 1 })}${area('O.ambulasi', 'Ambulasi', { n: 'mandiri tanpa alat bantu, pola jalan normal', r: 1, ph: 'Alat bantu, bantuan, pola jalan' })}
   ${area('O.lokalis', 'Status lokalis', { r: 3, ph: 'Regio: inspeksi, palpasi, ROM, tes khusus' })}${area('O.neuro', 'Status neurologis')}${area('O.penunjang', 'Pemeriksaan penunjang', { ph: 'Laboratorium, radiologi, EKG, EMG' })}</section>
  ${maju('rencana', 'Lanjut ke asesmen dan rencana')}`;
  const awas = () => { const v = P().V, a = [], m = isi(v.td).match(/^(\d{2,3})\s*\/\s*(\d{2,3})$/), s = angka(v.spo2), n = angka(v.nrs);
    if (isi(v.td) && !m) a.push('Tulis tekanan darah seperti 120/80.');
    if (m && (+m[1] >= 180 || +m[2] >= 110)) a.push('TD 180/110 mmHg atau lebih: periksa ulang dan pertimbangkan menunda uji latih.');
    if (s != null && (s > 100 || s < 50)) a.push('Periksa lagi angka SpO2.'); else if (s != null && s < 88) a.push('SpO2 istirahat di bawah 88%: nilai kebutuhan oksigen sebelum uji latih.');
    if (n != null && (n < 0 || n > 10)) a.push('NRS hanya 0 sampai 10.');
    $('#vw').innerHTML = a.map(x => `<p class="flag">${x}</p>`).join(''); };
  ikat(app, awas); awas(); daftarHasil($('#hs'));
  $$('[data-h]').forEach(b => b.onclick = () => hitung({ judul: b.textContent, dur: 30, ket: 'Ketuk sekali untuk tiap denyut atau tiap napas.', kali: 2, cb: n => { const i = $(`[data-b="${b.dataset.h}"]`); i.value = n; i.dispatchEvent(new Event('input')); } }));
  $('#q').oninput = e => { const v = e.target.value.trim(), a = v ? KFR.find(v) : []; $('#awal').hidden = !!v; $('#ql').innerHTML = v ? a.length ? `<ul class="ilist">${a.slice(0, 40).map(x => kartu(x.id, x.sub)).join('')}</ul>` : '<p class="muted">Tes tidak ditemukan. Coba singkatan atau nama sendinya.</p>' : ''; };
}
function daftarHasil(h, id) {
  const p = P(), a = p.res.map((r, i) => [r, i]).filter(([r]) => !id || r.i === id);
  if (!a.length) { h.innerHTML = `<p class="muted">${id ? 'Hasil tes ini belum dimasukkan.' : 'Belum ada hasil. Pilih tes di bawah, lalu masukkan hasilnya ke SOAP.'}</p>`; return; }
  h.innerHTML = a.map(([r, i]) => `<div class="hsl"><textarea class="txt" data-r="${i}" rows="1" aria-label="Hasil ${esc(KFR.BY[r.i]?.n || '')}">${esc(r.teks)}</textarea><button type="button" class="ib" data-x="${i}" aria-label="Hapus hasil ${esc(KFR.BY[r.i]?.n || '')}">${ik('x')}</button></div>`).join('');
  $$('textarea', h).forEach(t => { tinggi(t); t.oninput = () => { P().res[+t.dataset.r].teks = t.value; simpan(); tinggi(t); }; });
  $$('[data-x]', h).forEach(b => b.onclick = () => { const [r] = P().res.splice(+b.dataset.x, 1); simpan(); daftarHasil(h, id); toast(`Hasil ${KFR.BY[r.i]?.n || ''} dihapus.`); });
}
function tambahHasil(i, teksnya, tanda = [], kunci = i) {
  const p = P(), lama = p.res.findIndex(r => r.kunci === kunci), r = { i, kunci, teks: teksnya, tanda, at: Date.now() };
  if (lama >= 0 && confirm('Tes ini sudah ada di SOAP. Ganti hasil lama? Pilih Batal untuk menyimpan keduanya.')) p.res[lama] = r; else p.res.push(r);
  simpan(); toast('Masuk ke SOAP.'); const h = $('#hs'); if (h) daftarHasil(h, i);
}

/* ---------- halaman satu tes */
const HITUNG = { 'IC:func': [[/^1-min STS: repetisi sekarang/, 60, 'Ketuk tiap kali pasien berdiri penuh.']], 'N:bbt': [[/^Tangan lebih/, 60, 'Ketuk tiap balok yang berpindah.']], 'N:tadir': [[/^Nama binatang/, 60, 'Ketuk tiap nama binatang yang disebut.']], 'N:push': [[/^Jarak dorong/, 360, 'Ketuk tiap kali pasien menyelesaikan satu lintasan.', true]] };
const labelDari = i => { const l = (i.closest('label') || i.parentElement).cloneNode(true); $$('select,input,button', l).forEach(q => q.remove()); return l.textContent.replace(/\s+/g, ' ').trim(); };
const setel = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); };
function isiOtomatis(el) {
  const p = P(), u = usia(), v = p.V, td = isi(v.td).match(/^(\d{2,3})\s*\/\s*(\d{2,3})$/) || [];
  const M = [[/^(usia|umur)\b(?!.*(bulan|minggu|mulai|onset))/i, u], [/^(berat badan|berat \(kg|bb\b)(?!.*(turun|target|ideal|biasa|6 bulan))/i, angka(p.bb)], [/^(tinggi badan|tinggi \((cm|m\b)|tb\b)/i, angka(p.tb)], [/^(HR|nadi|denyut) (istirahat|saat istirahat)/i, angka(v.hr)], [/^SpO.?2 (awal|istirahat)/i, angka(v.spo2)], [/^(SBP|TD sistolik|sistolik)( istirahat)?( \(mmHg\))?$/i, td[1]], [/^(DBP|TD diastolik|diastolik)( istirahat)?( \(mmHg\))?$/i, td[2]]];
  let n = 0;
  $$('input:not([type=checkbox]):not([type=radio]):not([type=range])', el).forEach(i => { const l = labelDari(i), m = M.find(q => q[0].test(l)); if (m && m[1] != null) { const x = /\(m\)/.test(l) ? m[1] / 100 : m[1]; if ((i.min === '' || x >= +i.min) && (i.max === '' || x <= +i.max)) { setel(i, x); n++; } } });
  if (p.jk) $$('select', el).forEach(s => { if (!/^(jenis kelamin|sex)/i.test(labelDari(s))) return; const o = [...s.options].find(q => (p.jk === 'P' ? /perempuan|wanita/i : /laki|pria/i).test(q.textContent)); if (o) { setel(s, o.value); n++; } });
  return n;
}
function pasangTimer(el, ref) {
  $$('input:not([type=checkbox]):not([type=radio]):not([type=range])', el).forEach(i => {
    const l = labelDari(i), h = (HITUNG[ref] || []).find(q => q[0].test(l) && !/awal/i.test(l.replace(/^1-min/, '')));
    if (h) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost tm'; b.textContent = h[1] === 360 ? 'Timer 6 menit' : `Timer ${h[1]} detik`; b.onclick = e => { e.preventDefault(); hitung({ judul: l, dur: h[1], ket: h[2], lintasan: h[3], cb: n => setel(i, n) }); }; (i.closest('label') || i).after(b); return; }
    if (!/\(detik/i.test(l) || /sebelumnya|lama tahan|tempo|opsional/i.test(l)) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost tm'; b.textContent = 'Mulai stopwatch'; let t0 = 0, iv = 0;
    b.onclick = e => { e.preventDefault(); if (iv) { clearInterval(iv); iv = 0; const s = Math.round((performance.now() - t0) / 10) / 100; b.textContent = 'Ulangi stopwatch'; b.classList.remove('jln'); setel(i, s); return; } t0 = performance.now(); b.classList.add('jln'); const up = () => b.textContent = `Berhenti  ${f(Math.floor((performance.now() - t0) / 100) / 10)} detik`; up(); iv = setInterval(() => b.isConnected ? up() : clearInterval(iv), 100); };
    (i.closest('label') || i).after(b);
  });
}
function hTes(id, pn) {
  const x = KFR.BY[id]; if (!x) return hPeriksa();
  const enam = id === 'sixmwt', N = enam ? [['Uji dengan timer', 'S:6'], ...x.panels] : x.panels; let p = Math.min(+pn || 0, N.length - 1);
  app.innerHTML = `<div class="band"><div class="crumb"><a href="#/periksa">Kembali ke pemeriksaan</a></div><h1>${esc(x.n)}</h1><p>${siapa()}</p></div>
  ${N.length > 1 ? `<div class="panels">${N.map((q, i) => `<button type="button" data-p="${i}" aria-pressed="${i === p}">${esc(q[0])}</button>`).join('')}</div>` : ''}
  <div class="sheet" id="px"></div><div class="sheet" id="cara"></div><section class="sheet"><h2>Masuk ke SOAP</h2><div id="hs"></div></section>${maju('periksa', 'Selesai, pilih tes lain')}`;
  const gbr = () => {
    KFR.stopAnim(); $$('.panels button').forEach((b, i) => b.setAttribute('aria-pressed', i === p)); const px = $('#px'), ref = N[p][1];
    px.replaceWith(Object.assign(document.createElement('div'), { className: 'sheet', id: 'px' }));
    if (ref === 'S:6') h6($('#px'));
    else { const q = enam ? p - 1 : p; KFR.mountPanel($('#px'), x, q); $$('.figbtn,figure:has(img[data-key])', $('#px')).forEach(g => g.remove()); const el = $('#px .viz'); if (el) { const n = isiOtomatis(el); pasangTimer(el, ref); if (n) el.insertAdjacentHTML('beforebegin', '<p class="ket">Usia, jenis kelamin, berat, tinggi, dan tanda vital diambil dari data pasien. Periksa lagi sebelum memakai hasil.</p>'); } }
    const g = KFR.GD[id], a = KFR.procOf(ref === 'S:6' ? 'RE:sixmwt' : ref), ul = q => `<ul>${q.map(s => `<li>${s}</li>`).join('')}</ul>`;
    $('#cara').innerHTML = `<details class="d"><summary>Cara memeriksa</summary><div>${a.length ? `<ol>${a.map(s => `<li>${s}</li>`).join('')}</ol>` : ''}${g ? `<h3>Siapkan</h3>${ul(g.S)}${g.I ? `<h3>Jelaskan kepada pasien</h3><p>${g.I}</p>` : ''}<h3>Baca hasil</h3>${ul(g.B)}<h3>Perhatikan</h3>${ul(g.H)}` : ''}</div></details><details class="d"><summary>Stopwatch bebas</summary><div id="sw"></div></details>`;
    bebas($('#sw'));
  };
  $$('.panels button').forEach(b => b.onclick = () => { p = +b.dataset.p; gbr(); });
  gbr(); daftarHasil($('#hs'), id);
}
/* butir temuan yang tidak tertulis di hasil ringkas */
function rinci(ref, el) {
  const v = $('.vout', el), rapat = s => s.replace(/\s+/g, ' ').trim();
  if (/^N:(rom|mmt|mas|neuro)$/.test(ref)) {
    const [h, ...b] = $$('tr', v).map(t => $$('th,td', t).map(c => rapat(c.textContent)));
    return (ref === 'N:neuro' ? rapat($('.calcres b', v)?.textContent || '') + '. ' : '') + b.map(t => `${t[0]} ${t.slice(1).map((c, i) => [h[i + 1], c]).filter(([k, c]) => c && !/^[-–]$/.test(c) && k !== 'Catatan').map(([k, c]) => `${/^[A-Z][a-z]/.test(k) ? k.toLowerCase() : k} ${c}${ref === 'N:rom' ? '°' : ''}`).join(', ')}`).join('; ');
  }
  if (/^N:(st:.*|refleks|koord)$/.test(ref)) {
    const g = {};
    $$('.seg[data-k]', el).forEach(s => {
      const b = $('[aria-pressed=true]', s); if (!b) return;
      const sisi = (s.parentElement.firstElementChild.textContent.match(/^(Kanan|Kiri)/) || [''])[0].toLowerCase(), n = rapat(s.getAttribute('aria-label')).replace(/ (kanan|kiri)$/i, ''), o = g[rapat(b.textContent)] ||= {};
      (o[n] ||= []).push(sisi);
    });
    const buruk = x => /positif|abnormal/i.test(x);
    return Object.keys(g).sort((a, b) => buruk(b) - buruk(a)).map(x => `${x.toLowerCase()}: ${Object.entries(g[x]).map(([n, s]) => `${n} ${s.filter(Boolean).join(' dan ')}`.trim()).join(', ')}`).join('; ') + (/^N:st/.test(ref) ? '' : `. ${rapat($('.calcres b', v)?.textContent || '')}`);
  }
  if (/^N:(mlt|saraf|kranial|gait)$/.test(ref)) return $$('li', v).map(l => rapat(l.textContent).split('. ')[0]).join('; ');
  return '';
}
const TAB = new Set(['artritis28', 'submaks', 'nutrisi', 'afrisk', 'acsrisk', 'sle']); // judulnya memuat banyak skor, jadi pakai nama tabnya
window.terimaHasil = r => {
  const x = KFR.BY[r.i], el = $('#px .viz'), sama = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^(—?$|Belum dipilih|Data belum|Pilih |0\/\d+ butir)/.test(r.big)) return toast('Lengkapi dulu isiannya.');
  const nama = TAB.has(r.i) ? r.p : x.panels.length > 1 && !sama(x.n).includes(sama(r.p)) && !/^(Uji|Atlas|Alur|Kriteria|Hitung|Penunjuk|Kelas|Dosis)$/.test(r.p) ? `${x.n}, ${r.p}` : x.n;
  const awas = ($('.vout .flag.bad', el)?.textContent || $('.vout', el)?.textContent.match(/Butir 9 positif[^.]*/)?.[0] || '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim();
  tambahHasil(r.i, SOAP.ringkas(r, nama, rinci(r.r, el)) + (awas ? `. Perhatian: ${awas}` : ''), $$('.calcres.bad b,.calcres.warn b', el).map(b => `${nama}: ${b.textContent.trim()}`).slice(0, 3), r.r);
};
function bebas(h) { h.innerHTML = '<div class="jam">0,0</div><div class="btnrow"><button type="button" class="btn">Mulai</button><button type="button" class="btn ghost">Ulang</button></div>'; let t = 0, s = 0, iv = 0; const [a, b] = $$('button', h), w = () => $('.jam', h).textContent = (Math.floor(t / 100) / 10).toFixed(1).replace('.', ',');
  a.onclick = () => { if (iv) { clearInterval(iv); iv = 0; t = performance.now() - s; a.textContent = 'Lanjut'; w(); return; } s = performance.now() - t; a.textContent = 'Berhenti'; iv = setInterval(() => { if (!h.isConnected) return clearInterval(iv); t = performance.now() - s; w(); }, 100); };
  b.onclick = () => { clearInterval(iv); iv = 0; t = 0; a.textContent = 'Mulai'; w(); }; }

/* ---------- suara, layar tetap menyala */
let ac, kunciLayar = null;
const bip = (n = 1, hz = 880) => { try { ac = ac || new AudioContext(); ac.resume(); for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .28; o.frequency.value = hz; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); } } catch (e) { /* tanpa suara */ } navigator.vibrate?.(n > 1 ? [200, 80, 200] : 120); };
const ucap = s => { if (D.set.bisu || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'id-ID'; u.rate = .95; speechSynthesis.speak(u); } catch (e) { /* tanpa suara */ } };
const nyala = async on => { try { if (on) { if (!kunciLayar) { kunciLayar = await navigator.wakeLock?.request('screen') || null; kunciLayar?.addEventListener('release', () => kunciLayar = null); } } else { await kunciLayar?.release(); kunciLayar = null; } } catch (e) { kunciLayar = null; } };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* hitung mundur layar penuh dengan ketukan */
function hitung({ judul, dur, ket, kali = 1, lintasan, cb }) {
  const h = $('#lapis'), dulu = document.activeElement; let n = 0, t0 = 0, iv = 0, sisa = dur;
  h.hidden = false; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', judul);
  h.innerHTML = `<div class="lp"><h2>${esc(judul)}</h2><p>${esc(ket)}</p>${lintasan ? `<div class="g2"><label class="fl">Panjang lintasan (m)<input class="txt" id="lpl" inputmode="decimal" value="${esc(D.set.lint || 15)}"></label><label class="fl">Sisa jarak terakhir (m)<input class="txt" id="lps" inputmode="decimal" value="0"></label></div>` : ''}<div class="jam">${mmss(dur)}</div><button type="button" class="ketuk" id="kt"><b>0</b><span>Ketuk untuk mulai</span></button><div class="btnrow"><button type="button" class="btn ghost" id="krg">Kurangi 1</button><button type="button" class="btn ghost" id="lul">Ulang</button><button type="button" class="btn" id="lok" disabled>Pakai hasil</button><button type="button" class="btn ghost" id="lx">Tutup</button></div></div>`;
  const w = () => { $('.jam', h).textContent = mmss(Math.ceil(sisa)); $('#kt b').textContent = n; $('#kt span').textContent = iv ? 'Ketuk tiap hitungan' : sisa <= 0 ? 'Waktu habis' : 'Ketuk untuk mulai'; $('#lok').disabled = sisa > 0; };
  const mati = () => { clearInterval(iv); iv = 0; nyala(false); };
  $('#kt').onclick = () => { if (sisa <= 0) return; if (!iv) { t0 = Date.now(); bip(1); nyala(true); iv = setInterval(() => { sisa = dur - (Date.now() - t0) / 1000; if (sisa <= 0) { sisa = 0; mati(); bip(3); } w(); }, 200); } else n++; w(); };
  $('#krg').onclick = () => { n = Math.max(0, n - 1); w(); }; $('#lul').onclick = () => { mati(); n = 0; sisa = dur; w(); };
  const tutup = () => { mati(); h.hidden = true; h.innerHTML = ''; document.removeEventListener('keydown', kb); dulu?.focus?.(); }, kb = e => { if (e.key === 'Escape') tutup(); };
  document.addEventListener('keydown', kb); $('#lx').onclick = tutup;
  $('#lok').onclick = () => { const v = lintasan ? n * (angka($('#lpl').value) || 0) + (angka($('#lps').value) || 0) : n * kali; tutup(); cb(v); };
  $('#kt').focus(); w();
}

/* ---------- uji jalan 6 menit */
const DORONG = { 60: 'Anda berjalan dengan baik. Waktu tersisa 5 menit.', 120: 'Pertahankan. Waktu tersisa 4 menit.', 180: 'Anda berjalan dengan baik. Anda sudah setengah jalan.', 240: 'Pertahankan. Waktu tersisa 2 menit.', 300: 'Anda berjalan dengan baik. Waktu tersisa 1 menit.', 345: 'Sebentar lagi saya minta berhenti. Saat saya bilang berhenti, berhentilah di tempat.' };
let iv6 = 0;
function h6(h) {
  const p = P(), v = p.V; clearInterval(iv6);
  p.w6 = p.w6 || { lint: D.set.lint || '15', alat: 'tanpa alat bantu', o2: '', a: { td: v.td || '', hr: v.hr || '', rr: v.rr || '', spo2: v.spo2 || '', borg: ['', '', ''] }, b: { borg: ['', '', ''] }, lap: 0, sisa: '', ist: 0, s1: '', t0: 0, akhir: 0, stop: '', alasan: '', lalu: '', vo: D.set.vo || 'cahalin', pred: 'auto' };
  const w = p.w6, ang = (k, l, x = {}) => teks('w6.' + k, l, { m: 'decimal', max: 7, ...x }), skala = (k, i, l, a, b) => `<label class="fl">${l}<select class="fsel" data-g="${k}" data-j="${i}"><option value="">Pilih</option>${Array.from({ length: b - a + 1 }, (_, q) => a + q).flatMap(q => a === 0 && q === 0 ? [0, .5] : [q]).map(q => `<option ${String(w[k].borg[i]) === f(q) ? 'selected' : ''}>${f(q)}</option>`).join('')}</select></label>`;
  const tanda = k => `<div class="g3">${ang(k + '.td', 'TD (mmHg)', { ph: '120/80', m: 'text' })}${ang(k + '.hr', 'HR (x/menit)')}${ang(k + '.rr', 'RR (x/menit)')}${ang(k + '.spo2', 'SpO2 (%)')}${skala(k, 0, 'Borg usaha (6-20)', 6, 20)}${skala(k, 1, 'Borg sesak (0-10)', 0, 10)}${skala(k, 2, 'Borg kaki lelah (0-10)', 0, 10)}</div>`;
  h.innerHTML = `<details class="d" ${w.t0 ? '' : 'open'}><summary>1. Sebelum uji</summary><div><p class="flag bad"><b>Jangan mulai</b> bila ada angina tidak stabil atau infark miokard dalam 1 bulan terakhir. Pertimbangkan menunda bila HR istirahat >120 atau TD >180/100 mmHg (ATS 2002).</p>
   <div class="g3">${ang('lint', 'Panjang lintasan (m)')}${teks('w6.alat', 'Alat bantu')}${teks('w6.o2', 'Oksigen saat uji', { ph: 'Contoh: 2 L/menit' })}</div>${tanda('a')}</div></details>
  <div class="uji"><div class="jam besar" id="j6">6:00</div><p class="ket" id="k6" aria-live="polite"></p><div class="btnrow"><button type="button" class="btn" id="m6">Mulai uji</button><button type="button" class="btn ghost" id="st6">Hentikan uji</button><button type="button" class="btn ghost" id="su6" aria-pressed="${!D.set.bisu}"></button></div>
   <button type="button" class="ketuk" id="l6"><b></b><span></span></button><div class="btnrow"><button type="button" class="btn ghost" id="lm6">Kurangi 1 lintasan</button><button type="button" class="btn ghost" id="is6"></button></div>
   <div class="g3">${ang('sisa', 'Sisa jarak lintasan terakhir (m)')}${ang('s1', 'SpO2 terendah (%)')}${ang('manual', 'atau jarak total manual (m)')}</div></div>
  <details class="d" open><summary>3. Setelah uji</summary><div>${tanda('b')}<div class="g3">${ang('hr1', 'HR menit 1 pemulihan')}${teks('w6.alasan', 'Gejala atau alasan berhenti')}${ang('lalu', 'Jarak uji sebelumnya (m)')}</div></div></details>
  <h3>Hasil</h3><div class="g2"><label class="fl">Rumus VO2<select class="fsel" data-b="w6.vo"><option value="cahalin">Cahalin 1996 (gagal jantung)</option><option value="paru">Cahalin 1995 (paru tahap akhir)</option><option value="nus">Nusdwinuringtyas 2011 (sehat, 18-50 tahun)</option></select></label><label class="fl">Prediksi jarak<select class="fsel" data-b="w6.pred"><option value="auto">Otomatis menurut usia</option><option value="nus">Nusdwinuringtyas (18-50 tahun)</option><option value="enr">Enright (40-80 tahun)</option></select></label></div><div id="h6"></div>
  <div class="savebar"><button type="button" class="btn" id="sv6">Masukkan ke SOAP</button><button type="button" class="btn ghost" id="ul6">Uji baru</button></div>`;
  $('[data-b="w6.vo"]', h).value = w.vo; $('[data-b="w6.pred"]', h).value = w.pred;
  const jarak = () => isi(w.manual) !== '' ? angka(w.manual) : (w.lap || isi(w.sisa) !== '') ? w.lap * (angka(w.lint) || 0) + (angka(w.sisa) || 0) : null;
  const hasil = () => SOAP.enam({ d: jarak(), jk: p.jk, th: usia(), bb: p.bb, tb: p.tb, pred: w.pred, vo: w.vo, s0: w.a.spo2, s1: w.s1, lalu: w.lalu, h1: w.b.hr, hr1: w.hr1 });
  const lari = () => w.t0 && !w.akhir, lewat = () => ((w.akhir || Date.now()) - w.t0) / 1000;
  const tampil = () => {
    const r = hasil(), run = lari(), s = w.t0 ? Math.min(360, lewat()) : 0;
    $('#j6').textContent = mmss(Math.ceil(360 - s)); $('#m6').hidden = !!w.t0; $('#st6').hidden = !run; $('#l6').disabled = !w.t0; $('#lm6').disabled = !w.lap;
    $('#l6 b').textContent = `${w.lap} lintasan`; $('#l6 span').textContent = !w.t0 ? 'Mulai uji dulu' : `Ketuk tiap pasien sampai di ujung. Jarak ${f(jarak() || 0)} m`;
    $('#is6').textContent = `Catat istirahat (${w.ist})`; $('#is6').disabled = !run; $('#su6').textContent = D.set.bisu ? 'Suara mati' : 'Suara aktif';
    if (!w.t0) $('#k6').textContent = 'Waktu tetap berjalan walau pasien beristirahat. Hentikan bila nyeri dada, sesak tak tertahankan, kram, sempoyongan, pucat, atau SpO2 di bawah 80%.'; else if (w.akhir) $('#k6').textContent = w.stop ? `Uji dihentikan pada menit ${w.stop}.` : 'Uji selesai. Isi sisa jarak dan data setelah uji.';
    const kur = [p.jk ? '' : 'jenis kelamin', usia() == null && 'usia', !angka(p.bb) && 'berat badan', !angka(p.tb) && 'tinggi badan'].filter(Boolean);
    $('#h6').innerHTML = !r ? '<p class="muted">Hasil muncul setelah jarak terisi.</p>' : `<div class="kotak"><div><b>${f(r.d)} m</b><span>jarak${r.pc != null ? `, ${f(r.pc, 0)}% prediksi` : ''}</span></div><div><b>${f(r.ms, 2)} m/detik</b><span>${f(r.kmj)} km/jam</span></div>${r.vo2 != null ? `<div><b>${f(r.vo2)}</b><span>VO2 mL/kg/menit</span></div><div><b>${f(r.mets)} METs</b><span>${r.rv}</span></div>` : ''}</div>${r.cat.map(c => `<div class="calcres ${c[0]}"><b>${esc(c[1])}</b></div>`).join('')}${r.pc == null ? `<p class="flag">${kur.length ? `Isi ${kur.join(', ')} di halaman Pasien untuk menghitung persen prediksi.` : 'Persen prediksi hanya untuk usia 18 tahun ke atas.'}</p>` : ''}${r.luar ? `<p class="flag">Usia pasien di luar populasi rumus ${r.rumus} (${r.luar}). Hasil prediksi hanya perkiraan.</p>` : ''}${w.vo === 'nus' && (usia() == null || r.vo2 == null) ? '<p class="flag">Rumus VO2 ini perlu usia, jenis kelamin, berat, dan tinggi.</p>' : w.vo === 'nus' && (usia() < 18 || usia() > 50) ? '<p class="flag">Rumus VO2 ini dibuat untuk orang sehat usia 18 sampai 50 tahun.</p>' : ''}<p class="aid">VO2 dari 6MWT adalah estimasi kasar dari uji submaksimal. Padukan dengan pemeriksaan klinis.</p>`;
    $('#sv6').disabled = !r || run;
  };
  let lalu6 = w.t0 ? lewat() : 0;
  const detak = () => { clearInterval(iv6); nyala(true); iv6 = setInterval(() => { if (!h.isConnected || P() !== p || p.w6 !== w) { clearInterval(iv6); nyala(false); return; } const s = lewat(); for (const k in DORONG) if (lalu6 < +k && s >= +k && s - k < 3) { bip(1); ucap(DORONG[k]); $('#k6').textContent = DORONG[k]; } lalu6 = s; if (s >= 360) { w.akhir = w.t0 + 36e4; simpan(); clearInterval(iv6); nyala(false); bip(3); ucap('Berhenti.'); } else if (!$('#k6').textContent) $('#k6').textContent = 'Uji berjalan.'; $('#j6').textContent = mmss(Math.ceil(Math.max(0, 360 - s))); if (w.akhir) tampil(); }, 200); };
  ikat(h, k => { if (k === 'w6.lint') { D.set.lint = w.lint; tulis(); } if (k === 'w6.vo') { D.set.vo = w.vo; tulis(); } tampil(); });
  $$('[data-g]', h).forEach(s => s.onchange = () => { w[s.dataset.g].borg[+s.dataset.j] = s.value; simpan(); });
  $('#m6').onclick = () => { if (!(angka(w.lint) > 0)) return toast('Isi panjang lintasan dulu.'); w.t0 = Date.now(); w.akhir = 0; lalu6 = 0; simpan(); bip(2); ucap('Mulai berjalan.'); $('#k6').textContent = 'Uji berjalan.'; $('details', h).open = false; detak(); tampil(); };
  $('#st6').onclick = () => { w.stop = mmss(lewat()); w.akhir = Date.now(); simpan(); clearInterval(iv6); nyala(false); ucap('Berhenti.'); tampil(); $('[data-b="w6.alasan"]', h).focus(); };
  $('#l6').onclick = () => { w.lap++; simpan(); navigator.vibrate?.(40); tampil(); }; $('#lm6').onclick = () => { w.lap = Math.max(0, w.lap - 1); simpan(); tampil(); };
  $('#is6').onclick = () => { w.ist++; simpan(); tampil(); }; $('#su6').onclick = () => { D.set.bisu = !D.set.bisu; tulis(); $('#su6').setAttribute('aria-pressed', !D.set.bisu); tampil(); };
  $('#ul6').onclick = () => { if (!confirm('Kosongkan uji 6MWT ini? Hasil yang sudah masuk ke SOAP tidak berubah.')) return; p.w6 = null; simpan(); h6(h); };
  $('#sv6').onclick = () => { const r = hasil(); w.hasil = { d: r.d, kmj: r.kmj }; tambahHasil('sixmwt', SOAP.teksEnam(w, r), r.cat.filter(c => c[0]).map(c => c[1]), 'S:6'); };
  tampil(); if (lari()) { if (lewat() >= 360) { w.akhir = w.t0 + 36e4; simpan(); tampil(); } else detak(); }
}

/* ---------- 3. asesmen dan rencana */
const TK = { P: 'Program utama', S: 'Program tambahan', A: 'Modalitas', H: 'Latihan di rumah' };
function hRencana() {
  const p = P(), c = kond(), fs = i => !p.fase || !i.p.length || i.p.includes(p.fase);
  app.innerHTML = `${pita('Asesmen dan rencana', siapa())}
  ${c ? `<section class="sheet"><h2>Saran untuk ${esc(c.n)}</h2><p class="muted">Ketuk saran yang cocok untuk memasukkannya. Ketuk lagi untuk mengeluarkannya.${c.ph.length && !p.fase ? ' Pilih fase di halaman Pasien supaya program lebih sesuai.' : ''}</p>${c.rd.length ? `<p class="flag bad"><b>Red flag:</b> ${esc(c.rd.join('; '))}.</p>` : ''}${c.ci ? `<p class="flag bad"><b>Kontraindikasi:</b> ${esc(c.ci)}</p>` : ''}</section>` : '<section class="sheet"><p>Pilih kondisi utama di <a href="#/pasien">halaman Pasien</a> untuk mendapat saran masalah, tujuan, dan program. Anda juga bisa mengisi langsung di bawah.</p></section>'}
  <section class="sheet"><h2>Asesmen</h2>${area('A.medis', 'Diagnosis medis', { ph: 'Diagnosis dan kode ICD-10' })}<div id="k-h"></div><div id="k-m"></div>${area('A.fungsi', 'Gangguan fungsi dan struktur tubuh')}${area('A.aktivitas', 'Keterbatasan aktivitas')}${area('A.partisipasi', 'Hambatan partisipasi', { ph: 'Pekerjaan, sekolah, ibadah, kegiatan sosial' })}${area('A.penyulit', 'Faktor penyulit')}</section>
  <section class="sheet"><h2>Tujuan</h2><div class="kps" id="k-t"></div>${area('P.tujuan', 'Tujuan terapi')}</section>
  <section class="sheet"><h2>Program KFR</h2><div id="k-p"></div>${area('P.program', 'Program', { r: 3 })}${area('P.obat', 'Medikamentosa')}</section>
  <section class="sheet"><h2>Edukasi dan evaluasi</h2><div class="kps" id="k-e"></div>${area('P.edukasi', 'Edukasi')}<div class="kps" id="k-w"></div>${area('P.pantau', 'Kewaspadaan dan pemantauan')}${area('P.kontrol', 'Evaluasi dan kontrol', { r: 1, ph: 'Contoh: kontrol 2 minggu, ulang 6MWT' })}</section>
  ${maju('soap', 'Susun SOAP')}`;
  ikat(app);
  const grup = (id, j, a) => { const h = $(id); if (a.length) { h.insertAdjacentHTML('beforeend', `<h3>${j}</h3><div class="kps"></div>`); keping($$('.kps', h).pop(), a); } };
  const tdk = [...new Set(p.res.flatMap(r => r.tanda || []))]; grup('#k-h', 'Dari hasil pemeriksaan', tdk.map(t => ({ k: 'A.fungsi', t })));
  const d6 = p.w6?.hasil;
  const prog = []; if (d6) prog.push({ k: 'P.program', j: 'Latihan jalan dari hasil 6MWT', s: `60-80% kecepatan 6MWT = ${f(d6.kmj * .6)}-${f(d6.kmj * .8)} km/jam`, t: `Latihan jalan: 60-80% kecepatan rata-rata 6MWT (${f(d6.kmj * .6)}-${f(d6.kmj * .8)} km/jam), sesuaikan dengan Borg dan SpO2` });
  if (prog.length) grup('#k-p', 'Dari hasil pemeriksaan', prog);
  if (!c) return;
  grup('#k-m', 'Masalah yang sering ditemukan', c.pb.map(b => ({ k: 'A.fungsi', t: b[1], j: b[1], s: `${b[0]}. Dampak: ${b[2]}`, lagi: ['A.aktivitas', b[2]] })));
  keping($('#k-t'), [['Jangka pendek', c.gs], ['Jangka menengah', c.gm], ['Jangka panjang', c.gl]].flatMap(([j, a]) => a.map(t => ({ k: 'P.tujuan', t: `${j}: ${t}`, j: t, s: j }))));
  const iv = c.iv.filter(fs), baris = i => `${i.n}${i.d.some(Boolean) ? ': ' + i.d.slice(0, 4).filter(Boolean).join('; ') : i.why ? ` (${i.why.charAt(0).toLowerCase() + i.why.slice(1)})` : ''}`;
  for (const l in TK) grup('#k-p', TK[l], iv.filter(i => i.l === l).map(i => ({ k: 'P.program', t: baris(i), j: i.n, s: [i.why, i.w && `Hati-hati: ${i.w}`].filter(Boolean).join('. ') })));
  keping($('#k-e'), iv.filter(i => i.l === 'E').map(i => ({ k: 'P.edukasi', t: `${i.n}${i.why ? ` (${i.why.charAt(0).toLowerCase() + i.why.slice(1)})` : ''}`, j: i.n, s: i.why })));
  keping($('#k-w'), [[c.pr, 'Perhatian: '], [c.st, 'Hentikan latihan bila: '], [c.mo, 'Pantau: ']].filter(x => x[0]).map(([t, j]) => ({ k: 'P.pantau', t: j + t })));
}

/* ---------- 4. SOAP */
const NAMA = { S: 'Subjektif', O: 'Objektif', A: 'Asesmen', P: 'Plan' };
async function salin(t, b) {
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e2) { ok = false; } a.remove(); }
  toast(ok ? 'Tersalin. Tempelkan ke RME.' : 'Gagal menyalin. Tekan lama teksnya, lalu salin manual.'); if (ok && b) { const l = b.textContent; b.textContent = 'Tersalin'; setTimeout(() => b.isConnected && (b.textContent = l), 1600); }
}
function hSoap() {
  const p = P(), g = SOAP.susun(p), kini = k => p.ed[k] ? p.ed[k].t : g[k];
  app.innerHTML = `${pita('SOAP siap salin', siapa())}<section class="sheet"><div class="btnrow atas"><button type="button" class="btn" id="semua">Salin semua</button><label class="cek"><input type="checkbox" id="idn" ${D.set.tanpaId ? '' : 'checked'}> Sertakan identitas</label></div><pre id="kpl"></pre></section>
  ${Object.keys(NAMA).map(k => { const basi = p.ed[k] && p.ed[k].d !== g[k]; return `<section class="sheet sp"><div class="sph"><h2>${NAMA[k]}</h2><button type="button" class="btn ghost" data-s="${k}">Salin ${k}</button></div><textarea class="txt" data-t="${k}" rows="3" aria-label="${NAMA[k]}" placeholder="Belum ada isian">${esc(kini(k))}</textarea>${p.ed[k] ? `<p class="${basi ? 'flag' : 'ket'}">${basi ? 'Isian pemeriksaan berubah setelah teks ini Anda edit, jadi perubahannya belum masuk.' : 'Teks ini sudah Anda edit.'} <button type="button" class="tautan" data-u="${k}">Susun ulang dari isian</button></p>` : ''}</section>`; }).join('')}
  <p class="aid">Baca ulang sebelum menempel ke RME. Interpretasi aplikasi adalah alat bantu, keputusan klinis tetap pada dokter.</p>${maju('rekap', 'Lihat rekap pasien')}`;
  const kep = () => { const id = $('#idn').checked; $('#kpl').textContent = id ? SOAP.kepala(P()) || 'Identitas belum diisi.' : ''; $('#kpl').hidden = !id; }; kep();
  $('#idn').onchange = e => { D.set.tanpaId = !e.target.checked; tulis(); kep(); };
  $$('[data-t]').forEach(t => { tinggi(t); t.oninput = () => { const k = t.dataset.t; if (t.value === g[k]) delete p.ed[k]; else p.ed[k] = { t: t.value, d: p.ed[k]?.d ?? g[k] }; simpan(); tinggi(t); }; });
  $$('[data-u]').forEach(b => b.onclick = () => { delete p.ed[b.dataset.u]; simpan(); hSoap(); });
  $$('[data-s]').forEach(b => b.onclick = () => salin($(`[data-t=${b.dataset.s}]`).value, b));
  $('#semua').onclick = e => salin([$('#idn').checked && SOAP.kepala(P()), ...Object.keys(NAMA).map(k => { const t = $(`[data-t=${k}]`).value.trim(); return t && `${k}:\n${t}`; })].filter(Boolean).join('\n\n'), e.target);
}

/* ---------- 5. rekap untuk visite */
let saring = '';
function hRekap() {
  const ada = D.px.filter(p => isi(p.nama) || isi(p.rm)), kunci = p => p.spv || 'SPV belum dipilih', urut = [...SPV, 'SPV belum dipilih'];
  const grup = urut.map(s => [s, ada.filter(p => kunci(p) === s).sort((a, b) => isi(a.ruang).localeCompare(isi(b.ruang), 'id', { numeric: true }))]).filter(x => x[1].length);
  if (!grup.some(x => x[0] === saring)) saring = '';
  const tampil = grup.filter(x => !saring || x[0] === saring), tgl = t => new Date(t + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  const kurang = p => { const g = SOAP.susun(p); return Object.keys(NAMA).filter(k => !isi(p.ed[k] ? p.ed[k].t : g[k])).map(k => NAMA[k]); };
  app.innerHTML = `${pita('Rekap pasien', `${ada.length} pasien. Data tersimpan ${SIMPAN_HARI} hari setelah terakhir diubah.`)}
  ${grup.length ? `<section class="sheet">${grup.length > 1 ? `<div class="pxs">${[['', 'Semua'], ...grup.map(x => [x[0], `${x[0]} (${x[1].length})`])].map(([v, t]) => `<button type="button" class="chip" data-sp="${v}" aria-pressed="${v === saring}">${esc(t)}</button>`).join('')}</div>` : ''}<div class="btnrow atas"><button type="button" class="btn" id="srk">Salin semua resume</button></div></section>
  ${tampil.map(([s, a]) => `<h2 class="spv">${esc(s)}</h2>${a.map(p => { const k = kurang(p), ed = Object.keys(p.ed).length; return `<section class="sheet rkp"><div class="sph"><h3>${esc(isi(p.nama) || 'RM ' + p.rm)}</h3><span class="muted">${p.tgl ? esc(tgl(p.tgl)) : ''}</span></div>${SOAP.resume(p).split('\n').map(b => { const m = b.match(/^([A-Z][^:.]{2,25}): (.*)$/); return `<p>${m ? `<b>${esc(m[1])}:</b> ${esc(m[2])}` : esc(b)}</p>`; }).join('')}${k.length ? `<p class="flag">Belum diisi: ${k.join(', ')}.</p>` : ''}${ed ? '<p class="flag">Teks SOAP pasien ini pernah diedit langsung. Resume mengikuti isian, jadi cek juga teks SOAP-nya.</p>' : ''}
   <div class="btnrow"><button type="button" class="btn ghost" data-rs="${p.id}">Salin resume</button><button type="button" class="btn ghost" data-bk="${p.id}">Buka SOAP</button></div></section>`; }).join('')}`).join('')}` : '<section class="sheet"><p>Belum ada pasien. Isi nama atau nomor RM di <a href="#/pasien">halaman Pasien</a>.</p></section>'}`;
  $$('[data-sp]').forEach(b => b.onclick = () => { saring = b.dataset.sp; hRekap(); });
  $$('[data-rs]').forEach(b => b.onclick = () => salin(SOAP.resume(D.px.find(p => p.id === b.dataset.rs)), b));
  $$('[data-bk]').forEach(b => b.onclick = () => { D.cur = b.dataset.bk; tulis(); location.hash = '#/soap'; });
  if (grup.length) $('#srk').onclick = e => salin(tampil.map(([s, a]) => `${s}\n\n${a.map((p, i) => `${i + 1}. ${SOAP.resume(p)}`).join('\n\n')}`).join('\n\n\n'), e.target);
}

/* ---------- rute, tema, pemasangan */
function rute() {
  KFR.stopAnim(); clearInterval(iv6); const [a, b, c] = location.hash.replace(/^#\/?/, '').split('/'); if (buang()) { if (!D.px.length) D.px.push(kosong()); if (!P()) D.cur = D.px[0].id; tulis(); }
  ({ pasien: hPasien, periksa: hPeriksa, rencana: hRencana, soap: hSoap, rekap: hRekap, tes: () => hTes(b, c) }[a] || hPasien)();
  const kini = a === 'tes' ? 'periksa' : ['periksa', 'rencana', 'soap', 'rekap'].includes(a) ? a : 'pasien'; $$('#nav a').forEach(l => l.dataset.i === kini ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  $('#sky').style.setProperty('--h', $('.band').getBoundingClientRect().bottom + scrollY + 'px'); document.title = $('h1').textContent + ' | SOAP KFR';
}
$$('#nav a').forEach(a => a.insertAdjacentHTML('afterbegin', ik(a.dataset.i))); $('#tema').innerHTML = ik('tema');
const tema = () => document.documentElement.dataset.theme = D.set.tema || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
$('#tema').onclick = () => { D.set.tema = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; tulis(); tema(); };
const gulir = () => $('#top').classList.toggle('s', scrollY > 40); addEventListener('scroll', gulir, { passive: true });
addEventListener('hashchange', () => { rute(); scrollTo(0, 0); app.focus({ preventScroll: true }); gulir(); });
addEventListener('storage', e => { if (e.key === KUNCI) { toast('Data berubah di tab lain. Memuat ulang.'); setTimeout(() => location.reload(), 900); } });
document.addEventListener('visibilitychange', () => { const w = P()?.w6; if (!document.hidden && w?.t0 && !w.akhir) nyala(true); });
tema(); rute();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
