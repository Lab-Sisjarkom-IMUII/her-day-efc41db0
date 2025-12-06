import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage, User } from '@/lib/storage';
import { FloatingStars } from '@/components/Decorations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, LogOut, Check } from 'lucide-react';
import BackButton from '@/components/BackButton';
import { useToast } from '@/hooks/use-toast';
import { addDays, format } from 'date-fns';

const Profile = () => {
  const [user, setUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [cycleLength, setCycleLength] = useState<number | ''>(28);
  const [theme, setTheme] = useState<'pink' | 'lavender' | 'peach'>('pink');
  const navigate = useNavigate();
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);

  const applyTheme = (t: 'pink' | 'lavender' | 'peach') => {
    try {
      const root = document.documentElement;
      root.setAttribute('data-herday-theme', t);
      // set some CSS variables for instant preview (can be used in global css)
      let accent = '#FAD4DD';
      let soft = '#FCE8F0';
      if (t === 'lavender') {
        accent = '#D6C6F5';
        soft = '#F4EFFF';
      } else if (t === 'peach') {
        accent = '#FFD6C2';
        soft = '#FFF1EA';
      }
      root.style.setProperty('--herday-accent', accent);
      root.style.setProperty('--herday-soft', soft);
    } catch (e) {
      // ignore in SSR or test
    }
  };

  useEffect(() => {
    const currentUser = storage.getCurrentUser();
    if (!currentUser) {
      navigate('/auth?mode=login');
      return;
    }
    setUser(currentUser);
    setName(currentUser.name);
    // load profile preferences from localStorage
    try {
      const profileRaw = localStorage.getItem('herday_profile');
      if (profileRaw) {
        const profile = JSON.parse(profileRaw);
        if (profile.name) setName(profile.name);
        if (profile.age !== undefined) setAge(profile.age);
        if (profile.cycleLength) setCycleLength(profile.cycleLength);
        if (profile.theme) setTheme(profile.theme);
        applyTheme(profile.theme || 'pink');
      }
    } catch (e) {
      // ignore
    }
  }, [navigate]);

  const handleSave = () => {
    if (!user) return;
    // validation
    if (!name.trim()) {
      toast({ title: 'Nama wajib diisi', description: 'Silakan masukkan nama.' });
      return;
    }
    if (age === '' || Number.isNaN(Number(age)) || Number(age) <= 0) {
      toast({ title: 'Umur tidak valid', description: 'Masukkan umur yang benar.' });
      return;
    }
    if (cycleLength === '' || Number.isNaN(Number(cycleLength)) || Number(cycleLength) < 21 || Number(cycleLength) > 35) {
      toast({ title: 'Panjang siklus tidak valid', description: 'Isi dengan angka antara 21-35.' });
      return;
    }

    const updatedUser = { ...user, name: name.trim() };
    storage.saveUser(updatedUser);
    storage.setCurrentUser(updatedUser);
    setUser(updatedUser);

    // save profile/preferences to localStorage
    const profile = {
      name: name.trim(),
      age: Number(age),
      cycleLength: Number(cycleLength),
      theme,
    };
    localStorage.setItem('herday_profile', JSON.stringify(profile));

    // apply theme instantly
    applyTheme(theme);

    // Update cycleData if exists and cycleLength changed
    try {
      const cycleRaw = localStorage.getItem('cycleData');
      if (cycleRaw) {
        const cycle = JSON.parse(cycleRaw);
        if (Number(cycle.cycleLength) !== Number(cycleLength)) {
          // recalculate nextPeriodDate and reminderDate based on lastPeriodDate
          if (cycle.lastPeriodDate) {
            const last = new Date(cycle.lastPeriodDate);
            const next = addDays(last, Number(cycleLength));
            const reminder = addDays(next, -3);
            cycle.cycleLength = Number(cycleLength);
            cycle.nextPeriodDate = format(next, 'yyyy-MM-dd');
            cycle.reminderDate = format(reminder, 'yyyy-MM-dd');
            localStorage.setItem('cycleData', JSON.stringify(cycle));
          }
        }
      }
    } catch (e) {
      console.warn('Failed to update cycleData', e);
    }

    // friendly UX feedback
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);

    toast({
      title: 'Profil berhasil diperbarui ✨',
      description: 'Data kamu sudah di-update ya 💕',
    });
  };

  const handleLogout = () => {
    storage.logout();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingStars />
      
      <div className="relative z-10 container mx-auto px-4 py-8 max-w-2xl">
        <BackButton fallbackPath="/dashboard" className="mb-4" />

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Profil Saya 👤</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="name">Nama</Label>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <ArrowLeft className="w-4 h-4 opacity-0" />
                </div>
              </div>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="Contoh: Siti"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="age">Umur</Label>
                <Input
                  id="age"
                  type="number"
                  min={1}
                  value={age === '' ? '' : String(age)}
                  onChange={(e) => setAge(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Contoh: 25"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cycleLength">Panjang Siklus (hari)</Label>
                <Input
                  id="cycleLength"
                  type="number"
                  min={21}
                  max={35}
                  value={cycleLength === '' ? '' : String(cycleLength)}
                  onChange={(e) => setCycleLength(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="Contoh: 28 hari"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Preferensi Tampilan</Label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2">
                  <input type="radio" name="theme" checked={theme === 'pink'} onChange={() => setTheme('pink')} />
                  <span className="ml-1">Pastel Pink</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="theme" checked={theme === 'lavender'} onChange={() => setTheme('lavender')} />
                  <span className="ml-1">Ungu Muda</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name="theme" checked={theme === 'peach'} onChange={() => setTheme('peach')} />
                  <span className="ml-1">Peach</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={user.email}
                disabled
                className="bg-muted"
              />
              <p className="text-sm text-muted-foreground">
                Email tidak dapat diubah
              </p>
            </div>

            <div className="space-y-2">
              <Label>ID Pengguna</Label>
              <Input
                value={user.id}
                disabled
                className="bg-muted text-xs"
              />
            </div>

            <div className="flex items-center gap-3">
              <Button onClick={handleSave} className="flex-1">
                Simpan Perubahan
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleLogout}
                className="flex-1"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Keluar
              </Button>
              {saved && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Check className="w-4 h-4" />
                  <span>Terupdate</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Tentang Data Kamu</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>
              ✨ Semua data kamu disimpan secara lokal di browser kamu sendiri.
            </p>
            <p>
              🔒 Data tidak dikirim ke server manapun, menjaga privasi kamu sepenuhnya.
            </p>
            <p>
              ⚠️ Jika kamu menghapus data browser atau menggunakan mode incognito, data akan hilang.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
