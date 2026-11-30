import { createHash } from 'node:crypto';
// Riceve uno "sfogo" vocale dal sito e lo passa allo script Google che lo salva nella cartella Drive di Massimo.
// Gira a Francoforte (vedi vercel.json). Non salva nulla da sé: niente database, niente log del contenuto.
//
// Variabili d'ambiente (Vercel > Settings > Environment Variables):
//   SFOGATI_SCRIPT_URL  URL /exec dello script Google (vedi integrazioni/sfogati-drive.gs)
//   SFOGATI_SECRET      stessa stringa impostata nello script come proprietà SECRET

const MAX_BYTES = 3 * 1024 * 1024; // un minuto di voce pesa 0,3-1 MB
const MIN_BYTES = 2 * 1024;
const ALLOWED_TYPES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/x-m4a', 'video/webm', 'video/mp4'];
const ALLOWED_ORIGINS = [/^https:\/\/consulting\.destinova\.it$/, /^https:\/\/[a-z0-9-]+\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

const json = (status, body) => {
  if (status >= 400) console.log('dove-fa-male', status, body.error || '');
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
};

export async function POST(request) {
  const origin = request.headers.get('origin') || '';
  if (!ALLOWED_ORIGINS.some((re) => re.test(origin))) return json(403, { ok: false, error: 'origine' });

  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_BYTES + 64 * 1024) return json(413, { ok: false, error: 'troppo grande' });

  const { SFOGATI_SCRIPT_URL: rawScript, SFOGATI_SECRET: rawSecret } = process.env;
  const secret = (rawSecret || '').trim().replace(/^['"]|['"]$/g, '');
  // Accetta sia l'URL /exec completo sia il solo ID di deployment (AKfy...).
  const scriptRef = (rawScript || '').trim();
  const scriptUrl = /^https?:\/\//.test(scriptRef) ? scriptRef
    : scriptRef ? `https://script.google.com/macros/s/${scriptRef}/exec` : '';
  if (!scriptUrl || !secret) return json(503, { ok: false, error: 'non configurato' });

  let form;
  try { form = await request.formData(); } catch { return json(400, { ok: false, error: 'formato' }); }

  // Campo trappola: le persone non lo vedono, i bot lo compilano.
  if ((form.get('sito') || '').toString().trim()) return json(200, { ok: true });
  if (form.get('consenso') !== 'si') return json(400, { ok: false, error: 'consenso' });

  const audio = form.get('audio');
  if (!audio || typeof audio === 'string') return json(400, { ok: false, error: 'audio' });
  const type = (audio.type || '').split(';')[0].trim().toLowerCase();
  if (!ALLOWED_TYPES.includes(type)) return json(415, { ok: false, error: 'tipo' });
  if (audio.size < MIN_BYTES || audio.size > MAX_BYTES) return json(413, { ok: false, error: 'dimensione' });

  const contatto = (form.get('contatto') || '').toString().replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 200);
  const ext = type.includes('mp4') || type.includes('m4a') || type.includes('aac') ? 'm4a' : type.includes('mpeg') ? 'mp3' : type.includes('ogg') ? 'ogg' : 'webm';
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const data = Buffer.from(await audio.arrayBuffer()).toString('base64');

  try {
    const r = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret, name: `dove-fa-male-${stamp}.${ext}`, mime: type, data, contatto }),
      redirect: 'follow',
    });
    const text = await r.text();
    let out = null; try { out = JSON.parse(text); } catch {}
    if (!r.ok || !out || !out.ok) {
      // Solo diagnostica tecnica: mai il contenuto dell'audio o il contatto.
      console.log('dove-fa-male script', r.status, r.url.split('?')[0], out ? JSON.stringify(out) : text.slice(0, 200).replace(/\s+/g, ' '));
      if (out && out.error === 'auth') {
        // Impronta non reversibile del segreto, per capire se coincide con quello dello script.
        const h = createHash('sha256').update(secret).digest('hex').slice(0, 8);
        console.log('dove-fa-male secret', secret.length, h, scriptUrl.slice(-12));
      }
      throw new Error('script');
    }
  } catch (e) {
    if (e.message !== 'script') console.log('dove-fa-male fetch', e.message);
    return json(502, { ok: false, error: 'salvataggio' });
  }
  return json(200, { ok: true });
}

export function GET() { return json(405, { ok: false }); }
