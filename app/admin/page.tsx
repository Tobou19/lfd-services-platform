import { redirect } from 'next/navigation';
import { AdminConsole } from '@/components/admin/AdminConsole';
import { asUser, currentUser } from '@/lib/supabase/server';
export const metadata = { title: 'Administration', robots: { index: false } };
export default async function Page() {
  // Second contrôle après proxy.ts ; la RLS reste la barrière finale.
  const user = await currentUser(); if (!user) redirect('/connexion?redirect=/admin');
  const { data } = await (await asUser()).from('profiles').select('role').eq('id', user.id).single();
  if (!['admin', 'staff'].includes(data?.role)) redirect('/?error=unauthorized_admin');
  return <div lang="fr" className="wrap py-14"><h1 className="mb-8 text-[42px]">Console (LFD)-Services</h1><AdminConsole isAdmin={data?.role === 'admin'} /></div>;
}
