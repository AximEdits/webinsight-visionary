
import { useState } from "react";
import { AnalysisData } from "@/types/analysis";
import ContentRecommendations from "@/components/recommendations/ContentRecommendations";

interface RecommendationsTabProps {
  analysis: AnalysisData;
}

export default function RecommendationsTab({ analysis }: RecommendationsTabProps) {
  // Extract content from the analysis
  const content = analysis.html_content || "";
  
  return (
    <div className="space-y-6">
      <ContentRecommendations 
        analysisId={analysis.id} 
        initialContent={content}
      />
    </div>
  );
}
