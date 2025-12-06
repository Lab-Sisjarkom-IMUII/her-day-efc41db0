# HerDay PWA Architecture

## System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    User's Device                            │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              HerDay PWA Application                 │   │
│  │                                                     │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │  React App (src/main.tsx)                  │   │   │
│  │  │  • Dashboard, Pages, Components            │   │   │
│  │  │  • State Management (localStorage)         │   │   │
│  │  │  • Theme System (CSS variables)            │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  │           ↕ (communicates with)                    │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │  Service Worker (public/service-worker.ts) │   │   │
│  │  │  • Offline Detection                        │   │   │
│  │  │  • Cache Management                         │   │   │
│  │  │  • Push Notifications                       │   │   │
│  │  │  • Background Sync                          │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  │           ↓                                          │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │  Cache Storage (service-worker managed)    │   │   │
│  │  │  • herday-v1 (App shell)                  │   │   │
│  │  │  • herday-assets-v1 (Images, CSS, JS)    │   │   │
│  │  │  • herday-api-v1 (API responses)          │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  │           ↓                                          │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │  Local Storage (React App managed)         │   │   │
│  │  │  • Period entries (cycleData_userId)      │   │   │
│  │  │  • User profile (herday_profile)          │   │   │
│  │  │  • Chat history (lunaChat)                │   │   │
│  │  │  • Notifications (herday_notification)    │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Manifest & PWA Integration                        │   │
│  │  • public/manifest.json (App metadata)            │   │
│  │  • index.html (Manifest link + meta tags)         │   │
│  │  • Installation prompt (browser native)            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
         ↓ (Network - when available)
┌─────────────────────────────────────────────────────────────┐
│                    Internet / Server                        │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Backend API (Optional)                            │   │
│  │  • Period tracking backend                         │   │
│  │  • User sync                                       │   │
│  │  • Cloud backup                                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## Request/Response Flow

### Online Mode (Normal)

```
User Action
    ↓
React Component
    ↓ (Network request)
Internet API
    ↓ (Response cached)
Service Worker Cache
    ↓
React Component
    ↓
Display to User
```

### Offline Mode (Cache-First)

```
User Action
    ↓
React Component
    ↓ (Try network - FAILS ✗)
Service Worker
    ↓ (Check cache - HITS ✓)
Cache Storage
    ↓
React Component
    ↓
Display from Cache
```

### Background Sync (Future)

```
User Action (Offline)
    ↓
Save locally + Queue
    ↓
Cache Update
    ↓ (Internet restored)
Service Worker (Background)
    ↓
Send queued requests
    ↓
API Response
    ↓
Update local storage
```

## PWA Lifecycle

```
1. INSTALL
   ├─ Download SW file
   ├─ Cache core assets (cache-first)
   └─ Ready to serve offline

2. ACTIVATE
   ├─ Clean up old caches
   ├─ Become controller
   └─ Ready to handle requests

3. RUNTIME (Online)
   ├─ Intercept network requests
   ├─ Network-first for APIs
   ├─ Cache-first for assets
   └─ Update cache

4. RUNTIME (Offline)
   ├─ App continues normally
   ├─ Serve from cache
   ├─ Queue failed requests
   └─ Sync when online

5. UPDATE CHECK
   ├─ Periodic SW update check
   ├─ Download if new version
   ├─ Wait for user action
   └─ Skip wait or restart
```

## Cache Strategy Visualization

### Network-First (for APIs)

```
Request → Try Network → Success? → Cache + Return
                            ↓ No
                        Try Cache → Found? → Return
                                      ↓ No
                                  Error Response
```

### Cache-First (for Assets)

```
Request → Check Cache → Found? → Return (fast!)
                          ↓ No
                      Try Network → Success? → Cache + Return
                                      ↓ No
                                    Error Response
```

## Component Architecture

```
src/
├── main.tsx
│   └─ registerServiceWorker()
│      └─ lib/serviceWorkerRegister.ts
│         ├─ registerServiceWorker()
│         ├─ isOnline()
│         ├─ isStandalonePWA()
│         └─ getStorageQuotaUsage()
│
├── pages/
│   └─ Dashboard.tsx
│      ├─ Shows all app content
│      └─ PWAStatus component
│         ├─ Displays SW status
│         ├─ Shows install button
│         └─ Shows storage usage
│
├── components/
│   └─ PWAStatus.tsx
│      ├─ Compact mode (small icon)
│      └─ Full card mode (detailed)
│
└── index.html
   ├─ <link rel="manifest">
   ├─ <meta name="apple-mobile-web-app-capable">
   └─ <meta name="theme-color">
```

