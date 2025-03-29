
import React from "react";
import { Button } from "@/components/ui/button";
import HeroIllustration from "./HeroIllustration";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-24 pb-12 overflow-hidden"
    >
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-hero bg-[length:200%_200%] animate-gradient-shift -z-10"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-webanalyzer-purple-dark/20 blur-3xl -z-5"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-webanalyzer-purple-dark/30 blur-3xl -z-5"></div>
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGZpbGw9IiMyMDIwMjAiIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNNTkuNSA1OS41di01OUguNXY1OSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIi8+PC9nPjwvc3ZnPg==')] opacity-10 -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-6 items-center">
          <div className="max-w-2xl mx-auto lg:mx-0 text-center lg:text-left">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
              WebAnalyzer Pro: Next-Generation Web Content Intelligence
            </h1>
            
            <p className="text-lg md:text-xl text-white/80 mb-8 leading-relaxed">
              Transform how you understand, optimize, and leverage web content. Get unprecedented insights into your digital presence with our AI-powered analysis.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link to="/analyze">
                <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-neon group">
                  Start Analyzing
                  <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 text-lg px-8 py-6">
                View Demo
              </Button>
            </div>
            
            <div className="mt-12 flex flex-wrap justify-center lg:justify-start gap-8">
              <div className="flex flex-col items-center lg:items-start">
                <div className="text-webanalyzer-purple-light text-3xl font-bold">99%</div>
                <div className="text-white/70 text-sm">Accuracy Rate</div>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <div className="text-webanalyzer-purple-light text-3xl font-bold">2.5M+</div>
                <div className="text-white/70 text-sm">Pages Analyzed</div>
              </div>
              <div className="flex flex-col items-center lg:items-start">
                <div className="text-webanalyzer-purple-light text-3xl font-bold">10x</div>
                <div className="text-white/70 text-sm">Faster Insights</div>
              </div>
            </div>
          </div>
          
          <div className="relative h-[400px] md:h-[500px] flex items-center justify-center">
            <HeroIllustration />
          </div>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
        <span className="text-white/50 text-sm mb-2">Scroll to explore</span>
        <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center p-1">
          <div className="w-1.5 h-1.5 bg-white/50 rounded-full animate-bounce"></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
