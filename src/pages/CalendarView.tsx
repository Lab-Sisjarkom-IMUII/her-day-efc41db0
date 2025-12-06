import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, PeriodEntry, User } from '@/lib/storage';
import { FloatingStars } from '@/components/Decorations';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import BackButton from '@/components/BackButton';
import { predictNextPeriod } from '@/lib/predictions';

const CalendarView = () => {
  const [user, setUser] = useState<User | null>(null);
  const [periods, setPeriods] = useState<PeriodEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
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

  const getPeriodForDate = (date: Date) => {
    return periods.find(p => {
      const start = new Date(p.startDate);
      const end = p.endDate ? new Date(p.endDate) : start;
      
      const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const startOnly = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endOnly = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      
      return dateOnly >= startOnly && dateOnly <= endOnly;
    });
  };

  const nextPeriod = predictNextPeriod(periods);
  const isPredictedDate = (date: Date) => {
    if (!nextPeriod) return false;
    const predictedEnd = new Date(nextPeriod);
    predictedEnd.setDate(predictedEnd.getDate() + 5); // Assume 5 day period
    
    return date >= nextPeriod && date <= predictedEnd;
  };

  const selectedPeriod = selectedDate ? getPeriodForDate(selectedDate) : null;

  if (!user) return null;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingStars />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
        <BackButton fallbackPath="/dashboard" className="mb-4" />

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Kalender Menstruasi 📅</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border"
                modifiers={{
                  period: (date) => !!getPeriodForDate(date),
                  predicted: (date) => isPredictedDate(date),
                }}
                modifiersClassNames={{
                  period: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                  predicted: 'bg-secondary text-secondary-foreground',
                }}
              />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Legenda</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-primary"></div>
                  <span className="text-sm">Periode menstruasi</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-md bg-secondary"></div>
                  <span className="text-sm">Prediksi periode berikutnya</span>
                </div>
              </CardContent>
            </Card>

            {selectedPeriod && (
              <Card>
                <CardHeader>
                  <CardTitle>Detail Catatan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <span className="font-semibold">Tanggal: </span>
                    {new Date(selectedPeriod.startDate).toLocaleDateString('id-ID')}
                    {selectedPeriod.endDate && 
                      ` - ${new Date(selectedPeriod.endDate).toLocaleDateString('id-ID')}`}
                  </div>
                  <div>
                    <span className="font-semibold">Flow: </span>
                    {selectedPeriod.flow === 'light' ? 'Ringan' : 
                     selectedPeriod.flow === 'medium' ? 'Sedang' : 'Berat'}
                  </div>
                  <div>
                    <span className="font-semibold">Mood: </span>
                    {selectedPeriod.mood}
                  </div>
                  {selectedPeriod.symptoms.length > 0 && (
                    <div>
                      <span className="font-semibold">Gejala: </span>
                      {selectedPeriod.symptoms.join(', ')}
                    </div>
                  )}
                  {selectedPeriod.notes && (
                    <div>
                      <span className="font-semibold">Catatan: </span>
                      {selectedPeriod.notes}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {nextPeriod && (
              <Card>
                <CardHeader>
                  <CardTitle>Prediksi Berikutnya</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-lg">
                    {nextPeriod.toLocaleDateString('id-ID', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Berdasarkan rata-rata siklus kamu
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
