
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const FeaturesHero = () => {
  return (
    <section className="relative py-20 overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-hero bg-[length:200%_200%] animate-gradient-shift -z-10"></div>
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-webanalyzer-purple-dark/20 blur-3xl -z-5"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-webanalyzer-purple-dark/30 blur-3xl -z-5"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGZpbGw9IiMyMDIwMjAiIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNNTkuNSA1OS41di01OUguNXY1OSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9nPjwvc3ZnPg==')] opacity-10 -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <div className="text-center max-w-4xl mx-auto">
          <motion.h1 
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/80"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Powerful Web Content Analysis Tools
          </motion.h1>
          
          <motion.p 
            className="text-lg md:text-xl text-white/80 mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Gain unprecedented insights into your web content with our AI-powered analysis platform. 
            Optimize your digital presence, understand your audience, and outperform competitors with 
            actionable data and intelligent recommendations.
          </motion.p>
          
          <motion.div
            className="flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link to="/analyze">
              <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-neon group">
                Start Analyzing Free
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 text-lg px-8 py-6">
              Schedule a Demo
            </Button>
          </motion.div>
          
          {/* Animated Feature Visualization */}
          <motion.div 
            className="mt-16 relative h-64 md:h-80 glass-card max-w-3xl mx-auto overflow-hidden"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {/* Animated visualization showing analysis in action */}
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-webanalyzer-blue-medium/90 to-webanalyzer-blue-dark/90">
              {/* Website mockup to be scanned */}
              <div className="w-full h-full absolute flex flex-col">
                {/* Website header */}
                <div className="h-10 w-full border-b border-white/10 flex items-center px-4">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/70"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/70"></div>
                  </div>
                  <div className="h-4 w-40 bg-white/20 rounded-full mx-4"></div>
                  <div className="flex-1"></div>
                  <div className="flex space-x-3">
                    <div className="h-4 w-16 bg-white/20 rounded-full"></div>
                    <div className="h-4 w-16 bg-white/20 rounded-full"></div>
                    <div className="h-4 w-16 bg-white/20 rounded-full"></div>
                  </div>
                </div>
                
                {/* Website content */}
                <div className="flex-1 p-5 grid grid-cols-12 gap-4">
                  {/* Hero section */}
                  <div className="col-span-12 h-14 mb-4">
                    <div className="h-8 bg-white/20 rounded w-3/4 mx-auto mb-2"></div>
                    <div className="h-4 bg-white/10 rounded w-1/2 mx-auto"></div>
                  </div>
                  
                  {/* Content blocks */}
                  <div className="col-span-8 space-y-3">
                    <div className="h-4 bg-white/15 rounded w-full"></div>
                    <div className="h-4 bg-white/15 rounded w-5/6"></div>
                    <div className="h-4 bg-white/15 rounded w-full"></div>
                    <div className="h-20 bg-white/10 rounded w-full"></div>
                    <div className="h-4 bg-white/15 rounded w-4/6"></div>
                    <div className="h-4 bg-white/15 rounded w-5/6"></div>
                  </div>
                  
                  {/* Sidebar */}
                  <div className="col-span-4 space-y-3">
                    <div className="h-24 bg-white/10 rounded w-full"></div>
                    <div className="h-4 bg-white/15 rounded w-full"></div>
                    <div className="h-4 bg-white/15 rounded w-5/6"></div>
                    <div className="h-12 bg-white/10 rounded w-full"></div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Advanced scanner effect with multiple layers */}
            <div className="absolute inset-0 overflow-hidden">
              {/* Primary vertical scan line */}
              <div className="h-full w-4 bg-webanalyzer-purple-light/40 blur-md animate-scan transform -skew-x-6"></div>
              
              {/* Secondary scan lines with different speeds */}
              <div className="h-full w-1 bg-webanalyzer-purple-light/60 blur-sm animate-scan transform -skew-x-3" style={{ animationDuration: '1.7s', animationDelay: '0.3s' }}></div>
              <div className="h-full w-2 bg-webanalyzer-purple-light/30 blur-md animate-scan transform -skew-x-12" style={{ animationDuration: '2.5s', animationDelay: '0.7s' }}></div>
              
              {/* Horizontal scan line */}
              <div className="absolute w-full h-2 left-0 bg-webanalyzer-purple-light/30 blur-md" style={{ 
                animation: 'scan-vertical 3s ease-in-out infinite',
                top: '0%',
              }}></div>
              
              {/* Data particles */}
              <div className="absolute w-full h-full">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div 
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full bg-webanalyzer-purple-light/80"
                    style={{ 
                      left: `${Math.random() * 100}%`, 
                      top: `${Math.random() * 100}%`,
                      animation: `pulse-float 3s ease-in-out infinite ${Math.random() * 2}s`,
                      opacity: 0.7 + Math.random() * 0.3
                    }}
                  ></div>
                ))}
              </div>
              
              {/* Grid overlay */}
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoMjB2MjBIMHoiLz48cGF0aCBkPSJNMTkuNSAxOS41di0xOUguNXYxOSIgc3Ryb2tlPSJyZ2JhKDE2OCw4NSwyNDcsMC4xKSIvPjwvZz48L3N2Zz4=')] opacity-40"></div>
            </div>
            
            {/* Analysis indicators */}
            <div className="absolute top-1/4 left-1/4">
              <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
              <div className="w-32 h-px bg-webanalyzer-purple-light/50 ml-3 -mt-1.5"></div>
              <div className="text-xs text-webanalyzer-purple-light ml-4">Content Score: 94%</div>
            </div>
            
            <div className="absolute top-1/2 right-1/4">
              <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
              <div className="w-32 h-px bg-webanalyzer-purple-light/50 -ml-32 -mt-1.5"></div>
              <div className="text-xs text-webanalyzer-purple-light -ml-40">SEO Ranking: A+</div>
            </div>
            
            <div className="absolute bottom-1/4 left-1/3">
              <div className="w-3 h-3 bg-webanalyzer-purple-light rounded-full animate-pulse-subtle"></div>
              <div className="w-32 h-px bg-webanalyzer-purple-light/50 ml-3 -mt-1.5"></div>
              <div className="text-xs text-webanalyzer-purple-light ml-4">Performance: 97/100</div>
            </div>
            
            {/* Scanning status indicator */}
            <div className="absolute bottom-4 right-4 flex items-center">
              <div className="w-2 h-2 bg-webanalyzer-purple-light rounded-full animate-pulse"></div>
              <div className="text-xs text-webanalyzer-purple-light ml-2">Scanning in progress...</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesHero;
