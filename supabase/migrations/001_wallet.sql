-- Rabbitastro Wallet v1 — PostgreSQL / Supabase
create extension if not exists pgcrypto;

create table if not exists public.players (
  player_id text primary key,
  recovery_hash text not null,
  disabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.wallets (
  wallet_id uuid primary key default gen_random_uuid(),
  player_id text not null references public.players(player_id),
  currency text not null check (currency in ('Moon','Moony')),
  balance bigint not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now(),
  unique(player_id,currency)
);

create table if not exists public.wallet_transactions (
  transaction_id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets(wallet_id),
  player_id text not null references public.players(player_id),
  currency text not null check (currency in ('Moon','Moony')),
  transaction_type text not null check (transaction_type in
    ('grant','spend','topup','refund','adjustment','migration_reset')),
  amount bigint not null check (amount <> 0),
  balance_after bigint not null check (balance_after >= 0),
  reference_id text,
  idempotency_key text unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists wallet_tx_player_date
  on public.wallet_transactions(player_id,created_at desc);

create table if not exists public.topup_packages (
  package_id uuid primary key default gen_random_uuid(),
  name text not null,
  price_satang bigint not null check (price_satang > 0),
  moony_amount bigint not null check (moony_amount > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.topup_requests (
  request_id uuid primary key default gen_random_uuid(),
  player_id text not null references public.players(player_id),
  package_id uuid references public.topup_packages(package_id),
  amount_satang bigint not null check (amount_satang > 0),
  moony_amount bigint not null check (moony_amount > 0),
  status text not null default 'pending' check (status in
    ('pending','submitted','verifying','approved','rejected','expired','cancelled')),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  reviewed_by text,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now()
);
create index if not exists topup_player_date
  on public.topup_requests(player_id,created_at desc);

create table if not exists public.payment_proofs (
  proof_id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.topup_requests(request_id),
  storage_path text not null,
  file_sha256 text,
  submitted_at timestamptz not null default now()
);

create table if not exists public.player_sessions (
  session_id uuid primary key default gen_random_uuid(),
  player_id text not null references public.players(player_id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  log_id uuid primary key default gen_random_uuid(),
  admin_id text not null,
  action text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Player creation and zero-balance wallet creation are atomic.
create or replace function public.wallet_create_player(p_player_id text,p_recovery_hash text)
returns void language plpgsql security definer set search_path=public as $$
begin
  insert into players(player_id,recovery_hash) values(p_player_id,p_recovery_hash);
  insert into wallets(player_id,currency,balance) values
    (p_player_id,'Moon',0),(p_player_id,'Moony',0);
end; $$;

-- Only server-side service-role calls should execute this function.
create or replace function public.wallet_review_topup(
  p_request_id uuid,p_decision text,p_note text default ''
) returns jsonb language plpgsql security definer set search_path=public as $$
declare r topup_requests%rowtype; w wallets%rowtype; new_balance bigint;
begin
  if p_decision not in ('approve','reject') then raise exception 'invalid_decision'; end if;
  select * into r from topup_requests where request_id=p_request_id for update;
  if not found then raise exception 'request_not_found'; end if;
  if r.status not in ('submitted','verifying','pending') then raise exception 'request_already_reviewed'; end if;

  if p_decision='reject' then
    update topup_requests set status='rejected',reviewed_at=now(),review_note=p_note
      where request_id=p_request_id;
  else
    select * into w from wallets where player_id=r.player_id and currency='Moony' for update;
    if not found then raise exception 'wallet_not_found'; end if;
    new_balance := w.balance + r.moony_amount;
    update wallets set balance=new_balance,updated_at=now() where wallet_id=w.wallet_id;
    insert into wallet_transactions(wallet_id,player_id,currency,transaction_type,
      amount,balance_after,reference_id,idempotency_key,metadata)
    values(w.wallet_id,r.player_id,'Moony','topup',r.moony_amount,new_balance,
      r.request_id::text,'topup:'||r.request_id::text,
      jsonb_build_object('amount_satang',r.amount_satang));
    update topup_requests set status='approved',reviewed_at=now(),review_note=p_note
      where request_id=p_request_id;
  end if;
  insert into admin_audit_logs(admin_id,action,target_id,details)
    values('wallet-admin',p_decision,p_request_id::text,jsonb_build_object('note',p_note));
  return jsonb_build_object('request_id',p_request_id,'status',
    case when p_decision='approve' then 'approved' else 'rejected' end);
end; $$;

-- No public/anon access. Backend uses the service-role secret only.
alter table public.players enable row level security;
alter table public.wallets enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.topup_packages enable row level security;
alter table public.topup_requests enable row level security;
alter table public.payment_proofs enable row level security;
alter table public.player_sessions enable row level security;
alter table public.admin_audit_logs enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on function public.wallet_create_player(text,text) from public, anon, authenticated;
revoke all on function public.wallet_review_topup(uuid,text,text) from public, anon, authenticated;
grant execute on function public.wallet_create_player(text,text) to service_role;
grant execute on function public.wallet_review_topup(uuid,text,text) to service_role;
