-- Finoptiv — search coverage, performance indexes, and constraint hardening
-- Safe to run after 0001_init.sql through 0005_admin_storage_security.sql.
-- Idempotent and backwards-compatible with existing rows.

-- Missing query indexes for public and admin endpoints
create index if not exists pipeline_runs_name_last_run_idx
  on public.pipeline_runs (pipeline_name, last_run_at desc);

create index if not exists predictions_predicted_at_idx
  on public.predictions (predicted_at desc);

create index if not exists predictions_article_idx
  on public.predictions (article_id);

create index if not exists gallery_items_sort_order_idx
  on public.gallery_items (sort_order);

create index if not exists download_requests_article_idx
  on public.download_requests (article_id);

create index if not exists download_requests_requested_at_idx
  on public.download_requests (requested_at desc);

-- Partial trigram indexes for published content search
create index if not exists articles_body_trgm_published_idx
  on public.articles using gin (body_markdown gin_trgm_ops)
  where status = 'published';

create index if not exists articles_business_implication_trgm_published_idx
  on public.articles using gin (business_implication gin_trgm_ops)
  where status = 'published';

-- Expand search_articles to include business_implication and data_description.
-- Note: LIKE/ILIKE metacharacters are escaped by the FastAPI /search route
-- using PostgreSQL's default backslash escape character.
create or replace function public.search_articles(search_query text)
returns setof public.articles
language sql
stable
set search_path = public, extensions
as $$
  select *
  from public.articles
  where status = 'published'
    and (
      title ilike '%' || search_query || '%'
      or excerpt ilike '%' || search_query || '%'
      or body_markdown ilike '%' || search_query || '%'
      or problem ilike '%' || search_query || '%'
      or data_description ilike '%' || search_query || '%'
      or method ilike '%' || search_query || '%'
      or result ilike '%' || search_query || '%'
      or business_implication ilike '%' || search_query || '%'
    )
  order by similarity(title, search_query) desc, published_at desc nulls last
  limit 20;
$$;

-- Allow admins to manage download request records via RLS too
drop policy if exists "admin manage download_requests" on public.download_requests;
create policy "admin manage download_requests" on public.download_requests
  for update to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));

drop policy if exists "admin delete download_requests" on public.download_requests;
create policy "admin delete download_requests" on public.download_requests
  for delete to authenticated
  using ((select public.is_finoptiv_admin()));

-- Guard future writes without blocking existing rows
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'services_non_negative_price_chk'
  ) then
    alter table public.services
      add constraint services_non_negative_price_chk
      check (starting_price_usd is null or starting_price_usd >= 0) not valid;
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'articles_safe_external_url_chk'
  ) then
    alter table public.articles
      add constraint articles_safe_external_url_chk
      check (external_url is null or external_url ~* '^https?://') not valid;
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'articles_safe_colab_url_chk'
  ) then
    alter table public.articles
      add constraint articles_safe_colab_url_chk
      check (colab_url is null or colab_url ~* '^https?://') not valid;
  end if;
end;
$$;
