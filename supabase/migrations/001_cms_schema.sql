-- WNSC CMS schema (run in Supabase SQL editor or via Supabase CLI)

create extension if not exists "pgcrypto";

create type content_status as enum ('draft', 'published', 'archived');

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  body_html text not null default '',
  featured_image_url text,
  category text,
  author text,
  document_url text,
  status content_status not null default 'draft',
  seo_title text,
  meta_description text,
  og_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_status_published_at_idx on news (status, published_at desc nulls last);
create index if not exists news_category_idx on news (category);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  category text,
  author_org text,
  year integer,
  cover_image_url text,
  file_url text,
  file_type text,
  file_size_bytes bigint,
  tags text[] not null default '{}',
  status content_status not null default 'draft',
  seo_title text,
  meta_description text,
  og_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resources_status_published_at_idx on resources (status, published_at desc nulls last);
create index if not exists resources_category_idx on resources (category);
create index if not exists resources_year_idx on resources (year);

create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  url text not null,
  mime_type text,
  size_bytes bigint,
  uploaded_by uuid references admin_users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists media_created_at_idx on media (created_at desc);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists admin_users_updated_at on admin_users;
create trigger admin_users_updated_at
  before update on admin_users
  for each row execute function set_updated_at();

drop trigger if exists news_updated_at on news;
create trigger news_updated_at
  before update on news
  for each row execute function set_updated_at();

drop trigger if exists resources_updated_at on resources;
create trigger resources_updated_at
  before update on resources
  for each row execute function set_updated_at();
