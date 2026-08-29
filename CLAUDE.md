# Shirushi — Grand Opening Invitation

Undangan digital sehalaman untuk grand opening **Shirushi**, "Indonesia's 1st one stop
plant experience store". Tamu membuka link di HP, scroll seperti Instagram Story
(satu section = satu layar, snap), lalu RSVP. Setelah RSVP berhasil, sistem
men-generate kartu Instagram Story berisi nama tamu untuk mereka bagikan.

Acara: **31 Oktober 2026** (`EVENT_DATE` di `src/config.js`).

---

## Perintah

```bash
npm run dev       # Vite dev server (host: true, jadi bisa dibuka dari HP di LAN)
npm run build
npm run preview
```

Tidak ada test, linter, atau type-check script. Jangan mengarang perintah yang tidak ada.

---

## Stack

React 19 + Vite 5, **Motion** (`motion/react`, bukan `framer-motion`) untuk animasi,
Tailwind v4 + shadcn terpasang tapi **hampir tidak dipakai** — lihat catatan di bawah.
Lucide untuk ikon. Tidak ada backend: RSVP menembak Google Apps Script Web App.

### Yang terpasang tapi tidak terpakai

Jangan bingung melihat dependency ini — semuanya sisa eksperimen awal yang belum dibersihkan:

| Item | Status |
|---|---|
| `src/components/ui/button.tsx`, `components.json`, shadcn | tidak diimpor di mana pun |
| Tailwind v4 + `src/index.css` (129 baris token shadcn) | ter-load, tapi nyaris tak ada class Tailwind di JSX |
| `@designcodeio/threeui` | hanya CSS-nya yang diimpor di `main.jsx`; tidak ada komponen ThreeUI |
| `three` | tidak diimpor sama sekali |
| `tsconfig.*.json`, TypeScript | hanya `src/lib/utils.ts` & `button.tsx` yang `.ts(x)`; sisanya `.jsx` |

**Styling asli proyek ini ada di `src/style.css` (738 baris CSS tulis tangan).** Itu
sumber kebenaran untuk semua tampilan. Kalau menambah UI, ikuti pola CSS di sana —
jangan diam-diam pindah ke Tailwind.

---

## Peta file

```
src/
  main.jsx           entry; import threeui/style.css → index.css → style.css
  App.jsx            #backdrop + #stage > Hero, Intro, Showcase, Form
  config.js          ★ SEMUA copy, tanggal, endpoint, daftar service, koordinat story card
  style.css          ★ seluruh desain (tokens → stage → per-section → short-viewport)
  index.css          token shadcn/Tailwind (praktis tidak terpakai)
  sections/
    Hero.jsx         video bg, tanggal, logo, judul, countdown
    Intro.jsx        brand moment: orkid + wordmark + tagline + label spesimen
    Showcase.jsx     deck 5 kartu menumpuk saat scroll (+ fallback reduced-motion)
    Form.jsx         RSVP → Google Sheet → generate story card
  hooks/useCountdown.js
  lib/storyImage.js  render nama tamu ke template PNG via canvas
google-apps-script.gs  ditempel ke Apps Script; berisi instruksi deploy lengkap
public/images/       11 MB  |  public/video/hero-bg.mp4  14 MB
```

`config.js` sengaja dibuat jadi satu-satunya tempat edit konten. **Kalau perubahan
yang diminta hanya soal teks, gambar service, atau tanggal — cukup sentuh `config.js`.**

---

## Design system

Token di `:root` awal `style.css`:

- Hijau: `--green-900 #0b1f16` · `--green-800 #0f2e20` · `--green-700 #1b4332` · `--green-600 #2d6a4f`
- Aksen: `--gold #a3924a` · `--cream #f5f5f0` · `--brand-green #3f6b39` (khusus Showcase)
- Font: `--serif` Noto Serif (judul) · `--sans` Inter (body) · `--display` Poppins (eyebrow/label) · `--wordmark` Fraunces
- `--ease: cubic-bezier(.22,1,.36,1)` — dipakai konsisten di CSS **dan** sebagai `EASE` di tiap section JSX
- `--panel-max: 520px` · `--pad: 6vw`

**Mobile-lock.** `#stage` dikunci di `max-width: 520px` untuk **semua** ukuran layar,
termasuk desktop — sengaja, supaya seluruh usaha desain fokus di satu layout HP.
Di desktop tampil sebagai kolom di tengah dengan `#backdrop` blur di belakangnya.
Override ≥640px/≥900px yang lama ada di git history kalau suatu saat perlu balik.

Ada juga blok `@media (max-height: 620px)` untuk HP pendek/landscape.

