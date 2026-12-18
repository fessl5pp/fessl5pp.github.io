create schema bella_v50;
revoke all on schema bella_v50 from public,anon,authenticated;
create table bella_v50.settings(
 id boolean primary key default true check(id), day_limit numeric(12,3) not null default 0 check(day_limit>=0),
 month_limit numeric(12,3) not null default 0 check(month_limit>=0),
 per_thousand numeric(12,3) not null default 0 check(per_thousand>=0),
 temper boolean not null default true, check((day_limit=0 and month_limit=0) or per_thousand>0));
insert into bella_v50.settings default values;
create table bella_v50.meter(d date primary key, calls bigint not null, estimate numeric(18,6) not null);
create table bella_v50.presence(uid uuid primary key references auth.users(id) on delete cascade, seen timestamptz not null);
create index on bella_v50.presence(seen);
create table bella_v50.ledger(ref uuid primary key, recorded timestamptz default now(), kind text not null check(kind in ('income','expense','refund')), amount numeric(12,3) not null check(amount>0), d date not null);
create table bella_v50.members(uid uuid primary key references auth.users(id) on delete cascade, plan text not null check(plan in ('Plus','Pro','Ultimate')), expires date not null);
alter table bella_v50.settings enable row level security;
alter table bella_v50.meter enable row level security;
alter table bella_v50.presence enable row level security;
alter table bella_v50.ledger enable row level security;
alter table bella_v50.members enable row level security;
revoke all on all tables in schema bella_v50 from public,anon,authenticated;
create function public.bella_pulse_v50() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); member jsonb;
begin
 if u is not null then
  insert into bella_v50.presence as p values(u,now()) on conflict(uid) do update set seen=excluded.seen where p.seen<now()-interval '20 seconds';
  select jsonb_build_object('plan',plan,'expires',expires) into member from bella_v50.members where uid=u and expires>=(now() at time zone 'Asia/Kuwait')::date;
 end if;
 return jsonb_build_object('temper',(select temper from bella_v50.settings),'member',member);
end $$;
create function public.bella_claim_ai_request_v50(p_kind text)
returns table(allowed boolean,reason text,used integer,daily_limit integer,live_web_enabled boolean,maintenance_enabled boolean)
language plpgsql security definer set search_path='' as $$
declare d0 date:=(now() at time zone 'Asia/Kuwait')::date; cfg bella_v50.settings%rowtype; per_call numeric; today numeric; mtd numeric; result record;
begin
 select * into strict cfg from bella_v50.settings where id for update;
 per_call:=cfg.per_thousand/1000;
 select coalesce(sum(m.estimate) filter(where m.d=d0),0),coalesce(sum(m.estimate),0) into today,mtd from bella_v50.meter m where m.d between date_trunc('month',d0)::date and d0;
 if (cfg.day_limit>0 and today+per_call>cfg.day_limit) or (cfg.month_limit>0 and mtd+per_call>cfg.month_limit) then
  return query select false,'budget_limit'::text,0,0,false,false; return;
 end if;
 select * into strict result from public.bella_claim_ai_request(p_kind);
 if result.allowed then
  insert into bella_v50.meter as m values(d0,1,per_call) on conflict(d) do update set calls=m.calls+1,estimate=m.estimate+excluded.estimate;
 end if;
 return query select result.allowed,result.reason,result.used,result.daily_limit,result.live_web_enabled,result.maintenance_enabled;
end $$;
create function public.bella_owner_business_v50(p_action text default 'read',p_data jsonb default '{}') returns jsonb language plpgsql security definer set search_path='' as $$
declare d0 date:=(now() at time zone 'Asia/Kuwait')::date; m0 date:=date_trunc('month',d0)::date; u uuid; answer jsonb;
begin
 if auth.uid() is null or public.is_bella_owner() is not true then raise exception 'Owner required' using errcode='42501'; end if;
 if p_action='settings' then
  update bella_v50.settings set day_limit=(p_data->>'day')::numeric,month_limit=(p_data->>'month')::numeric,per_thousand=(p_data->>'rate')::numeric,temper=(p_data->>'temper')::boolean where id;
 elsif p_action='entry' then
  insert into bella_v50.ledger(ref,kind,amount,d) values((p_data->>'ref')::uuid,p_data->>'kind',(p_data->>'amount')::numeric,d0) on conflict(ref) do nothing;
 elsif p_action='member' then
  u:=(p_data->>'uid')::uuid;
  if p_data->>'plan'='Free' then delete from bella_v50.members where uid=u;
  else
   if (p_data->>'expires')::date<d0 then raise exception 'Expired'; end if;
   insert into bella_v50.members values(u,p_data->>'plan',(p_data->>'expires')::date) on conflict(uid) do update set plan=excluded.plan,expires=excluded.expires;
  end if;
 elsif p_action<>'read' then raise exception 'Invalid action'; end if;
 select jsonb_build_object(
 'settings',(select to_jsonb(s) from bella_v50.settings s),
 'online',(select count(*) from bella_v50.presence where seen>now()-interval '2 minutes'),
 'subscriptions',(select count(*) from bella_v50.members where expires>=d0),
 'tiers',(select jsonb_object_agg(plan,n) from (select plan,count(*) n from bella_v50.members where expires>=d0 group by plan) t),
 'features',(select jsonb_agg(to_jsonb(t)) from (select left(feature,48) feature,count(*) n from public.bella_events where created_at>=now()-interval '7 days' and event_type='feature' and feature is not null group by 1 order by 2 desc limit 5) t),
 'faults',(select jsonb_agg(to_jsonb(t)) from (select left(event_type,48) category,count(*) n from public.bella_client_events_v22 where created_at>=now()-interval '24 hours' group by 1 order by 2 desc limit 6) t),
 'today',(select coalesce(sum(estimate),0) from bella_v50.meter where d=d0),
 'month',(select coalesce(sum(estimate),0) from bella_v50.meter where d between m0 and d0),
 'calls',(select coalesce(sum(calls),0) from bella_v50.meter where d between m0 and d0),
 'income',(select coalesce(sum(case when kind='refund' then -amount else amount end),0) from bella_v50.ledger where d between m0 and d0 and kind<>'expense'),
 'expense',(select coalesce(sum(amount),0) from bella_v50.ledger where d between m0 and d0 and kind='expense'),
 'recent',(select jsonb_agg(to_jsonb(t)) from (select d,kind,amount from bella_v50.ledger order by recorded desc limit 10)t)
 ) into answer;
 return answer;
end $$;
revoke all on function public.bella_owner_business_v50(text,jsonb), public.bella_claim_ai_request_v50(text),public.bella_pulse_v50() from public,anon,authenticated;
grant execute on function public.bella_owner_business_v50(text,jsonb) to authenticated;
grant execute on function public.bella_claim_ai_request_v50(text), public.bella_pulse_v50() to anon,authenticated;