create function pg_temp.ok(c boolean, m text) returns void language plpgsql as $$ begin if c is not true then raise exception 'FAIL: %', m; end if; raise notice 'ok: %', m; end $$;
create function pg_temp.denied(q text, m text) returns void language plpgsql as $$
begin execute q; raise exception 'FAIL (allowed): %', m; exception when insufficient_privilege or check_violation then raise notice 'ok: %', m; end $$;
grant execute on all functions in schema pg_temp to public;
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-0000000000ad');
insert into admins values ('00000000-0000-0000-0000-0000000000ad');
select pg_temp.ok((select count(*) from ideas) = 20 and (select count(*) from steps) = 105, 'seed runs twice without duplicates');
update ideas set status = 'rejected' where slug = '5l-planter';

set role anon;
select pg_temp.ok((select count(*) from ideas) = 19, 'visitor cannot see rejected ideas');
select pg_temp.ok((select count(*) from steps s where not exists (select 1 from ideas i where i.id = s.idea_id)) = 0, 'visitor cannot see steps of rejected ideas');
select pg_temp.denied('select * from saved_ideas', 'visitor cannot read saved');
select pg_temp.denied('select * from reports', 'visitor cannot read reports');
select pg_temp.denied('select * from ai_cache', 'visitor cannot read AI cache');
select pg_temp.denied($q$ insert into reports (idea_slug, reason) values ('x', 'other') $q$, 'visitor cannot write reports directly');
select pg_temp.denied($q$ select consume_ai_quota(array['a'], array[1]) $q$, 'visitor cannot touch quota');
select pg_temp.denied($q$ update ideas set status = 'published' $q$, 'visitor cannot publish');
reset role;

set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into saved_ideas (idea_id) select id from ideas where slug = '5l-scoop';
insert into completions (idea_id, photo_path) select id, '00000000-0000-0000-0000-00000000000a/x.jpg' from ideas where slug = '5l-scoop';
insert into storage.objects (bucket_id, name) values ('results', '00000000-0000-0000-0000-00000000000a/x.jpg');
select pg_temp.ok((select is_private from completions), 'photo is private by default');
select pg_temp.denied($q$ insert into completions (idea_id, photo_path) select id, '00000000-0000-0000-0000-00000000000b/x.jpg' from ideas where slug = '5l-toolbox' $q$, 'cannot reference another user photo');
select pg_temp.denied($q$ insert into saved_ideas (user_id, idea_id) select '00000000-0000-0000-0000-00000000000b', id from ideas limit 1 $q$, 'cannot save for another user');
select pg_temp.denied($q$ insert into admins values ('00000000-0000-0000-0000-00000000000a') $q$, 'cannot self-promote');
select pg_temp.denied($q$ insert into ideas (slug, item_slug, material, title, benefit, minutes, difficulty) values ('zz', 'water-5l', 'plastic', 'تجربة', 'تجربة تجربة', 5, 'easy') $q$, 'normal user cannot add ideas');
with u as (update ideas set status = 'published' returning 1) select pg_temp.ok((select count(*) from u) = 0, 'normal user update touches 0 rows');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select pg_temp.ok((select count(*) from saved_ideas) = 0 and (select count(*) from completions) = 0 and (select count(*) from storage.objects) = 0, 'other user sees nothing private');

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000ad';
select pg_temp.ok((select count(*) from ideas) = 20, 'admin sees rejected');
select save_idea('{"slug":"admin-1","item":"water-5l","material":"plastic","title":"فكرة إدارة","benefit":"للتجربة فقط","minutes":5,"difficulty":"easy","extras":["قلم"],"tags":["garden"],"storage":false,"notes":[],"search":{"ar":"أ","en":"a"},"result":[],"tools":["tape"],"steps":[{"text":"خطوة أولى","scene":[]},{"text":"خطوة ثانية","measure":"5 سم","scene":[]}],"source":{"url":"https://example.com/p","platform":"example.com"}}');
select pg_temp.ok((select status = 'draft' from ideas where slug = 'admin-1') and (select count(*) from steps s join ideas i on i.id = s.idea_id where i.slug = 'admin-1') = 2 and (select count(*) from sources) = 1, 'admin idea saved atomically as draft');
select pg_temp.denied($q$ update ideas set tags = '{kids}' where slug = 'bag-rope' $q$, 'bags can never be tagged for kids');
update ideas set status = 'published' where slug = 'admin-1';
select pg_temp.ok((select status = 'published' from ideas where slug = 'admin-1'), 'admin can publish');
reset role; reset request.jwt.claim.sub;

set role service_role;
select pg_temp.ok(consume_ai_quota(array['u', 'all'], array[2, 10]), 'quota 1/2');
select pg_temp.ok(consume_ai_quota(array['u', 'all'], array[2, 10]), 'quota 2/2');
select pg_temp.ok(not consume_ai_quota(array['u', 'all'], array[2, 10]), 'quota blocks third');
select pg_temp.ok((select count from ai_usage where key = 'all') = 2, 'blocked request does not consume global quota');
reset role;