**Pola animasi.** Semua section pakai varian Motion yang sama: `riseIn` (opacity+y)
dengan orkestrasi `stagger(delayChildren, staggerChildren)`. Ikuti pola itu untuk
section baru, jangan bikin bahasa animasi baru.

---

## Keputusan teknis yang mahal — jangan diulang

### Scroll snap

`html` adalah **satu-satunya** scroll container, dengan `scroll-snap-type: y mandatory`.
Dua jebakan yang sudah memakan waktu berjam-jam:

1. `#stage` memakai `overflow-x: clip`, **bukan** `hidden`. `overflow-x: hidden`
   memaksa computed `overflow-y` jadi `auto`, diam-diam menjadikan `#stage` scroll
   container di antara `html` (tempat `scroll-snap-type`) dan section (tempat
   `scroll-snap-align`) — rantai snap putus total.
2. `#showcase` dan `#form` sengaja **bukan** snap target dan dikecualikan dari
   `scroll-snap-stop: always`, karena keduanya lebih tinggi dari viewport.

### Deck Showcase (paling rumit di proyek ini)

Keluhan asli user: *"kalau scroll kencang, semua card-nya langsung lewat semua"* —
satu swipe panjang harus tetap maju **satu kartu saja**.

Solusi sekarang: section tinggi (`100dvh + cards × --card-scroll`) dengan
`.showcase-pin` yang `position: sticky`, kartu digerakkan `useTransform` dari
`scrollYProgress`, dan satu `.showcase-snap-stop` tak terlihat per kartu yang
diposisikan `absolute` di titik istirahat masing-masing.

Dua pendekatan yang **sudah gagal** — jangan dicoba lagi:

- **Menjepit scroll dokumen dari JS** → melawan momentum iOS tiap frame; user bilang *"kaku dan glitchy"*.
- **Memberi deck nested scroller sendiri** → snap-nya rapi, tapi deck menutupi hampir
  seluruh section dan scroll chaining keluar tidak pernah terpicu, jadi kartu terakhir
  buntu, tidak bisa lanjut ke `#form`.

`.showcase-snap-stop` **harus** `position: absolute`. `.showcase-pin` yang sticky tetap
memakan 100dvh di flow, jadi sibling in-flow akan meleset satu layar penuh.

> ⚠️ **Komentar usang.** Komentar di blok `html, body` (`style.css` ~baris 40–50) masih
> menyebut *"#showcase now pages its cards inside its own nested scroller and is 100dvh
> like the rest"*. Itu deskripsi percobaan yang sudah dibuang. Yang benar ada di
> komentar blok `SHOWCASE`. Perbaiki kalau sempat.

### Reduced motion

`Showcase.jsx` bercabang jadi `ShowcaseStatic` (daftar vertikal biasa) — bukan deck
dengan animasi dimatikan, karena itu akan menyisakan tumpukan yang tak pernah bergerak.
Perhatikan: `useReducedMotion()` mengembalikan `null` sebelum media query terbaca,
jadi pengecekannya `=== true` secara eksplisit.

---

## RSVP & story card

`RSVP_ENDPOINT` di `config.js` masih **kosong** → form jalan di *demo mode*
(payload hanya di-`console.log`, delay 500 ms palsu, tetap lanjut ke success state).

Untuk mengaktifkan: ikuti instruksi di `google-apps-script.gs` (buat Sheet → Apps Script →
deploy sebagai Web App, *Execute as: Me*, *Who has access: Anyone*), lalu tempel URL-nya
ke `RSVP_ENDPOINT`. POST dikirim dengan `Content-Type: text/plain` — itu disengaja untuk
menghindari CORS preflight ke Apps Script.

Story card: `public/images/story-template.png` (1080×1920, sudah ada) di-render ke canvas,
nama tamu di-overlay memakai `STORY_TEMPLATE.name` di `config.js`. Ukuran font mengecil
otomatis 2px per langkah sampai nama muat. **Koordinat `x: 540, y: 1500` masih tebakan
awal — belum pernah dicocokkan ke desain final.** Kalau posisi nama terlihat meleset,
di situ perbaikannya, bukan di kode.

---

## Cara kerja yang diharapkan user

- **Konfirmasi dulu sebelum menambah fitur.** Instruksi eksplisit: *"tiap ada tambahan
  fitur konfirmasi dulu, jangan langsung buat."* Kerjakan yang diminta, tawarkan sisanya.
- **Diskusi dulu untuk perubahan besar.** Pola yang disukai: *"coba kita diskusikan dulu,
  tanyakan semua yang km gak tau"* — ajukan pertanyaan berkelompok sebelum menulis kode.
