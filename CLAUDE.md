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
  App.jsx            #backdrop + #stage > Hero, Highlights, Intro, Showcase, Form
  config.js          ★ SEMUA copy, tanggal, endpoint, daftar service, koordinat story card
  style.css          ★ seluruh desain (tokens → stage → per-section → short-viewport)
  index.css          token shadcn/Tailwind (praktis tidak terpakai)
  sections/                 ← urutannya = urutan di App.jsx
    Hero.jsx         01  video bg, "You're Invited", judul, waktu/tempat ringkas, countdown
    Highlights.jsx   02  "What awaits you" — acara HARI ITU, bukan layanan
    Intro.jsx        03  brand moment: orkid + wordmark + tagline + label spesimen
    Showcase.jsx     04  deck 5 kartu menumpuk saat scroll (+ fallback reduced-motion)
    Form.jsx         05  RSVP → Google Sheet → generate story card + recap tanggal/lokasi/Maps
  components/
    LocationMap.jsx  peta asli (ubin OpenStreetMap) interaktif, dipakai di Form
    ui/button.tsx    shadcn, tidak diimpor di mana pun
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

**Struktur 5 section** (rombakan 31 Agustus 2026, disederhanakan lagi di sesi yang sama
hari itu setelah dicoba jadi 8 section — Details/Message/Closing dihapus karena kepanjangan).
Urutannya: Hero → Highlights → Intro → Showcase → Form.

Section-section tambahan cukup memakai class `.panel` yang sudah ada — `.panel` memberi
`height: 100dvh` + `scroll-snap-align: start`, dan rule `.panel, #intro` memberi
`scroll-snap-stop: always`. **Jangan menulis plumbing snap baru untuk section baru;
pakai `.panel`.** `#form` adalah pengecualian yang disengaja — TIDAK pakai `.panel`,
harus tetap content-sized (lihat "RSVP & story card" di bawah). Eyebrow section pakai
`.section-eyebrow` bersama (warna di-override per-section karena latarnya terang-gelap
bergantian; `#form` masih pakai `.form-eyebrow` sendiri dari sebelum konvensi ini ada).

`style.css` diurut & dinomori ulang mengikuti urutan baca:
`1. HERO → 2. HIGHLIGHTS → 3. INTRO → 4. SHOWCASE → 5. FORM`. Pertahankan konvensi
itu kalau menambah section lagi.

**`#form` sekarang latar TERANG** (`--cream`), bukan hijau gelap seperti draft
sebelumnya — satu-satunya section terang yang juga menampung form. Hampir semua
warna di blok `5. FORM` sengaja dibalik dari versi gelapnya (input, judul, teks error,
story card). Kalau menambah elemen baru di situ, jangan reuse token
`rgba(255,255,255,*)` yang mengasumsikan latar gelap.

`#form` juga membawa **recap tanggal/waktu/lokasi** (`.form-recap`, SETELAH form
input, bukan sebelum) — ini dulunya isi section Closing yang sudah dihapus, perannya
melebur ke sini karena RSVP dianggap momen yang tepat untuk mengingatkan kapan & di
mana. Urutannya sengaja form dulu baru recap, dan `.form-recap` sengaja TIDAK
dikotakkan (tanpa background/border) — kalau mau menambah info lain di situ, jangan
diam-diam kasih dia card styling, itu keputusan desain yang sudah ditolak sekali.
Hero sendiri juga membawa versi ringkas satu baris (`.hero-meta`, dari `hero.meta` di
config) — jadi ada duplikasi tanggal/waktu yang disengaja antara Hero dan `#form`,
bukan bug. Tidak ada lagi `.recap-place` (venue+address terpisah) — venue name-nya
sudah ditampilkan oleh `LocationMap` sendiri, jadi blok itu dihapus karena duplikat
dan makan tempat (lihat "RSVP 1 layar" di bawah).

**`#form` WAJIB muat 1 layar di kondisi awal (sebelum submit)** — instruksi eksplisit
user. Dicapai lewat `min-height: 100dvh` + `justify-content: center` di `#form`
(BUKAN `height` tetap — itu akan mengunci tinggi dan mematahkan pertumbuhan pasca-submit
di bawah), plus padding/gap yang dipadatkan. **Jangan longgarkan padding/gap di
`#form`, `.form-header`, `.rsvp-form`, `.form-recap` tanpa mengecek ulang muat-1-layar**
di 844px, 667px (iPhone SE), DAN 620px (breakpoint `@media max-height:620px` — cek
juga blok ini kalau ubah spacing, dulu pernah stale dan malah memperbesar padding).
Sudah diverifikasi pas 1 layar (tinggi `#form` == tinggi viewport) di ketiganya.

Di dalam recap ada **`LocationMap`** (`src/components/LocationMap.jsx`) — kartu
interaktif kecil (tilt saat mouse bergerak) yang menampilkan **peta asli**: ubin dari
`tile.openstreetmap.org` di sekitar koordinat venue, bukan sketsa dekoratif. Versi
pertama widget ini memang sketsa karangan (jalan/gedung palsu) dan user komplain
"kok gak muncul gambar map-nya" — sketsa itu diganti total dengan ubin peta sungguhan
begitu terungkap itu yang dimaksud.

