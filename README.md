# Daftar Tugas: CRUD Terintegrasi API

Aplikasi web sederhana untuk mengelola tugas (tambah, lihat, ubah, hapus, tandai selesai). Semua operasi data berjalan lewat REST API publik [JSONPlaceholder](https://jsonplaceholder.typicode.com).

Dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework dan tanpa instalasi).

## Tampilan

Satu kolom bernuansa hijau sage dengan judul berhuruf serif, kolom input berbentuk pil, dan kartu tugas dengan tombol centang bulat.

## Fitur

- Menampilkan daftar tugas dari API
- Menambah tugas baru
- Mengubah nama tugas
- Menandai tugas selesai atau belum selesai
- Menghapus tugas (dengan konfirmasi)
- Filter: semua, belum selesai, selesai
- Ringkasan jumlah tugas yang selesai
- Pesan status saat memuat, berhasil, atau gagal

## Endpoint API yang dipakai

| Operasi | Method | Endpoint |
| --- | --- | --- |
| Read (daftar) | GET | `/todos?_limit=15` |
| Create | POST | `/todos` |
| Update nama | PUT | `/todos/{id}` |
| Update status | PATCH | `/todos/{id}` |
| Delete | DELETE | `/todos/{id}` |

Base URL: `https://jsonplaceholder.typicode.com`

## Cara menjalankan

1. Download atau clone repo ini.
2. Buka file `index.html` di browser (butuh koneksi internet untuk memanggil API).

Alternatif lewat server lokal:

```powershell
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Struktur file

```
.
├── index.html   # struktur halaman
├── style.css    # tampilan
├── script.js    # logika CRUD dan pemanggilan API
└── README.md
```

## Catatan

JSONPlaceholder adalah API tiruan: request POST, PUT, PATCH, dan DELETE dibalas sukses, tetapi data di server tidak benar-benar berubah. Karena itu:

- Tugas baru diberi id lokal mulai dari 201 dan ditandai "baru".
- Perubahan pada tugas baru hanya diterapkan di tampilan (server tidak mengenal id tersebut).
- Menekan "Muat ulang" mengembalikan data ke kondisi awal dari API.
