
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAnalysis } from "@/hooks/useAnalysis";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronDown, ChevronRight, Info, Star } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AnalysisData } from "@/types/analysis";

const getScoreColor = (score: number) => {
  if (score >= 80) return "bg-green-100 text-green-800 border-green-300";
  if (score >= 60) return "bg-yellow-100 text-yellow-800 border-yellow-300";
  return "bg-red-100 text-red-800 border-red-300";
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case "high":
      return "bg-red-100 text-red-800 border-red-300";
    case "medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "low":
      return "bg-blue-100 text-blue-800 border-blue-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-300";
  }
};

// Type for expanded sections
type ExpandedSections = {
  [key: string]: boolean;
};

interface MultiModelAnalysisResultsProps {
  analysis: AnalysisData;
}

const MultiModelAnalysisResults: React.FC<MultiModelAnalysisResultsProps> = ({ analysis }) => {
  const [activeTab, setActiveTab] = useState("overview");
  const { saveInsight, savedInsights, toggleInsightCompletion, deleteInsight } = useAnalysis();
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});

  // Check if we have multi-model analysis results
  const hasMultiModelResults = analysis.analysis_type === "deep" && 
    analysis.analysis_results[0] && (
      analysis.analysis_results[0].content_structure ||
      analysis.analysis_results[0].semantic_analysis ||
      analysis.analysis_results[0].sentiment_tone ||
      analysis.analysis_results[0].seo_optimization ||
      analysis.analysis_results[0].audience_alignment
    );
    
  // Get the result data
  const resultData = analysis.analysis_results[0]?.result_data || {};
  
  // Get the multi-model data if available
  const contentStructure = analysis.analysis_results[0]?.content_structure || null;
  const semanticAnalysis = analysis.analysis_results[0]?.semantic_analysis || null;
  const sentimentTone = analysis.analysis_results[0]?.sentiment_tone || null;
  const seoOptimization = analysis.analysis_results[0]?.seo_optimization || null;
  const audienceAlignment = analysis.analysis_results[0]?.audience_alignment || null;
  const prioritizedInsights = analysis.analysis_results[0]?.prioritized_insights || null;
  
  // Toggle expanded state for a section
  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  // Helper to check if a section is expanded
  const isExpanded = (sectionId: string) => expandedSections[sectionId] || false;
  
  // Handle saving an insight
  const handleSaveInsight = (insightText: string, priority: "high" | "medium" | "low") => {
    saveInsight(insightText, priority);
  };
  
  // Check if an insight is already saved
  const isInsightSaved = (insightText: string) => {
    return savedInsights?.some(insight => insight.insight_text === insightText) || false;
  };

  // Render the basic analysis (overview)
  const renderOverview = () => (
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
  );

  // Render the structure analysis
  const renderStructure = () => {
    if (!contentStructure) return <p>Structure analysis not available for this content.</p>;
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Structure Score</h3>
          <Badge className={`text-lg px-3 py-1 border ${getScoreColor(contentStructure.structure_score)}`}>
            {contentStructure.structure_score}/100
          </Badge>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Heading Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{contentStructure.heading_structure}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Paragraph Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{contentStructure.paragraph_analysis}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">List Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{contentStructure.list_usage}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Content Organization</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{contentStructure.content_organization}</p>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Improvement Suggestions</h3>
          <ul className="list-disc list-inside space-y-1">
            {Array.isArray(contentStructure.improvement_suggestions) ? (
              contentStructure.improvement_suggestions.map((suggestion: string, index: number) => (
                <li key={index} className="text-gray-700">{suggestion}</li>
              ))
            ) : (
              <li className="text-gray-700">{contentStructure.improvement_suggestions}</li>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
  // Render the semantic analysis
  const renderSemantics = () => {
    if (!semanticAnalysis) return <p>Semantic analysis not available for this content.</p>;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-base font-medium">Topic Relevance</h3>
            <Badge className={`text-lg px-3 py-1 border ${getScoreColor(semanticAnalysis.relevance_score)}`}>
              {semanticAnalysis.relevance_score}/100
            </Badge>
          </div>
          
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-base font-medium">Topic Coherence</h3>
            <Badge className={`text-lg px-3 py-1 border ${getScoreColor(semanticAnalysis.coherence_score)}`}>
              {semanticAnalysis.coherence_score}/100
            </Badge>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Main Topics & Subtopics</h3>
          <div className="space-y-3">
            {Array.isArray(semanticAnalysis.main_topics) ? (
              semanticAnalysis.main_topics.map((topic: string, index: number) => (
                <div key={index}>
                  <Button
                    variant="ghost"
                    className="w-full justify-start p-0 h-auto text-left"
                    onClick={() => toggleSection(`topic-${index}`)}
                  >
                    <div className="flex items-center space-x-2">
                      {isExpanded(`topic-${index}`) ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      <span className="font-medium">{topic}</span>
                    </div>
                  </Button>
                  
                  {isExpanded(`topic-${index}`) && semanticAnalysis.subtopics && (
                    <div className="ml-6 mt-2 space-y-1">
                      {Array.isArray(semanticAnalysis.subtopics) ? 
                        semanticAnalysis.subtopics
                          .filter((subtopic: any) => subtopic.parent_topic === topic)
                          .map((subtopic: any, subIndex: number) => (
                            <div key={`${index}-${subIndex}`} className="text-sm text-gray-700 ml-2">
                              • {subtopic.name || subtopic}
                            </div>
                          ))
                        : 
                        <div className="text-sm text-gray-700 ml-2">
                          • {semanticAnalysis.subtopics}
                        </div>
                      }
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-700">{semanticAnalysis.main_topics}</p>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium mb-2">Key Entities</h3>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(semanticAnalysis.key_entities) ? (
                semanticAnalysis.key_entities.map((entity: string, index: number) => (
                  <Badge key={index} variant="outline" className="bg-blue-50">
                    {entity}
                  </Badge>
                ))
              ) : (
                <p className="text-gray-700">{semanticAnalysis.key_entities}</p>
              )}
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-2">Key Concepts</h3>
            <div className="flex flex-wrap gap-2">
              {Array.isArray(semanticAnalysis.key_concepts) ? (
                semanticAnalysis.key_concepts.map((concept: string, index: number) => (
                  <Badge key={index} variant="outline" className="bg-purple-50">
                    {concept}
                  </Badge>
                ))
              ) : (
                <p className="text-gray-700">{semanticAnalysis.key_concepts}</p>
              )}
            </div>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Semantic Recommendations</h3>
          <ul className="list-disc list-inside space-y-1">
            {Array.isArray(semanticAnalysis.semantic_recommendations) ? (
              semanticAnalysis.semantic_recommendations.map((recommendation: string, index: number) => (
                <li key={index} className="text-gray-700">{recommendation}</li>
              ))
            ) : (
              <li className="text-gray-700">{semanticAnalysis.semantic_recommendations}</li>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
  // Render the sentiment and tone analysis
  const renderSentiment = () => {
    if (!sentimentTone) return <p>Sentiment and tone analysis not available for this content.</p>;
    
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-base font-medium">Sentiment</h3>
            <Badge className={`px-3 py-1 border ${
              sentimentTone.overall_sentiment === "positive" ? "bg-green-100 text-green-800 border-green-300" :
              sentimentTone.overall_sentiment === "negative" ? "bg-red-100 text-red-800 border-red-300" :
              "bg-gray-100 text-gray-800 border-gray-300"
            }`}>
              {sentimentTone.overall_sentiment}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-base font-medium">Readability</h3>
            <Badge className={`px-3 py-1 border ${getScoreColor(sentimentTone.readability_score)}`}>
              {sentimentTone.readability_level}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
            <h3 className="text-base font-medium">Engagement</h3>
            <Badge className={`px-3 py-1 border ${getScoreColor(sentimentTone.engagement_score)}`}>
              {sentimentTone.engagement_score}/100
            </Badge>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Tone Classification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{sentimentTone.tone_classification}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Emotional Undertones</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{sentimentTone.emotional_undertones}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Voice Consistency</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{sentimentTone.voice_consistency}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Style Consistency</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{sentimentTone.style_consistency}</p>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Tone Recommendations</h3>
          <ul className="list-disc list-inside space-y-1">
            {Array.isArray(sentimentTone.tone_recommendations) ? (
              sentimentTone.tone_recommendations.map((recommendation: string, index: number) => (
                <li key={index} className="text-gray-700">{recommendation}</li>
              ))
            ) : (
              <li className="text-gray-700">{sentimentTone.tone_recommendations}</li>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
  // Render the SEO analysis
  const renderSEO = () => {
    if (!seoOptimization) return <p>SEO analysis not available for this content.</p>;
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Overall SEO Score</h3>
          <Badge className={`text-lg px-3 py-1 border ${getScoreColor(seoOptimization.seo_score)}`}>
            {seoOptimization.seo_score}/100
          </Badge>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Keyword Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{seoOptimization.keyword_analysis}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Meta Information</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{seoOptimization.meta_information}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Content Relevance</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{seoOptimization.content_relevance}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Heading SEO</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{seoOptimization.heading_seo}</p>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">SEO Recommendations</h3>
          <ul className="list-disc list-inside space-y-1">
            {Array.isArray(seoOptimization.seo_recommendations) ? (
              seoOptimization.seo_recommendations.map((recommendation: string, index: number) => (
                <li key={index} className="text-gray-700">{recommendation}</li>
              ))
            ) : (
              <li className="text-gray-700">{seoOptimization.seo_recommendations}</li>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
  // Render the audience analysis
  const renderAudience = () => {
    if (!audienceAlignment) return <p>Audience analysis not available for this content.</p>;
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium">Audience Alignment Score</h3>
          <Badge className={`text-lg px-3 py-1 border ${getScoreColor(audienceAlignment.alignment_score)}`}>
            {audienceAlignment.alignment_score}/100
          </Badge>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Target Audience Segments</h3>
          <div className="space-y-4">
            {Array.isArray(audienceAlignment.target_segments) ? (
              audienceAlignment.target_segments.map((segment: string, index: number) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <h4 className="font-medium">{segment}</h4>
                  {audienceAlignment.segment_relevance && (
                    <p className="text-sm mt-1 text-gray-700">
                      Relevance: {
                        typeof audienceAlignment.segment_relevance === 'object' && 
                        audienceAlignment.segment_relevance[segment] ? 
                          audienceAlignment.segment_relevance[segment] : 
                          typeof audienceAlignment.segment_relevance === 'string' ?
                            audienceAlignment.segment_relevance :
                            "Not specified"
                      }
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-700">{audienceAlignment.target_segments}</p>
            )}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Language Appropriateness</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{audienceAlignment.language_appropriateness}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Engagement Potential</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm">{audienceAlignment.engagement_potential}</p>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Targeting Gaps</h3>
          <p className="text-gray-700">{audienceAlignment.targeting_gaps}</p>
        </div>
        
        <div>
          <h3 className="text-lg font-medium mb-2">Audience Recommendations</h3>
          <ul className="list-disc list-inside space-y-1">
            {Array.isArray(audienceAlignment.audience_recommendations) ? (
              audienceAlignment.audience_recommendations.map((recommendation: string, index: number) => (
                <li key={index} className="text-gray-700">{recommendation}</li>
              ))
            ) : (
              <li className="text-gray-700">{audienceAlignment.audience_recommendations}</li>
            )}
          </ul>
        </div>
      </div>
    );
  };
  
  // Render prioritized insights
  const renderInsights = () => {
    if (!prioritizedInsights || !Array.isArray(prioritizedInsights)) {
      return <p>Insights not available for this content.</p>;
    }
    
    return (
      <div className="space-y-6">
        <p className="text-sm text-gray-700 mb-4">
          These prioritized insights are based on our multi-model analysis of your content. 
          Save insights to your task list to action them later.
        </p>
        
        <div className="space-y-4">
          {prioritizedInsights.map((insight: any, index: number) => {
            const isSaved = isInsightSaved(insight.insight_text);
            
            return (
              <Card key={index} className="border-l-4" style={{ borderLeftColor: 
                insight.priority === "high" ? '#f87171' : 
                insight.priority === "medium" ? '#fbbf24' : 
                '#93c5fd' 
              }}>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <Badge className={`${getPriorityColor(insight.priority)}`}>
                        {insight.priority}
                      </Badge>
                      <CardTitle className="text-base">{index + 1}. {insight.insight_text}</CardTitle>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      disabled={isSaved}
                      onClick={() => handleSaveInsight(insight.insight_text, insight.priority as "high" | "medium" | "low")}
                      className="h-8 px-2"
                    >
                      {isSaved ? <BookmarkCheck className="h-4 w-4 text-green-600" /> : <Bookmark className="h-4 w-4" />}
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent className="text-sm">
                  <div className="mb-2">
                    <span className="font-medium">Impact: </span>
                    <span className="text-gray-700">{insight.impact_explanation}</span>
                  </div>
                  
                  <div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="link" className="px-0 h-auto">
                          View Implementation Example
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Implementation Example</DialogTitle>
                          <DialogDescription>
                            Here's how you could implement this insight in your content
                          </DialogDescription>
                        </DialogHeader>
                        <div className="bg-gray-50 p-4 rounded-md text-sm">
                          {insight.implementation_example}
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  };
  
  // Render saved insights
  const renderSavedInsights = () => {
    if (!savedInsights || savedInsights.length === 0) {
      return (
        <div className="text-center py-8">
          <Info className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <h3 className="text-lg font-medium">No saved insights yet</h3>
          <p className="text-gray-600 mt-1">Save insights from the "Prioritized Insights" tab to build your task list.</p>
        </div>
      );
    }
    
    return (
      <div className="space-y-6">
        <p className="text-sm text-gray-700 mb-4">
          These are your saved insights. Mark them as completed when you've implemented them in your content.
        </p>
        
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">Status</TableHead>
              <TableHead>Insight</TableHead>
              <TableHead className="w-24">Priority</TableHead>
              <TableHead className="w-24 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {savedInsights.map((insight) => (
              <TableRow key={insight.id} className={insight.is_completed ? "bg-gray-50" : ""}>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => toggleInsightCompletion(insight.id, !insight.is_completed)}
                  >
                    <CheckCircle2 className={`h-5 w-5 ${insight.is_completed ? "text-green-600" : "text-gray-300"}`} />
                  </Button>
                </TableCell>
                <TableCell className={insight.is_completed ? "line-through text-gray-500" : ""}>
                  {insight.insight_text}
                </TableCell>
                <TableCell>
                  <Badge className={getPriorityColor(insight.priority)}>
                    {insight.priority}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-red-600 hover:text-red-800 hover:bg-red-50"
                    onClick={() => deleteInsight(insight.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Content Analysis Results</CardTitle>
        <CardDescription>
          {analysis.analysis_type === "deep" 
            ? "Comprehensive multi-model analysis of your content" 
            : "Quick analysis of your content"}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 w-full overflow-x-auto flex-wrap justify-start">
            <TabsTrigger value="overview" className="flex-shrink-0">
              Overview
            </TabsTrigger>
            
            {hasMultiModelResults && (
              <>
                <TabsTrigger value="structure" className="flex-shrink-0">
                  Content Structure
                </TabsTrigger>
                <TabsTrigger value="semantics" className="flex-shrink-0">
                  Semantic Analysis
                </TabsTrigger>
                <TabsTrigger value="sentiment" className="flex-shrink-0">
                  Sentiment & Tone
                </TabsTrigger>
                <TabsTrigger value="seo" className="flex-shrink-0">
                  SEO Optimization
                </TabsTrigger>
                <TabsTrigger value="audience" className="flex-shrink-0">
                  Audience Alignment
                </TabsTrigger>
                <TabsTrigger value="insights" className="flex-shrink-0">
                  Prioritized Insights
                </TabsTrigger>
                <TabsTrigger value="saved" className="flex-shrink-0">
                  <div className="flex items-center gap-1">
                    <span>Saved Insights</span>
                    {savedInsights && savedInsights.length > 0 && (
                      <Badge className="ml-1 bg-primary text-white">{savedInsights.length}</Badge>
                    )}
                  </div>
                </TabsTrigger>
              </>
            )}
          </TabsList>
          
          <TabsContent value="overview">
            {renderOverview()}
          </TabsContent>
          
          {hasMultiModelResults && (
            <>
              <TabsContent value="structure">
                {renderStructure()}
              </TabsContent>
              
              <TabsContent value="semantics">
                {renderSemantics()}
              </TabsContent>
              
              <TabsContent value="sentiment">
                {renderSentiment()}
              </TabsContent>
              
              <TabsContent value="seo">
                {renderSEO()}
              </TabsContent>
              
              <TabsContent value="audience">
                {renderAudience()}
              </TabsContent>
              
              <TabsContent value="insights">
                {renderInsights()}
              </TabsContent>
              
              <TabsContent value="saved">
                {renderSavedInsights()}
              </TabsContent>
            </>
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default MultiModelAnalysisResults;
