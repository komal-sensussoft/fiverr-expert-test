-- Add unique constraint to email field to prevent duplicate submissions
ALTER TABLE public.leads 
ADD CONSTRAINT unique_email UNIQUE (email);

-- Create index for better performance on email lookups (if not exists)
CREATE INDEX IF NOT EXISTS idx_leads_email_unique ON public.leads(email);

-- Add a function to check for duplicate emails before insert
CREATE OR REPLACE FUNCTION check_duplicate_email()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if email already exists
  IF EXISTS (SELECT 1 FROM public.leads WHERE email = NEW.email) THEN
    RAISE EXCEPTION 'Email already exists: %', NEW.email;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to check duplicates before insert
DROP TRIGGER IF EXISTS prevent_duplicate_email ON public.leads;
CREATE TRIGGER prevent_duplicate_email
  BEFORE INSERT ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION check_duplicate_email();
