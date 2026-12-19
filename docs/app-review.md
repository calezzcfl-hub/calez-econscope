# Paket App Review Meta — Instagram Public Content Access

Tujuan: mengizinkan Calez Econscope mencari postingan publik per hashtag (contoh #phk, #hargamahal) untuk menghitung topik dan nada keluhan ekonomi secara agregat dan anonim.

## 1. Beres-beres app dulu (App settings → Basic)
| Isian | Nilai |
|---|---|
| Display name | Calez Econscope (samakan dengan nama web; sekarang masih "Khalish Econscope") |
| App domains | calez-econscope.mediacalez.workers.dev |
| Privacy Policy URL | https://calez-econscope.mediacalez.workers.dev/privacy.html |
| User data deletion | Data deletion instructions URL → https://calez-econscope.mediacalez.workers.dev/privacy.html#hapus |
| Category | Education (atau News) |
| App icon | 1024×1024 PNG, logo Calez Econscope |
| Contact email | mediacalez@gmail.com |

Lalu **Business Verification** (Business Settings → Security Center). Meta biasanya mewajibkan ini untuk fitur ini. Siapkan dokumen usaha/identitas sesuai yang diminta Meta.

## 2. Yang diajukan (App Review → Permissions and Features)
- `instagram_basic` — Advanced access
- `pages_show_list`, `pages_read_engagement` — Advanced access
- **Instagram Public Content Access** (feature)

## 3. Teks "How will your app use this?" (Inggris, tinggal tempel)

> Calez Econscope is a free, public website that explains Indonesia's economy to ordinary people in plain Indonesian. It compares official statistics (Statistics Indonesia, Bank Indonesia, IMF, World Bank) with what citizens publicly say about cost of living, layoffs and job hunting.
>
> We use Instagram Public Content Access only through the Hashtag Search endpoints (`ig_hashtag_search`, `/{hashtag-id}/recent_media`, `/{hashtag-id}/top_media`) for a fixed list of about 10 economy-related Indonesian hashtags (e.g. #phk, #hargamahal, #carikerja, #cicilan). From each post we read only the caption and timestamp.
>
> Captions are processed automatically to count topics (food prices, layoffs, job search, debt, housing) and sentiment. We publish only aggregated numbers (e.g. "62% of 400 posts about #phk this week are complaints") plus at most two short anonymized excerpts per topic with usernames, mentions, links and phone numbers removed. We never display usernames or profile information, never contact users, and do not store full captions after analysis. Data is refreshed weekly by a server-side job; no end user logs in with Instagram.
>
> The results are shown in the "Suara warga" (Citizen Voices) tab of https://calez-econscope.mediacalez.workers.dev, next to official statistics, so readers can see whether official numbers match public experience.

## 4. Video screencast (wajib, 1–3 menit, boleh tanpa suara, kasih teks/caption)
1. Buka web → tab **Suara warga** → tunjukkan tab sumber "Instagram (menunggu persetujuan)".
2. Tunjukkan contoh hasil agregat dari YouTube (persen keluhan, topik, kutipan anonim) dan jelaskan: "Instagram data will appear in the same aggregated, anonymized format."
3. Buka **Graph API Explorer**, pilih app ini, jalankan `GET /ig_hashtag_search?user_id=17841434094572760&q=phk` → tunjukkan error #10 (bukti butuh persetujuan) atau, jika sudah ada Standard access, hasil hashtag ID.
4. Tunjukkan halaman **Kebijakan Privasi** bagian Instagram dan Penghapusan data.

## 5. Catatan
- Proses review biasanya beberapa hari sampai beberapa minggu dan bisa ditolak; baca alasan penolakan lalu ajukan ulang.
- Batas API: maksimal 30 hashtag unik per 7 hari per akun IG.
- Jangan pernah menaruh token di repo ini. Simpan di GitHub Secrets / environment.
