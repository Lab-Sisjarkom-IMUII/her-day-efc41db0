# HerDay - Progressive Web App Setup

## PWA Features Enabled ✨

HerDay adalah **Progressive Web App (PWA)** yang memberikan pengalaman seperti aplikasi native:

### ✅ Fitur PWA Aktif

- **📱 Installable**: Install langsung dari browser ke home screen (Android, iOS)
- **🌐 Works Offline**: Aplikasi tetap berfungsi tanpa koneksi internet
- **⚡ Fast Loading**: Cache aggressive untuk akses instant
- **💾 Local Storage**: Semua data tersimpan lokal dan aman
- **🔔 Notifications**: Support for push notifications
- **📊 Background Sync**: Sync data saat koneksi kembali (coming soon)

---

## Cara Menggunakan PWA

### 1. **Install ke Home Screen**

#### Pada Android
1. Buka HerDay di Chrome/Edge
2. Tap menu (⋮) → "Install app" atau "Add to Home screen"
3. Tap "Install"
4. Aplikasi akan muncul di home screen

#### Pada iOS (Safari)
1. Buka HerDay di Safari
2. Tap share button (⬆️)
3. Scroll dan tap "Add to Home Screen"
4. Tap "Add"
5. Aplikasi akan muncul di home screen

#### Pada Desktop (Windows/Mac)
1. Buka HerDay di Chrome/Edge
2. Klik ikon install di address bar (atau klik menu → "Install HerDay")
3. Klik "Install"
4. Aplikasi akan muncul di Start Menu (Windows) atau Applications (Mac)

### 2. **Gunakan Offline**

- Setelah di-install, buka PWA
- Hapus koneksi internet (mode airplane)
- Aplikasi tetap bekerja! 📵➡️💪
- Semua fitur tracking dan chat tersedia offline

### 3. **Verifikasi Status PWA**

Dashboard menampilkan **PWA Status Card** yang menunjukkan:
- ✅ Apakah Service Worker aktif
- ✅ Apakah app sudah terinstall
- 📊 Storage usage dan quota
- 🌐 Online/Offline status

---

## Teknologi di Belakang

### Service Worker (`public/service-worker.ts`)
- Cache strategy untuk offline support
- Network-first untuk API calls
- Cache-first untuk static assets
- Push notification handler

### Manifest (`public/manifest.json`)
- App metadata (nama, icon, warna tema)
- Display preferences (standalone mode)
- App shortcuts untuk quick access
- Share target configuration

### Registration (`src/lib/serviceWorkerRegister.ts`)
- Register SW on app startup
- Check for updates
- Persistent storage management
- Online/offline detection

### Status UI (`src/components/PWAStatus.tsx`)
- Visual indicator of PWA capabilities
- Install button (jika belum installed)
- Storage usage meter
- Online/offline indicator

---

## Development

### Local Testing dengan Service Worker

```bash
# Start dev server
npm run dev

# Open browser
# http://localhost:8080

# Chrome DevTools → Application → Service Workers
# Lihat SW status dan caches
```

### Testing Offline Mode

1. Open Chrome DevTools (F12)
2. Go to **Network** tab
3. Check "Offline" checkbox
4. Reload page
5. App tetap berfungsi offline ✅

### Clear Caches & Reset PWA

```javascript
// Run di browser console (DevTools)
// Clear all service worker caches
caches.keys().then(names => 
  Promise.all(names.map(name => caches.delete(name)))
).then(() => console.log('Caches cleared'));

// Unregister service worker
navigator.serviceWorker.getRegistrations().then(regs =>
  Promise.all(regs.map(reg => reg.unregister()))
).then(() => console.log('SW unregistered'));
```

---

## Production Build

### Build untuk Production

```bash
npm run build
```

Service Worker akan di-build ke `dist/service-worker.js` automatically.

### Deploy

1. Upload `dist/` files ke web server
2. Ensure manifest.json is served with correct MIME type
3. HTTPS required untuk PWA (Service Workers hanya work di HTTPS)
4. Test at staging dengan ngrok:

```bash
# Terminal 1: Build prod
npm run build

# Terminal 2: Serve dist folder
npx serve dist -p 3000

# Terminal 3: Create secure tunnel
ngrok http 3000
# https://xxxxx.ngrok-free.dev
```

---

## Browser Support

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Service Worker | ✅ v40+ | ✅ v44+ | ⚠️ v16+ | ✅ v79+ |
| Installation | ✅ | ⚠️ (limited) | ✅ | ✅ |
| Offline | ✅ | ✅ | ⚠️ (limited) | ✅ |
| Push Notifications | ✅ | ✅ | ❌ | ✅ |

⚠️ = Limited support
❌ = Not supported

---

## Troubleshooting

### Service Worker tidak register

```javascript
// Check if SW is registered
navigator.serviceWorker.getRegistrations()
  .then(regs => console.log('Registered SWs:', regs));
```

**Solusi:**
- ✅ Check browser DevTools → Application → Service Workers
- ✅ Ensure HTTPS or localhost
- ✅ Check browser console untuk errors
- ✅ Clear browser cache & restart

### App tidak bekerja offline

1. Check Service Worker status di DevTools
2. Check Network tab → Disable offline mode
3. Verify cache di DevTools → Application → Cache Storage
4. Clear old caches:

```javascript
caches.keys().then(names =>
  Promise.all(names.map(name => caches.delete(name)))
);
```

### Install button tidak muncul

- Browser support check: https://caniuse.com/web-app-manifest
- Manifest.json harus valid JSON
- Must be HTTPS (except localhost)
- Manifest must have required fields (name, icons, start_url)
- Check DevTools → Application → Manifest

### Notification tidak diterima

1. Check notification permission: `Notification.permission`
2. Request permission:
   ```javascript
   Notification.requestPermission().then(perm => console.log(perm));
   ```
3. Verify notifications enabled in browser settings
4. Check browser DevTools → Application → Push Messaging

---

## Resources

- [MDN Web Docs - PWA](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Web.dev - PWA Documentation](https://web.dev/progressive-web-apps/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)

---

## Next Steps 🚀

- [ ] Add push notification backend
- [ ] Implement background sync
- [ ] Add custom install UI prompt
- [ ] Add update notification
- [ ] Create app screenshot assets
- [ ] Add PWA-specific analytics tracking

