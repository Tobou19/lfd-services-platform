import 'server-only';
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Envoi Resend. Sans clé, ne fait rien ; une erreur est levée pour être journalisée par l'appelant. */
export async function sendEmail(o: { to: string; subject: string; title: string; body: string; attachments?: { filename: string; content: string; content_id?: string }[] }) {
  if (!process.env.RESEND_API_KEY) return console.warn('RESEND_API_KEY absente : email non envoyé :', o.subject);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.RESEND_FROM_EMAIL || '(LFD)-Services <facturation@lfd-services.com>', to: [o.to], subject: o.subject, attachments: o.attachments,
      html: `<div style="background:#06331F;color:#fff;padding:32px;font-family:Arial,sans-serif;line-height:1.6"><h2 style="color:#D4AF37">(LFD)-SERVICES<br>${esc(o.title)}</h2>${o.body}</div>`,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status} : ${await res.text()}`);
}
export const button = (href: string, label: string) => `<p><a href="${esc(href)}" style="background:#D4AF37;color:#000;padding:12px 24px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;
