
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ContentQualitySection } from "@/components/analysis/ContentQualitySection";
import { SeoAnalysisSection } from "@/components/analysis/SeoAnalysisSection";
import { PerformanceSection } from "@/components/analysis/PerformanceSection";
import { AudienceSection } from "@/components/analysis/AudienceSection";
import { SecuritySection } from "@/components/analysis/SecuritySection";
import { AnalysisData } from "@/types/analysis";
import { Download, FileDown, Share, Maximize2, Minimize2 } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface AnalysisResultsDashboardProps {
  analysis: AnalysisData;
}

export function AnalysisResultsDashboard({ analysis }: AnalysisResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Extract the results data
  const resultData = analysis.analysis_results[0]?.result_data || {};
  
  // Get multi-model data if available
  const contentStructure = analysis.analysis_results[0]?.content_structure || null;
  const semanticAnalysis = analysis.analysis_results[0]?.semantic_analysis || null;
  const sentimentTone = analysis.analysis_results[0]?.sentiment_tone || null;
  const seoOptimization = analysis.analysis_results[0]?.seo_optimization || null;
  const audienceAlignment = analysis.analysis_results[0]?.audience_alignment || null;
  const securityData = resultData?.security || null;
  const performanceData = resultData?.performance || contentStructure?.performance || null;
  
  // Calculate the overall scores
  const contentScore = sentimentTone?.engagement_score || resultData?.content_quality_score || 70;
  const seoScore = seoOptimization?.seo_score || resultData?.seo_score || 65;
  const performanceScore = performanceData?.performance_score || performanceData?.overall_score || 80;
  const audienceScore = audienceAlignment?.alignment_score || resultData?.audience_score || 75;
  const securityScore = securityData?.security_score || resultData?.security_score || 85;
  
  // Calculate overall score
  const overallScore = Math.round(
    (contentScore * 0.25) + (seoScore * 0.25) + (performanceScore * 0.2) + 
    (audienceScore * 0.15) + (securityScore * 0.15)
  );
  
  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Get domain from URL
  const getDomain = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return domain;
    } catch (e) {
      return url;
    }
  };
  
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className={`transition-all duration-300 ${isExpanded ? 'fixed inset-0 z-50 bg-background p-4' : 'relative'}`}>
      <Card className={`glass-card border-none shadow-md transition-all duration-300 ${isExpanded ? 'h-full overflow-auto' : ''}`}>
        <CardHeader className="pb-4 md:flex md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-2xl font-bold">Analysis Results</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                className="ml-2"
                onClick={toggleExpand}
              >
                {isExpanded ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
              </Button>
            </div>
            <CardDescription>
              {analysis.url ? (
                <>
                  {getDomain(analysis.url || "")} • Analyzed on {formatDate(analysis.created_at)}
                </>
              ) : (
                <>
                  Content Analysis • {formatDate(analysis.created_at)}
                </>
              )}
            </CardDescription>
          </div>
          
          <div className="flex mt-4 md:mt-0 gap-2">
            <Button variant="outline" size="sm" className="flex items-center gap-1">
              <FileDown className="h-4 w-4" />
              <span>Export PDF</span>
            </Button>
            <Button variant="outline" size="sm" className="flex items-center gap-1">
              <Share className="h-4 w-4" />
              <span>Share</span>
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          {/* Summary section */}
          <Collapsible defaultOpen={true}>
            <div className="px-6 pt-2 pb-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="md:col-span-2 flex flex-col items-center">
                  <h3 className="text-center text-base font-medium mb-2">Overall Quality</h3>
                  <ScoreGauge score={overallScore} size="lg" />
                </div>
                
                <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex flex-col items-center">
                    <h4 className="text-center text-sm font-medium mb-1">Content</h4>
                    <ScoreGauge score={contentScore} size="sm" />
                  </div>
                  
                  <div className="flex flex-col items-center">
                    <h4 className="text-center text-sm font-medium mb-1">SEO</h4>
                    <ScoreGauge score={seoScore} size="sm" />
                  </div>
                  
                  <div className="flex flex-col items-center">
                    <h4 className="text-center text-sm font-medium mb-1">Performance</h4>
                    <ScoreGauge score={performanceScore} size="sm" />
                  </div>
                  
                  <div className="flex flex-col items-center">
                    <h4 className="text-center text-sm font-medium mb-1">Audience</h4>
                    <ScoreGauge score={audienceScore} size="sm" />
                  </div>
                </div>
              </div>
              
              {resultData.key_findings && (
                <div className="mt-6">
                  <h3 className="text-base font-medium mb-2">Key Findings</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {Array.isArray(resultData.key_findings) ? (
                      resultData.key_findings.map((finding: string, index: number) => (
                        <li key={index} className="text-sm">{finding}</li>
                      ))
                    ) : (
                      <li className="text-sm">{resultData.key_findings}</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
            
            <CollapsibleTrigger asChild>
              <Button variant="ghost" className="w-full border-t hover:bg-muted/50 rounded-none">
                <span>View Details</span>
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-muted/20 w-full flex overflow-x-auto justify-start p-0 h-auto border-b rounded-none">
                  <TabsTrigger 
                    value="overview" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    Overview
                  </TabsTrigger>
                  <TabsTrigger 
                    value="content" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    Content Quality
                  </TabsTrigger>
                  <TabsTrigger 
                    value="seo" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    SEO
                  </TabsTrigger>
                  <TabsTrigger 
                    value="performance" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    Performance
                  </TabsTrigger>
                  <TabsTrigger 
                    value="audience" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    Audience
                  </TabsTrigger>
                  <TabsTrigger 
                    value="security" 
                    className="data-[state=active]:bg-background rounded-none border-b-2 border-transparent data-[state=active]:border-primary py-2"
                  >
                    Security
                  </TabsTrigger>
                </TabsList>
                
                <div className="p-6">
                  <TabsContent value="overview" className="mt-0">
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-medium mb-2">Content Summary</h3>
                        <p className="text-gray-700">{resultData.content_summary}</p>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-medium mb-2">Main Topics</h3>
                        <div className="flex flex-wrap gap-2">
                          {Array.isArray(resultData.main_topics) ? (
                            resultData.main_topics.map((topic: string, index: number) => (
                              <Badge key={index} variant="outline" className="bg-primary/10">
                                {topic}
                              </Badge>
                            ))
                          ) : (
                            <p className="text-gray-700">{resultData.main_topics}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h3 className="text-lg font-medium mb-2">Primary Audience</h3>
                          <p className="text-gray-700">{resultData.primary_audience}</p>
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-medium mb-2">Content Tone</h3>
                          <p className="text-gray-700">{resultData.content_tone}</p>
                        </div>
                      </div>
                      
                      {resultData.primary_call_to_action && (
                        <div>
                          <h3 className="text-lg font-medium mb-2">Primary Call to Action</h3>
                          <p className="text-gray-700">{resultData.primary_call_to_action}</p>
                        </div>
                      )}
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="content" className="mt-0">
                    <ContentQualitySection 
                      contentStructure={contentStructure}
                      sentimentTone={sentimentTone}
                      semanticAnalysis={semanticAnalysis}
                    />
                  </TabsContent>
                  
                  <TabsContent value="seo" className="mt-0">
                    <SeoAnalysisSection seoOptimization={seoOptimization} />
                  </TabsContent>
                  
                  <TabsContent value="performance" className="mt-0">
                    <PerformanceSection performanceData={performanceData} />
                  </TabsContent>
                  
                  <TabsContent value="audience" className="mt-0">
                    <AudienceSection audienceAlignment={audienceAlignment} />
                  </TabsContent>
                  
                  <TabsContent value="security" className="mt-0">
                    <SecuritySection securityData={securityData} />
                  </TabsContent>
                </div>
              </Tabs>
            </CollapsibleContent>
          </Collapsible>
        </CardContent>
      </Card>
    </div>
  );
}
