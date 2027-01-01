# Party 18+

Giochi da festa per adulti con un solo telefono che passa di mano. App web statica (HTML/CSS/JS, nessun framework), installabile sulla schermata Home e utilizzabile offline.

Live: https://freesbeita.github.io/serata/

## Struttura
- `index.html` – pagina sorgente con gli script in ordine
- `css/style.css` – stile, mobile-first
- `js/data.js` – contenuti: carte (OBB, VER, PROB, MAI, DUEL per livelli 1-3), categorie Impostore, regole, elenco giochi
- `js/dati-extra.js` – secondo mazzo di carte: si aggiunge a `data.js` (stessi livelli e segnaposto)
- `js/core.js` – stato (`S` salvato in localStorage `p18_S`), schermate, menu, impostazioni, mazzi senza ripetizioni
- `js/impostore.js`, `obbligo.js`, `lupus.js`, `ruota.js`, `mazzi.js`, `patata.js`, `carte.js` – giochi di gruppo
- `js/serata.js` – modalità Serata con premi finali
- `js/solo.js`, `js/notte.js` – giochi da solo e "Notte brava". I sei minigiochi hanno medaglie (`SMD`) e una sfida del giorno (`soloDay`); il Memory è a livelli, il 2048 ha tre tavole
- `js/cubetto.js` – 🧊 Cubetto: puzzle a livelli infiniti. Ogni livello è generato da un seme fisso (uguale su ogni telefono) e verificato con una ricerca in ampiezza che calcola le mosse minime per le 3 stelle. Un mondo nuovo ogni 8 livelli (limoni, buchi, birra, portali, frecce, poi tutto insieme). Progressi in `S.cub`.
- `sw.js` – service worker per l'uso offline (cambiare `CACHE` a ogni rilascio)
- `js/cripta-magie.js` – mappe a pezzi, terreni, 6 elementi e 21 magie, fusioni, artefatti, set; `js/cripta-effetti.js` ne è il disegno.
- `js/cripta-persona.js` – grimorio, incantesimi e rune sulle armi, aspetto dell'eroe, mappa del piano. Le forme delle stanze (`DSH`) stanno in `cripta-magie.js`.
- `js/cripta-tris.js` / `cripta-tris-disegno.js` – le 20 fusioni a tre elementi. `js/cripta-menu.js` – il menu: caselle attorno all'eroe, altare, fucina, anteprima delle magie.
- `js/cripta-vita.js` – animazioni: pose e morti dei nemici, pose dell'eroe, entrata dei boss, arredi vivi, pelle dei muri.
- `js/cripta-fisica.js` – fisica degli oggetti: spinte, lanci, urti, colonne che crollano, muri crepati, molle.
- `js/cripta-scatti.js` – i cinque scatti, gradi, anteprima. `js/cripta-pausa.js` – menu durante la discesa, carte dei talenti, confronto del bottino. `js/cripta-ambienti.js` – elementi grandi di ogni ambiente e aspetto delle armi temprate.
- `js/cripta-tatto.js` – suoni dei colpi, zoom della telecamera, danno da contatto.
- `js/cripta-horror.js` – incubo, blackout, mimi, suoni. `js/cripta-storia.js` – trama: pagine, cose restituite, finale, Diario.
- `js/cripta-musica.js` – musica generata (calma, lotta, boss, incubo). `js/cripta-patti.js` – rarità dei talenti, forme finali delle armi, patti, giuramenti, commenti di Tano.
- `js/cripta-sfide.js` – mosse uniche dei guardiani, caratteri delle élite, traversate, sfida del giorno, riepilogo dopo la caduta.
- `js/cripta-veste.js` – equipaggiamento disegnato addosso all'eroe e nelle icone.
- `sw.js` + `js/main.js` – aggiornamento automatico: a ogni rilascio alzare insieme `CACHE` e `APPV`.
- `js/cripta-trappole.js` – trappole, mostri di ogni ambiente, arene dei boss. `js/cripta-mostri.js` – luce e volume dei mostri, disegno delle trappole, minimappa.
- `js/cripta-nemici.js` – nemici e boss dei Sotterranei disegnati a mano (`DFX`, `DFB`). `js/cripta-disegno.js` – ambienti, luci, eroe ed effetti.
- `js/cripta.js` – 🗡️ Sotterranei: azione in tempo reale. `dunStep` è logica pura (ondate, voragini, barili, abilità speciali).
- `js/cripta-disegno.js` – il disegno su canvas in stile 2D con profondità: fondale per stanza, armi disegnate a mano, effetti. Progressi in `S.dun`. Equilibrio: `tools/bilancia_cripta.js`
- `js/gdr-dati.js` – 🍷 Cantina Maledetta (GDR): dati, formule, economia, senza schermate
- `js/gdr-paese.js` – GDR: talenti, incantesimi, missioni, compagni, trofei, rinascita, backup
- `js/gdr.js`, `js/gdr-lotta.js` – GDR: schermate, eventi e combattimento con un minigioco per arma (`RMINI`). Progressi in `S.rpg`
- `js/gdr-scena.js` – GDR: scene disegnate per zona e paese, effetti dei colpi, cimeli (`RRL`), forziere blindato, incontri aggiunti
- `tools/bilancia_gdr.js` – simula migliaia di discese per controllare difficoltà, armi ed economia

## Lupus in Tabula
Senza moderatore: di notte il telefono passa a tutti (lupi, veggente, guardia e chi vota un sospettato), così nessuno capisce chi ha un ruolo. Ruoli: Lupo, Veggente (da 5), Guardia (da 6), Matto (da 7), Strega (da 8), Medium (da 10), Cittadini. Narratore vocale (speechSynthesis, offline) diario finale di tutte le azioni notturne, ultima difesa di 30 secondi prima del rogo, attesa minima di notte (anti-sgamo), ululato sintetizzato e albo d'oro delle vittorie. All'alba può uscire uno dei 16 imprevisti, tra cui Il Morso: la vittima diventa lupo in segreto.

## Build e test
```
python3 tools/build.py          # crea dist/party18.html (file unico, va copiato come index.html del repo)
npm i jsdom && node tools/test_flussi.js
```
