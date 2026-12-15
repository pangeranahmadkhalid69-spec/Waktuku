# Waktuku — Time Tracker (versi GitHub Pages)

Next.js 14 (static export) + TypeScript + Tailwind + Framer Motion + Recharts.
Data disimpan di browser (localStorage), jadi tidak perlu server atau database.

## Menjalankan lokal
```bash
npm install
npm run dev      # http://localhost:3000
```

## Deploy ke GitHub Pages
1. Buat repo di GitHub, lalu push project ini ke branch `main`.
2. Di repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Setiap push ke `main` otomatis build dan deploy. Alamatnya: `https://USERNAME.github.io/NAMA-REPO/`.

Catatan: kalau nama repo `USERNAME.github.io`, ubah `NEXT_PUBLIC_BASE_PATH` di `.github/workflows/deploy.yml` menjadi string kosong.

## Batasan
Data tersimpan per browser dan per perangkat (tidak tersinkron antar-HP/laptop), dan hilang jika data situs dihapus.
