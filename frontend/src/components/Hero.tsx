import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Hero() {
  const customEase = [0.16, 1, 0.3, 1] as any;
  const [isReady, setIsReady] = useState(false);
  const navigate = useNavigate();
  const { isLoggedIn, isGuest, setShowLoginModal } = useAuth();
  const isAuthenticated = isLoggedIn || isGuest;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="relative flex flex-col items-center justify-start md:justify-center overflow-y-auto no-scrollbar bg-transparent text-center flex-grow h-full w-full pt-24 md:pt-0">
      
      {/* Wrapper for centered content */}
      <div className="flex flex-col items-center justify-center w-full z-10 md:absolute md:top-1/2 left-0 md:-translate-y-1/2 my-auto pb-10 md:pb-0">
        
        {/* Main Hero Text */}
        <div className="w-full relative z-10 flex flex-col items-center justify-center">
          
          {/* Top Text Line */}
          <div className="relative w-full flex justify-center mt-2">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isReady ? 1 : 0 }}
              transition={{ duration: 1.2, delay: 0.1, ease: customEase }}
              className="absolute bottom-[16px] w-[200vw] left-1/2 -translate-x-1/2 h-[1px] bg-gray-200 -z-10 origin-center"
            />
            
            <div className="flex bg-[#fafafa] px-4 sm:px-6 md:px-10 z-10">
              <motion.span
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: isReady ? 0 : -100, opacity: isReady ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.2, ease: customEase }}
                className="text-[54px] sm:text-[65px] md:text-[80px] text-[#111] font-bold tracking-tight leading-none font-['Clash_Display',sans-serif]"
              >
                Ge
              </motion.span>
              <motion.span
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: isReady ? 0 : 100, opacity: isReady ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.2, ease: customEase }}
                className="text-[54px] sm:text-[65px] md:text-[80px] text-[#111] font-bold tracking-tight leading-none font-['Clash_Display',sans-serif]"
              >
                rro
              </motion.span>
            </div>
          </div>

          {/* Bottom Text Line */}
          <div className="relative w-full flex justify-center mt-1">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: isReady ? 1 : 0 }}
              transition={{ duration: 1.2, delay: 0.2, ease: customEase }}
              className="absolute bottom-[10px] md:bottom-[12px] w-[200vw] left-1/2 -translate-x-1/2 h-[1px] bg-gray-200 -z-10 origin-center"
            />
            
            <div className="flex bg-[#fafafa] px-4 sm:px-6 md:px-10 z-10">
              <motion.span
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: isReady ? 0 : -100, opacity: isReady ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.3, ease: customEase }}
                className="text-[24px] sm:text-[37px] md:text-[42px] text-[#888] font-medium tracking-[0.05em] leading-tight font-['Inter','Noto_Sans_SC',sans-serif]"
              >
                AI赋能
              </motion.span>
              <motion.span
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: isReady ? 0 : 100, opacity: isReady ? 1 : 0 }}
                transition={{ duration: 1.2, delay: 0.3, ease: customEase }}
                className="text-[24px] sm:text-[37px] md:text-[42px] text-[#888] font-medium tracking-[0.05em] leading-tight font-['Inter','Noto_Sans_SC',sans-serif]"
              >
                德语学习
              </motion.span>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isReady ? 1 : 0, y: isReady ? 0 : 20 }}
          transition={{ duration: 0.8, delay: 0.6, ease: customEase }}
          className="mt-12"
        >
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => isAuthenticated ? navigate('/tasks') : setShowLoginModal(true)}
            className="group relative overflow-hidden flex items-center gap-3 bg-white border border-gray-200 hover:border-transparent active:border-transparent text-[#111] hover:text-white active:text-white px-8 py-3.5 rounded-full transition-colors duration-300 text-[15px] font-medium shadow-sm z-10 cursor-pointer"
          >
            {/* German Flag Background Stripes */}
            <div className="absolute top-0 left-0 w-[110%] h-[34%] bg-[#000000] -translate-x-[110%] group-hover:translate-x-0 group-active:translate-x-0 transition-transform duration-500 ease-out z-0" />
            <div className="absolute top-[33%] left-0 w-[110%] h-[34%] bg-[#DD0000] -translate-x-[110%] group-hover:translate-x-0 group-active:translate-x-0 transition-transform duration-500 delay-75 ease-out z-0" />
            <div className="absolute top-[66%] left-0 w-[110%] h-[35%] bg-[#FFCE00] -translate-x-[110%] group-hover:translate-x-0 group-active:translate-x-0 transition-transform duration-500 delay-150 ease-out z-0" />
            
            <span className={`w-2 h-2 rounded-full ${isAuthenticated ? 'bg-green-500' : 'bg-[#ff5c00]'} group-hover:bg-white group-active:bg-white transition-colors duration-300 relative z-10`} />
            <span className="relative z-10 drop-shadow-sm group-hover:drop-shadow-md group-active:drop-shadow-md">{isAuthenticated ? '继续开始学习' : '马上开始学习'}</span>
            <ArrowRight size={16} className="text-gray-400 group-hover:translate-x-1 group-active:translate-x-1 group-hover:text-white group-active:text-white transition-all duration-300 relative z-10 drop-shadow-sm group-hover:drop-shadow-md group-active:drop-shadow-md" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
