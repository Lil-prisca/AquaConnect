-- AquaConnect database. Run this ONCE in Supabase: SQL Editor -> New query -> paste -> Run.

-- ============ profiles (one per user, created automatically at sign up) ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'supplier', 'driver')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'phone',
    case when new.raw_user_meta_data ->> 'role' in ('customer', 'supplier', 'driver')
         then new.raw_user_meta_data ->> 'role' else 'customer' end
  );
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ addresses (saved from the Address Manager screen) ============
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null check (label in ('Home', 'Office', 'Site / Factory')),
  house_number text,
  street text not null,
  landmark text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

-- ============ suppliers and products ============
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  location text not null,
  phone text,
  rating numeric(2, 1) not null default 0,
  available boolean not null default true,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  name text not null,
  quantity text,
  price numeric not null check (price >= 0),
  available boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ orders ============
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  supplier_id uuid not null references public.suppliers(id),
  product_id uuid not null references public.products(id),
  quantity int not null check (quantity > 0),
  delivery_type text not null default 'immediate' check (delivery_type in ('immediate', 'scheduled')),
  delivery_address text not null,
  delivery_date date,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ============ security (Row Level Security) ============
alter table public.profiles  enable row level security;
alter table public.addresses enable row level security;
alter table public.suppliers enable row level security;
alter table public.products  enable row level security;
alter table public.orders    enable row level security;

create policy "own profile: read"   on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile: update" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "own addresses" on public.addresses for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "anyone can browse suppliers" on public.suppliers for select to anon, authenticated using (true);
create policy "owner manages supplier"      on public.suppliers for all to authenticated
  using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "anyone can browse products" on public.products for select to anon, authenticated using (true);
create policy "supplier manages products"  on public.products for all to authenticated
  using (exists (select 1 from public.suppliers s where s.id = supplier_id and s.owner_id = auth.uid()))
  with check (exists (select 1 from public.suppliers s where s.id = supplier_id and s.owner_id = auth.uid()));

create policy "customer reads own orders"    on public.orders for select to authenticated using (auth.uid() = customer_id);
create policy "customer places own orders"   on public.orders for insert to authenticated with check (auth.uid() = customer_id);
create policy "supplier reads its orders"    on public.orders for select to authenticated
  using (exists (select 1 from public.suppliers s where s.id = supplier_id and s.owner_id = auth.uid()));
create policy "supplier updates its orders"  on public.orders for update to authenticated
  using (exists (select 1 from public.suppliers s where s.id = supplier_id and s.owner_id = auth.uid()));

-- access to the tables for the app's keys (the policies above still limit which rows)
grant select on public.suppliers, public.products to anon;
grant select, insert, update, delete on public.suppliers, public.products, public.addresses to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.orders to authenticated;

-- ============ sample data so the app has something to show (safe to delete later) ============
insert into public.suppliers (name, location, phone, rating, available, verified) values
  ('Seyi Hydro clean & co.', 'Lekki Phase 1, Lagos', '08012345678', 4.8, true, true),
  ('Treasure''s water ltd.', 'Ikeja, Lagos', '08023456789', 4.6, true, true),
  ('Manny''s water''s & co.', 'Yaba, Lagos', '08034567890', 4.4, true, false);

insert into public.products (supplier_id, name, quantity, price)
select s.id, p.name, p.quantity, p.price
from public.suppliers s
cross join (values
  ('20L Treated Refill', '20 litres', 1200),
  ('Pure Water Sachet Bag', '20 sachets', 450),
  ('Bottled Water (75cl)', '12 bottles', 2800),
  ('Clean Tanker Haul', '5,000 litres', 18000)
) as p(name, quantity, price);
