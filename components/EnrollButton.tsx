'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { post } from '@/lib/client';
import { Alert, useSubmit } from './forms';
import { PayPanel } from './PayPanel';
import { useSite } from './Providers';
export function EnrollButton({ id, price, signedIn }: { id: string; price: number; signedIn: boolean }) {
  const { t } = useSite(), router = useRouter(), { busy, error, run } = useSubmit(), [pay, setPay] = useState(false);
  if (pay) return <PayPanel type="course" id={id} amount={price} currency="XAF" focus />;
  return <>{error && <div className="mb-3"><Alert>{error}</Alert></div>}<button className="btn" disabled={busy} onClick={() => {
    if (!signedIn) return router.push('/connexion?redirect=/academie');
    if (price) return setPay(true);
    run(async (lang) => { await post('/api/enrollments', { course_id: id }, lang); router.push('/espace-membre'); });
  }}>{t('S’inscrire au cours', 'Enrol')}</button></>;
}
