
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ChevronDown, ChevronRight, CheckCircle, XCircle } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface SeoAnalysisSectionProps {
  seoOptimization: any;
}

export function SeoAnalysisSection({ seoOptimization }: SeoAnalysisSectionProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>(null);
  
  // Extract SEO metrics
  const seoScore = seoOptimization?.seo_score || 0;
  const keywordAnalysis = seoOptimization?.keyword_analysis || {};
  const metaInformation = seoOptimization?.meta_information || {};
  const headingSeo = seoOptimization?.heading_seo || {};
  const contentRelevance = seoOptimization?.content_relevance || {};
  
  // Get keywords if available
  const keywords = seoOptimization?.keywords || 
    (typeof keywordAnalysis === 'object' && keywordAnalysis.keywords ? 
      keywordAnalysis.keywords : []);
  
  // SEO checks object (combining all available checks)
  const seoChecks = {
    metaTitle: metaInformation?.title_quality || metaInformation?.title || "Unknown",
    metaDescription: metaInformation?.description_quality || metaInformation?.description || "Unknown",
    headingStructure: headingSeo?.structure_quality || headingSeo?.structure || "Unknown",
    keywordDensity: keywordAnalysis?.density_quality || keywordAnalysis?.density || "Unknown",
    imageAltText: seoOptimization?.image_alt_text || "Unknown",
    urlStructure: seoOptimization?.url_structure || "Unknown",
    internalLinks: seoOptimization?.internal_links || "Unknown",
    externalLinks: seoOptimization?.external_links || "Unknown",
    mobileOptimization: seoOptimization?.mobile_optimization || "Unknown",
    socialTags: metaInformation?.social_tags || "Unknown",
  };
  
  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };
  
  // Helper to get class for SEO check status
  const getStatusClass = (status: string) => {
    if (!status) return "text-gray-500";
    
    const statusLower = status.toLowerCase();
    if (statusLower.includes("good") || statusLower.includes("excellent") || statusLower.includes("optimal")) {
      return "text-green-500";
    }
    if (statusLower.includes("average") || statusLower.includes("fair") || statusLower.includes("moderate")) {
      return "text-yellow-500";
    }
    if (statusLower.includes("poor") || statusLower.includes("missing") || statusLower.includes("inadequate")) {
      return "text-red-500";
    }
    return "text-gray-500";
  };
  
  // Helper to get icon for SEO check based on status
  const getStatusIcon = (status: string) => {
    if (!status) return null;
    
    const statusLower = status.toLowerCase();
    if (statusLower.includes("good") || statusLower.includes("excellent") || statusLower.includes("optimal")) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    if (statusLower.includes("poor") || statusLower.includes("missing") || statusLower.includes("inadequate")) {
      return <XCircle className="h-5 w-5 text-red-500" />;
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* SEO Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Overall SEO Score</CardTitle>
            <CardDescription>Search engine optimization quality</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={seoScore} 
              size="md"
            />
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">SEO Factors at a Glance</CardTitle>
            <CardDescription>Key areas affecting search visibility</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {Object.entries(seoChecks).slice(0, 5).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center">
                    {getStatusIcon(value as string)}
                    <span className="ml-2 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </div>
                  <span className={getStatusClass(value as string)}>
                    {value as string}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Keywords Section */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Keyword Analysis</CardTitle>
          <CardDescription>Keyword usage and optimization</CardDescription>
        </CardHeader>
        <CardContent>
          {Array.isArray(keywords) && keywords.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {keywords.map((keyword: any, index: number) => {
                  // Handle both string keywords and object keywords with scores
                  const keywordText = typeof keyword === 'object' ? keyword.term : keyword;
                  const keywordScore = typeof keyword === 'object' ? keyword.score || keyword.relevance || 0 : null;
                  
                  return (
                    <Badge 
                      key={index} 
                      variant="outline" 
                      className={keywordScore && keywordScore > 70 ? "bg-green-100" : "bg-blue-100"}
                    >
                      {keywordText}
                      {keywordScore && (
                        <span className="ml-1 opacity-70">{keywordScore}</span>
                      )}
                    </Badge>
                  );
                })}
              </div>
              
              {keywordAnalysis?.density && (
                <div>
                  <span className="text-sm font-medium mb-1 block">Keyword Density</span>
                  <div className="flex items-center">
                    <Progress 
                      value={parseFloat(keywordAnalysis.density.replace('%', '')) * 10} 
                      className="h-2 flex-1" 
                    />
                    <span className="ml-2 text-sm">{keywordAnalysis.density}</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No keyword data available</p>
          )}
        </CardContent>
      </Card>
      
      {/* Detailed Sections */}
      <div className="space-y-3">
        {/* Meta Information */}
        <Collapsible 
          open={expandedSection === "meta"} 
          onOpenChange={() => toggleSection("meta")}
          className="border rounded-lg overflow-hidden"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="lg"
              className="w-full flex items-center justify-between p-4 h-auto"
            >
              <span className="font-medium">Meta Information Analysis</span>
              {expandedSection === "meta" ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 bg-muted/10">
            <div className="space-y-4">
              {metaInformation?.title && (
                <div className="space-y-1">
                  <h4 className="font-medium text-sm">Meta Title</h4>
                  <div className="p-2 bg-muted/30 rounded">
                    {metaInformation.title}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {metaInformation.title_feedback || ""}
                  </p>
                </div>
              )}
              
              {metaInformation?.description && (
                <div className="space-y-1">
                  <h4 className="font-medium text-sm">Meta Description</h4>
                  <div className="p-2 bg-muted/30 rounded">
                    {metaInformation.description}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {metaInformation.description_feedback || ""}
                  </p>
                </div>
              )}
              
              {metaInformation?.social_tags && (
                <div className="space-y-1">
                  <h4 className="font-medium text-sm">Social Tags</h4>
                  <p className="text-sm">
                    {typeof metaInformation.social_tags === 'string' ? 
                      metaInformation.social_tags : 
                      JSON.stringify(metaInformation.social_tags, null, 2)}
                  </p>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
        
        {/* Heading Structure */}
        <Collapsible 
          open={expandedSection === "headings"} 
          onOpenChange={() => toggleSection("headings")}
          className="border rounded-lg overflow-hidden"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="lg"
              className="w-full flex items-center justify-between p-4 h-auto"
            >
              <span className="font-medium">Heading Structure Analysis</span>
              {expandedSection === "headings" ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 bg-muted/10">
            {headingSeo?.structure ? (
              <div className="space-y-2">
                <p className="text-sm">{headingSeo.structure}</p>
                  
                {headingSeo.headings && Array.isArray(headingSeo.headings) && (
                  <div className="mt-3 space-y-2">
                    <h4 className="font-medium text-sm">Headings Found</h4>
                    {headingSeo.headings.map((heading: any, index: number) => (
                      <div key={index} className="p-2 bg-muted/30 rounded">
                        <div className="font-medium text-xs">
                          {heading.type || `H${heading.level || '?'}`}
                        </div>
                        <div className="text-sm">{heading.text}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No heading structure data available</p>
            )}
          </CollapsibleContent>
        </Collapsible>
        
        {/* Links Analysis */}
        <Collapsible 
          open={expandedSection === "links"} 
          onOpenChange={() => toggleSection("links")}
          className="border rounded-lg overflow-hidden"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="lg"
              className="w-full flex items-center justify-between p-4 h-auto"
            >
              <span className="font-medium">Link Structure Analysis</span>
              {expandedSection === "links" ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 bg-muted/10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium">Internal Links</h4>
                <p className="text-sm">{seoOptimization?.internal_links || "No internal links data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">External Links</h4>
                <p className="text-sm">{seoOptimization?.external_links || "No external links data available"}</p>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
      
      {/* SEO Recommendations */}
      {seoOptimization?.seo_recommendations && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">SEO Recommendations</CardTitle>
            <CardDescription>Actionable improvements for better search rankings</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {Array.isArray(seoOptimization.seo_recommendations) ? (
                seoOptimization.seo_recommendations.map((recommendation: string, index: number) => (
                  <li key={index} className="text-sm">{recommendation}</li>
                ))
              ) : (
                <li className="text-sm">{seoOptimization.seo_recommendations}</li>
              )}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
