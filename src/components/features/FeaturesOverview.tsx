
import React from "react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { 
  Search, BarChart3, Code, Clock, Target, Zap, 
  Users, LineChart, ShieldCheck, BrainCircuit 
} from "lucide-react";

const features = [
  {
    icon: <Search className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Deep Content Analysis",
    description: "Analyze text, images, links, and metadata to get comprehensive insights about any webpage.",
    link: "#content-analysis",
    badge: "Core"
  },
  {
    icon: <Code className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "SEO Intelligence",
    description: "Uncover SEO opportunities and issues with advanced keyword and structure analysis.",
    link: "#seo-intelligence",
    badge: "Popular"
  },
  {
    icon: <BarChart3 className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Performance Metrics",
    description: "Measure load times, resource usage, and user experience factors for optimal performance.",
    link: "#performance-metrics"
  },
  {
    icon: <Target className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Audience Insights",
    description: "Understand your audience's behavior, preferences, and engagement patterns.",
    link: "#audience-insights"
  },
  {
    icon: <Clock className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Real-time Monitoring",
    description: "Keep track of changes and performance with continuous monitoring and alerts.",
    link: "#real-time-monitoring",
    badge: "New"
  },
  {
    icon: <BrainCircuit className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "AI-Powered Recommendations",
    description: "Get actionable insights and improvement suggestions tailored to your content.",
    link: "#ai-recommendations"
  },
  {
    icon: <Users className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Team Collaboration",
    description: "Enhance productivity with tools designed for teams to work seamlessly together.",
    link: "#team-collaboration"
  },
  {
    icon: <LineChart className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Competitor Benchmarking",
    description: "Compare your content against competitors to identify strengths and weaknesses.",
    link: "#competitor-benchmarking"
  }
];

const FeaturesOverview = () => {
  return (
    <section id="features-overview" className="relative py-20 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-webanalyzer-blue-dark to-transparent -z-10"></div>
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-webanalyzer-blue-dark to-transparent -z-10"></div>
      
      <div className="absolute -left-64 top-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      <div className="absolute -right-64 bottom-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="border-webanalyzer-purple-light text-webanalyzer-purple-light px-4 py-1 text-sm mb-4">
            Features Overview
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
            Comprehensive Web Content Analysis
          </h2>
          <p className="text-white/70 text-lg">
            WebAnalyzer Pro offers a complete suite of tools designed to give you deep insights 
            into your web content's performance, engagement, and optimization opportunities.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.a 
              key={index} 
              href={feature.link}
              className="glass-card group hover:translate-y-[-5px] transition-all duration-300 block"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <div className="relative mb-4 inline-flex">
                <div className="absolute inset-0 bg-webanalyzer-purple-dark/20 rounded-full blur-lg group-hover:blur-xl transition-all"></div>
                <div className="relative bg-gradient-to-br from-webanalyzer-blue-medium to-webanalyzer-blue-dark p-3 rounded-xl border border-white/10">
                  {feature.icon}
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-2 text-white group-hover:text-webanalyzer-purple-light transition-colors">
                {feature.title}
                {feature.badge && (
                  <Badge className="ml-2 bg-webanalyzer-purple-dark text-white text-xs py-0 px-2 align-middle">
                    {feature.badge}
                  </Badge>
                )}
              </h3>
              
              <p className="text-white/70 text-sm">
                {feature.description}
              </p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesOverview;
