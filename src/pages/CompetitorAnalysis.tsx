
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useAnalysis } from "@/hooks/useAnalysis";
import { useCompetitorAnalysis } from "@/hooks/useCompetitorAnalysis";
import { Layout } from "@/components/Layout";
import { CompetitorInputForm } from "@/components/competitors/CompetitorInputForm";
import { CompetitorComparisonDashboard } from "@/components/competitors/CompetitorComparisonDashboard";
import { CompetitorInsights } from "@/components/competitors/CompetitorInsights";
import { CompetitorOpportunities } from "@/components/competitors/CompetitorOpportunities";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

export default function CompetitorAnalysis() {
  const { user } = useAuth();
  const { analysisId, analysisData } = useAnalysis();
  const [activeTab, setActiveTab] = useState<string>("comparison");
  const { 
    competitors, 
    addCompetitor,
    removeCompetitor, 
    isAnalyzing, 
    competitorAnalysisResults 
  } = useCompetitorAnalysis(analysisId);

  if (!user) {
    return (
      <Layout>
        <div className="container max-w-6xl py-6">
          <h1 className="text-3xl font-bold mb-6">Competitor Benchmarking</h1>
          <p>Please sign in to use the competitor analysis feature.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container max-w-6xl py-6">
        <h1 className="text-3xl font-bold mb-6">Competitor Benchmarking</h1>
        
        {!analysisId ? (
          <p className="mb-4">Please complete a content analysis first to enable competitor benchmarking.</p>
        ) : (
          <>
            <CompetitorInputForm 
              onAddCompetitor={addCompetitor} 
              isAnalyzing={isAnalyzing}
              competitorCount={competitors.length}
            />
            
            {isAnalyzing && (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                <p>Analyzing competitor content...</p>
              </div>
            )}
            
            {competitors.length > 0 && !isAnalyzing && (
              <Tabs 
                defaultValue="comparison" 
                value={activeTab}
                onValueChange={setActiveTab}
                className="mt-6"
              >
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="comparison">Comparison</TabsTrigger>
                  <TabsTrigger value="insights">Insights</TabsTrigger>
                  <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
                </TabsList>
                
                <TabsContent value="comparison" className="py-4">
                  <CompetitorComparisonDashboard 
                    competitors={competitors}
                    analysisData={analysisData}
                    competitorResults={competitorAnalysisResults}
                    onRemoveCompetitor={removeCompetitor}
                  />
                </TabsContent>
                
                <TabsContent value="insights" className="py-4">
                  <CompetitorInsights 
                    competitors={competitors}
                    analysisData={analysisData}
                    competitorResults={competitorAnalysisResults}
                  />
                </TabsContent>
                
                <TabsContent value="opportunities" className="py-4">
                  <CompetitorOpportunities 
                    competitors={competitors}
                    analysisData={analysisData}
                    competitorResults={competitorAnalysisResults}
                  />
                </TabsContent>
              </Tabs>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
