-- Create profiles table (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text,
  last_name text,
  company_name text,
  phone text,
  language text default 'en',
  timezone text default 'UTC',
  currency text default 'USD',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create categories table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  color text default '#3B82F6',
  icon text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create income table
create table if not exists public.income (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  description text not null,
  amount decimal(12,2) not null,
  date date not null,
  source text,
  notes text,
  is_recurring boolean default false,
  recurring_id uuid,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create expenses table
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  description text not null,
  amount decimal(12,2) not null,
  date date not null,
  payment_method text,
  notes text,
  receipt_url text,
  is_recurring boolean default false,
  recurring_id uuid,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create recurring transactions table
create table if not exists public.recurring_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  category_id uuid references public.categories(id) on delete set null,
  description text not null,
  amount decimal(12,2) not null,
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
  start_date date not null,
  end_date date,
  next_due_date date not null,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create invoices table
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invoice_number text not null unique,
  client_name text not null,
  client_email text,
  client_phone text,
  client_address text,
  description text,
  amount decimal(12,2) not null,
  tax_rate decimal(5,2) default 0,
  tax_amount decimal(12,2) default 0,
  total_amount decimal(12,2) not null,
  status text default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  issue_date date not null,
  due_date date not null,
  payment_date date,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create invoice items table
create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity decimal(10,2) not null,
  unit_price decimal(12,2) not null,
  amount decimal(12,2) not null
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.income enable row level security;
alter table public.expenses enable row level security;
alter table public.recurring_transactions enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;

-- Profiles policies
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

-- Categories policies
create policy "categories_select_own" on public.categories for select using (auth.uid() = user_id);
create policy "categories_insert_own" on public.categories for insert with check (auth.uid() = user_id);
create policy "categories_update_own" on public.categories for update using (auth.uid() = user_id);
create policy "categories_delete_own" on public.categories for delete using (auth.uid() = user_id);

-- Income policies
create policy "income_select_own" on public.income for select using (auth.uid() = user_id);
create policy "income_insert_own" on public.income for insert with check (auth.uid() = user_id);
create policy "income_update_own" on public.income for update using (auth.uid() = user_id);
create policy "income_delete_own" on public.income for delete using (auth.uid() = user_id);

-- Expenses policies
create policy "expenses_select_own" on public.expenses for select using (auth.uid() = user_id);
create policy "expenses_insert_own" on public.expenses for insert with check (auth.uid() = user_id);
create policy "expenses_update_own" on public.expenses for update using (auth.uid() = user_id);
create policy "expenses_delete_own" on public.expenses for delete using (auth.uid() = user_id);

-- Recurring transactions policies
create policy "recurring_transactions_select_own" on public.recurring_transactions for select using (auth.uid() = user_id);
create policy "recurring_transactions_insert_own" on public.recurring_transactions for insert with check (auth.uid() = user_id);
create policy "recurring_transactions_update_own" on public.recurring_transactions for update using (auth.uid() = user_id);
create policy "recurring_transactions_delete_own" on public.recurring_transactions for delete using (auth.uid() = user_id);

-- Invoices policies
create policy "invoices_select_own" on public.invoices for select using (auth.uid() = user_id);
create policy "invoices_insert_own" on public.invoices for insert with check (auth.uid() = user_id);
create policy "invoices_update_own" on public.invoices for update using (auth.uid() = user_id);
create policy "invoices_delete_own" on public.invoices for delete using (auth.uid() = user_id);

-- Invoice items policies - access through invoice ownership
create policy "invoice_items_select_own" on public.invoice_items for select 
  using (exists (select 1 from public.invoices where invoices.id = invoice_items.invoice_id and invoices.user_id = auth.uid()));
create policy "invoice_items_insert_own" on public.invoice_items for insert 
  with check (exists (select 1 from public.invoices where invoices.id = invoice_items.invoice_id and invoices.user_id = auth.uid()));
create policy "invoice_items_update_own" on public.invoice_items for update 
  using (exists (select 1 from public.invoices where invoices.id = invoice_items.invoice_id and invoices.user_id = auth.uid()));
create policy "invoice_items_delete_own" on public.invoice_items for delete 
  using (exists (select 1 from public.invoices where invoices.id = invoice_items.invoice_id and invoices.user_id = auth.uid()));

-- Create trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', null),
    coalesce(new.raw_user_meta_data ->> 'last_name', null)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Create default categories for new users
create or replace function public.create_default_categories()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (user_id, name, type, color, icon) values
  (new.id, 'Salary', 'income', '#10B981', 'briefcase'),
  (new.id, 'Freelance', 'income', '#3B82F6', 'code'),
  (new.id, 'Investment', 'income', '#F59E0B', 'trending-up'),
  (new.id, 'Other Income', 'income', '#8B5CF6', 'gift'),
  (new.id, 'Food & Dining', 'expense', '#EF4444', 'utensils'),
  (new.id, 'Transportation', 'expense', '#F97316', 'car'),
  (new.id, 'Shopping', 'expense', '#EC4899', 'shopping-bag'),
  (new.id, 'Entertainment', 'expense', '#6366F1', 'popcorn'),
  (new.id, 'Utilities', 'expense', '#06B6D4', 'zap'),
  (new.id, 'Healthcare', 'expense', '#14B8A6', 'heart'),
  (new.id, 'Education', 'expense', '#8B5CF6', 'book-open'),
  (new.id, 'Other Expense', 'expense', '#64748B', 'ellipsis');
  return new;
end;
$$;

drop trigger if exists create_default_categories on public.profiles;
create trigger create_default_categories
  after insert on public.profiles
  for each row
  execute function public.create_default_categories();
