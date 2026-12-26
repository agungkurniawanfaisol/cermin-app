# CERMIN — Audit Kesesuaian Aplikasi dengan Storyboard v4 dan Prompt Implementasi

## Tujuan dokumen

Dokumen ini menjadi acuan untuk memeriksa aplikasi CERMIN yang sedang dikembangkan terhadap **Storyboard Aplikasi CERMIN v4** (dokumen Word, 11 halaman, 21 layar).

Gunakan dokumen ini sebagai instruksi untuk Cursor AI. Tahap pertama adalah **audit dan pemetaan**, bukan langsung mengubah kode. Setelah hasil audit ditinjukkan dan disetujui, barulah implementasi dilakukan secara bertahap.

> Catatan penting: Cursor yang berjalan di komputer pengembang dapat memeriksa source code. Namun, jangan menganggap aplikasi `http://localhost:5173` dapat diakses oleh AI secara otomatis. Jika browser/preview lokal tersedia di lingkungan Cursor, gunakan. Jika tidak, lakukan audit source code dan jelaskan keterbatasan pemeriksaan visual.

---

# BAGIAN A — Ringkasan acuan storyboard

## 1. Prinsip umum storyboard

Storyboard menyebutkan hal-hal berikut:

- Layar 1–8 dan 19–21 berada pada **Dasbor Pendamping** untuk terapis.
- Layar 9–18 berada pada **Mode Belajar Anak**, tanpa menu pengelolaan.
- Foto lingkungan PINTAS tidak menampilkan orang yang dapat dikenali.
- Menggunakan satu tokoh ilustrasi netral tanpa gender.
- Cerita dan pengaturan dibuat sama untuk semua anak dalam rancangan penelitian.
- Profil anak menggunakan kode Anak A sampai Anak J, tanpa nama dan foto anak.
- Visual pada dokumen merupakan wireframe/sketsa, bukan tampilan final aplikasi.

Untuk penggunaan pada anak autistik, UI harus tenang, mudah dipahami, konsisten, tidak berlebihan secara visual, dan tidak mengandalkan warna sebagai satu-satunya petunjuk. Hindari animasi mengganggu, autoplay audio yang mengejutkan, serta pesan yang mempermalukan anak.

## 2. Daftar 21 layar yang harus diperiksa

