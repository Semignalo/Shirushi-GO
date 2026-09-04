// Semua nilai di bawah ini masih DUMMY — gampang diganti sebelum undangan dikirim.

export const EVENT_DATE = '2026-10-31T09:00:00+07:00'

// Setelah Google Sheet + Apps Script Web App dibuat, tempel URL-nya di sini.
// Selama masih kosong, form RSVP jalan di "mode demo" (payload cuma di-log ke console).
export const RSVP_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwz8ednN0YF81gsQMP6pOwdDi4CzTwdQCpKRPYbZYq-znDxuYW_WXiZwx8k_d9MnDU5/exec'

export const COPY = {
  // 01 — Hero. Sampul undangan: sapaan, nama acara, countdown, + waktu/tempat
  // ringkas (satu baris, `meta`). Detail lengkap (alamat, peta) ada di RSVP.
  // ⚠️ DUMMY — meta.time / meta.venue masih karangan, ganti begitu venue fix.
  hero: {
    eyebrow: 'You’re Invited',
    dateDay: '31',
    dateMonth: '10',
    dateYear: '2026',
    title: ['SHIRUSHI', 'Grand Opening'],
    meta: { time: '09.00 WIB', venue: 'Shirushi Greenhouse' },
    footer: 'Scroll for more detail.'
  },
  // 02 — What awaits you. Sengaja soal APA YANG TERJADI HARI ITU, bukan
  // daftar layanan — layanan punya section sendiri (showcase, 04).
  highlights: {
    eyebrow: 'What Awaits You',
    title: 'A Little Something\nFor Your Visit',
    items: [
      {
        title: 'Free Plant',
        caption: 'Share your invitation poster, dan dapatkan satu tanaman untuk dibawa pulang.'
      },
      {
        title: 'Orchid Workshop',
        caption: 'Belajar merawat anggrek langsung bersama grower Shirushi.'
      },
      {
        title: 'Doorprize',
        caption: 'Anggrek hasil cross-breeding Shirushi menjadi hadiah utama untuk satu tamu.'
      }
    ]
  },
  brand: {
    wordmark: 'Shirushi',
    taglinePrefix: 'INDONESIA’S 1',
    taglineSup: 'ST',
    taglineSuffix: ' ONE STOP PLANT EXPERIENCE STORE.',
    caption: 'Orchids are our roots. Every plant we grow traces back to them — even the new species we’re breeding today.',
    specimenName: 'Cattleya Labiata'
  },
  // Kartu-kartu yang menumpuk saat discroll di section Showcase. Fotonya masih
  // pakai stok anggrek/rumah kaca yang sudah ada di /public/images — tinggal
  // ganti `image` ke foto layanan/portfolio asli, tanpa perlu ubah komponen.
  showcase: {
    title: 'Our Works & Services.',
    items: [
      {
        tag: 'SERVICE',
        title: 'Indoor Plant Landscaping',
        caption: 'Elevate your indoor space with our landscape, designed with intention.',
        image: '/images/service-indoor.jpg'
      },
      {
        tag: 'SERVICE',
        title: 'Outdoor Plant Landscaping',
        caption: 'Don’t worry if you’re more of an outdoorsy person, because we got it covered too.',
        image: '/images/service-outdoor.jpg'
      },
      {
        tag: 'SERVICE',
        title: 'Flower / Plant Rentals',
        caption: 'Got a space to decorate but don’t want to be hassled by the plant upkeep? Just rent the plants / flowers from us!',
        image: '/images/service-rental.jpg'
      },
      {
        tag: 'SERVICE',
        title: 'Orchid Cross-Breeding',
        caption: 'An orchid species uniquely yours is no longer a dream. We can make it happen.',
        image: '/images/service-crossbreed.jpg'
      },
      {
        tag: 'SERVICE',
        title: 'One-Stop-Shop',
        caption: 'Anything you need, name it. We have it.',
        image: '/images/service-onestop.jpg'
      }
    ]
  },
  // 05 — RSVP. Berdiri sendiri, latar terang, dan membawa recap tanggal +
  // lokasi lengkap (dulu ini isi section Closing yang sekarang dihapus —
  // perannya melebur ke sini).
  // ⚠️ DUMMY — recap.address & mapsUrl masih karangan.
  form: {
    eyebrow: 'RSVP',
    title: 'Konfirmasi Kehadiran',
    subtitle: 'Isi nama dan nomor WhatsApp-mu — gampang, kok. Kami tunggu kedatanganmu!',
    // Koordinat ini SUDAH REAL (dari user, bukan karangan) — venue & address
    // di bawah masih dummy dan sengaja tidak disebut kota tertentu supaya
    // tidak bentrok dengan koordinat asli ini (koordinat mengarah ke Malang,
    // bukan Jakarta seperti draft dummy sebelumnya).
    // Koordinat desimal (dikonversi dari 7°51'49.7"S 112°31'58.3"E yang
    // diberikan user) dipakai LocationMap untuk menarik ubin peta ASLI
    // (OpenStreetMap/CARTO) di sekitar venue, bukan lagi sketsa dekoratif.
    recap: {
      eyebrow: 'Detail Acara',
      dateLabel: 'Sabtu, 31 Oktober 2026',
      timeLabel: '09.00 WIB — selesai',
      venue: 'Shirushi Greenhouse',
      latitude: -7.8638056,
      longitude: 112.5328611,
      address: 'Alamat lengkap menyusul — sementara pakai titik di peta.',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=-7.8638056,112.5328611'
    },
    namePlaceholder: 'Nama lengkap',
    phonePlaceholder: 'Nomor WhatsApp',
    submitLabel: 'Kirim',
    submittingLabel: 'Mengirim…',
    successTitle: 'Terkirim!',
    successMessage: 'Terima kasih sudah konfirmasi — sampai ketemu di Grand Opening!',
    errorMessage: 'Gagal mengirim, coba lagi ya.',
    storyTitle: 'Bagikan ke Instagram Story',
    storyGeneratingLabel: 'Membuat kartu…',
    downloadLabel: 'Download',
    shareLabel: 'Share'
  }
}

// Kartu Instagram Story yang di-generate setelah RSVP berhasil: template desain
// final "Hi ___ We'd love to welcome you to Grand Opening SHIRUSHI" (dari
// /Users/stefanuslo/Projects/Shirushi/1x/Invitation Story.png, di-upscale ke
// 1080x1920) + nama tamu di-overlay tepat di garis kosong setelah "Hi".
// Koordinat di bawah BUKAN tebakan — diukur piksel-per-piksel dari file
// desain (garis bawah ada di x:493–955, y:361 pada kanvas 1080x1920; revisi
// desain kedua menggeser garis ini ~18px lebih tinggi dari versi pertama
// karena baris di bawah "Hi" ganti font/tinggi — x-range tetap sama).
export const STORY_TEMPLATE = {
  src: '/images/story-template.png',
  width: 1080,
  height: 1920,
  name: {
    x: 724,
    y: 352,
    baseline: 'alphabetic', // teks "duduk" di garis, bukan mengambang di tengah blank
    maxWidth: 400,
    minSize: 22,
    font: '600 50px Fraunces, Georgia, serif',
    color: '#ffffff',
    align: 'center'
  }
}
