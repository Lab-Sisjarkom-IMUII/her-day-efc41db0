import { useState, useEffect } from 'react';
import { Calendar, Bell } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { useToast } from '@/hooks/use-toast';
import { storage } from '@/lib/storage';
import { predictNextPeriod, getAverageCycleLength } from '@/lib/predictions';

interface CycleData {
  lastPeriodDate: string;
  duration: number;
  cycleLength: number;
  nextPeriodDate: string;
  reminderDate: string;
}

const preparationTips = [
  '🩸 Siapkan pembalut cadangan',
  '💧 Jaga asupan air putih',
  '😴 Pastikan istirahat cukup',
  '🍎 Konsumsi makanan bergizi',
  '🧘‍♀️ Lakukan stretching ringan'
];

export function CycleForecastReminder() {
  const { toast } = useToast();
  const [cycleData, setCycleData] = useState<CycleData | null>(null);
  const [predictionSource, setPredictionSource] = useState<string | null>(null);
  const [showReadyMessage, setShowReadyMessage] = useState(false);
  const [cycleProgress, setCycleProgress] = useState(0);

  const updateCycleProgress = (lastDate: string, cycleLength: number) => {
    const start = new Date(lastDate);
    const today = new Date();
    const daysPassed = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const progress = (daysPassed / cycleLength) * 100;
    setCycleProgress(Math.min(progress, 100));
  };

  // Load and derive cycle data from period entries on mount
  useEffect(() => {
    const currentUser = storage.getCurrentUser();
    if (!currentUser) {
      setCycleData(null);
      return;
    }

    const cycleDataKey = `cycleData_${currentUser.id}`;
    const savedData = localStorage.getItem(cycleDataKey);
    if (savedData) {
      const data = JSON.parse(savedData);
      setCycleData(data);
      setPredictionSource(`Berdasarkan catatan terakhir: ${format(new Date(data.lastPeriodDate), 'dd MMM yyyy')}`);
      updateCycleProgress(data.lastPeriodDate, data.cycleLength);
      return;
    }

    // If no cycleData in localStorage, try to derive from stored period entries
    try {
      const periods = storage.getPeriods(currentUser.id);
      if (periods.length === 0) return;

      // Use prediction helper to compute next period & average cycle length
      const next = predictNextPeriod(periods);
      const avg = getAverageCycleLength(periods) || 28;

      if (next) {
        const sorted = [...periods].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
        const last = sorted[0];
        const lastStart = last.startDate;
        
        // derive duration from last entry if endDate exists
        let derivedDuration = 4;
        if (last.endDate) {
          try {
            const s = new Date(last.startDate);
            const e = new Date(last.endDate);
            const diff = Math.max(1, Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1);
            derivedDuration = diff;
          } catch (e) {
            derivedDuration = 4;
          }
        }

        const reminder = addDays(next, -3);

        const derived: CycleData = {
          lastPeriodDate: lastStart,
          duration: derivedDuration,
          cycleLength: Number(avg),
          nextPeriodDate: format(next, 'yyyy-MM-dd'),
          reminderDate: format(reminder, 'yyyy-MM-dd'),
        };

        localStorage.setItem(cycleDataKey, JSON.stringify(derived));
        setCycleData(derived);
        setPredictionSource(`Berdasarkan catatan terakhir: ${format(new Date(lastStart), 'dd MMM yyyy')}`);
        updateCycleProgress(derived.lastPeriodDate, derived.cycleLength);
      }
    } catch (e) {
      console.warn('Failed to derive cycleData from periods', e);
    }
  }, []);

  // When cycleData is available and notifications permission already granted, auto-schedule notification
  useEffect(() => {
    try {
      if (!cycleData) return;
      if (Notification.permission !== 'granted') return;

      const currentUser = storage.getCurrentUser();
      if (!currentUser) return;

      const notifKey = `herday_notification_${currentUser.id}`;
      const stored = localStorage.getItem(notifKey);
      if (stored) {
        const info = JSON.parse(stored);
        if (info.reminderDate === cycleData.reminderDate) {
          return;
        }
      }

      const reminder = new Date(cycleData.reminderDate);
      const now = new Date();
      const delay = reminder.getTime() - now.getTime();
      const maxTimeout = 2147483647;

      const sendNotification = () => {
        try {
          new Notification('Pengingat Menstruasi', {
            body: `Menstruasi kamu diperkirakan pada ${format(new Date(cycleData.nextPeriodDate), 'dd MMMM yyyy')} 💖`,
            tag: 'herday-period-reminder',
          });
        } catch (e) {
          console.warn('Failed to send auto notification', e);
        }
      };

      if (delay <= 0) {
        sendNotification();
        localStorage.removeItem(notifKey);
      } else if (delay <= maxTimeout) {
        window.setTimeout(() => {
          sendNotification();
          localStorage.removeItem(notifKey);
        }, delay);
        localStorage.setItem(notifKey, JSON.stringify({ reminderDate: cycleData.reminderDate }));
      } else {
        localStorage.setItem(notifKey, JSON.stringify({ reminderDate: cycleData.reminderDate }));
      }
    } catch (e) {
      // ignore
    }
  }, [cycleData]);

  // On mount, try to restore any scheduled notification stored in localStorage
  useEffect(() => {
    try {
      const currentUser = storage.getCurrentUser();
      if (!currentUser) return;

      const notifKey = `herday_notification_${currentUser.id}`;
      const notifRaw = localStorage.getItem(notifKey);
      if (!notifRaw) return;
      const info = JSON.parse(notifRaw);
      const reminder = new Date(info.reminderDate);
      const now = new Date();
      const delay = reminder.getTime() - now.getTime();
      const maxTimeout = 2147483647;

      const sendNotification = () => {
        try {
          new Notification('Pengingat Menstruasi', {
            body: `Menstruasi kamu diperkirakan pada ${cycleData ? format(new Date(cycleData.nextPeriodDate), 'dd MMMM yyyy') : ''} 💖`,
            tag: 'herday-period-reminder',
          });
        } catch (e) {
          console.warn('Gagal menampilkan notifikasi restore', e);
        }
      };

      if (delay <= 0) {
        if (Notification.permission === 'granted') sendNotification();
        localStorage.removeItem(notifKey);
      } else if (delay <= maxTimeout) {
        if (Notification.permission === 'granted') {
          window.setTimeout(() => {
            sendNotification();
            localStorage.removeItem(notifKey);
          }, delay);
        }
      }
    } catch (e) {
      // ignore restore errors
    }
  }, [cycleData]);

  const handleSetReminder = () => {
    if (cycleData) {
      (async () => {
        const currentUser = storage.getCurrentUser();
        if (!currentUser) {
          toast({ title: 'Silakan login terlebih dahulu' });
          return;
        }

        if (!('Notification' in window)) {
          toast({ title: 'Browser tidak mendukung notifikasi', description: 'Fitur notifikasi tidak tersedia di perangkat ini.' });
          return;
        }

        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          toast({ title: 'Izin notifikasi ditolak', description: 'Pengingat tidak dapat diaktifkan tanpa izin.' });
          return;
        }

        const reminder = new Date(cycleData.reminderDate);
        const now = new Date();
        const delay = reminder.getTime() - now.getTime();
        const maxTimeout = 2147483647;

        const sendNotification = () => {
          try {
            new Notification('Pengingat Menstruasi', {
              body: `Menstruasi kamu diperkirakan pada ${format(new Date(cycleData.nextPeriodDate), 'dd MMMM yyyy')} 💖`,
              tag: 'herday-period-reminder',
            });
          } catch (e) {
            console.warn('Gagal menampilkan notifikasi', e);
          }
        };

        if (delay <= 0) {
          sendNotification();
          toast({ title: 'Notifikasi dikirim', description: 'Kami telah mengirim pengingat sekarang.' });
        } else if (delay <= maxTimeout) {
          window.setTimeout(() => {
            sendNotification();
            const notifKey = `herday_notification_${currentUser.id}`;
            localStorage.removeItem(notifKey);
          }, delay);

          const notifKey = `herday_notification_${currentUser.id}`;
          localStorage.setItem(notifKey, JSON.stringify({ reminderDate: cycleData.reminderDate }));
          toast({ title: 'Pengingat dijadwalkan', description: 'Kami akan mengingatkan Anda pada tanggal pengingat.' });
        } else {
          const notifKey = `herday_notification_${currentUser.id}`;
          localStorage.setItem(notifKey, JSON.stringify({ reminderDate: cycleData.reminderDate }));
          toast({ title: 'Pengingat disimpan', description: 'Pengingat akan diaktifkan saat Anda membuka aplikasi mendekati tanggal reminder.' });
        }
      })();
    }
  };

  const handleTestNotification = async () => {
    if (!('Notification' in window)) {
      toast({ title: 'Tidak mendukung', description: 'Browser kamu tidak mendukung notifikasi.' });
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      toast({ title: 'Izin notifikasi ditolak', description: 'Berikan izin notifikasi untuk mencoba.' });
      return;
    }

    try {
      new Notification('Test Notifikasi LUNA', { body: 'Ini notifikasi uji coba dari HerDay 💖' });
      toast({ title: 'Notifikasi terkirim', description: 'Cek notifikasi sistem kamu.' });
    } catch (e) {
      console.warn('Gagal kirim test notification', e);
      toast({ title: 'Gagal mengirim notifikasi', description: 'Coba lagi atau cek pengaturan browser.' });
    }
  };

  const handleReady = () => {
    setShowReadyMessage(true);
    setTimeout(() => setShowReadyMessage(false), 3000);
  };

  return (
    <Card className="p-6 max-w-md mx-auto bg-gradient-to-br from-pink-50 to-purple-50">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-pink-500" />
        <h2 className="text-lg font-semibold text-pink-700">Cycle Forecast Reminder</h2>
      </div>

      {!cycleData && (
        <Alert className="bg-purple-100 border-purple-200">
          <AlertDescription>
            💜 Catat menstruasi terlebih dahulu untuk melihat prediksi dan pengingat otomatis.
          </AlertDescription>
        </Alert>
      )}

      {cycleData && (
        <Alert className="mb-4 bg-pink-100 border-pink-200">
          <AlertDescription>
            Menstruasi kamu diperkirakan {' '}
            {new Date(cycleData.nextPeriodDate) > new Date() ? 'datang' : 'telah lewat'} {' '}
            {Math.abs(Math.floor((new Date(cycleData.nextPeriodDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))} hari 
            {new Date(cycleData.nextPeriodDate) > new Date() ? ' lagi' : ' yang lalu'} 💖
          </AlertDescription>
        </Alert>
      )}

      {cycleData && (
        <div className="mt-6 space-y-4 transition-all duration-300 opacity-100">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">Progress Siklus Saat Ini:</p>
            <Progress value={cycleProgress} className="h-2 bg-pink-100">
              <div className="h-full bg-pink-500 transition-all duration-300" 
                   style={{ width: `${cycleProgress}%` }} />
            </Progress>
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-pink-700">Perkiraan Tanggal:</h3>
            <p className="text-sm">🗓️ {cycleData && format(new Date(cycleData.nextPeriodDate), 'dd MMMM yyyy')}</p>
            <p className="text-sm">⏰ Pengingat: {cycleData && format(new Date(cycleData.reminderDate), 'dd MMMM yyyy')}</p>
            {predictionSource && (
              <p className="text-xs text-muted-foreground italic">{predictionSource}</p>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-medium text-pink-700">Tips Persiapan:</h3>
            <ul className="text-sm space-y-1">
              {preparationTips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={handleSetReminder}
              className="flex-1 bg-purple-500 hover:bg-purple-600"
            >
              Atur Pengingat
            </Button>
            <Button 
              onClick={handleReady}
              className="flex-1 bg-pink-500 hover:bg-pink-600"
            >
              Saya Sudah Siap
            </Button>
            <Button onClick={handleTestNotification} variant={undefined} size="icon" className="bg-[color:var(--herday-accent)] hover:brightness-95">
              <Bell className="w-4 h-4" />
            </Button>
          </div>

          {showReadyMessage && (
            <Alert className="bg-green-100 border-green-200">
              <AlertDescription>
                Kamu hebat! Tetap jaga kesehatan ya 💪✨
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </Card>
  );
}