| No. | Nama layar | Elemen dan perilaku utama |
|---:|---|---|
| 1 | Halaman Masuk (Login) | Nama aplikasi CERMIN, username, password, tombol Masuk, keterangan khusus akun terapis, validasi kesalahan. |
| 2 | Dasbor Pendamping | Bilah atas, akun terapis, Keluar, enam menu: Profil Anak, Cerita, Sesi Belajar, Riwayat Sesi, Bantuan, Pengaturan; keterangan sesi terakhir. |
| 3 | Profil Anak | Daftar kode Anak A–J; catatan kebutuhan dan target materi/domain; Simpan dan Batal; tanpa nama/foto anak. |
| 4 | Pustaka Cerita | Filter domain: Semua, Bergiliran, Menunggu antrean, Batasan pertemanan, Inisiasi dan respons sosial; kartu cerita, gambar mini, judul, domain, status validasi, Pratinjau, Ubah, Susun cerita baru. |
| 5 | Penyusunan Cerita | Struktur halaman Judul, Pembuka, Isi, Penutup, Pertanyaan; satu gagasan per halaman; foto latar, tokoh netral, teks, pilihan pose/jenis kalimat, Dengar narasi, tambah/hapus halaman, Simpan. |
| 6 | Penyusunan Pertanyaan Pemahaman | Pertanyaan, aspek pengetahuan, tiga pilihan gambar, penanda kunci jawaban, simpan. |
| 7 | Pengaturan Tampilan dan Narasi | Ukuran huruf, kecepatan narasi, volume audio, Uji suara, Simpan. Dalam storyboard pengaturan berlaku sama untuk semua anak. |
| 8 | Mulai Sesi Belajar | Pilih kode anak, jenis sesi Pretest/Perlakuan/Posttest, nomor sesi, cerita sesuai jadwal untuk Perlakuan, tombol Mulai mode belajar. Pretest/Posttest menuju tes; Perlakuan menuju mode belajar anak. |
| 9 | Mode Belajar: Pilih Domain | Empat domain besar: Bergiliran, Menunggu antrean, Batasan pertemanan, Inisiasi dan respons sosial. Ada kontrol keluar/kunci untuk terapis. |
| 10 | Mode Belajar: Pilih Cerita | Judul domain, kartu cerita besar dengan gambar dan judul situasi, tombol Kembali. Cerita yang dipilih sesuai jadwal sesi. |
| 11 | Halaman Cerita | Indikator halaman, foto latar PINTAS, satu tokoh netral, satu gagasan dalam teks besar, tombol tetap Kembali/Audio/Lanjut. Urutan Judul, Pembuka, Isi, Penutup. |
| 12 | Narasi Teks ke Suara | Tata letak seperti layar cerita; tombol Audio menunjukkan status aktif; teks/kalimat yang dibacakan dapat disorot; gunakan pengaturan kecepatan dan volume. Tidak berpindah layar. |
| 13 | Pertanyaan Pemahaman | Nomor pertanyaan, teks pertanyaan, tiga pilihan jawaban bergambar, Audio, Input terapis untuk jawaban verbal/menunjuk. Setelah jawaban dipilih menuju umpan balik. |
| 14 | Umpan Balik setelah Menjawab | Tokoh ilustrasi, pesan singkat, Audio, Lanjut. Setelah pertanyaan terakhir menuju Akhir Sesi. Bentuk umpan balik perlu dikonfirmasi; jangan mengarang penilaian yang mempermalukan anak. |
| 15 | Akhir Sesi Perlakuan | Tokoh ilustrasi, “Cerita selesai”, terima kasih, keterangan jawaban tersimpan dengan kode anak, tombol Selesai. |
| 16 | Butir Tes Pretest dan Posttest | Butir 1–16, gambar situasi, pertanyaan dengan narasi, tiga pilihan jawaban gambar, Input terapis, Lanjut. Tidak ada halaman cerita dan tidak memberi umpan balik benar/salah. |
| 17 | Akhir Tes | Selesai dan terima kasih, keterangan 16 jawaban tersimpan, skor tidak ditampilkan kepada anak, tombol Selesai. |
| 18 | Pemberitahuan Koneksi Terputus | Dialog koneksi terputus, instruksi koneksi/hotspot, nomor halaman terakhir, Coba lagi; sesi dilanjutkan dari halaman terakhir. |
| 19 | Riwayat Sesi | Pilih kode anak, Unduh data, tabel sesi/tanggal/jenis/cerita/jumlah benar/pemberi jawaban, grafik persentase benar per aspek pengetahuan. |
| 20 | Bantuan / Petunjuk Penggunaan | Daftar langkah penggunaan yang dapat dibuka, termasuk aturan pendampingan: terapis tidak memberi tahu jawaban maupun isyarat. |
| 21 | Akun Terapis dan Keluar | Nama terapis, username, kata sandi baru, Simpan, Keluar/logout. |

## 3. Alur navigasi utama yang diharapkan

### A. Alur terapis

`Login → Dasbor Pendamping → Mulai Sesi Belajar`

Pada layar Mulai Sesi Belajar, terapis mengisi:
1. Profil anak (kode Anak A–J).
2. Jenis sesi: Pretest, Perlakuan, atau Posttest.
3. Nomor sesi.
4. Cerita sesuai jadwal (khusus Perlakuan).

Selanjutnya:
- **Pretest/Posttest:** masuk ke rangkaian 16 butir tes → Akhir Tes → kembali ke dasbor.
- **Perlakuan:** masuk ke Mode Belajar Anak → Pilih Domain → Pilih Cerita → Halaman Cerita → Pertanyaan Pemahaman → Umpan Balik → Akhir Sesi → kembali ke dasbor melalui kontrol terapis.

### B. Alur mode belajar anak

`Pilih Domain → Pilih Cerita → Halaman Cerita → Pertanyaan Pemahaman → Umpan Balik → Pertanyaan berikutnya → Akhir Sesi`

