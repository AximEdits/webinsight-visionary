
import React from "react";
import { 
  ChartContainer, 
  ChartTooltip, 
  ChartTooltipContent 
} from "@/components/ui/chart";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from "recharts";
import { AnalysisData } from "@/types/analysis";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface EnhancedPerformanceChartProps {
  analyses: AnalysisData[];
  className?: string;
}

export default function EnhancedPerformanceChart({ analyses, className }: EnhancedPerformanceChartProps) {
  const [chartType, setChartType] = useState<"bar" | "line" | "radar">("bar");
  
  const chartData = useMemo(() => {
    // Transform analyses into chart data
    return analyses.map(analysis => {
      // Extract results from analysis
      const results = analysis.analysis_results || [];
      
      // Set default scores
      let performanceScore = 0;
      let seoScore = 0;
      let accessibilityScore = 0;
      let contentScore = 0;
      let audienceScore = 0;
      
      // Process each result and extract scores
      results.forEach((result) => {
        const resultData = result.result_data || {};
        
        // Extract performance score
        if (resultData.performance_score !== undefined) {
          performanceScore = Number(resultData.performance_score);
        } else if (resultData.overall_score !== undefined && 
                  (result.content_structure?.type === 'performance' || 
                   Object.keys(resultData).some(key => key.includes('performance')))) {
          performanceScore = Number(resultData.overall_score);
        }
        
        // Extract SEO score
        if (resultData.seo_score !== undefined) {
          seoScore = Number(resultData.seo_score);
        } else if (resultData.overall_score !== undefined && 
                  (result.seo_optimization || 
                   Object.keys(resultData).some(key => key.includes('seo')))) {
          seoScore = Number(resultData.overall_score);
        }
        
        // Extract accessibility score
        if (resultData.accessibility_score !== undefined) {
          accessibilityScore = Number(resultData.accessibility_score);
        } else if (resultData.overall_score !== undefined && 
                  (Object.keys(resultData).some(key => key.includes('accessibility')))) {
          accessibilityScore = Number(resultData.overall_score);
        }
        
        // Extract content score
        if (resultData.content_score !== undefined || resultData.content_quality_score !== undefined) {
          contentScore = Number(resultData.content_score || resultData.content_quality_score);
        } else if (result.sentiment_tone?.engagement_score) {
          contentScore = Number(result.sentiment_tone.engagement_score);
        }
        
        // Extract audience score
        if (resultData.audience_score !== undefined) {
          audienceScore = Number(resultData.audience_score);
        } else if (result.audience_alignment?.alignment_score) {
          audienceScore = Number(result.audience_alignment.alignment_score);
        }
      });
      
      // Extract page URL for display
      const url = new URL(analysis.url || 'https://example.com');
      const displayUrl = url.pathname === '/' ? url.hostname : url.pathname;
      
      // Calculate overall score
      const overallScore = (performanceScore + seoScore + accessibilityScore + contentScore + audienceScore) / 
        (performanceScore && seoScore && accessibilityScore && contentScore && audienceScore ? 5 : 
         [performanceScore, seoScore, accessibilityScore, contentScore, audienceScore].filter(Boolean).length || 1);
      
      return {
        name: displayUrl,
        overall: Math.round(overallScore * 10) / 10,
        performance: Math.round(performanceScore * 10) / 10,
        seo: Math.round(seoScore * 10) / 10,
        accessibility: Math.round(accessibilityScore * 10) / 10,
        content: Math.round(contentScore * 10) / 10,
        audience: Math.round(audienceScore * 10) / 10,
        url: analysis.url,
      };
    });
  }, [analyses]);
  
  // Get average scores for all metrics
  const averageScores = useMemo(() => {
    if (chartData.length === 0) return {};
    
    const scores = chartData.reduce((acc, item) => {
      Object.keys(item).forEach(key => {
        if (key !== 'name' && key !== 'url' && typeof item[key as keyof typeof item] === 'number') {
          acc[key] = (acc[key] || 0) + (item[key as keyof typeof item] as number);
        }
      });
      return acc;
    }, {} as Record<string, number>);
    
    Object.keys(scores).forEach(key => {
      scores[key] = Math.round((scores[key] / chartData.length) * 10) / 10;
    });
    
    return scores;
  }, [chartData]);

  const chartConfig = {
    overall: { 
      label: "Overall",
      color: "#f97316" // orange
    },
    performance: { 
      label: "Performance",
      color: "#a855f7" // purple
    },
    seo: { 
      label: "SEO", 
      color: "#3b82f6" // blue 
    },
    accessibility: { 
      label: "Accessibility",
      color: "#10b981" // green
    },
    content: {
      label: "Content",
      color: "#ec4899" // pink
    },
    audience: {
      label: "Audience",
      color: "#f59e0b" // amber
    }
  };

  if (analyses.length === 0) {
    return null;
  }

  return (
    <Card className={cn("w-full animate-fade-in", className)}>
      <CardHeader>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <CardTitle>Performance Comparison</CardTitle>
            <CardDescription>Compare metrics across analyzed pages</CardDescription>
          </div>
          
          <Tabs value={chartType} onValueChange={(value) => setChartType(value as "bar" | "line" | "radar")}>
            <TabsList>
              <TabsTrigger value="bar">Bar</TabsTrigger>
              <TabsTrigger value="line">Line</TabsTrigger>
              <TabsTrigger value="radar">Radar</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[500px]">
          <ChartContainer config={chartConfig} className="h-full">
            {chartType === "bar" && (
              <BarChart
                data={chartData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 20,
                  bottom: 60
                }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80} 
                  className="text-xs"
                />
                <YAxis 
                  domain={[0, 100]} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-background border border-border p-3 rounded-lg shadow-lg">
                          <p className="text-sm font-medium mb-2">{data.name}</p>
                          {payload.map((entry, index) => (
                            <div key={`item-${index}`} className="flex justify-between items-center mb-1">
                              <div className="flex items-center">
                                <div 
                                  className="w-3 h-3 rounded-full mr-2" 
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-xs">{entry.name}:</span>
                              </div>
                              <span className="text-xs font-medium ml-2">
                                {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}%
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar 
                  dataKey="overall" 
                  fill="var(--color-overall)" 
                  className="animate-fade-in"
                  animationDuration={1000}
                />
                <Bar 
                  dataKey="performance" 
                  fill="var(--color-performance)" 
                  className="animate-fade-in"
                  animationDuration={1000}
                />
                <Bar 
                  dataKey="seo" 
                  fill="var(--color-seo)" 
                  className="animate-fade-in"
                  animationDuration={1000} 
                />
                <Bar 
                  dataKey="accessibility" 
                  fill="var(--color-accessibility)" 
                  className="animate-fade-in"
                  animationDuration={1000}
                />
                <Bar 
                  dataKey="content" 
                  fill="var(--color-content)" 
                  className="animate-fade-in"
                  animationDuration={1000}
                />
                <Bar 
                  dataKey="audience" 
                  fill="var(--color-audience)" 
                  className="animate-fade-in"
                  animationDuration={1000}
                />
              </BarChart>
            )}
            
            {chartType === "line" && (
              <LineChart
                data={chartData}
                margin={{
                  top: 20,
                  right: 30,
                  left: 20,
                  bottom: 60
                }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={80} 
                  className="text-xs"
                />
                <YAxis 
                  domain={[0, 100]} 
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-background border border-border p-3 rounded-lg shadow-lg">
                          <p className="text-sm font-medium mb-2">{data.name}</p>
                          {payload.map((entry, index) => (
                            <div key={`item-${index}`} className="flex justify-between items-center mb-1">
                              <div className="flex items-center">
                                <div 
                                  className="w-3 h-3 rounded-full mr-2" 
                                  style={{ backgroundColor: entry.color }}
                                />
                                <span className="text-xs">{entry.name}:</span>
                              </div>
                              <span className="text-xs font-medium ml-2">
                                {typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}%
                              </span>
                            </div>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="overall" 
                  stroke="var(--color-overall)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="performance" 
                  stroke="var(--color-performance)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="seo" 
                  stroke="var(--color-seo)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="accessibility" 
                  stroke="var(--color-accessibility)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="content" 
                  stroke="var(--color-content)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="audience" 
                  stroke="var(--color-audience)" 
                  activeDot={{ r: 8 }}
                  strokeWidth={2}
                />
              </LineChart>
            )}
            
            {chartType === "radar" && (
              <RadarChart 
                outerRadius={160} 
                width={800} 
                height={500} 
                data={[averageScores as any]}
              >
                <PolarGrid />
                <PolarAngleAxis 
                  dataKey="name" 
                  tickFormatter={(value) => chartConfig[value as keyof typeof chartConfig]?.label || value}
                />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Radar 
                  name="Overall" 
                  dataKey="overall" 
                  stroke="var(--color-overall)" 
                  fill="var(--color-overall)" 
                  fillOpacity={0.6} 
                />
                <Radar 
                  name="Performance" 
                  dataKey="performance" 
                  stroke="var(--color-performance)" 
                  fill="var(--color-performance)" 
                  fillOpacity={0.6} 
                />
                <Radar 
                  name="SEO" 
                  dataKey="seo" 
                  stroke="var(--color-seo)" 
                  fill="var(--color-seo)" 
                  fillOpacity={0.6} 
                />
                <Radar 
                  name="Accessibility" 
                  dataKey="accessibility" 
                  stroke="var(--color-accessibility)" 
                  fill="var(--color-accessibility)" 
                  fillOpacity={0.6} 
                />
                <Radar 
                  name="Content" 
                  dataKey="content" 
                  stroke="var(--color-content)" 
                  fill="var(--color-content)" 
                  fillOpacity={0.6} 
                />
                <Radar 
                  name="Audience" 
                  dataKey="audience" 
                  stroke="var(--color-audience)" 
                  fill="var(--color-audience)" 
                  fillOpacity={0.6} 
                />
                <Legend />
                <Tooltip />
              </RadarChart>
            )}
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
