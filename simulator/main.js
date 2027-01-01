/* Alur permainan. Nilai terbaik disimpan di 'kfr-sim-1', terpisah dari data pasien asli ('kfr-soap-1'). */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const panel = $('#panel'), { KASUS, f } = SIM, KUNCI = 'kfr-sim-1', baca = k => { try { return JSON.parse(localStorage[k]) || {}; } catch { return {}; } };
document.documentElement.dataset.theme = baca('kfr-soap-1').set?.tema || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');

const kosong = () => {}, tanpa3d = { pasien: kosong, pandang: kosong, bicara: kosong, siap: kosong, jarum: kosong, selesai: kosong, jalankan: null };
let adegan = tanpa3d;
try { adegan = (await import('./adegan.js')).buat($('#kanvas'), matchMedia('(prefers-reduced-motion:reduce)').matches); }
catch (e) { console.warn(e); $('#ruang').innerHTML += '<p class="flag bad">Perangkat ini tidak dapat menampilkan 3D. Coba browser lain.</p>'; }

let k, s, langkah, hentikan = kosong;
const LANGKAH = ['Tanya', 'Periksa', 'Simpulan', 'Program', 'SOAP'], acak = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const ucap = (t, d = 3) => { const g = $('#gelembung'); g.hidden = !t; g.textContent = t; if (t) adegan.bicara(d); };
const hud = a => { const h = $('#hud'); h.hidden = !a.length; h.innerHTML = a.map(([t, w]) => `<span class="${w ? 'awas' : ''}">${esc(t)}</span>`).join(''); };
const sisa = () => { const e = $('#sisa'); e.hidden = !k; if (k) { e.textContent = `Sisa ${s.sisa} menit`; e.classList.toggle('tipis', s.sisa <= 8); } };
const isi = h => { panel.innerHTML = h; panel.scrollTop = 0; sisa(); };
const nav = () => `<div class="langkah" role="group" aria-label="Langkah">${LANGKAH.map((n, i) => `<button type="button" data-l="${i}" ${i === langkah ? 'aria-current="step"' : ''} ${i === 4 && langkah !== 4 || langkah === 4 && i < 4 ? 'disabled' : ''}>${n}</button>`).join('')}</div>`;
const pasangNav = () => $$('[data-l]').forEach(b => b.onclick = () => ke(+b.dataset.l));
const ke = n => { langkah = n; adegan.pandang('duduk'); [hTanya, hPeriksa, hSimpul, hProgram, hSoap][n](); };

function hPilih() {
  hentikan(); k = null; ucap(''); hud([]); const n = baca(KUNCI); $('#judul').textContent = 'Simulator Poli KFR'; adegan.pasien({ ...KASUS[0].rupa }); adegan.pandang('pilih');
  isi(`<h2>Pilih pasien</h2><p class="muted">Semua pasien rekaan. Anda punya ${SIM.JATAH} menit poli untuk bertanya dan memeriksa, lalu menyusun program dan SOAP.</p><div class="daft">${KASUS.map((q, i) => `<button type="button" class="kp" data-k="${i}"><span class="brsk"><b>${esc(q.judul)}</b><em>${q.lv}</em></span><small>${esc(q.nama)}, ${q.usia} tahun${n[q.id] != null ? `. Nilai terbaik ${n[q.id]}` : ''}</small></button>`).join('')}</div>`);
  $$('[data-k]').forEach(b => b.onclick = () => mulai(KASUS[+b.dataset.k]));
}
function mulai(q) {
  k = q; s = SIM.baru(); s.uT = acak(k.tanya.map((_, i) => i)); s.uP = acak(k.periksa.map((_, i) => i)); s.uM = acak(k.masalah.map((_, i) => i)); s.uR = acak(k.program.map((_, i) => i));
  $('#judul').textContent = `${k.nama}, ${k.usia} tahun`; adegan.pasien(k.rupa); ke(0); ucap(k.buka, 4); panel.focus({ preventScroll: true });
}

