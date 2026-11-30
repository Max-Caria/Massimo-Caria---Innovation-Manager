import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/mulish/400.css';
import '@fontsource/mulish/500.css';
import '@fontsource/mulish/600.css';
import '@fontsource/mulish/700.css';
import '@fontsource/mulish/800.css';
import './style.css';
const P=[
 {n:"Front office IAT",
  raz:"Dare all'ospite l'informazione giusta e aggiornata. Passare le consegne al turno dopo.",
  emo:"Sentirsi preparata nei picchi, non sotto assedio. Essere un punto di riferimento.",
  cog:"Non dover ricordare dove sta ogni informazione. Meno interruzioni mentre serve l'ospite.",
  pains:["Le stesse informazioni raccolte tre volte","Consegne a voce che si perdono","Eventi comunicati all'ultimo"],
  gains:["Un turno che riparte da dove l'altro ha lasciato","Tempo per consigliare, non solo informare"],
  rel:[["Processo","Una scheda unica per evento, aggiornata da chi lo organizza"],["Codifica","Passaggio di consegne in cinque voci fisse"],["Digitale","Solo dopo: uno strumento condiviso tra i turni"]]},
 {n:"Destination manager",
  raz:"Tenere allineati stakeholder, bandi e piano strategico. Rendicontare a enti e soci.",
  emo:"Uscire dalla modalità emergenza. Sentirsi legittimato davanti a sindaci e operatori.",
  cog:"Vedere il quadro d'insieme senza ricostruirlo ogni volta.",
  pains:["Report rifatti da zero a ogni scadenza","Decisioni prese sull'ultima urgenza","Dati sparsi tra uffici"],
  gains:["Una mappa condivisa delle priorità","Tempo per la strategia","Dati pronti per decidere"],
  rel:[["Processo","Mappa dei processi e delle responsabilità tra uffici"],["Codifica","Calendario delle scadenze con un responsabile per voce"],["Digitale","Poi un cruscotto con i dati che esistono già"]]},
 {n:"Amministrazione",
  raz:"Chiudere scadenze del personale e fiscali senza errori. Fatturare quanto fatto.",
  emo:"Non vivere con l'ansia della scadenza dimenticata.",
  cog:"Smettere di ricopiare gli stessi dati in tre posti.",
  pains:["Scadenze in fogli separati","Attività concluse che non arrivano in amministrazione","Controlli di cassa via mail"],
  gains:["Scadenze che avvisano da sole","Tempo per controllo e pianificazione"],
  rel:[["Processo","Un'unica fonte per tutte le scadenze"],["Codifica","Regola condivisa: chi chiude l'attività la segnala"],["Automazione","Infine avvisi automatici, con dati che restano in casa"]]},
 {n:"Comunicazione della DMO",
  raz:"Pubblicare un piano editoriale coerente. Coinvolgere i partner del territorio.",
  emo:"Non sentirsi un ufficio solleciti.",
  cog:"Avere i materiali dei partner pronti al momento giusto.",
  pains:["Materiali chiesti uno per uno","Preventivi e piani ricostruiti a mano"],
  gains:["Contenuti migliori","Partner che partecipano"],
  rel:[["Processo","Calendario condiviso con i partner e modelli unici"],["Digitale","Raccolta dei materiali in un solo punto"],["AI generativa","Bozze di testo su materiali pubblici. La linea editoriale resta umana"]]}
];
const box=document.getElementById("personas");
P.forEach((p,i)=>box.insertAdjacentHTML("beforeend",`<input type="radio" name="persona" id="p${i}" value="${i}" ${i===0?"checked":""}><label for="p${i}">${p.n}</label>`));
const $=id=>document.getElementById(id);
const li=a=>a.map(x=>`<li>${x}</li>`).join("");
function show(i){const p=P[i];$("j-raz").textContent=p.raz;$("j-emo").textContent=p.emo;$("j-cog").textContent=p.cog;
 $("pains").innerHTML=li(p.pains);$("gains").innerHTML=li(p.gains);
 $("relief").innerHTML=p.rel.map(r=>`<li><span class="tag">${r[0]}</span>${r[1]}</li>`).join("");}
box.addEventListener("change",e=>show(+e.target.value));show(0);

// Foto: se il file esiste in public/foto/ sostituisce il segnaposto.
document.querySelectorAll('.photo[data-file]').forEach((f)=>{
  const img=new Image();
  img.alt=f.dataset.alt||'';
  img.loading='lazy';
  // L'immagine va inserita subito: un'immagine lazy fuori dal DOM non si carica mai.
  img.onload=()=>f.classList.add('has-img');
  img.onerror=()=>img.remove();
  img.src='/foto/'+f.dataset.file;
  f.prepend(img);
});

