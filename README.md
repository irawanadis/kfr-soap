# SOAP KFR

Generator SOAP rehabilitasi medik untuk dipakai di depan pasien: isi identitas, periksa dengan timer di aplikasi, baca interpretasinya, lalu salin SOAP ke RME.

Alamat aplikasi: https://irawanadis.github.io/kfr-soap/

## Alur

1. **Pasien**: identitas, kondisi utama dan fasenya, anamnesis. Teks dari foto rekam medik pengonsul bisa dibaca di perangkat (tanpa dikirim) lalu dipilih per baris.
2. **Periksa**: tanda vital (dengan penghitung nadi dan napas), pemeriksaan fisik, dan 253 tes atau skor. 6MWT punya timer 6 menit, penghitung lintasan, aba-aba suara tiap menit, persen prediksi, VO2, dan METs.
3. **Rencana**: saran masalah, tujuan, program, dan edukasi menurut kondisi. Semua saran harus dipilih, tidak ada yang masuk sendiri.
4. **SOAP**: teks siap salin per bagian atau sekaligus.
5. **Rekap**: resume semua pasien, dikelompokkan per SPV, untuk dibacakan saat visite.

Daftar SPV ada di baris `SPV` pada awal `app.js`.

## Data pasien

Data hanya disimpan di browser perangkat yang dipakai, tidak dikirim ke mana pun, dan terhapus saat aplikasi dibuka lebih dari 7 hari setelah perubahan terakhir. Jangan menaruh data pasien di repo ini.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html`, `app.js`, `app.css` | Halaman dan alur aplikasi |
| `soap.js` | Rumus 6MWT, IMT, usia, dan penyusun teks SOAP |
| `mesin.js`, `mesin.css`, `data.js` | Mesin kalkulator dan data, dibuat otomatis, jangan diedit langsung |
| `ocr/` | Pembaca teks foto, Tesseract.js 7 (Apache-2.0) dengan data bahasa Indonesia dan Inggris |
| `alat/ambil.py` | Membuat ulang tiga berkas di atas dari KFR Assessment Center dan data tatalaksana |
| `alat/uji.js` | Uji rumus dan alur lengkap di browser |

Setelah mengubah berkas aplikasi, jalankan `node alat/uji.js` (perlu Playwright).

Interpretasi di aplikasi adalah alat bantu. Keputusan klinis tetap pada dokter.
