begin;

create extension if not exists pgtap with schema extensions;

select plan(17);

-- 20261130000001_transfer_notes_and_history.sql: what the sender and the
-- recipient can read back about a transfer.
--
-- A sends; B receives. A has an Admin, a Member with the inventory permission
-- and a Member without it.

insert into auth.users (instance_id, id, aud, role, email)
values
  ('00000000-0000-0000-0000-000000000000', '6a000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'hist-a-admin@test.invalid'),
  ('00000000-0000-0000-0000-000000000000', '6a000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'hist-a-inv@test.invalid'),
  ('00000000-0000-0000-0000-000000000000', '6a000000-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'hist-a-noinv@test.invalid'),
  ('00000000-0000-0000-0000-000000000000', '6a000000-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'hist-b-admin@test.invalid');

insert into public.organisation (id, name, owner_id, accepts_transfers)
values
  ('6b000000-0000-0000-0000-000000000001', 'Hist A sender', '6a000000-0000-0000-0000-000000000001', false),
  ('6b000000-0000-0000-0000-000000000002', 'Hist B recipient', '6a000000-0000-0000-0000-000000000004', true);

insert into public.org_user (organisation_id, user_id, role, is_active, permissions)
values
  ('6b000000-0000-0000-0000-000000000001', '6a000000-0000-0000-0000-000000000001', 'Admin', true, '{}'),
  ('6b000000-0000-0000-0000-000000000001', '6a000000-0000-0000-0000-000000000002', 'Member', true, '{inventory}'),
  ('6b000000-0000-0000-0000-000000000001', '6a000000-0000-0000-0000-000000000003', 'Member', true, '{}'),
  ('6b000000-0000-0000-0000-000000000002', '6a000000-0000-0000-0000-000000000004', 'Admin', true, '{}');

insert into public.species (id, name, organisation_id)
values ('6c000000-0000-0000-0000-000000000001', 'Hist species', '6b000000-0000-0000-0000-000000000001');

insert into public.batches (id, collection_id, species_id, organisation_id, code, weight_grams)
values ('6e000000-0000-0000-0000-000000000001', null, '6c000000-0000-0000-0000-000000000001', '6b000000-0000-0000-0000-000000000001', 'HIST-1', null);

insert into public.batch_custody (batch_id, organisation_id)
values ('6e000000-0000-0000-0000-000000000001', '6b000000-0000-0000-0000-000000000001');

insert into public.sub_batches (id, batch_id, weight_grams, notes)
values
  ('6f000000-0000-0000-0000-000000000001', '6e000000-0000-0000-0000-000000000001', 10, 'Declined bag'),
  ('6f000000-0000-0000-0000-000000000002', '6e000000-0000-0000-0000-000000000001', 11, 'Opt-out bag'),
  ('6f000000-0000-0000-0000-000000000003', '6e000000-0000-0000-0000-000000000001', 12, 'Cancelled bag'),
  ('6f000000-0000-0000-0000-000000000004', '6e000000-0000-0000-0000-000000000001', 13, 'Accepted bag');

create temporary table hist (key text primary key, result jsonb);
grant all on hist to authenticated;

-- Signs the following statements in as one of the four users.
create function pg_temp.sign_in(p_user integer) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    format('{"sub":"6a000000-0000-0000-0000-00000000000%s","role":"authenticated"}', p_user),
    true
  )
$$;

create function pg_temp.send(p_key text, p_bag integer, p_note text) returns void language sql as $$
  insert into hist
  select p_key, public.fn_send_bags_for_transfer(
    '6b000000-0000-0000-0000-000000000002',
    format('[{"sub_batch_id":"6f000000-0000-0000-0000-00000000000%s"}]', p_bag)::jsonb,
    p_note,
    gen_random_uuid()
  )
$$;

create function pg_temp.respond(p_key text, p_accept boolean) returns jsonb language sql as $$
  select public.fn_respond_transfer_link_request(
    (select (result -> 'transfer' ->> 'link_request_id')::uuid from hist where key = p_key),
    p_accept
  )
$$;

set local role authenticated;

-- 1. Declined, by an inventory Member's send.
select pg_temp.sign_in(2);
select pg_temp.send('declined', 1, 'please decline');

select pg_temp.sign_in(4);
select results_eq(
  $$ select notes from public.fn_incoming_transfer_notes() $$,
  array['please decline'],
  'the recipient Admin sees the note on a waiting request'
);
select pg_temp.respond('declined', false);

select is_empty(
  $$ select * from public.fn_incoming_transfer_notes() $$,
  'a resolved request no longer has a waiting note'
);

-- 2. Closed by the recipient opting out.
select pg_temp.sign_in(1);
select pg_temp.send('optout', 2, null);
select pg_temp.sign_in(4);
select public.fn_set_accepts_transfers(false);
select public.fn_set_accepts_transfers(true);

-- 3. Cancelled by the sender.
select pg_temp.sign_in(2);
select pg_temp.send('cancelled', 3, null);
select public.fn_cancel_ownership_transfer(
  (select (result -> 'transfer' ->> 'id')::uuid from hist where key = 'cancelled')
);

-- 4. Accepted.
select pg_temp.send('completed', 4, 'keep dry');
select pg_temp.sign_in(4);
select pg_temp.respond('completed', true);

select pg_temp.sign_in(2);

select is(
  jsonb_array_length(public.fn_transfer_history()),
  4,
  'an inventory Member reads every closed outgoing transfer'
);

select is(
  (select e ->> 'status' from jsonb_array_elements(public.fn_transfer_history()) e
   where e -> 'items' -> 0 ->> 'sub_batch_id' = '6f000000-0000-0000-0000-000000000001'),
  'declined',
  'a declined transfer is reported as declined'
);

select is(
  (select e ->> 'status' from jsonb_array_elements(public.fn_transfer_history()) e
   where e -> 'items' -> 0 ->> 'sub_batch_id' = '6f000000-0000-0000-0000-000000000002'),
  'recipient_stopped_accepting',
  'an opt-out is told apart from the sender cancelling'
);

select is(
  (select e ->> 'status' from jsonb_array_elements(public.fn_transfer_history()) e
   where e -> 'items' -> 0 ->> 'sub_batch_id' = '6f000000-0000-0000-0000-000000000003'),
  'cancelled',
  'a transfer the sender cancelled is reported as cancelled'
);

select is(
  (select e ->> 'status' from jsonb_array_elements(public.fn_transfer_history()) e
   where e -> 'items' -> 0 ->> 'sub_batch_id' = '6f000000-0000-0000-0000-000000000004'),
  'completed',
  'an accepted transfer stays in the history after its bag has left'
);

select is(
  (select jsonb_build_object(
     'recipient', e ->> 'recipient_org_name',
     'notes', e ->> 'notes',
     'batch_code', e -> 'items' -> 0 ->> 'batch_code',
     'species', e -> 'items' -> 0 ->> 'species_name',
     'weight', (e -> 'items' -> 0 ->> 'weight_grams')::numeric
   )
   from jsonb_array_elements(public.fn_transfer_history()) e
   where e ->> 'status' = 'completed'),
  '{"recipient":"Hist B recipient","notes":"keep dry","batch_code":"HIST-1","species":"Hist species","weight":13}'::jsonb,
  'a history entry names the recipient, note and what was sent'
);

-- Visibility.
select pg_temp.sign_in(3);
select throws_ok(
  $$ select public.fn_transfer_history() $$,
  '42501',
  null,
  'a Member without the inventory permission cannot read the history'
);

select pg_temp.sign_in(4);
select is(
  public.fn_transfer_history(),
  '[]'::jsonb,
  'the recipient does not see the sender''s history'
);

-- The note travels with the received batch.
reset role;
insert into hist
select 'received', to_jsonb(oti.received_batch_id)
from public.ownership_transfer_item oti
where oti.sub_batch_id = '6f000000-0000-0000-0000-000000000004'
  and oti.received_batch_id is not null;
set local role authenticated;

select pg_temp.sign_in(4);
select is(
  public.fn_received_batch_note((select (result #>> '{}')::uuid from hist where key = 'received')),
  'keep dry',
  'the recipient reads the note on the received batch'
);

select pg_temp.sign_in(1);
select throws_ok(
  $$ select public.fn_received_batch_note((select (result #>> '{}')::uuid from hist where key = 'received')) $$,
  'P0002',
  null,
  'another organisation cannot read the note through the batch id'
);

select is_empty(
  $$ select * from public.fn_incoming_transfer_notes() $$,
  'the sender has no incoming notes'
);

select pg_temp.sign_in(2);
select throws_ok(
  $$ select * from public.fn_incoming_transfer_notes() $$,
  '42501',
  null,
  'incoming notes are Admin only'
);

reset role;
select set_config('request.jwt.claims', '', true);

select ok(
  not has_function_privilege('anon', 'public.fn_transfer_history()', 'execute'),
  'anon cannot execute fn_transfer_history'
);
select ok(
  not has_function_privilege('anon', 'public.fn_incoming_transfer_notes()', 'execute'),
  'anon cannot execute fn_incoming_transfer_notes'
);
select ok(
  not has_function_privilege('anon', 'public.fn_received_batch_note(uuid)', 'execute'),
  'anon cannot execute fn_received_batch_note'
);

select * from finish();

rollback;
