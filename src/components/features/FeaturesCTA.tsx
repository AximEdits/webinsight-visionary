
import React from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight, Rocket } from "lucide-react";
import { motion } from "framer-motion";

const FeaturesCTA = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-webanalyzer-blue-dark to-webanalyzer-blue-dark -z-10"></div>
      <div className="absolute -right-64 top-20 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/15 blur-3xl -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <motion.div 
          className="max-w-4xl mx-auto text-center glass-card border-webanalyzer-purple-dark/30"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block p-3 bg-gradient-to-br from-webanalyzer-purple-light to-webanalyzer-purple-dark rounded-xl mb-6">
            <Rocket className="w-8 h-8 text-white" />
          </div>
          
          <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
            Ready to Transform Your Web Content?
          </h2>
          
          <p className="text-white/70 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of companies already leveraging WebAnalyzer Pro to gain unprecedented 
            insights into their content performance and audience engagement.
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <Button className="bg-webanalyzer-purple-dark hover:bg-webanalyzer-purple-light text-white text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-neon group">
              Get Started Free
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10 text-lg px-8 py-6">
              <Link to="/pricing">View Pricing</Link>
            </Button>
          </div>
          
          <p className="text-white/50">
            No credit card required. Start with our 14-day free trial.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturesCTA;
