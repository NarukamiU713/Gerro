import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// 后端返回的用户结构（与 backend /api/auth/login 对齐）
export interface GerroUser {
  id: number;
  email: string;
  role: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  user: GerroUser | null;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  getToken: () => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'gerro_token';
const USER_KEY = 'gerro_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<GerroUser | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // 启动时从 localStorage 恢复登录态
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const userStr = localStorage.getItem(USER_KEY);
    if (token && userStr) {
      try {
        const u: GerroUser = JSON.parse(userStr);
        setUser(u);
        setIsLoggedIn(true);
        setIsGuest(false);
        setIsAdmin(u.role === 'admin');
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } else {
      const storedGuest = localStorage.getItem('isGuest');
      if (storedGuest === 'true') {
        setIsGuest(true);
      }
    }
  }, []);

  // 邮箱密码登录（走后端 JWT）
  const loginWithEmail = async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '登录失败');

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    localStorage.removeItem('isGuest');
    setUser(data.user);
    setIsLoggedIn(true);
    setIsGuest(false);
    setIsAdmin(data.user.role === 'admin');
    setShowLoginModal(false);
  };

  // 邮箱密码注册
  const registerWithEmail = async (email: string, password: string) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '注册失败');

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    localStorage.removeItem('isGuest');
    setUser(data.user);
    setIsLoggedIn(true);
    setIsGuest(false);
    setIsAdmin(data.user.role === 'admin');
    setShowLoginModal(false);
  };

  const loginAsGuest = () => {
    setIsGuest(true);
    setIsLoggedIn(false);
    setIsAdmin(false);
    localStorage.setItem('isGuest', 'true');
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('isGuest');
    setUser(null);
    setIsLoggedIn(false);
    setIsGuest(false);
    setIsAdmin(false);
  };

  // 供 fetch 请求取 token
  const getToken = () => localStorage.getItem(TOKEN_KEY);

  return (
    <AuthContext.Provider value={{
      isLoggedIn, isGuest, isAdmin, user,
      loginWithEmail, registerWithEmail, loginAsGuest, logout,
      showLoginModal, setShowLoginModal, getToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}