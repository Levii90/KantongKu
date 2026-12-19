# KantongKu

Aplikasi pelacak keuangan pribadi monorepo dengan **React + TypeScript + Vite** di `frontend/` dan **Laravel 12 (Sanctum, modular)** di `backend/`.

## Live & Kontrak
- Frontend: https://kantong-ku-kappa.vercel.app/dashboard
- API Base URL: `https://kantongku-production-dea5180d.up.railway.app/api/v1`
- Kontrak endpoint: `docs/FRONTEND_BACKEND_CONTRACT.md`

## Alur Utama
- Autentikasi token Sanctum (`/login`, `/register` -> `/welcome` -> `/dashboard`).
- CRUD transaksi, kategori, anggaran bulanan, dan ringkasan/insight.

## Catatan Operasional
- Konfigurasi CORS backend bergantung pada `FRONTEND_URL` (tanpa trailing slash).
- Respons awal pada hosting gratis/tier hemat bisa mengalami jeda cold-start.
