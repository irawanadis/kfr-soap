/* Ruang periksa dan pasien 3D, dibuat dari bentuk dasar three.js. Satuan meter, pasien menghadap sumbu x saat berjalan. */
import * as T from './three.js';

const PAHA = .42, BETIS = .40, KAKI = .08, TAU = Math.PI * 2;
const campur = (a, b, t) => a + (b - a) * t, halus = t => t * t * (3 - 2 * t), jepit = x => Math.max(0, Math.min(1, x));
const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .85, ...o });
const bentuk = (g, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(g, m); a.position.set(x, y, z); a.castShadow = true; return a; };
const kapsul = (r, p, m) => bentuk(new T.CapsuleGeometry(r, p, 5, 14), m);

/* gaya jalan: a ayunan panggul, k tekukan lutut, w condong badan, t ayunan lengan, l panjang siklus (m) */
const GAYA = {
  biasa: { a: .42, k: .95, w: .03, t: .35, l: 1.25 }, pincang: { a: .32, k: .7, w: .08, t: .22, l: .95, goyang: .13 }, hemi: { a: .26, k: .75, w: .07, t: .2, l: .75, hemi: 1 },
  sesak: { a: .3, k: .8, w: .2, t: .16, l: .95 }, parkinson: { a: .15, k: .45, w: .36, t: .02, l: .42, tekuk: .3 }, seret: { a: .3, k: 1.3, w: .22, t: .15, l: .85, kulai: .6 },
};

function buatPasien(r) {
  const akar = new T.Group(), kulit = mat(0xb9805c), baju = mat(r.baju), celana = mat(r.rok), gelap = mat(0x1e1720, { roughness: .4 }), sepatu = mat(0xf2ecf0);
  const badan = new T.Group(), dada = new T.Group(), kepala = new T.Group(); akar.add(badan); badan.add(dada);
  const pinggul = kapsul(.135, .1, celana); pinggul.rotation.z = Math.PI / 2; badan.add(pinggul);
  const perut = kapsul(.15, .26, baju); perut.position.y = .25; perut.scale.set(1.12, 1, .84); dada.add(perut);
  const pundak = kapsul(.085, .24, baju); pundak.rotation.z = Math.PI / 2; pundak.position.y = .47; dada.add(pundak);
  dada.add(bentuk(new T.CylinderGeometry(.045, .05, .12, 14), kulit, 0, .58)); kepala.position.y = .63; dada.add(kepala);
  const muka = bentuk(new T.SphereGeometry(.112, 26, 20), kulit, 0, .1); muka.scale.set(.92, 1.12, .96); kepala.add(muka);
  const mata = [-1, 1].map(s => { const m = bentuk(new T.SphereGeometry(.0125, 10, 8), gelap, s * .038, .115, .102); kepala.add(m); return m; });
  const alis = [-1, 1].map(s => { const m = bentuk(new T.BoxGeometry(.034, .007, .01), gelap, s * .038, .15, .102); kepala.add(m); return m; });
  const mulut = bentuk(new T.CapsuleGeometry(.006, .032, 3, 8), mat(0x8c4a44), 0, .05, .103); mulut.rotation.z = Math.PI / 2; kepala.add(mulut, bentuk(new T.SphereGeometry(.016, 10, 8), kulit, 0, .088, .112));
  if (r.jilbab) {
    const kain = mat(r.jilbab), tutup = bentuk(new T.SphereGeometry(.135, 26, 18, 0, TAU, 0, Math.PI * .62), kain, 0, .115, -.022); tutup.rotation.x = -.5; tutup.scale.set(.98, 1.1, 1); kepala.add(tutup);
    const dagu = bentuk(new T.TorusGeometry(.1, .032, 12, 26), kain, 0, .085, .03); dagu.scale.set(.92, 1.16, 1); kepala.add(dagu); dada.add(bentuk(new T.ConeGeometry(.2, .24, 24), kain, 0, .58, .01));
  } else {
    const rambut = bentuk(new T.SphereGeometry(.119, 26, 18, 0, TAU, 0, Math.PI * .5), mat(r.rambut), 0, .125, -.016); rambut.rotation.x = -.38; rambut.scale.set(.97, 1.1, 1); kepala.add(rambut);
    if (r.jalan === 'biasa') kepala.add(bentuk(new T.SphereGeometry(.055, 16, 12), mat(r.rambut), 0, .12, -.135));
  }
  // model menghadap +z, jadi sisi kanan pasien ada di -x
  const sisi = s => {
    const panggul = new T.Group(), lutut = new T.Group(), tumit = new T.Group(), bahu = new T.Group(), siku = new T.Group();
    panggul.position.x = s * .088; badan.add(panggul); const pa = kapsul(.076, PAHA - .13, celana); pa.position.y = -PAHA / 2; panggul.add(pa); lutut.position.y = -PAHA; panggul.add(lutut);
    const be = kapsul(.056, BETIS - .1, celana); be.position.y = -BETIS / 2; lutut.add(be); tumit.position.y = -BETIS; lutut.add(tumit);
    const te = kapsul(.044, .13, sepatu); te.rotation.x = Math.PI / 2; te.position.set(0, -.036, .055); tumit.add(te);
    bahu.position.set(s * .2, .47, 0); dada.add(bahu); const la = kapsul(.049, .2, baju); la.position.y = -.13; bahu.add(la); siku.position.y = -.27; bahu.add(siku);
    const lb = kapsul(.037, .17, kulit); lb.position.y = -.11; siku.add(lb); siku.add(bentuk(new T.SphereGeometry(.046, 14, 10), kulit, 0, -.25));
    return { panggul, lutut, tumit, bahu, siku };
  };
  const R = sisi(-1), L = sisi(1);
  return { akar, badan, dada, kepala, mata, alis, mulut, R, L, kulit, warna: new T.Color(0xb9805c) };
}