- **Jaga tetap sederhana.** User pernah menghentikan pengembangan karena
  *"strukturnya terlalu complex untuk hanya invitation biasa"*, dan menyuruh menghapus
  `DESIGN.md` (spec 580 baris bergaya Starbucks). Jangan hidupkan kembali dokumen semacam itu.
- **Uji di HP.** Kelambatan scroll dan tumpang tindih teks selalu dilaporkan dari HP asli,
  bukan dari responsive mode browser.
- **Bahasa.** Balas dalam Bahasa Indonesia.

### Gaya copywriting

Diturunkan dari company profile Shirushi. **Campur Indonesia–Inggris, bukan Indonesia murni**
(user menolak versi terjemahan penuh). Pembagian yang berlaku sekarang:

- Bagian mengundang/percakapan (Hero, RSVP) → Indonesia, santai, menyapa langsung
  (*"Isi nama dan nomor WhatsApp-mu — gampang, kok."*)
- Bagian brand (tagline, judul & caption service) → Inggris

Caption service di `config.js` diambil dari compro — jangan ditulis ulang tanpa diminta.

### Aset

Sumber gambar mentah: `/Users/stefanuslo/Projects/Shirushi/Asset` (working directory kedua,
di luar repo). Berisi `Interior.png`, `Outdoor.png`, `rental.png`, `Crossbreed.png`,
`One Stop.png`, `Shirushi Compro.png`, `2.png`, `3.png`. Turunannya sudah masuk ke
`public/images/service-*.jpg`.

---

## Status sekarang

**Sudah jalan:** Hero (video + countdown), Intro (orkid + wordmark + label spesimen),
Showcase (deck 5 service), Form (RSVP + story card), snap scroll, jalur reduced-motion,
penyesuaian viewport pendek.

**Masih dummy / belum selesai:**

- `RSVP_ENDPOINT` kosong — masih demo mode
- Koordinat nama di `STORY_TEMPLATE` belum dicocokkan ke desain final
- Belum ada data venue/alamat/jam sama sekali. Hero hanya bilang *"Detail lokasi menyusul"*
- `public/video/hero-bg.mp4` 14 MB + `public/images` 11 MB — belum dioptimasi
- File sampah di root: `Attached Element Context from Integrated` (dump HTML dari IDE, aman dihapus)
- `.claude/skills/impeccable` dan `.agents/skills/impeccable` duplikat, ~3.4 MB masing-masing,
  ikut ter-commit. Pertimbangkan di-gitignore.

---

## ⏸ Pekerjaan yang tertunda — perombakan struktur section

Sesi terakhir (29 Agustus 2026) **berhenti di tengah diskusi**, belum ada kode yang ditulis.
Ini konteks paling penting untuk melanjutkan.

User ingin merombak dari 4 section sekarang menjadi struktur bergaya undangan:

```
01  Invitation Hero        "You're Invited" / Shirushi Grand Opening
02  Event Details          Date / Time / Location
03  Invitation message     "Kami ingin mengajak kamu…"
04  What awaits you        Plants / Experience / Store
05  Our Works & Services   ← baru masuk konten brand
06  RSVP
07  Location / reminder
```

**Sudah diputuskan user:**

| Pertanyaan | Jawaban |
|---|---|
| Data acara (alamat, jam, rundown) | Masih dummy semua — bangun layout dulu, key config diberi placeholder bertanda DUMMY |
| Nasib section Intro (orkid) | Dipertahankan sebagai **jembatan sebelum 05** → total jadi 8 section |
| Beda 02 vs 07 | **02 ringkas** (tanggal/jam/nama tempat + countdown + Add to Calendar), **07 praktis** (peta, alamat lengkap, parkir/dress code, tombol Maps, reminder terakhir) |
| Section 04 | *"gabung aja"* — **ambigu, belum terjawab** |

**Masih terbuka — tanyakan lagi sebelum menulis kode:**

1. **"Gabung aja" untuk 04 itu ke mana?** Tiga bacaan: gabung ke 05 Works & Services /
   gabung ke Intro orkid / gabung ke 03 pesan undangan.
2. **Countdown** sekarang di Hero — tetap di sana, pindah ke 02 Detail, pindah ke 07, atau muncul dua kali?
3. **Peta di 07** — tombol ke Google Maps saja, embed iframe, atau gambar peta statis bergaya brand?
4. **Bahasa** — pertahankan campuran sekarang, atau seragamkan?

Pertanyaan-pertanyaan ini sempat diajukan tapi sesi berakhir sebelum dijawab.
