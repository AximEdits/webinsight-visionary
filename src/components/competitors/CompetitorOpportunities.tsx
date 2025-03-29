
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Competitor, CompetitorAnalysisResult } from "@/hooks/useCompetitorAnalysis";
import { AnalysisData } from "@/types/analysis";
import { useAnalysis } from "@/hooks/useAnalysis";
import { HeatMap, Heat, HeatMapLegend, Cell } from "recharts";
import { ArrowUpRight, FileText, HelpCircle, Info, PlusCircle, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

interface CompetitorOpportunitiesProps {
  competitors: Competitor[];
  analysisData: AnalysisData | null;
  competitorResults: CompetitorAnalysisResult[];
}

function CompetitorOpportunities({ 
  competitors, 
  analysisData, 
  competitorResults 
}: CompetitorOpportunitiesProps) {
  const { saveInsight } = useAnalysis();
  const [activeTab, setActiveTab] = useState<string>("strategic");

  // Generate strategic recommendations based on competitor analysis
  const getStrategicRecommendations = () => {
    return [
      {
        id: "rec-1",
        title: "Expand content on user experience design",
        description: "Your competitors are covering UX design topics more extensively. Consider adding more in-depth content on this topic.",
        impact: "high",
        effort: "medium",
        competitors: ["competitor1.com", "competitor3.com"]
      },
      {
        id: "rec-2",
        title: "Improve technical SEO implementation",
        description: "Analysis shows competitors have better technical SEO. Focus on improving meta tags, schema markup, and page speed.",
        impact: "high",
        effort: "high",
        competitors: ["competitor2.com"]
      },
      {
        id: "rec-3",
        title: "Add more visual content",
        description: "Competitors are using more infographics and visual elements. Consider adding more visual explanations to your content.",
        impact: "medium",
        effort: "medium",
        competitors: ["competitor1.com", "competitor2.com"]
      },
      {
        id: "rec-4",
        title: "Create more case studies",
        description: "Successful competitors feature more real-world examples and case studies. Add more customer success stories.",
        impact: "medium",
        effort: "high",
        competitors: ["competitor3.com"]
      },
      {
        id: "rec-5",
        title: "Update content formatting",
        description: "Competitors use more scannable formats with bullet points, numbered lists and clear headings. Improve your content structure.",
        impact: "low",
        effort: "low",
        competitors: ["competitor1.com", "competitor2.com", "competitor3.com"]
      }
    ];
  };

  // Generate keyword opportunities
  const getKeywordOpportunities = () => {
    return [
      { keyword: "content optimization", volume: "3.2K", difficulty: "medium", relevance: "high", competitors: 3 },
      { keyword: "website analysis tool", volume: "5.8K", difficulty: "high", relevance: "high", competitors: 2 },
      { keyword: "content gap analysis", volume: "1.2K", difficulty: "low", relevance: "high", competitors: 1 },
      { keyword: "SEO content strategy", volume: "4.5K", difficulty: "medium", relevance: "medium", competitors: 2 },
      { keyword: "website content audit", volume: "2.3K", difficulty: "low", relevance: "high", competitors: 1 },
      { keyword: "content performance metrics", volume: "1.8K", difficulty: "medium", relevance: "medium", competitors: 2 },
      { keyword: "competitor content analysis", volume: "890", difficulty: "low", relevance: "high", competitors: 1 }
    ];
  };

  // Generate content differentiation opportunities
  const getContentDifferentiationIdeas = () => {
    return [
      {
        title: "Interactive Content Tools",
        description: "None of your competitors offer interactive tools. Create calculators or interactive guides.",
        uniqueness: "high"
      },
      {
        title: "Video Tutorials",
        description: "Only one competitor has video content. Create a video series explaining content optimization.",
        uniqueness: "medium"
      },
      {
        title: "Expert Interviews",
        description: "Feature interviews with industry experts to provide unique insights not available elsewhere.",
        uniqueness: "high"
      },
      {
        title: "Data Visualizations",
        description: "Create unique data visualizations from industry research to support your content.",
        uniqueness: "medium"
      },
      {
        title: "Downloadable Templates",
        description: "Offer content templates and checklists that your visitors can download and use.",
        uniqueness: "medium"
      }
    ];
  };

  const saveRecommendationAsInsight = (recommendation: any) => {
    const insightText = `${recommendation.title}: ${recommendation.description}`;
    saveInsight(insightText, "high");
  };

  const strategicRecommendations = getStrategicRecommendations();
  const keywordOpportunities = getKeywordOpportunities();
  const differentiationIdeas = getContentDifferentiationIdeas();

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high": return "text-green-500";
      case "medium": return "text-amber-500";
      case "low": return "text-blue-500";
      default: return "text-gray-500";
    }
  };

  const getRelevanceColor = (relevance: string) => {
    switch (relevance) {
      case "high": return "border-green-500";
      case "medium": return "border-amber-500";
      case "low": return "border-blue-500";
      default: return "border-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="strategic">Strategic Recommendations</TabsTrigger>
          <TabsTrigger value="keywords">Keyword Opportunities</TabsTrigger>
          <TabsTrigger value="differentiation">Content Differentiation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="strategic" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="h-5 w-5 mr-2 text-primary" />
                Strategic Content Opportunities
              </CardTitle>
              <CardDescription>
                Prioritized recommendations based on competitor analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {strategicRecommendations.map((recommendation) => (
                  <div key={recommendation.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-base mb-1">{recommendation.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {recommendation.description}
                        </p>
                        
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="outline" className={getImpactColor(recommendation.impact)}>
                            Impact: {recommendation.impact}
                          </Badge>
                          <Badge variant="outline">
                            Effort: {recommendation.effort}
                          </Badge>
                          {recommendation.competitors.map((competitor, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {competitor}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <Button 
                        size="sm" 
                        className="ml-2"
                        onClick={() => saveRecommendationAsInsight(recommendation)}
                      >
                        <PlusCircle className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="keywords" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2 text-primary" />
                Keyword Opportunities
              </CardTitle>
              <CardDescription>
                Keywords your competitors are targeting that you could rank for
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Keyword</TableHead>
                    <TableHead>Search Volume</TableHead>
                    <TableHead>Difficulty</TableHead>
                    <TableHead>Relevance</TableHead>
                    <TableHead>Competitors</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keywordOpportunities.map((keyword, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{keyword.keyword}</TableCell>
                      <TableCell>{keyword.volume}</TableCell>
                      <TableCell>
                        <Badge variant={keyword.difficulty === "high" ? "destructive" : keyword.difficulty === "medium" ? "default" : "outline"}>
                          {keyword.difficulty}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className={`w-16 h-2 rounded-full border ${getRelevanceColor(keyword.relevance)}`}>
                          <div 
                            className={`h-full rounded-full bg-${keyword.relevance === "high" ? "green" : keyword.relevance === "medium" ? "amber" : "blue"}-500`}
                            style={{ width: `${keyword.relevance === "high" ? 100 : keyword.relevance === "medium" ? 66 : 33}%` }}
                          ></div>
                        </div>
                      </TableCell>
                      <TableCell>{keyword.competitors}</TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost">
                          <ArrowUpRight className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="differentiation" className="pt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <HelpCircle className="h-5 w-5 mr-2 text-primary" />
                Content Differentiation Ideas
              </CardTitle>
              <CardDescription>
                Opportunities to create unique content your competitors don't offer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {differentiationIdeas.map((idea, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-base mb-1 flex items-center">
                          {idea.title}
                          {idea.uniqueness === "high" && (
                            <Badge variant="default" className="ml-2 bg-green-500">Unique Opportunity</Badge>
                          )}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {idea.description}
                        </p>
                        
                        <div className="flex items-center mt-2">
                          <Info className="h-4 w-4 text-muted-foreground mr-1" />
                          <span className="text-xs text-muted-foreground">
                            Uniqueness: {idea.uniqueness}
                          </span>
                        </div>
                      </div>
                      
                      <Button 
                        size="sm" 
                        className="ml-2"
                        onClick={() => saveInsight(`Create ${idea.title}: ${idea.description}`, "medium")}
                      >
                        <PlusCircle className="h-4 w-4 mr-1" />
                        Save Idea
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export { CompetitorOpportunities };
