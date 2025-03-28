
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Upload, Zap, FileCode, Globe, Cog, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import AnalysisProgress from "@/components/AnalysisProgress";

const urlSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL" }),
  analysisType: z.enum(["quick", "deep"]),
});

const htmlSchema = z.object({
  html: z.string().min(50, { message: "HTML content must be at least 50 characters" }),
  analysisType: z.enum(["quick", "deep"]),
});

const Analyze = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { session, isLoading: authLoading } = useAuth();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState("url");
  const [analysisId, setAnalysisId] = useState<string | null>(null);

  const urlForm = useForm<z.infer<typeof urlSchema>>({
    resolver: zodResolver(urlSchema),
    defaultValues: {
      url: "",
      analysisType: "quick",
    },
  });

  const htmlForm = useForm<z.infer<typeof htmlSchema>>({
    resolver: zodResolver(htmlSchema),
    defaultValues: {
      html: "",
      analysisType: "quick",
    },
  });

  // Define a proper type for the analysis data
  type AnalysisData = {
    id: string;
    user_id: string;
    url: string | null;
    html_content: string | null;
    status: string;
    analysis_type: string;
    created_at: string;
    updated_at: string;
    completed_at: string | null;
    analysis_results: {
      id: string;
      analysis_id: string;
      result_data: any;
      created_at: string;
    }[];
  };

  const { data: analysisData, isLoading: analysisLoading } = useQuery({
    queryKey: ["analysis", analysisId],
    queryFn: async () => {
      if (!analysisId) return null;
      
      const { data: analysis, error } = await supabase
        .from("analyses")
        .select("*, analysis_results(*)")
        .eq("id", analysisId)
        .single();
        
      if (error) throw error;
      return analysis as AnalysisData;
    },
    enabled: !!analysisId,
    refetchInterval: (data) => {
      if (!data || data.status === "completed") return false;
      return 2000; // Poll every 2 seconds if not completed
    },
  });

  const handleUrlSubmit = async (values: z.infer<typeof urlSchema>) => {
    if (!session?.user) {
      toast({
        title: "Authentication required",
        description: "Please log in to analyze URLs",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("analyses")
        .insert({
          url: values.url,
          analysis_type: values.analysisType,
          user_id: session.user.id,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setAnalysisId(data.id);
      toast({
        title: "Analysis started",
        description: "Your webpage is being analyzed",
      });

      // Trigger the analysis function
      await supabase.functions.invoke("analyze-content", {
        body: { analysisId: data.id },
      });
    } catch (error) {
      console.error("Error submitting analysis:", error);
      toast({
        title: "Error",
        description: "Failed to start analysis. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleHtmlSubmit = async (values: z.infer<typeof htmlSchema>) => {
    if (!session?.user) {
      toast({
        title: "Authentication required",
        description: "Please log in to analyze HTML content",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("analyses")
        .insert({
          html_content: values.html,
          analysis_type: values.analysisType,
          user_id: session.user.id,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setAnalysisId(data.id);
      toast({
        title: "Analysis started",
        description: "Your HTML content is being analyzed",
      });

      // Trigger the analysis function
      await supabase.functions.invoke("analyze-content", {
        body: { analysisId: data.id },
      });
    } catch (error) {
      console.error("Error submitting HTML analysis:", error);
      toast({
        title: "Error",
        description: "Failed to start analysis. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      htmlForm.setValue("html", content);
    };
    reader.readAsText(file);
  };

  const resetAnalysis = () => {
    setAnalysisId(null);
    urlForm.reset();
    htmlForm.reset();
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
                <Form {...urlForm}>
                  <form onSubmit={urlForm.handleSubmit(handleUrlSubmit)} className="space-y-6">
                    <FormField
                      control={urlForm.control}
                      name="url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div>
                      <button
                        type="button"
                        className="flex items-center text-sm mb-4 text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                      >
                        <Cog className="mr-2 h-4 w-4" />
                        Advanced Options
                        {showAdvanced ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )}
                      </button>
                      
                      {showAdvanced && (
                        <div className="p-4 rounded-md bg-secondary/50 mb-6">
                          <FormField
                            control={urlForm.control}
                            name="analysisType"
                            render={({ field }) => (
                              <FormItem className="space-y-1">
                                <FormLabel>Analysis Type</FormLabel>
                                <div className="flex space-x-4">
                                  <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      value="quick"
                                      checked={field.value === "quick"}
                                      onChange={() => field.onChange("quick")}
                                      className="w-4 h-4 text-primary"
                                    />
                                    <span>Quick Analysis</span>
                                  </label>
                                  <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      value="deep"
                                      checked={field.value === "deep"}
                                      onChange={() => field.onChange("deep")}
                                      className="w-4 h-4 text-primary"
                                    />
                                    <span>Deep Analysis</span>
                                  </label>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-center">
                      <Button type="submit" size="lg" className="w-full sm:w-auto">
                        <Zap className="mr-2 h-4 w-4" />
                        {urlForm.getValues("analysisType") === "quick" ? "Quick Analysis" : "Deep Analysis"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </TabsContent>
              
              <TabsContent value="html">
                <Form {...htmlForm}>
                  <form onSubmit={htmlForm.handleSubmit(handleHtmlSubmit)} className="space-y-6">
                    <FormField
                      control={htmlForm.control}
                      name="html"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>HTML Content</FormLabel>
                          <div className="mb-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => document.getElementById("html-upload")?.click()}
                              className="w-full justify-start"
                            >
                              <Upload className="mr-2 h-4 w-4" />
                              Upload HTML File
                            </Button>
                            <input
                              id="html-upload"
                              type="file"
                              accept=".html,.htm"
                              className="hidden"
                              onChange={handleFileUpload}
                            />
                          </div>
                          <FormControl>
                            <Textarea
                              placeholder="Paste HTML content here"
                              className="min-h-[200px] font-mono text-sm"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div>
                      <button
                        type="button"
                        className="flex items-center text-sm mb-4 text-muted-foreground hover:text-foreground transition-colors"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                      >
                        <Cog className="mr-2 h-4 w-4" />
                        Advanced Options
                        {showAdvanced ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )}
                      </button>
                      
                      {showAdvanced && (
                        <div className="p-4 rounded-md bg-secondary/50 mb-6">
                          <FormField
                            control={htmlForm.control}
                            name="analysisType"
                            render={({ field }) => (
                              <FormItem className="space-y-1">
                                <FormLabel>Analysis Type</FormLabel>
                                <div className="flex space-x-4">
                                  <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      value="quick"
                                      checked={field.value === "quick"}
                                      onChange={() => field.onChange("quick")}
                                      className="w-4 h-4 text-primary"
                                    />
                                    <span>Quick Analysis</span>
                                  </label>
                                  <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                      type="radio"
                                      value="deep"
                                      checked={field.value === "deep"}
                                      onChange={() => field.onChange("deep")}
                                      className="w-4 h-4 text-primary"
                                    />
                                    <span>Deep Analysis</span>
                                  </label>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-center">
                      <Button type="submit" size="lg" className="w-full sm:w-auto">
                        <Zap className="mr-2 h-4 w-4" />
                        {htmlForm.getValues("analysisType") === "quick" ? "Quick Analysis" : "Deep Analysis"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Analyze;
