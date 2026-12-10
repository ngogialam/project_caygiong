CREATE TABLE IF NOT EXISTS public.contact_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL CHECK (char_length(btrim(customer_name)) BETWEEN 2 AND 100),
  phone text NOT NULL CHECK (char_length(btrim(phone)) BETWEEN 8 AND 30),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 2 AND 1000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_leads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.contact_leads FROM anon, authenticated;
GRANT INSERT ON public.contact_leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_leads TO authenticated;

DROP POLICY IF EXISTS "Visitors can submit contact leads" ON public.contact_leads;
CREATE POLICY "Visitors can submit contact leads"
ON public.contact_leads FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Admins can view contact leads" ON public.contact_leads;
CREATE POLICY "Admins can view contact leads"
ON public.contact_leads FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update contact leads" ON public.contact_leads;
CREATE POLICY "Admins can update contact leads"
ON public.contact_leads FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete contact leads" ON public.contact_leads;
CREATE POLICY "Admins can delete contact leads"
ON public.contact_leads FOR DELETE
TO authenticated
USING (public.is_admin());
