
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AnalysisData } from "@/types/analysis";
import { Copy, Download, FileText, Loader2 } from "lucide-react";

interface MarkdownExportOptionsProps {
  analysis: AnalysisData | null;
}

const MarkdownExportOptions: React.FC<MarkdownExportOptionsProps> = ({ analysis }) => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [markdownContent, setMarkdownContent] = useState("");
  const [includeSections, setIncludeSections] = useState({
    overview: true,
    structure: true,
    semantics: true,
    sentiment: true,
    seo: true,
    audience: true,
    insights: true,
  });

  const generateMarkdown = () => {
    if (!analysis || !analysis.analysis_results[0]) {
      throw new Error("No analysis data available");
    }

    const resultData = analysis.analysis_results[0];
    let markdown = `# Content Analysis Report\n\n`;
    
    // Add basic info
    markdown += `**URL:** ${analysis.url || "HTML Content"}\n`;
    markdown += `**Analysis Date:** ${new Date(analysis.created_at).toLocaleDateString()}\n`;
    markdown += `**Analysis Type:** ${analysis.analysis_type}\n\n`;

    // Overview section
    if (includeSections.overview && resultData.result_data) {
      const data = resultData.result_data;
      markdown += `## Content Overview\n\n`;
      
      if (data.content_summary) {
        markdown += `### Content Summary\n\n${data.content_summary}\n\n`;
      }
      
      if (data.main_topics) {
        markdown += `### Main Topics\n\n`;
        if (Array.isArray(data.main_topics)) {
          data.main_topics.forEach(topic => {
            markdown += `- ${topic}\n`;
          });
        } else {
          markdown += data.main_topics + '\n';
        }
        markdown += '\n';
      }
      
      if (data.primary_audience) {
        markdown += `### Primary Audience\n\n${data.primary_audience}\n\n`;
      }
      
      if (data.content_tone) {
        markdown += `### Content Tone\n\n${data.content_tone}\n\n`;
      }
      
      if (data.primary_call_to_action) {
        markdown += `### Primary Call to Action\n\n${data.primary_call_to_action}\n\n`;
      }
    }

    // Content structure section
    if (includeSections.structure && resultData.content_structure) {
      const structure = resultData.content_structure;
      markdown += `## Content Structure\n\n`;
      
      if (structure.structure_score) {
        markdown += `**Structure Score:** ${structure.structure_score}/100\n\n`;
      }
      
      if (structure.heading_structure) {
        markdown += `### Heading Structure\n\n${structure.heading_structure}\n\n`;
      }
      
      if (structure.paragraph_analysis) {
        markdown += `### Paragraph Analysis\n\n${structure.paragraph_analysis}\n\n`;
      }
      
      if (structure.improvement_suggestions) {
        markdown += `### Improvement Suggestions\n\n`;
        
        if (Array.isArray(structure.improvement_suggestions)) {
          structure.improvement_suggestions.forEach((suggestion, index) => {
            markdown += `${index + 1}. ${suggestion}\n`;
          });
        } else {
          markdown += structure.improvement_suggestions + '\n';
        }
        
        markdown += '\n';
      }
    }

    // Semantic analysis section
    if (includeSections.semantics && resultData.semantic_analysis) {
      const semantics = resultData.semantic_analysis;
      markdown += `## Semantic Analysis\n\n`;
      
      if (semantics.relevance_score) {
        markdown += `**Topic Relevance Score:** ${semantics.relevance_score}/100\n`;
      }
      
      if (semantics.coherence_score) {
        markdown += `**Topic Coherence Score:** ${semantics.coherence_score}/100\n\n`;
      }
      
      if (semantics.main_topics) {
        markdown += `### Main Topics\n\n`;
        
        if (Array.isArray(semantics.main_topics)) {
          semantics.main_topics.forEach(topic => {
            markdown += `- ${topic}\n`;
          });
        } else {
          markdown += semantics.main_topics + '\n';
        }
        
        markdown += '\n';
      }
      
      if (semantics.semantic_recommendations) {
        markdown += `### Semantic Recommendations\n\n`;
        
        if (Array.isArray(semantics.semantic_recommendations)) {
          semantics.semantic_recommendations.forEach((recommendation, index) => {
            markdown += `${index + 1}. ${recommendation}\n`;
          });
        } else {
          markdown += semantics.semantic_recommendations + '\n';
        }
        
        markdown += '\n';
      }
    }

    // Add more sections from the analysis

    // Prioritized insights section
    if (includeSections.insights && resultData.prioritized_insights) {
      const insights = resultData.prioritized_insights;
      markdown += `## Prioritized Insights\n\n`;
      
      if (Array.isArray(insights)) {
        insights.forEach((insight, index) => {
          markdown += `### ${index + 1}. ${insight.insight_text}\n\n`;
          markdown += `**Priority:** ${insight.priority}\n\n`;
          
          if (insight.impact_explanation) {
            markdown += `**Impact:** ${insight.impact_explanation}\n\n`;
          }
          
          if (insight.implementation_example) {
            markdown += `**Implementation Example:**\n\`\`\`\n${insight.implementation_example}\n\`\`\`\n\n`;
          }
        });
      }
    }

    return markdown;
  };

  const handleGenerateMarkdown = () => {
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
      const markdown = generateMarkdown();
      setMarkdownContent(markdown);
      
      toast({
        title: "Markdown generated",
        description: "Your content has been converted to Markdown format",
      });
    } catch (error) {
      console.error("Error generating Markdown:", error);
      toast({
        title: "Generation failed",
        description: "There was an error generating the Markdown content",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(markdownContent)
      .then(() => {
        toast({
          title: "Copied to clipboard",
          description: "Markdown content has been copied to your clipboard",
        });
      })
      .catch((err) => {
        console.error("Failed to copy:", err);
        toast({
          title: "Copy failed",
          description: "Failed to copy content to clipboard",
          variant: "destructive",
        });
      });
  };

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `content-analysis-${new Date().toISOString().slice(0, 10)}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Markdown Sections</h3>
        <p className="text-sm text-muted-foreground">
          Select which sections to include in your Markdown export
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-overview-md" 
              checked={includeSections.overview}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, overview: !!checked})
              }
            />
            <Label htmlFor="include-overview-md">Overview</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-structure-md" 
              checked={includeSections.structure}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, structure: !!checked})
              }
            />
            <Label htmlFor="include-structure-md">Content Structure</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-semantics-md" 
              checked={includeSections.semantics}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, semantics: !!checked})
              }
            />
            <Label htmlFor="include-semantics-md">Semantic Analysis</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-sentiment-md" 
              checked={includeSections.sentiment}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, sentiment: !!checked})
              }
            />
            <Label htmlFor="include-sentiment-md">Sentiment & Tone</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-seo-md" 
              checked={includeSections.seo}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, seo: !!checked})
              }
            />
            <Label htmlFor="include-seo-md">SEO Optimization</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-audience-md" 
              checked={includeSections.audience}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, audience: !!checked})
              }
            />
            <Label htmlFor="include-audience-md">Audience Alignment</Label>
          </div>
          
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="include-insights-md" 
              checked={includeSections.insights}
              onCheckedChange={(checked) => 
                setIncludeSections({...includeSections, insights: !!checked})
              }
            />
            <Label htmlFor="include-insights-md">Prioritized Insights</Label>
          </div>
        </div>
      </div>
      
      <Button 
        onClick={handleGenerateMarkdown} 
        disabled={isGenerating}
        className="w-full sm:w-auto"
      >
        {isGenerating ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating Markdown...
          </>
        ) : (
          <>
            <FileText className="mr-2 h-4 w-4" />
            Generate Markdown
          </>
        )}
      </Button>
      
      {markdownContent && (
        <div className="space-y-4">
          <div className="p-1 border rounded-md">
            <Textarea 
              value={markdownContent} 
              readOnly 
              className="font-mono text-sm h-64"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleCopyToClipboard}>
              <Copy className="mr-2 h-4 w-4" />
              Copy to Clipboard
            </Button>
            
            <Button variant="outline" onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Download Markdown File
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkdownExportOptions;
