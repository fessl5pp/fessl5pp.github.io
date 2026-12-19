create table bella_v50.options71 (
 id boolean primary key default true check(id),
 live text not null default 'owner' check(live in ('off','owner','members')),
 uploads boolean not null default true,
 humor smallint not null default 2 check(humor between 0 and 3),
 warmth smallint not null default 2 check(warmth between 0 and 3)
);
insert into bella_v50.options71 default values;
create table bella_v50.live71 (
 uid uuid references auth.users(id) on delete cascade,
 d date not null, starts integer not null, primary key(uid,d)
);
alter table bella_v50.options71 enable row level security;
alter table bella_v50.live71 enable row level security;
revoke all on bella_v50.live71,bella_v50.options71 from public,anon,authenticated;
create function public.bella_options_v71(p_data jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare cfg bella_v50.options71%rowtype; u uuid:=auth.uid();
 isowner boolean:=u is not null and public.is_bella_owner() is true;
 today date:=(now() at time zone 'Asia/Kuwait')::date;
 permitted boolean; n integer;
begin
 if p_data ? 'save' then
   if not isowner then raise exception 'Owner required' using errcode='42501'; end if;
   update bella_v50.options71 set live=p_data->>'live',uploads=(p_data->>'uploads')::boolean,
     humor=(p_data->>'humor')::smallint,warmth=(p_data->>'warmth')::smallint where id;
 end if;
 select * into strict cfg from bella_v50.options71 where id;
 permitted:=u is not null and (cfg.live='members' or (cfg.live='owner' and isowner));
 if p_data ? 'start' and permitted then
   insert into bella_v50.live71 as l values(u,today,1)
   on conflict(uid,d) do update set starts=l.starts+1 where l.starts<3 returning starts into n;
   permitted:=n is not null;
   delete from bella_v50.live71 where uid=u and d<today;
 end if;
 return (to_jsonb(cfg)-'id') || jsonb_build_object('permitted',permitted,'starts',case when isowner then (select coalesce(sum(starts),0) from bella_v50.live71 where d=today) end);
end $$;
revoke all on function public.bella_options_v71(jsonb) from public;
grant execute on function public.bella_options_v71(jsonb) to anon,authenticated;