**Peta ini tampil sebagai preview SEJAK AWAL, bukan cuma setelah diketuk** —
awalnya ubin cuma di-mount lewat `AnimatePresence` saat `isExpanded`, tapi user
minta preview sudah kelihatan sebelum kartu dibuka. Sekarang `.location-tiles`,
`.location-pin`, `.location-map-fade`, `.location-attribution` semuanya elemen
permanen di `.location-map-card` (bukan lagi dibungkus wrapper `.location-map-expanded`
yang di-mount/unmount — wrapper itu sudah dihapus). Ketuk sekarang cuma memperbesar
tinggi kartu untuk menampilkan koordinat + tombol "Buka di Maps", bukan lagi
"membuka" peta yang sebelumnya tersembunyi. **Teks hint "Ketuk untuk perbesar" juga
sudah dihapus** (`.location-hint` tidak ada lagi) — user minta itu dibuang begitu
preview-nya sudah kelihatan tanpa perlu diberitahu untuk mengetuk.

**Ubin OSM asli itu berwarna-warni & penuh label** (nama jalan, nama kecamatan) —
user bilang jelek, minta versi siluet. Karena ini gambar raster (bukan peta vektor),
label tidak bisa benar-benar dihapus dari sumbernya; solusinya `.location-tile`
diberi `filter: grayscale(1) contrast(1.15) blur(1.8px)`. **`blur`, bukan
`brightness`, yang melakukan pekerjaan sebenarnya** — percobaan pertama pakai
`brightness(1.3)` untuk "membersihkan" peta malah kebalik: area terang (jalan,
latar) hilang duluan jadi putih polos sementara teks (gelap) tetap kebaca jelas.
Blur menyamarkan teks kecil jadi noda tak terbaca sementara bentuk jalan/sungai
(area lebih besar, lebih tahan blur) tetap utuh sebagai siluet. `.location-map-gradient`
di atasnya diubah dari gradient diagonal tipis jadi tint rata (`background:
var(--brand-green); opacity:.3; mix-blend-mode:color`) yang menyatukan semuanya ke
satu tone hijau brand. Kalau mau menajamkan lagi peta ini, JANGAN naikkan
`brightness` — naikkan `blur` atau turunkan `zoom` (sekarang 14, makin kecil makin
sedikit detail/label yang perlu disamarkan).

Kartu ini juga sekarang **berdenyut halus di shadow-nya saat idle** (belum
diperbesar) — `.location-map.is-idle` menjalankan `@keyframes location-heartbeat`
(box-shadow menyebar dari 0 ke ~13px sambil opacity turun ke 0, ulang tiap 2.4s),
dipasang lewat class toggle di JSX berdasar `isExpanded`. Ini pengganti teks
"Ketuk untuk perbesar" yang sudah dihapus — memberi tahu kartu bisa ditekan tanpa
kata-kata. **Sengaja ditaruh di `.location-map` (wrapper luar), bukan
`.location-map-card`** — `.location-map-card` punya `overflow:hidden` untuk
mengklip mosaic ubin peta ke sudut rounded, dan `overflow:hidden` pada elemen yang
sama akan ikut memotong box-shadow miliknya sendiri di tepi radius (jebakan CSS
yang umum). Berhenti berdenyut begitu `isExpanded` true — sudah jelas interaktif,
tidak perlu ajakan lagi. Otomatis diredam di reduced-motion oleh rule global yang
sudah ada di awal `style.css` (tidak perlu penanganan khusus).

Sempat dicoba pakai basemap CARTO (`light_all`/`dark_all`, dari komponen referensi
yang diberikan user) tapi **anonymous access CARTO sekarang mensyaratkan API key** —
tanpa key tetap balas HTTP 200, tapi ubinnya dibubuhi watermark besar
"API KEY REQUIRED" di tengah gambar (baru ketahuan setelah dites langsung di
browser, bukan dari dokumentasi manapun). **Jangan pakai basemap CARTO lagi tanpa
API key** — `tile.openstreetmap.org` yang dipakai sekarang tidak butuh key untuk
volume traffic serendah undangan ini, tapi **wajib atribusi** (syarat lisensi ODbL,
lihat `.location-attribution` — jangan dihapus tanpa mengganti sumber peta).

Ini **satu-satunya request jaringan ke pihak ketiga di seluruh situs ini** — satu
konsekuensi nyata dari peta asli dibanding sketsa lama: 9 ubin (~256×256px tiap
tile) di-preload begitu `LocationMap` mount (bukan cuma saat diketuk), jadi setiap
kali RSVP section masuk ke DOM (yaitu setiap page load, karena semua section render
sekaligus di app ini, tidak ada lazy-load per-section) situs diam-diam memanggil
`tile.openstreetmap.org` 9x. Wajar untuk trafik undangan pribadi, tapi bukan lagi
"situs statis murni tanpa panggilan eksternal" seperti sebelumnya (Google Fonts
adalah satu-satunya pengecualian yang sudah ada dari awal).

