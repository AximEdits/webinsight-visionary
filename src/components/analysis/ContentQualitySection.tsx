
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ChevronDown, ChevronRight, BookOpen, Clock, BarChart2 } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ContentQualityProps {
  contentStructure: any;
  sentimentTone: any;
  semanticAnalysis: any;
}

export function ContentQualitySection({ contentStructure, sentimentTone, semanticAnalysis }: ContentQualityProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>(null);
  
  // Extract metrics from the analysis data
  const readabilityScore = sentimentTone?.readability_score || 0;
  const readabilityLevel = sentimentTone?.readability_level || "N/A";
  const structureScore = contentStructure?.structure_score || 0;
  const engagementScore = sentimentTone?.engagement_score || 0;
  const sentimentScore = sentimentTone?.sentiment_score || 0;
  const overallSentiment = sentimentTone?.overall_sentiment || "neutral";
  
  // Calculate reading time
  const wordCount = semanticAnalysis?.word_count || 
    (semanticAnalysis?.statistics?.word_count) || 1000; // Fallback value
  const readingTime = Math.max(1, Math.round(wordCount / 200)); // Avg reading speed: 200 words/min
  
  // Helper to get sentiment color
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case "positive": return "bg-green-100 text-green-800 border-green-300";
      case "negative": return "bg-red-100 text-red-800 border-red-300";
      case "neutral": return "bg-blue-100 text-blue-800 border-blue-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };
  
  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Content Quality Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Readability</CardTitle>
            <CardDescription>How easy the content is to read</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={readabilityScore} 
              label={readabilityLevel} 
              size="sm"
              colorScale="inverted" // Lower score is better for complexity
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Structure</CardTitle>
            <CardDescription>Organization and formatting</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={structureScore} 
              size="sm"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Engagement</CardTitle>
            <CardDescription>Ability to hold reader interest</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={engagementScore} 
              size="sm"
            />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Sentiment</CardTitle>
            <CardDescription>Emotional tone of content</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex flex-col items-center justify-center">
            <Badge className={`px-3 py-1 text-sm font-medium ${getSentimentColor(overallSentiment)}`}>
              {overallSentiment.charAt(0).toUpperCase() + overallSentiment.slice(1)}
            </Badge>
            <div className="mt-2 flex items-center justify-center text-sm text-muted-foreground">
              {sentimentScore ? `Score: ${sentimentScore}/100` : ''}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Content Statistics */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Content Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <BookOpen className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Word Count</span>
              </div>
              <span className="text-xl font-bold">{wordCount.toLocaleString()}</span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Reading Time</span>
              </div>
              <span className="text-xl font-bold">{readingTime} min</span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <BarChart2 className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Avg. Sentence Length</span>
              </div>
              <span className="text-xl font-bold">
                {semanticAnalysis?.statistics?.average_sentence_length || semanticAnalysis?.avg_sentence_length || "N/A"}
              </span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <BarChart2 className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Avg. Paragraph Length</span>
              </div>
              <span className="text-xl font-bold">
                {semanticAnalysis?.statistics?.average_paragraph_length || semanticAnalysis?.avg_paragraph_length || "N/A"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Detailed Sections */}
      <div className="space-y-3">
        {/* Structure Analysis */}
        <Collapsible 
          open={expandedSection === "structure"} 
          onOpenChange={() => toggleSection("structure")}
          className="border rounded-lg overflow-hidden"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="lg"
              className="w-full flex items-center justify-between p-4 h-auto"
            >
              <span className="font-medium">Content Structure Analysis</span>
              {expandedSection === "structure" ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 bg-muted/10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium">Heading Structure</h4>
                <p className="text-sm">{contentStructure?.heading_structure || "No heading structure data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Paragraph Analysis</h4>
                <p className="text-sm">{contentStructure?.paragraph_analysis || "No paragraph analysis data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">List Usage</h4>
                <p className="text-sm">{contentStructure?.list_usage || "No list usage data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Content Organization</h4>
                <p className="text-sm">{contentStructure?.content_organization || "No content organization data available"}</p>
              </div>
            </div>
            
            {contentStructure?.improvement_suggestions && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Improvement Suggestions</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {Array.isArray(contentStructure.improvement_suggestions) ? (
                    contentStructure.improvement_suggestions.map((suggestion: string, index: number) => (
                      <li key={index}>{suggestion}</li>
                    ))
                  ) : (
                    <li>{contentStructure.improvement_suggestions}</li>
                  )}
                </ul>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
        
        {/* Sentiment Analysis */}
        <Collapsible 
          open={expandedSection === "sentiment"} 
          onOpenChange={() => toggleSection("sentiment")}
          className="border rounded-lg overflow-hidden"
        >
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              size="lg"
              className="w-full flex items-center justify-between p-4 h-auto"
            >
              <span className="font-medium">Sentiment and Tone Analysis</span>
              {expandedSection === "sentiment" ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 bg-muted/10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium">Tone Classification</h4>
                <p className="text-sm">{sentimentTone?.tone_classification || "No tone classification data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Emotional Undertones</h4>
                <p className="text-sm">{sentimentTone?.emotional_undertones || "No emotional undertones data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Voice Consistency</h4>
                <p className="text-sm">{sentimentTone?.voice_consistency || "No voice consistency data available"}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Style Consistency</h4>
                <p className="text-sm">{sentimentTone?.style_consistency || "No style consistency data available"}</p>
              </div>
            </div>
            
            {sentimentTone?.tone_recommendations && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Tone Recommendations</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  {Array.isArray(sentimentTone.tone_recommendations) ? (
                    sentimentTone.tone_recommendations.map((recommendation: string, index: number) => (
                      <li key={index}>{recommendation}</li>
                    ))
                  ) : (
                    <li>{sentimentTone.tone_recommendations}</li>
                  )}
                </ul>
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </div>
  );
}
