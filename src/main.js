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
  img.onload=()=>{f.prepend(img);f.classList.add('has-img');};
  img.src='/foto/'+f.dataset.file;
});
