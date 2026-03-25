# PRD — Platform E-Learning dengan Membership

## 1. Ringkasan Produk

Platform e-learning berbasis web yang memungkinkan pengguna mengakses konten video pembelajaran secara bertahap (staged learning). Konten dilindungi oleh sistem membership dengan autentikasi menggunakan **Supabase Auth**. Admin dapat mengelola seluruh konten melalui dashboard admin.

---

## 2. Tujuan & Sasaran

| Tujuan | Deskripsi |
|--------|-----------|
| **Monetisasi konten** | Menyediakan akses berbayar ke video pembelajaran melalui sistem membership |
| **Pembelajaran terstruktur** | Konten disusun dalam tahap-tahap (stages) berurutan agar peserta belajar secara progresif |
| **Kemudahan pengelolaan** | Admin dapat menambah/mengubah/menghapus tahap dan video tanpa sentuh kode |
| **Keamanan** | Autentikasi modern via Supabase Auth dengan session management yang aman |

---

## 3. Target Pengguna

| Peran | Deskripsi |
|-------|-----------|
| **Member** | Pengguna terdaftar yang memiliki akses ke konten video sesuai paket membership |
| **Guest** | Pengunjung yang belum login; hanya melihat landing page dan info paket |
| **Admin** | Pengelola platform yang mengatur konten, tahap, video, dan membership |

---

## 4. Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | HTML + CSS + JavaScript (Vanilla) |
| **Backend / API** | Supabase (PostgreSQL + REST API + Realtime) |
| **Auth** | Supabase Auth |
| **Storage Video** | Supabase Storage / YouTube Embed |
| **Hosting** | Vercel & Shared Hosting |

> [!NOTE]
> Arsitektur client-side dengan Supabase sebagai BaaS. Semua operasi database dilakukan via Supabase JS SDK. Row Level Security (RLS) mengamankan akses data di server-side.

---

## 5. Struktur Halaman

| File | Deskripsi |
|------|-----------|
| `index.html` | Landing page publik (Hero, Features, Pricing, Login/Register modal) |
| `dashboard.html` | Dashboard member (Daftar tahap, Video player, Progress tracking) |
| `admin.html` | Dashboard admin (CRUD Tahap, Video, Member, Paket membership) |

---

## 6. Arsitektur Konten

```
Platform
├── Tahap 1 (Stage)
│   ├── Video 1.1
│   ├── Video 1.2
│   └── Video 1.3
├── Tahap 2 (Stage)
│   ├── Video 2.1
│   └── Video 2.2
└── ... (tahap selanjutnya)
```

### Aturan Konten

- Setiap **Tahap (Stage)** berisi satu atau lebih **Video**
- Tahap memiliki urutan (order) dan bisa diatur posisinya
- Video memiliki urutan di dalam tahap induknya
- Member dapat mengakses video sesuai level membership yang aktif
- Progress belajar member dilacak per video

---

## 7. Fitur Utama

### 7.1 Autentikasi (Supabase Auth)

| Fitur | Deskripsi |
|-------|-----------|
| Register | Pendaftaran dengan email & password |
| Login | Login dengan email & password |
| Social Login | Google OAuth (opsional) |
| Forgot Password | Reset password via email |
| Session Management | JWT-based session via Supabase |
| Protected Pages | Client-side auth guard + RLS di database |

### 7.2 Halaman Publik — `index.html`

- Hero section dengan gradient animasi
- Fitur unggulan (icon cards)
- Preview tahap pembelajaran
- Pricing / paket membership
- Login & Register modal
- Footer

### 7.3 Dashboard Member — `dashboard.html`

- Sidebar navigation
- Overview: statistik progress, tahap terakhir
- Daftar tahap cards dengan status akses
- Video player dengan list video
- Progress tracking per video
- Profil & info membership

### 7.4 Dashboard Admin — `admin.html`

- Sidebar navigation
- Analytics overview (jumlah member, video, tahap)
- Manajemen Tahap: CRUD + atur urutan
- Manajemen Video: CRUD + assign ke tahap
- Manajemen Member: list, aktivasi/nonaktifkan
- Manajemen Paket: CRUD paket membership

---

## 8. Skema Database

