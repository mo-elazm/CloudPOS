-- ============================================================================
-- CloudPOS — Initial POS + E-Commerce schema
-- Migration: 001_init_pos_ecommerce
-- Run with:  supabase db push  (or paste into the Supabase SQL editor)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- products
-- ----------------------------------------------------------------------------
create table if not exists public.products (
  id                  uuid primary key default gen_random_uuid(),
  sku                 text not null unique,
  name_en             text not null,
  name_ar             text not null,
  category            text not null default 'General',
  cost_price          numeric(12, 2) not null default 0 check (cost_price >= 0),
  price               numeric(12, 2) not null default 0 check (price >= 0),
  stock               integer not null default 0 check (stock >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  is_available        boolean not null default true,
  image_url           text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on table public.products is 'Sellable catalog shared by the POS terminal and the online storefront.';

-- ----------------------------------------------------------------------------
-- orders
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,
  channel          text not null default 'pos' check (channel in ('pos', 'online')),
  status           text not null default 'completed' check (status in ('completed', 'pending', 'refunded')),
  payment_method   text not null default 'cash',
  customer_name    text,
  customer_phone   text,
  subtotal         numeric(12, 2) not null default 0,
  tax_amount       numeric(12, 2) not null default 0,
  discount_amount  numeric(12, 2) not null default 0,
  total_amount     numeric(12, 2) not null default 0,
  created_at       timestamptz not null default now()
);

comment on table public.orders is 'Unified order ledger for in-store (pos) and online channels.';

-- ----------------------------------------------------------------------------
-- order_items
-- ----------------------------------------------------------------------------
create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity   integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

comment on table public.order_items is 'Line items captured at the moment of sale.';

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index if not exists idx_products_category       on public.products (category);
create index if not exists idx_products_available      on public.products (is_available) where is_available = true;
create index if not exists idx_products_low_stock      on public.products (stock) where stock <= low_stock_threshold;
create index if not exists idx_orders_created_at       on public.orders (created_at desc);
create index if not exists idx_orders_channel          on public.orders (channel);
create index if not exists idx_orders_status           on public.orders (status);
create index if not exists idx_orders_channel_status   on public.orders (channel, status);
create index if not exists idx_order_items_order_id    on public.order_items (order_id);
create index if not exists idx_order_items_product_id  on public.order_items (product_id);

-- ----------------------------------------------------------------------------
-- updated_at helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Atomic stock decrement (called by the POS checkout flow)
-- ----------------------------------------------------------------------------
create or replace function public.decrement_stock(p_product_id uuid, p_quantity integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
     set stock = greatest(stock - p_quantity, 0)
   where id = p_product_id;
end;
$$;

grant execute on function public.decrement_stock(uuid, integer) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- NOTE: These are intentionally permissive DEVELOPMENT policies. Tighten them
-- (e.g. authenticated-only writes, per-store ownership) before going live.
-- ----------------------------------------------------------------------------
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "dev_products_read"  on public.products;
drop policy if exists "dev_products_write" on public.products;
drop policy if exists "dev_orders_read"    on public.orders;
drop policy if exists "dev_orders_write"   on public.orders;
drop policy if exists "dev_items_read"     on public.order_items;
drop policy if exists "dev_items_write"    on public.order_items;

create policy "dev_products_read"  on public.products    for select using (true);
create policy "dev_products_write" on public.products    for all    using (true) with check (true);
create policy "dev_orders_read"    on public.orders      for select using (true);
create policy "dev_orders_write"   on public.orders      for all    using (true) with check (true);
create policy "dev_items_read"     on public.order_items for select using (true);
create policy "dev_items_write"    on public.order_items for all    using (true) with check (true);

-- ----------------------------------------------------------------------------
-- Seed data — 6 sample tech products
-- ----------------------------------------------------------------------------
insert into public.products
  (sku, name_en, name_ar, category, cost_price, price, stock, low_stock_threshold, is_available, image_url)
values
  (
    'AUD-AP2-001',
    'AirPods Pro (2nd Gen)',
    'إيربودز برو (الجيل الثاني)',
    'Audio',
    749.00, 999.00, 24, 6, true,
    'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=80'
  ),
  (
    'WCH-S9-002',
    'Apple Watch Series 9',
    'أبل ووتش سيريس 9',
    'Wearables',
    1499.00, 1899.00, 12, 4, true,
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80'
  ),
  (
    'LPT-MBA-003',
    'MacBook Air M2 13"',
    'ماك بوك إير إم 2 13 بوصة',
    'Computing',
    3499.00, 4299.00, 6, 3, true,
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80'
  ),
  (
    'MSC-MX3-004',
    'Logitech MX Master 3S',
    'لوجيتك إم إكس ماستر 3 إس',
    'Accessories',
    299.00, 399.00, 42, 10, true,
    'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80'
  ),
  (
    'AUD-XM5-005',
    'Sony WH-1000XM5',
    'سوني دبليو إتش-1000XM5',
    'Audio',
    1099.00, 1399.00, 3, 5, true,
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80'
  ),
  (
    'PWR-737-006',
    'Anker 737 Power Bank',
    'أنكر 737 باور بانك',
    'Accessories',
    249.00, 349.00, 18, 6, true,
    'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=80'
  )
on conflict (sku) do nothing;
