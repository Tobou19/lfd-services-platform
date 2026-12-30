'use client';
import { useCallback, useEffect, useState } from 'react';
import { money } from '@/lib/money';
import { categories, departments, eventTypes, levels } from '@/lib/site';
import { browserDb } from '@/lib/supabase/browser';
import { Alert, Field, Submit, useSubmit } from '../forms';
import { Dashboard, Access } from './Operations';
import QrTicketScanner from './QrTicketScanner';

type Row = Record<string, any>; // lignes hétérogènes affichées telles quelles
const db = () => browserDb();
const ok = <T extends { error: { message: string } | null }>(r: T) => { if (r.error) throw new Error(`Enregistrement refusé : ${r.error.message}`); return r; };
const slugify = (s: string) => `${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${Date.now().toString(36)}`;
const dt = (s: string) => new Date(s).toLocaleString('fr-FR', { timeZone: 'Africa/Douala', dateStyle: 'medium', timeStyle: 'short' });
const Select = ({ label, name, options, empty }: { label: string; name: string; options: [string, string][]; empty?: string }) => <label className="block"><span className="lab">{label}</span><select name={name} className="field">{empty && <option value="">{empty}</option>}{options.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
const opts = (o: Record<string, { fr: string }>) => Object.entries(o).map(([k, v]) => [k, v.fr] as [string, string]);

function useRows(table: string, cols: string, order = 'created_at') {
  const [rows, setRows] = useState<Row[] | null>(null), [err, setErr] = useState('');
  const load = useCallback(async () => { const r = await db().from(table).select(cols).order(order, { ascending: false }).limit(100); if (r.error) setErr(r.error.message); else setRows(r.data as Row[]); }, [table, cols, order]);
  useEffect(() => { load(); }, [load]);
  return { rows, err, load };
}
function List({ d, render }: { d: ReturnType<typeof useRows>; render: (r: Row) => React.ReactNode }) {
  if (d.err) return <Alert>{d.err}</Alert>;
  return <ul className="mt-10 divide-y divide-line border-y border-line">{d.rows === null ? <li className="py-4">Chargement…</li> : d.rows.length ? d.rows.map((r) => <li key={r.id ?? r.department} className="flex flex-wrap items-center justify-between gap-4 py-4 text-strong">{render(r)}</li>) : <li className="py-4">Rien pour le moment.</li>}</ul>;
}
function Form({ title, save, label = 'Enregistrer', children }: { title: string; save: (f: Row, form: HTMLFormElement) => Promise<string>; label?: string; children: React.ReactNode }) {
  const { busy, error, run } = useSubmit(), [msg, setMsg] = useState('');
  return <form className="card p-7" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; setMsg(''); run(async () => { setMsg(await save(Object.fromEntries(new FormData(form)), form)); form.reset(); }); }}><h2 className="mb-6 text-[28px]">{title}</h2><div className="grid gap-5 sm:grid-cols-2">{children}</div><div className="mt-6 space-y-4">{error && <Alert>{error}</Alert>}{msg && <Alert ok>{msg}</Alert>}<Submit busy={busy}>{label}</Submit></div></form>;
}

