
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, Layers, DollarSign, LayoutDashboard, Menu, X } from "lucide-react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [scrolled]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-black/60 backdrop-blur-lg py-2" : "py-4"
      }`}
    >
      <div className="container px-4 mx-auto flex justify-between items-center">
        <a href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-webanalyzer-purple-dark to-webanalyzer-purple-light flex items-center justify-center">
            <span className="text-white font-bold text-lg">W</span>
          </div>
          <span className="text-white font-bold text-xl">WebAnalyzer Pro</span>
        </a>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <a href="#home" className="text-white/90 hover:text-white flex items-center gap-1.5 font-medium">
            <Home size={16} />
            <span>Home</span>
          </a>
          <a href="#features" className="text-white/90 hover:text-white flex items-center gap-1.5 font-medium">
            <Layers size={16} />
            <span>Features</span>
          </a>
          <a href="#pricing" className="text-white/90 hover:text-white flex items-center gap-1.5 font-medium">
            <DollarSign size={16} />
            <span>Pricing</span>
          </a>
          <a href="#dashboard" className="text-white/90 hover:text-white flex items-center gap-1.5 font-medium">
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </a>
        </nav>

        {/* CTA buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Button variant="ghost" className="text-white/90 hover:text-white hover:bg-white/10">
            Log In
          </Button>
          <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white">
            Sign Up
          </Button>
        </div>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-white p-2"
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 right-0 glass border-t border-white/10 py-4">
          <nav className="container px-4 mx-auto flex flex-col gap-4">
            <a
              href="#home"
              className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/5 flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home size={18} />
              <span>Home</span>
            </a>
            <a
              href="#features"
              className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/5 flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Layers size={18} />
              <span>Features</span>
            </a>
            <a
              href="#pricing"
              className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/5 flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <DollarSign size={18} />
              <span>Pricing</span>
            </a>
            <a
              href="#dashboard"
              className="text-white/90 hover:text-white p-2 rounded-lg hover:bg-white/5 flex items-center gap-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </a>
            <div className="flex gap-2 pt-2 border-t border-white/10 mt-2">
              <Button variant="ghost" className="text-white w-full justify-center">
                Log In
              </Button>
              <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white w-full justify-center">
                Sign Up
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
