
-- Create recommendations storage table
CREATE TABLE IF NOT EXISTS public.content_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID NOT NULL REFERENCES public.analyses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  recommendations JSONB NOT NULL,
  content_scores JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table to track which recommendations were implemented
CREATE TABLE IF NOT EXISTS public.recommendation_implementations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id TEXT NOT NULL,
  user_id UUID NOT NULL,
  implemented BOOLEAN NOT NULL DEFAULT false,
  implementation_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on these tables
ALTER TABLE public.content_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendation_implementations ENABLE ROW LEVEL SECURITY;

-- Create policies for content_recommendations
CREATE POLICY "Users can view their own recommendations" 
  ON public.content_recommendations 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own recommendations" 
  ON public.content_recommendations 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create policies for recommendation_implementations
CREATE POLICY "Users can view their own implementation tracking" 
  ON public.recommendation_implementations 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own implementation tracking" 
  ON public.recommendation_implementations 
  FOR ALL USING (auth.uid() = user_id);