/* kaki dan tinggi panggul dihitung dari sudut sendi, telapak selalu menempel lantai */
function pasangKaki(p, s, panggul, lutut, buka = 0, kulai = 0) { const k = p[s]; k.panggul.rotation.set(-panggul, 0, buka * (s === 'R' ? -1 : 1)); k.lutut.rotation.x = lutut; k.tumit.rotation.x = panggul - lutut + kulai; return PAHA * Math.cos(panggul) + BETIS * Math.cos(panggul - lutut) + KAKI; }
function lengan(p, s, depan, siku, buka = .1) { const k = p[s]; k.bahu.rotation.set(-depan, 0, buka * (s === 'R' ? -1 : 1)); k.siku.rotation.x = -siku; }

/* s 0 duduk, 1 berdiri. sandar: posisi x kaki tetap selama bangun */
function posisiDuduk(p, s, x = 0, sandar = .42) {
  const h = (1 - s) * Math.PI / 2, y = pasangKaki(p, 'R', h, h); pasangKaki(p, 'L', h, h); p.badan.position.y = y; p.badan.rotation.z = 0;
  p.akar.position.x = x + sandar - PAHA * Math.sin(h); p.dada.rotation.set(Math.sin(s * Math.PI) * .62 + .04, 0, 0); p.kepala.rotation.x = -Math.sin(s * Math.PI) * .3;
  const d = (1 - s) * .32; lengan(p, 'R', d + .05, (1 - s) * .6 + .12); lengan(p, 'L', d + .05, (1 - s) * .6 + .12);
}
function posisiJalan(p, g, jarak) {
  const f = jarak / g.l * TAU; let y = 0;
  for (const [s, o] of [['R', 0], ['L', Math.PI]]) {
    const a = f + o, kena = g.hemi && s === 'R', ayun = Math.max(0, Math.cos(a)), t = g.tekuk || 0;
    const pg = Math.sin(a) * (kena ? g.a * .8 : g.a) + t * .5 + (g.kulai ? ayun * .25 : 0), lu = ayun * (kena ? .12 : g.k) + t + .05;
    y = Math.max(y, pasangKaki(p, s, pg, lu, kena ? ayun * .3 : 0, ayun * (g.kulai || 0)));
    if (kena) lengan(p, s, .35, 1.5, -.05); else lengan(p, s, -Math.sin(a) * g.t + (t ? .25 : 0), t ? 1.1 : .3);
  }
  p.badan.position.y = y; p.badan.rotation.z = (g.goyang || .03) * Math.max(-.3, Math.sin(f - 1.2)); p.dada.rotation.set(g.w, 0, 0); p.kepala.rotation.x = -g.w * .5;
}

