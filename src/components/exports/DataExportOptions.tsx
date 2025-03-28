
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { AnalysisData } from "@/types/analysis";
import { Download, FileSpreadsheet, Loader2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface DataExportOptionsProps {
  analysis: AnalysisData | null;
}

const DataExportOptions: React.FC<DataExportOptionsProps> = ({ analysis }) => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [fileFormat, setFileFormat] = useState("csv");
  const [includeSections, setIncludeSections] = useState({
    overview: true,
    structure: true,
    semantics: true,
    sentiment: true,
    seo: true,
    audience: true,
    insights: true,
  });

  const prepareDataForExport = () => {
    if (!analysis || !analysis.analysis_results[0]) {
      throw new Error("No analysis data available");
    }

    const resultData = analysis.analysis_results[0];
    let exportData: Record<string, any> = {};
    
    // Basic info
    exportData.metadata = {
      analysis_id: analysis.id,
      url: analysis.url || "HTML Content",
      analysis_type: analysis.analysis_type,
      created_at: analysis.created_at,
      completed_at: analysis.completed_at,
    };

    // Overview data
    if (includeSections.overview && resultData.result_data) {
      exportData.overview = resultData.result_data;
    }

    // Content structure
    if (includeSections.structure && resultData.content_structure) {
      exportData.structure = resultData.content_structure;
    }

    // Semantic analysis
    if (includeSections.semantics && resultData.semantic_analysis) {
      exportData.semantics = resultData.semantic_analysis;
    }

    // Sentiment & tone
    if (includeSections.sentiment && resultData.sentiment_tone) {
      exportData.sentiment = resultData.sentiment_tone;
    }

    // SEO optimization
    if (includeSections.seo && resultData.seo_optimization) {
      exportData.seo = resultData.seo_optimization;
    }

    // Audience alignment
    if (includeSections.audience && resultData.audience_alignment) {
      exportData.audience = resultData.audience_alignment;
    }

    // Prioritized insights
    if (includeSections.insights && resultData.prioritized_insights) {
      exportData.insights = resultData.prioritized_insights;
    }

    return exportData;
  };

  const convertToCSV = (data: Record<string, any>) => {
    // Flattening nested objects for CSV format
    const flattenObject = (obj: Record<string, any>, prefix = '') => {
      return Object.keys(obj).reduce((acc: Record<string, any>, key) => {
        const pre = prefix.length ? `${prefix}_` : '';
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          Object.assign(acc, flattenObject(obj[key], pre + key));
        } else if (Array.isArray(obj[key])) {
          acc[pre + key] = JSON.stringify(obj[key]);
        } else {
          acc[pre + key] = obj[key];
        }
        return acc;
      }, {});
    };

    // Flatten the data structure
    const flatData = flattenObject(data);
    const headers = Object.keys(flatData);
    const values = Object.values(flatData).map(value => 
      typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
    );
    
    return `${headers.join(',')}\n${values.join(',')}`;
  };

  const exportAsCSV = (data: Record<string, any>) => {
    const csvContent = convertToCSV(data);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `analysis-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAsExcel = (data: Record<string, any>) => {
    // For Excel, we'll use a simplified JSON export that can be imported into Excel
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `analysis-export-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = async () => {
    if (!analysis) {
      toast({
        title: "Error",
        description: "No analysis data available to export",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const exportData = prepareDataForExport();
      
      if (fileFormat === "csv") {
        exportAsCSV(exportData);
      } else {
        exportAsExcel(exportData);
      }
      
      toast({
        title: "Export successful",
        description: `Data has been exported as ${fileFormat.toUpperCase()}`,
      });
    } catch (error) {
      console.error("Error exporting data:", error);
      toast({
        title: "Export failed",
        description: "There was an error exporting the data",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">File Format</h3>
        
        <RadioGroup 
          value={fileFormat} 
          onValueChange={setFileFormat}
          className="flex space-x-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="csv" id="csv" />
            <Label htmlFor="csv">CSV</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="excel" id="excel" />
            <Label htmlFor="excel">JSON (for Excel)</Label>
          </div>
        </RadioGroup>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Data Sections</h3>
        <p className="text-sm text-muted-foreground">
          Select which sections to include in your data export
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-overview-data" 
              checked={includeSections.overview}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, overview: !!checked})
              }
            />
            <Label htmlFor="include-overview-data">Overview</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-structure-data" 
              checked={includeSections.structure}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, structure: !!checked})
              }
            />
            <Label htmlFor="include-structure-data">Content Structure</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-semantics-data" 
              checked={includeSections.semantics}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, semantics: !!checked})
              }
            />
            <Label htmlFor="include-semantics-data">Semantic Analysis</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-sentiment-data" 
              checked={includeSections.sentiment}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, sentiment: !!checked})
              }
            />
            <Label htmlFor="include-sentiment-data">Sentiment & Tone</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-seo-data" 
              checked={includeSections.seo}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, seo: !!checked})
              }
            />
            <Label htmlFor="include-seo-data">SEO Optimization</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-audience-data" 
              checked={includeSections.audience}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, audience: !!checked})
              }
            />
            <Label htmlFor="include-audience-data">Audience Alignment</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-insights-data" 
              checked={includeSections.insights}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, insights: !!checked})
              }
            />
            <Label htmlFor="include-insights-data">Prioritized Insights</Label>
          </div>
        </div>
      </div>
      
      <Button 
        onClick={handleExport} 
        disabled={isGenerating}
        className="w-full sm:w-auto"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating Export...
          </>
        ) : (
          <>
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export Data
          </>
        )}
      </Button>
    </div>
  );
};

export default DataExportOptions;
