-- ============================================================================
--  Skema Supabase untuk Jadwal Kimmy
--  Jalankan SEKALI: Supabase Dashboard -> SQL Editor -> New query -> tempel -> Run.
--
--  Keamanan: RLS diaktifkan dan TIDAK ada policy publik, jadi tabel ini tidak bisa dibaca/ditulis
--  dari browser. Hanya server (Vercel Function) yang mengaksesnya lewat service_role / secret key.
-- ============================================================================

create table if not exists public.kimmy_schedule (
  id            text primary key,              -- 'th-SHCD32' (theater) / 'ev-7314' (event) / 'lv-idn-2026-11-15-xxxx' (live)
  kind          text not null,                 -- 'theater' | 'event' | 'live' (live streaming Kimmy)
  source_id     text not null,                 -- kode show / id event dari JKT48 Connect
  start_at      timestamptz,
  has_kimmy     boolean not null default false,-- true = Kimmy ada di lineup (tampil di kalender)
  lineup_count  integer not null default 0,
  checked_at    timestamptz not null default now(),
  data          jsonb,                         -- item lengkap (hanya terisi bila has_kimmy = true)
  created_at    timestamptz not null default now()
);

create index if not exists kimmy_schedule_kimmy_idx on public.kimmy_schedule (has_kimmy, start_at);

create table if not exists public.kimmy_meta (
  key         text primary key,
  value       jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.kimmy_schedule enable row level security;
alter table public.kimmy_meta     enable row level security;
-- (sengaja tanpa policy: akses hanya lewat service_role di server)
