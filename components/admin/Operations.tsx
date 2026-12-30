'use client';
import { useEffect, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { Alert, Field, Submit, useSubmit } from '../forms';

const labels = ['Rendez-vous à confirmer', 'Messages à traiter', 'Commandes payées à préparer', 'Factures non soldées'];
const roles = { client: 'Client', student: 'Élève', vip_member: 'Membre VIP', staff: 'Personnel', admin: 'Administrateur' };
type Profile = { id: string; email: string; full_name: string; role: keyof typeof roles };
type Entry = { id: number; actor: string | null; resource: string; operation: string; record_id: string; previous_role: string | null; new_role: string | null; created_at: string };

function useRefresh<T>(fetchData: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let stop = false, running = false;
    async function load() {
      if (document.hidden || running) return;
      running = true;
      try {
        const value = await fetchData();
        if (!stop) { setData(value); setError(false); }
      } catch { if (!stop) setError(true); }
      finally { running = false; }
    }
    void load();
    const timer = window.setInterval(load, 60000);
    document.addEventListener('visibilitychange', load);
    return () => { stop = true; clearInterval(timer); document.removeEventListener('visibilitychange', load); };
  }, [version, fetchData]);
  return { data, error, refresh: () => setVersion(v => v + 1) };
}

async function counts() {
  const db = browserDb();
  const count = (table: string) => db.from(table).select('id', { count: 'exact', head: true });
  const results = await Promise.all([
    count('consultations_bookings').eq('booking_status', 'pending'),
    count('site_messages').eq('handled', false),
    count('orders').eq('status', 'paid'),
    count('invoices').in('status', ['unpaid', 'partial', 'overdue']),
  ]);
  if (results.some(r => r.error || r.count === null)) throw new Error();
  return { values: results.map(r => r.count), time: new Date().toLocaleTimeString('fr-FR') };
}

export function Dashboard() {
  const { data, error, refresh } = useRefresh(counts);
  return <section>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <h2 className="text-3xl">À traiter</h2>
      <button className="btn !min-h-11" onClick={refresh}>Actualiser</button>
    </div>
    {error ? <Alert>Indicateurs indisponibles. Vérifiez votre connexion.</Alert> :
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{labels.map((label, i) =>
        <div className="card p-6" key={label}><dt>{label}</dt><dd className="mt-2 text-4xl text-strong">{data?.values[i] ?? '…'}</dd></div>)}</dl>}
    {data && !error && <p className="mt-5">Mis à jour à {data.time} · Actualisation chaque minute lorsque cet onglet est visible.</p>}
  </section>;
}

async function history() {
  const db = browserDb();
  const [events, privileges, seal] = await Promise.all([
    // Les envois anonymes de formulaires ne doivent pas chasser les opérations du personnel.
    db.from('admin_events').select('*').or('actor.not.is.null,resource.in.(payment_transactions,profiles),operation.eq.DELETE').order('id', { ascending: false }).limit(30),
    db.from('admin_events').select('id', { count: 'exact', head: true }).eq('resource', 'profiles')
      .or('previous_role.in.(admin,staff),new_role.in.(admin,staff)').gte('created_at', new Date(Date.now() - 86400000).toISOString()),
    db.rpc('lfd_check_events'),
  ]);
  if (events.error || privileges.error) throw new Error();
  return { rows: events.data as Entry[], alerts: privileges.count, sealed: !seal.error, broken: seal.data as number | null };
}

export function Access() {
  const journal = useRefresh(history);
  const [target, setTarget] = useState<Profile>();
  const [message, setMessage] = useState('');
  const { busy, error, run } = useSubmit();
  return <section className="space-y-6">
    <h2 className="text-3xl">Droits des comptes</h2>
    {journal.error && <Alert>Journal indisponible. Vérifiez les droits et la migration admin-controls.sql.</Alert>}
    {!!journal.data?.alerts && <Alert>{journal.data.alerts} changement(s) concernant le personnel ou les administrateurs ces dernières 24 heures. Vérifiez le journal.</Alert>}
    {journal.data?.sealed && (journal.data.broken ? <Alert>Journal altéré à partir de la ligne {journal.data.broken}. Prévenez l’administrateur de la base.</Alert> : <Alert ok>Journal intact : chaque ligne correspond à son scellé.</Alert>)}
    <form className="flex flex-wrap items-end gap-3" onSubmit={e => {
      e.preventDefault();
      const email = String(new FormData(e.currentTarget).get('email')).trim();
      setTarget(undefined); setMessage('');
      run(async () => {
        const r = await browserDb().from('profiles').select('id,email,full_name,role').eq('email', email).maybeSingle();
        if (r.error || !r.data) throw new Error('Profil introuvable. Vérifiez l’adresse exacte.');
        setTarget(r.data as Profile);
      });
    }}>
      <Field name="email" type="email" required label="Adresse exacte du compte" />
      <Submit busy={busy}>Rechercher</Submit>
    </form>
    {target && <form className="card flex flex-wrap items-end gap-5 p-5" onSubmit={e => {
      e.preventDefault();
      const role = String(new FormData(e.currentTarget).get('role')) as keyof typeof roles;
      if (role === target.role || !window.confirm('Attribuer le rôle « ' + roles[role] + ' » à ' + target.email + ' ?')) return;
      run(async () => {
        const r = await browserDb().rpc('lfd_change_role', { target_id: target.id, expected_role: target.role, requested_role: role });
        if (r.error) throw new Error('Modification refusée. Vérifiez le rôle actuel, la confirmation du compte et vos droits. Vous ne pouvez pas modifier votre propre rôle.');
        setMessage('Rôle mis à jour pour ' + target.email + ' • ' + roles[role]);
        setTarget(undefined); journal.refresh();
      });
    }}>
      <p className="break-all">{target.full_name} · {target.email}<br />Rôle actuel : {roles[target.role]}</p>
      <label>Nouveau rôle<select className="field" name="role" defaultValue={target.role}>{Object.entries(roles).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <Submit busy={busy}>Modifier</Submit>
    </form>}
    {error && <Alert>{error}</Alert>}{message && <Alert ok>{message}</Alert>}
    <div className="flex flex-wrap justify-between gap-3"><h2 className="text-2xl">30 dernières opérations</h2><button className="btn" onClick={journal.refresh}>Actualiser</button></div>
    {!journal.error && <ul className="divide-y divide-line">{journal.data?.rows.map(r => <li key={r.id} className="break-words py-4">
      <strong>{r.resource} · {r.operation} {r.new_role && (r.previous_role + ' → ' + r.new_role)}</strong>
      <p>{new Date(r.created_at).toLocaleString('fr-FR')} · Auteur {r.actor ?? 'système'} · Cible {r.record_id}</p>
    </li>)}{journal.data?.rows.length === 0 && <li>Aucune opération.</li>}</ul>}
  </section>;
}
