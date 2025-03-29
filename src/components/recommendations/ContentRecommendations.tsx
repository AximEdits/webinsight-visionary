
import { useState } from "react";
import { ContentRecommendation, ContentType, useRecommendations } from "@/hooks/useRecommendations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowDownToLine, 
  BookOpen, 
  FileText, 
  LayoutDashboard, 
  LayoutTemplate, 
  Lightbulb, 
  RefreshCw, 
  Search, 
  Wand2 
} from "lucide-react";
import ContentScoreDisplay from "./ContentScoreDisplay";
import RecommendationCard from "./RecommendationCard";
import { useToast } from "@/hooks/use-toast";

interface ContentRecommendationsProps {
  analysisId: string;
  initialContent?: string;
}

export default function ContentRecommendations({
  analysisId,
  initialContent = "",
}: ContentRecommendationsProps) {
  const { toast } = useToast();
  const [content, setContent] = useState(initialContent);
  const [activeTab, setActiveTab] = useState("overview");
  
  const {
    recommendations,
    isLoadingRecommendations,
    generateRecommendations,
    isGenerating,
    implementRecommendation,
    contentType,
    setContentType
  } = useRecommendations(analysisId);

  const handleGenerate = () => {
    if (!content.trim()) {
      toast({
        title: "Missing content",
        description: "Please enter some content to analyze",
        variant: "destructive",
      });
      return;
    }
    
    generateRecommendations({ content });
  };

  const handleImplement = (id: string, implemented: boolean) => {
    if (recommendations?.id) {
      implementRecommendation({ 
        recommendationId: `${recommendations.id}-${id}`, 
        implemented 
      });
    }
  };

  // Function to reset the recommendations view and return to content input
  const resetRecommendationsView = () => {
    // Instead of directly setting recommendations to null (which we can't do),
    // we'll just reload the page with the content form
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      {!recommendations ? (
        <Card>
          <CardHeader>
            <CardTitle>AI Content Recommendations</CardTitle>
            <CardDescription>
              Get AI-powered suggestions to improve your content quality, structure, engagement and SEO
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
              <div className="flex-1">
                <label className="text-sm font-medium mb-1 block">Content Type</label>
                <Select 
                  value={contentType} 
                  onValueChange={(value) => setContentType(value as ContentType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select content type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Content</SelectItem>
                    <SelectItem value="blog">Blog Post</SelectItem>
                    <SelectItem value="landing">Landing Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 md:self-end">
                <Button 
                  variant="outline" 
                  onClick={() => setContent(initialContent)}
                  disabled={isGenerating}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
                <Button 
                  onClick={handleGenerate}
                  disabled={isGenerating}
                >
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate Recommendations
                </Button>
              </div>
            </div>
            
            <Textarea
              placeholder="Enter or paste the content you want to analyze and improve..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[200px]"
            />
            
            <div className="text-sm text-muted-foreground">
              Tip: For best results, include at least a few paragraphs of content. You can paste your full article, blog post, or page content.
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="overview" className="flex gap-1 items-center">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">Overview</span>
                </TabsTrigger>
                <TabsTrigger value="content" className="flex gap-1 items-center">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Content</span>
                </TabsTrigger>
                <TabsTrigger value="structure" className="flex gap-1 items-center">
                  <LayoutTemplate className="h-4 w-4" />
                  <span className="hidden sm:inline">Structure</span>
                </TabsTrigger>
                <TabsTrigger value="topics" className="flex gap-1 items-center">
                  <Lightbulb className="h-4 w-4" />
                  <span className="hidden sm:inline">Topics</span>
                </TabsTrigger>
                <TabsTrigger value="seo" className="flex gap-1 items-center">
                  <Search className="h-4 w-4" />
                  <span className="hidden sm:inline">SEO</span>
                </TabsTrigger>
              </TabsList>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={resetRecommendationsView}
              >
                <ArrowDownToLine className="h-4 w-4 mr-2" />
                New Analysis
              </Button>
            </div>
            
            <TabsContent value="overview">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-4">
                <ContentScoreDisplay scores={recommendations.content_scores} />
                
                <Card>
                  <CardHeader>
                    <CardTitle>Key Recommendations</CardTitle>
                    <CardDescription>
                      Top suggestions across all categories
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {recommendations.recommendations.contentImprovements?.[0] && (
                        <div>
                          <h4 className="text-sm font-medium flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Content Improvement
                          </h4>
                          <p className="text-sm ml-6">{recommendations.recommendations.contentImprovements[0].suggestion}</p>
                        </div>
                      )}
                      
                      {recommendations.recommendations.rewritingProposals?.[0] && (
                        <div>
                          <h4 className="text-sm font-medium flex items-center gap-2">
                            <BookOpen className="h-4 w-4" />
                            Rewriting Suggestion
                          </h4>
                          <p className="text-sm ml-6">{recommendations.recommendations.rewritingProposals[0].suggestion}</p>
                        </div>
                      )}
                      
                      {recommendations.recommendations.structureRecommendations?.[0] && (
                        <div>
                          <h4 className="text-sm font-medium flex items-center gap-2">
                            <LayoutTemplate className="h-4 w-4" />
                            Structure Recommendation
                          </h4>
                          <p className="text-sm ml-6">{recommendations.recommendations.structureRecommendations[0].suggestion}</p>
                        </div>
                      )}
                      
                      {recommendations.recommendations.seoOpportunities?.[0] && (
                        <div>
                          <h4 className="text-sm font-medium flex items-center gap-2">
                            <Search className="h-4 w-4" />
                            SEO Opportunity
                          </h4>
                          <p className="text-sm ml-6">{recommendations.recommendations.seoOpportunities[0].suggestion}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => handleGenerate()}
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Generate New Recommendations
                    </Button>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="content">
              {recommendations.recommendations.contentImprovements && (
                <RecommendationCard
                  title="Content Improvement Suggestions"
                  items={recommendations.recommendations.contentImprovements}
                  type="contentImprovements"
                  onImplement={handleImplement}
                />
              )}
              
              {recommendations.recommendations.rewritingProposals && (
                <RecommendationCard
                  title="Rewriting Proposals"
                  items={recommendations.recommendations.rewritingProposals}
                  type="rewritingProposals"
                  onImplement={handleImplement}
                />
              )}
            </TabsContent>
            
            <TabsContent value="structure">
              {recommendations.recommendations.structureRecommendations && (
                <RecommendationCard
                  title="Structure Recommendations"
                  items={recommendations.recommendations.structureRecommendations}
                  type="structureRecommendations"
                  onImplement={handleImplement}
                />
              )}
            </TabsContent>
            
            <TabsContent value="topics">
              {recommendations.recommendations.topicExpansionIdeas && (
                <RecommendationCard
                  title="Topic Expansion Ideas"
                  items={recommendations.recommendations.topicExpansionIdeas}
                  type="topicExpansionIdeas"
                  onImplement={handleImplement}
                />
              )}
            </TabsContent>
            
            <TabsContent value="seo">
              {recommendations.recommendations.seoOpportunities && (
                <RecommendationCard
                  title="SEO Opportunities"
                  items={recommendations.recommendations.seoOpportunities}
                  type="seoOpportunities"
                  onImplement={handleImplement}
                />
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
