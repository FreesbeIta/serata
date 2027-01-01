/* =====================================================================
   Party 18+ — NOTTE BRAVA (gioco a scelte da solo, stile «swipe»)
   Quattro valori: Alcol, Soldi, Fama, Cuore (0-100). Se uno arriva a 0 o a
   100 la serata finisce con un finale. Si parte alle 21:00, ogni scelta
   vale 20 minuti: chi arriva alle 06:00 vince.
   Carte: e emoji, n chi parla, t testo, ph fasi (1 Aperitivo, 2 Discoteca,
   3 After), req flag richiesto, item oggetto richiesto, L/R = [etichetta, effetti].
   Effetti: a s f c (valori), set (flag), give/take (oggetto nello zaino),
   rnd (esiti casuali [{p, ...effetti, msg}]), msg (esito mostrato dopo).
   ===================================================================== */

const NSTAT=[['a','🍺','Alcol'],['s','💸','Soldi'],['f','😎','Fama'],['c','❤️','Cuore']];
const NPHASE={1:'🍷 Aperitivo',2:'🪩 Discoteca',3:'🌃 After'};
const NCARDS=[
/* ----- Eventi improvvisi: escono ogni 6 scelte, con grafica dorata ----- */
{id:'ev_blackout',ev:1,ph:'123',e:'⚡',n:'Evento improvviso',t:'Blackout nel locale! Buio totale per due minuti.',L:['Resto fermo',{f:-5}],R:['Ne approfitto per un bacio',{rnd:[{p:.5,c:20,msg:'Quando torna la luce state ancora sorridendo. 💋'},{p:.5,c:-10,f:-10,msg:'Hai baciato il buttafuori. 😬'}]}]},
{id:'ev_polizia',ev:1,ph:'23',e:'🚓',n:'Evento improvviso',t:'Arriva la polizia per un controllo. Tutti in fila.',L:['Collaboro',{a:-10,f:-5}],R:['Esco dal retro',{rnd:[{p:.5,f:15,msg:'Fuga perfetta. Sei una leggenda.'},{p:.5,s:-20,f:-10,msg:'Ti beccano nel vicolo. Multa.'}]}]},
{id:'ev_pioggia',ev:1,ph:'123',e:'⛈️',n:'Evento improvviso',t:'Diluvio improvviso, e siete tutti in strada.',L:['Corro al riparo',{s:-5,a:-5}],R:['Balliamo sotto la pioggia',{c:15,f:10,a:5}]},
{id:'ev_happy',ev:1,ph:'12',e:'🎉',n:'Evento improvviso',t:'Il DJ annuncia: «Per dieci minuti drink gratis per tutti!»',L:['Ne prendo uno',{a:10}],R:['Ne prendo tre',{a:30,f:5}]},
{id:'ev_canzone',ev:1,ph:'23',e:'🎶',n:'Evento improvviso',t:'Parte la tua canzone preferita. Tutto il locale ti guarda.',L:['Faccio finta di niente',{f:-5}],R:['Assolo in mezzo alla pista',{f:20,c:5,a:5}]},
{id:'ev_ex',ev:1,ph:'23',e:'📲',n:'Evento improvviso',t:'Il telefono vibra: «Ti penso. Sei sveglio?» È la tua ex.',L:['Blocco il numero',{c:-5,f:5}],R:['«Sì, perché?»',{c:15,a:5,set:'ex'}]},
/* ----- Aperitivo ----- */
{id:'marco1',ph:'1',e:'🧔',n:'Marco, il tuo migliore amico',t:'«Stasera si esce! Passo a prenderti alle 21. Ci sei?»',L:['Resto sul divano',{a:-5,f:-15,msg:'Marco ti manda un vocale di tre minuti di insulti. Alla fine esci lo stesso.'}],R:['Ovvio, arrivo!',{f:5,c:5}]},
{id:'tinder',ph:'12',e:'📱',n:'Tinder',t:'Nuovo match: Giulia, 28 anni. «Amo il vino e i viaggi.» Le scrivi?',L:['Lascio perdere',{c:-5}],R:['«Ciao! Vino o viaggio?»',{c:10,set:'giulia',msg:'Giulia risponde subito: «Vino. Sempre.» 🍷'}]},
{id:'spritz',ph:'1',e:'🍹',n:'Il cameriere',t:'«Spritz a 4 euro fino alle 22. Quanti ne porto?»',L:['Uno, con calma',{a:5,s:-5}],R:['Un giro per tutti!',{a:15,s:-20,f:15}]},
{id:'tagliere',ph:'1',e:'🧀',n:'Marco',t:'«Prendiamo il tagliere gigante da dividere in otto?»',L:['Non ho fame',{a:10,s:5,msg:'Stomaco vuoto. Lo spritz ringrazia.'}],R:['Tagliere!',{a:-10,s:-10,c:5}]},
{id:'mamma',ph:'1',e:'📞',n:'Mamma',t:'«Sei vivo? Domani pranzo dalla zia alle 12. Puntuale.»',L:['Rifiuto la chiamata',{c:-5,f:5}],R:['Prometto di esserci',{a:-5,c:5,set:'pranzo'}]},
{id:'capo',ph:'12',e:'💼',n:'Il tuo capo',t:'È nello stesso locale e ti offre da bere.',L:['Mi nascondo in bagno',{f:-10}],R:['Brindiamo, capo!',{a:15,f:5,set:'capo',msg:'Ti racconta le sue vacanze in camper per 40 minuti.'}]},
{id:'rosa',ph:'12',e:'🌹',n:'Il venditore di rose',t:'«Una rosa? Porta fortuna in amore. Solo 3 euro.»',L:['No, grazie',{c:-5}],R:['La compro',{s:-5,c:5,give:'🌹',msg:'Metti la 🌹 nello zaino. Potrebbe servire.'}]},
{id:'calcetto',ph:'1',e:'⚽',n:'Gruppo «Calcetto del lunedì»',t:'«Chi c\'è domani alle 9 per la partita?»',L:['Faccio finta di non leggere',{f:-5}],R:['«Ci sono!»',{f:10,set:'calcetto'}]},
{id:'mago',ph:'1',e:'🔮',n:'La chiromante',t:'«Ti leggo la mano per 10 euro. Vedo… l\'amore.»',L:['Ciarlatana',{f:5}],R:['Dimmi tutto',{s:-10,c:15,set:'profezia',msg:'«Stanotte una rosa cambierà tutto.» Mmh.'}]},
{id:'aperitivo_ex',ph:'1',e:'🍸',n:'Marco',t:'«C\'è la tua ex al bancone. Con un tizio palestrato.»',L:['Cambiamo locale',{s:-5,c:-5}],R:['Vado a salutarla',{c:10,f:-10,set:'ex',msg:'Ti sorride. Il palestrato no.'}]},
/* ----- Discoteca ----- */
{id:'buttafuori',ph:'2',e:'🕴️',n:'Il buttafuori',t:'«Solo su lista. Il tuo nome non c\'è.»',L:['Ce ne andiamo',{f:-15}],R:['Allungo 20 euro',{s:-20,f:10,give:'🎟️',msg:'Ti mette al polso un braccialetto VIP 🎟️.'}]},
{id:'prive',ph:'2',item:'🎟️',e:'🍾',n:'Il privé',t:'Col braccialetto VIP entri nel privé: divanetti e bottiglie ovunque.',L:['Torno in pista',{f:-5}],R:['Mi siedo comodo',{a:20,f:15,c:5,take:'🎟️'}]},
{id:'shot',ph:'23',e:'🥃',n:'Il barista',t:'«Sambuca in fiamme, offre la casa!»',L:['Passo',{f:-5}],R:['Fuoco!',{a:20,f:5}]},
{id:'ballo',ph:'2',e:'💃',n:'Una sconosciuta in pista',t:'Ti fa segno di andare a ballare con lei.',L:['Non so ballare',{f:-5,c:-5}],R:['Mi lancio',{f:10,c:15,a:5}]},
{id:'tavolo',ph:'2',e:'🪑',n:'Il tuo gruppo',t:'Ti sfidano a ballare sopra il tavolo.',L:['Non ci penso nemmeno',{f:-10}],R:['Salgo!',{rnd:[{p:.5,f:20,a:5,msg:'Applausi da tutto il locale! 👏'},{p:.5,f:-20,msg:'Il tavolo cede. Tutti ti filmano. 📱'}]}]},
{id:'palestrato',ph:'23',req:'ex',e:'💪',n:'Il palestrato',t:'«Che volevi prima dalla mia ragazza?»',L:['Niente, scusa',{f:-15,c:-5}],R:['«Chiediglielo tu»',{rnd:[{p:.5,f:20,c:10,msg:'Se ne va offeso. Lei ride di gusto.'},{p:.5,f:-10,s:-15,msg:'Ti versa il drink addosso. Camicia da 30 euro rovinata.'}]}]},
{id:'giulia1',ph:'23',req:'giulia',e:'📱',n:'Giulia',t:'«Sono anche io in giro, ci vediamo?» Manda una foto. È davvero carina.',L:['Sono con gli amici',{c:-15,f:5}],R:['Arrivo!',{c:20,set:'giulia2'}]},
{id:'giulia2',ph:'23',req:'giulia2',e:'🍷',n:'Giulia',t:'Dal vivo è ancora meglio. «Mi offri da bere?»',L:['Le offro un\'acqua',{c:-10,s:5,msg:'Ride. Almeno sei sincero.'}],R:['Bollicine per due',{s:-25,c:20,a:10,set:'giulia3'}]},
{id:'rosa_dono',ph:'23',item:'🌹',e:'🌹',n:'Lo zaino',t:'Hai ancora la rosa. Qualcuno di carino ti guarda da un po\'.',L:['La tengo per me',{c:-5}],R:['La regalo',{take:'🌹',c:25,f:5,msg:'Effetto garantito. La chiromante non mentiva.'}]},
{id:'karaoke',ph:'2',e:'🎤',n:'Il DJ',t:'«Serve un volontario per il karaoke!»',L:['Mi nascondo',{f:-5}],R:['«Albachiara» a squarciagola',{f:15,a:5}]},
{id:'video',ph:'2',e:'📸',n:'Un tizio col telefono',t:'Ti sta filmando mentre balli.',L:['Smetto subito',{f:-5}],R:['Faccio il bis',{rnd:[{p:.5,f:25,msg:'Diventi virale. In senso buono 🔥'},{p:.5,f:-25,msg:'Diventi virale. In senso pessimo 💀'}]}]},
{id:'conto',ph:'2',e:'💳',n:'La cassa',t:'Il POS è rotto. Il conto del tavolo è 180 euro.',L:['Paga Marco',{f:-10,s:5,set:'debito'}],R:['Pago io per tutti',{s:-30,f:20}]},
{id:'influencer',ph:'2',e:'🤳',n:'Un\'influencer',t:'«Facciamo un reel insieme? Ho 200 mila follower.»',L:['Non sono da social',{f:-5,c:5}],R:['Facciamolo',{f:20,c:-5}]},
{id:'scommessa',ph:'23',e:'🎲',n:'Uno sconosciuto',t:'«Se bevi questo boccale tutto d\'un fiato, il mio tavolo ti paga la serata.»',L:['Non sono matto',{f:-10}],R:['Accetto',{a:25,s:20,f:10}]},
{id:'capo2',ph:'2',req:'capo',e:'💼',n:'Il tuo capo',t:'Ti vede ballare scatenato. «Ne parliamo lunedì.»',L:['Smetto subito',{f:-10}],R:['Lo trascino in pista',{rnd:[{p:.5,f:25,msg:'Il capo balla meglio di te. Aumento in vista?'},{p:.5,f:-20,s:-10,msg:'Il capo scivola. Lunedì sarà lungo.'}]}]},
{id:'partner',ph:'2',e:'📞',n:'La persona che frequenti',t:'«Con chi stai ballando? Ti ho visto in una storia.»',L:['Con nessuno, giuro',{c:-10,f:5}],R:['Vieni anche tu!',{c:15,a:5}]},
{id:'acqua',ph:'23',e:'🚰',n:'Marco',t:'«Bevi un po\' d\'acqua, sei bianco come un lenzuolo.»',L:['Acqua? Mai',{a:10}],R:['Un litro',{a:-20}]},
{id:'bagno',ph:'23',e:'🤢',n:'Il tuo amico',t:'Sta male in bagno e ti chiama.',L:['Lo lascio lì',{f:-10,c:-5}],R:['Gli tengo la fronte',{f:10,a:-10,c:5}]},
{id:'nubilato',ph:'2',e:'👰',n:'Un addio al nubilato',t:'Ti scelgono per un balletto con la sposa.',L:['Scappo',{f:-5}],R:['Ballo con la sposa',{f:15,c:10,a:5}]},
{id:'dj',ph:'2',e:'🎧',n:'Il DJ',t:'«Richieste a 10 euro. Metti la tua canzone?»',L:['Va bene la sua',{s:5}],R:['«Despacito», per tutti',{s:-10,f:10}]},
{id:'frase',ph:'23',e:'😏',n:'Qualcuno al bancone',t:'«Ti offro da bere se mi dici una frase da rimorchio decente.»',L:['Non sono capace',{c:-5,f:-5}],R:['«Sei un panzerotto: caldo e irresistibile»',{rnd:[{p:.6,c:15,a:5,msg:'Funziona. Incredibile.'},{p:.4,f:-10,msg:'Ride. Di te, non con te.'}]}]},
{id:'piange',ph:'23',e:'😭',n:'Il tuo amico',t:'Piange per la sua ex e vuole chiamarla adesso.',L:['Gli prendo il telefono',{f:10,a:-5}],R:['Lo aiuto a scriverle',{f:-10,c:5,a:5}]},
{id:'prestito',ph:'123',e:'💸',n:'Un amico',t:'«Prestami 50 euro, te li ridò domani. Giuro.»',L:['No',{f:-10}],R:['Tieni',{s:-20,f:10}]},
{id:'verde',ph:'23',e:'🧪',n:'Il barista',t:'«Shot della casa.» È verde fosforescente.',L:['Cos\'è?',{f:-5,msg:'«Meglio non saperlo.»'}],R:['Giù!',{a:20}]},
{id:'moto',ph:'23',e:'🏍️',n:'Un tizio con la moto',t:'«Ti do un passaggio al prossimo locale. Casco? Non serve.»',L:['Ci tengo alla testa',{a:-5,f:-5}],R:['Salgo',{f:15,a:5,c:5}]},
/* ----- After ----- */
{id:'kebab',ph:'3',e:'🥙',n:'Il kebabbaro',t:'«Con tutto? Anche la cipolla, prima di baciare qualcuno?»',L:['Senza cipolla',{a:-10,s:-5,c:5}],R:['Doppia cipolla',{a:-15,s:-5,c:-15}]},
{id:'taxi',ph:'3',e:'🚕',n:'Il tassista',t:'«Conosco un after aperto fino alle 8. Trenta euro e ti ci porto.»',L:['Vado a piedi',{a:-5,f:-5}],R:['Andiamo',{s:-25,f:10}]},
{id:'vigile',ph:'3',e:'👮',n:'Un vigile',t:'«Stavi facendo pipì contro il monumento?»',L:['Scappo',{rnd:[{p:.6,f:10,msg:'Sei più veloce di lui. 🏃'},{p:.4,s:-30,f:-10,msg:'Ti prende. Multa da 100 euro.'}]}],R:['Chiedo scusa',{s:-20,f:5}]},
{id:'cane',ph:'3',e:'🐶',n:'Un cane randagio',t:'Ti segue da dieci minuti, scodinzolando.',L:['Lo ignoro',{c:-5}],R:['Lo adotto: si chiama Peroni',{c:15,give:'🐶',msg:'Peroni è ufficialmente il tuo migliore amico.'}]},
{id:'cane2',ph:'3',item:'🐶',e:'🐶',n:'Peroni',t:'Peroni ha trovato un portafoglio per terra.',L:['Lo porto ai carabinieri',{f:15,s:10,c:5,msg:'Il proprietario ti lascia 20 euro di ricompensa.'}],R:['Tengo i soldi',{s:25,f:-15,c:-10}]},
{id:'mare',ph:'3',e:'🏖️',n:'I tuoi amici',t:'«Bagno di mezzanotte al mare!»',L:['Fa troppo freddo',{f:-10,a:-5}],R:['Mi tuffo vestito',{f:15,a:-10,c:5}]},
{id:'cornetto',ph:'3',e:'🥐',n:'Il bar',t:'Il bar dei cornetti caldi ha appena aperto.',L:['Vado a dormire',{a:-10}],R:['Cornetto alla crema',{a:-15,s:-5,c:5}]},
{id:'ex2',ph:'3',req:'ex',e:'💔',n:'La tua ex',t:'«Ho lasciato il palestrato. Mi riaccompagni a casa?»',L:['Meglio di no',{c:-10,f:10}],R:['Sali',{c:25,f:-10}]},
{id:'giulia3',ph:'3',req:'giulia3',e:'🌅',n:'Giulia',t:'«Guardiamo l\'alba insieme?»',L:['Sono distrutto',{c:-20}],R:['Andiamo al lungomare',{c:20,set:'alba'}]},
{id:'debito',ph:'3',req:'debito',e:'🧔',n:'Marco',t:'«Mi ridai i 180 euro del tavolo?»',L:['«Domani, giuro»',{f:-15,c:-5}],R:['Pago subito',{s:-30,f:10}]},
{id:'nonna',ph:'3',e:'👵',n:'Nonna in videochiamata',t:'Sono le 4. «Tesoro, perché sei sveglio?»',L:['Rifiuto',{c:-5}],R:['Rispondo e la presento a tutti',{f:15,a:-5,c:5}]},
{id:'gratta',ph:'3',e:'🎫',n:'Un gratta e vinci',t:'Lo trovi per terra, ancora intatto.',L:['Lo lascio lì',{msg:'Saggio. Non si raccoglie niente da terra alle 4.'}],R:['Gratto',{rnd:[{p:.25,s:35,msg:'Hai vinto 50 euro! 🤑'},{p:.75,f:-5,msg:'Niente. Era già grattato, ci avevano scritto «sfigato».'}]}]},
{id:'rissa',ph:'3',e:'🚨',n:'Fuori dal locale',t:'Due tizi litigano e uno ti spinge.',L:['Me ne vado',{f:-5}],R:['Faccio da paciere',{f:15,a:-5,c:5}]},
{id:'promemoria',ph:'3',req:'pranzo',e:'⏰',n:'Il telefono',t:'Promemoria: pranzo dalla zia tra 7 ore.',L:['Ignoro',{a:5,c:-5}],R:['Ultimo giro e a casa',{a:-15,c:5}]},
{id:'calcetto2',ph:'3',req:'calcetto',e:'⚽',n:'Gruppo «Calcetto»',t:'«Allora domani alle 9 ci sei? Manchi solo tu.»',L:['«Ho la febbre»',{f:-10}],R:['«Ci sarò!» (non ci sarai)',{f:5,a:-5}]}
];
NCARDS.push(
{id:'ev_proposta',ev:1,ph:'23',e:'💍',n:'Evento improvviso',t:'Un tizio si inginocchia in mezzo alla pista e tira fuori un anello.',L:['Applaudo commosso',{c:10}],R:['Grido «Non farlo!»',{rnd:[{p:.5,f:20,msg:'Ridono tutti. Persino la sposa.'},{p:.5,f:-20,c:-10,msg:'Silenzio glaciale. Lei ha detto sì lo stesso.'}]}]},
{id:'ev_vip',ev:1,ph:'2',e:'🕶️',n:'Evento improvviso',t:'Entra un calciatore famoso con la scorta. Il locale impazzisce.',L:['Lo ignoro con classe',{f:5}],R:['Mi butto per un selfie',{rnd:[{p:.5,f:20,msg:'Ti mette pure il braccio sulla spalla. Foto profilo per dieci anni.'},{p:.5,f:-10,s:-10,msg:'La scorta ti fa volare il telefono. Schermo distrutto.'}]}]},
{id:'cameriere',ph:'1',e:'🤵',n:'Il cameriere',t:'«Vi porto la degustazione dello chef? Sono solo 45 euro a testa.»',L:['«Solo da bere, grazie»',{f:-5}],R:['«Fai tu»',{s:-25,f:10,c:5}]},
{id:'collega',ph:'1',e:'👩‍💼',n:'La collega dell\'ufficio',t:'«Anche tu qui? Dai, unisciti al nostro tavolo!»',L:['«Sono con amici»',{c:-5}],R:['«Volentieri»',{c:10,f:5,a:5,set:'collega'}]},
{id:'collega2',ph:'23',req:'collega',e:'👩‍💼',n:'La collega dell\'ufficio',t:'È sul tavolo a ballare. Ti vede: «Lunedì non è successo niente, chiaro?»',L:['Muto come una tomba',{c:15}],R:['«Ho già il video»',{f:15,c:-15,msg:'Lunedì in ufficio sarà un lunedì interessante.'}]},
{id:'parcheggio',ph:'12',e:'🅿️',n:'Il parcheggiatore',t:'«Due euro e la macchina te la guardo io.»',L:['«No, grazie»',{rnd:[{p:.6,msg:'Ti guarda male, ma non succede niente.'},{p:.4,s:-20,msg:'Al ritorno manca uno specchietto. Coincidenze.'}]}],R:['Gli do i due euro',{s:-5}]},
{id:'guardaroba',ph:'2',e:'🧥',n:'La guardarobiera',t:'«Cinque euro a giacca. Il tagliandino non lo perda.»',L:['La tengo addosso',{a:5,f:-5,msg:'Dentro ci sono quaranta gradi. Sudi come in sauna.'}],R:['Lascio la giacca',{s:-5,give:'🧥'}]},
{id:'guardaroba2',ph:'3',item:'🧥',e:'🧥',n:'La guardarobiera',t:'«Il tagliandino?» Lo cerchi in tutte le tasche. Non c\'è.',L:['Descrivo la giacca per mezz\'ora',{take:'🧥',f:-10,a:-5}],R:['Ne indico una a caso',{take:'🧥',rnd:[{p:.5,f:10,s:20,msg:'Nelle tasche ci sono cinquanta euro. Grazie, sconosciuto.'},{p:.5,f:-15,msg:'Era la giacca del buttafuori. Se n\'è accorto.'}]}]},
{id:'compleanno',ph:'2',e:'🎂',n:'Un tavolo di sconosciuti',t:'«È il compleanno di Samantha! Canta con noi!»',L:['«Non la conosco»',{f:-5}],R:['«Tanti auguri Samantha!»',{f:10,a:10,c:5}]},
{id:'barista',ph:'23',e:'🍸',n:'Il barista',t:'«Questo lo offre la casa. Non chiedermi cosa c\'è dentro.»',L:['Passo',{a:-5}],R:['Alla salute',{rnd:[{p:.5,a:15,f:5,msg:'Buonissimo. Non saprai mai cos\'era.'},{p:.5,a:30,msg:'Era benzina alla menta.'}]}]},
{id:'fotogruppo',ph:'23',e:'🤳',n:'Un gruppo di turisti',t:'«Scusa, ci fai una foto?»',L:['Scatto e saluto',{c:5}],R:['Mi ci metto anch\'io',{rnd:[{p:.6,f:10,c:5,msg:'Ti taggano. Ora hai quattro amici a Stoccarda.'},{p:.4,f:-10,msg:'Nella foto hai gli occhi chiusi e la bocca aperta.'}]}]},
{id:'gruppo',ph:'12',e:'📲',n:'Il gruppo WhatsApp',t:'«Domani mare alle 8 in punto. Chi c\'è?»',L:['Silenzio la chat',{c:-5}],R:['«Presente!»',{f:5,set:'mare8'}]},
{id:'mare8',ph:'3',req:'mare8',e:'⏰',n:'La sveglia',t:'Sono quasi le cinque. Tra tre ore devi essere al mare, l\'hai promesso.',L:['Disdico con una scusa',{f:-15,c:-5}],R:['Ci vado diretto, senza dormire',{a:10,f:10,c:10,set:'spiaggia'}]},
{id:'runner',ph:'3',e:'🏃',n:'Un runner all\'alba',t:'«Buongiorno! Già in piedi a quest\'ora?»',L:['«Ancora in piedi»',{f:10}],R:['Corro con lui',{a:-20,c:-5,msg:'Duecento metri e vedi la luce in fondo al tunnel. Però ti è passata la sbornia.'}]},
{id:'bancomat',ph:'3',e:'🏧',n:'Il bancomat',t:'«Saldo disponibile: preferisci non saperlo?»',L:['Prelevo venti euro',{s:15,c:-5}],R:['Prelevo cento',{s:40,c:-15,msg:'Il te di domani ti odierà.'}]},
{id:'panchina',ph:'3',e:'🪑',n:'Una panchina',t:'È lì, vuota, illuminata da un lampione. Sembra comodissima.',L:['Resisto',{f:5}],R:['Solo cinque minuti',{rnd:[{p:.5,a:-20,msg:'Pisolino rigenerante. Ti sveglia un piccione.'},{p:.5,s:-25,f:-10,msg:'Ti svegli senza scarpe.'}]}]}
);
const NENDS={
 spiaggia:{e:'🏖️',t:'Dritto in spiaggia',d:'Alle otto sei al mare, con gli occhiali da sole e la stessa camicia di ieri. Nessuno ci credeva. Nemmeno tu.'},
 santo:{e:'😇',t:'Il santo',d:'Lucido, col portafoglio pieno e le scarpe pulite. Hai fatto l\'alba senza un rimpianto. I tuoi amici non sanno se ammirarti o preoccuparsi.'},
 a0:{e:'😇',t:'Astemio',d:'Così lucido che alle 23 eri già a casa con una camomilla. Gli amici ti hanno tolto dal gruppo.'},
 a100:{e:'🤢',t:'KO tecnico',d:'Ti risvegli in una fontana, senza scarpe, abbracciato a un cono stradale.'},
 s0:{e:'🧽',t:'Al verde',d:'La carta è stata rifiutata. Hai lavato i piatti del locale fino all\'alba.'},
 s100:{e:'🦆',t:'Paperone',d:'Non hai offerto un giro a nessuno. Ora ti chiamano Paperone e non ti invitano più.'},
 f0:{e:'📱',t:'Sputtanato',d:'Il video di stanotte gira in tutti i gruppi WhatsApp. Anche in quello di tua madre.'},
 f100:{e:'👑',t:'Troppo famoso',d:'Tutti vogliono un selfie con te. Ti rapiscono per un addio al celibato in Croazia. Ci vediamo lunedì.'},
 c0:{e:'🥙',t:'Solo come un cane',d:'Torni a casa da solo, abbracciato a un kebab. Almeno lui non ti lascerà.'},
 c100:{e:'💍',t:'Sposato a Las Vegas',d:'Ti sei innamorato perdutamente. Vi siete sposati in un locale con un Elvis finto. A Bari.'},
 win:{e:'🌅',t:'Sopravvissuto',d:'Sono le 6. Sei ancora in piedi, più o meno. La città è tua.'},
 king:{e:'🤴',t:'Re della notte',d:'Sono le 6 e tutta la città parla di te. Il buttafuori ti chiede un autografo.'},
 love:{e:'💞',t:'Alba con Giulia',d:'Il sole sorge sul lungomare. Giulia ti appoggia la testa sulla spalla. Altro che Tinder.'},
 zia:{e:'🍝',t:'Pranzo dalla zia',d:'Alle 12 sei dalla zia, puntuale e con gli occhiali da sole. Nessuno sospetta niente.'}
};
const NEND_ORDER=['win','king','love','zia','spiaggia','santo','a0','a100','s0','s100','f0','f100','c0','c100'];

