-- Fix Row Level Security policies for leads table

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can submit leads" ON public.leads;
DROP POLICY IF EXISTS "Anyone can view leads" ON public.leads;

-- Ensure RLS is enabled
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anyone to insert leads (public form submissions)
CREATE POLICY "Enable insert for all users" 
ON public.leads 
FOR INSERT 
WITH CHECK (true);

-- Create policy to allow anyone to select leads (for duplicate checking)
CREATE POLICY "Enable select for all users" 
ON public.leads 
FOR SELECT 
USING (true);

-- Grant necessary permissions to authenticated and anonymous users
GRANT INSERT, SELECT ON public.leads TO anon;
GRANT INSERT, SELECT ON public.leads TO authenticated;

-- Also ensure the sequence permissions
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
