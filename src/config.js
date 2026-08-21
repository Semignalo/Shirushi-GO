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
    quote: '"Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been since 1966"',
    footer: 'Lorem Ipsum is simply dummy text of the printing\nand typesetting industry. Lorem Ipsum has been since 1966'
  },
  about: {
    eyebrow: 'Your Plants One Stop Solution',
    title: 'Shirushi',
    tagline: 'Plant Experience Store Pertama dan terluas di Indonesia',
    cardTitle: 'Plant Rental',
    cardBody: 'Sewa tanaman (plant rental) untuk acara atau ruanganmu, tanpa perlu beli dan rawat sendiri.',
    footer: 'landscaping, cross-breeding, partnership tetap dipakai — konsisten dengan cara kamu ngomong seh'
  },
  works: {
    title: 'Our Works',
    tags: ['Plant Rental', 'Plant Rental', 'Plant Rental', 'Plant Rental'],
    projectTitle: 'Concrete Cafe',
    projectBody: 'landscaping, cross-breeding, partnership tetap dipakai — konsisten dengan cara kamu ngomong seh',
    location: 'Bumiaji, Batu'
  },
  rsvp: {
    title: 'RSVP',
    nameCount: 4,
    submitLabel: 'Submit'
  }
}
