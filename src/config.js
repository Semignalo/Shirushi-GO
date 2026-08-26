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
  // PLACEHOLDER — layout/visual pass only, copy to be replaced later.
  about: {
    eyebrow: 'Tentang Shirushi',
    title: ['Ruang Tumbuh', 'yang Sederhana'],
    body: 'Ini teks placeholder untuk bagian penjelasan Shirushi. Ganti dengan copy final kapan saja, panjang dan nada bahasanya bisa menyesuaikan ruang di layout ini.'
  },
  works: {
    title: 'Our Works',
    projectTitle: 'Concrete Cafe',
    projectBody: 'Menata sudut hijau untuk cafe bergaya industrial, memadukan tanaman tropis dengan material beton supaya ruangan terasa lebih hidup.',
    location: 'Bumiaji, Batu'
  },
  rsvp: {
    title: 'RSVP',
    note: 'Konfirmasi kehadiranmu supaya kami bisa menyiapkan tempat terbaik.',
    nameCount: 4,
    submitLabel: 'Submit',
    location: 'SHIRUSHI',
    latitude: -7.863611,
    longitude: 112.532694
  },
  // EXPERIMENT — test-only section, replicating an IG-story style layout
  // (badge / date / title / body / credit over a bleeding leaf photo).
  // Not part of the real invitation flow yet.
  experiment: {
    badge: 'Shirushi',
    date: 'Monday, 24 Aug 2026',
    title: ['Minimalist', 'stories'],
    body: 'Hidup sebagai minimalis, dengan hanya barang paling pokok yang kita perlukan, tidak hanya memberi manfaat sebatas permukaan –ruang yang rapi atau kemudahan membersihkan rumah– tapi juga menciptakan perubahan yang mendasar. Cara hidup seperti ini memberi kesempatan untuk merenungi arti bahagia.',
    creditLines: ['Pict by Pinterest', 'creative zaaardians']
  }
}
