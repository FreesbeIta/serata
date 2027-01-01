/* =====================================================================
   Party 18+ — CONTENUTI
   Qui ci sono solo dati: parole, carte, regole e l'elenco dei giochi.
   Per aggiungere contenuti basta modificare questo file.
   Le carte sono divise per livello di piccantezza (1 Soft, 2 Hot, 3 Estremo).
   Segnaposto nelle carte: {A} e {B} vengono sostituiti con nomi di
   giocatori presi a caso (mai chi sta giocando il turno).
   ===================================================================== */

/* L'Impostore — ogni parola: [indizio per l'impostore, parola gemella per la modalità Infiltrato] */
const CATS={
"Camera da letto":{e:"🔥",w:{
 "Lingerie":["Pizzo e seta che si indossa per essere tolta","Costume da bagno"],
 "Manette":["Metallo che stringe i polsi, non solo per i poliziotti","Corda"],
 "Benda sugli occhi":["Toglie la vista, aumenta il resto","Maschera"],
 "Olio da massaggio":["Scivoloso e profumato, serve alle mani","Crema solare"],
 "Preservativo":["Piccolo, si apre con i denti e protegge","Pillola"],
 "Lenzuola di seta":["Si scivola dappertutto","Accappatoio"],
 "Frustino":["Schiocca e fa arrossire","Cintura"],
 "Fragole e panna":["Dessert che non finisce nel piatto","Cioccolato fuso"],
 "Specchio sul soffitto":["Ti guardi mentre sei sdraiato","Telecamera"],
 "Candele profumate":["Luce soffusa e atmosfera giusta","Incenso"],
 "Pigiama sexy":["Corto, trasparente, non per dormire","Vestaglia"],
 "Letto matrimoniale":["Spazio per due, cigola se esageri","Divano"],
 "Lubrificante":["Serve per scivolare meglio","Burrocacao"],
 "Cuscino":["Si morde o si mette sotto la schiena","Peluche"]}},
"Seduzione":{e:"💋",w:{
 "Bacio alla francese":["Due lingue che si incontrano","Bacio a stampo"],
 "Striptease":["Si toglie un indumento alla volta, a tempo di musica","Lap dance"],
 "Occhiolino":["Una palpebra che promette","Sorriso malizioso"],
 "Tacchi a spillo":["Sottili, alti, fanno ondeggiare","Stivali"],
 "Scollatura":["Dove cade lo sguardo","Minigonna"],
 "Pole dance":["Palo, acrobazia e sensualità","Twerking"],
 "Ballo sensuale":["Fianchi che si muovono vicini","Bachata"],
 "Sguardo languido":["Occhi socchiusi che dicono tutto","Occhi dolci"],
 "Succhiotto":["Segno rosso sul collo da nascondere","Morso"],
 "Palpatina":["Mano dove non dovrebbe, di solito di nascosto","Pacca sul sedere"],
 "Messaggio hot":["Arriva alle 2 di notte e non va letto in ufficio","Vocale hot"],
 "Sexting":["Messaggi e foto da non mostrare alla mamma","Videochiamata"],
 "Profumo":["Si sente prima di vederti","Deodorante"],
 "Rossetto rosso":["Lascia l'impronta sul colletto","Smalto rosso"]}},
"Serata folle":{e:"🍷",w:{
 "Sbornia":["Il giorno dopo mal di testa e rimpianti","Postumi"],
 "Shot":["Piccolo bicchiere, grande errore","Cocktail"],
 "Gioco della bottiglia":["Gira e il collo decide chi baci","Obbligo o verità"],
 "Strip poker":["Si perde e si resta in mutande","Twister"],
 "Notte brava":["Si torna all'alba senza ricordare tutto","Festa di laurea"],
 "Addio al nubilato":["Ultima serata libera, spesso con spogliarellista","Addio al celibato"],
 "Festa in piscina":["Costumi minuscoli e alcol","Festa in spiaggia"],
 "Karaoke da ubriachi":["Stonature e coraggio liquido","Discoteca"],
 "Rimorchiare":["Provarci con uno sconosciuto in un locale","Fare il filo"],
 "Amnesia del giorno dopo":["Chi era quella persona nel letto?","Risveglio sul divano"],
 "Hotel a ore":["Si prende una camera per poco tempo","Motel"],
 "Spogliarellista":["Arriva alla festa e il clima cambia","Cubista"]}},
"Relazioni":{e:"💔",w:{
 "Tradimento":["Corna, bugie e chat nascoste","Bugia"],
 "Ex":["Chi non va richiamato dopo mezzanotte","Vecchia fiamma"],
 "Scappatella":["Una volta sola, meglio che nessuno sappia","Avventura di una notte"],
 "Amante":["Il terzo incomodo che incomoda poco","Corteggiatore"],
 "Appuntamento al buio":["Non sai chi ti aspetta al tavolo","Speed date"],
 "Tinder":["Si scorre a destra per un match","Instagram"],
 "Amici di letto":["Niente sentimenti, solo comodità","Coinquilini"],
 "Relazione aperta":["Si può guardare altrove, con regole","Relazione a distanza"],
 "Primo appuntamento":["Ansia, cena e dubbi sul bacio","Primo bacio"],
 "Gelosia":["Controllare il telefono dell'altro","Possessività"],
 "Chat segreta":["Messaggi nascosti con nome falso in rubrica","Profilo falso"],
 "Luna di miele":["Viaggio dopo le nozze, letto protagonista","Fuga romantica"],
 "Cotta":["Pensi sempre a qualcuno che non ti guarda","Colpo di fulmine"]}},
"Sporco e volgare":{e:"🍆",w:{
 "Culo":["Dietro, tondo, finisce nelle battute da bar","Fianchi"],
 "Tette":["Due, davanti, non servono sempre a nutrire","Pettorali"],
 "Erezione":["Succede quando non devi, di mattina o al cinema","Eccitazione"],
 "Viagra":["Pillola blu per gli over 50 (e non solo)","Afrodisiaco"],
 "Cronologia del browser":["Se la vede tua madre sei morto","Galleria del telefono"],
 "Mutande":["Si cambiano ogni giorno, di solito","Calzini"],
 "Peto a letto":["Rumore sotto le coperte, poi si finge niente","Rutto a tavola"],
 "Doccia fredda":["Spegne l'ardore in un secondo","Secchiata d'acqua"],
 "Vaffanculo":["Insulto nazionale in due sillabe e mezza","Stronzo"],
 "Cazzata":["Quello che dici dopo il terzo bicchiere","Figuraccia"],
 "Mal di testa":["La scusa più usata per non farlo","Stanchezza"],
 "Sesso al telefono":["Si parla, non si tocca","Videochiamata hot"],
 "Camgirl":["Lavora davanti a una webcam, di notte","Influencer"],
 "Cellulite":["Buccia d'arancia che nessuno ammette di avere","Smagliature"]}},
"Umorismo nero":{e:"💀",w:{
 "Funerale":["Tutti vestiti di nero, qualcuno ride per nervosismo","Matrimonio"],
 "Testamento":["Chi lo apre scopre chi ti odiava davvero","Contratto prematrimoniale"],
 "Eredità":["Dopo la morte, litigi sui soldi","Vincita al lotto"],
 "Divorzio":["Fine del matrimonio, inizio degli avvocati","Separazione"],
 "Suocera":["La nemica per eccellenza nei film comici","Cognata"],
 "Alimenti":["Paghi ogni mese per il passato","Mutuo"],
 "Obitorio":["Frigo con ospiti silenziosi","Ospedale"],
 "Apocalisse":["Fine del mondo, ultima festa","Pandemia"],
 "Rimpianti":["Quello che dirai in punto di morte","Rimorsi"],
 "Banca del seme":["Dove i soldi si fanno in modo molto manuale","Clinica della fertilità"],
 "Zombie":["Morti che camminano e non pagano il biglietto","Vampiro"],
 "Vedova nera":["Ragno che dopo l'amore ti mangia","Mantide religiosa"]}}
};

