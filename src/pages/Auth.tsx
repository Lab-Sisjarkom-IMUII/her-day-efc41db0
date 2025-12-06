import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FloatingStars } from '@/components/Decorations';
import { storage } from '@/lib/storage';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';
import { signInWithGoogle, isGoogleOAuthConfigured, initializeGoogleAuth, renderGoogleButton } from '@/lib/googleAuth';
import { Chrome } from 'lucide-react';
import BackButton from '@/components/BackButton';

const emailSchema = z.string().email('Email tidak valid').max(255);
const passwordSchema = z.string().min(6, 'Password minimal 6 karakter').max(100);
const nameSchema = z.string().trim().min(1, 'Nama tidak boleh kosong').max(100);

const Auth = () => {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') || 'login';
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const googleButtonRef = useRef<HTMLDivElement>(null);

  // Initialize Google OAuth when component mounts
  useEffect(() => {
    initializeGoogleAuth();
  }, []);
  // Note: don't auto-render Google's button here. We'll use a controlled button
  // that calls signInWithGoogle to avoid automatic popups causing origin_mismatch.

  // Listen for Google login events dispatched from googleAuth (for rendered Google button cases)
  useEffect(() => {
    const handler = (e: Event) => {
      try {
        // CustomEvent with detail containing google user
        const ce = e as CustomEvent<{ email: string; name: string; picture?: string }>;
        const googleUser = ce.detail;
        if (!googleUser) return;

        const user = storage.loginWithGoogle(googleUser);
        toast({ title: 'Login berhasil! 🎉', description: `Selamat datang ${user.name}!` });
        navigate('/dashboard');
      } catch (err) {
        console.error('Error handling google-login event', err);
      }
    };

    window.addEventListener('herday:google-login', handler as EventListener);
    return () => window.removeEventListener('herday:google-login', handler as EventListener);
  }, [navigate, toast]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      emailSchema.parse(email);
      passwordSchema.parse(password);
      
      if (!isLogin) {
        nameSchema.parse(name);
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: 'Error',
          description: error.errors[0].message,
          variant: 'destructive',
        });
        return;
      }
    }

    if (isLogin) {
      const user = storage.login(email, password);
      if (user) {
        toast({
          title: 'Selamat datang kembali! 💕',
          description: `Halo ${user.name}!`,
        });
        navigate('/dashboard');
      } else {
        toast({
          title: 'Login gagal',
          description: 'Email tidak ditemukan. Silakan daftar terlebih dahulu.',
          variant: 'destructive',
        });
      }
    } else {
      const users = storage.getUsers();
      if (users.find(u => u.email === email)) {
        toast({
          title: 'Email sudah terdaftar',
          description: 'Silakan login dengan email ini.',
          variant: 'destructive',
        });
        return;
      }
      
      const user = storage.signup(email, password, name);
      toast({
        title: 'Akun berhasil dibuat! ✨',
        description: `Selamat datang ${user.name}!`,
      });
      navigate('/dashboard');
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      console.log('🚀 Starting Google login process...');
      
      toast({
        title: 'Membuka Google Login...',
        description: 'Popup Google login akan muncul sebentar lagi',
      });
      
      console.log('📞 Calling signInWithGoogle...');
      const googleUser = await signInWithGoogle();
      console.log('✅ Google user received:', googleUser);
      
      if (!googleUser) {
        throw new Error('No user data received from Google');
      }
      
      console.log('💾 Calling storage.loginWithGoogle...');
      const user = storage.loginWithGoogle(googleUser);
      console.log('✅ User saved to storage:', user);
      
      // Verify user is properly saved
      const currentUser = storage.getCurrentUser();
      console.log('🔍 Current user from storage:', currentUser);
      
      if (!currentUser) {
        throw new Error('User not properly saved to storage');
      }
      
      toast({
        title: 'Login berhasil! 🎉',
        description: `Selamat datang ${user.name}!`,
      });
      
      console.log('🏠 Navigating to dashboard...');
      
      // Add a small delay to ensure UI updates
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
      
    } catch (error) {
      console.error('❌ Google login error:', error);
      toast({
        title: 'Login gagal',
        description: error instanceof Error ? error.message : 'Gagal login dengan Google. Silakan coba lagi.',
        variant: 'destructive',
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden p-4">
      <FloatingStars />
      
      <div className="absolute top-4 left-4 z-20">
        <BackButton fallbackPath="/" />
      </div>
      
      <Card className="w-full max-w-md relative z-10">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl gradient-pink bg-clip-text text-transparent">
            {isLogin ? 'Masuk ke HerDay' : 'Daftar HerDay'}
          </CardTitle>
          <CardDescription>
            {isLogin 
              ? 'Selamat datang kembali! ✨' 
              : 'Mulai lacak siklus kamu dengan cara yang lucu! 💕'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama kamu"
                  required
                  maxLength={100}
                />
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                maxLength={255}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                required
                maxLength={100}
              />
            </div>

            <Button type="submit" className="w-full">
              {isLogin ? 'Masuk' : 'Daftar'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Atau
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading}
          >
            <Chrome className="mr-2 h-4 w-4" />
            {isGoogleLoading ? 'Loading...' : isGoogleOAuthConfigured() ? 'Lanjutkan dengan Google' : 'Lanjutkan dengan Google (Demo)'}
          </Button>

          {/* Mount point kept for compatibility, but we don't auto-render into it */}
          <div ref={googleButtonRef} className="mt-3 w-full" />
          
          {!isGoogleOAuthConfigured() && (
            <p className="text-xs text-muted-foreground text-center mt-2">
              ℹ️ Google OAuth menggunakan mode demo. Untuk production, konfigurasi VITE_GOOGLE_CLIENT_ID di file .env
            </p>
          )}

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-primary hover:underline"
            >
              {isLogin 
                ? 'Belum punya akun? Daftar di sini' 
                : 'Sudah punya akun? Masuk di sini'}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
