
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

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
            <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-neon group">
              Start Analyzing Free
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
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
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-2xl text-webanalyzer-purple-light font-bold">Analysis Visualization</div>
            </div>
            
            {/* Scanner effect */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="h-full w-20 bg-webanalyzer-purple-light/30 blur-md animate-scan transform -skew-x-6"></div>
            </div>
            
            {/* Data points */}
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
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesHero;
