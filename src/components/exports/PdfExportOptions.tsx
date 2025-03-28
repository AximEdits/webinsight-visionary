
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { AnalysisData } from "@/types/analysis";
import { Check, FileDown, FileType, Loader2 } from "lucide-react";
import { jsPDF } from "jspdf";
import 'jspdf-autotable';

interface PdfExportOptionsProps {
  analysis: AnalysisData | null;
}

const PdfExportOptions: React.FC<PdfExportOptionsProps> = ({ analysis }) => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [includeLogo, setIncludeLogo] = useState(false);
  const [customLogo, setCustomLogo] = useState<File | null>(null);
  const [includeSections, setIncludeSections] = useState({
    overview: true,
    structure: true,
    semantics: true,
    sentiment: true,
    seo: true,
    audience: true,
    insights: true,
  });

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCustomLogo(e.target.files[0]);
    }
  };

  const generatePdf = async () => {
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
      // Create a new PDF document
      const doc = new jsPDF();
      
      // Set up document properties
      const title = analysis.url || "Content Analysis";
      const date = new Date(analysis.created_at).toLocaleDateString();
      
      // Add header with logo if selected
      let yPosition = 20;
      
      if (includeLogo && customLogo) {
        // Convert logo to base64 for embedding
        const reader = new FileReader();
        
        await new Promise<void>((resolve) => {
          reader.onload = (e) => {
            if (e.target?.result) {
              const imgData = e.target.result as string;
              doc.addImage(imgData, 'JPEG', 15, 10, 30, 15);
              resolve();
            }
          };
          reader.readAsDataURL(customLogo);
        });
        
        yPosition = 35;
      }
      
      // Add title and company info
      doc.setFontSize(22);
      doc.text("Content Analysis Report", 105, yPosition, { align: 'center' });
      
      yPosition += 10;
      doc.setFontSize(12);
      doc.text(`Analyzed URL: ${analysis.url || "HTML Content"}`, 105, yPosition, { align: 'center' });
      
      yPosition += 7;
      doc.text(`Analysis Date: ${date}`, 105, yPosition, { align: 'center' });
      
      if (companyName) {
        yPosition += 7;
        doc.text(`Prepared for: ${companyName}`, 105, yPosition, { align: 'center' });
      }
      
      yPosition += 15;
      
      // Add content based on selected sections
      if (includeSections.overview && analysis.analysis_results[0]?.result_data) {
        doc.setFontSize(16);
        doc.text("Content Overview", 15, yPosition);
        
        const resultData = analysis.analysis_results[0].result_data;
        yPosition += 10;
        
        doc.setFontSize(12);
        doc.text("Content Summary:", 15, yPosition);
        yPosition += 7;
        
        // Add content summary with text wrapping
        const summaryLines = doc.splitTextToSize(resultData.content_summary || "Not available", 180);
        doc.text(summaryLines, 15, yPosition);
        yPosition += summaryLines.length * 7 + 7;
        
        // Main topics
        if (resultData.main_topics) {
          doc.text("Main Topics:", 15, yPosition);
          yPosition += 7;
          
          const topics = Array.isArray(resultData.main_topics) 
            ? resultData.main_topics.join(", ") 
            : resultData.main_topics;
            
          const topicLines = doc.splitTextToSize(topics, 180);
          doc.text(topicLines, 15, yPosition);
          yPosition += topicLines.length * 7 + 7;
        }
        
        // Add a page break if needed
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
      }
      
      // Add more sections based on includeSections state
      // (Additional sections would be added here with similar structure)
      
      // Add insights if available and selected
      if (includeSections.insights && analysis.analysis_results[0]?.prioritized_insights) {
        if (yPosition > 220) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(16);
        doc.text("Prioritized Insights", 15, yPosition);
        yPosition += 10;
        
        const insights = analysis.analysis_results[0].prioritized_insights;
        if (Array.isArray(insights)) {
          insights.forEach((insight, index) => {
            // Add page break if needed
            if (yPosition > 250) {
              doc.addPage();
              yPosition = 20;
            }
            
            doc.setFontSize(12);
            doc.text(`${index + 1}. ${insight.insight_text}`, 15, yPosition);
            yPosition += 7;
            
            doc.setFontSize(10);
            doc.text(`Priority: ${insight.priority}`, 20, yPosition);
            yPosition += 5;
            
            if (insight.impact_explanation) {
              const impactLines = doc.splitTextToSize(`Impact: ${insight.impact_explanation}`, 170);
              doc.text(impactLines, 20, yPosition);
              yPosition += impactLines.length * 5 + 5;
            }
          });
        }
      }
      
      // Save the PDF
      doc.save(`content-analysis-${date}.pdf`);
      
      toast({
        title: "Export successful",
        description: "PDF report has been generated and downloaded",
      });
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        title: "Export failed",
        description: "There was an error generating the PDF report",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Branding Options</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name</Label>
            <Input 
              id="company-name" 
              placeholder="Your Company Name" 
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Switch 
                id="include-logo" 
                checked={includeLogo}
                onCheckedChange={setIncludeLogo}
              />
              <Label htmlFor="include-logo">Include Logo</Label>
            </div>
            
            {includeLogo && (
              <div className="pt-2">
                <Input 
                  id="logo-upload" 
                  type="file" 
                  accept="image/*"
                  onChange={handleLogoChange}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended size: 300x150px
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Report Sections</h3>
        <p className="text-sm text-muted-foreground">
          Select which sections to include in your PDF report
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-overview" 
              checked={includeSections.overview}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, overview: !!checked})
              }
            />
            <Label htmlFor="include-overview">Overview</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-structure" 
              checked={includeSections.structure}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, structure: !!checked})
              }
            />
            <Label htmlFor="include-structure">Content Structure</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-semantics" 
              checked={includeSections.semantics}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, semantics: !!checked})
              }
            />
            <Label htmlFor="include-semantics">Semantic Analysis</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-sentiment" 
              checked={includeSections.sentiment}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, sentiment: !!checked})
              }
            />
            <Label htmlFor="include-sentiment">Sentiment & Tone</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-seo" 
              checked={includeSections.seo}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, seo: !!checked})
              }
            />
            <Label htmlFor="include-seo">SEO Optimization</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-audience" 
              checked={includeSections.audience}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, audience: !!checked})
              }
            />
            <Label htmlFor="include-audience">Audience Alignment</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-insights" 
              checked={includeSections.insights}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, insights: !!checked})
              }
            />
            <Label htmlFor="include-insights">Prioritized Insights</Label>
          </div>
        </div>
      </div>
      
      <Button 
        onClick={generatePdf} 
        disabled={isGenerating} 
        className="w-full sm:w-auto"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating PDF...
          </>
        ) : (
          <>
            <FileDown className="mr-2 h-4 w-4" />
            Generate PDF Report
          </>
        )}
      </Button>
    </div>
  );
};

export default PdfExportOptions;
