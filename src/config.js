// Semua nilai di bawah ini masih DUMMY — gampang diganti sebelum undangan dikirim.

export const EVENT_DATE = '2026-10-31T09:00:00+07:00'

// Setelah Google Sheet + Apps Script Web App dibuat, tempel URL-nya di sini.
// Selama masih kosong, form RSVP jalan di "mode demo" (payload cuma di-log ke console).
export const RSVP_ENDPOINT = ''

export const COPY = {
  hero: {
    dateDay: '31',
    dateMonth: '10',
    dateYear: '2026',
    title: ['SHIRUSHI', 'Grand Opening'],
    quote: '"Bukan toko tanaman biasa. Ini ruang hijau pertama yang bawa plant experience ke tengah kota."',
    footer: 'Detail lokasi menyusul — jangan sampai kelewatan.'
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
  form: {
    eyebrow: 'RSVP',
    title: 'Konfirmasi Kehadiran',
    subtitle: 'Isi nama dan nomor WhatsApp-mu — gampang, kok. Kami tunggu kedatanganmu!',
    namePlaceholder: 'Nama lengkap',
    phonePlaceholder: 'Nomor WhatsApp',
    submitLabel: 'Kirim',
    submittingLabel: 'Mengirim…',
    successTitle: 'Terkirim!',
    successMessage: 'Terima kasih sudah konfirmasi — sampai ketemu di Grand Opening!',
    errorMessage: 'Gagal mengirim, coba lagi ya.',
    storyTitle: 'Bagikan ke Instagram Story',
    downloadLabel: 'Download',
    shareLabel: 'Share'
  }
}

// Kartu Instagram Story yang di-generate setelah RSVP berhasil: template desain
// (dari user, taruh di public/images/story-template.png) + nama tamu di-overlay.
// Posisi/ukuran di bawah ini tebakan awal — tinggal disesuaikan begitu file
// desain final sudah ada, tidak perlu ubah kode lain.
export const STORY_TEMPLATE = {
  src: '/images/story-template.png',
  width: 1080,
  height: 1920,
  name: {
    x: 540,
    y: 1500,
    maxWidth: 900,
    font: '600 64px Fraunces, Georgia, serif',
    color: '#f5f5f0',
    align: 'center'
  }
}
