
import React, { useEffect, useRef } from "react";

const HeroIllustration = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Animation frames for the floating effect
    let animationFrameId: number;
    let startTime = Date.now();
    
    const animate = () => {
      if (!containerRef.current) return;
      
      const elapsedTime = (Date.now() - startTime) / 1000;
      const rotateY = Math.sin(elapsedTime * 0.5) * 5; // gentle rotation
      const rotateX = Math.cos(elapsedTime * 0.3) * 3; // slight tilt
      const translateY = Math.sin(elapsedTime * 0.8) * 8; // floating up/down
      
      containerRef.current.style.transform = `rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateY(${translateY}px)`;
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="w-full h-full flex items-center justify-center perspective-800 transition-transform duration-300"
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Main webpage frame */}
      <div className="relative glass-card w-[320px] h-[240px] rounded-lg shadow-neon border border-white/20 transform-gpu rotate-y-10 rotate-x-5">
        {/* Header bar */}
        <div className="absolute top-0 left-0 right-0 h-8 flex items-center px-3 border-b border-white/10">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/70"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/70"></div>
          </div>
          <div className="h-4 bg-white/20 rounded-full w-40 mx-auto"></div>
        </div>
        
        {/* Content area */}
        <div className="pt-10 px-4 pb-4">
          {/* Page title */}
          <div className="h-5 bg-webanalyzer-purple-light/50 rounded-md w-3/4 mb-4"></div>
          
          {/* Content blocks */}
          <div className="space-y-3">
            <div className="h-3 bg-white/20 rounded-md w-full"></div>
            <div className="h-3 bg-white/20 rounded-md w-5/6"></div>
            <div className="h-3 bg-white/20 rounded-md w-4/6"></div>
          </div>
          
          {/* Image placeholder */}
          <div className="h-20 bg-gradient-to-r from-webanalyzer-purple-dark/30 to-webanalyzer-purple-light/30 rounded-md w-full my-4"></div>
          
          {/* More content */}
          <div className="space-y-2">
            <div className="h-2.5 bg-white/20 rounded-md w-full"></div>
            <div className="h-2.5 bg-white/20 rounded-md w-5/6"></div>
          </div>
        </div>
        
        {/* Scanning overlay effect */}
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          <div className="h-full w-8 bg-webanalyzer-purple-light/20 blur-md animate-scan transform -skew-x-6 translate-x-full"></div>
        </div>
        
        {/* Analysis data points */}
        <div className="absolute -right-16 top-10">
          <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
          <div className="w-32 h-px bg-webanalyzer-purple-light/50 -ml-32 -mt-1.5"></div>
          <div className="text-xs text-webanalyzer-purple-light ml-2">SEO Score</div>
          <div className="text-white text-xs font-bold ml-2">87/100</div>
        </div>
        
        <div className="absolute -left-16 top-1/3">
          <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
          <div className="w-32 h-px bg-webanalyzer-purple-light/50 ml-3 -mt-1.5"></div>
          <div className="text-xs text-webanalyzer-purple-light -ml-20">Content Quality</div>
          <div className="text-white text-xs font-bold -ml-20">High</div>
        </div>
        
        <div className="absolute -right-20 bottom-10">
          <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
          <div className="w-32 h-px bg-webanalyzer-purple-light/50 -ml-32 -mt-1.5"></div>
          <div className="text-xs text-webanalyzer-purple-light ml-2">Readability</div>
          <div className="text-white text-xs font-bold ml-2">A+</div>
        </div>
      </div>
      
      {/* Background elements - orbiting circles */}
      <div className="absolute inset-0 flex items-center justify-center z-0 opacity-70">
        <div className="w-[400px] h-[400px] rounded-full border border-webanalyzer-purple-light/20 animate-spin-slow"></div>
        <div className="absolute w-[280px] h-[280px] rounded-full border border-webanalyzer-purple-light/15 animate-spin-slow" style={{ animationDuration: '15s' }}></div>
        <div className="absolute w-[500px] h-[500px] rounded-full border border-webanalyzer-purple-light/10 animate-spin-slow" style={{ animationDuration: '25s' }}></div>
      </div>
    </div>
  );
};

export default HeroIllustration;
