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
 for (const file of ['schema.sql','admin-controls.sql','protections.sql']) {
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
 // Dernière unité : un seul client l'obtient ; le même client peut reprendre son panier.
 await sql("update products set stock_quantity=1")
 const product=(await rows('select id from products'))[0].id
 const order = async (mail,q=1)=>(await db.query('select public.place_order($1,$2) as r',[{order_number:'N'+Math.random(),customer_name:'T',customer_email:mail,customer_phone:'1',currency:'XAF'},JSON.stringify([{product_id:product,quantity:q,unit_price:100}])])).rows[0].r
 const first=await order('a@example.invalid')
 assert.equal(first.amount,100)
 assert.equal((await order('b@example.invalid')).error,'stock')
 assert.ok((await order('A@example.invalid')).id)
 await sql("update orders set created_at=now()-interval '2 hours' where status='pending'")
 assert.ok((await order('b@example.invalid')).id)
 await sql('update products set is_active=false')
 assert.equal((await order('c@example.invalid')).error,'gone')
 console.log('OK atomic order, last unit held one hour')
 const open = async (ref,provider='stripe_card')=>(await db.query('select public.open_payment($1) as r',[{transaction_ref:ref,source_type:'order',source_id:first.id,provider,amount:100,currency:'XAF'}])).rows[0].r
 assert.deepEqual(await open('p1'),{})
 assert.equal((await open('p2')).transaction_ref,'p1')
 await sql("update payment_transactions set checkout_url='https://pay' where transaction_ref='p1'")
 assert.equal((await open('p3')).checkout_url,'https://pay')
 assert.deepEqual(await open('p4','mtn_momo'),{})
 console.log('OK one open payment per provider')
 const hit = async ()=>(await rows("select public.hit_rate('k',2,600) as r"))[0].r
 assert.deepEqual([await hit(),await hit(),await hit()],[true,true,false])
 console.log('OK rate limit')
 await sql('reset role')
 await sql("delete from orders where order_number='"+first.reference_code+"'")
 assert.equal((await rows("select count(*)::int n from admin_events where operation='DELETE'"))[0].n,1)
 await assert.rejects(sql('delete from admin_events'),{code:'42501'})
 await assert.rejects(sql("update admin_events set actor=null"),{code:'42501'})
 await sql("set lfd.uid='"+admin+"'")
 const broken = async ()=>(await rows('select public.lfd_check_events() as r'))[0].r
 assert.equal(await broken(),null)
 await sql("alter table admin_events disable trigger append_only; update admin_events set record_id='x' where id=(select id from admin_events order by id offset 1 limit 1)")
 assert.notEqual(await broken(),null)
 console.log('OK append-only sealed journal, deletions logged')
} catch(e) {console.error(e.message,e.code,e.where,e.position,e.detail,e.stack?.slice(0,450));process.exitCode=1}
finally {await db.close()}
