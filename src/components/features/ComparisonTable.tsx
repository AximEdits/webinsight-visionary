
import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, X } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const features = [
  {
    name: "Content Analysis",
    webanalyzer: true,
    competitor1: true,
    competitor2: false,
    competitor3: true
  },
  {
    name: "SEO Intelligence",
    webanalyzer: true,
    competitor1: true,
    competitor2: true,
    competitor3: false
  },
  {
    name: "Performance Metrics",
    webanalyzer: true,
    competitor1: false,
    competitor2: true,
    competitor3: true
  },
  {
    name: "Audience Insights",
    webanalyzer: true,
    competitor1: false,
    competitor2: false,
    competitor3: false
  },
  {
    name: "Real-time Monitoring",
    webanalyzer: true,
    competitor1: false,
    competitor2: true,
    competitor3: false
  },
  {
    name: "AI-Powered Recommendations",
    webanalyzer: true,
    competitor1: false,
    competitor2: false,
    competitor3: false
  },
  {
    name: "Team Collaboration",
    webanalyzer: true,
    competitor1: true,
    competitor2: false,
    competitor3: true
  },
  {
    name: "Competitor Benchmarking",
    webanalyzer: true,
    competitor1: false,
    competitor2: false,
    competitor3: true
  },
  {
    name: "Unlimited Pages",
    webanalyzer: true,
    competitor1: false,
    competitor2: false,
    competitor3: false
  },
  {
    name: "API Access",
    webanalyzer: true,
    competitor1: true,
    competitor2: false,
    competitor3: false
  }
];

const ComparisonTable = () => {
  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute -left-64 bottom-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      <div className="absolute -right-64 top-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
            How We Compare
          </h2>
          <p className="text-white/70 text-lg mb-8">
            See how WebAnalyzer Pro stacks up against other content analysis platforms
            with our comprehensive feature comparison.
          </p>
        </motion.div>
        
        <motion.div 
          className="glass-card overflow-hidden rounded-xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-white/10">
                  <TableHead className="text-white">Features</TableHead>
                  <TableHead className="text-center bg-webanalyzer-purple-dark/30">
                    <div className="text-white font-bold">WebAnalyzer Pro</div>
                  </TableHead>
                  <TableHead className="text-center">
                    <div className="text-white/80">Competitor A</div>
                  </TableHead>
                  <TableHead className="text-center">
                    <div className="text-white/80">Competitor B</div>
                  </TableHead>
                  <TableHead className="text-center">
                    <div className="text-white/80">Competitor C</div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {features.map((feature, index) => (
                  <TableRow 
                    key={index} 
                    className="border-b border-white/10 hover:bg-white/5"
                  >
                    <TableCell className="font-medium text-white">{feature.name}</TableCell>
                    <TableCell className="text-center bg-webanalyzer-purple-dark/10">
                      {feature.webanalyzer ? 
                        <Check className="w-5 h-5 text-webanalyzer-purple-light inline-block" /> : 
                        <X className="w-5 h-5 text-red-500 inline-block" />
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {feature.competitor1 ? 
                        <Check className="w-5 h-5 text-green-500 inline-block" /> : 
                        <X className="w-5 h-5 text-red-500 inline-block" />
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {feature.competitor2 ? 
                        <Check className="w-5 h-5 text-green-500 inline-block" /> : 
                        <X className="w-5 h-5 text-red-500 inline-block" />
                      }
                    </TableCell>
                    <TableCell className="text-center">
                      {feature.competitor3 ? 
                        <Check className="w-5 h-5 text-green-500 inline-block" /> : 
                        <X className="w-5 h-5 text-red-500 inline-block" />
                      }
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="p-6 text-center">
            <p className="text-white/70 mb-4">
              For a detailed breakdown of features by plan, check out our pricing page.
            </p>
            <Link 
              to="/pricing" 
              className="text-webanalyzer-purple-light hover:text-webanalyzer-purple-light/80 font-medium underline"
            >
              View Pricing Plans →
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ComparisonTable;
