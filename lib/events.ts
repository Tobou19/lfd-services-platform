import 'server-only';
import { admin, dbReady } from './supabase/server';
// stream_room_id (lien de la salle) n'est volontairement jamais sélectionné ici.
const COLS = 'id, title, slug, event_type, description, start_time, end_time, location_or_platform, ticket_price_xaf, max_capacity';
export type Event = { id: string; title: string; slug: string; event_type: 'seminaire_en_ligne' | 'conference_presentiel' | 'sommet_hybride'; description: string | null; start_time: string; end_time: string; location_or_platform: string; ticket_price_xaf: number; max_capacity: number | null };
export const listEvents = async (): Promise<Event[]> => (dbReady() ? ((await admin().from('live_seminars_events').select(COLS).order('start_time')).data as Event[] | null) ?? [] : []);
export const getEvent = async (slug: string) => (dbReady() ? ((await admin().from('live_seminars_events').select(COLS).eq('slug', slug).maybeSingle()).data as Event | null) : null);
export const when = (d: string, lang: string) => new Date(d).toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR', { timeZone: 'Africa/Douala', dateStyle: 'full', timeStyle: 'short' });
