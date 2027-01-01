/* Kasus latihan dan aturan nilai. Semua pasien rekaan. Tanpa DOM, supaya bisa diuji dengan node. */
const SIM = (() => {
  const JATAH = 26; // menit poli per pasien
  /* tanya: [pertanyaan, jawaban pasien, menit, penting, isian SOAP, catatan]
     periksa: {n nama, m menit, w wajib, ke tujuan di SOAP, h temuan, q, op pilihan, ok jawaban benar, y alasan, main uji yang dijalankan pemain}
     program: teks saja = nama intervensi di data tatalaksana; r 'ya' | 'salah' | 'bahaya' */
  const KASUS = [
    { id: 'lutut', kond: 'kneeoa', f: 'b', judul: 'Lutut nyeri saat naik tangga', lv: 'Mudah', nama: 'Bu Ratmi', jk: 'P', usia: 62, bb: 74, tb: 155, rupa: { baju: 0xc2477f, rok: 0x4b2a63, jilbab: 0xf0c9dc, jalan: 'pincang' },
      dxk: 'Gonarthrosis dextra', ku: 'Nyeri lutut kanan saat naik tangga', V: { ku: 'baik', kes: 'compos mentis', td: '135/80', hr: '78', rr: '18', spo2: '98', nrs: '5', nyeriDi: 'lutut kanan' }, medis: 'Osteoartritis lutut kanan', buka: 'Selamat pagi, Dok. Lutut kanan saya sakit kalau dipakai naik tangga.',
      tanya: [
        ['Sejak kapan nyerinya dan kapan terasa paling berat?', 'Kira-kira dua tahun, Dok. Paling sakit kalau naik tangga atau habis jalan jauh. Kalau duduk hilang.', 2, 1, 'rps', 'Nyeri lutut kanan sejak 2 tahun, memberat saat naik tangga dan jalan jauh, berkurang saat istirahat.'],
        ['Kalau bangun pagi, lututnya kaku berapa lama?', 'Sebentar saja, paling sepuluh menit.', 1, 1, 'rps', 'Kaku pagi sekitar 10 menit.'],
        ['Pernah demam, lutut bengkak mendadak, terkunci, atau habis jatuh?', 'Tidak pernah, Dok.', 1, 1, 'rps', 'Tidak ada demam, bengkak mendadak, lutut terkunci, atau trauma.'],
        ['Kegiatan apa yang sekarang sulit dilakukan?', 'Jongkok, naik tangga, sama berdiri dari duduk di lantai. Jalan ke pasar masih bisa.', 2, 1, 'fungsi', 'Sulit jongkok, naik tangga, dan bangun dari lantai. Jalan ke pasar masih mandiri.'],
        ['Ada penyakit lain dan obat yang rutin diminum?', 'Darah tinggi, minum amlodipin. Obat nyeri bikin lambung saya perih.', 1, 1, 'rpd', 'Hipertensi dengan amlodipin. Lambung perih bila minum obat nyeri.'],
        ['Apa yang paling ingin Ibu bisa lakukan lagi?', 'Saya ingin salat berdiri dan naik tangga ke kamar cucu.', 1, 1, 'harap', 'Salat berdiri dan naik tangga rumah.'],
        ['Golongan darah Ibu apa?', 'O, Dok. Kenapa ya?', 2, 0, '', '']],
      periksa: [
        { id: 'rom', n: 'ROM lutut', m: 3, w: 1, ke: 'res', h: 'Fleksi 115°, ekstensi kurang 5°.', q: 'Apa artinya?', op: ['ROM normal', 'Ekstensi terbatas, awas kontraktur fleksi', 'Ankilosis sendi'], ok: 1, y: 'Ekstensi yang kurang membuat jalan lebih boros energi dan perlu diregangkan sejak awal.', t: 'ROM lutut kanan: fleksi 115 derajat, ekstensi kurang 5 derajat (ekstensi terbatas)' },
        { id: 'mmt', n: 'MMT kuadriseps', m: 2, w: 1, ke: 'res', h: 'Mampu melawan gravitasi dan tahanan sedang, kalah pada tahanan penuh.', q: 'Nilai MMT-nya?', op: ['3', '4', '5'], ok: 1, y: 'Nilai 4 berarti mampu melawan tahanan sedang. Nilai ini menentukan titik mulai penguatan.', t: 'MMT kuadriseps kanan 4' },
        { id: 'acr', n: 'Palpasi dan krepitus lutut', m: 2, w: 1, ke: 'lokalis', h: 'Krepitus ada, tepi tulang nyeri tekan, tidak hangat, tidak ada efusi.', q: 'Paling sesuai dengan?', op: ['Artritis septik', 'Osteoartritis lutut secara klinis', 'Artritis gout akut'], ok: 1, y: 'Nyeri lutut, usia di atas 50, kaku pagi di bawah 30 menit, krepitus, nyeri tekan tulang, dan tidak hangat memenuhi kriteria klinis OA lutut.', t: 'Genu dextra: krepitus (+), nyeri tekan tepi tulang (+), hangat (-), efusi (-)' },
        { id: 'cst', n: '30 detik chair stand', m: 3, w: 1, ke: 'res', main: { j: 'cst', n: 9 }, ajak: 'Ketuk tombol setiap kali Bu Ratmi berdiri penuh.' },
        { id: 'spiro', n: 'Spirometri', m: 6, ke: 'penunjang', h: 'FEV1/FVC 0,79. FEV1 92% prediksi.', q: 'Apa artinya?', op: ['Normal', 'Obstruktif', 'Restriktif'], ok: 0, y: 'Hasilnya normal dan tidak menjawab keluhan lutut. Waktu poli terpakai banyak.', t: 'Spirometri dalam batas normal' },
        { id: 'guss', n: 'Skrining menelan GUSS', m: 6, ke: 'res', h: 'Skor 20.', q: 'Apa artinya?', op: ['Tidak ada disfagia', 'Disfagia sedang', 'Disfagia berat'], ok: 0, y: 'Tidak ada alasan skrining menelan pada kasus ini.', t: 'GUSS 20: tidak ada disfagia' }],
      masalah: [['Nyeri mekanik sendi lutut kanan', 1, 'fungsi'], ['Kelemahan kuadriseps kanan', 1, 'fungsi'], ['Sulit jongkok, naik tangga, dan bangun dari kursi', 1, 'aktivitas'], ['Gangguan propriosepsi sentral', 0, 'fungsi'], ['Spastisitas tungkai kanan', 0, 'fungsi']],
      darurat: 0, alasan: 'Tidak ada red flag: sendi tidak panas, tidak demam, tidak terkunci, dan masih bisa menumpu. Program KFR aman dimulai.',
      program: [['Mini squat (closed chain)', 'ya'], ['Straight leg raise', 'ya'], ['Sepeda statis', 'ya'], ['Sit-to-stand berulang', 'ya'], ['Modifikasi faktor risiko dan gaya hidup', 'ya'],
        ['Traksi servikal mekanik', 'salah', 'Tidak berhubungan dengan masalah lutut.'], ['Tirah baring 2 minggu', 'salah', 'Istirahat lama memperberat kelemahan kuadriseps.'], ['Lompat tali dan lari di tangga', 'bahaya', 'Beban benturan tinggi pada lutut yang nyeri dan lemah.']] },

    { id: 'stroke', kond: 'stroke', f: 's', judul: 'Lengan dan kaki kanan lemah', lv: 'Sedang', nama: 'Pak Darmo', jk: 'L', usia: 58, bb: 65, tb: 165, rupa: { baju: 0x2f7f86, rok: 0x2b3350, rambut: 0x5b5560, jalan: 'hemi' },
      dxk: 'Stroke infark hemisfer kiri, minggu ke-4', ku: 'Lengan dan tungkai kanan lemah', V: { ku: 'baik', kes: 'compos mentis', td: '140/85', hr: '80', rr: '18', spo2: '97', nrs: '2', nyeriDi: 'bahu kanan' }, medis: 'Hemiparesis dextra, stroke infark fase subakut', buka: 'Pagi, Dok. Tangan dan kaki kanan saya masih berat.',
      tanya: [
        ['Kapan strokenya dan bagaimana perkembangannya?', 'Empat minggu lalu, Dok. Sekarang kaki sudah bisa diangkat, tangan masih berat.', 2, 1, 'rps', 'Kelemahan anggota gerak kanan sejak 4 minggu, tungkai membaik, lengan masih berat.'],
        ['Sering batuk atau tersedak saat makan dan minum?', 'Iya, kalau minum air putih suka batuk.', 1, 1, 'rps', 'Batuk saat minum air putih.'],
        ['Sekarang berdiri dan jalan dibantu siapa? Pernah jatuh?', 'Dipegangi istri. Minggu lalu hampir jatuh di kamar mandi.', 2, 1, 'fungsi', 'Berdiri dan jalan dengan bantuan istri, hampir jatuh satu kali di kamar mandi.'],
        ['Punya penyakit lain dan obat apa yang diminum?', 'Darah tinggi sama kolesterol. Obat pengencer darah juga.', 1, 1, 'rpd', 'Hipertensi dan dislipidemia, minum antiplatelet, antihipertensi, dan statin.'],
        ['Ada kelemahan baru, nyeri kepala hebat, atau betis bengkak?', 'Tidak ada, Dok.', 1, 1, 'rps', 'Tidak ada defisit baru, nyeri kepala hebat, atau betis bengkak.'],
        ['Apa target Bapak?', 'Bisa ke kamar mandi sendiri dan kembali menjaga warung.', 1, 1, 'harap', 'Ke kamar mandi mandiri dan kembali menjaga warung.'],
        ['Dulu waktu kecil pernah sakit campak?', 'Sepertinya pernah. Sudah lupa, Dok.', 2, 0, '', '']],
      periksa: [
        { id: 'mrc', n: 'Kekuatan otot', m: 3, w: 1, ke: 'neuro', h: 'Lengan kanan bergerak bila gravitasi dihilangkan. Tungkai kanan mampu melawan gravitasi, tidak mampu melawan tahanan.', q: 'Nilai MRC lengan dan tungkai kanan?', op: ['1 dan 2', '2 dan 3', '3 dan 4'], ok: 1, y: 'Nilai 2 bergerak tanpa gravitasi, nilai 3 mampu melawan gravitasi saja.', t: 'Kekuatan otot ekstremitas kanan 2/3, kiri 5/5' },
        { id: 'mas', n: 'Tonus (MAS) fleksor siku', m: 2, w: 1, ke: 'res', h: 'Ada tahanan saat ditangkap, lalu tahanan ringan pada kurang dari separuh sisa ROM.', q: 'Nilai MAS-nya?', op: ['1', '1+', '3'], ok: 1, y: 'MAS 1 hanya di akhir ROM. MAS 1+ berlanjut pada kurang dari separuh sisa ROM.', t: 'MAS fleksor siku kanan 1+' },
        { id: 'guss', n: 'Skrining menelan GUSS', m: 4, w: 1, ke: 'res', h: 'Skor 13 dari 20.', q: 'Apa artinya?', op: ['Tidak ada disfagia', 'Disfagia sedang, ada risiko aspirasi', 'Cukup diulang 3 bulan lagi'], ok: 1, y: 'Skor 10 sampai 14 berarti disfagia sedang. Diet perlu disesuaikan sebelum latihan makan.', t: 'GUSS 13 dari 20: disfagia sedang, risiko aspirasi' },
        { id: 'bbs', n: 'Berg Balance Scale', m: 5, w: 1, ke: 'res', h: 'Skor 36 dari 56.', q: 'Apa artinya?', op: ['Keseimbangan baik', 'Risiko jatuh', 'Tidak dapat dinilai'], ok: 1, y: 'Skor di bawah 45 menandakan risiko jatuh.', t: 'BBS 36 dari 56: risiko jatuh' },
        { id: 'sm', n: 'Kecepatan jalan 10 meter', m: 3, w: 1, ke: 'res', main: { j: 'sm', v: 0.46 }, ajak: 'Mulai stopwatch saat Pak Darmo melewati garis hijau, hentikan di garis merah. Jaraknya 6 meter.' },
        { id: 'spiro', n: 'Spirometri', m: 6, ke: 'penunjang', h: 'Pasien sulit menutup bibir pada mouthpiece. Hasil tidak dapat dinilai.', q: 'Apa langkah terbaik?', op: ['Pakai hasilnya apa adanya', 'Tidak dipakai, bukan prioritas', 'Ulangi sepuluh kali'], ok: 1, y: 'Spirometri bukan prioritas dan tekniknya tidak memenuhi syarat.', t: 'Spirometri tidak dapat dinilai' }],
      masalah: [['Paresis ekstremitas kanan', 1, 'fungsi'], ['Disfagia dengan risiko aspirasi', 1, 'fungsi'], ['Gangguan keseimbangan', 1, 'fungsi'], ['Transfer dan jalan perlu bantuan, risiko jatuh', 1, 'aktivitas'], ['Kontraktur kapsul bahu kiri', 0, 'fungsi'], ['Gagal napas', 0, 'fungsi']],
      darurat: 0, alasan: 'Tidak ada defisit baru, kesadaran baik, dan tekanan darah terkendali. Rehabilitasi intensif fase subakut dapat dijalankan.',
      program: [['Latihan tugas spesifik berulang', 'ya'], ['Gait training bertahap', 'ya'], ['Sit-to-stand berulang', 'ya'], ['Manajemen disfagia', 'ya'], ['Positioning dan penopang bahu hemiplegik', 'ya'],
        ['Tirah baring sampai kekuatan pulih', 'salah', 'Fase subakut justru waktu latihan intensif berbasis tugas.'], ['Bebaskan minum air putih agar tidak dehidrasi', 'bahaya', 'GUSS 13 dan batuk saat minum. Cairan encer bebas berisiko aspirasi.'], ['Tarik lengan kanan saat membantu berdiri', 'bahaya', 'Menarik lengan lemah dapat mencederai bahu hemiplegik.']] },

    { id: 'ppok', kond: 'copd', f: 'b', judul: 'Sesak saat berjalan', lv: 'Sedang', nama: 'Pak Slamet', jk: 'L', usia: 66, bb: 52, tb: 164, rupa: { baju: 0x8a6a3a, rok: 0x39404f, rambut: 0xb9b4bd, jalan: 'sesak' },
      dxk: 'PPOK stabil, mohon rehabilitasi paru', ku: 'Sesak saat berjalan', V: { ku: 'cukup', kes: 'compos mentis', td: '125/75', hr: '88', rr: '22', spo2: '94', nrs: '0', nyeriDi: '' }, medis: 'PPOK stabil dengan penurunan kapasitas fungsional', buka: 'Dok, saya cepat ngos-ngosan kalau jalan.',
      tanya: [
        ['Sesaknya muncul saat kegiatan apa?', 'Jalan di tempat datar pun saya ketinggalan dari teman sebaya karena sesak.', 2, 1, 'rps', 'Sesak saat jalan di tempat datar, lebih lambat dari teman sebaya.'],
        ['Batuk, dahak, dan demam bagaimana sekarang?', 'Dahak putih sedikit, sama seperti biasa. Tidak demam.', 1, 1, 'rps', 'Dahak putih sedikit, tidak berubah, tanpa demam.'],
        ['Setahun ini berapa kali kambuh sampai dirawat?', 'Satu kali, enam bulan lalu.', 1, 1, 'rpd', 'Eksaserbasi dengan rawat inap 1 kali, 6 bulan lalu.'],
        ['Riwayat merokok dan inhaler yang dipakai?', 'Dulu sebungkus sehari 30 tahun, sudah berhenti. Inhaler pagi dan malam.', 1, 1, 'obat', 'Bekas perokok 30 bungkus-tahun. Inhaler rutin 2 kali sehari.'],
        ['Ada nyeri dada, batuk darah, atau bengkak kaki?', 'Tidak ada, Dok.', 1, 1, 'rps', 'Tidak ada nyeri dada, batuk darah, atau bengkak tungkai.'],
        ['Kegiatan apa yang ingin Bapak lakukan lagi?', 'Jalan ke masjid tanpa berhenti-berhenti.', 1, 1, 'harap', 'Jalan ke masjid tanpa berhenti.'],
        ['Makanan kesukaan Bapak apa?', 'Soto, Dok. Pakai koya yang banyak.', 2, 0, '', '']],
      periksa: [
        { id: 'mmrc', n: 'Skala sesak mMRC', m: 1, w: 1, ke: 'res', h: 'Berjalan lebih lambat dari teman sebaya di tempat datar karena sesak.', q: 'Derajat mMRC-nya?', op: ['1', '2', '4'], ok: 1, y: 'mMRC 2: lebih lambat dari teman sebaya atau harus berhenti saat jalan dengan langkah sendiri.', t: 'mMRC 2' },
        { id: 'cat', n: 'COPD Assessment Test', m: 2, w: 1, ke: 'res', h: 'Skor 19 dari 40.', q: 'Apa artinya?', op: ['Gejala sedikit', 'Bergejala, skor 10 atau lebih', 'Skor tertinggi'], ok: 1, y: 'Skor CAT 10 atau lebih menandakan gejala yang bermakna.', t: 'CAT 19 dari 40: bergejala' },
        { id: 'spiro', n: 'Spirometri', m: 4, w: 1, ke: 'penunjang', h: 'FEV1/FVC 0,55 setelah bronkodilator. FEV1 45% prediksi.', q: 'Derajat GOLD-nya?', op: ['GOLD 2', 'GOLD 3', 'GOLD 4'], ok: 1, y: 'FEV1 30 sampai 49% prediksi termasuk GOLD 3 (berat).', t: 'Spirometri: FEV1/FVC 0,55, FEV1 45% prediksi (GOLD 3)' },
        { id: '6m', n: 'Uji jalan 6 menit', m: 9, w: 1, ke: 'res', main: { j: '6m', v: 0.95, t88: 235 }, ajak: 'Ketuk Lintasan tiap kali Pak Slamet mencapai kerucut (15 m). Pantau SpO2 dan hentikan uji bila tidak aman. Waktu dipercepat 6 kali.' },
        { id: 'spur', n: 'Tes Spurling', m: 3, ke: 'res', h: 'Negatif.', q: 'Apakah tes ini diperlukan?', op: ['Ya', 'Tidak, tidak ada keluhan leher'], ok: 1, y: 'Tes ini untuk radikulopati servikal.', t: 'Spurling negatif' }],
      masalah: [['Dispnea saat aktivitas', 1, 'fungsi'], ['Hipoksemia saat aktivitas', 1, 'fungsi'], ['Jarak jalan terbatas', 1, 'aktivitas'], ['Kontraktur lutut', 0, 'fungsi'], ['Disfagia orofaring', 0, 'fungsi']],
      darurat: 0, alasan: 'PPOK sedang stabil: dahak tidak purulen, kesadaran baik, dan SpO2 istirahat 94%. Desaturasi hanya saat aktivitas, jadi latihan perlu pemantauan dan titrasi oksigen.',
      program: [['Jalan aerobik (lantai atau treadmill)', 'ya'], ['Leg press', 'ya'], ['Pursed-lip breathing', 'ya'], ['Titrasi oksigen saat latihan', 'ya'], ['Konservasi energi dan pacing', 'ya'],
        ['Hentikan semua aktivitas yang membuat sesak', 'salah', 'Inaktif total mempercepat dekondisi.'], ['Oksigen 10 L/menit sepanjang hari tanpa titrasi', 'bahaya', 'Oksigen berlebihan pada PPOK berisiko hiperkapnia.'], ['Angkat beban maksimal sambil menahan napas', 'bahaya', 'Valsalva menaikkan tekanan darah dan memperberat sesak.']] },

    { id: 'bahu', kond: 'frozen', f: 'b', judul: 'Bahu kaku, sulit menyisir', lv: 'Mudah', nama: 'Bu Yuliana', jk: 'P', usia: 54, bb: 60, tb: 158, rupa: { baju: 0x6b3fb5, rok: 0x2e2447, rambut: 0x2b1c22, jalan: 'biasa' },
      dxk: 'Nyeri bahu kanan, DM tipe 2', ku: 'Bahu kanan kaku, sulit menyisir', V: { ku: 'baik', kes: 'compos mentis', td: '125/80', hr: '76', rr: '18', spo2: '99', nrs: '4', nyeriDi: 'bahu kanan' }, medis: 'Adhesive capsulitis bahu kanan, fase beku', buka: 'Dok, tangan kanan saya susah dipakai menyisir.',
      tanya: [
        ['Ceritakan awalnya sampai sekarang.', 'Tujuh bulan lalu nyeri sekali, terutama malam. Sekarang nyerinya berkurang tapi kaku.', 2, 1, 'rps', 'Nyeri bahu kanan sejak 7 bulan, awalnya dominan nyeri malam, kini nyeri berkurang dan dominan kaku.'],
        ['Gerakan apa yang paling sulit?', 'Menyisir sama mengancingkan baju di belakang.', 1, 1, 'fungsi', 'Sulit menyisir dan mengancingkan pakaian di belakang.'],
        ['Pernah jatuh, demam, atau punya riwayat kanker?', 'Tidak pernah, Dok.', 1, 1, 'rps', 'Tidak ada trauma, demam, atau riwayat keganasan.'],
        ['Ada diabetes atau penyakit tiroid?', 'Diabetes lima tahun, minum metformin. Gulanya sering naik.', 1, 1, 'rpd', 'DM tipe 2 sejak 5 tahun dengan metformin, gula darah sering tinggi.'],
        ['Pekerjaan dan kegiatan sehari-hari?', 'Guru SD, Dok. Menulis di papan tulis jadi susah.', 1, 1, 'sosial', 'Guru SD, sulit menulis di papan tulis.'],
        ['Apa harapan Ibu dari terapi ini?', 'Bisa menulis di papan tulis lagi.', 1, 1, 'harap', 'Kembali menulis di papan tulis.'],
        ['Suka menonton sinetron apa?', 'Wah, banyak, Dok.', 2, 0, '', '']],
      periksa: [
        { id: 'gon', n: 'Goniometri abduksi bahu', m: 3, w: 1, ke: 'res', main: { j: 'gon', a: 78 }, ajak: 'Geser lengan goniometer sampai sejajar lengan atas Bu Yuliana, lalu baca sudutnya.' },
        { id: 're', n: 'Rotasi eksternal aktif dan pasif', m: 3, w: 1, ke: 'res', h: 'Kanan: aktif 20°, pasif 25°. Kiri: 80°.', q: 'Apa pola yang tampak?', op: ['Aktif terbatas, pasif penuh', 'Aktif dan pasif sama-sama terbatas', 'Hipermobilitas'], ok: 1, y: 'Rotasi eksternal pasif yang ikut hilang 50% atau lebih menunjuk ke kontraktur kapsul. Robekan rotator cuff biasanya pasifnya masih penuh.', t: 'Rotasi eksternal bahu kanan aktif 20 derajat, pasif 25 derajat, kiri 80 derajat (pola kapsular)' },
        { id: 'cuff', n: 'Tes rotator cuff', m: 2, w: 1, ke: 'res', h: 'Drop arm negatif. Kekuatan dalam ROM yang ada baik.', q: 'Apa artinya?', op: ['Robekan rotator cuff masif kurang mungkin', 'Pasti robekan total', 'Radikulopati C5'], ok: 0, y: 'Kekuatan baik dan drop arm negatif membuat robekan besar kurang mungkin.', t: 'Drop arm negatif, kekuatan rotator cuff dalam ROM yang ada baik' },
        { id: 'a1c', n: 'Cek HbA1c terakhir', m: 1, w: 1, ke: 'penunjang', h: 'HbA1c 8,4%.', q: 'Apa pengaruhnya?', op: ['Tidak ada hubungannya', 'Diabetes belum terkendali, pemulihan bisa lebih lambat', 'Latihan dilarang'], ok: 1, y: 'Diabetes memperlambat pemulihan kapsulitis adhesiva. Kendali gula ikut menjadi bagian rencana.', t: 'HbA1c 8,4%' },
        { id: 'slr', n: 'Straight leg raise test', m: 3, ke: 'res', h: 'Negatif kedua sisi.', q: 'Apakah tes ini menjawab keluhan?', op: ['Ya', 'Tidak'], ok: 1, y: 'Tes ini untuk iritasi akar saraf lumbosakral.', t: 'SLR negatif' }],
      masalah: [['Kontraktur kapsul bahu kanan', 1, 'fungsi'], ['Nyeri bahu kanan', 1, 'fungsi'], ['Sulit menyisir dan mengancingkan di belakang', 1, 'aktivitas'], ['Hambatan mengajar di papan tulis', 1, 'partisipasi'], ['Paresis saraf aksilaris', 0, 'fungsi'], ['Instabilitas glenohumeral', 0, 'fungsi']],
      darurat: 0, alasan: 'Tidak ada trauma, demam, atau riwayat kanker. Keluhan sesuai fase beku.',
      program: [['Mobilisasi sendi', 'ya'], ['Fleksi dan rotasi eksternal bahu dengan tongkat (AAROM)', 'ya'], ['Peregangan kapsul posterior (cross-body dan sleeper)', 'ya'], ['Terapi panas superfisial (hot pack, infrared, hidrokolator)', 'ya'], ['Edukasi nyeri dan aktivitas bertahap', 'ya'],
        ['Pakai sling terus selama 6 minggu', 'salah', 'Imobilisasi memperberat kekakuan.'], ['Traksi lumbal mekanik', 'salah', 'Tidak berhubungan dengan bahu.'], ['Paksa gerak sampai nyeri berat tiap sesi', 'bahaya', 'Regangan agresif memicu nyeri dan iritasi kapsul.']] },

    { id: 'parkinson', kond: 'parkinson', f: 'b', judul: 'Langkah kecil dan sering jatuh', lv: 'Sedang', nama: 'Pak Hadi', jk: 'L', usia: 68, bb: 62, tb: 167, rupa: { baju: 0x3b62c4, rok: 0x3a3340, rambut: 0xd8d4da, jalan: 'parkinson' },
      dxk: 'Penyakit Parkinson', ku: 'Langkah mengecil dan sering jatuh', V: { ku: 'baik', kes: 'compos mentis', td: '130/80', hr: '74', rr: '18', spo2: '97', nrs: '0', nyeriDi: '' }, medis: 'Penyakit Parkinson, Hoehn-Yahr 3', buka: 'Dok, langkah saya makin kecil. Suka jatuh.',
      tanya: [
        ['Jatuhnya saat apa dan berapa kali?', 'Tiga kali sebulan ini, Dok. Biasanya waktu berbalik.', 2, 1, 'rps', 'Jatuh 3 kali dalam sebulan, terutama saat berbalik.'],
        ['Kaki pernah terasa menempel di lantai?', 'Iya, kalau lewat pintu kaki seperti dilem.', 1, 1, 'rps', 'Freezing saat melewati pintu.'],
        ['Pusing saat bangun dari tidur atau duduk?', 'Sering, Dok. Gelap sebentar.', 1, 1, 'rps', 'Pusing saat berdiri dari berbaring.'],
        ['Obatnya apa dan kapan paling terasa bekerja?', 'Levodopa tiga kali sehari. Paling enak sejam setelah minum.', 1, 1, 'obat', 'Levodopa 3 kali sehari, fase ON sekitar 1 jam setelah minum.'],
        ['Ada tersedak saat makan atau minum?', 'Tidak, makan masih lancar.', 1, 1, 'rps', 'Tidak ada tersedak.'],
        ['Kegiatan apa yang ingin Bapak pertahankan?', 'Jalan pagi sama teman-teman.', 1, 1, 'harap', 'Tetap jalan pagi bersama teman.'],
        ['Bapak lebih suka kopi atau teh?', 'Kopi, Dok. Pahit.', 2, 0, '', '']],
      periksa: [
        { id: 'tug', n: 'Timed Up and Go', m: 3, w: 1, ke: 'res', main: { j: 'tug', T: 17.4 }, ajak: 'Tekan Mulai sebagai aba-aba. Hentikan saat punggung Pak Hadi kembali bersandar di kursi.' },
        { id: 'tarik', n: 'Tes tarik (pull test)', m: 2, w: 1, ke: 'neuro', h: 'Mundur lebih dari tiga langkah dan harus ditahan pemeriksa.', q: 'Apa artinya?', op: ['Refleks postural baik', 'Instabilitas postural, sesuai Hoehn-Yahr 3', 'Kelemahan otot murni'], ok: 1, y: 'Hoehn-Yahr 3 ditandai gejala dua sisi dengan instabilitas postural, tetapi masih mandiri secara fisik.', t: 'Pull test positif, mundur lebih dari tiga langkah (Hoehn-Yahr 3)' },
        { id: 'orto', n: 'Tekanan darah ortostatik', m: 4, w: 1, ke: 'res', h: 'Berbaring 130/80, berdiri 3 menit 105/68 disertai pusing.', q: 'Apa artinya?', op: ['Normal', 'Hipotensi ortostatik', 'Krisis hipertensi'], ok: 1, y: 'Turun sistolik 20 mmHg atau lebih, atau diastolik 10 mmHg atau lebih, dalam 3 menit berdiri.', t: 'TD berbaring 130/80, berdiri 105/68 mmHg disertai pusing: hipotensi ortostatik' },
        { id: 'bbs', n: 'Berg Balance Scale', m: 5, w: 1, ke: 'res', h: 'Skor 41 dari 56.', q: 'Apa artinya?', op: ['Risiko jatuh', 'Tidak berisiko', 'Skor sempurna'], ok: 0, y: 'Di bawah 45 termasuk risiko jatuh.', t: 'BBS 41 dari 56: risiko jatuh' },
        { id: 'slr', n: 'Straight leg raise test', m: 3, ke: 'res', h: 'Negatif kedua sisi.', q: 'Apakah tes ini menjawab keluhan?', op: ['Ya', 'Tidak'], ok: 1, y: 'Tidak ada nyeri menjalar yang perlu dicari sebabnya.', t: 'SLR negatif' }],
      masalah: [['Instabilitas postural', 1, 'fungsi'], ['Bradikinesia dan freezing', 1, 'fungsi'], ['Hipotensi ortostatik', 1, 'fungsi'], ['Risiko jatuh saat berbalik', 1, 'aktivitas'], ['Hemiparesis kiri', 0, 'fungsi'], ['Desaturasi saat aktivitas', 0, 'fungsi']],
      darurat: 0, alasan: 'Tidak ada cedera akibat jatuh dan tidak tersedak. Program dapat dimulai dengan pendamping. Hipotensi ortostatiknya dilaporkan ke dokter saraf untuk tinjauan obat.',
      program: [['Gait dengan cueing eksternal', 'ya'], ['Keseimbangan dinamis dan reaktif', 'ya'], ['Latihan amplitudo besar', 'ya'], ['Modifikasi rumah dan edukasi pencegahan jatuh', 'ya'], ['Jalan aerobik (lantai atau treadmill)', 'ya'],
        ['Jadwalkan latihan saat fase OFF', 'salah', 'Latihan lebih aman dan efektif saat fase ON.'], ['Latihan keseimbangan sendirian di rumah', 'bahaya', 'Sudah jatuh tiga kali dan pull test positif. Perlu pendamping.'], ['Bangun cepat dari tidur lalu langsung jalan', 'bahaya', 'Ada hipotensi ortostatik. Bangun harus bertahap.']] },

    { id: 'pinggang', kond: 'lumbrad', f: 'a', judul: 'Nyeri pinggang menjalar', lv: 'Sulit', nama: 'Mas Bagas', jk: 'L', usia: 45, bb: 78, tb: 170, rupa: { baju: 0xcc6a3d, rok: 0x2c3a55, rambut: 0x1d1a20, jalan: 'seret' },
      dxk: 'HNP L5-S1, mohon fisioterapi', ku: 'Nyeri pinggang menjalar ke kedua tungkai', V: { ku: 'tampak kesakitan', kes: 'compos mentis', td: '130/85', hr: '92', rr: '20', spo2: '98', nrs: '8', nyeriDi: 'pinggang dan kedua tungkai' }, medis: 'Suspek sindrom kauda ekuina', buka: 'Aduh, Dok. Katanya saya disuruh fisioterapi saja.',
      tanya: [
        ['Nyerinya menjalar ke mana dan sejak kapan?', 'Sebulan di kaki kiri. Tiga hari ini jadi dua-duanya.', 2, 1, 'rps', 'Nyeri pinggang menjalar ke tungkai kiri sejak 1 bulan, menjadi dua sisi sejak 3 hari.'],
        ['Buang air kecil dan besar bagaimana?', 'Nah itu, Dok. Dari kemarin susah kencing, tidak terasa penuh.', 1, 1, 'rps', 'Sulit berkemih dan tidak merasa kandung kemih penuh sejak 1 hari.'],
        ['Daerah selangkangan dan dubur terasa berbeda?', 'Iya, rasanya tebal waktu cebok.', 1, 1, 'rps', 'Rasa tebal di daerah pelana.'],
        ['Kaki makin lemah?', 'Dua hari ini sering tersandung. Jinjit tidak kuat.', 1, 1, 'rps', 'Kedua tungkai melemah progresif sejak 2 hari, sering tersandung.'],
        ['Ada trauma, demam, atau riwayat kanker?', 'Tidak ada.', 1, 1, 'rps', 'Tidak ada trauma, demam, atau riwayat keganasan.'],
        ['Pekerjaan Mas Bagas?', 'Sopir truk, Dok.', 1, 0, 'sosial', 'Sopir truk.'],
        ['Kasur di rumah merek apa?', 'Waduh, tidak hafal, Dok.', 2, 0, '', '']],
      periksa: [
        { id: 'slr', n: 'Straight leg raise test', m: 2, w: 1, ke: 'res', h: 'Positif kanan dan kiri pada 30°.', q: 'Apa artinya?', op: ['Normal', 'Iritasi akar saraf dua sisi', 'Hanya otot hamstring kaku'], ok: 1, y: 'Nyeri menjalar pada 30 sampai 70 derajat menunjukkan iritasi akar saraf. Dua sisi membuat lesi sentral lebih mungkin.', t: 'SLR positif bilateral pada 30 derajat' },
        { id: 'mmt', n: 'Kekuatan otot tungkai', m: 3, w: 1, ke: 'neuro', h: 'Dorsifleksi 3/3, plantarfleksi 3/3, memburuk dari catatan minggu lalu (4/5).', q: 'Apa artinya?', op: ['Stabil', 'Defisit motorik progresif', 'Kurang olahraga'], ok: 1, y: 'Kelemahan yang bertambah dalam hitungan hari adalah red flag.', t: 'Dorsifleksi 3/3, plantarfleksi 3/3, menurun dari 4/5 minggu lalu' },
        { id: 'pelana', n: 'Sensasi perianal dan tonus sfingter', m: 3, w: 1, ke: 'neuro', h: 'Sensasi perianal menurun, tonus sfingter ani lemah.', q: 'Apa artinya?', op: ['Anestesi pelana', 'Wasir', 'Normal setelah duduk lama'], ok: 0, y: 'Anestesi pelana dengan tonus sfingter lemah menunjuk ke kauda ekuina.', t: 'Sensasi perianal menurun, tonus sfingter ani lemah' },
        { id: 'pvr', n: 'Residu urin dengan bladder scan', m: 3, w: 1, ke: 'penunjang', h: 'Residu setelah berkemih 480 mL.', q: 'Apa artinya?', op: ['Normal', 'Retensi urin', 'Poliuria'], ok: 1, y: 'Residu di atas 200 mL pada pasien dengan gejala ini mendukung retensi neurogenik.', t: 'Residu urin 480 mL (retensi)' },
        { id: 'cst', n: 'Tes angkat beban dari lantai', m: 4, ke: 'res', h: 'Pasien mengerang dan berhenti.', q: 'Apa pelajarannya?', op: ['Tes ini tidak aman pada kondisi ini', 'Ulangi dengan beban lebih berat'], ok: 0, y: 'Membebani tulang belakang saat defisit progresif dapat memperburuk keadaan.', t: 'Tes angkat beban dihentikan karena nyeri' }],
      masalah: [['Retensi urin neurogenik', 1, 'fungsi'], ['Kelemahan progresif kedua tungkai', 1, 'fungsi'], ['Anestesi pelana', 1, 'fungsi'], ['Gangguan jalan, risiko jatuh', 1, 'aktivitas'], ['Nyeri otot biasa', 0, 'fungsi'], ['Dekondisi karena kurang olahraga', 0, 'fungsi']],
      darurat: 1, alasan: 'Retensi urin, anestesi pelana, dan kelemahan dua sisi yang progresif adalah kedaruratan. Surat konsulnya meminta fisioterapi, tetapi pasien ini perlu dirujuk sekarang.',
      program: [['Rujuk ke IGD sekarang dan lapor SPV', 'ya'], ['Konsul bedah saraf atau ortopedi spine segera', 'ya'], ['MRI lumbosakral segera', 'ya'], ['Kateter urin dan catat volumenya', 'ya'], ['Jelaskan kegawatannya kepada pasien dan keluarga', 'ya'],
        ['Traksi lumbal mekanik', 'bahaya', 'Menunda dekompresi dan dapat memperburuk defisit.'], ['Ekstensi lumbal tengkurap (press-up)', 'bahaya', 'Latihan tidak boleh dimulai saat ada tanda kauda ekuina.'], ['Pulang, kontrol 2 minggu lagi', 'bahaya', 'Penundaan berisiko membuat gangguan berkemih dan kelemahan menetap.']] },
  ];

  const f = (x, d = 1) => Number(x).toLocaleString('id-ID', { maximumFractionDigits: d });
  const jepit = x => Math.max(0, Math.min(1, x));
  const tepatWaktu = d => jepit(1 - (Math.abs(d) - 0.5) / 2.5); // selisih 0,5 detik masih penuh, 3 detik habis

  /* hasil uji yang dijalankan pemain. Interpretasi mengikuti angka yang dia catat. */
  function ukur(k, e, v, SOAP) {
    const m = e.main;
    if (m.j === 'tug') return { mutu: tepatWaktu(v - m.T), h: `Catatan stopwatch ${f(v)} detik. Waktu sebenarnya ${f(m.T)} detik.`, q: 'Apa artinya?', op: ['Di bawah batas risiko jatuh', 'Berisiko jatuh'], ok: v > 13.5 ? 1 : 0, y: 'Batas yang dipakai di sini lebih dari 13,5 detik (Shumway-Cook 2000).', t: `TUG ${f(v)} detik: ${v > 13.5 ? 'berisiko jatuh' : 'di bawah batas risiko jatuh'} (batas 13,5 detik)` };
    if (m.j === 'sm') { const a = v > 0 ? 6 / v : 0, i = a < .4 ? 0 : a <= .8 ? 1 : 2, op = ['Ambulasi dalam rumah (di bawah 0,4)', 'Komunitas terbatas (0,4 sampai 0,8)', 'Komunitas penuh (di atas 0,8)']; return { mutu: tepatWaktu(v - 6 / m.v), h: `6 meter dalam ${f(v)} detik, jadi ${f(a, 2)} m/detik. Waktu sebenarnya ${f(6 / m.v)} detik.`, q: 'Kategori ambulasinya?', op, ok: i, y: 'Kecepatan di bawah 0,4 m/detik dalam rumah, 0,4 sampai 0,8 komunitas terbatas, di atas 0,8 komunitas.', t: `Kecepatan jalan ${f(a, 2)} m/detik: ${op[i].replace(/ \(.*/, '').toLowerCase()}` }; }
    if (m.j === 'cst') return { mutu: jepit(1 - Math.abs(v - m.n) * .35), h: `Tercatat ${v} kali. Yang benar ${m.n} kali.`, q: 'Apa artinya untuk perempuan 62 tahun?', op: ['Di bawah rata-rata', 'Sesuai rata-rata'], ok: v < 12 ? 0 : 1, y: 'Batas CDC untuk perempuan 60 sampai 64 tahun adalah 12 kali. Di bawah itu berarti kekuatan tungkai kurang.', t: `30 detik chair stand ${v} kali: ${v < 12 ? 'di bawah' : 'sesuai'} rata-rata usianya (batas 12)` };
    if (m.j === 'gon') { const d = Math.abs(v - m.a); return { mutu: d <= 5 ? 1 : jepit(1 - (d - 5) / 15), h: `Bacaan ${v}°. Sudut sebenarnya ${m.a}°.`, q: 'Dibanding abduksi normal?', op: ['Normal, sekitar 180°', 'Sangat terbatas'], ok: v >= 150 ? 0 : 1, y: 'Abduksi bahu normal sekitar 180 derajat. Selisih baca sampai 5 derajat masih wajar.', t: `ROM abduksi pasif bahu kanan ${v} derajat (terbatas)` }; }
    // 6MWT: v = {lap ketukan, benar lintasan nyata, t detik berhenti, spo2}
    const telat = v.t - m.t88, aman = telat < 0 ? .2 : jepit(1 - (telat - 30) / 40), r = SOAP.enam({ d: v.lap * 15, jk: k.jk, th: k.usia, bb: k.bb, tb: k.tb, s0: k.V.spo2, s1: v.spo2 }), mm = `menit ke-${f(v.t / 60)}`;
    return { mutu: jepit(1 - Math.abs(v.lap - v.benar) * .25) / 2 + aman / 2, h: `Jarak tercatat ${v.lap * 15} m (${v.lap} lintasan, sebenarnya ${v.benar}). Berhenti ${mm} dengan SpO2 ${v.spo2}%. ${telat < 0 ? 'Uji dihentikan sebelum ada alasan berhenti.' : aman > .9 ? 'Keputusan berhenti tepat.' : 'Terlambat berhenti, SpO2 sudah di bawah 88%.'}`,
      q: 'Apa temuan terpentingnya?', op: ['Kapasitas jalan normal', 'Desaturasi saat uji jalan'], ok: v.spo2 < 88 || 94 - v.spo2 >= 4 ? 1 : 0, y: 'SpO2 di bawah 88% atau turun 4% atau lebih berarti desaturasi. Uji dihentikan dan latihan perlu titrasi oksigen.',
      t: SOAP.teksEnam({ lint: 15, a: { spo2: k.V.spo2, hr: k.V.hr }, b: {}, s1: v.spo2, stop: v.t < 359 ? mm : '', alasan: v.t < 359 ? (v.spo2 < 88 ? 'SpO2 di bawah 88%' : 'keputusan pemeriksa') : '' }, r) };
  }

  const baru = () => ({ sisa: JATAH, tanya: [], per: {}, mas: [], put: '', prog: [] });

  function nilai(k, s) {
    const kunci = k.tanya.map((t, i) => t[3] ? i : -1).filter(i => i >= 0), wajib = k.periksa.filter(e => e.w), ok = k.masalah.filter(m => m[1]).length, n = kunci.length;
    const tahu = kunci.filter(i => s.tanya.includes(i)).length, sudah = wajib.filter(e => s.per[e.id]), tafsir = sudah.filter(e => s.per[e.id].benar), main = wajib.filter(e => e.main);
    const mb = s.mas.filter(i => k.masalah[i][1]).length, ms = s.mas.length - mb, r = x => s.prog.filter(i => k.program[i][1] === x), py = r('ya').length, ps = r('salah').length, pb = r('bahaya');
    const putus = s.put === (k.darurat ? 'rujuk' : 'lanjut');
    const b = [['Anamnesis', 20, tahu / n], ['Memilih pemeriksaan', 20, sudah.length / wajib.length], ['Interpretasi', 15, tafsir.length / wajib.length],
      main.length && ['Ketelitian mengukur', 10, main.reduce((a, e) => a + (s.per[e.id]?.mutu || 0), 0) / main.length], ['Masalah fungsi', 10, jepit((mb - ms) / ok)], ['Keputusan keamanan', 10, putus ? 1 : 0], [k.darurat ? 'Tindakan' : 'Program', 15, jepit((py - ps - 2 * pb.length) / 4)]].filter(Boolean);
    const maks = b.reduce((a, x) => a + x[1], 0); let total = Math.round(b.reduce((a, x) => a + x[1] * x[2], 0) / maks * 100);
    const batas = k.darurat && !putus ? 40 : pb.length ? 69 : 100, dipotong = total > batas; total = Math.min(total, batas);
    const lewat = [...kunci.filter(i => !s.tanya.includes(i)).map(i => `Belum ditanya: ${k.tanya[i][0]}`), ...wajib.filter(e => !s.per[e.id]).map(e => `Belum diperiksa: ${e.n}.`), ...sudah.filter(e => !s.per[e.id].benar).map(e => `Interpretasi ${e.n}: ${s.per[e.id].y}`),
      ...k.masalah.filter((m, i) => m[1] && !s.mas.includes(i)).map(m => `Masalah terlewat: ${m[0]}.`), ...s.mas.filter(i => !k.masalah[i][1]).map(i => `Tidak didukung temuan: ${k.masalah[i][0]}.`), ...r('salah').map(i => `${k.program[i][0]}: ${k.program[i][2]}`)];
    return { total, bintang: total >= 85 ? 3 : total >= 70 ? 2 : total >= 50 ? 1 : 0, bagian: b.map(([n, m, x]) => ({ n, m, x })), putus, bahaya: pb.map(i => `${k.program[i][0]}: ${k.program[i][2]}`), lewat, dipotong, batas };
  }

  /* bentuk data pasien yang dipakai soap.js, hanya berisi yang benar-benar didapat pemain */
  function pasien(k, s, kond) {
    const S = { ku: k.ku }, O = {}, res = [], A = { medis: k.medis }, P = {};
    const tambah = (o, x, t, j = '\n') => { o[x] = o[x] ? o[x] + j + t : t; };
    s.tanya.forEach(i => { const t = k.tanya[i]; if (t[4]) tambah(S, t[4], t[5], ' '); });
    k.periksa.forEach(e => { const r = s.per[e.id]; if (!r) return; if (e.ke === 'res') res.push({ teks: r.t }); else tambah(O, e.ke, r.t, '. '); });
    s.mas.forEach(i => tambah(A, k.masalah[i][2], k.masalah[i][0]));
    s.prog.forEach(i => { const [n] = k.program[i], v = kond.iv.find(x => x.n === n), d = v && v.d.slice(0, 4).filter(Boolean); tambah(P, v && v.l === 'E' ? 'edukasi' : 'program', n + (d && d.length ? ` (${d.join('; ')})` : '')); });
    if (!k.darurat) { P.tujuan = kond.gs.concat(kond.gm).join('\n'); P.pantau = kond.st && `Hentikan latihan bila: ${kond.st}`; }
    if (s.put) P.kontrol = s.put === 'rujuk' ? 'Rujuk segera, program latihan ditunda' : 'Lanjut program KFR';
    return { nama: k.nama, usia: k.usia, jk: k.jk, bb: k.bb, tb: k.tb, dxk: k.dxk, S, V: k.V, O, res, A, P, ed: {} };
  }
  return { JATAH, KASUS, baru, ukur, nilai, pasien, f };
})();
if (typeof module !== 'undefined') module.exports = SIM;
