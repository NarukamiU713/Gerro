import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, LogOut, LayoutDashboard, BookOpen, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const navigate = useNavigate();
  const { isLoggedIn, isGuest, logout, setShowLoginModal, user } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const isAuthenticated = isLoggedIn || isGuest;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4">
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex items-center justify-between md:justify-center h-10 md:gap-8 bg-white/80 backdrop-blur-md border border-gray-200 rounded-full pl-4 pr-1.5 min-w-[280px] md:min-w-0 relative"
      >
        {/* Logo */}
        <div className="flex items-center pr-0 pl-1 cursor-pointer" onClick={() => navigate('/')}>
           <img src="/logo.png?v=2" alt="Gerro Logo" className="h-[20px] w-auto object-contain" referrerPolicy="no-referrer" />
        </div>

        {/* Links */}
        <div className="hidden lg:flex items-center gap-8 text-[13px] font-medium text-gray-500">
          <a href="#" onClick={(e) => { e.preventDefault(); if (isAuthenticated) navigate('/dashboard'); else setShowLoginModal(true); }} className="hover:text-black transition-colors flex items-center gap-1">
            <LayoutDashboard size={14} /> 学习面板
          </a>
          <a href="#" onClick={(e) => { e.preventDefault(); if (isAuthenticated) navigate('/tasks'); else setShowLoginModal(true); }} className="hover:text-black transition-colors flex items-center gap-1">
            <BookOpen size={14} /> 练习
          </a>
        </div>

        {/* Auth Button */}
        {!isAuthenticated ? (
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowLoginModal(true)}
            className="flex items-center gap-1.5 bg-[#1c1c1c] hover:bg-black text-white px-3.5 py-1.5 rounded-full transition-all text-[13px] font-medium cursor-pointer"
          >
            <span>登录 / 注册</span>
            <Sparkles size={12} className="text-yellow-400" />
          </motion.button>
        ) : (
          <div className="relative" ref={dropdownRef}>
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center justify-center w-7 h-7 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-all cursor-pointer"
            >
              <User size={14} />
            </motion.button>

            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden font-['Noto_Sans_SC',sans-serif] z-50"
                >
                  <div className="px-4 py-3 border-b border-gray-50">
                    <p className="text-[13px] font-bold text-gray-800 truncate">{user?.email || (isGuest ? '访客模式' : '')}</p>
                  </div>
                  <div className="p-2">
                    <button 
                      onClick={() => { setShowDropdown(false); navigate('/dashboard'); }}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <LayoutDashboard size={16} className="text-gray-400" /> 学习面板
                    </button>
                    <button 
                      onClick={() => { setShowDropdown(false); navigate('/tasks'); }}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer text-left"
                    >
                      <BookOpen size={16} className="text-gray-400" /> 练习
                    </button>
                    <div className="h-px bg-gray-100 my-1 mx-2" />
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer text-left font-medium"
                    >
                      <LogOut size={16} className="text-red-400" /> 退出登录
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.nav>
    </div>
  );
}