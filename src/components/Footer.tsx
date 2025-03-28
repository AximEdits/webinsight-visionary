
import React from "react";
import { Facebook, Twitter, Instagram, Linkedin, Github } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative pt-16 pb-8 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-webanalyzer-blue-medium/20 -z-10"></div>
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-webanalyzer-purple-light/50 to-transparent"></div>
      
      <div className="container px-4 mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          <div className="lg:col-span-2">
            <a href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-webanalyzer-purple-dark to-webanalyzer-purple-light flex items-center justify-center">
                <span className="text-white font-bold text-lg">W</span>
              </div>
              <span className="text-white font-bold text-xl">WebAnalyzer Pro</span>
            </a>
            
            <p className="text-white/70 mb-6 max-w-md">
              The next-generation web content analysis platform, providing deep insights 
              and intelligence for digital marketers, content creators, and web developers.
            </p>
            
            <div className="flex gap-4">
              <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light transition-colors">
                <Linkedin size={20} />
              </a>
              <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light transition-colors">
                <Github size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Products</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Content Analyzer</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">SEO Intelligence</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Performance Monitor</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">User Experience Scanner</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Security Auditor</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Resources</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Documentation</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">API Reference</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Blog</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Case Studies</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Community</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Company</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">About Us</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Careers</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Partners</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Contact</a></li>
              <li><a href="#" className="text-white/70 hover:text-webanalyzer-purple-light transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-white/50 text-sm">
            © {new Date().getFullYear()} WebAnalyzer Pro. All rights reserved.
          </div>
          
          <div className="flex gap-6">
            <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light text-sm transition-colors">Terms of Service</a>
            <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light text-sm transition-colors">Privacy Policy</a>
            <a href="#" className="text-white/50 hover:text-webanalyzer-purple-light text-sm transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
