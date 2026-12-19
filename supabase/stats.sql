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
