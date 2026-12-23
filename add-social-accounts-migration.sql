-- =============================================================================
-- ADD social_accounts COLUMN to settings table
-- Stores up to 3 social media accounts as JSON: {"telegram": ["@user1","@user2"], "whatsapp": ["https://wa.me/1"], "share": ["https://site.com"]}
-- Safe to re-run (idempotent)
-- Run in: Supabase Dashboard → SQL Editor
-- =============================================================================
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS social_accounts text;

-- Migrate existing data: move telegram/whatsapp/share_link into social_accounts JSON format
UPDATE public.settings SET social_accounts = 
  '{"telegram":[' || 
    STRING_AGG(DISTINCT '"' || telegram || '"', ',') || 
  '],"whatsapp":[' || 
    STRING_AGG(DISTINCT '"' || whatsapp || '"', ',') || 
  '],"share":[' || 
    STRING_AGG(DISTINCT '"' || share_link || '"', ',') || 
  ']'
WHERE social_accounts IS NULL AND (telegram IS NOT NULL OR whatsapp IS NOT NULL OR share_link IS NOT NULL);