# LOVE CONNECT

Aplikasi komunikasi dua akun di GitHub Pages. Login Firebase Email/Password hanya berlangsung selama halaman terbuka. Firebase menyimpan 100 pesan terbaru yang ditampilkan dan pesan lama tetap berada di Firestore. Pesan tidak menggunakan enkripsi ujung ke ujung. Panggilan memakai WebRTC dengan STUN dan sinyal Firestore saat aplikasi aktif. TURN belum terpasang.

## Panggilan dan chat

Saat menelepon, pilih **Pesan** untuk melihat tampilan ringkas dan mengobrol. Tekan **Buka panggilan** untuk kembali ke layar panggilan. Angka pada tab Pesan menghitung pesan baru selama sesi ini. Saat membaca riwayat, gunakan tombol panah ke bawah untuk menuju pesan terbaru.

## Penyiapan

Lihat [pengaturan Firebase](FIREBASE_SETUP.md). Jangan menyimpan sandi, data akun, kunci privat atau rahasia TURN di repository.

## Uji

GitHub Actions menguji login simulasi, chat, panggilan suara dan video antar dua sesi Chrome dengan media simulasi, penolakan, dan logout. Pengujian ini menggunakan pengganti Firebase di memori dan koneksi lokal. Uji akun asli serta dua jaringan secara terpisah sebelum menggunakan aplikasi sehari-hari.
