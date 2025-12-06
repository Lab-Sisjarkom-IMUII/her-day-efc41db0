// Service Worker Registration Utility for HerDay

export const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) {
    console.log('Service Workers not supported in this browser');
    return null;
  }

  try {
    // Determine SW path based on environment
    const swPath = import.meta.env.DEV 
      ? '/src/service-worker.ts'  // In development, Vite will serve the TS file
      : '/service-worker.js';      // In production, built JS file

    console.log(`Registering Service Worker from: ${swPath}`);
    
    const registration = await navigator.serviceWorker.register(swPath, {
      scope: '/',
    });

    console.log('✅ Service Worker registered successfully:', registration);

    // Check for updates periodically
    setInterval(() => {
      registration.update().catch(err => 
        console.error('Error checking for SW updates:', err)
      );
    }, 60000); // Check every minute

    // Listen for new SW waiting to activate
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (!newWorker) return;

      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          // New SW is ready, notify user if needed
          console.log('✅ New Service Worker update available');
          // You can show a toast/notification to user about update
        }
      });
    });

    return registration;
  } catch (error) {
    console.error('❌ Service Worker registration failed:', error);
    return null;
  }
};

// Unregister service worker (for cleanup)
export const unregisterServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return;

  try {
    const registrations = await navigator.serviceWorker.getRegistrations();
    for (let registration of registrations) {
      await registration.unregister();
      console.log('Service Worker unregistered');
    }
  } catch (error) {
    console.error('Error unregistering Service Worker:', error);
  }
};

// Check if app is running in standalone mode (installed as PWA)
export const isStandalonePWA = (): boolean => {
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as any).standalone === true;
};

// Check if app is offline
export const isOnline = (): boolean => navigator.onLine;

// Listen for online/offline events
export const onOnlineStatusChange = (callback: (online: boolean) => void) => {
  window.addEventListener('online', () => callback(true));
  window.addEventListener('offline', () => callback(false));
};

// Request persistent storage permission
export const requestPersistentStorage = async (): Promise<boolean> => {
  if (!navigator.storage?.persist) {
    console.log('Persistent storage not supported');
    return false;
  }

  try {
    const isPersisted = await navigator.storage.persist();
    console.log(`Persistent storage ${isPersisted ? 'granted' : 'denied'}`);
    return isPersisted;
  } catch (error) {
    console.error('Error requesting persistent storage:', error);
    return false;
  }
};

// Get storage quota usage
export const getStorageQuotaUsage = async (): Promise<{ usage: number; quota: number }> => {
  if (!navigator.storage?.estimate) {
    return { usage: 0, quota: 0 };
  }

  try {
    const estimate = await navigator.storage.estimate();
    return {
      usage: estimate.usage || 0,
      quota: estimate.quota || 0,
    };
  } catch (error) {
    console.error('Error getting storage quota:', error);
    return { usage: 0, quota: 0 };
  }
};

// Clear all caches
export const clearAllCaches = async (): Promise<void> => {
  try {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map(name => caches.delete(name)));
    console.log('All caches cleared');
  } catch (error) {
    console.error('Error clearing caches:', error);
  }
};