/* Jolly: escono a sorpresa in Obbligo o Verità. card: true = c'è anche la carta, 2 = due carte, false = niente carta */
const JOLLY=[
 {e:"🔁",t:"Rimbalzo",d:"Questa carta non la fai tu: la fa {A}.",card:true},
 {e:"👯",t:"In coppia",d:"La fai tu, e subito dopo anche {A}.",card:true},
 {e:"🪞",t:"Specchio",d:"Dopo averla fatta, giri la stessa carta a chi vuoi tu.",card:true},
 {e:"📜",t:"Legislatore",d:"Niente carta: inventa una regola che vale fino alla fine della serata. Chi la infrange beve.",card:false},
 {e:"🛡️",t:"Salvo",d:"Niente carta per te. In cambio scegli chi beve un sorso.",card:false},
 {e:"🔥",t:"Doppia dose",d:"Pesca due carte e falle entrambe. Oppure bevi tre sorsi.",card:2}
];

/* Duelli: escono a sorpresa nel Più probabile, con due giocatori scelti a caso */
const DUEL=["Chi bacia meglio?","Chi è più bravo a letto?","Chi ha più scheletri nell'armadio?","Chi tradirebbe per primo?","Chi ha più ex che lo odiano?","Chi è più perverso?","Chi durerebbe meno in una relazione seria?","Chi manda più messaggi da ubriaco?","Chi aprirebbe prima un OnlyFans?","Chi mente meglio?","Chi farebbe più figuracce a un primo appuntamento?","Chi ha la cronologia più imbarazzante?","Chi sopravvivrebbe meno a un'apocalisse zombie?","Chi si innamora più in fretta?","Chi ha il peggior gusto in fatto di partner?","Chi sarebbe un genitore più disastroso?","Chi finirebbe prima in galera?","Chi russa più forte, secondo chi lo sa?"];


/* Patata bollente: categorie (chi ha il telefono dice una parola a tema prima di passarlo) */
const PAT_CAT=["Una parte del corpo","Un posto dove l'hai fatto (o lo faresti)","Una scusa per non farlo","Un nome per un cocktail sexy","Una parolaccia","Un motivo per lasciare qualcuno","Un'app di incontri o un social","Un indumento intimo o sexy","Un cibo afrodisiaco o allusivo","Una cosa che dici la mattina dopo","Un soprannome per il partner","Il nome di un ex (vero o inventato)","Un difetto a letto","Un titolo di film porno inventato","Una cosa che trovi in una camera d'albergo","Un superalcolico o un cocktail","Una bugia da primo appuntamento","Qualcosa che non diresti mai a tua madre","Un posto dove rimorchiare","Un verso o un rumore imbarazzante"];

/* Ruota del peccato: le azioni della seconda ruota. card: 'v' verità o 'o' obbligo; dr: sorsi da segnare (o 'all'); noRefuse: niente tasto rifiuto */
const WHEEL=[
 {e:"🍺",t:"Bevi",d:"Un sorso, senza discutere.",dr:1,noRefuse:true},
 {e:"💬",t:"Verità",d:"Rispondi sinceramente a questa domanda.",card:"v"},
 {e:"👑",t:"Re della serata",d:"Tutti bevono un sorso, tranne te.",dr:"all",noRefuse:true},
 {e:"💋",t:"Bacio",d:"Dai un bacio a {A}: guancia, mano o dove ti lascia.",},
 {e:"📜",t:"Legge",d:"Inventa una regola che vale fino alla fine della serata. Chi la infrange beve."},
 {e:"🔥",t:"Obbligo",d:"Fai questa sfida, subito.",card:"o"},
 {e:"🛡️",t:"Salvo",d:"Niente per te. Per stavolta.",noRefuse:true},
 {e:"👉",t:"Scegli chi beve",d:"Indica qualcuno: beve due sorsi al posto tuo.",noRefuse:true},
 {e:"🤐",t:"Muto",d:"Non puoi parlare fino al prossimo giro. Ogni parola, un sorso."},
 {e:"🍻",t:"Bevi doppio",d:"Due sorsi. La ruota non perdona.",dr:2,noRefuse:true},
 {e:"🔄",t:"Scambio",d:"Scambiati di posto con {A} e scambiatevi un indumento."},
 {e:"🎯",t:"Bersaglio",d:"{A} ti fa una domanda qualsiasi: rispondi sinceramente o bevi tre sorsi."}
];

