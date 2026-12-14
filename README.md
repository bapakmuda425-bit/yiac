# Website Yayasan Islam An-Nur Cilawu

Website statis multi-halaman menggunakan HTML5, CSS3, dan JavaScript murni, dilengkapi panel CMS demo.

## Menjalankan website
1. Ekstrak folder proyek.
2. Buka folder menggunakan VS Code.
3. Jalankan `index.html` dengan Live Server, atau jalankan `python -m http.server 8000`.
4. Website publik: `http://localhost:8000`
5. Dashboard admin: `http://localhost:8000/admin.html`

## Admin Dashboard
- Login demo awal: `annur2026` (ubah `DEMO_PASSWORD` pada `assets/js/admin.js`).
- Ringkasan jumlah program, berita, foto, dan pesan lokal.
- CRUD program pendidikan.
- CRUD berita/artikel dengan status draft atau terbit.
- Kelola item galeri melalui URL gambar HTTPS.
- Inbox pesan dari formulir kontak (di browser yang sama).
- Pengaturan identitas, slogan, deskripsi, alamat, email, dan telepon.
- Backup dan restore data dalam JSON.
- Reset data ke contoh awal.

## Integrasi data publik
Konten program dan berita yang berstatus **Terbit** dari dashboard akan ditampilkan di halaman publik pada browser yang sama melalui `assets/js/public-data.js`. Data disimpan pada LocalStorage browser.

## Batasan penting frontend-only
- Login dashboard adalah gerbang demo, bukan autentikasi aman. Password berada di JavaScript dan dapat dilihat siapa pun.
- LocalStorage hanya tersedia di browser/perangkat yang sama. Perubahan tidak otomatis tersinkron ke pengunjung atau perangkat lain.
- Form kontak menyimpan pesan pada LocalStorage browser pengunjung, sehingga admin tidak menerima pesan dari browser lain.
- Tidak ada database, upload file permanen, CMS online, atau sistem role/permission.
- Untuk website produksi, gunakan backend (mis. PHP/Laravel, Node.js, atau layanan backend), database, autentikasi server-side, validasi server-side, HTTPS, dan penyimpanan media.

## Sebelum dipublikasikan
Verifikasi profil, sejarah, legalitas, kontak resmi, lokasi, program, berita, dan foto yayasan. Jangan mengisi data legalitas atau capaian yang belum terkonfirmasi. Ganti foto contoh dengan dokumentasi yang mendapat izin penggunaan.

## Struktur utama
```text
yayasan-islam-an-nur-cilawu/
├── index.html
├── tentang.html
├── program.html
├── berita.html
├── kontak.html
├── admin.html
├── README.md
└── assets/
    ├── css/
    │   ├── style.css
    │   └── admin.css
    └── js/
        ├── main.js
        ├── public-data.js
        └── admin.js
```
