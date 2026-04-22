create table if not exists public.profiles (
  id text primary key,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('customer', 'driver', 'admin'))
);

create table if not exists public.bookings (
  id text primary key,
  pickup_address text not null,
  dropoff_address text not null,
  load_size text not null check (load_size in ('small', 'medium', 'large')),
  loading_help boolean not null default false,
  timing text not null check (timing in ('now', 'today', 'tomorrow')),
  notes text not null default '',
  status text not null default 'submitted' check (status in ('submitted', 'assigned', 'in_progress', 'delivered')),
  assigned_driver_id text,
  assigned_driver_name text,
  estimated_price_cents integer not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.bookings
  add column if not exists assigned_driver_id text,
  add column if not exists assigned_driver_name text,
  add column if not exists updated_at timestamptz not null default timezone('utc', now());

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);

insert into public.profiles (id, full_name, email, role)
values
  ('usr_customer_demo', 'Priya Sharma', 'customer@greenhaul.local', 'customer'),
  ('usr_driver_demo', 'Dan Morales', 'driver@greenhaul.local', 'driver'),
  ('usr_admin_demo', 'Rachel Ops', 'admin@greenhaul.local', 'admin')
on conflict (id) do update
set
  full_name = excluded.full_name,
  email = excluded.email,
  role = excluded.role;
