/**
 * RSVP Web App untuk Shirushi Grand Opening.
 *
 * Cara pakai:
 * 1. Buka https://sheets.google.com, buat Google Sheet baru (boleh dikosongkan,
 *    baris pertama akan otomatis diisi header oleh script ini kalau belum ada).
 * 2. Di sheet itu: Extensions > Apps Script.
 * 3. Hapus isi Code.gs bawaan, tempel seluruh isi file ini, lalu Save.
 * 4. Deploy > New deployment > pilih tipe "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy, izinkan akses saat diminta, lalu copy "Web app URL" yang muncul.
 * 6. Tempel URL itu ke RSVP_ENDPOINT di src/config.js.
 *
 * Setiap submit dari form akan jadi satu baris baru di sheet: Waktu, Nama, WhatsApp.
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Waktu', 'Nama', 'WhatsApp']);
  }

  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([new Date(), data.name, data.phone]);

  return ContentService
    .createTextOutput(JSON.stringify({ result: 'success' }))
    .setMimeType(ContentService.MimeType.JSON);
}
