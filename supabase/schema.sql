-- ============================================================
-- WorkManager · Supabase SQL Schema
-- Ejecuta este script en: Supabase → SQL Editor → New Query
-- ============================================================

-- Habilitar extensión UUID
create extension if not exists "uuid-ossp";

-- ── PROPIEDADES ──────────────────────────────────────────────
create table if not exists properties (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  address    text not null,
  created_at timestamptz default now()
);

-- ── TRABAJADORES ─────────────────────────────────────────────
create table if not exists workers (
  id         uuid primary key default uuid_generate_v4(),
  name       text not null,
  phone      text not null,
  created_at timestamptz default now()
);

-- ── TRABAJOS ─────────────────────────────────────────────────
create table if not exists jobs (
  id          uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  apt_number  text not null,
  rooms       integer,
  date        date not null,
  task_type   text not null,
  value       numeric(10,2) default 0,
  status      text not null default 'inicio'
                check (status in ('inicio','proceso','terminado')),
  created_at  timestamptz default now()
);

-- ── ASIGNACIONES ─────────────────────────────────────────────
create table if not exists assignments (
  id         uuid primary key default uuid_generate_v4(),
  worker_id  uuid not null references workers(id) on delete cascade,
  created_at timestamptz default now()
);

-- ── ASIGNACION_TRABAJOS (tabla pivote) ───────────────────────
create table if not exists assignment_jobs (
  assignment_id uuid not null references assignments(id) on delete cascade,
  job_id        uuid not null references jobs(id) on delete cascade,
  primary key (assignment_id, job_id)
);

-- ── ÍNDICES ──────────────────────────────────────────────────
create index if not exists idx_jobs_property on jobs(property_id);
create index if not exists idx_jobs_date     on jobs(date);
create index if not exists idx_jobs_status   on jobs(status);
create index if not exists idx_assignments_worker on assignments(worker_id);
create index if not exists idx_assignment_jobs_job on assignment_jobs(job_id);

-- ── ROW LEVEL SECURITY (RLS) ─────────────────────────────────
-- Por ahora abierto para desarrollo. Activar auth en producción.
alter table properties      enable row level security;
alter table workers         enable row level security;
alter table jobs            enable row level security;
alter table assignments     enable row level security;
alter table assignment_jobs enable row level security;

create policy "allow all" on properties      for all using (true) with check (true);
create policy "allow all" on workers         for all using (true) with check (true);
create policy "allow all" on jobs            for all using (true) with check (true);
create policy "allow all" on assignments     for all using (true) with check (true);
create policy "allow all" on assignment_jobs for all using (true) with check (true);

-- ── DATOS DE EJEMPLO ─────────────────────────────────────────
insert into properties (name, address) values
  ('Edificio Los Pinos', 'Calle 45 #12-34, Bogotá'),
  ('Torre Azul', 'Av. El Dorado #90-10, Bogotá');

insert into workers (name, phone) values
  ('Carlos Ramírez', '+57 300 123 4567'),
  ('Ana Torres', '+57 311 987 6543');

insert into jobs (property_id, apt_number, rooms, date, task_type, value, status)
select p.id, '301', 3, current_date, 'Limpieza general', 150000, 'inicio'
from properties p where p.name = 'Edificio Los Pinos' limit 1;

insert into jobs (property_id, apt_number, rooms, date, task_type, value, status)
select p.id, '502', 2, current_date + 1, 'Pintura de sala', 280000, 'proceso'
from properties p where p.name = 'Torre Azul' limit 1;
