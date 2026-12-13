-- PHANTOM CYBER DEFENSE initial schema. Apply with Supabase CLI or SQL editor.
create extension if not exists pgcrypto;
create type public.finding_severity as enum ('informational','low','medium','high','critical');
create type public.record_status as enum ('open','in_progress','resolved','accepted');
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, role text not null default 'user' check (role in ('user','owner')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,display_name,role) values(new.id,coalesce(new.raw_user_meta_data->>'display_name',''), 'user') on conflict(id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create table public.assets (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  asset_type text not null check(asset_type in ('domain','ip','url','application')),
  value text not null, verified_at timestamptz, verification_method text,
  created_at timestamptz not null default now(), unique(user_id,asset_type,value)
);
create table public.asset_verifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade, challenge_hash text not null,
  expires_at timestamptz not null, verified_at timestamptz, created_at timestamptz not null default now()
);
create table public.scans (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid references public.assets(id) on delete set null, tool text not null,
  status text not null default 'completed' check(status in ('queued','running','completed','failed')),
  summary jsonb not null default '{}'::jsonb, source text, created_at timestamptz not null default now()
);
create table public.findings (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid references public.assets(id) on delete set null, scan_id uuid references public.scans(id) on delete set null,
  title text not null, description text, cve_id text, severity public.finding_severity not null default 'informational',
  status public.record_status not null default 'open', evidence jsonb not null default '[]'::jsonb,
  remediation text, due_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.incidents (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, description text, severity public.finding_severity not null default 'medium',
  status public.record_status not null default 'open', assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), resolved_at timestamptz
);
create table public.incident_events (
  id uuid primary key default gen_random_uuid(), incident_id uuid not null references public.incidents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, event_type text not null,
  body text not null, created_at timestamptz not null default now()
);
create table public.iocs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  indicator_type text not null check(indicator_type in ('ip','domain','url','hash','email','other')),
  indicator_value text not null, source text, confidence smallint check(confidence between 0 and 100), notes text,
  created_at timestamptz not null default now(), unique(user_id,indicator_type,indicator_value)
);
create table public.threat_intelligence (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  indicator_type text not null, indicator_value text not null, source text not null, verdict text, confidence smallint check(confidence between 0 and 100),
  raw_result jsonb not null default '{}'::jsonb, retrieved_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table public.monitoring_jobs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  asset_id uuid not null references public.assets(id) on delete cascade, check_type text not null, interval_minutes integer not null default 1440 check(interval_minutes between 60 and 43200),
  enabled boolean not null default true, next_run_at timestamptz, last_run_at timestamptz, created_at timestamptz not null default now()
);
create table public.monitoring_results (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.monitoring_jobs(id) on delete cascade, status text not null, summary jsonb not null default '{}'::jsonb,
  change_detected boolean not null default false, checked_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, body text, read_at timestamptz, created_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, report_type text not null, storage_path text, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
  action text not null, resource_type text, resource_id uuid, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New analysis', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ai_messages (
  id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check(role in ('user','assistant')), content text not null,
  created_at timestamptz not null default now()
);
create table public.bookmarks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  title text not null, url text, category text, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.tool_history (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  tool text not null, input_summary text, result_summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.security_events (
  id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete set null,
  event_type text not null, severity public.finding_severity not null default 'informational',
  details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create index assets_user_idx on public.assets(user_id,created_at desc);
create index findings_user_status_idx on public.findings(user_id,status,severity);
create index incidents_user_status_idx on public.incidents(user_id,status,created_at desc);
create index iocs_user_idx on public.iocs(user_id,indicator_type);
create index notifications_user_unread_idx on public.notifications(user_id,created_at desc) where read_at is null;
create index tool_history_user_idx on public.tool_history(user_id,created_at desc);
create index messages_conversation_idx on public.ai_messages(conversation_id,created_at);
-- Every user-owned table is protected by RLS. Service role keys must never reach the browser.
do $$ declare t text; begin
  foreach t in array array['profiles','assets','asset_verifications','scans','findings','incidents','incident_events','iocs','threat_intelligence','monitoring_jobs','monitoring_results','notifications','reports','audit_logs','ai_conversations','ai_messages','bookmarks','tool_history','security_events'] loop
    execute format('alter table public.%I enable row level security',t);
  end loop;
end $$;
create policy "profiles read own" on public.profiles for select using (auth.uid()=id);
-- Users may create/read their own basic profile, but cannot write the privileged role column.
create policy "profiles insert own as user" on public.profiles for insert with check(auth.uid()=id and role='user');
-- Profile updates are intentionally server-managed until column-level profile editing is introduced.
-- All other rows are scoped to user_id. Incident events additionally require ownership of parent incident.
create policy "assets own" on public.assets for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "asset verifications own" on public.asset_verifications for all using(auth.uid()=user_id) with check(auth.uid()=user_id and exists(select 1 from public.assets a where a.id=asset_id and a.user_id=auth.uid()));
create policy "scans own" on public.scans for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "findings own" on public.findings for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "incidents own" on public.incidents for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "incident events own" on public.incident_events for all using(auth.uid()=user_id and exists(select 1 from public.incidents i where i.id=incident_id and i.user_id=auth.uid())) with check(auth.uid()=user_id and exists(select 1 from public.incidents i where i.id=incident_id and i.user_id=auth.uid()));
create policy "iocs own" on public.iocs for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "threat intel own" on public.threat_intelligence for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "monitoring jobs own" on public.monitoring_jobs for all using(auth.uid()=user_id) with check(auth.uid()=user_id and exists(select 1 from public.assets a where a.id=asset_id and a.user_id=auth.uid()));
create policy "monitoring results own" on public.monitoring_results for all using(auth.uid()=user_id and exists(select 1 from public.monitoring_jobs j where j.id=job_id and j.user_id=auth.uid())) with check(auth.uid()=user_id and exists(select 1 from public.monitoring_jobs j where j.id=job_id and j.user_id=auth.uid()));
create policy "notifications own" on public.notifications for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "reports own" on public.reports for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "audit logs own read" on public.audit_logs for select using(auth.uid()=user_id);
create policy "ai conversations own" on public.ai_conversations for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "ai messages own" on public.ai_messages for all using(auth.uid()=user_id and exists(select 1 from public.ai_conversations c where c.id=conversation_id and c.user_id=auth.uid())) with check(auth.uid()=user_id and exists(select 1 from public.ai_conversations c where c.id=conversation_id and c.user_id=auth.uid()));
create policy "bookmarks own" on public.bookmarks for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "tool history own" on public.tool_history for all using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "security events own read" on public.security_events for select using(auth.uid()=user_id);