/* Obbligo o Verità — per livello: 1 Soft, 2 Hot, 3 Estremo */
const OBB={
1:["Imita {A} che ordina al ristorante: gli altri devono capire chi è","Fai una dichiarazione d'amore a {A} come in una telenovela sudamericana, lacrime comprese","Parla con un accento francese seducente fino al tuo prossimo turno, anche se ti chiedono l'ora","Sfila dalla porta al divano come a un'audizione per modelli, con musica fatta a bocca","Scrivi a {A} su WhatsApp il messaggio più sdolcinato possibile, adesso, mentre è qui davanti","Racconta il tuo primo bacio con la voce di un documentario sugli animali","Fai una serenata a {A} usando solo la parola «patata»","Fai 10 flessioni e a ogni flessione fatti un complimento ad alta voce","Lascia che {A} scelga la tua foto profilo per 24 ore","Mostra l'ultima foto in galleria, senza saltarne nessuna","Fingi di essere al primo appuntamento con {A} per 30 secondi: silenzi imbarazzanti obbligatori","Mima un film romantico: gli altri hanno 30 secondi per indovinarlo","Chiama un amico in vivavoce e chiedigli il consiglio d'amore più assurdo che gli viene","Leggi l'ultimo messaggio che hai mandato a tua madre con la voce più sensuale che hai","Per un giro intero rispondi a tutto solo con doppi sensi","Fai il verso di un animale in calore scelto da {A}","Bacia appassionatamente il tuo braccio per 10 secondi guardando {A} negli occhi","Fai un balletto sexy sulla canzone che sceglie {A}, anche se è dello Zecchino d'Oro","Descrivi {A} come se fosse un'auto usata da vendere","Pubblica una storia con scritto solo «mi manchi» e lasciala su 10 minuti"],
2:["Fai un massaggio alle spalle di 1 minuto a {A}, commentando come un fisioterapista","Balla in modo sensuale per 20 secondi davanti a {A}: se ride, rifai","Manda un messaggio piccante all'ultima persona in chat (poi puoi cancellarlo)","Dai un bacio sulla guancia, sul collo o sulla mano a {A}, se è d'accordo","Lascia che {A} legga la tua ultima chat per 10 secondi","Fai a {A} la proposta indecente più creativa che ti viene, in rima","Siediti in braccio a {A} fino al tuo prossimo turno","Sussurra qualcosa di hot all'orecchio di {A}: se arrossisce bevi tu","Mima la tua posizione preferita (vestito): gli altri devono indovinarla","Bendati: {A} o {B} ti tocca la mano, indovina chi è","Scegli tra {A} e {B} chi porteresti in un hotel a ore, e spiegalo guardando l'altro","Fai una lap dance di 15 secondi a una sedia vuota, guardando {A}","Dai a {A} la tua migliore frase da rimorchio con la convinzione di un venditore di pentole","Fatti bendare e lascia che {A} ti imbocchi qualcosa preso dalla cucina","Racconta all'orecchio di {A} cosa faresti in un ascensore bloccato con lui o lei","Lascia che {A} ti scriva una parola sexy sul braccio con la penna","Togli un indumento a scelta (orecchini e anelli non valgono)","Fai il tuo miglior gemito finto sulla colonna sonora di un film drammatico","Leggi ad alta voce l'ultimo messaggio ricevuto da qualcuno che ti piace","Fai 20 secondi di dirty talk rivolto a un cuscino, con tutta la passione che hai"],
3:["Togli due indumenti oppure bevi tre sorsi","Fai il tuo miglior verso da pornostar per 10 secondi","Lascia che il gruppo legga l'ultimo messaggio mandato a un ex","Recita qualcuno che finge di godere, da Oscar","Racconta la peggiore scusa che hai usato per non farlo","Elenca in 10 secondi 5 cose di cui ti vergogni a letto","Scrivi a tua madre solo «ho fatto una cazzata»: il gruppo decide se inviarlo","Descrivi il tuo ultimo sogno erotico, senza saltare i dettagli","Lascia che il gruppo scorra le tue ultime 10 ricerche su Google","Fai la recensione a stelle del tuo ultimo partner, senza nomi","Scrivi un messaggio all'ultima persona con cui hai flirtato: te lo detta {A}","Metti like alla foto più vecchia del profilo del tuo ex, oppure bevi tre sorsi","Mostra al gruppo l'ultima foto nella cartella «eliminati di recente»","Fai la descrizione erotica di un cibo scelto da {A}","Dai una sculacciata a {A}, se è d'accordo, oppure fattela dare","Registra un vocale sexy di 10 secondi e mandalo a chi sceglie il gruppo","Racconta nei dettagli la tua peggior performance a letto","Rivela il nome più imbarazzante con cui hai salvato qualcuno in rubrica","Mima con {A} una scena hot da film (vestiti): il gruppo dà il voto","{A} ti fa una domanda qualsiasi: rispondi sinceramente o togli un indumento"]
};
const VER={
1:["Leggi parola per parola l'ultima cosa imbarazzante che hai cercato su Google","Dai un voto da 1 a 10 all'outfit di {A} stasera, motivandolo come un giudice di X Factor","Qual è la bugia più assurda che hai inventato per non uscire con qualcuno?","Se {A} fosse un piatto, cosa sarebbe? E lo ordineresti?","Qual è il soprannome più umiliante che ti hanno mai dato, e chi l'ha inventato?","Chi di questa stanza salveresti per ultimo da un incendio? Guardalo mentre lo dici","Racconta il tuo peggior primo appuntamento in 30 secondi, come il trailer di un film","Hai mai finto di non vedere qualcuno per strada? Chi era, e quanto hai fissato il telefono?","Qual è la canzone che ascolti di nascosto e non ammetteresti mai?","Quale persona famosa ti farebbe lasciare il partner con un solo messaggio?","La tua cotta più imbarazzante da adolescente: nome e cognome","Se dovessi sposare qualcuno di questa stanza domani, chi scegli? E chi come testimone?","Leggi ad alta voce l'ultima nota che hai scritto sul telefono","Qual è il regalo più brutto ricevuto da un partner, e che fine ha fatto?","Se potessi leggere i messaggi di una persona qui dentro per 5 minuti, chi sceglieresti?","Qual è l'abitudine di {A} che ti fa impazzire?","Che voto dai al tuo ultimo bacio? E chi era?","Baceresti {A} o {B}? Devi scegliere, e spiegare all'altro perché no","Qual è stata la scusa più creativa che hai usato per arrivare in ritardo?","Hai mai spiato il telefono del partner? Cos'hai trovato?"],
2:["Qual è il posto più strano dove hai baciato qualcuno? Descrivi la scena","Racconta l'ultimo messaggio piccante che hai mandato, senza dire a chi: il gruppo prova a indovinare","Da 1 a 10, quanto sei bravo a letto secondo te? E secondo l'ultima persona con cui ci sei stato?","Qual è la frase che ti fa sciogliere all'istante?","Chi di questa stanza ha più probabilità di averti visto nudo, e perché?","Qual è la scusa più ridicola che hai usato per andartene da casa di qualcuno la mattina dopo?","Una notte in tenda con {A} o con {B}: chi scegli, e chi dorme fuori?","Qual è la cosa più audace che hai fatto per conquistare qualcuno?","Leggi parola per parola l'ultimo messaggio che hai scritto a un ex dopo mezzanotte","Qual è la prima parte del corpo di {A} che noti? Guardalo negli occhi mentre rispondi","Hai mai finto di essere single per rimorchiare? Com'è finita?","Descrivi il tuo tipo ideale usando come pezzi solo le persone di questa stanza","Racconta il tuo bacio peggiore come una recensione su TripAdvisor","Hai mai flirtato solo per avere un drink gratis? Quanti ne hai bevuti?","Cosa pensi davvero del partner (o dell'ex) di {A}? Hai 10 secondi","Qual è la cosa più strana che ti ha mai eccitato?","Hai mai mandato una foto alla persona sbagliata? Cosa c'era nella foto?","Con chi di qui faresti un viaggio on the road, e con chi non arriveresti vivo al primo casello?","Quanto tempo è passato dall'ultima volta? Rispondi in giorni, senza arrotondare","Hai mai avuto una cotta per il partner di un amico? Annuisci o bevi"],
3:["Dì all'orecchio di {A} la fantasia che non hai mai confessato: {A} decide se è da condividere","Qual è la cosa più imbarazzante successa a letto? Dettagli obbligatori","Hai mai finto un orgasmo? Fai sentire com'era","Qual è il tuo record in una notte? Poi il gruppo vota se è credibile","Qual è la cosa più sporca che hai scritto in chat? Leggila tu o falla leggere a {A}","Il nome della persona con cui sei stato e di cui ti vergogni di più","Quante persone hai avuto? Numero vero, poi il gruppo dice se ci crede","Hai mai pensato a qualcun altro durante? A chi? Vale anche se è qui","Qual è il tuo feticcio segreto? Se rispondi «nessuno» bevi due sorsi","Qual è la bugia più grossa detta per portarti qualcuno a letto? Ha funzionato?","Racconta la tua peggior performance come una telecronaca sportiva","Cosa non faresti mai a letto… a meno che non te lo chieda {A}?","Qual è la cosa più strana che hai guardato su un sito per adulti? Titolo esatto","Hai mai fatto sesso in un posto dove potevano arrestarti? Dove?","Un ex con cui rifaresti una notte e una notte che cancelleresti dalla memoria","Hai mai avuto un'avventura con qualcuno di cui non sapevi il nome? Come lo chiamavi?","Quale persona di questa stanza ti è capitato di immaginare in modo poco innocente?","Qual è la cosa più disgustosa che hai fatto da ubriaco?","Hai mai fatto qualcosa a letto solo per non deludere l'altro? Cosa?","Descrivi la tua prima volta in esattamente cinque parole"]
};
/* Il più probabile */
const PROB={
1:["Chi è il più probabile a mandare un vocale di 6 minuti all'ex alle 3 di notte, piangendo?","Chi è il più probabile a innamorarsi del cameriere entro il secondo spritz?","Chi è il più probabile a farsi lasciare con un meme?","Chi è il più probabile a fingersi straniero per evitare una conversazione?","Chi è il più probabile a mettere like a una foto di 4 anni fa mentre spia qualcuno?","Chi è il più probabile a portare la mamma al primo appuntamento?","Chi è il più probabile a chiamare il partner con il nome dell'ex?","Chi è il più probabile a piangere al matrimonio di uno sconosciuto?","Chi è il più probabile a cantare al karaoke in un locale vuoto, con tutto il cuore?","Chi è il più probabile a scrivere «sei sveglia?» a tre persone nella stessa sera?","Chi è il più probabile a sposarsi dopo una settimana di Tinder?","Chi è il più probabile a finire in un reality per coppie in crisi?","Chi ha la galleria del telefono più imbarazzante di tutti?","Chi è il più probabile a dimenticare l'anniversario e dare la colpa al calendario?","Chi è il più probabile a finire in un video virale per un motivo stupidissimo?","Chi è il più probabile a farsi offrire da bere e poi sparire nel nulla?","Chi è il più probabile a spiare l'ex dell'ex del proprio partner?","Chi morirebbe per primo in un film horror, per una scelta stupida?","Chi è il più probabile a perdersi tornando a casa stasera?","Chi è il più probabile a mentire sul proprio segno zodiacale per far colpo?"],
2:["Chi è il più probabile a finire a letto con uno sconosciuto stasera?","Chi ha più probabilità di avere in rubrica un amante salvato come «Idraulico»?","Chi è il più probabile a baciare qualcuno di questa stanza entro fine serata?","Chi tornerebbe con l'ex dopo aver giurato «mai più» tre volte?","Chi è il più probabile a perdere a strip poker già al primo giro?","Chi ha mandato più foto hot nella vita, a occhio?","Chi è il più probabile a flirtare con il partner di un amico senza nemmeno accorgersene?","Chi userebbe tre app di incontri insieme, con tre biografie diverse?","Chi è il più probabile a tornare a casa all'alba con le scarpe in mano?","Chi si porterebbe a casa qualcuno solo per non dormire da solo?","Chi ha il lato più geloso, e lo nasconde peggio?","Chi è il più probabile a mentire sul numero di partner, in più o in meno?","Chi è il più bravo a fare il finto timido?","Chi è il più probabile a tatuarsi il nome di un partner dopo un mese?","Chi tradirebbe, ma «solo emotivamente»?","Chi finirebbe in galera per un delitto passionale, e lo racconterebbe su TikTok?","Chi sposerebbe un vecchio ricchissimo per l'eredità?","Chi è il più probabile a rimorchiare a un funerale?","Chi è il più probabile a farsi cacciare da un locale perché «troppo affettuoso»?","Chi avrebbe un amante segreto con un'agenda per gestirlo?"],
3:["Chi è il più probabile a finire in una cosa a tre e chiedere il bis?","Chi sarebbe il protagonista migliore di un film per adulti? E chi la comparsa?","Chi ha il lato più perverso, nascosto meglio?","Chi manderebbe per sbaglio una foto hot nel gruppo di famiglia?","Chi è il peggiore a letto secondo voi? Chi ha prove può parlare","Chi aprirebbe un OnlyFans dopo stasera? E chi sarebbe il primo abbonato?","Chi ha la cronologia del browser più disturbante?","Chi è il più probabile a farlo in un bagno pubblico e poi lasciare una recensione?","Chi ha il record di partner del gruppo?","Chi finirebbe in un club per scambisti per sbaglio, e resterebbe?","Chi fingerebbe di più a letto?","Chi è il più rumoroso a letto, secondo i suoi vicini?","Chi è il più probabile a farlo sulla scrivania del capo?","Chi ha il segreto più sporco che non uscirà mai?","Chi è il più probabile a farlo al primo appuntamento e chiamare un taxi subito dopo?","Chi ha il feticcio più strano?","Chi si porterebbe a letto qualcuno di questa stanza se nessuno lo sapesse mai?","Chi potrebbe scrivere un libro sulle sue avventure? Come si intitolerebbe?"]
};
/* Non ho mai */
const MAI={
1:["Non ho mai finto una telefonata per evitare qualcuno","Non ho mai scritto «ahahah» senza nemmeno sorridere","Non ho mai spiato il profilo di un ex con un account falso","Non ho mai mentito sulla mia età in un locale","Non ho mai messo like per sbaglio mentre spiavo qualcuno","Non ho mai baciato qualcuno solo per vincere una scommessa","Non ho mai mandato un vocale e poi l'ho cancellato in preda al panico","Non ho mai fatto ghosting dopo il primo appuntamento","Non ho mai pianto in macchina ascoltando una canzone","Non ho mai detto «ti amo» solo per riempire un silenzio","Non ho mai baciato qualcuno di questa stanza","Non ho mai avuto una cotta per un professore o un capo","Non ho mai flirtato per avere uno sconto","Non ho mai lasciato qualcuno per messaggio","Non ho mai dimenticato il nome di qualcuno che stavo baciando","Non ho mai spiato il nuovo partner del mio ex","Non ho mai finto di essere single","Non ho mai fatto il bagno nudo","Non ho mai controllato il telefono del partner mentre dormiva","Non ho mai dormito vestito, scarpe comprese, dopo una serata"],
2:["Non ho mai mandato foto o video hot","Non ho mai tradito un partner","Non ho mai avuto un'avventura di una notte","Non ho mai avuto un amico o un'amica di letto","Non ho mai fatto strip poker","Non ho mai dormito a casa di uno sconosciuto","Non ho mai fatto sesso in macchina","Non ho mai fatto un sogno erotico su qualcuno di questa stanza","Non ho mai fatto sesso al primo appuntamento","Non ho mai fatto sexting con qualcuno mai visto dal vivo","Non ho mai avuto una storia con un collega","Non ho mai baciato qualcuno per far ingelosire un altro","Non sono mai tornato a casa all'alba con i vestiti della sera prima","Non ho mai fatto sesso a casa dei miei, con loro in casa","Non ho mai mentito sul numero dei miei partner","Non ho mai baciato una persona dello stesso sesso","Non ho mai rimorchiato in un posto dove non si dovrebbe (chiesa, ospedale, funerale)","Non ho mai indossato lingerie per fare una sorpresa","Non ho mai flirtato con il partner di un amico","Non ho mai cancellato una chat intera per paura che la leggessero"],
3:["Non ho mai fatto sesso in un posto pubblico","Non ho mai finto un orgasmo","Non ho mai fatto una cosa a tre","Non ho mai chiamato qualcuno con il nome sbagliato a letto","Non ho mai comprato un giocattolo per adulti","Non ho mai fatto qualcosa di sporco in ufficio o a scuola","Non ho mai fatto sesso senza sapere il nome dell'altro","Non ho mai mandato nudi a qualcuno che non conoscevo","Non ho mai fatto sesso in un bagno pubblico","Non ho mai usato manette o una benda","Non ho mai girato un video a letto","Non ho mai fatto sesso con due persone diverse nello stesso giorno","Non ho mai fatto sesso in un camerino","Non ho mai frequentato due persone insieme senza dirlo","Non ho mai provato un gioco di ruolo a letto","Non ho mai fatto sesso mentre qualcuno poteva sentire","Non ho mai fatto sesso con l'ex di un amico","Non ho mai fatto sesso per ottenere qualcosa","Non ho mai pagato per qualcosa di sessuale","Non ho mai fatto sesso al telefono"]
};
/* Patata bollente: penitenze */
const PEN={
1:["Fai un complimento sexy a ogni giocatore","Descrivi il tuo tipo ideale senza dire nomi","Dì tre parolacce di fila, a ritmo","Tutti bevono tranne te: scegli chi beve doppio","Parla in rima fino al prossimo round","Imita un animale in calore per 10 secondi","Fai una serenata di 10 secondi a {A}","Lascia che {A} ti faccia la pettinatura che vuole","Racconta il tuo appuntamento più disastroso","Fai 10 squat cantando una canzone d'amore","Chiama {A} «amore mio» fino al prossimo round","Bevi un sorso con le mani dietro la schiena","{A} ti dà un soprannome che vale per tutta la serata"],
2:["Racconta il tuo segreto più piccante","Dai un bacio a {A}, se è d'accordo","Fai un balletto sensuale di 15 secondi per {A}","Lascia che {A} scriva un messaggio dal tuo telefono (lo approvi tu)","Manda un vocale sexy al contatto scelto da {A}","Recita con {A} una scena d'amore da film","Siediti sulle ginocchia di {A} per 1 minuto","Fai una confessione hot","Fai una proposta indecente a {A}","Dì chi del gruppo sceglieresti per una notte e chi mai","Racconta una barzelletta sporca: se nessuno ride, bevi due sorsi","Fai il verso di un gemito per 5 secondi","Mostra la tua cronologia di ricerca o bevi tre sorsi","Fai un brindisi al tuo ex con dedica sporca"],
3:["Togli un indumento","Racconta la tua peggior figuraccia a letto","Racconta la cosa più sporca che hai fatto","{A} ti dà un soprannome osceno che vale per tutta la serata","Confessa il tuo difetto più sconcio","Fai 15 secondi da conduttore di un film porno anni '80","Togli due indumenti o bevi tre sorsi","Leggi ad alta voce l'ultimo messaggio piccante che hai mandato","Fai 10 secondi di dirty talk a {A}, se è d'accordo, altrimenti al muro","Mostra l'ultima foto nella cartella «eliminati di recente»","Dì il tuo numero di partner, quello vero","Il gruppo decide un messaggio da mandare al tuo ex: o lo mandi o bevi tre sorsi"]
};
/* Livelli di piccantezza: quali livelli di carte entrano nel mazzo */
const SPICE={1:{e:"🌶️",t:"Soft",d:"Flirt, figuracce e risate",lv:[1]},2:{e:"🌶️🌶️",t:"Hot",d:"Allusioni, baci e confessioni",lv:[1,2]},3:{e:"🌶️🌶️🌶️",t:"Estremo",d:"Senza filtri, solo per stomaci forti",lv:[2,3]}};
/* Tipi di carte che i giocatori possono scrivere */
const CUSTOM_T={obb:{e:"🔥",t:"Obbligo"},ver:{e:"💬",t:"Verità"},prob:{e:"👆",t:"Più probabile"},mai:{e:"🙊",t:"Non ho mai"},pen:{e:"💣",t:"Penitenza"}};
/* Premi di fine serata: k = statistica, d = descrizione del valore */
const AWARDS=[
 {k:"drinks",e:"🍺",t:"Spugna della serata",d:n=>n+(n==1?" sorso":" sorsi")},
 {k:"liar",e:"🎭",t:"Bugiardo professionista",d:n=>n+(n==1?" vittoria":" vittorie")+" da impostore"},
 {k:"caught",e:"🚨",t:"Pessimo bugiardo",d:n=>"beccato "+n+(n==1?" volta":" volte")+" da impostore"},
 {k:"brave",e:"🦁",t:"Senza vergogna",d:n=>n+(n==1?" obbligo fatto":" obblighi fatti")},
 {k:"honest",e:"😇",t:"Il confessore",d:n=>n+(n==1?" verità detta":" verità dette")},
 {k:"ref",e:"🐔",t:"Il coniglio",d:n=>n+(n==1?" rifiuto":" rifiuti")},
 {k:"victim",e:"🎯",t:"Preferito della ruota",d:n=>"scelto "+n+(n==1?" volta":" volte")},
 {k:"boom",e:"💥",t:"Calamita per bombe",d:n=>n+(n==1?" esplosione":" esplosioni")+" in mano"},
 {k:"sus",e:"👆",t:"Sempre nel mirino",d:n=>"indicato "+n+(n==1?" volta":" volte")},
 {k:"lived",e:"🙊",t:"Ha già fatto tutto",d:n=>n+" «non ho mai» bevuti"}
];
/* Modalità Serata: giochi che si alternano. q = turni prima di cambiare, w = peso nell'estrazione, u = unità */
const SER_GAMES=[
 {k:"ruota",q:2,w:3,u:"vittime"},{k:"odv",q:4,w:3,u:"turni"},{k:"prob",q:4,w:3,u:"carte"},
 {k:"mai",q:4,w:3,u:"carte"},{k:"pat",q:1,w:2,u:"esplosione"},{k:"imp",q:1,w:1.5,u:"partita"}
];

