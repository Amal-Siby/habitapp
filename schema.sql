-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Habits Table
create table public.habits (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid not null,
    name text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Habit Logs Table
create table public.habit_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid not null,
    habit_id uuid references public.habits(id) on delete cascade not null,
    log_date date not null,
    is_done boolean default false not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Constraints
alter table public.habit_logs
    add constraint unique_user_habit_date unique (user_id, habit_id, log_date);

-- Indexes
create index idx_habit_logs_user_date on public.habit_logs (user_id, log_date);

-- Row Level Security (RLS) is recommended for Supabase, 
-- but since we are handling isolation in the API via user_id from JWT, 
-- we will just enable standard access. 
-- However, for a production Supabase app, enabling RLS is best practice.
-- The prompt asks for "User isolation: users can ONLY access their own data Enforce at DB + API level".
-- "Enforce at DB" usually implies RLS in Supabase context.
-- Let's add RLS policies as a safety measure, assuming the service_role key is used by the backend?
-- Actually, the Prompt says "Supabase Auth (Email + Password)... JWT must be extracted and validated...".
-- If the backend uses the `service_role` key to talk to DB, it bypasses RLS unless we scope it.
-- BUT, if we just use the `anon` key and pass the user's JWT to Supabase library, RLS works automatically.
-- The user requested "Offline JWT verification" in the backend. 
-- This implies the backend might trust the token, extract the ID, and then query the DB:
-- A) As a super-admin (service_role) filtering by `user_id`.
-- B) Forwarding the JWT to Supabase.
-- Because the prompt explicitly asked for Offline Verification and "User Scope... Enforce at DB + API level",
-- simplest and robust approach for the API is Method A: Validate Token -> Extract ID -> Query DB with `user_id` filter.
-- RLS provides the "Enforce at DB" layer.

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

-- Policies (assuming the backend might use a service role or the user token)
-- For simplicity in this specific "Backend API" exercise where we likely use the service key or just explicit filtering:
-- We will strictly rely on the API enforcing the `user_id` filter as requested ("Enforce at DB + API level").
-- But adding RLS policies binding to `auth.uid()` is the "Supabase way".

create policy "Users can see their own habits"
on public.habits for select
using (auth.uid() = user_id);

create policy "Users can insert their own habits"
on public.habits for insert
with check (auth.uid() = user_id);

create policy "Users can update their own habits"
on public.habits for update
using (auth.uid() = user_id);

create policy "Users can delete their own habits"
on public.habits for delete
using (auth.uid() = user_id);

-- Same for logs
create policy "Users can see their own logs"
on public.habit_logs for select
using (auth.uid() = user_id);

create policy "Users can insert their own logs"
on public.habit_logs for insert
with check (auth.uid() = user_id);

create policy "Users can update their own logs"
on public.habit_logs for update
using (auth.uid() = user_id);
