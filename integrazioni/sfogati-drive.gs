/**
 * Sfogati → Google Drive
 * Salva gli audio inviati dal sito nella cartella "Sfogati" del Drive di Massimo
 * e cancella in automatico (cestino) i file più vecchi di 30 giorni, come promesso nell'informativa.
 *
 * Installazione (5 minuti, una volta sola):
 * 1. script.google.com > Nuovo progetto > incolla questo file.
 * 2. Impostazioni progetto > Proprietà script: aggiungi
 *      FOLDER_ID = id della cartella Drive (la parte finale dell'URL della cartella)
 *      SECRET    = una stringa lunga e casuale (la stessa va su Vercel come SFOGATI_SECRET)
 * 3. Esegui una volta "installaPulizia" (crea il controllo giornaliero e chiede i permessi).
 * 4. Esegui il deployment > Nuovo deployment > App web
 *      Esegui come: Me   ·   Chi ha accesso: Chiunque
 *    Copia l'URL che finisce con /exec e mettilo su Vercel come SFOGATI_SCRIPT_URL.
 */

const GIORNI_CONSERVAZIONE = 30;

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const body = JSON.parse(e.postData.contents);
    if (!body || body.secret !== props.getProperty('SECRET')) return risposta_({ ok: false, error: 'auth' });
    if (!body.data || !body.name) return risposta_({ ok: false, error: 'vuoto' });

    const nome = String(body.name).replace(/[^\w.-]/g, '_').slice(0, 80);
    const blob = Utilities.newBlob(Utilities.base64Decode(body.data), String(body.mime || 'audio/webm'), nome);
    const file = DriveApp.getFolderById(props.getProperty('FOLDER_ID')).createFile(blob);
    const contatto = String(body.contatto || '').slice(0, 200);
    file.setDescription('Contatto: ' + (contatto || 'non lasciato') + '\nConsenso dato dal sito il ' + new Date().toISOString() + '\nCancellazione automatica dopo ' + GIORNI_CONSERVAZIONE + ' giorni.');
    return risposta_({ ok: true });
  } catch (err) {
    return risposta_({ ok: false, error: 'errore' });
  }
}

function pulisci() {
  const limite = Date.now() - GIORNI_CONSERVAZIONE * 24 * 3600 * 1000;
  const files = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER_ID')).getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (f.getDateCreated().getTime() < limite) f.setTrashed(true);
  }
}

function installaPulizia() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'pulisci').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('pulisci').timeBased().everyDays(1).atHour(3).create();
}

function risposta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
