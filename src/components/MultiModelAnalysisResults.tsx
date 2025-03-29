
import React, { useState } from "react";
import { AnalysisResultsDashboard } from "@/components/analysis/AnalysisResultsDashboard";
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

// Type for expanded sections
type ExpandedSections = {
  [key: string]: boolean;
};

interface MultiModelAnalysisResultsProps {
  analysis: AnalysisData;
}

const MultiModelAnalysisResults: React.FC<MultiModelAnalysisResultsProps> = ({ analysis }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { saveInsight, savedInsights, toggleInsightCompletion, deleteInsight } = useAnalysis();
  const [expandedSections, setExpandedSections] = useState<ExpandedSections>({});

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
            <TabsTrigger value="dashboard" className="flex-shrink-0">
              Dashboard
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
          </TabsList>
          
          <TabsContent value="dashboard">
            <AnalysisResultsDashboard analysis={analysis} />
          </TabsContent>
          
          <TabsContent value="insights">
            {renderInsights(analysis, handleSaveInsight, isInsightSaved)}
          </TabsContent>
          
          <TabsContent value="saved">
            {renderSavedInsights(savedInsights, toggleInsightCompletion, deleteInsight)}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

// Helper function for rendering prioritized insights
const renderInsights = (
  analysis: AnalysisData, 
  handleSaveInsight: (text: string, priority: "high" | "medium" | "low") => void, 
  isInsightSaved: (text: string) => boolean
) => {
  const prioritizedInsights = analysis.analysis_results[0]?.prioritized_insights || [];
  
  if (!prioritizedInsights || !Array.isArray(prioritizedInsights) || prioritizedInsights.length === 0) {
    return <p>Insights not available for this content.</p>;
  }
  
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

// Helper function for rendering saved insights
const renderSavedInsights = (
  savedInsights: any[] | undefined, 
  toggleInsightCompletion: (id: string, isCompleted: boolean) => void, 
  deleteInsight: (id: string) => void
) => {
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

export default MultiModelAnalysisResults;
