import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, User, PeriodEntry } from '@/lib/storage';
import { FloatingStars } from '@/components/Decorations';
import { Button } from '@/components/ui/button';
import { CycleForecastReminder } from '@/components/CycleForecastReminder';
import { Luna } from '@/components/Luna';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Plus, User as UserIcon, LogOut } from 'lucide-react';
import BackButton from '@/components/BackButton';
import { predictNextPeriod, getAverageCycleLength } from '@/lib/predictions';

const Dashboard = () => {
  const [user, setUser] = useState<User | null>(null);
  const [periods, setPeriods] = useState<PeriodEntry[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const currentUser = storage.getCurrentUser();
    if (!currentUser) {
      navigate('/auth?mode=login');
      return;
    }
    setUser(currentUser);
    setPeriods(storage.getPeriods(currentUser.id));
  }, [navigate]);

  const handleLogout = () => {
    storage.logout();
    navigate('/');
  };

  const nextPeriod = predictNextPeriod(periods);
  const avgCycle = getAverageCycleLength(periods);

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    }).format(date);
  };

  const daysUntilNext = nextPeriod 
    ? Math.ceil((nextPeriod.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  if (!user) return null;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingStars />
      
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold gradient-pink bg-clip-text text-transparent">
              HerDay
            </h1>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
                <UserIcon className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          <BackButton fallbackPath="/" className="mb-4" />
          
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Halo, {user.name}! 💕</h2>
            <p className="text-muted-foreground">Selamat datang di dashboard kamu</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Menstruasi Berikutnya
                </CardTitle>
              </CardHeader>
              <CardContent>
                {nextPeriod ? (
                  <>
                    <div className="text-2xl font-bold text-primary">
                      {daysUntilNext !== null && daysUntilNext > 0 
                        ? `${daysUntilNext} hari lagi` 
                        : 'Hari ini'}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {formatDate(nextPeriod)}
                    </div>
                  </>
                ) : (
                  <div className="text-muted-foreground">
                    Belum ada data
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Rata-rata Siklus
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {avgCycle} hari
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Berdasarkan catatan kamu
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Catatan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {periods.length}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  Periode tercatat
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Buttons */}
          <div className="grid md:grid-cols-2 gap-4">
            <Button 
              size="lg" 
              className="h-24 text-lg"
              onClick={() => navigate('/add-period')}
            >
              <Plus className="w-6 h-6 mr-2" />
              Catat Menstruasi Baru
            </Button>

            <Button 
              size="lg" 
              variant="secondary" 
              className="h-24 text-lg"
              onClick={() => navigate('/calendar')}
            >
              <Calendar className="w-6 h-6 mr-2" />
              Lihat Kalender
            </Button>
          </div>

          {/* Cycle Forecast */}
          <div className="mt-8">
            <CycleForecastReminder />
          </div>

          {/* LUNA Chat Assistant */}
          <Luna />

          {/* Recent Entries */}
          {periods.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4">Catatan Terakhir</h3>
              <div className="space-y-4">
                {periods
                  .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                  .slice(0, 5)
                  .map((period) => (
                    <Card key={period.id}>
                      <CardContent className="py-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold">
                              {formatDate(new Date(period.startDate))}
                              {period.endDate && ` - ${formatDate(new Date(period.endDate))}`}
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              Flow: {period.flow} • Mood: {period.mood}
                            </div>
                            {period.symptoms.length > 0 && (
                              <div className="text-sm text-muted-foreground mt-1">
                                Gejala: {period.symptoms.join(', ')}
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
