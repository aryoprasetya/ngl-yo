MASAYU MOTOR — WEBSITE DEMO STATIS

ISI PAKET
- 13 halaman HTML terpisah. Setiap halaman memuat CSS dan JavaScript di dalam file HTML masing-masing.
- assets/masayu-gold.webp: logo mode terang.
- assets/masayu-white.png: varian putih untuk mode gelap.

CARA MENJALANKAN
1. Ekstrak folder masayu-motor-website.
2. Untuk uji lokal, jalankan melalui local server sederhana (misalnya Live Server) agar halaman berbagi penyimpanan browser; perilaku localStorage pada file:// dapat berbeda antar-browser. Atau unggah seluruh isi folder ke hosting statis.
3. Pastikan folder assets tetap berada di lokasi yang sama dengan file HTML.

HALAMAN
Home, Tentang Kami, Layanan, Jasa Layanan 1, Jasa Layanan 2, Jasa Layanan 3, Galeri, Testimoni, FAQ, Blog, Artikel, Kontak, Admin.

ADMIN DEMO
URL: admin.html
Username: admin
Password: masayu2026

BATASAN DEMO STATIS
- Artikel, komentar, status moderasi, dan pesan kontak disimpan di localStorage browser yang sedang digunakan. Data tidak tersinkron antarperangkat dan tidak dikirim ke server.
- Login admin sisi browser hanya simulasi, tidak aman untuk produksi. Jangan gunakan kredensial ini untuk admin publik. Untuk produksi diperlukan backend, autentikasi server, database, dan validasi input.
- Form kontak hanya menyimpan data lokal. Integrasikan ke backend/email/CRM sebelum website dipublikasikan.
- Nomor telepon dan WhatsApp adalah placeholder demo +62 812-0000-0000 (6281200000000). Ganti konfigurasi SITE_PHONE dan SITE_WA pada script di semua halaman.
- Tautan Instagram dan TikTok saat ini menuju halaman utama platform. Ganti SITE_INSTAGRAM dan SITE_TIKTOK ke akun resmi pada script tiap halaman.
- Alamat, email, jam operasional, testimoni, statistik, teks, dan informasi lain adalah konten Lorem Ipsum / placeholder demo. Ganti dengan informasi resmi sebelum publikasi.
- Foto pada halaman menggunakan URL gambar eksternal; perlu koneksi internet ketika ditampilkan.
- Font Barlow dan Boxicons juga dimuat dari CDN.

FITUR
- Header, menu dropdown layanan, banner CTA, footer konsisten.
- Responsive desktop/tablet/mobile, menu mobile, dark/light mode dengan pilihan tersimpan di browser.
- Reveal animation dan transisi navigasi ringan, menghormati prefers-reduced-motion.
- Floating WhatsApp, Instagram, TikTok, dan Call Now (placeholder).
- Galeri kategori + lightbox. FAQ accordion. Artikel dengan daftar isi otomatis, bagikan/copy link, komentar, dan moderasi admin.
- Dashboard admin untuk CRUD artikel, moderasi komentar, serta daftar pesan kontak lokal.
