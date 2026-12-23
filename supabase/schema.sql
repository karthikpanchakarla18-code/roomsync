-- RoomSync PostgreSQL schema. Apply in Supabase SQL Editor.
create extension if not exists pgcrypto;
create type public.member_role as enum ('admin','member');
create type public.work_status as enum ('pending','in_progress','completed','overdue','reassigned');
create type public.maintenance_status as enum ('reported','in_progress','resolved');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '', email text not null default '', phone text,
  avatar_url text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.rooms (
  id uuid primary key default gen_random_uuid(), name text not null, address text not null default '', building_name text,
  city text, state text, pin_code text, capacity integer not null default 2 check (capacity > 0), monthly_rent numeric(12,2) not null default 0,
  security_deposit numeric(12,2) not null default 0, electricity_info text, water_charges numeric(12,2) not null default 0,
  wifi_charges numeric(12,2) not null default 0, maintenance_charges numeric(12,2) not null default 0, joined_on date,
  rules text, owner_name text, owner_phone text, photos text[] not null default '{}', created_by uuid not null references public.users(id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.room_members (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade, role public.member_role not null default 'member',
  joined_at date not null default current_date, emergency_contact text, rent_contribution numeric(12,2) not null default 0,
  extra_permissions text[] not null default '{}', is_active boolean not null default true, unique(room_id,user_id)
);
create table public.roommate_profiles (
  user_id uuid primary key references public.users(id) on delete cascade, bio text, emergency_contact text,
  availability text not null default 'Present', return_date date, availability_note text, updated_at timestamptz not null default now()
);
create table public.work_assignments (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null, description text, assigned_to uuid references public.users(id) on delete set null,
  category text not null default 'General', assignment_date date not null default current_date, due_date date not null,
  priority text not null default 'Medium' check(priority in ('Low','Medium','High')), frequency text not null default 'Once',
  status public.work_status not null default 'pending', created_by uuid not null references public.users(id), completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.work_history (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  assignment_id uuid references public.work_assignments(id) on delete set null, assignment_title text not null default '', actor_id uuid references public.users(id),
  action text not null, previous_assignee uuid references public.users(id), new_assignee uuid references public.users(id),
  changes jsonb not null default '{}', created_at timestamptz not null default now()
);
create table public.work_rotation_settings (
  room_id uuid primary key references public.rooms(id) on delete cascade, enabled boolean not null default false,
  categories text[] not null default '{}', last_assignee uuid references public.users(id), updated_at timestamptz not null default now()
);
create table public.expenses (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  name text not null, amount numeric(12,2) not null check(amount >= 0), paid_by uuid references public.users(id), expense_date date not null default current_date,
  category text not null default 'Other', description text, payment_status text not null default 'unpaid' check(payment_status in ('paid','unpaid','partial')),
  receipt_url text, created_by uuid not null references public.users(id), created_at timestamptz not null default now()
);
create table public.expense_splits (
  id uuid primary key default gen_random_uuid(), expense_id uuid not null references public.expenses(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade, amount numeric(12,2) not null check(amount >= 0), paid_amount numeric(12,2) not null default 0,
  unique(expense_id,user_id)
);
create table public.announcements (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null, body text not null, created_by uuid not null references public.users(id), created_at timestamptz not null default now()
);
create table public.announcement_reads (
  announcement_id uuid not null references public.announcements(id) on delete cascade, user_id uuid not null references public.users(id) on delete cascade,
  read_at timestamptz not null default now(), primary key(announcement_id,user_id)
);
create table public.shopping_items (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  name text not null, quantity text not null default '1', assigned_to uuid references public.users(id), purchased boolean not null default false,
  added_by uuid not null references public.users(id), created_at timestamptz not null default now()
);
create table public.maintenance_requests (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null, description text, image_url text, reported_by uuid not null references public.users(id),
  status public.maintenance_status not null default 'reported', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.room_rules (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  title text not null, body text not null, created_by uuid not null references public.users(id), updated_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade, title text not null, body text not null,
  kind text not null default 'general', read_at timestamptz, created_at timestamptz not null default now()
);
create table public.invitation_codes (
  id uuid primary key default gen_random_uuid(), room_id uuid not null references public.rooms(id) on delete cascade,
  code text not null unique default upper(substr(encode(gen_random_bytes(8),'hex'),1,8)), created_by uuid not null references public.users(id),
  expires_at timestamptz, max_uses integer not null default 10, uses integer not null default 0, active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.validate_room_assignees() returns trigger language plpgsql set search_path=public as $$
declare target_room uuid;
begin
 if tg_table_name='expense_splits' then select room_id into target_room from public.expenses where id=new.expense_id;
 else target_room:=new.room_id; end if;
 if tg_table_name in ('work_assignments','shopping_items') then
  if new.assigned_to is not null and not exists(select 1 from public.room_members where room_id=target_room and user_id=new.assigned_to and is_active) then raise exception 'Assigned roommate must be an active member of this room'; end if;
 elsif tg_table_name='expenses' then
  if new.paid_by is not null and not exists(select 1 from public.room_members where room_id=target_room and user_id=new.paid_by and is_active) then raise exception 'Payer must be an active member of this room'; end if;
 elsif tg_table_name='expense_splits' then
  if not exists(select 1 from public.room_members where room_id=target_room and user_id=new.user_id and is_active) then raise exception 'Expense split must belong to an active room member'; end if;
 end if;
 return new;
end; $$;
create trigger validate_work_assignee before insert or update of assigned_to,room_id on public.work_assignments for each row execute function public.validate_room_assignees();
create trigger validate_shopping_assignee before insert or update of assigned_to,room_id on public.shopping_items for each row execute function public.validate_room_assignees();
create trigger validate_expense_payer before insert or update of paid_by,room_id on public.expenses for each row execute function public.validate_room_assignees();
create trigger validate_expense_split_member before insert or update of user_id,expense_id on public.expense_splits for each row execute function public.validate_room_assignees();

create index on public.room_members(user_id,is_active);
create index on public.work_assignments(room_id,due_date,status);
create index on public.expenses(room_id,expense_date);
create index on public.notifications(user_id,read_at,created_at desc);
create index on public.announcements(room_id,created_at desc);

create or replace function public.is_room_member(target_room uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.room_members where room_id=target_room and user_id=auth.uid() and is_active)
$$;
create or replace function public.is_room_admin(target_room uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.room_members where room_id=target_room and user_id=auth.uid() and is_active and (role='admin' or 'manage_room'=any(extra_permissions)))
$$;
create or replace function public.bootstrap_user() returns trigger language plpgsql security definer set search_path=public as $$
begin
 insert into public.users(id,full_name,email) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),coalesce(new.email,'')) on conflict(id) do nothing;
 insert into public.roommate_profiles(user_id) values(new.id) on conflict(user_id) do nothing;
 return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.bootstrap_user();
create or replace function public.join_room_by_code(invite_code text) returns uuid language plpgsql security definer set search_path=public as $$
declare invite public.invitation_codes; room_capacity integer; current_members integer; begin
 select * into invite from public.invitation_codes where code=upper(trim(invite_code)) and active and (expires_at is null or expires_at>now()) and uses<max_uses for update;
 if invite.id is null then raise exception 'Invitation code is invalid or expired'; end if;
 if exists(select 1 from public.room_members where room_id=invite.room_id and user_id=auth.uid() and is_active) then return invite.room_id; end if;
 select capacity into room_capacity from public.rooms where id=invite.room_id for update;
 select count(*) into current_members from public.room_members where room_id=invite.room_id and is_active;
 if current_members>=room_capacity then raise exception 'This room is already at capacity'; end if;
 insert into public.room_members(room_id,user_id) values(invite.room_id,auth.uid()) on conflict(room_id,user_id) do update set is_active=true;
 update public.invitation_codes set uses=uses+1 where id=invite.id; return invite.room_id;
end; $$;
revoke all on function public.join_room_by_code(text) from public;
grant execute on function public.join_room_by_code(text) to authenticated;
create or replace function public.record_expense_payment(target_split uuid, payment_amount numeric default null) returns void language plpgsql security definer set search_path=public as $$
begin
 update public.expense_splits s set paid_amount=least(s.amount, greatest(0, coalesce(payment_amount,s.amount)))
 from public.expenses e where s.id=target_split and e.id=s.expense_id and s.user_id=auth.uid() and public.is_room_member(e.room_id);
 if not found then raise exception 'Expense split not found or not yours'; end if;
end; $$;
grant execute on function public.record_expense_payment(uuid,numeric) to authenticated;

alter table public.users enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.roommate_profiles enable row level security;
alter table public.work_assignments enable row level security;
alter table public.work_history enable row level security;
alter table public.work_rotation_settings enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_splits enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_reads enable row level security;
alter table public.shopping_items enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.room_rules enable row level security;
alter table public.notifications enable row level security;
alter table public.invitation_codes enable row level security;
create policy "Users can read room member profiles" on public.users for select using (id=auth.uid() or exists(select 1 from public.room_members mine join public.room_members theirs on mine.room_id=theirs.room_id where mine.user_id=auth.uid() and mine.is_active and theirs.user_id=id and theirs.is_active));
create policy "Users update own profile" on public.users for update using(id=auth.uid()) with check(id=auth.uid());
create policy "Room members read room" on public.rooms for select using(public.is_room_member(id));
create policy "Authenticated create room" on public.rooms for insert to authenticated with check(created_by=auth.uid());
create policy "Room admins update room" on public.rooms for update using(public.is_room_admin(id)) with check(public.is_room_admin(id));
create policy "Members read memberships" on public.room_members for select using(public.is_room_member(room_id));
create policy "Admins manage memberships" on public.room_members for all using(public.is_room_admin(room_id)) with check(public.is_room_admin(room_id));
create policy "Room creator becomes admin" on public.room_members for insert to authenticated with check(user_id=auth.uid() and role='admin' and exists(select 1 from public.rooms r where r.id=room_id and r.created_by=auth.uid()));
create policy "Members read profiles" on public.roommate_profiles for select using(user_id=auth.uid() or exists(select 1 from public.room_members a join public.room_members b on a.room_id=b.room_id where a.user_id=auth.uid() and a.is_active and b.user_id=roommate_profiles.user_id and b.is_active));
create policy "Users edit own roommate profile" on public.roommate_profiles for all using(user_id=auth.uid()) with check(user_id=auth.uid());

do $$ declare t text; begin
 foreach t in array array['work_assignments','work_history','work_rotation_settings','expenses','announcements','shopping_items','maintenance_requests','room_rules','invitation_codes'] loop
  execute format('create policy "Room members read %1$s" on public.%1$I for select using(public.is_room_member(room_id))',t);
  execute format('create policy "Room admins manage %1$s" on public.%1$I for all using(public.is_room_admin(room_id)) with check(public.is_room_admin(room_id))',t);
 end loop;
end $$;
create policy "Assignees update own work" on public.work_assignments for update using(assigned_to=auth.uid() and public.is_room_member(room_id)) with check(assigned_to=auth.uid() and public.is_room_member(room_id));
create policy "Members add work" on public.work_assignments for insert to authenticated with check(public.is_room_member(room_id) and created_by=auth.uid());
create policy "Members add expenses" on public.expenses for insert to authenticated with check(public.is_room_member(room_id) and created_by=auth.uid());
create policy "Members add announcements" on public.announcements for insert to authenticated with check(public.is_room_member(room_id) and created_by=auth.uid());
create policy "Members add shopping" on public.shopping_items for insert to authenticated with check(public.is_room_member(room_id) and added_by=auth.uid());
create policy "Members report maintenance" on public.maintenance_requests for insert to authenticated with check(public.is_room_member(room_id) and reported_by=auth.uid());
create policy "Members add rules" on public.room_rules for insert to authenticated with check(public.is_room_member(room_id) and created_by=auth.uid());
create policy "Users read own notifications" on public.notifications for select using(user_id=auth.uid() and public.is_room_member(room_id));
create policy "Users update own notifications" on public.notifications for update using(user_id=auth.uid() and public.is_room_member(room_id)) with check(user_id=auth.uid() and public.is_room_member(room_id));
create policy "Admins read invite codes" on public.invitation_codes for select using(public.is_room_admin(room_id));
create policy "Admins create invite codes" on public.invitation_codes for insert with check(public.is_room_admin(room_id) and created_by=auth.uid());
create policy "Admins manage expense splits" on public.expense_splits for all using(exists(select 1 from public.expenses e where e.id=expense_id and public.is_room_admin(e.room_id))) with check(exists(select 1 from public.expenses e where e.id=expense_id and public.is_room_member(e.room_id)));
create policy "Members read expense splits" on public.expense_splits for select using(exists(select 1 from public.expenses e where e.id=expense_id and public.is_room_member(e.room_id)));
create policy "Expense creators create splits" on public.expense_splits for insert to authenticated with check(exists(select 1 from public.expenses e where e.id=expense_id and public.is_room_member(e.room_id) and (e.created_by=auth.uid() or public.is_room_admin(e.room_id))));
create policy "Members add work history" on public.work_history for insert to authenticated with check(actor_id=auth.uid() and public.is_room_member(room_id));
create policy "Members update shared shopping" on public.shopping_items for update using(public.is_room_member(room_id)) with check(public.is_room_member(room_id));
create policy "Members remove shared shopping" on public.shopping_items for delete using(public.is_room_member(room_id));
create policy "Members mark announcement read" on public.announcement_reads for all using(user_id=auth.uid()) with check(user_id=auth.uid() and exists(select 1 from public.announcements a where a.id=announcement_id and public.is_room_member(a.room_id)));
-- Enable Supabase Realtime for live household updates.
alter publication supabase_realtime add table public.work_assignments, public.expenses, public.announcements, public.shopping_items, public.maintenance_requests, public.notifications;

-- Notifications are generated server-side so clients cannot forge another user's alerts.
create or replace function public.notify_room_members() returns trigger language plpgsql security definer set search_path=public as $$
declare notice_title text; notice_body text; notice_kind text; target_room uuid; actor uuid;
begin
 target_room := coalesce(new.room_id,old.room_id);
 actor := auth.uid();
 if tg_table_name='work_assignments' then
  if tg_op='INSERT' then notice_title:='New work assigned'; notice_body:=new.title; notice_kind:='work'; actor:=coalesce(actor,new.created_by);
  elsif new.assigned_to is distinct from old.assigned_to then notice_title:='Work reassigned'; notice_body:=new.title; notice_kind:='work';
  elsif new.status is distinct from old.status then notice_title:='Work status updated'; notice_body:=new.title||' is now '||replace(new.status::text,'_',' '); notice_kind:='work';
  else return new; end if;
 elsif tg_table_name='expenses' then notice_title:='New shared expense'; notice_body:=new.name||' · '||new.amount::text; notice_kind:='expense'; actor:=coalesce(actor,new.created_by);
 elsif tg_table_name='announcements' then notice_title:='New announcement'; notice_body:=new.title; notice_kind:='announcement'; actor:=coalesce(actor,new.created_by);
 elsif tg_table_name='maintenance_requests' then notice_title:='Maintenance update'; notice_body:=new.title||' · '||replace(new.status::text,'_',' '); notice_kind:='maintenance'; actor:=coalesce(actor,new.reported_by);
 else return new; end if;
 insert into public.notifications(room_id,user_id,title,body,kind)
 select target_room,user_id,notice_title,notice_body,notice_kind from public.room_members
 where room_id=target_room and is_active and user_id is distinct from actor;
 return new;
end; $$;
create trigger work_assignment_notifications after insert or update on public.work_assignments for each row execute function public.notify_room_members();
create trigger expense_notifications after insert on public.expenses for each row execute function public.notify_room_members();
create trigger announcement_notifications after insert on public.announcements for each row execute function public.notify_room_members();
create trigger maintenance_notifications after insert or update on public.maintenance_requests for each row execute function public.notify_room_members();

-- Create private storage buckets named avatars and room-photos in Supabase Storage first.
create policy "Room members view avatars" on storage.objects for select to authenticated using(
 bucket_id='avatars' and ((storage.foldername(name))[1]=auth.uid()::text or exists(
  select 1 from public.room_members mine join public.room_members theirs on mine.room_id=theirs.room_id
  where mine.user_id=auth.uid() and mine.is_active and theirs.user_id::text=(storage.foldername(name))[1] and theirs.is_active))
);
create policy "Users upload own avatar" on storage.objects for insert to authenticated with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users update own avatar" on storage.objects for update to authenticated using(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Users delete own avatar" on storage.objects for delete to authenticated using(bucket_id='avatars' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "Room members view room photos" on storage.objects for select to authenticated using(bucket_id='room-photos' and public.is_room_member(((storage.foldername(name))[1])::uuid));
create policy "Room admins manage room photos" on storage.objects for all to authenticated using(bucket_id='room-photos' and public.is_room_admin(((storage.foldername(name))[1])::uuid)) with check(bucket_id='room-photos' and public.is_room_admin(((storage.foldername(name))[1])::uuid));