/* Elenco dei giochi mostrato nel menu */
const GAMES=[
{k:"imp",e:"🕵️",t:"L'Impostore",d:"Tutti sanno la parola segreta tranne uno. Con le modalità Infiltrato e Paranoia nessuno si fida più di nessuno.",p:"3-12 giocatori · 10 minuti",min:3,go:"Inizia: distribuisci le parole"},
{k:"odv",e:"😈",t:"Obbligo o Verità",d:"Sfide e confessioni con i vostri nomi dentro. Occhio ai Jolly: rimbalzi, coppie e leggi.",p:"2-12 giocatori · quanto volete",min:2,go:"Inizia il primo turno"},
{k:"lupus",e:"🐺",t:"Lupus in Tabula",d:"Lupi travestiti da cittadini e un villaggio che deve smascherarli. Senza moderatore, con 16 imprevisti tra cui il Morso.",p:"5-12 giocatori · 20-40 minuti",min:5,go:"Distribuisci i ruoli segreti"},
{k:"ruota",e:"🎡",t:"Ruota del peccato",d:"La prima ruota sceglie la vittima, la seconda decide il suo destino.",p:"2-12 giocatori · a giri",min:2,go:"Gira la prima ruota"},
{k:"prob",e:"👆",t:"Il più probabile",d:"Puntate il dito tutti insieme. A sorpresa arrivano i Duelli uno contro uno.",p:"3+ giocatori · veloce",min:3,go:"Prima carta"},
{k:"mai",e:"🙊",t:"Non ho mai",d:"Chi l'ha fatto beve. Ogni 6 carte scatta l'Interrogatorio.",p:"3+ giocatori · veloce",min:3,go:"Prima carta"},
{k:"pat",e:"💣",t:"Patata bollente",d:"Di' una parola a tema e passa il telefono prima che esploda.",p:"3-12 giocatori · round da 20 secondi",min:3,go:"Prepara la bomba"}
];
const GM={};GAMES.forEach(g=>GM[g.k]=g);

