
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useAnalysis } from "@/hooks/useAnalysis";
import AnalysisProgress from "@/components/AnalysisProgress";
import UrlAnalysisForm from "@/components/analyze/UrlAnalysisForm";
import HtmlAnalysisForm from "@/components/analyze/HtmlAnalysisForm";

const Analyze = () => {
  const { isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("url");
  const { 
    analysisId, 
    analysisData, 
    startAnalysis, 
    resetAnalysis 
  } = useAnalysis();

  const handleUrlSubmit = async (values: { url: string; analysisType: "quick" | "deep" }) => {
    await startAnalysis({
      url: values.url,
      analysis_type: values.analysisType,
      status: "pending",
    });
  };

  const handleHtmlSubmit = async (values: { html: string; analysisType: "quick" | "deep" }) => {
    await startAnalysis({
      html_content: values.html,
      analysis_type: values.analysisType,
      status: "pending",
    });
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-12">
      <h1 className="text-4xl font-bold text-center mb-8">Web Content Analysis</h1>
      
      {analysisId && analysisData ? (
        <div className="space-y-8">
          <AnalysisProgress analysis={analysisData} />
          
          <div className="flex justify-center mt-8">
            <Button onClick={resetAnalysis}>Start New Analysis</Button>
          </div>
        </div>
      ) : (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle>Analyze Web Content</CardTitle>
            <CardDescription>
              Enter a URL or paste HTML to analyze web content
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full mb-6">
                <TabsTrigger value="url" className="flex-1">
                  <Globe className="mr-2 h-4 w-4" />
                  URL
                </TabsTrigger>
                <TabsTrigger value="html" className="flex-1">
                  <FileCode className="mr-2 h-4 w-4" />
                  HTML
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="url">
                <UrlAnalysisForm onSubmit={handleUrlSubmit} />
              </TabsContent>
              
              <TabsContent value="html">
                <HtmlAnalysisForm onSubmit={handleHtmlSubmit} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Analyze;
