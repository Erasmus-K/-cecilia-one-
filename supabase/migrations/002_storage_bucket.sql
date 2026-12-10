-- Run in Supabase SQL Editor after 001_cms_schema.sql
-- Creates a public bucket for CMS uploads (images + PDFs)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wnsc-media',
  'wnsc-media',
  true,
  4194304,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read for published site assets
create policy "Public read wnsc-media"
on storage.objects for select
using (bucket_id = 'wnsc-media');

-- Service role bypasses RLS; no anon upload policy (uploads go through CMS API only)