/* Regole: short = passaggi brevi (emoji, testo), ex = esempio, full = regole complete, tip = consiglio */
const RULES={
imp:{short:[["🤫","Passatevi il telefono. Ognuno, da solo, tiene premuto e legge la <b>parola segreta</b>. Uno di voi non la vede: è l'<b>impostore</b>."],["💬","A turno ognuno dice <b>una parola o una frase</b> legata alla parola segreta, senza mai dirla. L'impostore deve bluffare."],["🗳️","Dopo uno o due giri contate 3-2-1 e <b>indicate</b> chi secondo voi è l'impostore."],["🏆","Lo beccate? Vincete voi, a meno che lui <b>indovini la parola</b>. Sbagliate? Vince lui."]],
 ex:"Parola: <b>Manette</b>. Tu dici «polsi». Se sei troppo vago sembri tu l'impostore; se sei troppo preciso l'impostore capisce la parola.",
 full:["<b>Classica</b>: l'impostore sa di esserlo. Vede solo il tema e, se attivo, un indizio vago.","<b>Infiltrato</b>: l'impostore riceve una parola simile (es. Manette e Corda) e non sa di essere l'impostore. Lo scopre solo alla fine.","<b>Paranoia</b>: in un round su cinque l'impostore non c'è. Se lo capite, votate «Nessuno».","Con 2 impostori dovete scoprirli tutti e due.","Chi perde beve: l'impostore scoperto beve due sorsi, se vince lui bevono gli innocenti.","Punti: vittoria del gruppo +1 a ogni innocente; vittoria dell'impostore +3 a lui."],
 tip:"Date indizi che capisce solo chi sa la parola. Se sei l'impostore, ascolta i primi e resta sul vago."},
odv:{short:[["👤","L'app vi dice <b>a chi tocca</b>."],["🎯","Quel giocatore sceglie <b>Obbligo</b> (una sfida da fare subito) o <b>Verità</b> (una domanda a cui rispondere sinceramente)."],["🃏","A volte esce un <b>Jolly</b>: la carta rimbalza su un altro, va fatta in coppia o diventa una legge."],["🍺","Chi non se la sente <b>passa e beve</b> un sorso. Poi tocca al prossimo."]],
 ex:"Tocca a Giulia, sceglie Verità: «Cosa trovi di attraente in Marco?». Esce il Jolly Specchio: dopo aver risposto, gira la domanda a chi vuole.",
 full:["Le carte usano i vostri nomi: l'app sceglie a caso chi coinvolgere.","A ogni turno puoi cambiare carta una volta (se non è uscito un Jolly).","Le sfide che coinvolgono un'altra persona valgono solo se anche lei è d'accordo.","L'app conta i sorsi di chi passa: la classifica è nel menu."],
 tip:"Si può bere anche acqua: il gioco funziona lo stesso."},
lupus:{short:[["🎭","Ognuno guarda in segreto il suo <b>ruolo</b>: lupo, veggente, guardia, strega, medium, matto o cittadino. I lupi conoscono il loro branco. Un narratore vocale guida la partita."],["🌙","Di <b>notte</b> il telefono passa a tutti i vivi, uno alla volta: i lupi scelgono la vittima, veggente e guardia usano il potere, gli altri indicano un sospettato. Così nessuno capisce chi agisce."],["☀️","All'<b>alba</b> l'app annuncia chi è morto e pesca un <b>imprevisto</b> che cambia le regole."],["🔥","Di <b>giorno</b> si discute e si vota chi mandare al rogo. Vince il villaggio se elimina tutti i lupi, vincono i lupi se diventano tanti quanti gli altri. Alla fine il diario svela cosa è successo davvero ogni notte."]],
 ex:"Esce <b>Il Morso</b>: quella notte i lupi trasformano Sara invece di ucciderla. Il giorno dopo Marco giura che Sara è innocente, perché la Veggente l'aveva controllata. Ma ora Sara è un lupo, e non lo sa ancora nemmeno lei.",
 full:["🐺 Lupi: si conoscono e di notte vedono i voti del branco. Muore la vittima più votata.","🔮 Veggente: ogni notte scopre se una persona è un lupo.","🛡️ Guardia: ogni notte protegge una persona dai lupi, mai sé stessa e mai la stessa due notti di fila.","🧙 Strega (da 8 giocatori): una pozione della vita e un veleno, una volta ciascuno.","🕯️ Medium (da 10 giocatori): ogni notte scopre il vero ruolo dei morti.","🤪 Matto: vince da solo se il villaggio lo manda al rogo.","Ruoli: 1 lupo fino a 6 giocatori, 2 fino a 9, 3 da 10 in su.","Imprevisti (16): Il Morso, Luna di sangue, Collana d'aglio, Nebbia, Silenzio forzato, Processo lampo, Voto segreto, Elezione del sindaco, Il Cacciatore, Autopsia, Soffiata anonima, Ultime parole, Brindisi, Colpo di fulmine, Confessione pubblica, Resurrezione.","Chi viene morso diventa lupo e lo scopre solo la notte dopo, quando riceve il telefono.","I morti non parlano e non votano. Di giorno c'è il tasto per riguardare il proprio ruolo.","🎤 Chi riceve più voti ha 30 secondi di ultima difesa, poi alzata di mano: rogo o grazia.","⏳ Di notte nessuno può confermare prima di qualche secondo: chi ha un potere e chi no ci mette lo stesso tempo."],
 tip:"Anche se non hai poteri, di notte prenditi qualche secondo per scegliere come se stessi agendo davvero: chi fa troppo in fretta si tradisce."},
ruota:{short:[["🎡","Toccate <b>Gira</b>: la prima ruota sceglie una <b>vittima</b> tra i giocatori."],["🎲","La vittima gira la seconda ruota: decide il suo <b>destino</b> (bere, verità, obbligo, bacio, leggi…)."],["✅","La vittima esegue. Chi si rifiuta beve due sorsi. Poi si gira per una nuova vittima."]],
 ex:"La prima ruota sceglie Sara. La seconda dice 👑 Re della serata: tutti bevono tranne lei.",
 full:["Le leggi inventate con 📜 valgono fino alla fine della serata.","🤐 Muto: chi parla prima del prossimo giro beve un sorso per ogni parola.","I sorsi di Bevi, Bevi doppio e Re vengono segnati da soli nella classifica."],
 tip:"Passate il telefono alla vittima: è lei a girare la ruota del suo destino."},
prob:{short:[["📢","Una persona (l'app dice chi) legge la domanda <b>ad alta voce</b>."],["🤫","<b>Voto segreto</b>: il telefono fa il giro e ognuno vota di nascosto. Alla fine si scopre chi ha preso più voti."],["👆","Se spegnete il voto segreto: contate <b>3, 2, 1</b> e puntate tutti il dito."],["⚔️","A volte esce un <b>Duello</b>: due giocatori uno contro l'altro, si vota solo tra loro."],["🍺","Chi riceve <b>più dita beve</b>. In caso di pareggio bevono tutti i pareggiati."]],
 ex:"«Chi è il più probabile a scrivere all'ex alle 3 di notte?» 3, 2, 1… quattro dita su Marco: Marco beve.",
 full:["Non si può indicare sé stessi.","Nei Duelli chi perde beve due sorsi.","Ogni 6 carte arriva una 💥 Carta doppia: si bevono due sorsi.","Toccate i nomi sotto la carta per tenere il conto dei sorsi (facoltativo)."],
 tip:"Il bello è il perché: chiedete sempre a qualcuno di spiegare il suo voto."},
mai:{short:[["📢","Una persona legge la frase ad alta voce: «Non ho mai…»."],["🍺","Chi <b>l'ha fatto davvero</b> beve un sorso. Chi non l'ha mai fatto non beve."],["🎤","Ogni 6 carte scatta l'<b>Interrogatorio</b>: chi beve risponde a 3 domande del gruppo."]],
 ex:"«Non ho mai scritto a un ex da ubriaco.» Se ti è successo, bevi.",
 full:["Vale anche per chi legge.","Se menti e qualcuno lo sa, bevi doppio.","Toccate i nomi di chi beve per tenere il conto (facoltativo)."],
 tip:"Funziona meglio se chi beve racconta almeno un dettaglio."},
pat:{short:[["⭕","Mettetevi <b>in cerchio</b> nell'ordine dei nomi. Il telefono è una bomba con un timer segreto."],["🗣️","Sullo schermo c'è una <b>categoria</b>. Chi ha il telefono dice una parola a tema, tocca il pulsante e lo <b>passa al vicino</b>."],["💥","Tra 10 e 25 secondi la bomba <b>esplode</b>. Chi la tiene in mano pesca una penitenza."]],
 ex:"Categoria «Una scusa per non farlo»: «mal di testa», passa; «domani lavoro», passa; «ehm…» BOOM.",
 full:["Si passa sempre nello stesso senso.","Parola ripetuta, fuori tema o silenzio? Paga pegno anche chi l'ha detta.","Il ticchettio accelera, ma non dice quando esplode.","Rifiutare la penitenza costa due sorsi.","Potete togliere le categorie per giocare alla versione classica."],
 tip:"Alzate il volume per sentire il ticchettio."}
};
