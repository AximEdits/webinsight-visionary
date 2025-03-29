
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "WebAnalyzer Pro helped us increase our organic traffic by 147% in just 3 months by identifying critical content gaps and optimization opportunities.",
    author: "Sarah Johnson",
    position: "Marketing Director",
    company: "TechVision Inc."
  },
  {
    quote: "The AI-powered recommendations have transformed our content strategy. We're now creating more targeted content that truly resonates with our audience.",
    author: "James Wilson",
    position: "SEO Manager",
    company: "GlobalReach Media"
  },
  {
    quote: "The competitor benchmarking feature has been invaluable. We've identified key differentiators that have helped us stand out in our crowded market.",
    author: "Elena Rodriguez",
    position: "Content Strategist",
    company: "Innovate Digital"
  },
  {
    quote: "We've reduced our page load times by 38% using the performance metrics and recommendations. Our conversion rates have improved significantly as a result.",
    author: "Michael Chang",
    position: "CTO",
    company: "FutureTech Solutions"
  }
];

const companies = [
  "TechVision Inc.",
  "GlobalReach Media",
  "Innovate Digital",
  "FutureTech Solutions",
  "WebPro Agency",
  "Digital Frontiers"
];

const Testimonials = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute -left-64 top-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
            What Our Customers Say
          </h2>
          <p className="text-white/70 text-lg">
            Thousands of businesses use WebAnalyzer Pro to optimize their content and achieve remarkable results.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <Card className="glass-card border-white/10 h-full">
                <CardContent className="pt-6">
                  <Quote className="w-10 h-10 text-webanalyzer-purple-light/50 mb-4" />
                  <p className="text-white/90 mb-6 text-lg leading-relaxed">"{testimonial.quote}"</p>
                  <div>
                    <div className="font-medium text-white">{testimonial.author}</div>
                    <div className="text-white/70 text-sm">{testimonial.position}, {testimonial.company}</div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-lg text-white/50 mb-6">Trusted by innovative companies worldwide</p>
          <div className="flex flex-wrap justify-center gap-8 opacity-70">
            {companies.map((company, index) => (
              <div key={index} className="text-white/90 font-bold text-xl">
                {company}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
