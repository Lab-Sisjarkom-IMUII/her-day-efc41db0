// Local storage utilities for HerDay
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  provider?: 'email' | 'google';
}

export interface PeriodEntry {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  flow: 'light' | 'medium' | 'heavy';
  symptoms: string[];
  mood: string;
  notes?: string;
}

const USERS_KEY = 'herday_users';
const CURRENT_USER_KEY = 'herday_current_user';
const PERIODS_KEY = 'herday_periods';

export const storage = {
  // User management
  getUsers(): User[] {
    const users = localStorage.getItem(USERS_KEY);
    return users ? JSON.parse(users) : [];
  },

  saveUser(user: User) {
    const users = this.getUsers();
    const existingIndex = users.findIndex(u => u.email === user.email);
    
    if (existingIndex >= 0) {
      users[existingIndex] = user;
    } else {
      users.push(user);
    }
    
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getCurrentUser(): User | null {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  },

  login(email: string, password: string): User | null {
    // Simple demo auth - in real app would verify password
    const users = this.getUsers();
    const user = users.find(u => u.email === email);
    
    if (user) {
      this.setCurrentUser(user);
      return user;
    }
    return null;
  },

  signup(email: string, password: string, name: string): User {
    const user: User = {
      id: crypto.randomUUID(),
      email,
      name,
      provider: 'email',
    };
    
    this.saveUser(user);
    this.setCurrentUser(user);
    return user;
  },

  // Google OAuth login
  loginWithGoogle(googleUser: { email: string; name: string; picture?: string }): User {
    const users = this.getUsers();
    let user = users.find(u => u.email === googleUser.email);
    
    if (!user) {
      user = {
        id: crypto.randomUUID(),
        email: googleUser.email,
        name: googleUser.name,
        avatar: googleUser.picture,
        provider: 'google',
      };
      this.saveUser(user);
    } else {
      // Update existing user with Google info
      user.avatar = googleUser.picture;
      user.provider = 'google';
      this.saveUser(user);
    }
    
    this.setCurrentUser(user);
    return user;
  },

  logout() {
    this.setCurrentUser(null);
  },

  // Period tracking
  getPeriods(userId: string): PeriodEntry[] {
    const periods = localStorage.getItem(PERIODS_KEY);
    const allPeriods: PeriodEntry[] = periods ? JSON.parse(periods) : [];
    return allPeriods.filter(p => p.userId === userId);
  },

  savePeriod(period: PeriodEntry) {
    const periods = localStorage.getItem(PERIODS_KEY);
    const allPeriods: PeriodEntry[] = periods ? JSON.parse(periods) : [];
    
    const existingIndex = allPeriods.findIndex(p => p.id === period.id);
    
    if (existingIndex >= 0) {
      allPeriods[existingIndex] = period;
    } else {
      allPeriods.push(period);
    }
    
    localStorage.setItem(PERIODS_KEY, JSON.stringify(allPeriods));
  },

  deletePeriod(periodId: string) {
    const periods = localStorage.getItem(PERIODS_KEY);
    const allPeriods: PeriodEntry[] = periods ? JSON.parse(periods) : [];
    const filtered = allPeriods.filter(p => p.id !== periodId);
    localStorage.setItem(PERIODS_KEY, JSON.stringify(filtered));
  },
};
