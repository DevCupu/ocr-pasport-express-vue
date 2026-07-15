# OCR Paspor Pro - Sistem Manifest Umrah (Enterprise Edition)

Aplikasi pemindaian (scanning) paspor otomatis berbasis Optical Character Recognition (OCR) yang terintegrasi dengan kecerdasan buatan (AI) untuk memetakan data paspor ke dalam basis data manifest jemaah Umrah secara cepat dan akurat. Dibangun menggunakan teknologi modern **Express.js (Node.js)** di sisi backend dan **Vue 3 (Vite + Tailwind CSS)** di sisi frontend.

---

## Fitur Utama

1. **Multi-Engine OCR**:
   * **Tesseract.js**: Pemrosesan gambar lokal secara luring (offline) tanpa perlu koneksi internet.
   * **Google Gemini AI**: Memanfaatkan model visual Gemini (`gemini-1.5-flash` / `gemini-1.5-pro`) untuk performa akurasi membaca paspor terbaik.
   * **OpenRouter**: Dukungan multi-model API cadangan (fallback) untuk menjamin pemindaian tanpa kendala.

2. **Dashboard Pengaturan Enterprise**:
   * **Kredensial API Mandiri**: Konfigurasi dan kelola `GEMINI_API_KEY` dan `OPENROUTER_API_KEY` langsung dari antarmuka visual.
   * **Penyimpanan Persisten Server**: Semua setelan disimpan secara permanen di sisi server dalam file `server/settings.json`.
   * **Sensor Keamanan Kunci API**: Menyensor sebagian karakter kunci API (`AIzaSy...****`) untuk keamanan dari kebocoran visual.
   * **Tuning AI & Tesseract**: Konfigurasi temperatur model AI, batas token maksimum, system prompt ekstraksi, serta bahasa lokal Tesseract (bahasa Indonesia/Inggris).

3. **Kamus Perbaikan Karakter OCR Dinamis (Auto-Repair)**:
   * Mengoreksi otomatis kesalahan pembacaan optik kamera berdasarkan peta kamus karakter.
   * **Kamus Nama**: Mengoreksi angka typo pada nama (contoh default: `0` -> `O`, `1` -> `I`, `5` -> `S`).
   * **Kamus Nomor Paspor**: Mengoreksi huruf typo pada nomor paspor (contoh default: `O` -> `0`, `I` -> `1`, `L` -> `1`).
   * Admin dapat memodifikasi, menambah, atau menghapus aturan pemetaan ini secara visual dari antarmuka admin.

4. **Manajer Database Manifest Jemaah**:
   * Menampilkan daftar manifes paspor yang tersimpan di database lokal SQLite (`manifests.db`).
   * Statistik manifest ringkas (Total manifes jemaah, jumlah Laki-laki & Perempuan).
   * Fitur pencarian manifes instan (berdasarkan Nama, Nomor Paspor, atau Kewarganegaraan).
   * Ekspor data manifest ke berkas **CSV (Excel)** dan **JSON** dengan sekali klik.
   * Penghapusan manifes dari database lokal.

---

## Langkah Instalasi & Cara Menjalankan

### Prasyarat
* [Node.js](https://nodejs.org/) versi terbaru (direkomendasikan versi 20+ atau 22+).

### Langkah Instalasi
1. Clone atau masuk ke direktori project:
   ```bash
   cd ocr-paspor
   ```
2. Pasang dependencies di root directory:
   ```bash
   npm install
   ```

### Menjalankan dalam Mode Development
Cukup jalankan perintah tunggal ini di root folder untuk mengaktifkan server backend dan frontend sekaligus:
```bash
npm run dev
```

Aplikasi akan berjalan pada dua port:
* **Frontend (UI)**: [http://localhost:5173/](http://localhost:5173/) (atau port alternatif seperti `http://localhost:5174/`)
* **Backend (API)**: [http://localhost:3005/](http://localhost:3005/)

---

## Struktur Folder Project

```text
ocr-paspor/
├── client/                 # Sisi Client (Vue 3 + Vite)
│   ├── src/
│   │   ├── components/     # Komponen UI (Form, Upload, DB, Settings)
│   │   ├── App.vue         # Main Layout & Tab Router
│   │   └── main.js         # Entry Point Frontend
│   ├── tailwind.config.js  # Konfigurasi Tailwind CSS (Relative Mode)
│   └── postcss.config.js   # Konfigurasi PostCSS
├── server/                 # Sisi Server (Express.js)
│   ├── lib/                # Library Parser MRZ, Validator, & Visual Extractor
│   ├── routes/             # Handler Router API (Scan, Manifest)
│   ├── services/           # Service OCR Engine & Settings Manager
│   ├── settings.json       # Penyimpanan Konfigurasi Persisten Server
│   └── index.js            # Entry Point Server Backend
├── manifests.db            # Database Manifes SQLite
├── package.json            # Scripts & Dependencies Utama
└── README.md               # Dokumentasi Panduan Project
```

---

## Konfigurasi Kustomisasi Tambahan

### `.env` File
Jika Anda ingin menyetel port secara manual sebelum menyalakan server, Anda bisa mengatur file `.env` di root directory:
```env
PORT=3005
```
*(Catatan: Setelah setup awal selesai, kunci API dan preferensi lainnya direkomendasikan diatur langsung melalui tab **Pengaturan** di dalam aplikasi).*
