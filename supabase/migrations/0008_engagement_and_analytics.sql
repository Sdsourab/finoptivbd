-- Finoptiv — community reactions, comments, reviews, GitHub repo URL, and cookie-less analytics
-- Safe to run after 0001_init.sql through 0007_contact_messages.sql.
-- Idempotent.

-- Optional GitHub repository link per article/project so pages can display real live GitHub stars.
alter table public.articles
  add column if not exists github_url text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'articles_safe_github_url_chk'
  ) then
    alter table public.articles
      add constraint articles_safe_github_url_chk
      check (github_url is null or github_url ~* '^https://github\.com/') not valid;
  end if;
end;
$$;

-- 1. Project & site-wide reactions (no login required; privacy-friendly SHA-256 visitor hash)
create table if not exists public.project_reactions (
  id uuid primary key default uuid_generate_v4(),
  article_id uuid references public.articles(id) on delete cascade,
  reaction text not null
    check (reaction in ('star', 'like', 'love', 'insightful', 'rocket')),
  visitor_hash text not null
    check (char_length(visitor_hash) between 16 and 128),
  created_at timestamptz not null default now()
);

create unique index if not exists project_reactions_article_unique_idx
  on public.project_reactions (article_id, reaction, visitor_hash)
  where article_id is not null;

create unique index if not exists project_reactions_site_unique_idx
  on public.project_reactions (reaction, visitor_hash)
  where article_id is null;

create index if not exists project_reactions_article_idx
  on public.project_reactions (article_id);

alter table public.project_reactions enable row level security;

drop policy if exists "admin manage project_reactions" on public.project_reactions;
create policy "admin manage project_reactions" on public.project_reactions
  for all to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));

-- 2. Project comments & general public guestbook (article_id NULL = public site comment)
create table if not exists public.project_comments (
  id uuid primary key default uuid_generate_v4(),
  article_id uuid references public.articles(id) on delete cascade,
  parent_id uuid references public.project_comments(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  author_role text check (author_role is null or char_length(author_role) <= 80),
  body text not null check (char_length(body) between 2 and 1500),
  status text not null default 'approved'
    check (status in ('approved', 'pending', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists project_comments_article_status_idx
  on public.project_comments (article_id, status, created_at desc);

create index if not exists project_comments_parent_idx
  on public.project_comments (parent_id);

alter table public.project_comments enable row level security;

drop policy if exists "public read approved project_comments" on public.project_comments;
create policy "public read approved project_comments" on public.project_comments
  for select using (status = 'approved');

drop policy if exists "admin manage project_comments" on public.project_comments;
create policy "admin manage project_comments" on public.project_comments
  for all to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));

-- 3. Star reviews & testimonials (1-5 stars; article_id NULL = overall Finoptiv review)
create table if not exists public.project_reviews (
  id uuid primary key default uuid_generate_v4(),
  article_id uuid references public.articles(id) on delete cascade,
  reviewer_name text not null check (char_length(reviewer_name) between 1 and 80),
  reviewer_role text check (reviewer_role is null or char_length(reviewer_role) <= 100),
  rating smallint not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 5 and 1200),
  status text not null default 'approved'
    check (status in ('approved', 'pending', 'hidden')),
  created_at timestamptz not null default now()
);

create index if not exists project_reviews_article_status_idx
  on public.project_reviews (article_id, status, created_at desc);

alter table public.project_reviews enable row level security;

drop policy if exists "public read approved project_reviews" on public.project_reviews;
create policy "public read approved project_reviews" on public.project_reviews
  for select using (status = 'approved');

drop policy if exists "admin manage project_reviews" on public.project_reviews;
create policy "admin manage project_reviews" on public.project_reviews
  for all to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));

-- 4. Cookie-less first-party analytics events (admin-only reads)
create table if not exists public.analytics_events (
  id uuid primary key default uuid_generate_v4(),
  session_id text not null check (char_length(session_id) between 8 and 80),
  event_type text not null check (event_type in ('page_view', 'engagement', 'click')),
  path text not null check (char_length(path) between 1 and 300),
  page_title text check (page_title is null or char_length(page_title) <= 200),
  article_id uuid references public.articles(id) on delete set null,
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 120),
  ref_tag text check (ref_tag is null or char_length(ref_tag) <= 80),
  utm_campaign text check (utm_campaign is null or char_length(utm_campaign) <= 80),
  device_type text check (device_type is null or device_type in ('desktop', 'mobile', 'tablet')),
  country text check (country is null or char_length(country) <= 16),
  duration_seconds integer check (duration_seconds is null or (duration_seconds >= 0 and duration_seconds <= 7200)),
  scroll_pct smallint check (scroll_pct is null or (scroll_pct >= 0 and scroll_pct <= 100)),
  target_label text check (target_label is null or char_length(target_label) <= 120),
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_created_at_idx
  on public.analytics_events (created_at desc);

create index if not exists analytics_events_session_idx
  on public.analytics_events (session_id, created_at);

create index if not exists analytics_events_type_path_idx
  on public.analytics_events (event_type, path);

create index if not exists analytics_events_ref_tag_idx
  on public.analytics_events (ref_tag)
  where ref_tag is not null;

alter table public.analytics_events enable row level security;

drop policy if exists "admin manage analytics_events" on public.analytics_events;
create policy "admin manage analytics_events" on public.analytics_events
  for all to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));