Ketentuan:
- Menu pengelolaan terapis tidak tampil di mode anak.
- Kontrol navigasi cerita konsisten dan berada pada posisi yang sama.
- Narasi diputar ketika diminta melalui tombol Audio, kecuali keputusan produk yang telah disetujui menyatakan lain.
- Jangan menampilkan skor/penilaian benar-salah kepada anak pada akhir tes.
- Input jawaban oleh terapis perlu mencatat siapa yang menginput dan metode respons jika sistem mendukungnya.

## 4. Catatan dan hal yang belum final dalam storyboard

Jangan menganggap hal-hal berikut sudah menjadi keputusan final. Tandai sebagai **perlu konfirmasi** dalam laporan audit:

1. Layar 2: struktur menu tambahan Profil Anak, Riwayat Sesi, dan menu pengguna perlu diselaraskan dengan struktur menu pada naskah.
2. Layar 4: apakah fitur Ubah cerita dikunci selama perlakuan penelitian agar materi tetap seragam.
3. Layar 5: pilihan jenis kalimat merupakan usulan rancangan; bukan ketentuan yang sudah dipastikan.
4. Layar 6: jumlah pertanyaan per cerita dan jumlah pilihan jawaban belum ditetapkan secara final.
5. Layar 7: apakah pengaturan narasi boleh berubah di tengah penelitian; jika boleh, perubahan sebaiknya tercatat.
6. Layar 8: aturan pembeda sesi tes dan perlakuan merupakan usulan untuk mengisi celah naskah.
7. Layar 9: siapa yang memilih domain (anak atau terapis) dan cara membuka kunci keluar belum ditentukan.
8. Layar 10: pembagian delapan situasi ke empat domain merupakan hasil simpulan, bukan tabel eksplisit.
9. Layar 12: autoplay narasi dan penyorotan teks belum ditetapkan. Pilihan aman untuk implementasi awal: audio hanya berjalan setelah tombol ditekan.
10. Layar 13: bentuk Input terapis dan pencatatan siapa yang memasukkan jawaban belum dijelaskan.
11. Layar 14: bentuk umpan balik belum ditentukan. Perlu keputusan peneliti/terapis dan validasi.
12. Layar 16: apakah jawaban bisa diubah sebelum Lanjut dan apakah urutan pretest/posttest sama belum ditentukan.
13. Layar 18: mekanisme penyimpanan progres halaman dan jawaban ketika berpindah halaman perlu dipastikan.
14. Layar 19: Unduh data dan grafik per aspek merupakan usulan pengembangan.
15. Layar 21: pihak yang membuat akun terapis belum dijelaskan.

Jangan diam-diam mengisi celah tersebut dengan asumsi. Beri label **Ada di storyboard**, **Belum ada di storyboard/perlu konfirmasi**, atau **Usulan teknis**.

---

# BAGIAN B — Prompt utama untuk Cursor AI

Salin seluruh prompt di bawah ini ke Cursor Agent/Composer saat membuka root project CERMIN.

## PROMPT: Audit aplikasi CERMIN terhadap Storyboard v4

Anda bertindak sebagai **Senior Full-Stack Engineer, UI/UX Designer, Accessibility Specialist, dan QA Analyst** untuk aplikasi CERMIN (Cerita Mirip Nyata), sebuah aplikasi pendamping pembelajaran Social Stories untuk anak autistik.

Saya memiliki dokumen acuan `Storyboard CERMIN v4.docx` yang berisi 21 rancangan layar. Tujuan Anda adalah memeriksa apakah aplikasi yang sudah saya buat sesuai dengan dokumen tersebut.

### ATURAN PALING PENTING

**JANGAN langsung melakukan redesign, refactor besar, mengganti framework, menghapus fitur, mengubah database, atau menulis ulang aplikasi.**

Tahap pertama hanya audit. Saya ingin mengetahui kondisi aplikasi yang sebenarnya sebelum memutuskan perubahan.

### 1. Pahami project yang sedang berjalan

Sebelum memberi kesimpulan:

