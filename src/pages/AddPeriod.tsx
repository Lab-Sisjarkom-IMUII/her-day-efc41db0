import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { FloatingStars } from '@/components/Decorations';
import { storage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';
import BackButton from '@/components/BackButton';

const SYMPTOMS = [
  'Kram perut',
  'Sakit kepala',
  'Nyeri punggung',
  'Mual',
  'Kembung',
  'Jerawat',
  'Mood swing',
  'Lelah',
];

const MOODS = ['Senang', 'Biasa aja', 'Sedih', 'Kesal', 'Cemas', 'Energik'];

const AddPeriod = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [mood, setMood] = useState('Biasa aja');
  const [notes, setNotes] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSymptomToggle = (symptom: string) => {
    setSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const user = storage.getCurrentUser();
    if (!user) {
      navigate('/auth?mode=login');
      return;
    }

    if (!startDate) {
      toast({
        title: 'Error',
        description: 'Tanggal mulai harus diisi',
        variant: 'destructive',
      });
      return;
    }

    if (endDate && new Date(endDate) < new Date(startDate)) {
      toast({
        title: 'Error',
        description: 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai',
        variant: 'destructive',
      });
      return;
    }

    storage.savePeriod({
      id: crypto.randomUUID(),
      userId: user.id,
      startDate,
      endDate: endDate || undefined,
      flow,
      symptoms,
      mood,
      notes: notes.trim() || undefined,
    });

    toast({
      title: 'Berhasil! ✨',
      description: 'Catatan menstruasi berhasil disimpan',
    });

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingStars />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-2xl">
        <BackButton fallbackPath="/dashboard" className="mb-4" />

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Catat Menstruasi Baru 💕</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="startDate">Tanggal Mulai *</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate">Tanggal Selesai (opsional)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="flow">Intensitas Flow</Label>
                <Select value={flow} onValueChange={(v) => setFlow(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Ringan</SelectItem>
                    <SelectItem value="medium">Sedang</SelectItem>
                    <SelectItem value="heavy">Berat</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mood">Mood</Label>
                <Select value={mood} onValueChange={setMood}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MOODS.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Gejala yang Dialami</Label>
                <div className="grid grid-cols-2 gap-3">
                  {SYMPTOMS.map((symptom) => (
                    <div key={symptom} className="flex items-center space-x-2">
                      <Checkbox
                        id={symptom}
                        checked={symptoms.includes(symptom)}
                        onCheckedChange={() => handleSymptomToggle(symptom)}
                      />
                      <label
                        htmlFor={symptom}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                      >
                        {symptom}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Catatan Tambahan (opsional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tulis catatan lainnya di sini..."
                  maxLength={500}
                  rows={4}
                />
              </div>

              <Button type="submit" className="w-full" size="lg">
                Simpan Catatan
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddPeriod;
