
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ChevronDown, ChevronRight, AlertTriangle, Clock } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

interface PerformanceSectionProps {
  performanceData: any;
}

export function PerformanceSection({ performanceData }: PerformanceSectionProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>(null);
  
  // Extract metrics
  const performanceScore = performanceData?.performance_score || performanceData?.overall_score || 0;
  const loadTime = performanceData?.load_time || "Unknown";
  const firstContentfulPaint = performanceData?.first_contentful_paint || "Unknown";
  const largestContentfulPaint = performanceData?.largest_contentful_paint || "Unknown";
  const firstInputDelay = performanceData?.first_input_delay || "Unknown";
  const cumulativeLayoutShift = performanceData?.cumulative_layout_shift || "Unknown";
  const resourceSize = performanceData?.resource_size || performanceData?.total_size || "Unknown";
  
  // Get resource breakdown
  const resourceBreakdown = performanceData?.resource_breakdown || [];
  
  // Get performance issues
  const performanceIssues = performanceData?.performance_issues || [];
  
  // Format size display
  const formatSize = (size: string | number) => {
    if (typeof size === 'number') {
      if (size >= 1048576) {
        return `${(size / 1048576).toFixed(2)} MB`;
      } else if (size >= 1024) {
        return `${(size / 1024).toFixed(2)} KB`;
      } else {
        return `${size} B`;
      }
    }
    return size;
  };
  
  // Format time display
  const formatTime = (time: string | number) => {
    if (typeof time === 'number') {
      return `${time}ms`;
    }
    return time;
  };
  
  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };
  
  // Transform resource breakdown for charting
  const chartData = React.useMemo(() => {
    if (!Array.isArray(resourceBreakdown) || resourceBreakdown.length === 0) {
      // Generate placeholder data if real data isn't available
      return [
        { name: 'HTML', size: 120 },
        { name: 'CSS', size: 80 },
        { name: 'JavaScript', size: 350 },
        { name: 'Images', size: 250 },
        { name: 'Fonts', size: 100 },
        { name: 'Other', size: 50 },
      ];
    }
    
    return resourceBreakdown.map(item => ({
      name: item.type || 'Unknown',
      size: typeof item.size === 'number' ? item.size / 1024 : parseFloat(item.size) || 0,
    }));
  }, [resourceBreakdown]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Performance Score</CardTitle>
            <CardDescription>Page loading and interactivity</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={performanceScore} 
              size="md"
            />
          </CardContent>
        </Card>
        
        <Card className="md:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Core Web Vitals</CardTitle>
            <CardDescription>Key metrics affecting user experience</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>LCP (Largest Contentful Paint)</span>
                  <span className="font-mono">{formatTime(largestContentfulPaint)}</span>
                </div>
                <Progress 
                  value={typeof largestContentfulPaint === 'number' ? 
                    Math.min(100, Math.max(0, 100 - (largestContentfulPaint / 30))) : 70} 
                  className="h-2" 
                />
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>FID (First Input Delay)</span>
                  <span className="font-mono">{formatTime(firstInputDelay)}</span>
                </div>
                <Progress 
                  value={typeof firstInputDelay === 'number' ? 
                    Math.min(100, Math.max(0, 100 - (firstInputDelay / 3))) : 80} 
                  className="h-2" 
                />
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>CLS (Cumulative Layout Shift)</span>
                  <span className="font-mono">{cumulativeLayoutShift}</span>
                </div>
                <Progress 
                  value={typeof cumulativeLayoutShift === 'number' ? 
                    Math.min(100, Math.max(0, 100 - (cumulativeLayoutShift * 100))) : 90} 
                  className="h-2" 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Page Load Time */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Page Load Statistics</CardTitle>
          <CardDescription>Timing and resource metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Total Load Time</span>
              </div>
              <span className="text-xl font-bold">{formatTime(loadTime)}</span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">First Paint</span>
              </div>
              <span className="text-xl font-bold">{formatTime(firstContentfulPaint)}</span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Resource Size</span>
              </div>
              <span className="text-xl font-bold">{formatSize(resourceSize)}</span>
            </div>
            
            <div className="flex flex-col items-center p-3 bg-muted/30 rounded-md">
              <div className="flex items-center mb-1">
                <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                <span className="text-sm font-medium">Request Count</span>
              </div>
              <span className="text-xl font-bold">
                {performanceData?.request_count || "N/A"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Resource Breakdown Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Resource Breakdown</CardTitle>
          <CardDescription>Size of different resource types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" />
                <YAxis label={{ value: 'Size (KB)', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  formatter={(value: any) => [`${value.toFixed(2)} KB`, 'Size']}
                />
                <Bar dataKey="size" fill="var(--color-primary)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      
      {/* Performance Issues */}
      {(Array.isArray(performanceIssues) && performanceIssues.length > 0) && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2 text-yellow-500" />
              Performance Issues
            </CardTitle>
            <CardDescription>Problems affecting page performance</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {performanceIssues.map((issue: any, index: number) => (
                <li key={index} className="p-3 bg-muted/20 rounded-md">
                  <div className="font-medium text-sm">{issue.title || `Issue ${index + 1}`}</div>
                  <p className="text-sm text-muted-foreground">{issue.description}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      
      {/* Performance Recommendations */}
      <Collapsible 
        open={expandedSection === "recommendations"} 
        onOpenChange={() => toggleSection("recommendations")}
        className="border rounded-lg overflow-hidden"
      >
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="lg"
            className="w-full flex items-center justify-between p-4 h-auto"
          >
            <span className="font-medium">Performance Recommendations</span>
            {expandedSection === "recommendations" ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-4 pt-0 bg-muted/10">
          {performanceData?.recommendations ? (
            <ul className="list-disc list-inside space-y-2">
              {Array.isArray(performanceData.recommendations) ? (
                performanceData.recommendations.map((recommendation: string, index: number) => (
                  <li key={index} className="text-sm">{recommendation}</li>
                ))
              ) : (
                <li className="text-sm">{performanceData.recommendations}</li>
              )}
            </ul>
          ) : (
            <div className="text-sm text-muted-foreground">
              <ul className="list-disc list-inside space-y-2">
                <li>Minimize and compress JavaScript and CSS files</li>
                <li>Optimize and compress images</li>
                <li>Implement browser caching for static resources</li>
                <li>Reduce server response time</li>
                <li>Implement lazy loading for below-the-fold content</li>
              </ul>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
