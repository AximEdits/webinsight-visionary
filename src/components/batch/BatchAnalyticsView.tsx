import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { AnalysisData } from "@/types/analysis";

interface BatchAnalyticsViewProps {
  analysisIds?: string[];
}

// Define explicit types for our batch groups
type BatchGroup = {
  date: string;
  ids: string[];
  label: string;
};

// Define type for query return
type BatchQueryResult = BatchGroup[];

const BatchAnalyticsView = ({ analysisIds }: BatchAnalyticsViewProps) => {
  const { user } = useAuth();
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [contentTypeData, setContentTypeData] = useState<any[]>([]);
  const [seoScoreData, setSeoScoreData] = useState<any[]>([]);
  const [sentimentData, setSentimentData] = useState<any[]>([]);
  const [readabilityData, setReadabilityData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");

  // Get completed batch analyses with explicit type annotation and a separate type for the query result
  const batchGroupsQuery = useQuery<BatchQueryResult>({
    queryKey: ["batch-groups", user?.id],
    queryFn: async () => {
      if (!user) return [] as BatchQueryResult;
      
      const { data, error } = await supabase
        .from("analyses")
        .select("id, created_at")
        .eq("user_id", user.id)
        .eq("is_batch", true)
        .eq("status", "completed")
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      // Group by date
      const groups = data.reduce((acc, item) => {
        const date = new Date(item.created_at).toLocaleDateString();
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(item.id);
        return acc;
      }, {} as Record<string, string[]>);
      
      return Object.entries(groups).map(([date, ids]) => ({
        date,
        ids,
        label: `Batch from ${date} (${ids.length} analyses)`
      })) as BatchQueryResult;
    },
    enabled: !!user
  });

  const batchGroups = batchGroupsQuery.data || [];
  const batchesLoading = batchGroupsQuery.isLoading;

  // Get analyses for the selected batch with explicit type annotation
  const batchAnalysesQuery = useQuery<AnalysisData[]>({
    queryKey: ["batch-analyses-detail", selectedBatchId || (analysisIds?.length ? "custom" : null)],
    queryFn: async () => {
      const ids = selectedBatchId 
        ? batchGroups.find(g => g.ids.includes(selectedBatchId))?.ids || []
        : analysisIds || [];
        
      if (ids.length === 0) return [] as AnalysisData[];
      
      const { data, error } = await supabase
        .from("analyses")
        .select("id, url, status, analysis_type, created_at, analysis_results(*)")
        .in("id", ids)
        .eq("status", "completed");
        
      if (error) throw error;
      
      // Transform the data to match AnalysisData structure
      return data.map(item => {
        const analysisResults = (item.analysis_results || []).map((result: any) => ({
          ...result,
          result_data: result.result_data || {}
        }));
        
        return {
          id: item.id,
          url: item.url,
          status: item.status,
          analysis_type: item.analysis_type,
          created_at: item.created_at,
          analysis_results: analysisResults
        } as AnalysisData;
      });
    },
    enabled: !!(selectedBatchId || analysisIds?.length)
  });

  const batchAnalyses = batchAnalysesQuery.data || [];
  const analysesLoading = batchAnalysesQuery.isLoading;

  // Process content type data
  useEffect(() => {
    if (!batchAnalyses || batchAnalyses.length === 0) return;
    
    const contentTypes: Record<string, number> = {};
    const seoScores: number[] = [];
    const sentiments: Record<string, number> = {};
    const readingLevels: Record<string, number> = {};
    
    batchAnalyses.forEach(analysis => {
      const results = analysis.analysis_results || [];
      
      for (const result of results) {
        const tone = result.result_data?.content_tone;
        if (tone) {
          contentTypes[tone] = (contentTypes[tone] || 0) + 1;
        }
        
        if (result.seo_optimization?.seo_score) {
          seoScores.push(result.seo_optimization.seo_score);
        } else if (result.result_data?.seo_quick_check?.seo_score) {
          seoScores.push(result.result_data.seo_quick_check.seo_score);
        }
        
        if (result.sentiment_tone?.overall_sentiment) {
          const sentiment = result.sentiment_tone.overall_sentiment;
          sentiments[sentiment] = (sentiments[sentiment] || 0) + 1;
        }
        
        if (result.semantic_analysis?.readability_level) {
          const level = result.semantic_analysis.readability_level;
          readingLevels[level] = (readingLevels[level] || 0) + 1;
        } else if (result.result_data?.readability_quick_check?.reading_level) {
          const level = result.result_data.readability_quick_check.reading_level;
          readingLevels[level] = (readingLevels[level] || 0) + 1;
        }
      }
    });
    
    setContentTypeData(Object.entries(contentTypes).map(([name, value]) => ({ name, value })));
    
    const seoDistribution: Record<string, number> = {
      "0-20": 0,
      "21-40": 0,
      "41-60": 0,
      "61-80": 0,
      "81-100": 0
    };
    
    seoScores.forEach(score => {
      if (score <= 20) seoDistribution["0-20"]++;
      else if (score <= 40) seoDistribution["21-40"]++;
      else if (score <= 60) seoDistribution["41-60"]++;
      else if (score <= 80) seoDistribution["61-80"]++;
      else seoDistribution["81-100"]++;
    });
    
    setSeoScoreData(Object.entries(seoDistribution).map(([range, count]) => ({
      range,
      count,
      color: getScoreColor(range)
    })));
    
    setSentimentData(Object.entries(sentiments).map(([name, value]) => ({ 
      name, 
      value,
      color: getSentimentColor(name)
    })));
    
    setReadabilityData(Object.entries(readingLevels).map(([name, value]) => ({ 
      name, 
      value,
      color: getReadabilityColor(name)
    })));
  }, [batchAnalyses]);

  // Set the first batch as selected by default
  useEffect(() => {
    if (batchGroups && batchGroups.length > 0 && !selectedBatchId && !analysisIds?.length) {
      setSelectedBatchId(batchGroups[0].ids[0]);
    }
  }, [batchGroups, selectedBatchId, analysisIds]);
  
  // Helper functions for colors
  const getScoreColor = (range: string) => {
    const colors = {
      "0-20": "#ef4444",
      "21-40": "#f97316",
      "41-60": "#eab308",
      "61-80": "#84cc16",
      "81-100": "#22c55e"
    };
    return colors[range as keyof typeof colors] || "#64748b";
  };
  
  const getSentimentColor = (sentiment: string) => {
    const colors: Record<string, string> = {
      "positive": "#22c55e",
      "negative": "#ef4444",
      "neutral": "#64748b",
      "mixed": "#f97316"
    };
    return colors[sentiment.toLowerCase()] || "#64748b";
  };
  
  const getReadabilityColor = (level: string) => {
    const colors: Record<string, string> = {
      "elementary": "#22c55e",
      "middle school": "#84cc16",
      "high school": "#eab308",
      "college": "#f97316",
      "technical": "#ef4444",
      "advanced": "#7c3aed"
    };
    return colors[level.toLowerCase()] || "#64748b";
  };

  if (batchesLoading && !analysisIds?.length) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-60 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      </div>
    );
  }

  if ((!batchGroups || batchGroups.length === 0) && !analysisIds?.length) {
    return (
      <div className="text-center p-8 border rounded-lg bg-muted/30">
        <p className="text-lg font-medium mb-2">No Batch Analysis Data Available</p>
        <p className="text-muted-foreground">Complete a batch analysis to view analytics data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {!analysisIds?.length && (
        <div className="mb-6">
          <label htmlFor="batch-selector" className="text-sm font-medium block mb-2">
            Select Batch Analysis
          </label>
          <Select 
            value={selectedBatchId || ""} 
            onValueChange={(value) => setSelectedBatchId(value || null)}
          >
            <SelectTrigger id="batch-selector">
              <SelectValue placeholder="Select a batch analysis" />
            </SelectTrigger>
            <SelectContent>
              {batchGroups?.map((group, index) => (
                <SelectItem key={index} value={group.ids[0]}>
                  {group.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      
      {analysesLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-60 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      ) : (
        batchAnalyses && batchAnalyses.length > 0 ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Batch Analysis Overview</CardTitle>
                <CardDescription>
                  {batchAnalyses.length} content items analyzed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="w-full grid grid-cols-2 md:grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="seo">SEO Analysis</TabsTrigger>
                    <TabsTrigger value="content">Content Quality</TabsTrigger>
                    <TabsTrigger value="readability">Readability</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="overview" className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Content Tone Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64">
                            <ChartContainer
                              config={{
                                formal: { color: "#8b5cf6" },
                                casual: { color: "#3b82f6" },
                                informative: { color: "#10b981" },
                                persuasive: { color: "#f59e0b" },
                                promotional: { color: "#ef4444" },
                                authoritative: { color: "#6366f1" },
                                conversational: { color: "#22d3ee" },
                                instructional: { color: "#f43f5e" },
                                technical: { color: "#64748b" },
                              }}
                            >
                              <PieChart>
                                <ChartTooltip
                                  content={<ChartTooltipContent />}
                                />
                                <Pie
                                  data={contentTypeData}
                                  dataKey="value"
                                  nameKey="name"
                                  cx="50%"
                                  cy="50%"
                                  outerRadius={80}
                                  label
                                >
                                  {contentTypeData.map((entry, index) => (
                                    <Cell 
                                      key={`cell-${index}`}
                                      fill={[
                                        "#8b5cf6", "#3b82f6", "#10b981", 
                                        "#f59e0b", "#ef4444", "#6366f1",
                                        "#22d3ee", "#f43f5e", "#64748b"
                                      ][index % 9]} 
                                    />
                                  ))}
                                </Pie>
                              </PieChart>
                            </ChartContainer>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Sentiment Distribution</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="h-64">
                            <ChartContainer
                              config={{
                                positive: { color: "#22c55e" },
                                negative: { color: "#ef4444" },
                                neutral: { color: "#64748b" },
                                mixed: { color: "#f97316" },
                              }}
                            >
                              <PieChart>
                                <ChartTooltip
                                  content={<ChartTooltipContent />}
                                />
                                <Pie
                                  data={sentimentData}
                                  dataKey="value"
                                  nameKey="name"
                                  cx="50%"
                                  cy="50%"
                                  outerRadius={80}
                                  label
                                >
                                  {sentimentData.map((entry, index) => (
                                    <Cell 
                                      key={`cell-${index}`}
                                      fill={entry.color} 
                                    />
                                  ))}
                                </Pie>
                              </PieChart>
                            </ChartContainer>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="seo" className="pt-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">SEO Score Distribution</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-80">
                          <ChartContainer
                            config={{
                              "0-20": { color: "#ef4444" },
                              "21-40": { color: "#f97316" },
                              "41-60": { color: "#eab308" },
                              "61-80": { color: "#84cc16" },
                              "81-100": { color: "#22c55e" },
                            }}
                          >
                            <BarChart data={seoScoreData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="range" />
                              <YAxis />
                              <ChartTooltip
                                content={<ChartTooltipContent />}
                              />
                              <Bar dataKey="count" name="Pages">
                                {seoScoreData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`}
                                    fill={entry.color} 
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ChartContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="content" className="pt-4">
                    <div className="grid grid-cols-1 gap-6">
                      <Card>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base">Content Type Analysis</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="text-center text-muted-foreground">
                            Advanced content analysis coming soon
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="readability" className="pt-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Readability Levels</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-80">
                          <ChartContainer
                            config={{
                              "elementary": { color: "#22c55e" },
                              "middle school": { color: "#84cc16" },
                              "high school": { color: "#eab308" },
                              "college": { color: "#f97316" },
                              "technical": { color: "#ef4444" },
                              "advanced": { color: "#7c3aed" },
                            }}
                          >
                            <BarChart data={readabilityData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <ChartTooltip
                                content={<ChartTooltipContent />}
                              />
                              <Legend />
                              <Bar dataKey="value" name="Pages">
                                {readabilityData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`}
                                    fill={entry.color} 
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ChartContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center p-8 border rounded-lg bg-muted/30">
            <p className="text-lg font-medium mb-2">No Analysis Data Available</p>
            <p className="text-muted-foreground">Select a batch to view analytics or complete a batch analysis.</p>
          </div>
        )
      )}
    </div>
  );
};

export default BatchAnalyticsView;
