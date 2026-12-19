-- ひみつのサンタレター オンライン版：データベースの設定
-- Supabase の SQL Editor に「全部」貼り付けて Run してください（何回実行しても大丈夫）。
--
-- 方針：
--  * テーブルはサイトから直接は読み書きできない（RLSで閉じる）。
--  * 読み書きはすべて下の関数（RPC）経由。関数の中で上限・形式・権限をチェックする。
--  * 統計（挑戦数・発見数・最速）は record_play の中だけで更新する。
--  * メモ：隠し場所(spot)はクライアントに送っているので、その気になれば読める。
--    将来は spot をサーバーだけが持ち、タップ位置を送って judge_tap(letter, x,y,z) で判定する形にできる。

create extension if not exists pgcrypto;

-- ---------- テーブル ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create table if not exists public.letters (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique,
  author       uuid not null references auth.users on delete cascade,
  art          jsonb not null,               -- イラストのストローク
  color        text not null,                -- 封筒の色
  room_ver     int  not null default 1,      -- 部屋のバージョン
  spot         jsonb not null,               -- {c:入れ物ID} or {p:[x,y,z], n:[x,y,z], r:回転}
  prints       jsonb not null default '[]',  -- 足あと [[x,z,向き,しゃがみ0/1],...]
  opened       jsonb not null default '[]',  -- 開けっぱなしの入れ物ID
  status       text not null default 'public' check (status in ('public','hidden')),
  official     boolean not null default false,
  report_count int not null default 0,
  play_count   int not null default 0,
  found_count  int not null default 0,
  best_ms      int,
  created_at   timestamptz not null default now()
);
create index if not exists letters_author_idx on public.letters(author, created_at desc);
create index if not exists letters_status_idx on public.letters(status, created_at desc);

create table if not exists public.plays (
  letter_id  uuid not null references public.letters on delete cascade,
  player     uuid not null references auth.users on delete cascade,
  found      boolean not null,
  ms         int not null,
  created_at timestamptz not null default now(),
  primary key (letter_id, player)            -- 1人1通につき1回だけ数える
);

create table if not exists public.reports (
  letter_id  uuid not null references public.letters on delete cascade,
  reporter   uuid not null references auth.users on delete cascade,
  reason     text,
  created_at timestamptz not null default now(),
  primary key (letter_id, reporter)          -- 1人1通につき1回
);

alter table public.admins  enable row level security;
alter table public.letters enable row level security;
alter table public.plays   enable row level security;
alter table public.reports enable row level security;
-- ポリシーを1つも作らない＝サイトから直接はさわれない（関数経由だけ）
revoke all on public.admins, public.letters, public.plays, public.reports from anon, authenticated;

-- ---------- 共通 ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from admins where user_id = auth.uid());
$$;

create or replace function public.letter_json(l public.letters) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', l.id, 'code', l.code, 'art', l.art, 'color', l.color, 'room_ver', l.room_ver,
    'spot', l.spot, 'prints', l.prints, 'opened', l.opened, 'official', l.official,
    'status', l.status, 'play_count', l.play_count, 'found_count', l.found_count,
    'best_ms', l.best_ms, 'created_at', l.created_at,
    'mine', l.author = auth.uid(),
    'played', exists(select 1 from plays p where p.letter_id = l.id and p.player = auth.uid())
  );
$$;
revoke execute on function public.letter_json(public.letters) from public, anon, authenticated;

create or replace function public.gen_code() returns text
language plpgsql as $$
declare chars text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r text := ''; i int;
begin
  for i in 1..6 loop r := r || substr(chars, 1 + floor(random() * length(chars))::int, 1); end loop;
  return r;
end $$;

