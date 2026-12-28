create table if not exists public.planner_items (
  user_id uuid references auth.users(id) on delete cascade not null,
  item_key text not null,
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_key)
);
alter table public.planner_items add column if not exists sort_order integer not null default 0;
alter table public.planner_items add column if not exists due_date date;
alter table public.planner_items enable row level security;
create policy "Users can view their own planner items" on public.planner_items for select using (auth.uid() = user_id);
create policy "Users can add their own planner items" on public.planner_items for insert with check (auth.uid() = user_id);
create policy "Users can update their own planner items" on public.planner_items for update using (auth.uid() = user_id);

create table if not exists public.planner_events (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  month_index integer not null,
  title text not null,
  photo_data text,
  updated_at timestamptz not null default now()
);
alter table public.planner_events enable row level security;
create policy "Users can manage their own planner events" on public.planner_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.planner_reflections (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  kind text not null,
  title text not null,
  note text,
  photo_data text,
  updated_at timestamptz not null default now()
);
alter table public.planner_reflections add column if not exists event_date date;
alter table public.planner_reflections enable row level security;
create policy "Users can manage their own planner reflections" on public.planner_reflections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
