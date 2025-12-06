import { Button } from '@/components/ui/button';
import { FloatingStars } from '@/components/Decorations';
import { Heart, Calendar, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden">
      <FloatingStars />
      
      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-4 gradient-pink bg-clip-text text-transparent">
            HerDay
          </h1>
          <p className="text-2xl text-muted-foreground mb-8">
            Pelacak menstruasi yang lucu & nyaman ✨
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => navigate('/auth?mode=login')} className="px-8">
              Masuk
            </Button>
            <Button size="lg" variant="secondary" onClick={() => navigate('/auth?mode=signup')} className="px-8">
              Daftar Gratis
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-card p-8 rounded-2xl shadow-lg border border-border text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
              <Calendar className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Kalender Cantik</h3>
            <p className="text-muted-foreground">
              Lihat siklus kamu dengan kalender bergaya pink & bintang
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl shadow-lg border border-border text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Prediksi Akurat</h3>
            <p className="text-muted-foreground">
              Ketahui kapan menstruasi berikutnya dengan prediksi pintar
            </p>
          </div>

          <div className="bg-card p-8 rounded-2xl shadow-lg border border-border text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Lacak Mood</h3>
            <p className="text-muted-foreground">
              Catat mood dan gejala untuk memahami tubuh kamu lebih baik
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
