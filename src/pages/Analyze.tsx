
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, FileCode, Settings, Sliders, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useAnalysis } from "@/hooks/useAnalysis";
import { useTeams } from "@/hooks/useTeams";
import MultiModelAnalysisResults from "@/components/MultiModelAnalysisResults";
import UrlAnalysisForm from "@/components/analyze/UrlAnalysisForm";
import HtmlAnalysisForm from "@/components/analyze/HtmlAnalysisForm";
import ApiKeyManager from "@/components/ApiKeyManager";
import CustomizationManager from "@/components/analyze/CustomizationManager";
import { AnalysisPreset } from "@/types/analysis";

const Analyze = () => {
  const { isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("url");
  const [settingsTab, setSettingsTab] = useState("analyze");
  const [customizationOpen, setCustomizationOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<AnalysisPreset | null>(null);
  const { userTeams } = useTeams();
  
  const { 
    analysisId, 
    analysisData, 
    analysisLoading,
    startAnalysis, 
    resetAnalysis,
    teamId,
    setTeamId
  } = useAnalysis();

  const handleUrlSubmit = async (values: { url: string; analysisType: "quick" | "deep" }) => {
    await startAnalysis({
      url: values.url,
      analysis_type: values.analysisType,
      status: "pending",
      preset_id: selectedPreset?.id,
    });
  };

  const handleHtmlSubmit = async (values: { html: string; analysisType: "quick" | "deep" }) => {
    await startAnalysis({
      html_content: values.html,
      analysis_type: values.analysisType,
      status: "pending",
      preset_id: selectedPreset?.id,
    });
  };

  const handlePresetSelected = (preset: AnalysisPreset) => {
    setSelectedPreset(preset);
  };

  const handleTeamSelected = (selectedTeamId: string | null) => {
    setTeamId(selectedTeamId);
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
            <>
              {customizationOpen && (
                <div className="mb-6">
                  <CustomizationManager 
                    onPresetSelected={handlePresetSelected}
                    selectedPreset={selectedPreset}
                    onTeamSelected={handleTeamSelected}
                    selectedTeamId={teamId}
                  />
                </div>
              )}
              
              <Card className="glass-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle>Analyze Web Content</CardTitle>
                    <CardDescription>
                      Enter a URL or paste HTML to analyze web content
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    {userTeams && userTeams.length > 0 && teamId && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-1"
                      >
                        <Users className="h-4 w-4" />
                        <span>Team Analysis</span>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCustomizationOpen(!customizationOpen)}
                      className="flex items-center gap-1"
                    >
                      <Sliders className="h-4 w-4" />
                      <span>Customize</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedPreset && (
                    <div className="mb-4 p-3 bg-muted/50 rounded-md">
                      <div className="text-sm flex items-center justify-between">
                        <div>
                          <span className="font-semibold">Using template:</span>{" "}
                          {selectedPreset.name}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => setSelectedPreset(null)}
                        >
                          Clear
                        </Button>
                      </div>
                    </div>
                  )}
                  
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
            </>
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
