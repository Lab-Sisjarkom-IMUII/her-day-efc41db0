# Setup Google OAuth Authentication

## Langkah-langkah Setup Google OAuth

### 1. Buat Google Cloud Project
1. Kunjungi [Google Cloud Console](https://console.cloud.google.com/)
2. Login dengan akun Google Anda
3. Klik "New Project" atau pilih project yang sudah ada
4. Beri nama project (contoh: "HerDay App")

### 2. Enable Google+ API
1. Di Google Cloud Console, pilih project Anda
2. Pergi ke "APIs & Services" > "Library"
3. Cari "Google+ API" dan klik "Enable"
4. Atau gunakan "Google Identity" API yang lebih modern

### 3. Buat OAuth 2.0 Credentials
1. Pergi ke "APIs & Services" > "Credentials"
2. Klik "Create Credentials" > "OAuth client ID"
3. Jika belum ada consent screen, buat dulu:
   - Klik "Configure Consent Screen"
   - Pilih "External" untuk public app
   - Isi informasi aplikasi:
     - App name: "HerDay"
     - User support email: email Anda
     - Developer contact: email Anda
   - Klik "Save and Continue"
   - Tambahkan scopes: `email`, `profile`, `openid`
   - Klik "Save and Continue"
   - Tambahkan test users (email yang bisa login untuk testing)
   - Klik "Save and Continue"

4. Kembali ke "Credentials" dan klik "Create Credentials" > "OAuth client ID"
5. Pilih "Web application"
6. Beri nama (contoh: "HerDay Web Client")
7. Tambahkan Authorized redirect URIs:
   - `http://localhost:8080` (untuk development)
   - `https://yourdomain.com` (untuk production)
8. Klik "Create"

### 4. Dapatkan Client ID dan Secret
Setelah OAuth client dibuat, Anda akan mendapatkan:
- **Client ID**: `1234567890-abcdefghijklmnop.apps.googleusercontent.com`
- **Client Secret**: `GOCSPX-abcdefghijklmnopqrstuvwxyz`

### 5. Setup Environment Variables

#### Buat file `.env` di root project:
```bash
# Google OAuth Configuration
VITE_GOOGLE_CLIENT_ID=1234567890-abcdefghijklmnop.apps.googleusercontent.com
VITE_GOOGLE_CLIENT_SECRET=GOCSPX-abcdefghijklmnopqrstuvwxyz
```

#### Cara membuat file .env:
1. Copy file `env.example` menjadi `.env`:
   ```bash
   cp env.example .env
   ```
2. Edit file `.env` dan ganti dengan Client ID dan Secret Anda yang sesungguhnya

### 6. Install Google OAuth Library (Opsional)
Untuk implementasi yang lebih lengkap, install Google OAuth library:
```bash
npm install @google-cloud/local-auth google-auth-library
```

### 7. Restart Development Server
Setelah menambahkan environment variables:
```bash
npm run dev
```

## Struktur File Environment

```
your-project/
├── .env                    # Environment variables (tidak di-commit ke git)
├── env.example            # Template environment variables
├── src/
│   └── lib/
│       └── googleAuth.ts  # Google OAuth implementation
```

## Testing

### Mode Demo (Default)
- Jika tidak ada `.env` atau `VITE_GOOGLE_CLIENT_ID` tidak dikonfigurasi
- Aplikasi akan menggunakan mock Google authentication
- Menampilkan pesan info di halaman login

### Mode Production
- Jika `VITE_GOOGLE_CLIENT_ID` sudah dikonfigurasi
- Aplikasi akan menggunakan Google OAuth yang sesungguhnya
- User akan diarahkan ke Google login page

## Troubleshooting

### Error: "Invalid client"
- Pastikan Client ID benar
- Pastikan domain sudah ditambahkan di Authorized redirect URIs

### Error: "Access blocked"
- Pastikan consent screen sudah dikonfigurasi
- Pastikan email user sudah ditambahkan di test users (untuk development)

### Environment variables tidak terbaca
- Pastikan file `.env` ada di root project
- Pastikan nama variable dimulai dengan `VITE_`
- Restart development server setelah menambah environment variables

## Security Notes

⚠️ **PENTING**: 
- Jangan commit file `.env` ke git
- File `.env` sudah ditambahkan ke `.gitignore`
- Untuk production, gunakan environment variables di hosting platform
- Client Secret sebaiknya disimpan di backend, bukan frontend

## File yang Perlu Diupdate untuk Production

1. **src/lib/googleAuth.ts** - Implementasi OAuth yang sesungguhnya
2. **Environment variables** - Di hosting platform (Vercel, Netlify, dll)
3. **Authorized redirect URIs** - Di Google Cloud Console
