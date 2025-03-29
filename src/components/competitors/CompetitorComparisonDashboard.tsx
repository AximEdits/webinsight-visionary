
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AnalysisData } from "@/types/analysis";
import { Competitor, CompetitorAnalysisResult } from "@/hooks/useCompetitorAnalysis";
import { AlertTriangle, Trash2 } from "lucide-react";
import { ContentScoreDisplay } from "@/components/recommendations/ContentScoreDisplay";

interface CompetitorComparisonDashboardProps {
  competitors: Competitor[];
  analysisData: AnalysisData | null;
  competitorResults: CompetitorAnalysisResult[];
  onRemoveCompetitor: (id: string) => void;
}

export function CompetitorComparisonDashboard({ 
  competitors, 
  analysisData, 
  competitorResults,
  onRemoveCompetitor
}: CompetitorComparisonDashboardProps) {
  const [visualizationType, setVisualizationType] = useState<string>("radar");

  // Create a data array for charts that includes your site and competitors
  const getChartData = () => {
    // Start with your site's data if available
    const chartData = analysisData?.analysis_results?.[0]?.prioritized_insights ? [
      {
        name: "Your Site",
        content: 8,
        seo: analysisData.analysis_results[0].seo_optimization?.seo_score / 10 || 7,
        readability: analysisData.analysis_results[0].semantic_analysis?.readability_score / 10 || 7.5,
        engagement: analysisData.analysis_results[0].sentiment_tone?.engagement_score / 10 || 6.5,
        structure: analysisData.analysis_results[0].content_structure?.structure_score / 10 || 7,
        url: analysisData.url || "Your content"
      }
    ] : [
      {
        name: "Your Site",
        content: 7,
        seo: 7,
        readability: 7,
        engagement: 7,
        structure: 7,
        url: "Your content"
      }
    ];

    // Add competitor data
    competitors.forEach(competitor => {
      const result = competitorResults.find(r => r.competitorId === competitor.id);
      
      if (result) {
        chartData.push({
          name: new URL(competitor.url).hostname.replace('www.', ''),
          content: result.contentScore / 10,
          seo: result.seoScore / 10,
          readability: result.readabilityScore / 10,
          engagement: (result.contentAnalysis?.engagement_score || 65) / 10,
          structure: (result.contentStructure?.structure_score || 70) / 10,
          url: competitor.url
        });
      }
    });

    return chartData;
  };

  // Transform data for bar chart format
  const getBarChartData = () => {
    const metrics = ['content', 'seo', 'readability', 'engagement', 'structure'];
    const chartData = metrics.map(metric => {
      const metricData: any = {
        name: metric.charAt(0).toUpperCase() + metric.slice(1),
      };
      
      getChartData().forEach(site => {
        metricData[site.name] = site[metric as keyof typeof site];
      });
      
      return metricData;
    });
    
    return chartData;
  };

  const chartConfig = {
    content: { label: "Content Quality", color: "#8884d8" },
    seo: { label: "SEO", color: "#82ca9d" },
    readability: { label: "Readability", color: "#ffc658" },
    engagement: { label: "Engagement", color: "#ff8042" },
    structure: { label: "Structure", color: "#0088fe" }
  };

  const renderCompetitorCard = (competitor: Competitor) => {
    const result = competitorResults.find(r => r.competitorId === competitor.id);
    const hostname = new URL(competitor.url).hostname.replace('www.', '');
    
    return (
      <Card key={competitor.id} className="mb-4">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-base">{hostname}</CardTitle>
              <CardDescription className="text-xs truncate max-w-[250px]">
                {competitor.url}
              </CardDescription>
            </div>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => onRemoveCompetitor(competitor.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {result ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Content Score</span>
                <span className="text-sm font-bold">{result.contentScore}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">SEO Score</span>
                <span className="text-sm font-bold">{result.seoScore}/100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Readability</span>
                <span className="text-sm font-bold">{result.readabilityScore}/100</span>
              </div>
              
              {result.topKeywords && result.topKeywords.length > 0 && (
                <div className="mt-4">
                  <span className="text-xs font-medium text-muted-foreground">Top Keywords:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {result.topKeywords.slice(0, 5).map((keyword, idx) => (
                      <span key={idx} className="px-2 py-1 text-xs bg-muted rounded-full">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center text-amber-500">
              <AlertTriangle className="h-4 w-4 mr-2" />
              <span className="text-sm">Analysis data not available</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Competitive Benchmark</CardTitle>
            <CardDescription>
              Compare your content metrics against competitors
            </CardDescription>
            <TabsList className="grid w-full grid-cols-2 mt-2">
              <TabsTrigger
                value="radar"
                onClick={() => setVisualizationType("radar")}
                data-state={visualizationType === "radar" ? "active" : ""}
              >
                Radar Chart
              </TabsTrigger>
              <TabsTrigger
                value="bar"
                onClick={() => setVisualizationType("bar")}
                data-state={visualizationType === "bar" ? "active" : ""}
              >
                Bar Chart
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              {visualizationType === "radar" ? (
                <ChartContainer 
                  config={chartConfig} 
                  className="h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart outerRadius="75%" data={getChartData()}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="name" />
                      <PolarRadiusAxis angle={30} domain={[0, 10]} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Radar name="Content" dataKey="content" stroke="#8884d8" fill="#8884d8" fillOpacity={0.2} />
                      <Radar name="SEO" dataKey="seo" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.2} />
                      <Radar name="Readability" dataKey="readability" stroke="#ffc658" fill="#ffc658" fillOpacity={0.2} />
                      <Radar name="Engagement" dataKey="engagement" stroke="#ff8042" fill="#ff8042" fillOpacity={0.2} />
                      <Radar name="Structure" dataKey="structure" stroke="#0088fe" fill="#0088fe" fillOpacity={0.2} />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <ChartContainer 
                  config={chartConfig} 
                  className="h-full"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={getBarChartData()}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 10]} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Legend />
                      {getChartData().map((site, index) => (
                        <Bar 
                          key={site.name} 
                          dataKey={site.name} 
                          fill={index === 0 ? "#8884d8" : `hsl(${150 + index * 60}, 70%, 50%)`} 
                        />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Performance Comparison</CardTitle>
            <CardDescription>
              Detailed score breakdown compared to competitors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-2 pr-4 font-medium">Website</th>
                    <th className="pb-2 px-4 font-medium text-center">Content</th>
                    <th className="pb-2 px-4 font-medium text-center">SEO</th>
                    <th className="pb-2 px-4 font-medium text-center">Readability</th>
                    <th className="pb-2 px-4 font-medium text-center">Engagement</th>
                    <th className="pb-2 pl-4 font-medium text-center">Structure</th>
                  </tr>
                </thead>
                <tbody>
                  {getChartData().map((site, index) => (
                    <tr key={site.name} className={index === 0 ? "bg-muted/50" : "border-t"}>
                      <td className="py-3 pr-4 font-medium">{site.name}</td>
                      <td className="py-3 px-4 text-center">{site.content.toFixed(1)}</td>
                      <td className="py-3 px-4 text-center">{site.seo.toFixed(1)}</td>
                      <td className="py-3 px-4 text-center">{site.readability.toFixed(1)}</td>
                      <td className="py-3 px-4 text-center">{site.engagement.toFixed(1)}</td>
                      <td className="py-3 pl-4 text-center">{site.structure.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-4">
        {/* Your content score */}
        {analysisData?.analysis_results?.[0]?.result_data && (
          <Card>
            <CardHeader>
              <CardTitle>Your Content Score</CardTitle>
            </CardHeader>
            <CardContent>
              {analysisData.analysis_results[0].prioritized_insights && (
                <ContentScoreDisplay 
                  scores={{
                    overall: {
                      currentScore: 7.5,
                      potentialImprovement: 1.5,
                      potentialScore: 9.0
                    },
                    categories: {
                      clarity: { score: 7.8, weight: 0.2, improvementImpact: 1.2 },
                      engagement: { score: 6.5, weight: 0.25, improvementImpact: 2.0 },
                      structure: { score: 7.0, weight: 0.15, improvementImpact: 1.5 },
                      seo: { score: 8.2, weight: 0.2, improvementImpact: 0.8 },
                      value: { score: 7.6, weight: 0.2, improvementImpact: 1.2 }
                    }
                  }} 
                />
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Competitor cards */}
        <div className="space-y-4">
          {competitors.map(competitor => renderCompetitorCard(competitor))}
        </div>
      </div>
    </div>
  );
}