function Invoices() {
  const d = useRows('invoices', 'id, invoice_number, client_name, client_email, total_amount, amount_paid, currency, status'), [n, setN] = useState(1);
  return <><Form title="Émettre une facture" label="Émettre la facture" save={async (f) => {
    const items = Array.from({ length: n }, (_, i) => ({ label: String(f[`l${i}`]).trim(), quantity: Number(f[`q${i}`]), unit_price: Number(f[`p${i}`]) }));
    const round = (x: number) => (f.currency === 'XAF' ? Math.round(x) : Math.round(x * 100) / 100), subtotal = round(items.reduce((s, i) => s + i.quantity * i.unit_price, 0)), tax_amount = round(subtotal * Number(f.tax) / 100);
    const r = ok(await db().from('invoices').insert({ client_name: f.client_name, client_email: String(f.client_email).trim().toLowerCase(), client_phone: f.client_phone || null, description: f.description, due_date: f.due_date, currency: f.currency, items, subtotal, tax_amount, total_amount: subtotal + tax_amount }).select('invoice_number').single());
    setN(1); d.load(); return `Facture ${r.data!.invoice_number} émise. Transmettez ce numéro au bénéficiaire, qui la règle sur /payer-facture.`;
  }}><Field label="Bénéficiaire" name="client_name" required /><Field label="Email" name="client_email" type="email" required /><Field label="Téléphone" name="client_phone" type="tel" /><Field label="Échéance" name="due_date" type="date" required /><Field label="Objet" name="description" required className="sm:col-span-2" />
    {Array.from({ length: n }, (_, i) => <div key={i} className="grid gap-3 sm:col-span-2 sm:grid-cols-[1fr_100px_180px]"><Field label={`Prestation ${i + 1}`} name={`l${i}`} required /><Field label="Quantité" name={`q${i}`} type="number" min={1} step="any" defaultValue={1} required /><Field label="Prix unitaire" name={`p${i}`} type="number" min={0} step="any" required /></div>)}
    <div className="flex gap-3 sm:col-span-2"><button type="button" className="btn !min-h-11" onClick={() => setN(n + 1)}>Ajouter une ligne</button>{n > 1 && <button type="button" className="btn !min-h-11" onClick={() => setN(n - 1)}>Retirer la dernière</button>}</div>
    <Select label="Devise" name="currency" options={[['XAF', 'XAF'], ['USD', 'USD'], ['EUR', 'EUR']]} /><Field label="Taxe (%)" name="tax" type="number" min={0} max={100} step="any" defaultValue={0} required /></Form>
    <List d={d} render={(r) => <><span>{r.invoice_number}<br /><span className="text-mute">{r.client_name} · {r.client_email}</span></span><span>{money(r.amount_paid, r.currency)} / {money(r.total_amount, r.currency)} · {({ unpaid: 'À régler', partial: 'Acompte', paid: 'Soldée', overdue: 'En retard', cancelled: 'Annulée' } as Row)[r.status]}</span></>} /></>;
}
function Events() {
  const d = useRows('live_seminars_events', 'id, title, start_time, location_or_platform, ticket_price_xaf, max_capacity', 'start_time');
  return <><Form title="Programmer un événement" label="Programmer" save={async (f) => {
    const s = new Date(`${f.start}:00+01:00`), e = new Date(`${f.end}:00+01:00`); if (e <= s) throw new Error('La fin doit suivre le début.');
    ok(await db().from('live_seminars_events').insert({ title: f.title, slug: slugify(f.title), event_type: f.event_type, description: f.description || null, start_time: s.toISOString(), end_time: e.toISOString(), location_or_platform: f.location, stream_room_id: f.stream || null, ticket_price_xaf: Number(f.price), max_capacity: f.capacity ? Number(f.capacity) : null })); d.load(); return 'Événement programmé et visible sur /seminaires.';
  }}><Field label="Titre" name="title" required /><Select label="Type" name="event_type" options={opts(eventTypes)} /><Field label="Début (heure de Yaoundé)" name="start" type="datetime-local" required /><Field label="Fin" name="end" type="datetime-local" required /><Field label="Lieu ou plateforme (public)" name="location" required /><Field label="Lien de la salle (https, billets payés seulement)" name="stream" type="url" pattern="https://.*" /><Field label="Prix du billet (XAF, 0 = gratuit)" name="price" type="number" min={0} step={5} defaultValue={0} required /><Field label="Capacité" name="capacity" type="number" min={1} /><Field label="Description" name="description" area className="sm:col-span-2" /></Form>
    <List d={d} render={(r) => <><span>{r.title}<br /><span className="text-mute">{dt(r.start_time)} · {r.location_or_platform}</span></span><span>{Number(r.ticket_price_xaf) ? money(r.ticket_price_xaf, 'XAF') : 'Gratuit'}{r.max_capacity && ` · ${r.max_capacity} places`}</span></>} /></>;
}
async function upload(file: File) {
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.${(file.name.split('.').pop() ?? 'bin').replace(/[^a-z0-9]/gi, '').toLowerCase()}`;
  ok(await db().storage.from('lfd-media-vault').upload(path, file, { contentType: file.type })); return path;
}
function Media() {
  const d = useRows('media_vault', 'id, title, media_type, access_level'), c = useRows('academy_courses', 'id, title');
  return <><Form title="Ajouter un média protégé" label="Envoyer le fichier" save={async (f) => { const storage_path = await upload(f.file); ok(await db().from('media_vault').insert({ title: f.title, media_type: f.media_type, access_level: f.access_level, course_id: f.course_id || null, sort_order: Number(f.sort_order), storage_path })); d.load(); return 'Média ajouté.'; }}>
    <Field label="Titre" name="title" required /><Select label="Type" name="media_type" options={[['video', 'Vidéo'], ['audio', 'Audio'], ['document_pdf', 'Document PDF'], ['replay_seminaire', 'Replay de séminaire']]} /><Select label="Accès" name="access_level" options={[['student', 'Élèves'], ['vip_member', 'Membres VIP'], ['free', 'Libre']]} /><Select label="Cours" name="course_id" empty="Aucun (médiathèque)" options={(c.rows ?? []).map((x) => [x.id, x.title])} /><Field label="Ordre" name="sort_order" type="number" defaultValue={0} required /><Field label="Fichier" name="file" type="file" required /></Form>
    <p className="mt-4">Un PDF en accès libre, sans cours, est publié dans les archives de La Lettre.</p><List d={d} render={(r) => <><span>{r.title}</span><span className="text-mute">{r.media_type} · {r.access_level}</span><EditAsset item={r} done={d.load} /></>} /></>;
}
function EditAsset({ item, product = false, done }: { item: Row; product?: boolean; done: () => void }) {
  const { run, busy, error } = useSubmit();
  const [saved, setSaved] = useState(false);
  return <details className="max-w-full">
    <summary className="cursor-pointer py-3 underline">{product ? 'Changer la couverture' : 'Renommer'}</summary>
    <form className="grid gap-3" onChange={() => setSaved(false)} onSubmit={e => {
      e.preventDefault();
      const value = String(new FormData(e.currentTarget).get('asset')).trim();
      run(async () => {
        if (!product && !value) throw new Error('Saisissez un titre.');
        if (product && value && new URL(value).protocol !== 'https:') throw new Error('URL HTTPS requise.');
        const update = product ? { cover_image_url: value || null } : { title: value };
        ok(await db().from(product ? 'products' : 'media_vault').update(update).eq('id', item.id).select('id').single());
        setSaved(true); done();
      });
    }}>
      {product ? <Field name="asset" label="URL HTTPS de l’image (vide pour retirer)" type="url" pattern="https://.*" defaultValue={item.cover_image_url ?? ''} />
        : <Field name="asset" label="Titre du média" required maxLength={200} defaultValue={item.title} />}
      <Submit busy={busy}>Enregistrer</Submit>
      {error && <Alert>{error}</Alert>}{saved && <Alert ok>Modification enregistrée.</Alert>}
    </form>
  </details>;
}
function Products() {
  const d = useRows('products', 'id, sku, title, price_xaf, price_usd, stock_quantity, is_digital, is_active, cover_image_url');
  return <><Form title="Ajouter un article" save={async (f) => { const digital = f.kind === 'digital', file = f.file as File; if (digital && !file.size) throw new Error('Ajoutez le fichier du produit numérique.'); const digital_file_url = digital ? await upload(file) : null; ok(await db().from('products').insert({ sku: f.sku, title: f.title, slug: slugify(f.title), description: f.description || null, category: f.category, price_xaf: Number(f.price_xaf), price_usd: Number(f.price_usd), stock_quantity: Number(f.stock), is_digital: digital, digital_file_url, cover_image_url: f.cover || null })); d.load(); return 'Article publié dans la boutique.'; }}>
    <Field label="Référence (SKU)" name="sku" required /><Field label="Titre" name="title" required /><Select label="Catégorie" name="category" options={opts(categories)} /><Select label="Nature" name="kind" options={[['physical', 'Physique'], ['digital', 'Numérique']]} /><Field label="Prix XAF" name="price_xaf" type="number" min={5} step={5} required /><Field label="Prix USD" name="price_usd" type="number" min={0.5} step={0.01} required /><Field label="Stock" name="stock" type="number" min={0} defaultValue={0} required /><Field label="Image de couverture (URL https)" name="cover" type="url" pattern="https://.*" /><Field label="Fichier (si numérique)" name="file" type="file" className="sm:col-span-2" /><Field label="Description" name="description" area className="sm:col-span-2" /></Form>
    <List d={d} render={(r) => <><span>{r.title}<br /><span className="text-mute">{r.sku} · {money(r.price_xaf, 'XAF')} · {r.is_digital ? 'numérique' : `${r.stock_quantity} en stock`}</span></span><EditAsset product item={r} done={d.load} /><Toggle table="products" col="is_active" row={r} on="Retirer de la vente" off="Remettre en vente" done={d.load} /></>} /></>;
}
function Toggle({ table, col, row, on, off, done }: { table: string; col: string; row: Row; on: string; off: string; done: () => void }) {
  const { busy, error, run } = useSubmit();
  return <span>{error && <Alert>{error}</Alert>}<button className="btn !min-h-11 !px-4" disabled={busy} onClick={() => run(async () => { ok(await db().from(table).update({ [col]: !row[col] }).eq('id', row.id)); done(); })}>{row[col] ? on : off}</button></span>;
}
function Courses() {
  const d = useRows('academy_courses', 'id, title, level, price_xaf, is_published');
  return <><Form title="Créer un cours" save={async (f) => { ok(await db().from('academy_courses').insert({ title: f.title, slug: slugify(f.title), summary: f.summary || null, instructor_name: f.instructor, level: f.level, price_xaf: Number(f.price) })); d.load(); return 'Cours créé en brouillon. Ajoutez ses médias, puis publiez-le.'; }}><Field label="Titre" name="title" required /><Field label="Intervenant" name="instructor" required /><Select label="Niveau" name="level" options={opts(levels)} /><Field label="Prix XAF (0 = gratuit)" name="price" type="number" min={0} step={5} defaultValue={0} required /><Field label="Résumé" name="summary" area className="sm:col-span-2" /></Form>
    <List d={d} render={(r) => <><span>{r.title}<br /><span className="text-mute">{r.level} · {Number(r.price_xaf) ? money(r.price_xaf, 'XAF') : 'Gratuit'}</span></span><Toggle table="academy_courses" col="is_published" row={r} on="Dépublier" off="Publier" done={d.load} /></>} /></>;
}
function Requests() {
  const b = useRows('consultations_bookings', 'id, reference_code, client_name, client_email, client_phone, department, meeting_mode, scheduled_at, amount, payment_status, booking_status, meeting_link'), m = useRows('site_messages', 'id, kind, full_name, email, phone, subject, message, handled, created_at'), { error, run, busy } = useSubmit();
  return <>{error && <Alert>{error}</Alert>}<h2 className="text-[28px]">Réservations</h2><List d={b} render={(r) => <><span>{r.reference_code} · {departments[r.department as keyof typeof departments].fr}<br /><span className="text-mute">{dt(r.scheduled_at)} · {r.meeting_mode === 'en_ligne' ? 'visio' : 'au centre'} · {r.client_name}, {r.client_email}, {r.client_phone}</span></span>
    {r.booking_status === 'pending' ? <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); const link = new FormData(e.currentTarget).get('link'); run(async () => { ok(await db().from('consultations_bookings').update({ booking_status: 'confirmed', meeting_link: link || null }).eq('id', r.id)); b.load(); }); }}><input name="link" type="url" pattern="https://.*" aria-label="Lien de visioconférence" placeholder="Lien visio (https)" className="field !w-56" /><button className="btn !min-h-11 !px-4" disabled={busy}>Confirmer</button><button type="button" className="btn !min-h-11 !px-4" disabled={busy} onClick={() => run(async () => { ok(await db().from('consultations_bookings').update({ booking_status: 'cancelled' }).eq('id', r.id)); b.load(); })}>Annuler</button></form>
      // Le paiement en ligne confirme la réservation sans lien : il reste à saisir ici.
      : r.booking_status === 'confirmed' && r.meeting_mode === 'en_ligne' && !r.meeting_link ? <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); const link = new FormData(e.currentTarget).get('link'); run(async () => { ok(await db().from('consultations_bookings').update({ meeting_link: link }).eq('id', r.id)); b.load(); }); }}><span>Confirmée{r.payment_status === 'paid' && ' · payée'}</span><input name="link" type="url" required pattern="https://.*" aria-label="Lien de visioconférence" placeholder="Lien visio (https)" className="field !w-56" /><button className="btn !min-h-11 !px-4" disabled={busy}>Enregistrer le lien</button></form>
      : <span>{({ confirmed: 'Confirmée', completed: 'Terminée', cancelled: 'Annulée' } as Row)[r.booking_status]}{r.payment_status === 'paid' && ' · payée'}</span>}</>} />
    <h2 className="mt-14 text-[28px]">Messages</h2><List d={m} render={(r) => <><span className="max-w-3xl">{r.full_name} · {({ contact: 'Contact', service: 'Service', carriere: 'Candidature' } as Row)[r.kind]}{r.subject && ` · ${r.subject}`}<br /><span className="text-mute">{dt(r.created_at)} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a> {r.phone}</span><br /><span className="whitespace-pre-line">{r.message}</span></span><Toggle table="site_messages" col="handled" row={r} on="Rouvrir" off="Marquer traité" done={m.load} /></>} /></>;
}
function Rates() {
  const d = useRows('booking_rates', 'department, amount_xaf, duration_minutes', 'department'), { error, run, busy } = useSubmit(), [saved, setSaved] = useState('');
  return <><h2 className="text-[28px]">Tarifs des rendez-vous</h2><p className="mt-2">0 XAF affiche « Sur devis » et enregistre la demande sans paiement.</p>{error && <Alert>{error}</Alert>}<List d={d} render={(r) => <form className="flex w-full flex-wrap items-end justify-between gap-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); run(async () => { ok(await db().from('booking_rates').update({ amount_xaf: Number(f.get('a')), duration_minutes: Number(f.get('m')) }).eq('department', r.department)); setSaved(r.department); }); }}><span className="font-head text-xl font-semibold">{departments[r.department as keyof typeof departments].fr}{saved === r.department && <span role="status" className="ml-3 text-base text-accent">Enregistré</span>}</span><span className="flex items-end gap-3"><Field label="Prix XAF" name="a" type="number" min={0} step={5} defaultValue={r.amount_xaf} required /><Field label="Minutes" name="m" type="number" min={5} defaultValue={r.duration_minutes} required /><button className="btn" disabled={busy}>Enregistrer</button></span></form>} /></>;
}
const TABS = { Factures: Invoices, 'Séminaires': Events, 'Médias': Media, 'Scanner QR': QrTicketScanner, Boutique: Products, 'Académie': Courses, Demandes: Requests, Tarifs: Rates, 'Vue générale': Dashboard, 'Accès et journal': Access };
export function AdminConsole({ isAdmin }: { isAdmin: boolean }) {
  const [tab, setTab] = useState<keyof typeof TABS>('Factures'), T = !isAdmin && tab === 'Accès et journal' ? Dashboard : TABS[tab];
  return <><nav aria-label="Sections" className="mb-10 flex flex-wrap gap-2">{(Object.keys(TABS) as (keyof typeof TABS)[]).filter(k => isAdmin || k !== 'Accès et journal').map((k) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)} className={`${tab === k ? 'btn-gold' : 'btn'} !min-h-11 !px-4`}>{k}</button>)}</nav><T key={tab} /></>;
}
