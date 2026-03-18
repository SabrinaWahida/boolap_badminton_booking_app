Techstack
1. expressjs nodejs
2. mysql db (ecommerce.sql)

Tambahan
1. migrate script

Fitur - fitur Backend
a. Fitur untuk User (Penyewa Lapangan)
● Registrasi akun
● Login/logout user
● Melihat daftar lapangan yang tersedia
● Melihat jadwal ketersediaan lapangan
● Melakukan booking lapangan
b. Fitur untuk Admin (Pengelola Lapangan)
● Login/logout admin
● Manajemen data lapangan (tambah/edit/hapus lapangan)
● Manajemen booking (menyetujui atau menolak booking)
● Manajemen user


Backend Boolap

Fase 0: Persiapan dan Pengaturan Proyek

  Tujuan dari fase ini adalah untuk menyiapkan fondasi proyek, mengkonfigurasi database, dan memastikan semua alat yang diperlukan sudah
  terpasang.

   1. Inisialisasi Proyek Node.js:
       * Buat direktori proyek dan inisialisasi dengan npm init -y.
       * Buat struktur folder dasar (misalnya, src, src/controllers, src/routes, src/middlewares).

   2. Instalasi Dependensi:
       * Dependencies: npm install express mysql2 cors jsonwebtoken bcrypt
       * Dev Dependencies: npm install -D nodemon dotenv

   3. Pengaturan Database 
       * Pastikan database ecommerce sudah diimpor ke MySQL Anda.
       * Konfigurasi file .env dengan URL koneksi database MySQL Anda.

  Fase 1: Autentikasi dan Manajemen User

  Fase ini fokus pada pembuatan sistem untuk mengelola identitas dan hak akses pengguna.

   1. Registrasi User:
       * Buat endpoint POST /api/auth/register.
       * Controller akan menerima name, email, dan password.
       * Gunakan bcrypt untuk melakukan hashing pada password sebelum menyimpannya ke database.
       * Secara default, setiap user yang mendaftar akan diberi peran (role) 'user'.

   2. Login User & Admin:
       * Buat endpoint POST /api/auth/login.
       * Controller akan memverifikasi email dan password (menggunakan bcrypt.compare).
       * Jika berhasil, buat JSON Web Token (JWT) yang berisi informasi user (seperti id dan role).
       * Kirim token tersebut kembali ke client.

   3. Middleware Autentikasi & Otorisasi:
       * Buat middleware untuk melindungi route.
       * Middleware ini akan memeriksa header Authorization untuk mendapatkan token.
       * Verifikasi token menggunakan jsonwebtoken.
       * Buat middleware turunan khusus untuk admin yang memeriksa apakah role user di dalam token adalah 'admin'.

  Fase 2: Fitur untuk User (Penyewa Lapangan)

  Membangun semua fungsionalitas yang dibutuhkan oleh penyewa. Semua endpoint di sini harus dilindungi oleh middleware autentikasi.

   1. Melihat Daftar Lapangan:
       * Buat endpoint GET /api/arenas.

   2. Melihat Jadwal Ketersediaan:
       * Buat endpoint GET /api/arenas/:id/schedule.
       * Controller akan mengambil data booking untuk arena_id tertentu untuk menampilkan jadwal yang sudah terisi.

   3. Melakukan Booking Lapangan:
       * Buat endpoint POST /api/bookings.
       * Controller menerima arena_id, time_from, dan time_to.
       * Lakukan validasi untuk memastikan tidak ada jadwal yang tumpang tindih.
       * Simpan data booking baru dengan status pending (atau 0). user_id diambil dari token JWT.

   4. Melihat Riwayat Booking User:
       * Buat endpoint GET /api/my-bookings.
       * Controller mengambil semua booking milik user yang sedang login (user_id dari token).

  Fase 3: Fitur untuk Admin (Pengelola Lapangan)

  Membangun fungsionalitas manajemen untuk admin. Semua endpoint di sini harus dilindungi oleh middleware autentikasi dan otorisasi admin.

   1. Manajemen Lapangan (CRUD Arenas):
       * POST /api/admin/arenas: Menambah lapangan baru.
       * PUT /api/admin/arenas/:id: Mengedit detail lapangan.
       * DELETE /api/admin/arenas/:id: Menghapus data lapangan.
       * GET /api/admin/arenas: (Bisa menggunakan endpoint user atau membuat yang baru jika ada data tambahan khusus admin).

   2. Manajemen Booking:
       * GET /api/admin/bookings: Melihat semua booking dari semua user.
       * PUT /api/admin/bookings/:id/status: Mengubah status booking (misalnya, menyetujui atau menolak).

   3. Manajemen User:
       * GET /api/admin/users: Melihat daftar semua user.
       * DELETE /api/admin/users/:id: Menghapus user.

  Fase 4: Finalisasi dan Penyempurnaan

  Tahap akhir untuk memastikan kualitas dan keamanan aplikasi.

   1. Error Handling: Implementasikan middleware global untuk menangani error secara konsisten.
   2. Validasi Input: Tambahkan validasi untuk semua input request (bisa menggunakan library seperti joi atau express-validator) untuk memastikan
      data yang masuk sesuai format.
   3. Dokumentasi API: Buat dokumentasi sederhana untuk setiap endpoint yang telah dibuat (misalnya menggunakan Postman Collection).
   4. Pembersihan Kode: Refactor dan rapikan kode agar mudah dibaca dan dipelihara.