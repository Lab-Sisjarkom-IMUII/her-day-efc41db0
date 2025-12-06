import { useState, useEffect, useRef } from 'react';
import { Moon, Send, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'luna';
  timestamp: number;
}

interface CycleData {
  nextPeriodDate: string;
  reminderDate: string;
}

const LUNA_RESPONSES = {
  PAIN: [
    '💜 Untuk mengurangi nyeri haid, kamu bisa mencoba:\n- Kompres hangat di perut\n- Istirahat yang cukup\n- Olahraga ringan seperti jalan kaki\n- Minum teh jahe atau chamomile',
    '🌸 Nyeri haid memang tidak nyaman ya. Jangan lupa:\n- Hindari makanan yang terlalu dingin\n- Lakukan gerakan yoga ringan\n- Pijat lembut area perut',
  ],
  LATE: [
    '💫 Telat haid bisa disebabkan berbagai faktor:\n- Perubahan hormon\n- Stres\n- Perubahan pola makan/tidur\nCoba relaksasi dan jaga pola hidup sehat ya!',
    '🌙 Jangan khawatir dulu. Tips untukmu:\n- Kurangi stres dengan meditasi\n- Jaga pola makan teratur\n- Istirahat yang cukup',
  ],
  PMS: [
    '🌺 Untuk mengatasi PMS:\n- Konsumsi makanan bergizi\n- Hindari kafein berlebih\n- Tidur yang cukup\n- Lakukan aktivitas yang menyenangkan',
    '✨ PMS memang bisa memengaruhi mood. Saranku:\n- Konsumsi sayur dan buah\n- Olahraga ringan\n- Ekspresikan perasaan dalam jurnal',
  ],
  DEFAULT: [
    '💖 Aku di sini untuk mendukungmu! Ada yang bisa aku bantu?',
    '🌸 Ceritakan lebih detail, aku akan berusaha membantumu!',
    '✨ Bagaimana perasaanmu hari ini? Aku siap mendengarkan.',
  ],
  RANDOM_TIPS: [
    '💧 Minum air hangat bisa bantu redakan nyeri perut ya.',
    '🫂 Jangan lupa peluk diri sendiri hari ini!',
    '🍎 Buah-buahan segar bagus untuk menjaga kesehatan selama siklus.',
    '🧘‍♀️ Coba meditasi 5 menit untuk menenangkan pikiran.',
    '💪 Kamu kuat dan hebat! Tetap semangat ya!',
  ],
};

export function Luna() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [interactionCount, setInteractionCount] = useState(0);

  useEffect(() => {
    // Load chat history from localStorage
    const savedMessages = localStorage.getItem('lunaChat');
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    } else {
      // Initial greeting
      handleLunaResponse('Hai! Aku LUNA, asisten kesehatan menstruasimu. Ada yang bisa aku bantu? 🌙');
    }

    // Check for upcoming period
    checkPeriodReminder();
  }, []);

  useEffect(() => {
    // Save chat history to localStorage
    localStorage.setItem('lunaChat', JSON.stringify(messages));
    
    // Auto scroll to bottom
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const checkPeriodReminder = () => {
    const cycleData = localStorage.getItem('cycleData');
    if (cycleData) {
      const { reminderDate } = JSON.parse(cycleData) as CycleData;
      const today = new Date();
      const reminder = new Date(reminderDate);
      
      if (today >= reminder && today <= new Date(reminderDate)) {
        handleLunaResponse('Hai 🌸, haid kamu diperkirakan 2 hari lagi. Mau aku kasih tips biar lebih siap?');
      }
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    setInteractionCount(prev => prev + 1);

    // Simulate LUNA thinking
    setTimeout(() => {
      const response = generateResponse(input.toLowerCase());
      handleLunaResponse(response);
      setIsTyping(false);

      // Show random tip after every 3 interactions
      if (interactionCount > 0 && interactionCount % 3 === 0) {
        setTimeout(() => {
          const randomTip = LUNA_RESPONSES.RANDOM_TIPS[
            Math.floor(Math.random() * LUNA_RESPONSES.RANDOM_TIPS.length)
          ];
          handleLunaResponse(randomTip);
        }, 1000);
      }
    }, 1500);
  };

  const handleLunaResponse = (text: string) => {
    const lunaMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'luna',
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, lunaMessage]);
  };

  const generateResponse = (text: string): string => {
    if (text.includes('sakit') || text.includes('nyeri') || text.includes('kram')) {
      return LUNA_RESPONSES.PAIN[Math.floor(Math.random() * LUNA_RESPONSES.PAIN.length)];
    } else if (text.includes('telat') || text.includes('terlambat')) {
      return LUNA_RESPONSES.LATE[Math.floor(Math.random() * LUNA_RESPONSES.LATE.length)];
    } else if (text.includes('pms') || text.includes('mood') || text.includes('emosi')) {
      return LUNA_RESPONSES.PMS[Math.floor(Math.random() * LUNA_RESPONSES.PMS.length)];
    }
    return LUNA_RESPONSES.DEFAULT[Math.floor(Math.random() * LUNA_RESPONSES.DEFAULT.length)];
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 rounded-full p-4 bg-pink-500 hover:bg-pink-600 shadow-lg"
      >
        <Moon className="w-6 h-6" />
        <span className="ml-2">Tanya LUNA 🤖</span>
      </Button>

      {isOpen && (
        <Card className="fixed bottom-20 right-4 w-80 h-96 bg-white shadow-xl flex flex-col">
          <div className="p-4 bg-gradient-to-r from-pink-100 to-purple-100 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-pink-500" />
              <h3 className="font-medium">LUNA — Your Cycle Companion 🌙</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[80%] rounded-lg p-3",
                    message.sender === 'user'
                      ? "ml-auto bg-pink-500 text-white"
                      : "bg-gray-100 text-gray-800"
                  )}
                >
                  {message.text.split('\n').map((line, i) => (
                    <p key={i} className="whitespace-pre-wrap">
                      {line}
                    </p>
                  ))}
                </div>
              ))}
              {isTyping && (
                <div className="bg-gray-100 text-gray-800 max-w-[80%] rounded-lg p-3">
                  LUNA is typing...
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ketik pesanmu di sini..."
                className="flex-1"
              />
              <Button type="submit" size="icon" className="bg-pink-500 hover:bg-pink-600">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>
      )}
    </>
  );
}