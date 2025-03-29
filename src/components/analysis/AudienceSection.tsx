
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/analysis/ScoreGauge";
import { ChevronDown, ChevronRight, Users, Target, MessageSquare } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  PieChart, 
  Pie, 
  Cell, 
  Legend, 
  ResponsiveContainer,
  Tooltip
} from "recharts";

interface AudienceSectionProps {
  audienceAlignment: any;
}

export function AudienceSection({ audienceAlignment }: AudienceSectionProps) {
  const [expandedSection, setExpandedSection] = React.useState<string | null>(null);
  
  // Extract metrics
  const alignmentScore = audienceAlignment?.alignment_score || 0;
  const targetSegments = audienceAlignment?.target_segments || [];
  const segmentRelevance = audienceAlignment?.segment_relevance || {};
  const languageAppropriateness = audienceAlignment?.language_appropriateness || "";
  const engagementPotential = audienceAlignment?.engagement_potential || "";
  const targetingGaps = audienceAlignment?.targeting_gaps || "";
  
  // Toggle section expansion
  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };
  
  // Generate segment data for charts
  const segmentData = React.useMemo(() => {
    if (!Array.isArray(targetSegments) || targetSegments.length === 0) {
      // Return dummy data if we don't have real data
      return [
        { name: "General Audience", value: 100, color: "#8b5cf6" }
      ];
    }
    
    // Set of colors for the pie chart slices
    const colors = ["#8b5cf6", "#ea384c", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444"];
    
    return targetSegments.map((segment, index) => {
      // Try to get relevance value if available
      let relevance = 0;
      if (typeof segmentRelevance === 'object') {
        relevance = segmentRelevance[segment] || 
                    (typeof segmentRelevance.relevance === 'number' ? 
                      segmentRelevance.relevance : 
                      ((100 / targetSegments.length) + (Math.random() * 10 - 5))); // Add some randomness for visual interest
      }
      
      // Ensure relevance is a number between 1 and 100
      relevance = Math.max(1, Math.min(100, relevance || ((100 / targetSegments.length) + (Math.random() * 10 - 5))));
      
      return {
        name: segment,
        value: relevance,
        color: colors[index % colors.length]
      };
    });
  }, [targetSegments, segmentRelevance]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Audience Alignment Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Audience Alignment</CardTitle>
            <CardDescription>Content relevance for target audiences</CardDescription>
          </CardHeader>
          <CardContent className="pt-0 flex justify-center">
            <ScoreGauge 
              score={alignmentScore} 
              size="md"
            />
          </CardContent>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Target Audience Segments</CardTitle>
            <CardDescription>Identified audience types</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {Array.isArray(targetSegments) ? (
                targetSegments.length > 0 ? (
                  targetSegments.map((segment, index) => (
                    <Badge key={index} variant="outline" className="bg-primary/10 text-primary">
                      {segment}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No specific audience segments identified</span>
                )
              ) : (
                <span className="text-sm text-muted-foreground">No specific audience segments identified</span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Audience Distribution Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Audience Distribution</CardTitle>
          <CardDescription>Relevance for identified audience segments</CardDescription>
        </CardHeader>
        <CardContent>
          {segmentData.length > 1 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={segmentData}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {segmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend verticalAlign="bottom" height={36} />
                  <Tooltip formatter={(value) => `Relevance: ${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center p-6 text-muted-foreground">
              <Users className="h-12 w-12 mr-4 opacity-50" />
              <div>
                <h4 className="font-medium">General Audience</h4>
                <p className="text-sm">Content seems suitable for a general audience without specific segmentation</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Audience Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              <MessageSquare className="h-4 w-4 mr-2" />
              Language Appropriateness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{languageAppropriateness || "No language appropriateness data available"}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center">
              <Target className="h-4 w-4 mr-2" />
              Engagement Potential
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{engagementPotential || "No engagement potential data available"}</p>
          </CardContent>
        </Card>
      </div>
      
      {/* Targeting Gaps */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Targeting Gaps</CardTitle>
          <CardDescription>Missed opportunities in audience targeting</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{targetingGaps || "No targeting gaps data available"}</p>
        </CardContent>
      </Card>
      
      {/* Audience Recommendations */}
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
            <span className="font-medium">Audience Recommendations</span>
            {expandedSection === "recommendations" ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="p-4 pt-0 bg-muted/10">
          {audienceAlignment?.audience_recommendations ? (
            <ul className="list-disc list-inside space-y-2">
              {Array.isArray(audienceAlignment.audience_recommendations) ? (
                audienceAlignment.audience_recommendations.map((recommendation: string, index: number) => (
                  <li key={index} className="text-sm">{recommendation}</li>
                ))
              ) : (
                <li className="text-sm">{audienceAlignment.audience_recommendations}</li>
              )}
            </ul>
          ) : (
            <div className="text-sm text-muted-foreground">
              <p>No specific audience recommendations available</p>
            </div>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
