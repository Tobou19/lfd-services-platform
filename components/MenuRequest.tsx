'use client';

import { useState } from 'react';
import { useSite } from './Providers';

export function MenuRequest({ names, url }: { names: string[]; url: string }) {
  const { t } = useSite();
  const [city, setCity] = useState('');
  const [dish, setDish] = useState('');
  const [takeaway, setTakeaway] = useState(false);
  const place = city ? t(' à ', ' in ') + city : '';
  const message = t(
    'Bonjour, pourriez-vous me communiquer le menu du jour' + place + ' et les prix ?',
    'Hello, could you send me today’s menu' + place + ' and the prices?'
  ) + (dish ? t(' Le plat « ' + dish + ' » est-il disponible ?', ' Is “' + dish + '” available?') : '')
    + (takeaway ? t(' Est-il possible de commander à emporter ?', ' Is takeaway available?') : '');

  return <details className="mt-5 border-t border-line pt-3">
    <summary className="cursor-pointer py-2 font-semibold text-accent">{t('Préciser ma demande', 'Customise my request')}</summary>
    <div className="grid gap-4 pt-3">
      <label>{t('Centre', 'Centre')}
        <select className="field mt-1 w-full" value={city} onChange={e => setCity(e.target.value)}>
          <option value="">{t('Sans préférence', 'No preference')}</option>
          <option>Yaoundé</option><option>Bafoussam</option>
        </select>
      </label>
      <label>{t('Plat souhaité', 'Preferred dish')}
        <select className="field mt-1 w-full" value={dish} onChange={e => setDish(e.target.value)}>
          <option value="">{t('Tout le menu', 'Full menu')}</option>
          {names.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3"><input className="size-5" type="checkbox" checked={takeaway} onChange={e=>setTakeaway(e.target.checked)}/>{t('À emporter', 'Takeaway')}</label>
      <p className="rounded-xl bg-white p-4" aria-live="polite">{message}</p>
      <a className="btn" href={url + '?text=' + encodeURIComponent(message)}>{t('Ouvrir dans WhatsApp', 'Open in WhatsApp')}</a>
      <small>{t('Vous pouvez modifier le message avant de l’envoyer. Le centre confirmera les disponibilités.', 'You can edit the message before sending. The centre will confirm availability.')}</small>
    </div>
  </details>;
}