function hTanya() {
  isi(`${nav()}<div class="hsil">Dikonsulkan dengan <b>${esc(k.dxk)}</b>. ${esc(SOAP.ttv(k.V))}${+k.V.nrs ? `, NRS ${k.V.nrs}` : ''}.</div><h2>Apa yang ingin ditanyakan?</h2><p class="muted">Tiap pertanyaan memakai waktu. Pilih yang mengubah keputusan.</p><div class="daft">${s.uT.map(i => { const t = k.tanya[i], sdh = s.tanya.includes(i); return `<button type="button" class="kp ${sdh ? 'sudah' : t[2] > s.sisa ? 'habis' : ''}" data-i="${i}"><span class="brsk"><b>${esc(t[0])}</b><em>${sdh ? 'Sudah' : t[2] + ' menit'}</em></span>${sdh ? `<small>${esc(t[1])}</small>` : ''}</button>`; }).join('')}</div><button type="button" class="btn lebar" id="lanjut">Mulai memeriksa</button>`);
  pasangNav(); $('#lanjut').onclick = () => ke(1);
  $$('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i, t = k.tanya[i], y = panel.scrollTop; if (!s.tanya.includes(i)) { if (t[2] > s.sisa) return ucap('Waktu poli tidak cukup untuk pertanyaan ini.', 0); s.sisa -= t[2]; s.tanya.push(i); hTanya(); panel.scrollTop = y; } ucap(t[1], Math.min(6, t[1].length / 14)); });
}

function hPeriksa() {
  isi(`${nav()}<h2>Pemeriksaan apa yang dipilih?</h2><p class="muted">Pilih yang menjawab masalah pasien ini. Tes bertanda stopwatch Anda jalankan sendiri.</p><div class="daft">${s.uP.map(i => { const e = k.periksa[i], r = s.per[e.id]; return `<button type="button" class="kp ${r ? 'sudah' : e.m > s.sisa ? 'habis' : ''}" data-e="${i}" ${r ? 'disabled' : ''}><span class="brsk"><b>${esc(e.n)}</b><em>${r ? 'Sudah' : e.m + ' menit'}</em></span>${r ? `<small>${esc(r.t.split('\n')[0])}</small>` : e.main ? '<small>Anda yang mengukur</small>' : ''}</button>`; }).join('')}</div><button type="button" class="btn lebar" id="lanjut">Buat simpulan</button>`);
  pasangNav(); $('#lanjut').onclick = () => ke(2);
  $$('[data-e]').forEach(b => b.onclick = () => { const e = k.periksa[+b.dataset.e]; if (e.m > s.sisa) return ucap('Waktu poli tidak cukup untuk pemeriksaan ini.', 0); ucap(''); if (e.main && adegan.jalankan) uji(e); else { s.sisa -= e.m; tafsir(e, e.main ? SIM.ukur(k, e, tanpaUkur(e), SOAP) : e); } });
}
/* tanpa 3D, angka sebenarnya diberikan supaya kasus tetap bisa diselesaikan */
const tanpaUkur = ({ main: m }) => m.j === 'tug' ? m.T : m.j === 'sm' ? 6 / m.v : m.j === 'cst' ? m.n : m.j === 'gon' ? m.a : { lap: 14, benar: 14, t: m.t88 + 5, spo2: 87 };

function tafsir(e, h) {
  isi(`<h2>${esc(e.n)}</h2><div class="hsil"><p>${esc(h.h)}</p></div><p><b>${esc(h.q)}</b></p><div class="daft">${(/^(GOLD )?\d/.test(h.op[0]) ? [...h.op.keys()] : acak([...h.op.keys()])).map(i => `<button type="button" class="kp" data-o="${i}"><b>${esc(h.op[i])}</b></button>`).join('')}</div>`);
  $$('[data-o]').forEach(b => b.onclick = () => {
    const benar = +b.dataset.o === h.ok; s.per[e.id] = { benar, mutu: h.mutu, t: h.t, y: h.y };
    $('.daft').outerHTML = `<div class="hsil"><p class="${benar ? 'benar' : 'salah'}">${benar ? 'Tepat' : `Belum tepat. Jawabannya: ${esc(h.op[h.ok])}`}</p><p>${esc(h.y)}</p>${h.mutu != null ? `<p>Ketelitian mengukur ${Math.round(h.mutu * 100)}%.</p>` : ''}</div><button type="button" class="btn lebar" id="balik">Masukkan ke SOAP</button>`; $('#balik').onclick = () => ke(1); $('#balik').focus({ preventScroll: true });
  });
}

/* ---------- uji yang dijalankan pemain */
function uji(e) {
  const m = e.main, jam = m.j === 'tug' || m.j === 'sm'; let mulaiT = null, n = 0, selesai = false, akhir = null, lalu = {};
  const det = () => (performance.now() - mulaiT) / 1000, tutup = v => { if (selesai) return; selesai = true; hentikan = kosong; adegan.selesai(); hud([]); ucap(''); s.sisa -= e.m; tafsir(e, SIM.ukur(k, e, v, SOAP)); };
  hentikan = () => { selesai = true; adegan.selesai(); hentikan = kosong; };
  adegan.siap(m.j); hud([]);
  isi(`<h2>${esc(e.n)}</h2><p class="muted">${esc(e.ajak)}</p>${m.j === 'gon' ? `<label class="fl">Lengan goniometer: <b id="sdt">0°</b><input type="range" id="gs" min="0" max="180" value="0"></label><button type="button" class="btn lebar" id="catat">Catat sudut</button>` : `<button type="button" class="ketuk" id="aksi"><b id="jm">${m.j === '6m' ? 'Mulai uji' : m.j === 'sm' ? 'Minta jalan' : 'Mulai'}</b><span id="jk"></span></button>${m.j === '6m' ? '<button type="button" class="btn del ghost lebar langsung" id="henti" hidden>Hentikan uji</button>' : ''}`}`);
  const aksi = $('#aksi'), tulis = (a, b = '') => { $('#jm').textContent = a; $('#jk').textContent = b; };
  if (m.j === 'gon') { adegan.jarum(0); adegan.jalankan(m, h => hud([[h.ket]])); $('#gs').oninput = x => { $('#sdt').textContent = x.target.value + '°'; adegan.jarum(+x.target.value); }; $('#catat').onclick = () => tutup(+$('#gs').value); return; }
  const tiap = h => {
    if (selesai) return; lalu = h;
    if (m.j === 'cst') { hud([[h.ket]]); if (h.usai) tutup(n); return; }
    if (m.j === '6m') {
      hud([[`Menit ${Math.floor(h.detik / 60)}:${String(Math.floor(h.detik % 60)).padStart(2, '0')}`], [`SpO2 ${h.spo2}%`, h.spo2 < 88], [`HR ${h.hr}`]]);
      if (h.lelah > .75 && !akhir) { akhir = 1; ucap('Dok... pusing... sesak sekali...', 3); } if (h.usai) tutup({ lap: n, benar: h.benar, t: h.detik, spo2: h.spo2 }); return;
    }
    hud([[h.ket]]); if (mulaiT != null) { tulis(f(det(), 1), 'Ketuk untuk berhenti'); if (h.usai) { akhir ??= performance.now(); if (performance.now() - akhir > 8000) tutup(det()); } }
    else if (h.usai) { ucap('Stopwatch belum dimulai. Pasien diminta mengulang dari awal.', 0); adegan.jalankan(m, tiap); }
  };
  let jalan = false;
  // pointerdown lebih cepat dari click, penting untuk stopwatch. Papan ketik tetap lewat click.
  const tekan = () => {
    if (selesai) return;
    if (!jalan) { jalan = true; adegan.jalankan(m, tiap); ucap(''); if (m.j === 'tug') mulaiT = performance.now(); if (jam) { aksi.classList.toggle('stop', m.j === 'tug'); m.j === 'sm' ? tulis('Mulai stopwatch', 'Tepat di garis hijau') : 0; } else { tulis('0', m.j === '6m' ? 'Lintasan' : 'Berdiri penuh'); const g = $('#henti'); if (g) { g.hidden = false; g.onclick = () => tutup({ lap: n, benar: lalu.benar, t: lalu.detik, spo2: lalu.spo2 }); } } return; }
    if (!jam) { tulis(++n, m.j === '6m' ? 'Lintasan' : 'Berdiri penuh'); return; }
    if (mulaiT == null) { mulaiT = performance.now(); aksi.classList.add('stop'); ucap(''); } else if (det() > .4) tutup(Math.round(det() * 10) / 10);
  };
  aksi.onpointerdown = x => { x.preventDefault(); tekan(); }; aksi.onclick = x => { if (x.detail === 0) tekan(); };
}

const pilihan = (a, urut, sudah) => `<div class="daft">${urut.map(i => `<button type="button" class="kp" data-p="${i}" aria-pressed="${sudah.includes(i)}"><b>${esc(a[i][0])}</b></button>`).join('')}</div>`;
const pasangPilihan = (sudah, cb = kosong) => $$('[data-p]').forEach(b => b.onclick = () => { const i = +b.dataset.p, j = sudah.indexOf(i); j < 0 ? sudah.push(i) : sudah.splice(j, 1); b.setAttribute('aria-pressed', j < 0); cb(); });
function hSimpul() {
  isi(`${nav()}<h2>Masalah pasien ini</h2><p class="muted">Pilih semua yang didukung temuan Anda.</p>${pilihan(k.masalah, s.uM, s.mas)}<h2>Aman untuk mulai program?</h2><div class="daft">${[['lanjut', 'Aman, lanjut program KFR'], ['rujuk', 'Ada kegawatan, rujuk segera']].map(([v, t]) => `<button type="button" class="kp" data-v="${v}" aria-pressed="${s.put === v}"><b>${t}</b></button>`).join('')}</div><button type="button" class="btn lebar" id="lanjut" ${s.put ? '' : 'disabled'}>Susun program</button>`);
  pasangNav(); pasangPilihan(s.mas); $$('[data-v]').forEach(b => b.onclick = () => { s.put = b.dataset.v; $$('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lanjut').disabled = false; }); $('#lanjut').onclick = () => ke(3);
}
function hProgram() {
  const siap = () => $('#lanjut').disabled = !s.prog.length || !s.put;
  isi(`${nav()}<h2>Apa yang Anda lakukan hari ini?</h2><p class="muted">Pilih sedikitnya empat yang tepat. Pilihan yang berbahaya membatasi nilai akhir.${s.put ? '' : ' Keputusan keamanan di Simpulan belum dipilih.'}</p>${pilihan(k.program, s.uR, s.prog)}<button type="button" class="btn lebar" id="lanjut">Selesai dan lihat SOAP</button>`);
  pasangNav(); pasangPilihan(s.prog, siap); siap(); $('#lanjut').onclick = () => ke(4);
}

function hSoap() {
  const n = SIM.nilai(k, s), g = SOAP.susun(SIM.pasien(k, s, DATA.kond.find(x => x.id === k.kond))), teks = `SIMULASI, pasien rekaan\n${SOAP.kepala(k)}\n\n` + Object.entries(g).map(([j, t]) => `${j}:\n${t}`).join('\n\n');
  const a = baca(KUNCI); a[k.id] = Math.max(a[k.id] || 0, n.total); try { localStorage[KUNCI] = JSON.stringify(a); } catch { /* mode privat: nilai tidak tersimpan */ }
  ucap(n.bahaya.length ? 'Dok, saya kok jadi takut ya.' : k.darurat ? (n.putus ? 'Terima kasih sudah cepat merujuk saya, Dok.' : 'Dok, kaki saya makin tidak terasa.') : n.total >= 70 ? 'Terima kasih, Dok. Saya paham latihannya.' : 'Baik, Dok. Nanti diperiksa lagi ya.');
  isi(`${nav()}<div class="nilai"><b>${n.total}</b><div><div class="bint" role="img" aria-label="${n.bintang} dari 3 bintang">${'★'.repeat(n.bintang)}<i>${'★'.repeat(3 - n.bintang)}</i></div>${n.dipotong ? `<span>Dibatasi ${n.batas} karena ${n.bahaya.length ? 'ada pilihan berbahaya' : 'kegawatan terlewat'}</span>` : ''}</div></div>
  <div class="hsil"><p><b class="${n.putus ? 'benar' : 'salah'}">${n.putus ? 'Keputusan keamanan tepat.' : 'Keputusan keamanan keliru.'}</b> ${esc(k.alasan)}</p>${n.bahaya.length ? `<p class="salah">Berbahaya</p><ul>${n.bahaya.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>
  <div class="hsil"><div class="bgn">${n.bagian.map(b => `<span>${b.n}</span><span>${Math.round(b.x * 100)}%</span><i><s style="width:${b.x * 100}%"></s></i>`).join('')}</div></div>
  ${n.lewat.length ? `<div class="hsil"><b>Yang bisa diperbaiki</b><ul>${n.lewat.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
  <h2>SOAP dari pemeriksaan Anda</h2><p class="muted">Hanya berisi yang Anda tanyakan dan periksa.${k.darurat ? '' : ' Tujuan dan kewaspadaan diambil dari data tatalaksana.'}</p><textarea class="txt" readonly aria-label="Teks SOAP">${esc(teks)}</textarea>
  <div class="btnrow"><button type="button" class="btn ghost" id="salin">Salin SOAP</button><button type="button" class="btn ghost" id="ulang">Ulangi kasus</button><button type="button" class="btn" id="lain">Pasien lain</button></div>`);
  $('#salin').onclick = async e => { try { await navigator.clipboard.writeText(teks); e.target.textContent = 'Tersalin'; } catch { $('textarea').select(); } }; $('#ulang').onclick = () => mulai(k); $('#lain').onclick = hPilih;
}
hPilih();
