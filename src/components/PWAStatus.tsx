import { useState, useEffect } from 'react';
import { Wifi, WifiOff, Download, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  isOnline,
  isStandalonePWA,
  onOnlineStatusChange,
  getStorageQuotaUsage,
} from '@/lib/serviceWorkerRegister';

interface PWAStatusProps {
  compact?: boolean; // Show as small indicator instead of full card
}

export function PWAStatus({ compact = false }: PWAStatusProps) {
  const { toast } = useToast();
  const [online, setOnline] = useState(true);
  const [isInstalled, setIsInstalled] = useState(false);
  const [swRegistered, setSWRegistered] = useState(false);
  const [storageUsage, setStorageUsage] = useState({ usage: 0, quota: 0 });
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);

  useEffect(() => {
    // Check initial online status
    setOnline(isOnline());

    // Check if installed as PWA
    setIsInstalled(isStandalonePWA());

    // Check if SW is registered
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then(registrations => setSWRegistered(registrations.length > 0));
    }

    // Get storage usage
    getStorageQuotaUsage().then(setStorageUsage);

    // Listen for online/offline changes
    onOnlineStatusChange(setOnline);

    // Capture install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      toast({
        title: 'Instalasi tidak tersedia',
        description: 'Aplikasi sudah terinstall atau browser tidak mendukung',
      });
      return;
    }

    (deferredPrompt as any).prompt();
    const { outcome } = await (deferredPrompt as any).userChoice;
    
    if (outcome === 'accepted') {
      toast({
        title: '✨ Instalasi berhasil!',
        description: 'HerDay sekarang dapat diakses dari home screen kamu',
      });
      setShowInstallPrompt(false);
    }
    
    setDeferredPrompt(null);
  };

  const storagePercent = storageUsage.quota > 0 
    ? Math.round((storageUsage.usage / storageUsage.quota) * 100)
    : 0;

  // Compact mode - show as small indicator
  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs">
        {online ? (
          <Wifi className="w-3 h-3 text-green-500" title="Online" />
        ) : (
          <WifiOff className="w-3 h-3 text-red-500" title="Offline" />
        )}
        
        {swRegistered && (
          <CheckCircle className="w-3 h-3 text-blue-500" title="Service Worker Active" />
        )}
        
        {showInstallPrompt && (
          <button
            onClick={handleInstall}
            className="text-blue-500 hover:underline"
            title="Install PWA"
          >
            <Download className="w-3 h-3" />
          </button>
        )}
      </div>
    );
  }

  // Full card mode
  return (
    <Card className="p-4 max-w-sm mx-auto bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-blue-900">PWA Status</h3>
          {online ? (
            <div className="flex items-center gap-1 text-green-600">
              <Wifi className="w-4 h-4" />
              <span className="text-sm">Online</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-600">
              <WifiOff className="w-4 h-4" />
              <span className="text-sm">Offline</span>
            </div>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Service Worker:</span>
            <span className={swRegistered ? 'text-green-600 font-medium' : 'text-gray-500'}>
              {swRegistered ? '✅ Active' : '❌ Not Active'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-700">Installed as App:</span>
            <span className={isInstalled ? 'text-blue-600 font-medium' : 'text-gray-500'}>
              {isInstalled ? '✅ Yes' : '❌ No'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-700">Local Storage:</span>
            <span className="text-gray-600">
              {Math.round(storageUsage.usage / 1024 / 1024)}MB / {Math.round(storageUsage.quota / 1024 / 1024)}MB
            </span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <span className="text-xs text-gray-500">{storagePercent}% used</span>
        </div>

        {showInstallPrompt && (
          <Button
            onClick={handleInstall}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Download className="w-4 h-4 mr-2" />
            Install HerDay
          </Button>
        )}
      </div>
    </Card>
  );
}
