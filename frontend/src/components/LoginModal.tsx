import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { X } from 'lucide-react';

export default function LoginModal() {
  const { loginWithEmail, registerWithEmail, showLoginModal, setShowLoginModal } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password);
      }
    } catch (err: any) {
      setError(err.message || '操作失败，请重试');
    }
  };

  return (
    <AnimatePresence>
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 font-['Noto_Sans_SC',sans-serif]">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLoginModal(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm cursor-pointer"
          />
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="bg-white border border-gray-200 rounded-[24px] p-8 w-full max-w-[360px] shadow-2xl relative overflow-hidden z-10"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-gray-50 rounded-full opacity-50 pointer-events-none" />
            
            <button 
              onClick={() => setShowLoginModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center mt-2 mb-6 text-center relative z-10">
              <h1 className="text-xl font-bold text-gray-900 mb-1.5">{isLogin ? '登录' : '注册账号'}</h1>
              <p className="text-gray-500 text-[13px] leading-relaxed">
                {isLogin ? '登录以继续你的德语学习之旅' : '创建新账号开启德语学习之旅'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs">
                  {error}
                </div>
              )}
              
              <div>
                <label className="block text-[13px] font-medium text-gray-700 mb-1.5">邮箱地址</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@example.com"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all bg-gray-50/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-gray-700 mb-1.5">密码</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all bg-gray-50/50 text-sm"
                />
              </div>
              
              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full bg-black text-white py-3 rounded-full font-medium hover:bg-gray-800 transition-all flex items-center justify-center text-[15px] cursor-pointer shadow-sm"
                >
                  {isLogin ? '登录' : '注册'}
                </button>
              </div>
            </form>

            <div className="flex flex-col gap-2 text-center mt-6 text-[13px] relative z-10">
              <div className="text-gray-500">
                {isLogin ? '没有账号？' : '已有账号？'}
                <button 
                  type="button" 
                  onClick={() => setIsLogin(!isLogin)}
                  className="ml-1 text-black font-medium hover:underline cursor-pointer"
                >
                  {isLogin ? '点击注册' : '点击登录'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}