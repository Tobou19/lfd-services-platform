import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
const sql = s=>db.exec(s)
const rows = async s=>(await db.query(s)).rows
const accounts = [1,2,3,4].map(n=>'00000000-0000-4000-8000-00000000000'+n)
const [admin, staff, client, pending] = accounts
const session = async id=>sql("reset role; set role authenticated; set lfd.uid='"+id+"'")
const change = (id,was,now)=>db.query('select public.lfd_change_role($1,$2,$3)',[id,was,now])
try {
 await sql(`
 create role authenticated; create role anon; create role service_role bypassrls;
 create schema auth; create schema storage;
 grant usage on schema auth,storage to authenticated,anon,service_role;
 create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}',email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('lfd.uid',true),'')::uuid $$;
 create function auth.jwt() returns jsonb language sql stable as $$ select '{}'::jsonb $$;
 create table storage.buckets(id text primary key,name text, public boolean);
 create table storage.objects(bucket_id text);
 `)
 for (const file of ['schema.sql','admin-controls.sql']) {
   await sql(readFileSync(new URL('../supabase/'+file, import.meta.url),'utf8'))
   console.log('OK',file)
 }
 for (const [i,id] of accounts.entries()) await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,$3)',[id,'test'+i+'@example.invalid',i===3?null:new Date().toISOString()])
 assert.equal((await rows("select * from profiles where role='client'")).length,4)
 await sql("update public.profiles set role='admin' where id='"+admin+"'")
 await session(admin)
 await change(staff,'client','staff')
 await assert.rejects(change(admin,'admin','client'),{code:'42501'})
 await assert.rejects(change(pending,'client','staff'),{code:'P0001'})
 await assert.rejects(change(staff,'client','student'),{code:'P0001'})
 console.log('OK admin role update + self/confirmation/stale controls')
 await session(staff)
 await sql("update booking_rates set amount_xaf=500 where department='orientation'")
 await assert.rejects(change(client,'client','student'),{code:'42501'})
 assert.equal((await rows('select * from admin_events')).length,0)
 await session(client)
 assert.equal((await rows('select * from profiles')).length,1)
 assert.equal((await rows('select * from admin_events')).length,0)
 console.log('OK staff, client RLS')
 await session(admin)
 const log = await rows('select actor,resource,record_id,previous_role,new_role from admin_events order by id')
 assert.equal(log.length,3)
 assert.deepEqual(log[1],{actor:admin,resource:'profiles',record_id:staff,previous_role:'client',new_role:'staff'})
 assert.equal(log[2].record_id,'orientation')
 assert.equal(log[2].actor,staff)
 await assert.rejects(sql('delete from admin_events where false'),{code:'42501'})
 await sql('reset role; set role anon')
 await assert.rejects(sql('select * from admin_events'),{code:'42501'})
 console.log('OK actor, record, role history; admin cannot delete; anon cannot read')
 await sql(`
 reset role; reset lfd.uid; set role service_role;
 insert into products(sku,title,slug,category,price_xaf,price_usd,stock_quantity)
 values ('test','test','test','plantes',100,1,10);
 insert into orders(order_number,customer_name,customer_email,customer_phone,total_amount)
 values ('order1','test','order@example.invalid','000',300);
 insert into order_items(order_id,product_id,quantity,unit_price)
 select o.id,p.id,3,100 from orders o cross join products p;
 insert into payment_transactions(transaction_ref,source_type,source_id,provider,amount,currency)
 select 'test-ref','order',id,'stripe_card',300,'XAF' from orders;
 `)
 const settle = async ()=>(await rows("select public.settle_payment('test-ref',300,'XAF','{}') as data"))[0].data.result
 const stock = async ()=>(await rows("select stock_quantity from products"))[0].stock_quantity
 assert.equal(await stock(),10)
 assert.equal(await settle(),'settled')
 assert.equal(await stock(),7)
 assert.equal(await settle(),'duplicate')
 assert.equal(await stock(),7)
 assert.equal((await rows('select status from orders'))[0].status,'paid')
 console.log('OK settlement and duplicate, stock 10 → 7 → 7, order paid')
} catch(e) {console.error(e.message,e.code,e.where,e.position,e.detail,e.stack?.slice(0,450));process.exitCode=1}
finally {await db.close()}
