/* Hitungan dan penyusun teks. Tanpa DOM, supaya bisa diuji dengan node. */
const SOAP = (() => {
  const f = (x, d = 1) => Number(x).toLocaleString('id-ID', { maximumFractionDigits: d });
  const angka = s => { if (s === '' || s == null) return null; const v = parseFloat(String(s).replace(',', '.')); return Number.isFinite(v) ? v : null; };
  const isi = s => String(s ?? '').trim();

  function umur(lahir, pada) {
    const a = new Date(lahir + 'T00:00'), b = new Date(pada + 'T00:00');
    if (isNaN(a) || isNaN(b) || a > b) return null;
    let bl = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
    if (b.getDate() < a.getDate()) bl--;
    return { th: Math.floor(bl / 12), bl: bl % 12 };
  }
  const usia = p => { const u = p.lahir && umur(p.lahir, p.tgl); return u ? u.th : angka(p.usia); };
  function imt(bb, tb, th) {
    bb = angka(bb); tb = angka(tb); if (!bb || !tb) return null;
    const v = Math.round(bb / (tb / 100) ** 2 * 10) / 10;
    return { v, k: th != null && th < 18 ? '' : v < 18.5 ? 'berat badan kurang' : v < 23 ? 'normal' : v < 25 ? 'berat lebih' : v < 30 ? 'obesitas I' : 'obesitas II' };
  }

  /* d jarak (m), jk 'L'/'P', th, bb, tb, rumus prediksi 'auto'|'nus'|'enr', vo 'cahalin'|'nus'|'paru' */
  function enam({ d, jk, th, bb, tb, pred = 'auto', vo = 'cahalin', s0, s1, lalu, h1, hr1 }) {
    d = angka(d); if (d == null) return null;
    [th, bb, tb, s0, s1, lalu, h1, hr1] = [th, bb, tb, s0, s1, lalu, h1, hr1].map(angka);
    const r = { d, ms: d / 360, kmj: d / 100, cat: [] }, p = jk === 'P' ? 1 : 0;
    const lengkap = th != null && bb && tb && jk;
    const rp = pred === 'auto' ? (th != null && th > 50 ? 'enr' : 'nus') : pred;
    if (lengkap && th >= 18) {
      if (rp === 'nus') { r.pred = 586.254 + 0.622 * bb - 0.265 * tb - 63.343 * p + 0.117 * th; r.rumus = 'Nusdwinuringtyas'; if (th > 50) r.luar = 'rumus untuk usia 18-50 tahun'; }
      else { r.pred = p ? 2.11 * tb - 2.29 * bb - 5.78 * th + 667 : 7.57 * tb - 5.02 * th - 1.76 * bb - 309; r.lln = r.pred - (p ? 139 : 153); r.rumus = 'Enright'; if (th < 40 || th > 80) r.luar = 'rumus untuk usia 40-80 tahun'; }
      r.pc = d / r.pred * 100;
    }
    if (vo === 'nus' && lengkap) { r.vo2 = 0.053 * d + 0.022 * th + 0.032 * tb - 0.164 * bb - 2.228 * p - 2.287; r.rv = 'Nusdwinuringtyas 2011'; }
    else if (vo === 'paru') { r.vo2 = 0.006 * d * 3.28084 + 3.38; r.rv = 'Cahalin 1995'; }
    else if (vo === 'cahalin') { r.vo2 = 0.03 * d + 3.98; r.rv = 'Cahalin 1996'; }
    if (r.vo2 != null) r.mets = r.vo2 / 3.5;
    const t = (c, x) => r.cat.push([c, x]);
    if (r.pc != null) {
      if (r.lln != null) t(d < r.lln ? 'bad' : '', d < r.lln ? `Jarak di bawah batas bawah normal (${f(r.lln, 0)} m)` : `Jarak di atas batas bawah normal (${f(r.lln, 0)} m)`);
      else t(r.pc >= 85 ? '' : r.pc >= 77 ? 'warn' : 'bad', r.pc >= 85 ? 'Jarak dalam rentang normal (≥85% prediksi)' : r.pc >= 77 ? 'Jarak di bawah normal (77-85% prediksi)' : 'Jarak jauh di bawah normal (<77% prediksi)');
    }
    if (d < 300) t('bad', 'Jarak <300 m, kapasitas fungsional sangat terbatas');
    if (s1 != null) {
      const dr = s0 != null ? s0 - s1 : null;
      if (s1 < 88 || dr >= 4) t('bad', `Desaturasi saat uji jalan (SpO2 terendah ${f(s1, 0)}%${dr != null ? `, turun ${f(dr, 0)}%` : ''})`);
      else if (dr != null) t('', 'Tidak ada desaturasi bermakna');
    }
    if (h1 != null && hr1 != null) r.hrr = h1 - hr1;
    if (lalu != null) { const c = d - lalu; r.ubah = c; t(c <= -30 ? 'bad' : c >= 30 ? '' : 'warn', `${c >= 0 ? 'Naik' : 'Turun'} ${f(Math.abs(c), 0)} m dari uji sebelumnya, ${Math.abs(c) >= 30 ? 'bermakna klinis' : 'belum bermakna klinis'} (ambang 30 m)`); }
    return r;
  }
  const borg = b => b && [b[0], b[1], b[2]].some(x => isi(x) !== '') ? `Borg usaha ${isi(b[0]) || '-'}, sesak ${isi(b[1]) || '-'}, kaki lelah ${isi(b[2]) || '-'}` : '';
  const ttv = v => [isi(v.td) && `TD ${v.td} mmHg`, isi(v.hr) && `HR ${v.hr} x/menit`, isi(v.rr) && `RR ${v.rr} x/menit`, isi(v.spo2) && `SpO2 ${v.spo2}%`, isi(v.suhu) && `suhu ${v.suhu} °C`].filter(Boolean).join(', ');
  function teksEnam(w, r) {
    const b = [`Uji jalan 6 menit (6MWT)${isi(w.lint) ? `, lintasan ${w.lint} m` : ''}${isi(w.alat) ? `, ${w.alat}` : ''}${isi(w.o2) ? `, O2 ${w.o2}` : ''}`];
    const baris = (n, v, q) => { const s = [ttv(v), borg(q)].filter(Boolean).join('; '); if (s) b.push(`  ${n}: ${s}`); };
    baris('Sebelum', w.a, w.a.borg); baris('Setelah', w.b, w.b.borg);
    b.push(`  Jarak ${f(r.d, 1)} m${r.pc != null ? ` (${f(r.pc, 0)}% dari prediksi ${f(r.pred, 0)} m, ${r.rumus}${r.luar ? `; ${r.luar}` : ''})` : ''}, kecepatan ${f(r.ms, 2)} m/detik`);
    if (r.vo2 != null) b.push(`  Estimasi VO2 ${f(r.vo2)} mL/kg/menit, ${f(r.mets)} METs (${r.rv})`);
    const l = [w.stop ? `dihentikan pada ${w.stop}${isi(w.alasan) ? ` karena ${w.alasan}` : ''}` : isi(w.alasan) && `gejala: ${w.alasan}`, `istirahat ${w.ist || 0} kali`, isi(w.s1) && `SpO2 terendah ${w.s1}%`, r.hrr != null && `pemulihan HR menit 1: ${f(r.hrr, 0)} x/menit`].filter(Boolean);
    b.push('  ' + l.join(', ').replace(/^./, c => c.toUpperCase()));
    if (r.cat.length) b.push('  Interpretasi: ' + r.cat.map(c => c[1]).join('. ') + '.');
    return b.join('\n');
  }

  /* satu hasil instrumen menjadi satu baris */
  const PRIB = /^(usia|umur|berat badan|berat \(|tinggi badan|tinggi \(|bb\b|tb\b|jenis kelamin|sex\b)/i;
  const SAT = /^(detik|menit|hari|cm|mm|m|kg|L|mmHg|mg\/dL|mg\/L|mm\/jam|derajat|°|%|balok|x\/menit|kali\/menit|m\/detik|km\/jam|watt|mL|METs)(?=$|[\s,;])/;
  const rapi = l => l.replace(/\s+/g, ' ').replace(/^\d{1,2}\.?\s*(?=[A-Z])/, '').replace(/[,;]?\s*(opsional|bila (ada|sudah|diketahui|ingin|belum)[^()]*|kosongkan[^()]*)(?=\)|$)/gi, '').replace(/\s*\(\s*\)/g, '').replace(/[:,\s]+$/, '');
  /* tanda panah dan angka kecil sering rusak saat ditempel ke RME */
  const polos = t => t.replace(/₂/g, '2').replace(/\s*→\s*(?=[\d+-])/g, ' menjadi ').replace(/\s*→\s*/g, ': ').replace(/\s+·\s+|\s+—\s+/g, ', ');
  /* rinci: teks temuan per butir bila hasil ringkas saja tidak cukup (ROM, MMT, tes khusus, refleks) */
  function ringkas(r, nama, rinci) {
    const big = isi(r.big).replace(/\s+/g, ' ').replace(/^Kesimpulan(?=[A-Z])/, ''); if (rinci) return polos(`${nama}: ${rinci}`);
    const ang = v => /^-?\d+([.,]\d+)?$/.test(v), inp = (r.in || []).map(([l, v]) => [rapi(l), isi(v)]).filter(([l]) => !PRIB.test(l));
    const num = inp.filter(x => ang(x[1])), pil = inp.filter(x => !ang(x[1]) && !/^(Pilih|—|-|Tidak)$/.test(x[1])), cek = pil.filter(x => x[1] === 'ya');
    const pakai = inp.length <= 8 ? [...pil, ...num] : cek.length ? cek.slice(0, 12) : num.length <= 4 && pil.length > 8 ? num : [];
    const det = pakai.map(([l, v]) => {
      if (v === 'ya') return l; if (!ang(v)) return `${l}${/\?$/.test(l) ? '' : ':'} ${v.replace(/^·\s*\((.*)\)$/, '$1')}`;
      const m = l.match(/^(.*?)\s*\(([^()]*)\)(.*)$/), u = m && m[2].match(SAT); v = v.replace('.', ',');
      return u ? `${m[1]}${m[3]} ${v}${/[%°]/.test(u[1]) ? '' : ' '}${u[1]}` : `${l} ${v}`;
    }).join('; ');
    const sama = t => t.toLowerCase().replace(/[^a-z0-9]/g, ''), h = big || isi(r.txt).split('\n')[0];
    return polos(`${sama(h).startsWith(sama(nama)) ? '' : nama + ': '}${h}${det ? ` (${det})` : ''}`);
  }

  const blok = (j, s, sela = ' ') => isi(s) ? `${j}:${isi(s).includes('\n') || sela === '\n' ? '\n' : ' '}${isi(s)}` : '';
  const daftar = s => isi(s).split('\n').map(x => x.trim()).filter(Boolean).map(x => /^(-|\d+[.)])\s/.test(x) ? x : '- ' + x).join('\n');
  const gabung = a => a.filter(Boolean).join('\n');
  function susun(p) {
    const s = p.S, v = p.V, o = p.O, a = p.A, r = p.P, im = imt(p.bb, p.tb, usia(p));
    return {
      S: gabung([blok('Keluhan utama', s.ku), blok('Riwayat penyakit sekarang', s.rps), blok('Riwayat penyakit dahulu', s.rpd), blok('Riwayat obat dan alergi', s.obat), blok('Riwayat keluarga', s.rpk),
        blok('Riwayat fungsional', s.fungsi), blok('Sosial dan pekerjaan', s.sosial), blok('Harapan pasien', s.harap)]),
      O: gabung([gabung([[isi(v.ku) && `Keadaan umum ${v.ku}`, isi(v.kes) && `kesadaran ${v.kes}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()),
        ttv(v), isi(v.nrs) !== '' && `Nyeri NRS ${v.nrs}/10${isi(v.nyeriDi) ? ` di ${v.nyeriDi}` : ''}`,
        [isi(p.bb) && `BB ${String(p.bb).replace('.', ',')} kg`, isi(p.tb) && `TB ${String(p.tb).replace('.', ',')} cm`, im && `IMT ${f(im.v)} kg/m²${im.k ? ` (${im.k}, Asia-Pasifik)` : ''}`].filter(Boolean).join(', ')]),
        blok('Kepala dan leher', o.kepala), blok('Cor', o.cor), blok('Pulmo', o.pulmo), blok('Abdomen', o.abdomen), blok('Ekstremitas', o.ekstremitas), blok('Ambulasi', o.ambulasi), blok('Status lokalis', o.lokalis), blok('Status neurologis', o.neuro),
        p.res.length ? 'Uji fungsi dan skoring:\n' + p.res.map(x => '- ' + x.teks).join('\n') : '', blok('Pemeriksaan penunjang', o.penunjang)]),
      A: gabung([blok('Diagnosis pengonsul', p.dxk), blok('Diagnosis medis', a.medis), blok('Gangguan fungsi dan struktur tubuh', daftar(a.fungsi), '\n'), blok('Keterbatasan aktivitas', daftar(a.aktivitas), '\n'), blok('Hambatan partisipasi', daftar(a.partisipasi), '\n'), blok('Faktor penyulit', a.penyulit)]),
      P: gabung([blok('Tujuan', daftar(r.tujuan), '\n'), blok('Program KFR', daftar(r.program), '\n'), blok('Medikamentosa', daftar(r.obat), '\n'), blok('Edukasi', daftar(r.edukasi), '\n'), blok('Kewaspadaan dan pemantauan', daftar(r.pantau), '\n'), blok('Evaluasi dan kontrol', r.kontrol)]),
    };
  }
  /* resume pendek untuk dibacakan saat visite, tiap pokok satu baris */
  function resume(p) {
    const s = p.S, v = p.V, o = p.O, a = p.A, r = p.P, u = usia(p), jalin = t => isi(t).split('\n').map(x => x.trim().replace(/^(-|\d+[.)])\s+/, '').replace(/[.;]+$/, '')).filter(Boolean).join('; ');
    // hasil beberapa baris (6MWT): cukup jarak, VO2, dan interpretasinya
    const hasil = t => { const b = isi(t).split('\n').map(x => x.trim()); return jalin(b.length < 2 ? b[0] : [b[0].split(',')[0] + ': ' + (b.filter(x => /^(Jarak|Estimasi|Interpretasi)/.test(x)).join('. ').replace('Interpretasi: ', '') || b.slice(1).join('. '))].join('')); };
    const baris = (j, ...t) => { const x = t.map(jalin).filter(Boolean); return x.length && `${j}: ${x.join('. ')}.`; };
    return gabung([
      [isi(p.nama) || 'Tanpa nama', p.jk && (p.jk === 'P' ? 'perempuan' : 'laki-laki'), u != null && `${u} tahun`, isi(p.rm) && `RM ${p.rm}`, isi(p.ruang)].filter(Boolean).join(', ') + '.',
      baris('Dikonsulkan dengan', p.dxk), baris('Keluhan', s.ku, s.rps), baris('Riwayat', s.rpd), baris('Fungsi sebelumnya', s.fungsi),
      baris('Keadaan saat diperiksa', [isi(v.ku) && `keadaan umum ${v.ku}`, isi(v.kes), ttv(v), isi(v.nrs) !== '' && `nyeri NRS ${v.nrs}/10${isi(v.nyeriDi) ? ` di ${v.nyeriDi}` : ''}`].filter(Boolean).join(', ')),
      baris('Pemeriksaan', o.ambulasi && `ambulasi ${o.ambulasi}`, o.lokalis, o.neuro), ...p.res.map(x => `- ${hasil(x.teks)}.`), baris('Penunjang', o.penunjang),
      baris('Diagnosis', a.medis), baris('Masalah fungsi', a.fungsi), baris('Keterbatasan aktivitas', a.aktivitas), baris('Hambatan partisipasi', a.partisipasi), baris('Penyulit', a.penyulit),
      baris('Tujuan', r.tujuan), baris('Program', r.program), baris('Obat', r.obat), baris('Edukasi', r.edukasi), baris('Kewaspadaan', r.pantau), baris('Evaluasi', r.kontrol)]);
  }
  /* baris hasil baca foto: nama isian di depan baris dibuang, tanggal diubah ke bentuk isian tanggal */
  const tanpaLabel = t => isi(t).replace(/^(nama( pasien| lengkap)?|no\.? ?(rm|rekam medis)|nomor rm|rm|(tanggal|tgl\.?) ?lahir|ttl|ruang(an)?|poli|diagnos[ai]s?( (kerja|masuk|utama|medis|sementara))?|dx|keluhan utama|ku|rps|rpd|riwayat penyakit (sekarang|dahulu)|terapi|obat|lab(oratorium)?|penunjang)\s*[:;=]\s*/i, '');
  function tanggal(t) {
    const B = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'], m = isi(t).match(/(\d{1,2})[\s\/.-]+(\d{1,2}|[a-z]{3,9})[\s\/.-]+(\d{4})/i); if (!m) return '';
    const b = /\d/.test(m[2]) ? +m[2] : B.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, d = new Date(Date.UTC(+m[3], b - 1, +m[1]));
    return b > 0 && d.getUTCMonth() === b - 1 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : '';
  }
  function kepala(p) {
    const u = p.lahir && umur(p.lahir, p.tgl), th = u ? (u.th < 5 ? `${u.th} tahun ${u.bl} bulan` : `${u.th} tahun`) : isi(p.usia) && `${p.usia} tahun`;
    return [[isi(p.nama), isi(p.rm) && `RM ${p.rm}`, p.jk && (p.jk === 'P' ? 'Perempuan' : 'Laki-laki'), th].filter(Boolean).join(', '),
      [p.tgl && new Date(p.tgl + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), isi(p.ruang), isi(p.dpjp) && `DPJP ${p.dpjp}`, isi(p.spv) && `SPV KFR ${p.spv}`].filter(Boolean).join(', ')].filter(Boolean).join('\n');
  }
  return { f, angka, isi, umur, usia, imt, enam, teksEnam, ringkas, susun, resume, tanpaLabel, tanggal, kepala, ttv };
})();
if (typeof module !== 'undefined') module.exports = SOAP;
