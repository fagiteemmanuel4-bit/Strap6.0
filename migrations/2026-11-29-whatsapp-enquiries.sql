-- Additive WhatsApp enquiry workflow. Existing storefront tables and records are intentionally retained.
CREATE SEQUENCE IF NOT EXISTS public.store_enquiries_reference_seq;
DO $ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='strap_enquiry') THEN CREATE ROLE strap_enquiry NOLOGIN NOBYPASSRLS; END IF; END $;
ALTER ROLE strap_enquiry NOLOGIN NOBYPASSRLS;
GRANT strap_enquiry TO neondb_owner;
CREATE TABLE IF NOT EXISTS public.store_enquiries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference_code text NOT NULL UNIQUE DEFAULT ('ENQ-'||nextval('public.store_enquiries_reference_seq')::text),
 store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE RESTRICT,
 product_id uuid NOT NULL REFERENCES public.store_products(id) ON DELETE RESTRICT,
 product_name text NOT NULL, product_price numeric(14,2) NOT NULL CHECK(product_price>=0),
 quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 99),
 customer_name text NOT NULL CHECK(length(trim(customer_name)) BETWEEN 2 AND 120),
 customer_phone text NOT NULL DEFAULT '', note text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'New' CHECK(status IN ('New','Contacted','Completed','Cancelled')),
 source text NOT NULL DEFAULT 'whatsapp_tap' CHECK(source='whatsapp_tap'),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 merchant_note text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS store_enquiries_store_created_idx ON public.store_enquiries(store_id,created_at DESC);
CREATE INDEX IF NOT EXISTS store_enquiries_store_status_idx ON public.store_enquiries(store_id,status,created_at DESC);
CREATE INDEX IF NOT EXISTS store_enquiries_customer_phone_idx ON public.store_enquiries(store_id,customer_phone);
ALTER TABLE public.store_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_enquiries FORCE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO strap_enquiry;
GRANT SELECT ON public.stores, public.store_products TO strap_enquiry;
GRANT SELECT, INSERT, UPDATE ON public.store_enquiries TO strap_enquiry;
GRANT USAGE, SELECT ON SEQUENCE public.store_enquiries_reference_seq TO strap_enquiry;
DROP POLICY IF EXISTS store_enquiries_public_insert ON public.store_enquiries;
CREATE POLICY store_enquiries_public_insert ON public.store_enquiries FOR INSERT TO strap_enquiry WITH CHECK (
 EXISTS(SELECT 1 FROM public.stores s WHERE s.id=store_id AND s.status='published')
 AND EXISTS(SELECT 1 FROM public.store_products p WHERE p.id=product_id AND p.store_id=store_id AND p.visible=true)
);
DROP POLICY IF EXISTS store_enquiries_merchant_read ON public.store_enquiries;
CREATE POLICY store_enquiries_merchant_read ON public.store_enquiries FOR SELECT TO strap_enquiry USING (
 EXISTS(SELECT 1 FROM public.stores s WHERE s.id=store_id AND s.owner_id=current_setting('app.user_id',true))
);
DROP POLICY IF EXISTS store_enquiries_merchant_update ON public.store_enquiries;
CREATE POLICY store_enquiries_merchant_update ON public.store_enquiries FOR UPDATE TO strap_enquiry USING (
 EXISTS(SELECT 1 FROM public.stores s WHERE s.id=store_id AND s.owner_id=current_setting('app.user_id',true))
) WITH CHECK (
 EXISTS(SELECT 1 FROM public.stores s WHERE s.id=store_id AND s.owner_id=current_setting('app.user_id',true))
);
REVOKE ALL ON public.store_enquiries FROM PUBLIC;
