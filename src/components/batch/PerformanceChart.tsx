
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
  ResponsiveContainer 
} from "recharts";
import { AnalysisData } from "@/types/analysis";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface PerformanceChartProps {
  analyses: AnalysisData[];
  className?: string;
}

// Define the type for result data to include result_type
interface ResultWithType {
  result_type?: string;
  result_data?: {
    overall_score?: number;
    [key: string]: any;
  };
}

export default function PerformanceChart({ analyses, className }: PerformanceChartProps) {
  const chartData = useMemo(() => {
    // Transform analyses into chart data
    return analyses.map(analysis => {
      // Extract results from analysis and ensure they're typed correctly
      const results = analysis.analysis_results || [];
      
      // Set default scores
      let performanceScore = 0;
      let seoScore = 0;
      let accessibilityScore = 0;
      
      // Process each result and extract scores based on key or structure
      results.forEach((result) => {
        const resultData = result.result_data || {};
        
        // Check if the result has performance data
        if (resultData.performance_score !== undefined) {
          performanceScore = Number(resultData.performance_score);
        } else if (resultData.overall_score !== undefined && 
                  (result.content_structure?.type === 'performance' || 
                   Object.keys(resultData).some(key => key.includes('performance')))) {
          performanceScore = Number(resultData.overall_score);
        }
        
        // Check if the result has SEO data
        if (resultData.seo_score !== undefined) {
          seoScore = Number(resultData.seo_score);
        } else if (resultData.overall_score !== undefined && 
                  (result.seo_optimization || 
                   Object.keys(resultData).some(key => key.includes('seo')))) {
          seoScore = Number(resultData.overall_score);
        }
        
        // Check if the result has accessibility data
        if (resultData.accessibility_score !== undefined) {
          accessibilityScore = Number(resultData.accessibility_score);
        } else if (resultData.overall_score !== undefined && 
                  (Object.keys(resultData).some(key => key.includes('accessibility')))) {
          accessibilityScore = Number(resultData.overall_score);
        }
      });
      
      // Extract page URL for display
      const url = new URL(analysis.url || '');
      const displayUrl = url.pathname === '/' ? url.hostname : url.pathname;
      
      return {
        name: displayUrl,
        performance: performanceScore,
        seo: seoScore,
        accessibility: accessibilityScore,
        url: analysis.url,
      };
    });
  }, [analyses]);

  const chartConfig = {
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
    }
  };

  if (analyses.length === 0) {
    return null;
  }

  return (
    <div className={cn("w-full h-[400px] p-4 animate-fade-in", className)}>
      <ChartContainer config={chartConfig} className="h-full">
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
            tickFormatter={(value) => `${value}%`}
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
        </BarChart>
      </ChartContainer>
    </div>
  );
}