1. Periksa struktur folder dan file project.
2. Identifikasi framework, versi, bahasa, routing, UI library, state management, API/backend, database/ORM, autentikasi, dan penyimpanan media yang benar-benar digunakan.
3. Identifikasi halaman dan route yang sudah tersedia, terutama:
   - `/dashboard`
   - `/dashboard/profil-anak` atau route sejenis
   - `/dashboard/cerita` atau route sejenis
   - `/dashboard/sesi`
   - `/dashboard/riwayat-sesi` atau route sejenis
   - `/dashboard/pengaturan` atau route sejenis
   - halaman mode belajar anak
4. Periksa komponen reusable, layout, navigation/sidebar, middleware/route guard, model database, migration, API endpoint, dan relasi data.
5. Jangan menganggap nama route di atas pasti ada. Cari route aktual di source code.
6. Jangan mengganti React/Vite menjadi Next.js atau sebaliknya. Pertahankan arsitektur yang sudah digunakan.
7. Jangan membuat data dummy untuk menutupi API yang belum tersedia. Bedakan data nyata, mock, dan hardcoded.

### 2. Periksa UI aktual

Jika browser preview atau browser automation tersedia di lingkungan Anda:

1. Jalankan aplikasi sesuai petunjuk project.
2. Buka aplikasi lokal yang digunakan pengembang (saat ini diketahui menggunakan `http://localhost:5173`, tetapi verifikasi konfigurasi aktual).
3. Periksa halaman menggunakan akun/data pengembangan yang memang tersedia. Jangan menebak kredensial.
4. Ambil screenshot atau catatan visual untuk setiap halaman yang dapat diakses.
5. Uji alur klik dari dashboard sampai sesi belajar.
6. Periksa tampilan pada viewport:
   - 360 × 800 (mobile portrait)
   - 390 × 844 (mobile portrait)
   - 844 × 390 (mobile landscape)
   - 1024 × 768 (tablet)
   - 1366 × 768 (desktop landscape)
7. Catat overflow horizontal/vertikal, elemen terpotong, teks terlalu kecil, tombol sulit disentuh, dan layout yang tidak konsisten.

Jika browser tidak tersedia atau aplikasi tidak bisa dijalankan, jangan mengklaim sudah melakukan pemeriksaan visual. Lanjutkan audit source code dan tuliskan batasan tersebut secara jelas.

### 3. Bandingkan dengan 21 layar storyboard

Gunakan daftar 21 layar dari dokumen acuan:

1. Login terapis.
2. Dasbor Pendamping.
3. Profil Anak.
4. Pustaka Cerita.
5. Penyusunan Cerita.
6. Penyusunan Pertanyaan Pemahaman.
7. Pengaturan Tampilan dan Narasi.
8. Mulai Sesi Belajar.
9. Mode Belajar: Pilih Domain.
10. Mode Belajar: Pilih Cerita.
11. Halaman Cerita.
12. Narasi Teks ke Suara.
13. Pertanyaan Pemahaman.
14. Umpan Balik setelah Menjawab.
15. Akhir Sesi Perlakuan.
16. Butir Tes Pretest dan Posttest.
17. Akhir Tes.
18. Pemberitahuan Koneksi Terputus.
19. Riwayat Sesi.
20. Bantuan/Petunjuk Penggunaan.
21. Akun Terapis dan Keluar.

Untuk setiap layar, berikan status:

- **Sesuai** — fitur dan perilaku inti ada dan sesuai.
- **Sebagian sesuai** — sebagian elemen/alur ada, tetapi ada kekurangan.
- **Belum ada** — tidak ditemukan implementasi.
- **Tidak dapat diverifikasi** — source code atau akses tidak cukup untuk memastikan.
- **Perlu konfirmasi** — storyboard sendiri belum menetapkan keputusan final.

Jangan menyatakan suatu layar sesuai hanya karena route atau tombolnya ada. Periksa perilaku, data, validasi, navigasi, dan integrasi yang mendukungnya.

### 4. Audit alur sesi — fokus utama

Periksa khusus halaman `/dashboard/sesi` dan seluruh alur yang berhubungan dengannya.

Storyboard mendefinisikan alur terapis seperti ini:

