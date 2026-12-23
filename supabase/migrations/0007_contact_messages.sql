-- Finoptiv — in-built contact & project feedback inbox
-- Safe to run after 0001_init.sql through 0006_search_and_indexes.sql.
-- Idempotent.

create table if not exists public.contact_messages (
  id uuid primary key default uuid_generate_v4(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  inquiry_type text not null default 'project'
    check (inquiry_type in ('project', 'feedback', 'question', 'other')),
  subject text not null check (char_length(subject) between 1 and 200),
  message text not null check (char_length(message) between 5 and 3000),
  page_context text,
  timeline text,
  status text not null default 'new'
    check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

create index if not exists contact_messages_status_idx
  on public.contact_messages (status);

alter table public.contact_messages enable row level security;

-- Public cannot read messages; inserts are performed by the backend API
-- (or directly via RLS insert-only policy if ever needed).
drop policy if exists "anyone can send contact message" on public.contact_messages;
create policy "anyone can send contact message" on public.contact_messages
  for insert with check (true);

drop policy if exists "admin manage contact_messages" on public.contact_messages;
create policy "admin manage contact_messages" on public.contact_messages
  for all to authenticated
  using ((select public.is_finoptiv_admin()))
  with check ((select public.is_finoptiv_admin()));
