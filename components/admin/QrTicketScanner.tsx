'use client';
import { AlertTriangle, Camera, CameraOff, CheckCircle2, XCircle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { browserDb } from '@/lib/supabase/browser';
import { Alert } from '../forms';
type R = { kind: 'ok' | 'dup' | 'no'; text: string; name?: string };
export default function QrTicketScanner() {
  const video = useRef<HTMLVideoElement>(null), input = useRef<HTMLInputElement>(null), [on, setOn] = useState(false), [busy, setBusy] = useState(false), [res, setRes] = useState<R | null>(null), [err, setErr] = useState('');
  const verify = useCallback(async (raw: string) => {
    const code = raw.trim().toUpperCase(); if (!code) return;
    setBusy(true); setRes(null); setErr('');
    const db = browserDb();
    // Mise à jour conditionnelle : si deux agents scannent ensemble, un seul obtient l'entrée.
    const up = await db.from('event_tickets').update({ checked_in: true }).eq('qr_ticket_code', code).eq('payment_status', 'paid').eq('checked_in', false).select('attendee_name');
    if (up.error) setErr('Vérification impossible. Contrôlez la connexion et réessayez.');
    else if (up.data.length) setRes({ kind: 'ok', text: 'ACCÈS AUTORISÉ', name: up.data[0].attendee_name });
    else {
      const { data: t } = await db.from('event_tickets').select('attendee_name, payment_status').eq('qr_ticket_code', code).maybeSingle();
      setRes(!t ? { kind: 'no', text: 'Billet inexistant' } : t.payment_status !== 'paid' ? { kind: 'no', text: 'ACCÈS REFUSÉ : billet non réglé', name: t.attendee_name } : { kind: 'dup', text: 'DOUBLON : billet déjà scanné', name: t.attendee_name });
    }
    setBusy(false); if (input.current) { input.current.value = ''; input.current.focus(); }
  }, []);
  useEffect(() => {
    if (!on) return;
    let stream: MediaStream | undefined, stop = false, timer: ReturnType<typeof setTimeout>;
    (async () => {
      try {
        const { default: jsQR } = await import('jsqr'); // fonctionne aussi sur iPhone et Firefox, sans BarcodeDetector
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (stop) return stream.getTracks().forEach((t) => t.stop());
        const v = video.current!, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!;
        v.srcObject = stream; await v.play();
        const tick = () => {
          if (stop) return;
          if (v.videoWidth) { c.width = 480; c.height = Math.round(480 * v.videoHeight / v.videoWidth); x.drawImage(v, 0, 0, c.width, c.height); const q = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (q?.data) { setOn(false); verify(q.data); return; } }
          timer = setTimeout(tick, 200);
        }; tick();
      } catch { setErr('Caméra indisponible. Autorisez-la dans le navigateur ou saisissez le code.'); setOn(false); }
    })();
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [on, verify]);
  const Icon = res?.kind === 'ok' ? CheckCircle2 : res?.kind === 'dup' ? AlertTriangle : XCircle;
  return <div className="card mx-auto max-w-2xl space-y-6 p-7"><div className="flex items-center justify-between gap-4"><h2 className="text-[28px]">Contrôle des billets</h2><button className="btn-gold" onClick={() => setOn(!on)}>{on ? <CameraOff size={18} /> : <Camera size={18} />}{on ? 'Arrêter' : 'Caméra'}</button></div>
    {on && <video ref={video} playsInline muted className="mx-auto w-full max-w-sm border-2 border-accent" />}
    <form className="flex gap-3" onSubmit={(e) => { e.preventDefault(); verify(input.current!.value); }}><input ref={input} autoFocus aria-label="Code billet" placeholder="TKT-LFD-…" className="field font-mono uppercase" /><button className="btn" disabled={busy}>Vérifier</button></form>
    {err && <Alert>{err}</Alert>}{res && <div role="status" className={`border-2 p-7 text-center ${res.kind === 'ok' ? 'border-emerald-400' : res.kind === 'dup' ? 'border-amber-400' : 'border-red-400'}`}><Icon size={48} className="mx-auto mb-3 text-strong" /><p className="font-head text-2xl font-bold text-strong">{res.text}</p>{res.name && <p className="text-lg text-strong">{res.name}</p>}</div>}</div>;
}
