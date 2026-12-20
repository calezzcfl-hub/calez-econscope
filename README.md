# Leznova Economy

Dashboard ekonomi Indonesia untuk orang awam: data resmi (BPS, Bank Indonesia, IMF, World Bank, ILO) + keluhan warga di media sosial, dijelaskan pakai bahasa sehari-hari.

Live: https://calez-econscope.mediacalez.workers.dev

## Isi
- `index.html` – dashboard (data disematkan sebagai JSON bertanggal)
- `cukup.html` – kalkulator "gaji cukup nggak?" pakai harga sembako BI
- `worker-api.js` – endpoint `/api/live`: kurs USD/IDR + harga pangan, cache 3 jam
- `update-data.mjs` – ambil IMF, World Bank Data360, ILOSTAT
- `social.mjs` – komentar YouTube publik (anonim) + label sentimen Gemini
- `build-worker.mjs` – gabung semua jadi `worker.js`

## Update otomatis (GitHub Actions)
Tiap hari: data resmi diperbarui lalu deploy. Tiap Minggu: komentar YouTube.
Isi **Settings → Secrets and variables → Actions**:
`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `YT_API_KEY`, `GEMINI_API_KEY`.
Jangan pernah menulis key ke dalam file.