function buatRuang(adegan) {
  const lantai = bentuk(new T.PlaneGeometry(24, 12), mat(0xd9b99b, { roughness: .6 }), 8, 0, 2); lantai.rotation.x = -Math.PI / 2; lantai.receiveShadow = true; adegan.add(lantai);
  const papan = mat(0xc4a082); for (let i = -4; i < 16; i++) { const g = bentuk(new T.PlaneGeometry(24, .012), papan, 8, .002, i * .5 - 2); g.rotation.x = -Math.PI / 2; g.castShadow = false; adegan.add(g); }
  const dinding = mat(0xf6e6ee), lis = mat(0xa5367a), pasang = (w, h, x, y, z, m, ry = 0, t = .04) => { const d = bentuk(new T.BoxGeometry(w, h, t), m, x, y, z); d.rotation.y = ry; d.receiveShadow = true; adegan.add(d); return d; };
  pasang(24, 3.4, 10, 1.7, -2, dinding); pasang(12, 3.4, -1.9, 1.7, 3, dinding, Math.PI / 2); pasang(24, .09, 10, .95, -1.96, lis); pasang(12, .09, -1.86, .95, 3, lis, Math.PI / 2);
  // jendela senja, sama seperti pita judul aplikasi
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), lg = g.createLinearGradient(0, 0, 0, 256);
  [[0, '#4a2266'], [.45, '#a83b7a'], [.8, '#f0704f'], [1, '#ffbe7a']].forEach(([o, w]) => lg.addColorStop(o, w)); g.fillStyle = lg; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff0b8'; g.beginPath(); g.arc(380, 170, 26, 0, TAU); g.fill();
  g.fillStyle = '#6d3270'; g.beginPath(); g.moveTo(0, 256); [[0, 215], [120, 190], [210, 130], [235, 138], [330, 200], [430, 185], [512, 215], [512, 256]].forEach(q => g.lineTo(...q)); g.fill();
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const kusen = mat(0x3a1f4d);
  for (const x of [1.6, 5.4, 9.2]) { pasang(2.1, 1.15, x, 1.95, -1.95, kusen); const k = bentuk(new T.PlaneGeometry(1.96, 1.01), new T.MeshBasicMaterial({ map: tx }), x, 1.95, -1.92); k.castShadow = false; adegan.add(k); pasang(.04, 1.05, x, 1.95, -1.91, kusen); }
  // kursi
  const kayu = mat(0x7746b8), besi = mat(0x8f8796, { metalness: .5, roughness: .4 }), kursi = new T.Group();
  kursi.add(bentuk(new T.BoxGeometry(.46, .05, .46), kayu, 0, .39), bentuk(new T.BoxGeometry(.05, .5, .46), kayu, -.24, .72)); for (const x of [-.2, .2]) for (const z of [-.2, .2]) kursi.add(bentuk(new T.CylinderGeometry(.016, .016, .38, 10), besi, x, .19, z)); adegan.add(kursi);
  // tempat tidur periksa, bola, palang sejajar, rak beban
  const bed = new T.Group(); bed.add(bentuk(new T.BoxGeometry(.75, .12, 1.9), mat(0x14796d), 0, .62), bentuk(new T.BoxGeometry(.6, .09, .36), mat(0xffffff), 0, .72, -.68), bentuk(new T.BoxGeometry(.65, .5, 1.7), mat(0xece2ea), 0, .3)); bed.position.set(-1.3, 0, 1.6); adegan.add(bed);
  adegan.add(bentuk(new T.SphereGeometry(.33, 30, 22), mat(0xcc3f4d, { roughness: .45 }), 3.5, .33, -1.5), bentuk(new T.SphereGeometry(.24, 30, 22), mat(0x3b62c4, { roughness: .45 }), 4.1, .24, -1.6));
  for (const z of [-1.1, -1.65]) { const b = bentuk(new T.CylinderGeometry(.02, .02, 2.4, 12), besi, 7.3, .88, z); b.rotation.z = Math.PI / 2; adegan.add(b); for (const x of [6.3, 8.3]) adegan.add(bentuk(new T.CylinderGeometry(.018, .018, .88, 10), besi, x, .44, z)); }
  for (const s of [1, -1]) adegan.add(bentuk(new T.CylinderGeometry(.13, .11, .26, 18), mat(0xe9dfe6), -1.45, .13, -1.5 + (s + 1) * .001)); for (const [y, z] of [[.5, -1.42], [.62, -1.58], [.55, -1.5]]) { const d = bentuk(new T.SphereGeometry(.17, 14, 10), mat(0x2f8f6b), -1.45, y, z); d.scale.set(.75, 1.2, .75); adegan.add(d); }
}

