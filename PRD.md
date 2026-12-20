# PRD: Leznova Economy

**Leznova Economy** (sebelumnya Calez Econscope) · Economic Intelligence for Indonesia · *Pahami ekonomi. Antisipasi perubahan.* · Built by Khalish

Lini produk (hanya untuk fitur yang sudah ada): **Pulse** = ringkasan ekonomi, harga minggu ini, kurs · **Insight** = data resmi · **Forecast** = proyeksi IMF (berlabel perkiraan) · **Voice** = suara warga · **Lab** = cek gaji, simulasi, karier & AI. "Leznova AI" belum dipakai karena asisten AI belum ada.

Kunci localStorage lama (`ec_*`, `ck_*`) sengaja tidak diganti agar data pengguna aman. Domain dan nama worker belum diganti (butuh persetujuan).

## Tujuan (satu jalur)
Bantu orang biasa paham **ekonomi Indonesia → efeknya ke dompet mereka**, pakai bahasa sehari-hari.
Fitur yang ga nyambung ke jalur ini masuk ke menu "Topik lain" atau ga dibikin.

## Pengguna
Pekerja, mahasiswa, ibu rumah tangga, dan pencari kerja. Kebanyakan buka lewat HP dari link WA/TikTok/IG.

## Aturan wajib
1. Jangan mengarang data. Pisahkan **data aktual**, **simulasi**, dan **prediksi**, dan kasih label di layar.
2. Setiap angka harus ada sumber dan tanggal pembaruannya.
3. Pakai API gratis dan open source. Layanan berbayar harus disetujui pemilik dulu.
4. Jangan simpan password dan jangan buka API key. Key cuma boleh ada di GitHub Secrets.
5. Uji di HP dan desktop. Lihat `tests/smoke.mjs`; deploy batal kalau tes gagal. Tes ngecek fungsi, error JS, tampilan melebar ke samping, /kerja, dan validitas arsip harga.
6. Bahasa santai sehari-hari, desain gelap gaya Apple glass.

## Fitur
| Fitur | Ada di | Data |
|---|---|---|
| Ringkasan ekonomi (inflasi, pengangguran, kemiskinan, pertumbuhan) + terjemahan "1 dari 21 orang" | Beranda | BPS, IMF, World Bank, ILOSTAT |
| Minggu ini di provinsimu: harga sembako, ▲▼ mingguan, grafik kecil, total belanja, saran | Beranda | PIHPS Bank Indonesia (aktual), porsi belanja (asumsi) |
| Riwayat harga: arsip harian per provinsi (`data/harga.json`), perbandingan sebulan lalu | Beranda | PIHPS (aktual, diarsip tiap hari) |
| Pantau ★ barang: peringatan kalau naik/turun ≥3% seminggu | Beranda | PIHPS |
| Banding provinsi: termurah, termahal, urutanmu | Beranda | PIHPS + porsi asumsi |
| Daftar belanjaku + kirim WA | Beranda | PIHPS, isian pengguna |
| Unduh laporan PDF / Excel (CSV) | Beranda, Cek gaji | Data di atas |
| Cek gaji cukup gak (status, sisa hari, UMP, gambar story), "Coba dengan contoh" 6 profil berlabel DATA CONTOH, simulasi dolar naik 10% | /cukup | Isian pengguna, UMP, PIHPS |
| Karier & AI (risiko, skill, roadmap 90 hari) | /kerja | ILO + simulasi (dilabeli) |
| Kurs rupiah | Tab Kurs | ExchangeRate-API, Frankfurter (ECB) |
| Suara warga (komentar YouTube, sentimen) | Tab Suara warga | YouTube Data API + Gemini, dianonimkan |
| Pengingat tiap Senin (.ics) | Beranda | – |

## Data & privasi
- Isian pengguna disimpan **hanya di HP pengguna** (localStorage): profil, provinsi, cek gaji, daftar belanja, barang dipantau.
- Statistik: Cloudflare Web Analytics (tanpa cookie) dan hitungan klik tombol anonim di Cloudflare KV (simpan ±13 bulan).
- Lengkapnya ada di `privacy.html`. Kebijakan itu wajib diperbarui tiap ada data atau fitur baru yang menyimpan sesuatu.

## Teknis
- `index.html` satu file, `cukup.html`, `privacy.html`. `/kerja` dibangun dari index lewat `solo.mjs`.
- `build-worker.mjs` → `worker.js` (Cloudflare Worker). `worker-api.js` = `/api/live` (kurs + pangan, cache 3 jam), `/api/ev`, `/stats`.
- GitHub Actions: update data harian 05.17 WIB, YouTube tiap Minggu, lalu tes, lalu deploy. Kalau ada yang gagal, otomatis bikin issue.

## Ukuran sukses
Dipantau di `/stats` (jumlah klik per tombol per hari):
- Klik "Cek gaji" dari beranda.
- Share WA dan unduh laporan.
- Barang yang dipantau ★.

## Belum dikerjakan / butuh persetujuan
- Domain sendiri (berbayar).
- Akun Google Play (±$25).
