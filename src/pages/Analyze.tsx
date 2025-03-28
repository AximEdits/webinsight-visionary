
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, FileCode, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useAnalysis } from "@/hooks/useAnalysis";
import MultiModelAnalysisResults from "@/components/MultiModelAnalysisResults";
import UrlAnalysisForm from "@/components/analyze/UrlAnalysisForm";
import HtmlAnalysisForm from "@/components/analyze/HtmlAnalysisForm";
import ApiKeyManager from "@/components/ApiKeyManager";

const Analyze = () => {
  const { isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("url");
  const [settingsTab, setSettingsTab] = useState("analyze");
  const { 
    analysisId, 
    analysisData, 
    analysisLoading,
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
      
      <Tabs value={settingsTab} onValueChange={setSettingsTab} className="w-full">
        <TabsList className="w-full grid grid-cols-2 mb-8">
          <TabsTrigger value="analyze">Analyze Content</TabsTrigger>
          <TabsTrigger value="settings">API Keys & Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="analyze">
          {analysisId && analysisData ? (
            <div className="space-y-8">
              <MultiModelAnalysisResults analysis={analysisData} />
              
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
        </TabsContent>
        
        <TabsContent value="settings">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>API Keys & Settings</CardTitle>
              <CardDescription>
                Manage your API keys and analyze preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ApiKeyManager />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Analyze;
