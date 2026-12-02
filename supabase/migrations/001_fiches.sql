-- Fiches anti-arnaques générées par le pipeline.
create table if not exists public.fiches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  statut text not null default 'brouillon' check (statut in ('brouillon', 'publiee', 'rejetee')),
  titre text not null,
  accroche text not null,
  canal text not null,
  scenario text not null,
  signes text[] not null,
  reflexes text[] not null,
  si_victime text[] not null default '{}',
  quiz jsonb not null check (jsonb_typeof(quiz) = 'array' and jsonb_array_length(quiz) = 3),
  source_url text not null unique,
  source_titre text not null,
  source_date timestamptz,
  modele text not null,
  created_at timestamptz not null default now()
);
create index if not exists fiches_statut_date on public.fiches (statut, source_date desc);

-- Articles écartés (hors sujet) : on les mémorise pour ne pas repayer leur analyse.
create table if not exists public.sources_ignorees (
  source_url text primary key,
  source_titre text not null,
  raison text not null,
  created_at timestamptz not null default now()
);

-- Sécurité : le public ne lit que les fiches publiées. Les écritures passent par la clé
-- service_role côté serveur (pipeline et espace équipe), qui contourne RLS.
alter table public.fiches enable row level security;
alter table public.sources_ignorees enable row level security;

drop policy if exists "lecture publique des fiches publiees" on public.fiches;
create policy "lecture publique des fiches publiees" on public.fiches
  for select to anon, authenticated using (statut = 'publiee');