let N=null;
const nPhase=t=>t<120?1:t<330?2:3;
const nClock=t=>{const m=21*60+t,h=Math.floor(m/60)%24;return String(h).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function notteEndsGrid(){const E=S.ends||{},n=NEND_ORDER.filter(k=>E[k]).length;
  return `<section class="card"><h3 class="cap">Finali scoperti ${n}/${NEND_ORDER.length}</h3><div class="ends">${NEND_ORDER.map(k=>E[k]?`<div><b>${NENDS[k].e}</b>${NENDS[k].t}</div>`:'<div class="lock"><b>🔒</b>???</div>').join('')}</div></section>`}

function notteStart(){
  N={wc:1,st:{a:20,s:60,f:50,c:50},t:0,n:0,flags:new Set(),items:[],used:new Set(),card:null,busy:false,msg:null};G=N;
  screen({top:soloTop('notte'),body:`<div class="nstats">${NSTAT.map(([k,e,l])=>`<div class="nst" id="ns_${k}"><span class="dot"></span><div class="bar"><i></i></div><b>${e}</b><small>${l}</small></div>`).join('')}</div>
   <div class="nclock"><span id="nck">🕘 21:00</span><span id="nph">${NPHASE[1]}</span><span id="ninv"></span></div>
   <div class="nwrap" id="nw"></div>
   <div class="nchoices" id="nch"></div>`});
  notteBars();notteNext(NCARDS.find(c=>c.id=='marco1'));
}
function notteBars(){NSTAT.forEach(([k])=>{const v=N.st[k],el=$('#ns_'+k);if(!el)return;const i=el.querySelector('i');i.style.height=v+'%';i.classList.toggle('warn',v<=15||v>=85)});
  const inv=$('#ninv');if(inv)inv.textContent=N.items.length?'🎒 '+N.items.join(' '):''}
function notteDots(side){
  NSTAT.forEach(([k])=>{const d=document.querySelector('#ns_'+k+' .dot');if(d)d.className='dot'});
  if(!side||!N.card)return;const eff=N.card[side][1],all=[eff].concat(eff.rnd||[]);
  NSTAT.forEach(([k])=>{const m=Math.max(0,...all.map(x=>Math.abs(x[k]||0)));if(m){const d=document.querySelector('#ns_'+k+' .dot');if(d)d.className='dot on'+(m>=20?' big':'')}});
}
function notteNext(force){
  const ph=nPhase(N.t);let c=force;
  const evt=!c&&N.n>0&&N.n%6==0;
  if(!c){const ok=x=>!N.used.has(x.id)&&!!x.ev==evt&&x.ph.includes(ph)&&(!x.req||N.flags.has(x.req))&&(!x.item||N.items.includes(x.item));
    let pool=NCARDS.filter(ok);if(!pool.length){N.used=new Set();pool=NCARDS.filter(ok)}
    const w=pool.map(x=>x.req||x.item?4:1);let r=Math.random()*w.reduce((a,b)=>a+b,0);c=pool[0];for(let i=0;i<pool.length;i++){r-=w[i];if(r<=0){c=pool[i];break}}}
  N.card=c;N.used.add(c.id);N.msg=null;
  document.body.dataset.nph=ph;
  $('#nw').innerHTML=`${c.ev?'':'<div class="nback"></div>'}<div class="ncard enter${c.ev?' ev':''}" id="nc">${c.ev?'<span class="evbadge">⚡ EVENTO</span>':''}<span class="clab l">${esc(c.L[0])}</span><span class="clab r">${esc(c.R[0])}</span>
    <div class="who">${c.e}</div><div class="nwho">${esc(c.n)}</div><p>${esc(c.t)}</p><small class="nhint">← scorri o tocca una scelta →</small></div>`;
  $('#nch').innerHTML=`<button onclick="notteChoose('L')">${esc(c.L[0])}</button><button onclick="notteChoose('R')">${esc(c.R[0])}</button>${N.wc&&!c.ev&&N.n>0?'<button class="full nwc" onclick="notteWc()">🚽 Mi chiudo in bagno e salto questa (una volta a notte)</button>':''}`;
  notteSwipe($('#nc'),side=>notteChoose(side));
}
function notteSwipe(el,done){
  let sx=0,dx=0,on=false;
  el.addEventListener('pointerdown',e=>{if(N.busy)return;on=true;sx=e.clientX;dx=0;el.setPointerCapture&&el.setPointerCapture(e.pointerId);el.style.transition='none'});
  el.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-sx;el.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;
    const side=dx<-25?'L':dx>25?'R':null;el.querySelector('.clab.l').style.opacity=side=='L'?1:0;el.querySelector('.clab.r').style.opacity=side=='R'?1:0;
    if(N.card)notteDots(side)});
  const up=()=>{if(!on)return;on=false;el.style.transition='';if(Math.abs(dx)>80){done(dx<0?'L':'R')}else{el.style.transform='';el.querySelectorAll('.clab').forEach(l=>l.style.opacity=0);notteDots(null)}};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
}
function notteChoose(side){
  if(N.busy||!N.card)return;N.busy=true;
  const c=N.card,eff=Object.assign({},c[side][1]);
  if(eff.rnd){let r=Math.random(),b=eff.rnd[0];for(const x of eff.rnd){if(r<x.p){b=x;break}r-=x.p}Object.assign(eff,b);delete eff.rnd}
  const prev=Object.assign({},N.st);
  NSTAT.forEach(([k])=>{N.st[k]=Math.max(0,Math.min(100,N.st[k]+(eff[k]||0)))});
  NSTAT.forEach(([k])=>{const d=N.st[k]-prev[k],el=$('#ns_'+k);if(!d||!el)return;const sp=document.createElement('span');sp.className='delta '+(d>0?'up':'down');sp.textContent=(d>0?'▲':'▼')+Math.abs(d);el.appendChild(sp);setTimeout(()=>sp.remove(),1100)});
  if(eff.set)N.flags.add(eff.set);if(eff.give&&!N.items.includes(eff.give))N.items.push(eff.give);if(eff.take)N.items=N.items.filter(i=>i!==eff.take);
  const oldPh=nPhase(N.t);N.n++;N.t+=20;
  const el=$('#nc');if(el){el.style.transition='transform .3s ease-in, opacity .3s';el.style.transform=`translateX(${side=='L'?-140:140}%) rotate(${side=='L'?-20:20}deg)`;el.style.opacity=0}
  notteDots(null);notteBars();beep(side=='L'?520:660,.05,.08,'triangle');vib(12);
  const ck=$('#nck');if(ck)ck.textContent='🕘 '+nClock(N.t);
  const dead=NSTAT.map(([k])=>k).find(k=>N.st[k]<=0||N.st[k]>=100);
  const end=dead?dead+(N.st[dead]<=0?'0':'100'):N.t>=540?(N.flags.has('alba')?'love':N.flags.has('spiaggia')?'spiaggia':N.st.a<=25&&N.st.s>=60?'santo':N.st.f>=70?'king':N.flags.has('pranzo')&&N.st.a<50?'zia':'win'):null;
  setTimeout(()=>{
    N.busy=false;
    if(N.t==480&&!end)toast('⏰ Sono le 5: ultima ora, resisti!');
    if(nPhase(N.t)!==oldPh&&!end){const p=$('#nph');if(p)p.textContent=NPHASE[nPhase(N.t)];toast(nPhase(N.t)==2?'🪩 Mezzanotte: si va in discoteca!':'🌃 Le 2:30: inizia l\'after')}
    if(eff.msg)notteMsg(c,eff.msg,end);else if(end)notteEnd(end);else notteNext();
  },320);
}
/* Una volta a notte puoi sparire in bagno: la carta salta, ma il tempo passa */
function notteWc(){if(!N||N.busy||!N.wc||!N.card)return;N.wc=0;N.t+=20;N.n++;const ck=$('#nck');if(ck)ck.textContent='🕘 '+nClock(N.t);beep(300,.08,.1);toast('🚽 Venti minuti dopo esci: il problema non c\'è più');if(N.t>=540)return notteChoose('L');notteNext()}
function notteMsg(c,msg,end){
  N.card=null;
  $('#nw').innerHTML=`<div class="ncard enter res" id="nc"><div class="who">${c.e}</div><p>${esc(msg)}</p></div>`;
  $('#nch').innerHTML=`<button class="full" onclick="${end?`notteEnd('${end}')`:'notteNext()'}">Continua →</button>`;
  $('#nc').addEventListener('pointerup',()=>end?notteEnd(end):notteNext());
}
function notteEnd(k){
  stopAll();if(!N)return;const E=NENDS[k],win=['win','king','love','zia','spiaggia','santo'].includes(k);
  S.ends=S.ends||{};const isNew=!S.ends[k];S.ends[k]=1;const rec=soloRecord('notte',N.n);save();
  if(win||isNew)confetti();tune(win?[523,659,784,1047,1319]:[440,392,330,262]);vib(win?[40,40,40]:120);
  const n=N.n,t=nClock(N.t);N=null;
  screen({top:soloTop('notte'),body:`<div class="center"><div class="logo xl">${E.e}</div><p class="kicker">${win?'Finale vittorioso':'Fine della serata'}${isNew?' · 🆕 nuovo finale':''}</p><h1>${E.t}</h1><p class="sub">${E.d}</p>
    <p class="muted">Sei arrivato alle <b>${t}</b> con <b>${n}</b> scelte${rec?' · 🏆 nuovo record':''}</p></div>${notteEndsGrid()}`,
   foot:`<button class="btn big" onclick="soloStart('notte')">🔁 Un'altra notte</button><button class="btn sec" onclick="notteShare('${k}',${n})">📤 Sfida un amico</button>`});
}
function notteShare(k,n){const E=NENDS[k],t=`🌙 Notte brava: finale «${E.e} ${E.t}» dopo ${n} scelte. Tu come finisci? ${SOLO_URL}`;
  if(navigator.share){navigator.share({text:t}).catch(()=>{});return}
  try{navigator.clipboard.writeText(t).then(()=>toast('Copiato! Incollalo su WhatsApp'),()=>toast(t))}catch(e){toast(t)}}
