import 'server-only';
import type { Product } from '@/components/Providers';
import { admin, dbReady } from './supabase/server';
const COLS = 'id, slug, title, description, category, price_xaf, price_usd, stock_quantity, is_digital, cover_image_url';
export const listProducts = async (): Promise<Product[]> => (dbReady() ? ((await admin().from('products').select(COLS).eq('is_active', true).order('created_at', { ascending: false })).data as Product[] | null) ?? [] : []);