1. Terapis memilih kode profil anak (Anak A–J).
2. Terapis memilih jenis sesi: Pretest, Perlakuan, atau Posttest.
3. Terapis menentukan nomor sesi.
4. Untuk sesi Perlakuan, aplikasi menampilkan cerita yang sesuai jadwal.
5. Terapis menekan Mulai mode belajar.
6. Untuk Pretest/Posttest, aplikasi masuk ke 16 butir tes.
7. Untuk Perlakuan, aplikasi masuk ke mode belajar anak.

Di mode belajar anak:

1. Pilih domain.
2. Pilih cerita pada domain tersebut.
3. Tampilkan cerita halaman demi halaman.
4. Sediakan tombol Kembali, Audio, dan Lanjut pada posisi konsisten.
5. Setelah halaman cerita terakhir, masuk ke pertanyaan pemahaman.
6. Anak menjawab dengan menyentuh pilihan gambar; sediakan mekanisme input terapis untuk respons verbal/menunjuk.
7. Tampilkan umpan balik.
8. Lanjutkan ke pertanyaan berikutnya.
9. Setelah pertanyaan terakhir, tampilkan akhir sesi.
10. Simpan riwayat sesi dan jawaban sesuai mekanisme aplikasi.

**Penting:** Alur wizard “Kategori → Judul Cerita” yang pernah dibahas adalah bagian dari pemilihan domain/cerita pada mode anak, bukan pengganti seluruh konfigurasi sesi terapis. Pastikan kedua konteks ini tidak tercampur.

Periksa apakah aplikasi saat ini:
- Memisahkan dasbor terapis dan mode belajar anak.
- Menyembunyikan menu pengelolaan saat mode anak aktif.
- Menggunakan data cerita berdasarkan domain/kategori yang benar.
- Mengaitkan sesi dengan profil anak, jenis sesi, nomor sesi, dan cerita.
- Menyimpan progres dan jawaban dengan benar.
- Mencegah akses ke data anak yang tidak berwenang.
- Memiliki mekanisme keluar dari mode anak yang aman bagi terapis.

### 5. Audit UI/UX khusus anak autistik

Periksa desain berdasarkan storyboard dan prinsip aksesibilitas berikut:

- Tampilan tenang, konsisten, dan minim distraksi.
- Hindari warna neon, kontras yang menyilaukan, animasi berlebihan, kedipan, dan dekorasi yang tidak membantu pemahaman.
- Gunakan tipografi yang mudah dibaca dan ukuran cukup besar.
- Gunakan instruksi singkat, konkret, dan konsisten.
- Tombol utama besar dan mudah disentuh; target sentuh ideal minimal sekitar 44–48 px.
- Ikon sebaiknya disertai label teks yang jelas.
- Jangan mengandalkan warna saja untuk menunjukkan status.
- Jangan memutar audio otomatis tanpa keputusan yang jelas; default awal adalah audio diputar setelah tombol Audio ditekan.
- Beri kontrol play/pause/replay yang mudah dipahami.
- Jangan membuat timer paksa atau transisi otomatis yang menekan anak.
- Jangan mempermalukan anak melalui pesan salah, skor negatif, ranking, atau perbandingan.
- Jangan menganggap semua anak memiliki preferensi sensorik dan komunikasi yang sama.
- Pastikan teks, gambar, audio, dan kontrol tidak saling menutupi.
- Pastikan mode landscape tetap terbaca dan semua kontrol penting tetap terlihat.

Periksa secara khusus mode sesi pada mobile portrait dan landscape. Targetnya adalah tampilan yang nyaman dan tidak memerlukan scroll halaman apabila konten memang dapat ditampilkan secara wajar dalam satu viewport. **Jangan memaksakan no-scroll dengan memotong teks, menyembunyikan tombol, atau mengecilkan font sampai tidak terbaca.** Jika konten lebih tinggi dari viewport, gunakan scroll internal yang terkontrol atau tata ulang layout secara aman.

### 6. Audit data dan keamanan

Periksa apakah struktur data mendukung kebutuhan berikut:

