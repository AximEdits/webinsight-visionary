
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { usePrompts } from "@/hooks/usePrompts";
import { CustomPrompt } from "@/types/analysis";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Beaker, Save, Trash2 } from "lucide-react";

const promptTypes = [
  { value: "system", label: "System Prompt" },
  { value: "user", label: "User Prompt" },
];

const modelTypes = [
  { value: "gpt-4o-mini", label: "GPT-4o Mini" },
  { value: "gpt-4o", label: "GPT-4o" },
];

const formSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  description: z.string().optional(),
  prompt_type: z.string().min(1, { message: "Prompt type is required" }),
  prompt_text: z.string().min(1, { message: "Prompt text is required" }),
  model_type: z.string().min(1, { message: "Model type is required" }),
  is_public: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

export default function PromptLaboratory() {
  const { toast } = useToast();
  const { 
    prompts, 
    activePrompt, 
    setActivePrompt,
    createPrompt, 
    updatePrompt, 
    deletePrompt,
    testPrompt,
    testResult,
    isCreating, 
    isUpdating,
    isTesting,
  } = usePrompts();
  const [sampleText, setSampleText] = useState(
    "This is a sample paragraph to test your prompt. Replace it with actual content you want to analyze."
  );
  
  const defaultValues: FormValues = activePrompt ? {
    name: activePrompt.name,
    description: activePrompt.description || "",
    prompt_type: activePrompt.prompt_type,
    prompt_text: activePrompt.prompt_text,
    model_type: activePrompt.model_type,
    is_public: activePrompt.is_public,
  } : {
    name: "",
    description: "",
    prompt_type: "system",
    prompt_text: "You are WebAnalyzer Pro, an advanced content analysis tool. Analyze the provided web content and provide feedback on the following aspects:\n\n1. Content quality\n2. Structure\n3. Clarity\n4. Engagement\n\nProvide specific, actionable recommendations for improvement.",
    model_type: "gpt-4o-mini",
    is_public: false,
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const handleSelectPrompt = (prompt: CustomPrompt) => {
    setActivePrompt(prompt);
    form.reset({
      name: prompt.name,
      description: prompt.description || "",
      prompt_type: prompt.prompt_type,
      prompt_text: prompt.prompt_text,
      model_type: prompt.model_type,
      is_public: prompt.is_public,
    });
  };

  const handleCreateNew = () => {
    setActivePrompt(null);
    form.reset(defaultValues);
  };

  const onSubmit = (values: FormValues) => {
    if (activePrompt) {
      updatePrompt({
        ...activePrompt,
        name: values.name,
        description: values.description || null,
        prompt_type: values.prompt_type,
        prompt_text: values.prompt_text,
        model_type: values.model_type,
        is_public: values.is_public
      });
    } else {
      createPrompt({
        name: values.name,
        description: values.description || null,
        prompt_type: values.prompt_type,
        prompt_text: values.prompt_text,
        model_type: values.model_type,
        is_public: values.is_public
      });
    }
    toast({
      title: activePrompt ? "Prompt updated" : "Prompt created",
      description: activePrompt 
        ? "Your prompt has been successfully updated" 
        : "Your new prompt has been saved",
    });
  };

  const handleTestPrompt = () => {
    const values = form.getValues();
    const testPromptObj: CustomPrompt = activePrompt 
      ? { ...activePrompt, ...values }
      : {
          id: "temp-id",
          user_id: null,
          name: values.name,
          description: values.description || null,
          prompt_type: values.prompt_type,
          prompt_text: values.prompt_text,
          model_type: values.model_type,
          is_public: values.is_public,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        
    testPrompt({ prompt: testPromptObj, sampleText });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Prompt Laboratory</CardTitle>
          <CardDescription>
            Create, test, and save custom prompts for specialized content analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="editor">
            <TabsList className="mb-4">
              <TabsTrigger value="editor">Prompt Editor</TabsTrigger>
              <TabsTrigger value="library">Prompt Library</TabsTrigger>
            </TabsList>
            
            <TabsContent value="editor" className="space-y-4">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Prompt Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My Custom Prompt" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="What this prompt is used for" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="prompt_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Prompt Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select prompt type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {promptTypes.map(type => (
                                <SelectItem key={type.value} value={type.value}>
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            System prompts define the AI's role, user prompts are specific instructions
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="model_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Model</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select AI model" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {modelTypes.map(model => (
                                <SelectItem key={model.value} value={model.value}>
                                  {model.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            GPT-4o is more powerful but more expensive than GPT-4o Mini
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="prompt_text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prompt Text</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter your prompt text..." 
                            className="min-h-[200px] font-mono text-sm"
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Variables like {'{content}'} will be replaced with actual content
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="is_public"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel>Public Prompt</FormLabel>
                          <FormDescription>
                            Make this prompt available to all users
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-between pt-2">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={handleCreateNew}
                    >
                      New Prompt
                    </Button>
                    <div className="space-x-2">
                      <Button 
                        type="button" 
                        variant="secondary"
                        disabled={isTesting}
                        onClick={handleTestPrompt}
                      >
                        <Beaker className="mr-2 h-4 w-4" />
                        Test Prompt
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={isCreating || isUpdating}
                      >
                        <Save className="mr-2 h-4 w-4" />
                        Save Prompt
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
              
              <Card className="mt-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Test Your Prompt</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea 
                    placeholder="Enter sample text to test your prompt..." 
                    className="min-h-[100px]"
                    value={sampleText}
                    onChange={(e) => setSampleText(e.target.value)}
                  />
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button 
                    variant="secondary"
                    disabled={isTesting}
                    onClick={handleTestPrompt}
                  >
                    <Beaker className="mr-2 h-4 w-4" />
                    Test with this Text
                  </Button>
                </CardFooter>
              </Card>
              
              {testResult && (
                <Card className="mt-4 bg-muted/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Test Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap bg-background p-4 rounded-md border text-sm overflow-x-auto">
                      {JSON.stringify(testResult, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="library">
              {!prompts || prompts.length === 0 ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>No prompts found</AlertTitle>
                  <AlertDescription>
                    You haven't created any custom prompts yet. Go to the "Prompt Editor" tab to create your first prompt.
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  {prompts.map(prompt => (
                    <Card 
                      key={prompt.id} 
                      className={`cursor-pointer hover:border-primary/50 transition-colors ${
                        activePrompt?.id === prompt.id ? 'border-primary' : ''
                      }`}
                      onClick={() => handleSelectPrompt(prompt)}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold">{prompt.name}</h4>
                            <p className="text-sm text-muted-foreground">{prompt.description}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              <div className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-md">
                                {promptTypes.find(t => t.value === prompt.prompt_type)?.label || prompt.prompt_type}
                              </div>
                              <div className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-md">
                                {modelTypes.find(m => m.value === prompt.model_type)?.label || prompt.model_type}
                              </div>
                              {prompt.is_public && (
                                <div className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-md">
                                  Public
                                </div>
                              )}
                            </div>
                          </div>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={(e) => {
                              e.stopPropagation();
                              deletePrompt(prompt.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="mt-4">
                          <p className="text-xs text-muted-foreground font-semibold">Prompt Preview:</p>
                          <p className="text-xs text-muted-foreground line-clamp-2 font-mono">
                            {prompt.prompt_text}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