-- ---------- 手紙をつくる（1日5通まで） ----------
create or replace function public.create_letter(
  p_art jsonb, p_color text, p_room_ver int, p_spot jsonb, p_prints jsonb, p_opened jsonb,
  p_official boolean default false
) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); adm boolean := public.is_admin(); n int; c text;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if not adm then
    select count(*) into n from letters
      where author = uid
        and created_at >= (date_trunc('day', now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo');
    if n >= 5 then raise exception 'daily_limit'; end if;
  end if;
  if p_art is null or jsonb_typeof(p_art) <> 'object' or jsonb_typeof(p_art->'s') <> 'array'
     or jsonb_array_length(p_art->'s') = 0 or octet_length(p_art::text) > 60000 then
    raise exception 'bad_art'; end if;
  if p_color not in ('#f4efe6','#c4262e','#2f6b4f','#d9a93a','#7a5233') then raise exception 'bad_color'; end if;
  if jsonb_typeof(p_spot) <> 'object' or octet_length(p_spot::text) > 300 then raise exception 'bad_spot'; end if;
  if jsonb_typeof(p_prints) <> 'array' or jsonb_array_length(p_prints) > 120 or octet_length(p_prints::text) > 8000 then
    raise exception 'bad_prints'; end if;
  if jsonb_typeof(p_opened) <> 'array' or jsonb_array_length(p_opened) > 30 then raise exception 'bad_opened'; end if;
  loop
    c := public.gen_code();
    exit when not exists(select 1 from letters where code = c);
  end loop;
  insert into letters(code, author, art, color, room_ver, spot, prints, opened, official)
    values (c, uid, p_art, p_color, coalesce(p_room_ver, 1), p_spot, p_prints, p_opened, adm and coalesce(p_official, false));
  return c;
end $$;

-- ---------- 手紙をよむ ----------
create or replace function public.get_letter(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$
  select public.letter_json(l) from letters l
  where l.code = upper(trim(p_code))
    and (l.status = 'public' or l.author = auth.uid() or public.is_admin());
$$;

-- おまかせ（p_mode='random'）／まだ見つかってない（p_mode='unfound'）
create or replace function public.pick_letter(p_mode text default 'random', p_exclude uuid[] default '{}')
returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); r letters;
begin
  -- まだ遊んでいない手紙から。新しい手紙・まだ見つかってない手紙・挑戦が少ない手紙が出やすい
  select * into r from letters l
   where l.status = 'public' and l.author is distinct from uid
     and not (l.id = any(coalesce(p_exclude, '{}')))
     and (p_mode <> 'unfound' or l.found_count = 0)
     and not exists(select 1 from plays p where p.letter_id = l.id and p.player = uid)
   order by -ln(1 - random()) / (
       1
       + case when l.found_count = 0 then 2 else 0 end
       + greatest(0, 3 - extract(epoch from now() - l.created_at) / 86400.0)
       + case when l.play_count < 3 then 1 else 0 end)
   limit 1;
  if not found then
    -- ぜんぶ遊んだら、遊んだことのある手紙からも
    select * into r from letters l
     where l.status = 'public' and l.author is distinct from uid
       and not (l.id = any(coalesce(p_exclude, '{}')))
       and (p_mode <> 'unfound' or l.found_count = 0)
     order by random() limit 1;
  end if;
  if not found then return null; end if;
  return public.letter_json(r);
end $$;

-- ---------- 遊んだ結果を記録（統計はここだけで更新） ----------
create or replace function public.record_play(p_letter uuid, p_found boolean, p_ms int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); l letters; ins int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  if p_ms is null or p_ms < 0 or p_ms > 200000 then raise exception 'bad_time'; end if;
  select * into l from letters where id = p_letter and status = 'public' for update;
  if not found then raise exception 'not_found'; end if;
  if l.author = uid then
    return jsonb_build_object('counted', false, 'mine', true, 'play_count', l.play_count,
      'found_count', l.found_count, 'best_ms', l.best_ms);
  end if;
  insert into plays(letter_id, player, found, ms) values (p_letter, uid, coalesce(p_found, false), p_ms)
    on conflict do nothing;
  get diagnostics ins = row_count;
  if ins = 0 then
    return jsonb_build_object('counted', false, 'play_count', l.play_count,
      'found_count', l.found_count, 'best_ms', l.best_ms);
  end if;
  update letters set
    play_count  = play_count + 1,
    found_count = found_count + case when p_found then 1 else 0 end,
    best_ms     = case when p_found then least(coalesce(best_ms, p_ms), p_ms) else best_ms end
  where id = p_letter returning * into l;
  return jsonb_build_object('counted', true,
    'rank', case when p_found then l.found_count end,
    'play_count', l.play_count, 'found_count', l.found_count, 'best_ms', l.best_ms);
end $$;

-- ---------- 通報（3件で自動的に非表示） ----------
create or replace function public.report_letter(p_letter uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ins int;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  insert into reports(letter_id, reporter, reason) values (p_letter, uid, left(coalesce(p_reason, ''), 200))
    on conflict do nothing;
  get diagnostics ins = row_count;
  if ins > 0 then
    update letters set report_count = report_count + 1,
      status = case when report_count + 1 >= 3 then 'hidden' else status end
    where id = p_letter;
  end if;
end $$;

-- ---------- わたしの手紙 ----------
create or replace function public.my_letters() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(public.letter_json(l) order by l.created_at desc), '[]'::jsonb)
  from letters l where l.author = auth.uid();
$$;

-- ---------- 管理（admins に入っている人だけ） ----------
create or replace function public.admin_list(p_filter text default 'new') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select coalesce(jsonb_agg(x.j order by x.ord1 desc, x.created_at desc), '[]'::jsonb) into r from (
    select public.letter_json(l) || jsonb_build_object(
             'report_count', l.report_count,
             'reasons', (select coalesce(jsonb_agg(rp.reason order by rp.created_at desc), '[]'::jsonb)
                           from reports rp where rp.letter_id = l.id)) as j,
           case when p_filter = 'reported' then l.report_count else 0 end as ord1,
           l.created_at
    from letters l
    where case p_filter
            when 'reported' then l.report_count > 0
            when 'hidden'   then l.status = 'hidden'
            when 'official' then l.official
            else true end
    order by case when p_filter = 'reported' then l.report_count else 0 end desc, l.created_at desc
    limit 300) x;
  return r;
end $$;

create or replace function public.admin_set_status(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if p_status not in ('public','hidden') then raise exception 'bad_status'; end if;
  if p_status = 'public' then
    -- 元に戻すときは通報もリセット（すぐまた隠れないように）
    delete from reports where letter_id = p_id;
    update letters set status = 'public', report_count = 0 where id = p_id;
  else
    update letters set status = 'hidden' where id = p_id;
  end if;
end $$;

create or replace function public.admin_set_official(p_id uuid, p_official boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update letters set official = p_official where id = p_id;
end $$;

create or replace function public.admin_delete(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  delete from letters where id = p_id;
end $$;

-- サイト（anon / ログイン済み）から呼べる関数
grant execute on function
  public.is_admin(), public.create_letter(jsonb,text,int,jsonb,jsonb,jsonb,boolean),
  public.get_letter(text), public.pick_letter(text,uuid[]), public.record_play(uuid,boolean,int),
  public.report_letter(uuid,text), public.my_letters(),
  public.admin_list(text), public.admin_set_status(uuid,text), public.admin_set_official(uuid,boolean),
  public.admin_delete(uuid)
  to anon, authenticated;

-- ひみつのサンタレター：累計の数（タイトル画面の「これまでに〇通」用）
-- 手紙や遊んだ人の中身は返さず、数だけを返す。ログインしていなくても呼べる。
create or replace function public.site_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'letters', (select count(*) from letters),
    'plays',   (select count(*) from plays),
    'found',   (select count(*) from plays where found)
  );
$$;
revoke all on function public.site_stats() from public;
grant execute on function public.site_stats() to anon, authenticated;
