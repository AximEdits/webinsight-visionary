
import React from "react";
import { Badge } from "@/components/ui/badge";
import { 
  Search, BarChart, Code, Clock, Target, Zap, 
  User, Globe, ShieldCheck, Eye, BrainCircuit, LineChart 
} from "lucide-react";

const features = [
  {
    icon: <Search className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Deep Content Analysis",
    description: "Analyze text, images, links, and metadata to get comprehensive insights about any webpage.",
    badge: "Core"
  },
  {
    icon: <BarChart className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Performance Metrics",
    description: "Measure load times, resource usage, and user experience factors for optimal performance.",
    badge: "Popular"
  },
  {
    icon: <Code className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "SEO Intelligence",
    description: "Uncover SEO opportunities and issues with advanced keyword and structure analysis.",
  },
  {
    icon: <Target className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Audience Insights",
    description: "Understand your audience's behavior, preferences, and engagement patterns.",
  },
  {
    icon: <Clock className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Real-time Monitoring",
    description: "Keep track of changes and performance with continuous monitoring and alerts.",
    badge: "New"
  },
  {
    icon: <Zap className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Instant Recommendations",
    description: "Get actionable insights and improvement suggestions tailored to your content.",
  },
  {
    icon: <User className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "User Experience Analysis",
    description: "Evaluate usability and accessibility to enhance overall user experience.",
  },
  {
    icon: <Globe className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Competitor Benchmarking",
    description: "Compare your content against competitors to identify strengths and weaknesses.",
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Security Assessment",
    description: "Identify potential security vulnerabilities and privacy concerns in your web content.",
    badge: "Premium"
  },
  {
    icon: <BrainCircuit className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "AI-Powered Insights",
    description: "Leverage advanced machine learning algorithms for intelligent content analysis.",
  },
  {
    icon: <LineChart className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Trend Analysis",
    description: "Track performance over time and identify content trends and opportunities.",
  },
  {
    icon: <Eye className="w-8 h-8 text-webanalyzer-purple-light" />,
    title: "Visual Content Analysis",
    description: "Analyze images, videos, and visual elements for optimal engagement.",
  },
];

const Features = () => {
  return (
    <section id="features" className="relative py-20 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-webanalyzer-blue-dark to-transparent -z-10"></div>
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-webanalyzer-blue-dark to-transparent -z-10"></div>
      
      <div className="absolute -left-64 top-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      <div className="absolute -right-64 bottom-40 w-[500px] h-[500px] rounded-full bg-webanalyzer-purple-dark/10 blur-3xl -z-10"></div>
      
      <div className="container px-4 mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="border-webanalyzer-purple-light text-webanalyzer-purple-light px-4 py-1 text-sm mb-4">
            Features
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/80">
            Powerful Tools for Web Content Analysis
          </h2>
          <p className="text-white/70 text-lg">
            WebAnalyzer Pro offers a comprehensive suite of tools designed to give you deep insights 
            into your web content's performance, engagement, and optimization opportunities.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="glass-card group hover:translate-y-[-5px] transition-all duration-300"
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
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