Tombol **"Buka di Maps" cuma muncul saat kartu sedang diperbesar** (bukan tombol
terpisah yang selalu tampil seperti draft sebelumnya; user minta itu dihapus dan
dipindah ke sini). Tombol ini ditaruh di `.location-map-content` (layer konten asli,
`z-index: 3`, paling atas) — **BUKAN** ditumpuk langsung di atas `.location-tiles`/
`.location-pin` (layer peta) — percobaan pertama menaruhnya di layer peta gagal
karena elemen lain di situ yang z-index-nya lebih tinggi diam-diam menutupi &
menangkap semua klik. Kalau menambah elemen interaktif baru ke widget ini, taruh di
`.location-map-content`, jangan di layer peta. Tinggi kartu (collapsed 130px/108px
short, expanded 236px/196px short) di-drive dari JS (`isShort` state via
`matchMedia('(max-height: 620px)')`, ambang sama dengan breakpoint CSS) karena
`motion`'s inline `animate` height tidak bisa di-override CSS media query.

`latitude`/`longitude` di `COPY.form.recap` **SUDAH REAL** (dikonversi dari
`7°51'49.7"S 112°31'58.3"E` yang diberikan user → `-7.8638056, 112.5328611`, area
Malang — bukan lagi tebakan Jakarta), dipakai `LocationMap` untuk menghitung ubin
peta yang benar. `mapsUrl` pakai koordinat desimal yang sama untuk link Google Maps.
`address` masih dummy tapi sengaja digenerikkan ("Alamat lengkap menyusul…") supaya
tidak kontradiksi dengan koordinat asli ini — dulu draft-nya masih menyebut "Jakarta
Selatan" yang jelas salah begitu koordinat Malang masuk.

**Sengaja ditulis pakai stack asli proyek ini** (JSX biasa, `motion/react`, CSS tulis
tangan di `style.css` blok `5. FORM`) — kalau ada referensi/prompt yang minta komponen
React dengan struktur shadcn (`/components/ui`), Tailwind, TypeScript, atau import
dari `framer-motion`: **jangan diikuti mentah-mentah**, proyek ini eksplisit tidak
pakai itu (lihat "Yang terpasang tapi tidak terpakai" di atas) — port dulu ke pola
yang sudah ada, seperti yang dilakukan di sini.

**Sudah diuji** (Chrome headless via CDP dengan touch event asli, bukan cuma mouse —
tidak ada Playwright/Puppeteer terpasang di project ini):
rantai snap 5 section utuh · deck Showcase tetap normal · Hero tidak overflow meski
lebih padat (tambahan `.hero-meta`) di 844px maupun 620px · **`#form` pas 1 layar di
844/667/620px** (termasuk setelah `LocationMap` collapsed dinaikkan ke 130px/108px
short untuk preview peta) **lalu tumbuh setelah RSVP sukses dan tetap discroll sampai
berhenti wajar di akhir dokumen** (sekarang `#form` section TERAKHIR, tidak ada
section sesudahnya) · 9 ubin OpenStreetMap kebukti benar-benar termuat (`naturalWidth`
256, bukan cuma placeholder) baik sebelum maupun sesudah kartu diketuk · ketuk
`LocationMap` untuk expand lalu klik "Buka di Maps" tidak ikut men-collapse kartu
(stopPropagation) dan href-nya benar · reduced-motion tetap jatuh ke `ShowcaseStatic`,
video Hero tetap pause · nol console error.
**Belum diuji di Safari iOS asli** — momentum & snap WebKit beda dari Chrome.

**Masih dummy / belum selesai:**

- ✅ Slot peta di `#form` **sudah terisi** — `LocationMap` sekarang menampilkan
  ubin OpenStreetMap asli (bukan lagi kotak kosong, dan bukan lagi sketsa dekoratif
  karangan seperti draft pertama).
- ✅ Koordinat Shirushi **sudah real** (lihat paragraf di atas) — tapi `venue`
  ("Shirushi Greenhouse") dan `address` masih dummy.
- `COPY.hero.meta`, `COPY.highlights`, `COPY.form.recap.address` semuanya **DUMMY**
  (ditandai komentar ⚠️ di `config.js`) — alamat lengkap dan daftar acara masih
  karangan.
- `RSVP_ENDPOINT` kosong — masih demo mode
- Koordinat nama di `STORY_TEMPLATE` belum dicocokkan ke desain final
- `public/video/hero-bg.mp4` 14 MB + `public/images` 11 MB — belum dioptimasi
- `Intro.jsx` memakai class `intro-cell` & `intro-cell-bloom` yang tidak ada di
  `style.css` (sisa lama, tidak mengganggu)
- File sampah di root: `Attached Element Context from Integrated` (dump HTML dari IDE, aman dihapus)
- `.claude/skills/impeccable` dan `.agents/skills/impeccable` duplikat, ~3.4 MB masing-masing,
  ikut ter-commit. Pertimbangkan di-gitignore.
