# Panduan Deployment KantongKu

Arsitektur produksi KantongKu terdiri dari 3 komponen terpisah:
1. **Database**: PostgreSQL (Supabase / Neon)
2. **Backend API**: Laravel 12 Headless API di **Render.com** (Docker)
3. **Frontend SPA**: React + Vite di **Vercel**

---

## 1. Setup Database PostgreSQL (Supabase / Neon)

1. Buat project baru di **Neon** (`neon.tech`) atau **Supabase** (`supabase.com`).
2. Salin kredensial koneksi PostgreSQL:
   - `Host` (mis. `ep-xxx.ap-southeast-1.aws.neon.tech` atau `db.xxx.supabase.co`)
   - `Port` (`5432`, atau `6543` untuk connection pooler)
   - `Database` (`neondb` / `postgres`)
   - `User` & `Password`
   - Pastikan SSL aktif (`DB_SSLMODE=require`).

---

## 2. Deploy Backend ke Render.com (Docker)

1. Buka **Render Dashboard** → **New +** → **Web Service**.
2. Hubungkan repository GitHub `KantongKu`.
3. Isi konfigurasi berikut:
   - **Root Directory**: `backend`
   - **Runtime**: `Docker`
   - **Health Check Path**: `/` (mereturn `{"status":"ok"}`)
4. Tambahkan **Environment Variables** berikut di Render:

| Variable | Contoh / Nilai | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `APP_NAME` | `KantongKu` | Ya | Nama aplikasi |
| `APP_ENV` | `production` | Ya | Mode produksi |
| `APP_DEBUG` | `false` | Ya | Matikan debug di produksi |
| `APP_KEY` | `base64:...` | Ya | Generate via `php artisan key:generate --show` |
| `APP_URL` | `https://kantongku-api.onrender.com` | Ya | URL publik service Render |
| `FRONTEND_URL` | `https://kantongku.vercel.app` | Ya | Origin CORS yang diizinkan (bisa dipisah koma) |
| `LOG_CHANNEL` | `stderr` | Ya | Kirim log ke Render Logs |
| `DB_CONNECTION` | `pgsql` | Ya | Driver PostgreSQL |
| `DB_HOST` | `ep-xxx.aws.neon.tech` | Ya | Host PostgreSQL |
| `DB_PORT` | `5432` | Ya | Port PostgreSQL |
| `DB_DATABASE` | `neondb` | Ya | Nama database |
| `DB_USERNAME` | `neondb_owner` | Ya | Username database |
| `DB_PASSWORD` | `********` | Ya | Password database |
| `DB_SSLMODE` | `require` | Ya | Wajib untuk Neon/Supabase |
| `SESSION_DRIVER` | `database` | Opsional | Default `database` |
| `CACHE_STORE` | `database` | Opsional | Default `database` |
| `QUEUE_CONNECTION` | `database` | Opsional | Default `database` |

5. Deploy service. `docker/entrypoint.sh` akan otomatis menjalankan `config:cache`, `route:cache`, `migrate --force`, dan menyalakan FrankenPHP pada `0.0.0.0:${PORT:-10000}`.
6. Setelah migrasi selesai, jalankan seeding kategori sistem sekali via **Render Shell**:
   ```bash
   php artisan db:seed --class=CategorySeeder --force
   ```

---

## 3. Deploy Frontend ke Vercel

1. Buka **Vercel Dashboard** → **Add New Project**.
2. Import repository `KantongKu` dengan pengaturan:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Tambahkan **Environment Variables** di Vercel:

| Variable | Contoh / Nilai | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `VITE_API_BASE_URL` | `https://kantongku-api.onrender.com/api/v1` | Ya | Base URL Backend API (tanpa trailing slash) |

4. Deploy. `frontend/vercel.json` sudah mengatur SPA rewrite agar refresh di route apa pun tidak menghasilkan 404 serta menyertakan HTTP security headers.
5. Terakhir, pastikan `FRONTEND_URL` di Render sama persis dengan domain produksi Vercel Anda (tanpa trailing slash).
