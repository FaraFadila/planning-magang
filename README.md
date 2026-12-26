# Fara's planner 🐱

Daily planner pribadi untuk magang: tugas (dengan detail & deadline), jadwal, log magang dengan rekap mingguan, catatan, minum air, mood harian, jadwal & pengingat sholat, dan taman sakura yang tumbuh tiap tugas selesai.

## Cara menjalankan

Perlu Node.js (sudah terpasang). Buka terminal di folder ini, lalu:

```bash
npm install      # sekali saja, untuk mengunduh library
npm run dev      # menyalakan aplikasi
```

Lalu buka **http://localhost:5173** di browser. Untuk mematikannya, tekan `Ctrl + C` di terminal.

### Mencoba di HP (satu Wi-Fi dengan laptop)

```bash
npm run dev -- --host
```

Terminal akan menampilkan alamat seperti `http://192.168.x.x:5173`. Buka alamat itu di browser HP.
Ingat: data di HP dan laptop **terpisah**. Pakai Export/Import untuk memindahkan.

### Membuat versi jadi (untuk di-hosting nanti)

```bash
npm run build    # hasilnya di folder dist/
npm run preview  # cek hasil build di http://localhost:4173
```

## Struktur folder

```
src/
  storage/      ← SEMUA kode penyimpanan ada di sini
    types.ts          bentuk data (Task, Meeting, LogEntry, Note, Settings)
    StorageAdapter.ts "pintu" penyimpanan yang dipakai seluruh aplikasi
    localAdapter.ts   versi localStorage (yang dipakai sekarang)
    index.ts          pilih adapter + fungsi export/import
  store/        ← menyambungkan data ke tampilan React
  features/     ← satu folder per fitur
    tasks/  schedule/  log/  notes/  garden/  backup/  dashboard/
  components/   ← tombol, modal, ikon yang dipakai bersama
  layout/       ← sidebar (laptop) & navigasi bawah (HP)
  lib/          ← bantuan tanggal & navigasi
```

## Nanti pindah ke Supabase

1. Buat `src/storage/supabaseAdapter.ts` yang mengikuti bentuk `StorageAdapter`
   (fungsi `list`, `put`, `remove`, `replaceAll`, `getSettings`, `saveSettings`).
2. Di `src/storage/index.ts`, ganti `localAdapter` menjadi `supabaseAdapter`.

Halaman-halaman lain tidak perlu diubah.