export function buat(kanvas, tenang) {
  const r = new T.WebGLRenderer({ canvas: kanvas, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const adegan = new T.Scene(); adegan.background = new T.Color(0xf3dfe9); const kam = new T.PerspectiveCamera(38, 1, .1, 60);
  adegan.add(new T.HemisphereLight(0xfff4f8, 0xc9a58c, 1.9)); const surya = new T.DirectionalLight(0xffe7cf, 2.1); surya.position.set(3, 5, 4); surya.castShadow = true; surya.shadow.mapSize.set(1024, 1024); Object.assign(surya.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, far: 14 }); surya.shadow.bias = -.0006; surya.shadow.normalBias = .03; adegan.add(surya, surya.target);
  buatRuang(adegan);
  // alat bantu uji: garis lantai, kerucut, goniometer
  const garis = (x, w) => { const g = bentuk(new T.PlaneGeometry(.07, 1.1), new T.MeshBasicMaterial({ color: w }), x, .006, 0); g.rotation.x = -Math.PI / 2; g.castShadow = false; return g; }, kerucut = x => { const g = new T.Group(); g.add(bentuk(new T.ConeGeometry(.11, .34, 20), mat(0xf0704f), 0, .18), bentuk(new T.BoxGeometry(.27, .03, .27), mat(0xf0704f), 0, .015)); g.position.set(x, 0, -.5); return g; };
  const alat = { tug: [garis(3.3, 0xa5367a), kerucut(3.45)], sm: [garis(2.6, 0x14796d), garis(8.6, 0xcc3f4d)], '6m': [kerucut(.6), kerucut(5.2)], gon: [] }, gon = new T.Group(), batang = w => { const g = new T.Group(); g.add(bentuk(new T.BoxGeometry(.012, .5, .035), new T.MeshBasicMaterial({ color: w }), 0, -.25)); gon.add(g); return g; };
  batang(0x271438); const jarum = batang(0xcc3f4d); gon.add(bentuk(new T.CylinderGeometry(.045, .045, .02, 20).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x271438 }))); alat.gon.push(gon);
  Object.values(alat).flat().forEach(a => { a.visible = false; adegan.add(a); });

  let p = null, gaya = GAYA.biasa, pandang = 'duduk', kerja = null, mulai = 0, bicara = 0, x0 = 0; const mata = new T.Vector3(2.5, 1.35, 1.7), lihat = new T.Vector3(.1, .85, 0), m2 = new T.Vector3(), l2 = new T.Vector3();
  const KAM = { duduk: () => [2.15, 1.2, 1.55, .12, .74, 0], pilih: () => [3.3, 1.5, 2.6, .3, .85, 0], tug: () => [1.9, 1.35, 6.2, 1.75, .95, 0], sm: () => [x0 + .5, 1.3, 4.9, x0 + .35, .8, 0], '6m': () => [2.9, 1.5, 7, 2.9, 1, 0], cst: () => [2.6, 1.15, 3.6, .2, .88, 0], gon: () => [3.9, 1.25, 0, .4, 1.1, 0] };
  const ukuran = () => { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return; const q = r.getPixelRatio(); if (kanvas.width !== Math.floor(w * q) || kanvas.height !== Math.floor(h * q)) { r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); } };

  /* tiap uji: fungsi (detik) yang memasang pose, mengembalikan keterangan keadaan */
  const jalanKe = (x, arah, jarak) => { p.akar.position.x = x; p.akar.rotation.y = arah; posisiJalan(p, gaya, jarak); };
  const UJI = {
    tug(t, { T: n }) {
      const naik = 1.7, turun = 1.9, putar = 1.3, tempuh = (n - naik - turun - 2 * putar) / 2, D = 2.9; let u = t;
      if (u < naik) { p.akar.rotation.y = Math.PI / 2; posisiDuduk(p, halus(u / naik)); return { ket: 'Bangun dari kursi' }; } u -= naik;
      if (u < tempuh) { const d = u / tempuh * D; jalanKe(.42 + d, Math.PI / 2, d); return { ket: 'Berjalan 3 meter' }; } u -= tempuh;
      if (u < putar) { jalanKe(.42 + D, Math.PI / 2 - Math.PI * u / putar, D + u * .3); return { ket: 'Berbalik' }; } u -= putar;
      if (u < tempuh) { const d = u / tempuh * D; jalanKe(.42 + D - d, -Math.PI / 2, D + d); return { ket: 'Kembali ke kursi' }; } u -= tempuh;
      if (u < putar) { jalanKe(.42, -Math.PI / 2 - Math.PI * u / putar, 2 * D + u * .3); return { ket: 'Berbalik untuk duduk' }; } u -= putar;
      p.akar.rotation.y = Math.PI / 2; posisiDuduk(p, 1 - halus(jepit(u / turun))); return { ket: u >= turun ? 'Sudah bersandar' : 'Duduk perlahan', usai: u >= turun };
    },
    sm(t, { v }) { const d = Math.min(t * v, 10.4), x = .3 + d; x0 = x; if (d >= 10.4) { p.akar.position.x = x; posisiDuduk(p, 1, x - .42); } else jalanKe(x, Math.PI / 2, d); return { ket: x < 2.6 ? 'Menuju garis hijau' : x < 8.6 ? 'Di antara dua garis' : 'Lewat garis merah', usai: d >= 10.4 }; },
    cst(t, { n }) { const s = 30 / (n + .45), u = t % s / s, k = Math.floor(t / s); p.akar.rotation.y = Math.PI / 2; posisiDuduk(p, t >= 30 ? 0 : Math.pow(Math.sin(u * Math.PI), .8)); return { ket: t >= 30 ? 'Waktu habis' : `Sisa ${Math.ceil(30 - t)} detik`, benar: k + (u > .5 ? 1 : 0), usai: t >= 30 }; },
    '6m'(t, { v, t88 }) {
      const s = Math.min(t * 6, 360), d = s * v, k = Math.floor(d / 15), sisa = d / 15 - k, maju = k % 2 === 0, lelah = jepit((s - t88 + 60) / 90); jalanKe(campur(.9, 4.9, maju ? sisa : 1 - sisa), maju ? Math.PI / 2 : -Math.PI / 2, t * 1.35);
      p.dada.rotation.x += lelah * .2; p.badan.rotation.z += Math.sin(t * 3) * .07 * lelah; const spo2 = Math.round(s < t88 - 90 ? 94 - s / (t88 - 90) * 3 : 91 - (s - t88 + 90) / 90 * 3.6);
      return { ket: '', detik: s, benar: k, spo2: Math.max(79, spo2), hr: Math.round(88 + jepit(s / 200) * 34), lelah, usai: s >= Math.min(360, t88 + 75) };
    },
    gon(t, { a }) { p.akar.rotation.y = Math.PI / 2; posisiDuduk(p, 1); const b = a * Math.PI / 180 * halus(jepit(t / 1.6)); lengan(p, 'R', 0, .05, b); p.dada.rotation.set(0, 0, 0); p.L.bahu.rotation.z = .1; gon.position.set(p.akar.position.x + .12, p.badan.position.y + .47, .2); return { ket: t < 1.6 ? 'Lengan digerakkan pemeriksa' : 'Batas akhir gerak' }; },
  };

  function gambar(ms) {
    ukuran(); const t = ms / 1000;
    if (p) {
      let h = null;
      if (kerja) { h = UJI[kerja.j]((performance.now() - mulai) / 1000, kerja); }
      else { p.akar.rotation.y = Math.PI / 2; posisiDuduk(p, 0); p.dada.rotation.x += gaya.w * .7; p.kepala.rotation.y = -.5; if (gaya.hemi) lengan(p, 'R', .55, 1.5, -.05); if (kerja === null && gaya === GAYA.parkinson && !tenang) p.R.siku.rotation.x += Math.sin(t * 28) * .05; }
      if (h || pandang !== 'duduk') p.kepala.rotation.y = 0;
      const napas = tenang ? 0 : Math.sin(t * (gaya === GAYA.sesak ? 2.6 : 1.7)) * .012; p.dada.scale.set(1 + napas, 1, 1 + napas * 1.6);
      const kedip = t % 3.7 < .12 ? .15 : 1, buka = t < bicara && !tenang ? 1 + Math.abs(Math.sin(t * 11)) * 2.4 : 1; p.mata.forEach(m => m.scale.y = kedip); p.mulut.scale.x = buka; p.alis.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (h?.lelah ? .35 : gaya.w > .2 ? .2 : .05));
      p.kulit.color.copy(p.warna).lerp(new T.Color(0xc9b6ad), (h?.lelah || 0) * .8); surya.position.x = p.akar.position.x + 3; surya.target.position.x = p.akar.position.x;
      if (kerja && kerja.tiap) { const k = kerja; k.tiap(h); }
    }
    const k = KAM[pandang](), sempit = kam.aspect < 1.25 ? 1.25 / kam.aspect : 1; l2.set(k[3], k[4], k[5]); m2.set(k[0], k[1], k[2]).sub(l2).multiplyScalar(sempit).add(l2); const a = tenang ? 1 : .09; mata.lerp(m2, a); lihat.lerp(l2, a); kam.position.copy(mata); kam.lookAt(lihat); r.render(adegan, kam);
  }
  r.setAnimationLoop(gambar);
  const tampilAlat = j => Object.entries(alat).forEach(([k, a]) => a.forEach(x => x.visible = k === j));
  return {
    pasien(rupa) { if (p) { adegan.remove(p.akar); p.akar.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } p = buatPasien(rupa); gaya = GAYA[rupa.jalan]; adegan.add(p.akar); kerja = null; pandang = 'duduk'; tampilAlat(''); },
    pandang(k) { pandang = k; }, bicara(d) { bicara = performance.now() / 1000 + d; },
    siap(j) { pandang = j; tampilAlat(j); }, // kamera pindah dulu, pasien belum bergerak
    jalankan(main, tiap) { kerja = { ...main, tiap }; mulai = performance.now(); pandang = main.j; tampilAlat(main.j); },
    jarum(s) { jarum.rotation.x = -s * Math.PI / 180; },
    selesai() { kerja = null; pandang = 'duduk'; tampilAlat(''); },
  };
}
