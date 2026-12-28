create table if not exists public.planner_items (
  user_id uuid references auth.users(id) on delete cascade not null,
  item_key text not null,
  done boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_key)
);
alter table public.planner_items enable row level security;
create policy "Users can view their own planner items" on public.planner_items for select using (auth.uid() = user_id);
create policy "Users can add their own planner items" on public.planner_items for insert with check (auth.uid() = user_id);
create policy "Users can update their own planner items" on public.planner_items for update using (auth.uid() = user_id);
