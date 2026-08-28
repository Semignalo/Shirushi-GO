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
    quote: '"Ruang hijau pertama yang membawa pengalaman berkebun langsung ke tengah kota."',
    footer: 'Detail lokasi menyusul.'
  },
  brand: {
    wordmark: 'Shirushi',
    taglinePrefix: 'INDONESIA’S 1',
    taglineSup: 'ST',
    taglineSuffix: ' ONE STOP PLANT EXPERIENCE STORE.',
    caption: 'Orchids are our roots. Every plant we grow traces back to them — even the new species we’re breeding today.',
    specimenName: 'Cattleya Labiata'
  },
  form: {
    eyebrow: 'RSVP',
    title: 'Konfirmasi Kehadiran',
    subtitle: 'Isi nama dan nomor WhatsApp-mu, kami tunggu kedatanganmu.',
    namePlaceholder: 'Nama lengkap',
    phonePlaceholder: 'Nomor WhatsApp',
    submitLabel: 'Kirim',
    submittingLabel: 'Mengirim…',
    successTitle: 'Terkirim!',
    successMessage: 'Terima kasih, sampai jumpa di Grand Opening.',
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
