import { Moon, Star } from 'lucide-react';

export const FloatingStars = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <Star className="absolute top-10 left-[10%] text-accent w-6 h-6 star-float opacity-60" style={{ animationDelay: '0s' }} />
      <Star className="absolute top-20 right-[15%] text-accent w-4 h-4 star-float opacity-40" style={{ animationDelay: '1s' }} />
      <Star className="absolute top-[30%] left-[20%] text-accent w-5 h-5 star-float opacity-50" style={{ animationDelay: '2s' }} />
      <Star className="absolute top-[60%] right-[25%] text-accent w-4 h-4 star-float opacity-60" style={{ animationDelay: '1.5s' }} />
      <Star className="absolute bottom-20 left-[30%] text-accent w-6 h-6 star-float opacity-40" style={{ animationDelay: '0.5s' }} />
      <Moon className="absolute top-[15%] right-[10%] text-primary w-16 h-16 moon-glow opacity-20" />
    </div>
  );
};
