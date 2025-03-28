
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import { useAnalysis } from "@/hooks/useAnalysis";
import PdfExportOptions from "@/components/exports/PdfExportOptions";
import DataExportOptions from "@/components/exports/DataExportOptions";
import MarkdownExportOptions from "@/components/exports/MarkdownExportOptions";
import ApiAccessOptions from "@/components/exports/ApiAccessOptions";
import AnalysisSelector from "@/components/exports/AnalysisSelector";

const Exports = () => {
  const { isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("pdf");
  const { setAnalysisId, analysisData, analysisLoading } = useAnalysis();
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null);

  const handleAnalysisSelected = (analysisId: string) => {
    setSelectedAnalysisId(analysisId);
    setAnalysisId(analysisId);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4" />
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-12">
      <h1 className="text-4xl font-bold text-center mb-8">Export Analysis Results</h1>
      
      <div className="mb-8">
        <AnalysisSelector onAnalysisSelected={handleAnalysisSelected} />
      </div>

      {selectedAnalysisId ? (
        analysisLoading ? (
          <div className="text-center py-8">
            <Loader2 className="animate-spin h-8 w-8 mx-auto mb-4" />
            <p>Loading analysis data...</p>
          </div>
        ) : (
          <>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-4 mb-8">
                <TabsTrigger value="pdf">PDF Report</TabsTrigger>
                <TabsTrigger value="data">CSV/Excel</TabsTrigger>
                <TabsTrigger value="markdown">Markdown</TabsTrigger>
                <TabsTrigger value="api">API Access</TabsTrigger>
              </TabsList>
              
              <TabsContent value="pdf">
                <Card>
                  <CardHeader>
                    <CardTitle>PDF Export</CardTitle>
                    <CardDescription>
                      Create professional PDF reports with customizable branding and sections
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PdfExportOptions analysis={analysisData} />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="data">
                <Card>
                  <CardHeader>
                    <CardTitle>Data Export</CardTitle>
                    <CardDescription>
                      Export analysis data as CSV or Excel for further processing
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <DataExportOptions analysis={analysisData} />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="markdown">
                <Card>
                  <CardHeader>
                    <CardTitle>Markdown Export</CardTitle>
                    <CardDescription>
                      Export analysis as Markdown for easy integration with content systems
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <MarkdownExportOptions analysis={analysisData} />
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="api">
                <Card>
                  <CardHeader>
                    <CardTitle>API Access</CardTitle>
                    <CardDescription>
                      Access analysis data programmatically for custom integrations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ApiAccessOptions analysis={analysisData} />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )
      ) : (
        <div className="text-center py-12 bg-muted/30 rounded-lg">
          <p className="text-lg text-muted-foreground">
            Please select an analysis to view export options
          </p>
        </div>
      )}
    </div>
  );
};

export default Exports;