- Profil anak berkode, tanpa nama/foto anak jika mengikuti protokol storyboard.
- Catatan kebutuhan dan target materi/domain.
- Domain memiliki banyak cerita.
- Cerita memiliki halaman berurutan dan media.
- Cerita memiliki pertanyaan pemahaman dan pilihan jawaban.
- Sesi menyimpan anak, jenis sesi, nomor sesi, tanggal, cerita, dan status.
- Jawaban disimpan per sesi, bukan menimpa jawaban sesi sebelumnya.
- Jawaban dapat membedakan respons anak dan input terapis jika memungkinkan.
- Riwayat dapat ditelusuri berdasarkan kode anak.
- Media anak disimpan dengan akses yang sesuai, bukan URL publik tanpa perlindungan.
- Otorisasi dilakukan di backend, bukan hanya menyembunyikan tombol di frontend.

Jangan mengubah skema database pada tahap audit. Cukup jelaskan gap dan risiko yang ditemukan.

### 7. Bentuk laporan audit yang wajib dihasilkan

Buat laporan Markdown baru bernama:

`CERMIN_AUDIT_STORYBOARD_V4.md`

Laporan harus berisi:

#### A. Ringkasan eksekutif
- Apakah aplikasi secara keseluruhan sudah sesuai storyboard?
- Persentase kesesuaian hanya jika ada metode hitung yang jelas. Jelaskan cara menghitungnya.
- Lima gap paling penting.
- Risiko terbesar terhadap alur penelitian/penggunaan anak.

#### B. Teknologi dan struktur aktual
- Framework dan versi.
- Struktur route.
- Komponen utama.
- Backend/API/database.
- Auth dan role.
- Media storage.
- Test/lint/build command.

#### C. Matriks kesesuaian 21 layar
Gunakan tabel:

| No | Layar storyboard | Route/komponen aktual | Status | Bukti file/baris | Gap | Prioritas |
|---|---|---|---|---|---|---|

Sertakan bukti konkret berupa nama file dan lokasi kode. Jangan mengarang nama file atau baris.

#### D. Audit alur sesi
Tuliskan alur aktual aplikasi langkah demi langkah, lalu bandingkan dengan alur storyboard. Tandai titik yang berbeda.

#### E. Audit UI/UX dan responsive
Buat tabel hasil per viewport, termasuk overflow, scroll, clipping, keterbacaan, dan kontrol.

#### F. Audit data dan keamanan
Jelaskan apakah model/API mendukung alur sesi dan perlindungan data.

#### G. Daftar gap dan prioritas
Kelompokkan:
- P0 — menghalangi alur inti, merusak data, atau menimbulkan risiko keamanan.
- P1 — fitur penting storyboard belum berfungsi.
- P2 — kualitas UI/UX, responsivitas, dan kemudahan penggunaan.
- P3 — penyempurnaan atau fitur usulan.

#### H. Pertanyaan yang perlu keputusan pemilik produk/peneliti
Pisahkan pertanyaan yang memang belum ditetapkan oleh storyboard. Jangan memutuskan sendiri.

#### I. Rekomendasi tahapan implementasi
Urutkan berdasarkan dependensi dan risiko. Jangan langsung mengerjakan tahap ini sebelum pemilik aplikasi menyetujui hasil audit.

#### J. Hasil verifikasi
Catat perintah yang dijalankan, hasil lint/test/build, browser/viewport yang diuji, serta keterbatasan pemeriksaan.

### 8. Aturan pengerjaan

- Pada tahap ini **hanya lakukan inspeksi dan buat laporan audit**.
- Jangan mengubah file aplikasi, konfigurasi, database, dependency, atau desain.
- Satu-satunya file baru yang boleh dibuat adalah `CERMIN_AUDIT_STORYBOARD_V4.md`.
- Jangan menghapus atau menimpa file pengguna.
- Jangan memasukkan kredensial, token, password, data pasien, atau data pribadi ke laporan.
- Jika ada informasi yang tidak bisa diverifikasi, tulis “Tidak dapat diverifikasi”.
- Jika storyboard tidak menjelaskan sesuatu, tulis “Perlu konfirmasi”.
- Jangan membuat klaim bahwa aplikasi sudah sesuai hanya berdasarkan tampilan statis.
- Setelah laporan selesai, tampilkan ringkasan hasil audit di chat dan tunjukkan lokasi file laporan.

