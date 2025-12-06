# HerDay PWA - Quick Start & Verification

## ✅ PWA Sekarang Sudah Aktif!

Berikut adalah langkah untuk memverifikasi & menggunakan PWA:

---

## 1️⃣ Jalankan Dev Server

```bash
npm run dev
```

Browser akan membuka ke `http://localhost:8080`

---

## 2️⃣ Verifikasi PWA di Browser DevTools

### Chrome/Edge/Brave DevTools:

1. **Buka DevTools** → `F12` atau `Ctrl+Shift+I`

2. **Lihat Service Worker Status:**
   - Tab → **Application** → **Service Workers**
   - Harus terlihat: `✓ http://localhost:8080 (Activated and running)`

3. **Lihat Manifest:**
   - Tab → **Application** → **Manifest**
   - Harus terlihat: nama "HerDay", icons, theme color, dll

4. **Lihat Cache Storage:**
   - Tab → **Application** → **Cache Storage**
   - Harus ada cache: `herday-v1`, `herday-assets-v1`, `herday-api-v1`

5. **Test Offline Mode:**
   - Tab → **Network** → Check **Offline**
   - Reload page (F5)
   - App tetap bekerja! ✅

---

## 3️⃣ Lihat PWA Status di Dashboard

1. Buka app → Login/Register
2. Masuk ke **Dashboard**
3. Scroll ke bawah → Lihat **PWA Status** card
4. Card menunjukkan:
   - ✅ Service Worker: Active
   - ✅ Installed as App: Yes/No
   - 📊 Local Storage: X MB used
   - 🌐 Online status

---

## 4️⃣ Install ke Home Screen (Simulasi Desktop)

### Chrome DevTools Simulator (Easy):

1. DevTools → **Toggle device toolbar** (`Ctrl+Shift+M`)
2. Simulate Android device
3. Reload page
4. Klik ikon install yang muncul (atau menu → "Install app")
5. Klik "Install"
6. Simulasi install berhasil ✅

### Real Testing (Android Phone):

1. Buka app di Chrome on Android
2. Tap menu ⋮ → "Install app"
3. Tap "Install"
4. App akan muncul di home screen
5. Buka dari home screen seperti normal app

### Real Testing (iPhone):

1. Buka app di Safari on iOS
2. Tap share (⬆️) → "Add to Home Screen"
3. Tap "Add"
4. App akan muncul di home screen

---

## 5️⃣ Test Offline Functionality

### Test 1: Cache Assets

1. DevTools → Network → Offline ✓
2. Reload page
3. Page masih muncul dengan styling ✅
4. Tidak ada error di console

### Test 2: Offline Storage

1. Sebelum offline, catat catatan menstruasi
2. Enable Offline mode
3. Navigate di app (buka different pages)
4. Semua data masih ada ✅

### Test 3: Background Sync (Coming Soon)

1. Catat data baru saat offline
2. Enable internet kembali
3. Data akan auto-sync ke server

---

## 6️⃣ PWA Status Indicators

Dashboard menampilkan 4 indikator utama:

### 🟢 Service Worker: Active
- Artinya: SW terdaftar dan running
- Benefit: Offline support enabled

### 🟢 Installed as App: Yes
- Artinya: App sudah diinstall ke home screen
- Benefit: Quick access dari launcher

### 📊 Local Storage: X MB / Y MB
- Artinya: Berapa banyak storage terpakai
- Info: Kebanyakan digunakan untuk period entries & cache

### 🌐 Online
- Artinya: Connected to internet
- Offline: Akan switch ke 🔴 icon jika terputus

---

## 7️⃣ Troubleshooting

### Service Worker tidak muncul di DevTools?

```bash
# 1. Hard refresh
Ctrl+Shift+R (or Cmd+Shift+R on Mac)

# 2. Clear cache
DevTools → Application → Storage → Clear site data

# 3. Restart dev server
npm run dev
```

### Install button tidak muncul?

- ✅ Pastikan menggunakan HTTPS atau localhost
- ✅ Manifest valid JSON (DevTools → Application → Manifest)
- ✅ Icon ada (favicon.ico di public/)

### App tidak berfungsi offline?

1. Check Service Worker di DevTools
2. Check cache di DevTools → Application → Cache Storage
3. Clear old caches:
   ```javascript
   caches.keys().then(names => 
     Promise.all(names.map(name => caches.delete(name)))
   ).then(() => location.reload());
   ```

---

## 8️⃣ Console Commands (Advanced)

Buka DevTools → Console dan jalankan:

```javascript
// Check SW registrations
navigator.serviceWorker.getRegistrations()
  .then(regs => console.log('SWs:', regs));

// Check if PWA installed
const isInstalled = window.matchMedia('(display-mode: standalone)').matches;
console.log('Is PWA installed:', isInstalled);

// Check online status
console.log('Online:', navigator.onLine);

// Get storage quota
navigator.storage.estimate()
  .then(est => console.log(
    `Storage: ${Math.round(est.usage/1024/1024)}MB / 
    ${Math.round(est.quota/1024/1024)}MB`
  ));

// Clear all caches
caches.keys().then(names => 
  Promise.all(names.map(name => caches.delete(name)))
).then(() => console.log('Caches cleared'));

// Clear Service Worker
navigator.serviceWorker.getRegistrations()
  .then(regs => Promise.all(regs.map(r => r.unregister())))
  .then(() => console.log('SW unregistered'));
```

---

## 9️⃣ Next Actions

✅ **PWA Enabled** - What's Next?

### Short Term:
- [ ] Test offline functionality thoroughly
- [ ] Test on real mobile device
- [ ] Verify install prompt works
- [ ] Check storage usage over time

### Medium Term:
- [ ] Add push notifications backend
- [ ] Implement background sync
- [ ] Create proper PWA icons (192x192, 512x512)
- [ ] Add PWA splash screens

### Long Term:
- [ ] Setup push notification service
- [ ] Add analytics tracking
- [ ] Periodic sync for data
- [ ] App update notification system

---

## 🎯 Summary

✅ **HerDay is now a PWA!**

| Feature | Status |
|---------|--------|
| Manifest | ✅ `public/manifest.json` |
| Service Worker | ✅ `public/service-worker.ts` |
| Registration | ✅ `src/main.tsx` |
| Offline Support | ✅ Cache strategy active |
| Status UI | ✅ `PWAStatus` component |
| Installation | ✅ Ready (manual trigger) |
| Local Storage | ✅ Persistent |
| Documentation | ✅ `PWA_SETUP.md` |

---

**Happy testing! 🚀**

Untuk info lebih lengkap, baca: [`PWA_SETUP.md`](./PWA_SETUP.md)
