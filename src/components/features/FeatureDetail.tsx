
import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

interface FeatureDetailProps {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  points: string[];
  direction: "left" | "right";
}

const FeatureDetail: React.FC<FeatureDetailProps> = ({
  id,
  title,
  subtitle,
  description,
  image,
  imageAlt,
  points,
  direction
}) => {
  const isImageRight = direction === "right";
  
  return (
    <section id={id} className="py-20 relative overflow-hidden">
      {/* Background accent */}
      <div className={`absolute ${isImageRight ? '-right-64' : '-left-64'} top-1/3 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10`}></div>
      
      <div className="container px-4 mx-auto">
        <div className={`flex flex-col ${isImageRight ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12`}>
          {/* Text Content */}
          <motion.div 
            className="lg:w-1/2"
            initial={{ opacity: 0, x: isImageRight ? -20 : 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-sm font-medium text-webanalyzer-purple-light uppercase tracking-wider mb-2">{subtitle}</h3>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">{title}</h2>
            <p className="text-white/70 text-lg mb-8">{description}</p>
            
            <div className="space-y-3">
              {points.map((point, index) => (
                <motion.div 
                  key={index} 
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                >
                  <div className="mt-1 bg-webanalyzer-purple-light/20 rounded-full p-0.5">
                    <Check className="w-4 h-4 text-webanalyzer-purple-light" />
                  </div>
                  <p className="text-white/80">{point}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
          
          {/* Visual Content */}
          <motion.div 
            className="lg:w-1/2"
            initial={{ opacity: 0, x: isImageRight ? 20 : -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="glass-card overflow-hidden p-0">
              <div className="relative aspect-video overflow-hidden">
                {/* Placeholder - would be replaced with actual images */}
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-webanalyzer-blue-medium to-webanalyzer-blue-dark">
                  <span className="text-webanalyzer-purple-light text-xl font-bold">{imageAlt}</span>
                </div>
                
                {/* Scanner effect */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="h-full w-16 bg-webanalyzer-purple-light/20 blur-md animate-scan transform -skew-x-6"></div>
                </div>
                
                {/* Status indicators */}
                <div className="absolute top-4 right-4 flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-webanalyzer-purple-light animate-pulse-subtle"></div>
                  <div className="w-3 h-3 rounded-full bg-webanalyzer-purple-light animate-pulse-subtle delay-75"></div>
                  <div className="w-3 h-3 rounded-full bg-webanalyzer-purple-light animate-pulse-subtle delay-150"></div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FeatureDetail;
