# Firebase untuk LOVE CONNECT

Proyek web love-connect-a298f. Gunakan paket Spark dan database (default) dalam mode produksi.

1. Aktifkan Email/Password, matikan Enable create (sign-up) di Authentication > Settings > User actions.
2. Admin membuat dua pengguna di Authentication > Users. Pemilik akun dapat mengatur ulang kata sandi melalui email dari halaman masuk.
3. Terapkan firestore.rules melalui tab Rules. Aturan menolak akses jika dokumen pasangan belum ada.
4. Admin saja yang dapat membuat dokumen access/pair dari konsol Firestore. Isikan dua field string aldi dan mia dengan UID masing-masing dari Authentication. Jangan tulis UID atau email di GitHub.
5. Uji login kedua akun, tolak akses tanpa login dan akun di luar pasangan. Status kehadiran adalah perkiraan dengan interval 40 detik.
6. Periksa panggilan dua arah di perangkat nyata. Koneksi di NAT ketat bisa gagal sampai tersedia layanan TURN dengan kredensial singkat dari server tepercaya.

Workflow Pages hanya menerbitkan berkas situs. Perubahan aturan di GitHub tidak otomatis mengubah aturan di Firebase.
