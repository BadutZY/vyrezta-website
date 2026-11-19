/* ---------------------------------------------------------------
   DATA KALENDER KEGIATAN
   File ini khusus untuk mengatur jadwal di bagian "Kalender Kegiatan".

   Cara menambah acara — tulis satu baris per acara di dalam `events`:

     'TAHUN-BULAN-TANGGAL': { title: 'Nama acara', time: 'Jam', place: 'Tempat' },

   Contoh:

     '2026-12-12': { title: 'Anniversary VYRÉZTA', time: '18.00 WIB', place: 'Online & Offline' },

   Aturan:
   - Format tanggal wajib YYYY-MM-DD, bulan & tanggal pakai 2 digit (06, bukan 6).
   - Satu tanggal hanya bisa memuat satu acara.
   - Setiap baris diakhiri koma ( , ).
   - Selama `events` kosong, kalender tampil normal dengan keterangan
     "Belum ada acara terjadwal."
---------------------------------------------------------------- */

export const events = {
  // Isi di sini, contoh:
  // '2026-12-12': { title: 'Anniversary VYRÉZTA', time: '18.00 WIB', place: 'Online & Offline' },
};