## PWA Status Component - Logic Flow

```
PWAStatus Component
    ├─ useEffect (on mount)
    │   ├─ Check online status (navigator.onLine)
    │   ├─ Check SW registration (navigator.serviceWorker)
    │   ├─ Check if installed (display-mode: standalone)
    │   ├─ Get storage quota (navigator.storage.estimate)
    │   └─ Listen for online/offline changes
    │
    ├─ Handle beforeinstallprompt
    │   ├─ Save prompt event
    │   └─ Show install button
    │
    └─ Render
        ├─ Compact mode (icons only)
        │   ├─ WiFi icon (online/offline)
        │   ├─ Check icon (SW active)
        │   └─ Download icon (install)
        │
        └─ Full mode (card)
            ├─ SW status
            ├─ Install status
            ├─ Storage bar
            ├─ Online status
            └─ Install button
```

## Data Flow: Period Entry to PWA Cache

```
User Input (AddPeriod.tsx)
    ↓
Validate & Save
    ↓
storage.savePeriod() [localStorage]
    ↓
CycleForecastReminder Re-render
    ↓
Read from localStorage
    ↓
calculateNextPeriod()
    ↓
Update cycleData_userId (localStorage)
    ↓
Auto-schedule notification
    ↓
Service Worker Ready
    (When offline, data still available from localStorage)
```

## Security & Privacy Model

```
                    ┌─────────────────┐
                    │   User Device   │
                    │   (Trusted)     │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  localStorage   │
                    │  (Local Only)   │
                    │  IndexedDB      │
                    │  (If needed)    │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ Service Worker  │
                    │ (Isolated)      │
                    │ No access to    │
                    │ user data       │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   Cache API     │
                    │ (App control)   │
                    │ User can clear  │
                    └─────────────────┘
```

## Browser Support

```
Feature                    Chrome  Firefox  Safari  Edge
───────────────────────────────────────────────────────
Service Workers            ✅ v40   ✅ v44   ⚠️ v16  ✅ v79
Installation               ✅       ⚠️       ✅      ✅
Offline Support            ✅       ✅       ⚠️      ✅
Push Notifications         ✅       ✅       ❌      ✅
Background Sync            ✅       ❌       ❌      ✅
Cache API                  ✅       ✅       ✅      ✅
localStorage               ✅       ✅       ✅      ✅

✅ = Full support
⚠️ = Partial/Limited support  
❌ = No support
```

## Network Status Transitions

```
                    ┌─────────────┐
                    │   Online    │
                    └─────┬───────┘
                          │
                  (Internet disconnected)
                          │
                          ▼
                    ┌─────────────┐
                    │  Offline    │ ◄──┐
                    └─────┬───────┘    │
                          │           │
                  (Network restored)   │
                          │           │
                          ▼           │
                    ┌─────────────┐    │
                    │  Online     │────┘
                    └─────────────┘

Events:
- 'online' event fires when going online
- 'offline' event fires when going offline
- PWAStatus component listens and updates
```

## File Sizes & Performance

```
Service Worker: ~5 KB (transpiled to ~3 KB)
Manifest: ~2 KB
PWAStatus Component: ~5 KB (transpiled to ~2 KB)
Registration Lib: ~4 KB (transpiled to ~2 KB)

Total added to bundle: ~7-9 KB (minified)

Cache Efficiency:
- First load: ~1.5 MB (cached assets)
- Subsequent loads: ~100 KB (from cache)
- Offline: 0 KB network usage
```

## Update Mechanism

```
Version Check (every 60 seconds)
    ↓
Service Worker: checkForUpdates()
    ↓
New version found?
    ├─ Yes → Download new SW
    │        └─ Notify user (optional)
    │           └─ User action required
    │              └─ New SW activates
    │
    └─ No → Continue running
```

---

**This PWA architecture ensures:**
- ✅ Fast performance (caching)
- ✅ Offline availability (SW)
- ✅ Data persistence (localStorage)
- ✅ User experience (installation)
- ✅ Security (HTTPS ready)
- ✅ Privacy (local-only data)