### Tabel `profiles` (extends Supabase auth.users)

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK, FK → auth.users) | ID unik pengguna |
| full_name | VARCHAR | Nama lengkap |
| avatar_url | TEXT | URL foto profil |
| role | TEXT DEFAULT 'member' | Role: 'member' atau 'admin' |
| created_at | TIMESTAMP | Waktu dibuat |

### Tabel `membership_plan`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | ID paket |
| name | VARCHAR | Nama paket |
| description | TEXT | Deskripsi paket |
| price | DECIMAL | Harga |
| duration_days | INTEGER | Durasi akses (hari) |
| max_stage_access | INTEGER | Jumlah tahap yang bisa diakses (NULL = semua) |
| is_active | BOOLEAN | Status aktif |
| created_at | TIMESTAMP | Waktu dibuat |

### Tabel `user_membership`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | ID membership |
| user_id | UUID (FK → profiles) | Member |
| plan_id | UUID (FK → membership_plan) | Paket |
| starts_at | TIMESTAMP | Tanggal mulai |
| expires_at | TIMESTAMP | Tanggal berakhir |
| status | TEXT | 'active' / 'expired' / 'cancelled' |
| created_at | TIMESTAMP | Waktu dibuat |

### Tabel `stage`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | ID tahap |
| title | VARCHAR | Judul tahap |
| description | TEXT | Deskripsi |
| thumbnail_url | TEXT | URL thumbnail |
| order_index | INTEGER | Urutan |
| is_published | BOOLEAN | Status publikasi |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diperbarui |

### Tabel `video`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | ID video |
| stage_id | UUID (FK → stage) | Tahap induk |
| title | VARCHAR | Judul video |
| description | TEXT | Deskripsi |
| video_url | TEXT | URL video |
| thumbnail_url | TEXT | URL thumbnail |
| duration_seconds | INTEGER | Durasi (detik) |
| order_index | INTEGER | Urutan dalam tahap |
| is_published | BOOLEAN | Status publikasi |
| created_at | TIMESTAMP | Waktu dibuat |
| updated_at | TIMESTAMP | Waktu diperbarui |

### Tabel `user_progress`

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID (PK) | ID progress |
| user_id | UUID (FK → profiles) | Member |
| video_id | UUID (FK → video) | Video |
| is_completed | BOOLEAN | Sudah selesai |
| watch_duration | INTEGER | Durasi tonton (detik) |
| last_position | INTEGER | Posisi terakhir (detik) |
| completed_at | TIMESTAMP | Waktu selesai |
| updated_at | TIMESTAMP | Waktu diperbarui |

### Diagram Relasi

```mermaid
erDiagram
    profiles ||--o{ user_membership : subscribes
    profiles ||--o{ user_progress : tracks
    membership_plan ||--o{ user_membership : offers
    stage ||--o{ video : contains
    video ||--o{ user_progress : watched_by
```

---

## 9. Struktur Folder Proyek

```
elearning/
├── index.html              # Landing page
├── dashboard.html          # Member dashboard
├── admin.html              # Admin dashboard
├── css/
│   └── style.css           # Design system & semua styles
├── js/
│   ├── config.js           # Supabase config
│   ├── auth.js             # Auth helpers
│   ├── index.js            # Landing page logic
│   ├── dashboard.js        # Dashboard logic
│   └── admin.js            # Admin CRUD logic
└── prd.md                  # Dokumen ini
```

---

## 10. Keamanan

| Aspek | Implementasi |
|-------|-------------|
| **Auth** | Supabase Auth (JWT session) |
| **Page Protection** | Client-side auth guard redirect |
| **Data Protection** | Row Level Security (RLS) pada semua tabel |
| **Admin Access** | Role check pada profiles.role = 'admin' |
| **Video Protection** | Signed URL untuk video di Supabase Storage |
| **Input Validation** | Client-side validation + database constraints |

---

## 11. Catatan Tambahan

> [!IMPORTANT]
> - Integrasi payment gateway (Midtrans/Xendit) memerlukan setup terpisah
> - Video storage perlu dipertimbangkan (alternatif: YouTube Unlisted, Bunny Stream)
> - Setup Supabase project dan konfigurasi RLS diperlukan sebelum production

> [!TIP]
> - Mulai dengan YouTube Embed untuk MVP
> - Gunakan Supabase Edge Functions untuk webhook pembayaran
> - Implementasikan caching pada daftar tahap & video
