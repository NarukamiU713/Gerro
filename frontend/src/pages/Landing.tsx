import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Features from '../components/Features';
import Footer from '../components/Footer';

export default function Landing() {
  const [currentSection, setCurrentSection] = useState(0);
  const isScrolling = useRef(false);

  useEffect(() => {
    let touchStartY = 0;
    let touchEndY = 0;
    let hasMoved = false;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      hasMoved = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      touchEndY = e.touches[0].clientY;
      hasMoved = true;
      // Prevent default scrolling on mobile when swiping between sections
      // unless we are inside a scrollable container
      const target = e.target as HTMLElement;
      const isScrollable = target.closest('.overflow-y-auto');
      if (!isScrollable) {
         e.preventDefault();
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isScrolling.current || !hasMoved) return;
      
      const swipeDistance = touchStartY - touchEndY;
      const minSwipeDistance = 50; // minimum distance to trigger a swipe
      
      const target = e.target as HTMLElement;
      const scrollable = target.closest('.overflow-y-auto');
      
      let canSwipeUp = true;
      let canSwipeDown = true;
      
      if (scrollable) {
        // If they are swiping inside a scrollable area, check if they are at the boundaries
        const atTop = scrollable.scrollTop <= 0;
        const atBottom = Math.abs(scrollable.scrollHeight - scrollable.clientHeight - scrollable.scrollTop) < 1;
        
        // If swiping down (to go to previous section), must be at top
        if (swipeDistance < -minSwipeDistance && !atTop) canSwipeDown = false;
        // If swiping up (to go to next section), must be at bottom
        if (swipeDistance > minSwipeDistance && !atBottom) canSwipeUp = false;
      }

      if (swipeDistance > minSwipeDistance && currentSection < 2 && canSwipeUp) {
        // Swiped up -> next section
        isScrolling.current = true;
        setCurrentSection(prev => prev + 1);
        setTimeout(() => { isScrolling.current = false; }, 1000);
      } else if (swipeDistance < -minSwipeDistance && currentSection > 0 && canSwipeDown) {
        // Swiped down -> previous section
        isScrolling.current = true;
        setCurrentSection(prev => prev - 1);
        setTimeout(() => { isScrolling.current = false; }, 1000);
      }
      
      // Reset values
      touchStartY = 0;
      touchEndY = 0;
    };
    
    const handleWheel = (e: WheelEvent) => {
      if (isScrolling.current) return;

      const direction = e.deltaY > 0 ? 1 : -1;
      
      if (direction === 1 && currentSection < 2) {
        isScrolling.current = true;
        setCurrentSection(prev => prev + 1);
        setTimeout(() => { isScrolling.current = false; }, 1000);
      } else if (direction === -1 && currentSection > 0) {
        isScrolling.current = true;
        setCurrentSection(prev => prev - 1);
        setTimeout(() => { isScrolling.current = false; }, 1000);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentSection]);

  const sections = [
    <Hero key="hero" />,
    <Features key="features" />,
    <Footer key="footer" />
  ];

  return (
    <div className="h-screen w-full bg-[#fafafa] flex flex-col relative font-['Noto_Sans_SC',sans-serif] overflow-hidden">
      <Navbar />
      
      <main className="flex-grow flex flex-col relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="w-full h-full absolute inset-0 flex flex-col items-center justify-center"
          >
            {sections[currentSection]}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