// Dove fa male: registrazione vocale di massimo 60 secondi, solo nel browser finché non si invia.
(() => {
  const btn = document.getElementById('vent-btn');
  if (!btn) return;
  const $ = (id) => document.getElementById(id);
  const label = $('vent-label'), time = $('vent-time'), ring = $('vent-ring'), status = $('vent-status');
  const after = $('vent-after'), audio = $('vent-audio'), consent = $('vent-consent'), send = $('vent-send');
  const MAX = 60, C = 339.3;
  const prompts = [
    'Cosa ti ha chiesto oggi l\'albergatore, per il bene della destinazione?',
    'Il gelataio in centro: overtourism sì, purché passino da lui?',
    'Quanti turisti ti hanno chiesto un centro commerciale a 1600 metri?',
    'Quanto costa, oggi, passare sul sentiero del contadino?',
    '200 km di autostrada per 40 minuti di tavolo?',
    'Quante riunioni di oggi potevano essere una mail?',
    'Ti hanno già chiesto: «Ma l\'AI non lo fa da sola?»'
  ];
  let pi = 0;
  const promptEl = $('vent-prompt');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) setInterval(() => { if (!rec) { pi = (pi + 1) % prompts.length; promptEl.textContent = prompts[pi]; } }, 5000);

  let rec = null, chunks = [], timer = null, left = MAX, blob = null, stream = null;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const draw = () => { time.textContent = fmt(left); ring.style.strokeDashoffset = String(C * left / MAX); };

  async function start() {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      status.textContent = 'Questo browser non registra audio. Scrivimi a max@intellitalia.it.';
      return;
    }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { status.textContent = 'Il microfono è timido: dagli il permesso dalle impostazioni del browser e riprova.'; return; }
    chunks = []; blob = null; after.hidden = true; left = MAX; draw();
    rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      audio.src = URL.createObjectURL(blob);
      after.hidden = false;
      btn.classList.remove('rec'); label.textContent = 'Di nuovo';
      status.textContent = 'Fatto. Già meglio? Riascoltalo e, se ti va, mandamelo.';
      rec = null;
    };
    rec.start();
    btn.classList.add('rec'); label.textContent = 'Basta così';
    status.textContent = 'Ti ascolto. Senza interromperti, promesso.';
    timer = setInterval(() => { left -= 1; draw(); if (left <= 0) stop(); }, 1000);
  }
  function stop() { clearInterval(timer); if (rec && rec.state !== 'inactive') rec.stop(); }
  btn.addEventListener('click', () => (rec ? stop() : start()));
  $('vent-redo').addEventListener('click', () => { after.hidden = true; blob = null; consent.checked = false; send.disabled = true; left = MAX; draw(); label.textContent = 'Dimmelo'; status.textContent = 'Premi e parla. Il gong suona dopo 60 secondi.'; });
  consent.addEventListener('change', () => { send.disabled = !consent.checked || !blob; });
  send.addEventListener('click', async () => {
    if (!blob || !consent.checked) return;
    send.disabled = true; status.textContent = 'Invio in corso…';
    const fd = new FormData();
    fd.append('audio', blob, 'sfogo.' + (blob.type.includes('mp4') ? 'm4a' : 'webm'));
    fd.append('contatto', $('vent-contact').value.slice(0, 200));
    fd.append('consenso', 'si');
    fd.append('sito', $('vent-hp').value);
    try {
      const r = await fetch('/api/sfogo', { method: 'POST', body: fd });
      if (!r.ok) throw new Error(String(r.status));
      after.hidden = true; status.textContent = 'Arrivato. Respira: la riunione delle 15 ti aspetta.'; label.textContent = 'Dimmelo'; blob = null; consent.checked = false;
    } catch {
      send.disabled = false;
      status.textContent = 'Invio non riuscito. Riprova tra poco o scrivimi a max@intellitalia.it.';
    }
  });
  draw();
})();

// Informativa privacy breve in finestra, con link a quella completa.
(() => {
  const dlg = document.getElementById('privacy-dlg');
  if (!dlg) return;
  document.querySelectorAll('[data-privacy]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.location.href = '/privacy.html';
  }));
  document.getElementById('privacy-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
})();

// Calendario prenotazioni Google: caricato solo su richiesta, niente chiamate a Google prima del clic.
(() => {
  const btn = document.getElementById('booking-load');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ1moQmdvh9-0wiTeuce3YjVz3m39qKRP15nS7HqE_rpd2SBOzEGATaf4RCGDvkDY9J0FDZ5CfZJ?gv=true';
    f.title = 'Prenota una call con Massimo Caria';
    f.loading = 'lazy';
    const box = document.getElementById('booking-frame');
    box.replaceChildren(f);
    box.classList.add('loaded');
  });
})();