**Mulai dengan audit sekarang. Jangan melakukan implementasi sebelum saya meninjau laporan dan memberikan persetujuan.**

---

# BAGIAN C — Prompt lanjutan setelah laporan audit disetujui

Gunakan prompt ini hanya setelah saya membaca `CERMIN_AUDIT_STORYBOARD_V4.md` dan menyetujui prioritas perbaikannya.

## PROMPT: Implementasi bertahap berdasarkan hasil audit

Berdasarkan laporan `CERMIN_AUDIT_STORYBOARD_V4.md` dan keputusan yang sudah saya setujui:

1. Implementasikan gap sesuai urutan prioritas.
2. Kerjakan satu kelompok fitur dalam satu tahap, jangan mengubah semua halaman sekaligus.
3. Pertahankan framework, struktur project, pola API, dan komponen yang sudah ada kecuali ada alasan teknis yang terbukti.
4. Sebelum mengubah komponen, periksa penggunaan komponen tersebut di halaman lain agar tidak merusak fitur yang sudah benar.
5. Gunakan komponen reusable dan konsisten.
6. Pastikan mode terapis dan mode belajar anak terpisah dengan jelas.
7. Implementasikan alur sesi sesuai storyboard: konfigurasi sesi terapis → (tes atau perlakuan) → penyelesaian → riwayat.
8. Implementasikan domain → cerita sebagai bagian dari mode belajar anak, bukan menggantikan konfigurasi sesi terapis.
9. Pastikan halaman cerita memiliki navigasi konsisten, kontrol audio manual, indikator halaman, dan layout responsif.
10. Pastikan sesi, progres, dan jawaban tersimpan melalui API/backend yang benar. Jangan menganggap penyimpanan berhasil sebelum server mengonfirmasi.
11. Pertahankan privasi kode anak dan lakukan pemeriksaan otorisasi di backend.
12. Jangan mengimplementasikan keputusan yang masih berstatus “Perlu konfirmasi” sebelum saya memberikan keputusan.
13. Jangan menambahkan fitur di luar storyboard tanpa menandainya sebagai usulan dan meminta persetujuan.
14. Uji alur lengkap, error state, koneksi terputus, dan viewport yang disebutkan pada laporan audit.
15. Jalankan lint, test, typecheck (jika tersedia), dan build. Perbaiki error yang disebabkan oleh perubahan Anda.

Setelah setiap tahap, berikan:
- Ringkasan fitur yang selesai.
- Daftar file yang diubah.
- Gap storyboard yang sudah ditutup.
- Hasil pengujian.
- Screenshot/hasil visual jika browser tersedia.
- Masalah yang masih tersisa.

Jangan lanjut ke kelompok fitur berikutnya jika tahap saat ini belum lolos pengujian atau membutuhkan keputusan saya.

---

# BAGIAN D — Cara menggunakan file ini

1. Simpan `Storyboard CERMIN v4.docx` di root project atau folder dokumentasi project agar Cursor dapat membacanya.
2. Simpan file Markdown ini sebagai `PROMPT_AUDIT_CERMIN_STORYBOARD_V4.md`.
3. Buka folder root project CERMIN di Cursor.
4. Pilih mode Agent agar Cursor dapat menelusuri source code dan menjalankan perintah pemeriksaan.
5. Tempel **Bagian B** ke Cursor.
6. Tunggu sampai laporan `CERMIN_AUDIT_STORYBOARD_V4.md` selesai.
7. Baca laporan tersebut dan kirimkan hasilnya kepada ChatGPT untuk ditinjau bersama.
8. Setelah sepakat dengan prioritas, baru gunakan **Bagian C** untuk implementasi bertahap.

## Hal yang perlu diingat

Dokumen storyboard adalah acuan desain dan alur, bukan bukti bahwa semua detail teknis sudah diputuskan. Beberapa bagian secara eksplisit diberi catatan “[perlu dikonfirmasi]”. Jangan biarkan AI mengubah catatan tersebut menjadi keputusan sepihak.
