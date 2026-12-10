-- exam-quiz 云端进度：在 Supabase 后台 SQL Editor 里整段运行一次。
-- 每个账户一行，data = { "<书 id>": { ans: {题号: 选项}, wrong: {题号: 时间戳}, rm: {题号: 移出错题本的时间戳} } }
create table if not exists public.progress (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 1000000)
);

alter table public.progress enable row level security;

-- 只能读写自己那一行；没登录（anon）什么都碰不到
drop policy if exists "progress own select" on public.progress;
drop policy if exists "progress own insert" on public.progress;
drop policy if exists "progress own update" on public.progress;
create policy "progress own select" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress own insert" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress own update" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;
