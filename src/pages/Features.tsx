
import React from "react";
import { Layout } from "@/components/Layout";
import FeaturesHero from "@/components/features/FeaturesHero";
import FeaturesOverview from "@/components/features/FeaturesOverview";
import FeatureDetail from "@/components/features/FeatureDetail";
import ComparisonTable from "@/components/features/ComparisonTable";
import Testimonials from "@/components/features/Testimonials";
import FeaturesCTA from "@/components/features/FeaturesCTA";

const Features = () => {
  return (
    <Layout>
      <FeaturesHero />
      <FeaturesOverview />
      
      {/* Detailed Feature Sections */}
      <FeatureDetail 
        id="content-analysis"
        title="Deep Content Analysis"
        subtitle="Understand your content at a deeper level"
        description="Our advanced natural language processing algorithms analyze text, images, and metadata to provide comprehensive insights about any webpage."
        image="/content-analysis.webp"
        imageAlt="Content analysis visualization"
        points={[
          "Semantic text analysis for readability and clarity",
          "Image recognition and context evaluation",
          "Metadata completeness and optimization checks",
          "Content structure and hierarchy analysis"
        ]}
        direction="right"
      />
      
      <FeatureDetail 
        id="seo-intelligence"
        title="SEO Intelligence"
        subtitle="Uncover hidden SEO opportunities"
        description="Get detailed insights into your SEO performance with our comprehensive analysis tools that identify optimization opportunities and track progress."
        image="/seo-dashboard.webp"
        imageAlt="SEO intelligence dashboard"
        points={[
          "Keyword density and placement analysis",
          "Competitor keyword gap identification",
          "Content semantics and relevance scoring",
          "Technical SEO issue detection"
        ]}
        direction="left"
      />
      
      <FeatureDetail 
        id="performance-metrics"
        title="Performance Metrics"
        subtitle="Optimize for speed and efficiency"
        description="Monitor and improve your site's performance with real-time data on load times, resource usage, and user experience metrics."
        image="/performance-dashboard.webp"
        imageAlt="Performance metrics dashboard"
        points={[
          "Core Web Vitals monitoring and analysis",
          "Page load speed optimization recommendations",
          "Resource usage and optimization suggestions",
          "Mobile performance assessment"
        ]}
        direction="right"
      />
      
      <FeatureDetail 
        id="audience-insights"
        title="Audience Insights"
        subtitle="Know your audience like never before"
        description="Understand your audience's behavior, preferences, and engagement patterns to create more targeted and effective content."
        image="/audience-dashboard.webp"
        imageAlt="Audience insights dashboard"
        points={[
          "Engagement pattern analysis and visualization",
          "Demographic insights and interest mapping",
          "Content preference identification",
          "User journey and flow optimization"
        ]}
        direction="left"
      />
      
      <FeatureDetail 
        id="real-time-monitoring"
        title="Real-time Monitoring"
        subtitle="Stay on top of content changes"
        description="Keep track of changes and performance with continuous monitoring and alerts that help you respond quickly to issues."
        image="/monitoring-dashboard.webp"
        imageAlt="Real-time monitoring dashboard"
        points={[
          "Content change detection and alerts",
          "Competitive position monitoring",
          "24/7 performance and availability tracking",
          "Custom alert thresholds and notifications"
        ]}
        direction="right"
      />
      
      <FeatureDetail 
        id="ai-recommendations"
        title="AI-Powered Recommendations"
        subtitle="Let AI enhance your content strategy"
        description="Leverage our advanced machine learning algorithms to get actionable recommendations tailored to your specific content goals."
        image="/ai-recommendations.webp"
        imageAlt="AI recommendations interface"
        points={[
          "Natural language generation for content improvements",
          "Predictive analytics for content performance",
          "Contextual enhancement suggestions",
          "Automated A/B testing recommendations"
        ]}
        direction="left"
      />
      
      <FeatureDetail 
        id="team-collaboration"
        title="Team Collaboration"
        subtitle="Work better together"
        description="Enhance team productivity with collaborative tools designed for content teams, marketers, and developers to work seamlessly together."
        image="/team-dashboard.webp"
        imageAlt="Team collaboration dashboard"
        points={[
          "Role-based permissions and workflows",
          "Shared projects and analysis reports",
          "Collaborative commenting and task assignment",
          "Unified dashboard for team metrics"
        ]}
        direction="right"
      />
      
      <FeatureDetail 
        id="competitor-benchmarking"
        title="Competitor Benchmarking"
        subtitle="Stay ahead of the competition"
        description="Compare your content against competitors to identify strengths, weaknesses, and opportunities for differentiation."
        image="/competitor-dashboard.webp"
        imageAlt="Competitor benchmarking dashboard"
        points={[
          "Side-by-side content quality comparison",
          "Gap analysis and opportunity identification",
          "Industry ranking and positioning metrics",
          "Competitive content strategy insights"
        ]}
        direction="left"
      />
      
      <ComparisonTable />
      <Testimonials />
      <FeaturesCTA />
    </Layout>
  );
};

export default Features;
