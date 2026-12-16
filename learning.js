import {moduleCode} from './mission.js'
import {engineering,labSeries} from './engineering.js'
import {advanced} from './advanced.js'
import {advancedModels} from './advanced-models.js'
import mini from './physics/mini_ppo.py?raw'
import {reading} from './knowledge.js'
import {followNeuron} from './controller-reading.js'
import {attachLab} from './module-lab.js'
import {models,comparison} from './learning-models.js'
import source from './learning-examples.js?raw'
import * as examples from './learning-examples.js'
import train from './physics/train.py?raw'

const rl=['Spinning Up · Policy e ritorno','https://spinningup.openai.com/en/latest/spinningup/rl_intro.html']
const ppo=['Spinning Up · PPO-Clip','https://spinningup.openai.com/en/latest/algorithms/ppo.html']
const dagger=['Ross, Gordon e Bagnell · DAgger','https://proceedings.mlr.press/v15/ross11a.html']
const replay='Episodi MuJoCo registrati a 50 Hz con physics/learning.py. La vista segue il bacino. Ogni scelta seleziona un episodio completo allo stesso istante.'
const synthetic='Esempio cinematico calcolato nel browser. Il modello visualizza gli angoli prescritti, senza simulare forze o contatti.'
export const learning={
...advanced,
9:{
 title:'Che cos’è una policy?',ask:'Chiedi di avanzare. Chi sceglie come piegare il ginocchio?',color:'#bdff50',
 intro:'Prova a camminare alla stessa velocità prima in equilibrio, poi mentre inciampi. L’obiettivo è identico, la prossima mossa può essere molto diversa. Chi sceglie quella mossa per R1?',
 topics:[
 ['Dalla richiesta alla prossima azione','Una policy è la regola che sceglie un’azione in base a ciò che il robot osserva. Il controller la interroga di nuovo a ogni ciclo. Qui la richiesta «avanza a 0,45 m/s» è uno degli ingressi. Altri descrivono l’inclinazione, la velocità dei giunti e il momento del passo. La risposta di lungo1 contiene 24 correzioni, una per asse controllato.',
 'Segui un numero fino al ginocchio','Il ginocchio è a 0,40 rad. Immagina che la rete proponga −0,4. Il controller moltiplica questa azione per 0,15 rad e aggiunge il risultato alla posa di riferimento di 0,30 rad. Ottiene 0,24 rad. È il bersaglio. Il regolatore PD confronta quel valore con la misura, considera la velocità e richiede una coppia. Solo dopo l’integrazione fisica potrai leggere la nuova posizione.'],
 ['Serve sempre una rete?','Anche una regola scritta a mano può scegliere l’azione. Immagina di comandare sempre la stessa posa oppure di alternare le anche seguendo un orologio. Se il piede scivola, il secondo programma continua la sequenza. Una policy che osserva il busto può invece cambiare il prossimo obiettivo.',
 'Dove si chiude il ciclo?','Nella sequenza il generatore dei bersagli è a ciclo aperto. Il PD sottostante usa comunque le misure dei motori. In lungo1 anche il livello superiore riceve nuove osservazioni ogni 20 ms. Distingui sempre quale grandezza viene controllata e quali segnali tornano a quel livello.'],
 ['Come si ottiene la regola?','Per imparare per rinforzo il robot prova e riceve punti in base a quello che succede. Per imparare per imitazione può vedere che cosa farebbe un esperto. In entrambi i casi, durante la prova autonoma il controller interroga la policy usando le misure del proprio corpo.',
 'Come leggere πθ(a | o)','o indica l’osservazione, a l’azione e θ i parametri. Una policy stocastica descrive una distribuzione sulle scelte. Una deterministica produce direttamente a = πθ(o). Con pesi fissi e ingressi uguali, il maestro ONNX di questo laboratorio restituisce la stessa risposta. RL e imitazione descrivono da dove viene il segnale di apprendimento. ONNX descrive come viene rappresentato il modello.']
 ],
 lab:{title:'Cinque strategie, una posa di partenza',why:'Ferma a 1,20 s e cambia strategia. Guarda prima il bacino e poi la distanza. Cambia qualcosa nel tuo giudizio su chi ha camminato meglio?',
 path:['Comando','Osservazione','Strategia','Motori','Nuova posa'],basis:replay,
 watch:'Con la posa fissa il bacino avanza anche mentre R1 cade. La linea a 40 cm serve a riconoscere una perdita evidente di altezza. Restare sopra quella linea per due secondi da solo non dimostra un cammino stabile.',
 table:[['Strategia','X a 2 s','Primo campione sotto 40 cm'],...['Spenti','PD fisso','Sequenza','Maestro','Studente'].map((v,i)=>[v,...comparison[i]])],
 detail:[['Cosa teniamo costante','Stessa posa, gravità e attrito. Il comando cresce fino a 0,45 m/s in due secondi. Solo le due reti lo usano. I motori spenti forniscono il riferimento passivo. La sequenza varia le anche fino a 0,18 rad e le ginocchia fino a 0,32 rad.'],['Cosa puoi concludere','Stai confrontando queste cinque implementazioni in una sola partenza. Un controllore classico con stima dell’equilibrio sarebbe un altro esperimento.']],
 checks:[['Azione zero significa motori spenti?','Con PD attivo si richiede ancora la posa di riferimento.'],['Chi sceglie una destinazione sulla mappa?','Un operatore o un pianificatore a monte della policy di locomozione.']]},
 cards:[3],sources:[rl],code:'target',
 quiz:['Il busto si inclina mentre la richiesta resta uguale. Cosa può cambiare al ciclo successivo?','I pesi si aggiornano da soli','Le correzioni dei giunti','Il numero di motori',1,'Cambiano le osservazioni. Anche a pesi fissi la risposta può cambiare.']
},
10:{
 title:'Reti neurali, pesi e backpropagation',ask:'Perché una rete propone proprio quella correzione?',color:'#5cdeff',
 intro:'Hai visto il risultato di una scelta. Ora apri il calcolo che la produce. Parti da un gomito che dovrebbe passare da 20° a 60° e da una rete che all’inizio lo lascia fermo.',
 topics:[
 ['Che cosa impara un peso?','Chiamiamo x la frazione di gesto richiesta, da 0 a 1. Un neurone lineare restituisce w × x. Convertiamo il risultato in gradi con 20 + 40 × w × x. Quando x vale 1 e il peso w vale 0,5, il gomito arriva a 40°. Mancano 20°.',
 'Da un peso a uno strato','Un neurone combina più ingressi con una somma pesata più una costante, il bias. Una funzione di attivazione come ELU incurva la risposta. Senza funzioni non lineari, una pila di trasformazioni affini sarebbe ancora una sola trasformazione affine.'],
 ['Come trovi la direzione giusta?','Alleniamo il neurone su x = 1 con risposta desiderata 1. Usiamo la loss L = (w − 1)² / 2. Questa quantità misura quanto sbagliamo. La derivata w − 1 indica come varia la loss al crescere del peso. Se w è zero, la derivata è −1. Sottraendo metà della derivata portiamo w a 0,5.',
 'Che cosa fa la backpropagation?','In una rete profonda una modifica a un peso cambia molte quantità successive. La regola della catena moltiplica le derivate lungo ciascun percorso e somma i contributi che tornano allo stesso peso. La backpropagation calcola questi gradienti a ritroso. L’ottimizzatore li usa per modificare i parametri. In discesa del gradiente il passo η moltiplica il gradiente da sottrarre.'],
 ['Che cosa resta durante il cammino?','Carichiamo pesi già appresi, prepariamo gli ingressi ed eseguiamo il calcolo in avanti, detto inferenza. Nel campione seguente puoi isolare un contributo reale del maestro. Prova a eliminarlo e osserva quanto cambia il bersaglio del ginocchio.',
 'Un limite della prova','Modificare un contributo a osservazione fissa isola un effetto aritmetico. Per sapere come cambierà la camminata serve far agire la nuova rete e restituirle a ogni ciclo le misure che ha contribuito a generare.']
 ],
 lab:{title:'Allena il gomito con un solo peso',why:'Imposta zero aggiornamenti. Poi prova uno e due con η = 0,5. Prevedi l’angolo finale prima di spostare il tempo a 2 s.',
 path:['Ingresso','Previsione','Loss','Gradiente','Nuovo peso'],basis:synthetic,
 watch:'Con η = 1,5 il peso supera il valore ideale, poi torna indietro. Ogni aggiornamento cambia l’intera curva. Il cursore del tempo riproduce il gesto con il peso già scelto.',
 table:[['Aggiornamenti con η = 0,5','Peso','Gomito finale'],['0','0','20°'],['1','0,5','40°'],['2','0,75','50°']],
 detail:[['Unità della loss','La loss confronta risposte normalizzate. Uno scarto di −20° equivale a −0,5 e dà una loss di 0,125.']],
 checks:[['Se η vale zero?','Calcoliamo il gradiente ma il peso rimane fermo.'],['Perché η = 1 risolve subito questo caso?','La derivata coincide esattamente con lo scarto dal minimo. Questa proprietà dipende dalla loss scelta.']]},
 cards:[3],sources:[['PyTorch · derivazione automatica','https://docs.pytorch.org/tutorials/beginner/basics/autogradqs_tutorial.html']],code:'update',
 quiz:['Che cosa calcola la backpropagation?','Le derivate della loss rispetto ai pesi','La velocità del bacino','Una ricompensa dal terreno',0,'L’ottimizzatore usa queste derivate per aggiornare i pesi.']
},
11:{
 title:'PPO, Actor-Critic e alternative',ask:'Quanto conviene rendere più probabile una scelta riuscita?',color:'#ffa466',
 intro:'Un passo difficile porta 8 punti quando ne aspettavi 5. Uno facile ne porta 10 quando ne aspettavi 12. Il primo ha superato le aspettative. Come rendere più probabile quella scelta al prossimo allenamento?',
 topics:[
 ['Chi sceglie e chi fa la previsione?','L’actor produce una distribuzione di azioni. Durante il training ne estraiamo una e facciamo avanzare il simulatore. Il critic stima quanto possiamo aspettarci da quella situazione seguendo la policy. Se usiamo il ritorno osservato meno la stima iniziale come vantaggio, otteniamo +3 per il primo passo e −2 per il secondo.',
 'Bellman e il vantaggio','V(s) è il ritorno atteso partendo da s. Q(s,a) fissa anche la prima azione. Per Bellman, V(s) è la media del premio immediato più γV(s′) sul passo successivo. Con premio 1, γ = 0,9 e V(s′) = 6, la previsione aggiornata da quel campione vale 6,4. Se V(s) era 5, l’errore temporale δ vale 1,4. In uno stato terminale vero il contributo futuro è zero. GAE combina δ successivi pesandoli con potenze di γλ per stimare il vantaggio.'],
 ['Come modifica la scelta PPO?','Supponi che l’actor scegliesse una flessione ampia nel 50% dei casi. Una rete candidata la propone nel 75%. Per quella scelta il rapporto fra probabilità nuova e precedente è 1,5. Se il vantaggio è +2, il prodotto vale 3. Con margine 0,2, PPO-Clip riconosce a quel campione al massimo 1,2 × 2 = 2,4.',
 'Perché si prende il minimo?','Il policy gradient pesa il gradiente di log π(a|s) con il vantaggio. PPO riusa un lotto recente confrontando la nuova policy con quella che ha raccolto i dati. Massimizza in media il minore fra rA e clip(r, 0,8, 1,2)A. Con A negativo e r = 1,5 il minimo è −3. Aumentare una scelta sfavorevole resta penalizzato. Per azioni continue r è un rapporto di densità.'],
 ['Quando usare un algoritmo diverso?','Con tante simulazioni parallele puoi raccogliere esperienza fresca per PPO. Se raccogliere nuove transizioni costa, algoritmi off-policy come SAC e TD3 possono riusare esperienze di policy precedenti da una memoria. Cambiano anche le quantità che il critic deve stimare.',
 'Che cosa significa off-policy?','DQN stima Q per scelte discrete. Discretizzare 24 giunti con tre opzioni ciascuno darebbe 3²⁴ combinazioni. TD3 usa un actor deterministico e due stime Q per azioni continue. SAC ottimizza anche l’entropia, favorendo una distribuzione di scelte meno concentrata. Off-policy permette il riuso dei dati anche mentre se ne raccolgono altri. Nel modulo '+moduleCode(11)+' fermeremo del tutto la raccolta.']
 ],
 lab:{title:'Una scelta tra due gesti',why:'L’actor sceglie il gesto ampio se l’estrazione u è inferiore alla probabilità proposta. Tieni u a 65 e sposta la probabilità da 50 a 75. Il grafico confronta due scelte con lo stesso sorteggio.',
 path:['Scelta registrata','Vantaggio','Rapporto','Obiettivo PPO'],basis:synthetic+' Le cifre valutano sempre il campione «gesto ampio». Il braccio mostra una nuova estrazione, senza addestrare PPO.',
 watch:'Prova 65% e 95% con vantaggio positivo. Il punteggio PPO resta uguale. Inverti il vantaggio e ripeti. L’asimmetria spiega perché il clipping limita l’incentivo senza imporre un limite fisso alla probabilità.',
 table:[['Nuova probabilità','Rapporto','PPO con A = +2'],['40%','0,8','1,6'],['60%','1,2','2,4'],['75%','1,5','2,4']],
 detail:[['Dal caso discreto al robot','Nel training continuo una distribuzione gaussiana può descrivere le 24 correzioni. Per stabilità numerica si può calcolare r come exp(log π nuova − log π vecchia) per l’intero vettore.']],
 checks:[['Cambiare u modifica il punteggio?','Il campione di training resta fisso. u cambia solo il gesto estratto per la dimostrazione.'],['Serve il critic nel replay lungo1?','Qui il controller usa solo la rete che produce le azioni.']]},
 cards:[12],sources:[ppo,rl],code:'clip',
 quiz:['Con A positivo, r = 1,5 ed ε = 0,2 quale fattore moltiplica A nel termine PPO-Clip?','0,8','1,5','1,2',2,'Oltre 1,2 questo campione non premia ulteriori aumenti.']
},
12:{
 title:'Imitation Learning, BC e DAgger',ask:'Lo studente sa recuperare da un errore mai visto?',color:'#be97ff',
 intro:'Ora hai un maestro che cammina. Fermalo ogni 20 ms e annota che cosa vede e che cosa decide. Puoi insegnare allo studente a rispondere come lui anche senza conoscere il premio che lo ha formato?',
 topics:[
 ['Come nasce una dimostrazione?','Al tempo t salviamo gli 83 ingressi e le 24 azioni che il maestro ha appena calcolato. Quattro secondi a 50 Hz danno 200 coppie. Il behavioral cloning (BC) tratta ogni osservazione come una domanda e l’azione esperta come la risposta da riprodurre.',
 'Come lavora physics/train.py','Lo studente riusa gli strati del maestro fino alle 128 caratteristiche interne. Congelati quei pesi, aggiungiamo una colonna di uno per il bias. Con tre dimostrazioni X ha 600 righe e 129 colonne. La matrice Y contiene le 600 risposte di 24 valori. Risolviamo (XᵀX + λI)W = XᵀY. Le 129 × 24 incognite minimizzano la somma degli errori quadratici più λ volte la somma dei quadrati dei pesi, bias incluso in questa implementazione.'],
 ['Come controlli se ha imparato?','Prima forniamo allo studente le osservazioni del maestro in una prova separata a 0,45 m/s. La MSE è la media dei quadrati delle differenze fra le azioni. Poi affidiamo allo studente il robot simulato. Ora deve rispondere alle conseguenze delle proprie scelte.',
 'Un esempio di accumulo','Un piede tocca terra un po’ prima. Al ciclo seguente il busto è già inclinato. Il dataset potrebbe contenere soprattutto appoggi ben riusciti. Lo studente dovrà prendere decisioni in situazioni diverse da quelle su cui lo abbiamo valutato. Questa variazione nella distribuzione degli ingressi è detta covariate shift.'],
 ['Come aggiungi proprio gli esempi mancanti?','Con DAgger lasci agire lo studente in simulazione. Quando perde l’appoggio chiedi al maestro che cosa avrebbe fatto in quella stessa situazione. Conservi osservazione dello studente e risposta del maestro, aggiungi le coppie al dataset e ripeti l’addestramento.',
 'Chi produce l’etichetta?','A 1,20 s dello studente devi ricostruire gli ingressi dello studente, compresa la sua azione precedente. Copiare l’azione del maestro al secondo 1,20 di un altro episodio può abbinare il comando alla fase sbagliata. In DAgger puoi anche alternare il controllo fra esperto e allievo. Lo studente disponibile qui usa BC con dati fissi.']
 ],
 lab:{title:'Un maestro, due studenti',why:'Confronta le curve del ginocchio e la distanza fra i bacini a 2 s. Se le linee sembrano identiche, leggi la differenza in millimetri.',
 path:['Maestro','Esempi','Pesi','Prova autonoma'],basis:replay+' MSE calcolata sui quattro secondi del test separato. Δ bacino indica la differenza lungo X rispetto al maestro.',
 watch:'Passa da una a tre dimostrazioni. La MSE è fissa per ciascun modello mentre la distanza fra i bacini cambia a ogni istante. Nella tappa 5 puoi ricalcolare davvero i pesi con altri valori di λ.',
 table:[['Studente','Velocità richieste in m/s','Coppie'],['BC 1','0,25','200'],['BC 3','0,25 · 0,65 · 0','600'],['Test','0,45','200 escluse dal fit']],
 detail:[['Cosa cambia','λ = 0,001 in entrambe le prove. Aumentano insieme quantità e varietà dei dati. Il comando finale del test è distinto, anche se le rampe di partenza attraversano velocità comuni.']],
 checks:[['La MSE misura la distanza percorsa?','Confronta azioni sulle stesse osservazioni. La distanza dipende da tutta la traiettoria.'],['Lo studente parte da zero?','Riparte solo lo strato finale. Gli strati congelati incorporano esperienza del maestro.']]},
 cards:[4],sources:[dagger],code:'ridge',
 quiz:['Per DAgger lo studente inciampa. Quale coppia registri?','Osservazione dello studente e azione suggerita lì dal maestro','Due pose del maestro','Solo il premio',0,'La correzione deve riferirsi alla situazione incontrata dallo studente.']
},
13:{
 title:'Offline RL, ACT e Diffusion Policy',ask:'Che cosa puoi imparare da un archivio di movimenti?',color:'#62ddff',
 intro:'Hai due filmati sincronizzati con angoli e comandi. In uno R1 raggiunge un oggetto, nell’altro lo manca. Prima di scegliere la rete devi decidere che cosa può insegnarti ogni registrazione.',
 topics:[
 ['Quali dati servono?','Per imitare una dimostrazione puoi abbinare a ogni immagine l’azione dell’operatore. Per il reinforcement learning offline servono anche conseguenze valutabili. Una riga tipica conserva osservazione, azione, premio, osservazione successiva e fine episodio. L’archivio rimane fisso.',
 'Perché una stima può ingannarti?','Se hai visto il gomito fra 20° e 60°, una funzione Q potrebbe assegnare un valore enorme a un comando mai provato verso 100°. Manca una nuova interazione che smentisca quella stima. Alcuni metodi limitano lo scostamento dalle azioni osservate, altri penalizzano stime troppo ottimistiche. Una registrazione priva di premi richiede un criterio per ricostruirli prima di questo tipo di training.'],
 ['Perché prevedere una sequenza?','Una presa richiede gesti coordinati. ACT, Action Chunking with Transformers, può proporre insieme più azioni future a partire da immagini e stato articolare. Se ricevi 50 comandi a 50 Hz hai un secondo di piano. Puoi eseguirne solo cinque e osservare di nuovo dopo 100 ms.',
 'Previsione ed esecuzione','Un Transformer usa l’attenzione per combinare informazioni rilevanti da parti diverse dell’ingresso. In ACT un modello latente condizionale aiuta a rappresentare varianti delle dimostrazioni. Previsioni fatte in istanti successivi possono riferirsi allo stesso comando futuro. Il temporal ensembling combina stime allineate a quell’istante. Evita di costruire finestre che attraversino il reset tra episodi.'],
 ['Perché partire dal rumore?','Per aggirare un ostacolo puoi passare a destra o a sinistra. La media dei due gesti potrebbe finire contro l’ostacolo. Diffusion Policy impara a trasformare progressivamente rumore in una sequenza plausibile condizionata da ciò che il robot osserva.',
 'Due tempi da distinguere','Nel training si perturbano sequenze dimostrate con livelli noti di rumore e si impara, per esempio, a prevedere il rumore aggiunto. In inferenza si ripete la correzione prima di eseguire le azioni. Un passo di denoising è un calcolo interno. Un passo del robot modifica il mondo. ACT e diffusione possono essere addestrati per imitazione senza un algoritmo di offline RL.']
 ],
 lab:{title:'Quando il piano diventa vecchio',why:'La richiesta passa da 90° a 30° durante il gesto. Con 25 azioni per volta osservi ogni mezzo secondo. Se cambia a 1,10 s, quando puoi accorgertene?',
 path:['Osserva','Pianifica','Esegui N azioni','Osserva di nuovo'],basis:synthetic+' Il pianificatore avanza fino a 2° per ciclo. Modella la frequenza di ripianificazione. Non esegue ACT o diffusione.',
 watch:'Ferma a 1,30 s e confronta N = 25 e N = 5. Con 25 la richiesta è già scesa, ma il piano punta ancora a 90°. Con 5 il braccio ha già iniziato la discesa.',
 table:[['N','Intervallo','Prima lettura dal cambio a 1,10 s'],['1','20 ms','1,10 s'],['5','100 ms','1,10 s'],['25','500 ms','1,50 s']],
 detail:[['Quale ritardo misuri?','Qui il calcolo è istantaneo. Il tempo residuo fino alla nuova osservazione dipende dall’allineamento del cambio con il ciclo di lettura. Su un sistema reale devi includere anche acquisizione, calcolo e attuazione.']],
 checks:[['Un piano di 50 comandi impone un secondo senza percezione?','Puoi eseguire un prefisso e ricalcolare.'],['Aumentare i passi di denoising allunga il gesto?','Può aumentare il costo di calcolo anche mantenendo invariato il numero di comandi.']]},
 cards:[18,16,17],sources:[['Levine et al. · Offline RL','https://arxiv.org/abs/2005.01643'],['Zhao et al. · ACT','https://arxiv.org/abs/2304.13705'],['Chi et al. · Diffusion Policy','https://diffusion-policy.cs.columbia.edu/']],code:'observe',
 quiz:['Un piano contiene 50 azioni. Ne esegui 5 a 50 Hz. Quanto tempo passa?','1 s','100 ms','10 ms',1,'Ogni comando dura 20 ms. Cinque comandi occupano 100 ms.']
},
14:{
 title:'Vision-Language-Action e Foundation Models',ask:'Come diventa un gesto la frase «indica il rosso»?',color:'#bdff50',
 intro:'R1 ha davanti due oggetti. Se li scambi di posto, le parole restano uguali ma il gesto corretto cambia. Se cambi la frase lasciando la scena identica, può cambiare ancora. Il modello deve collegare ciò che vede alla richiesta.',
 topics:[
 ['Quali informazioni si incontrano?','Un modello Vision-Language-Action (VLA) usa informazioni visive e linguistiche per produrre azioni. Una rete visiva può trasformare regioni dell’immagine in vettori. Le parole vengono divise in unità chiamate token e rappresentate con altri vettori. Il modello può così collegare «rosso» alla regione giusta.',
 'Come si passa dai vettori al gesto?','In un Transformer l’attenzione pesa informazioni provenienti da altri token. Un modello come OpenVLA rappresenta azioni con token discreti da riconvertire in valori numerici. Altri progetti usano un’uscita continua. Servono sempre unità, ordine, sistema di riferimento e scala coerenti con il robot scelto.'],
 ['Che cosa si può riutilizzare?','Un foundation model viene preaddestrato su dati vari per adattarsi a compiti diversi. Riconoscere il colore aiuta su più robot. Gli angoli di una pinza a due dita e quelli della spalla di R1 hanno invece significati diversi. Servono esempi e una rappresentazione delle azioni adatti al corpo di destinazione.',
 'Dal pretraining al fine-tuning','Nel fine-tuning aggiorni tutti o alcuni parametri con esempi specifici. Per verificare la generalizzazione tieni fuori dal training combinazioni di oggetti, frasi e posizioni. Se il rosso è sempre a sinistra nei dati, un modello può ottenere ottimi risultati ignorando il colore.'],
 ['Dove si collega alla locomozione?','Immagina la richiesta «raggiungi la porta rossa». In un’architettura gerarchica un livello interpreta la scena e individua la meta. Un pianificatore produce velocità locali. Il controller richiama lungo1 per scegliere le correzioni dei giunti. In altri sistemi un VLA genera direttamente azioni di manipolazione.',
 'Quali ingressi riceve davvero R1 qui?','I suoi 83 numeri contengono già il comando di velocità. Le immagini e le parole rimangono fuori dalla rete di cammino. Il gesto qui sotto usa una regola trasparente per studiare la scelta del lato. La soglia è illustrativa e non misura l’affidabilità di un modello reale.']
 ],
 lab:{title:'Stessa frase, scena diversa',why:'I due oggetti occupano lati opposti. Seleziona il colore richiesto e la posizione del rosso. La vista iniziale è alle spalle di R1. Il gesto indica il lato della sfera, senza calcolare una presa.',
 path:['Scena','Istruzione','Lato scelto','Verifica','Spalla'],basis:synthetic+' Scena simbolica a due colori, senza fotocamera o VLA in esecuzione.',
 watch:'Scambia i colori mantenendo la frase. Poi scambia anche la frase. Il braccio torna quello iniziale. Scendi sotto 80% per vedere la regola di astensione.',
 table:[['Rosso','Richiesta','Braccio con confidenza alta'],['Sinistra','Rosso','Sinistro'],['Destra','Rosso','Destro'],['Destra','Blu','Sinistro']],
 detail:[['Prova di controllo','Blocca prima il testo, poi la scena. Se il lato dipende sempre da un solo ingresso, il sistema fallisce almeno una combinazione. Anche superare queste quattro prove lascia aperto il caso di oggetto assente.']],
 checks:[['Chi sceglie il colore nel replay lungo1?','La policy di locomozione non riceve colori.'],['80% è una soglia di OpenVLA?','È una scelta di questo esercizio, indipendente da OpenVLA.']]},
 cards:[8],sources:[['OpenVLA · Modello e dati','https://openvla.github.io/']],code:'indicate',
 quiz:['La richiesta resta «rosso» e gli oggetti si scambiano. Quale informazione serve per cambiare braccio?','Solo il testo','La coppia del gomito','La nuova disposizione visiva',2,'La posizione del colore richiesto è cambiata.']
},
15:{
 title:'Addestrare R1 con MuJoCo, mjlab e Isaac Lab',ask:'Come passi da una prova a migliaia di esperienze verificabili?',color:'#ffad68',
 intro:'Una rete termina due secondi in piedi. Ha imparato a camminare o ha trovato una soluzione per quella partenza? Costruiamo un esperimento che possa distinguere le due ipotesi.',
 topics:[
 ['Dove si definisce il compito?','Il motore fisico integra il movimento e calcola i contatti. Il compito stabilisce quali misure vede la rete, come interpretare le azioni, che cosa premiare e quando ripartire. Un algoritmo come PPO usa le esperienze prodotte da questo ciclo per aggiornare i pesi.',
 'Tre strumenti a confronto','In Kinetica physics/engine.py usa MuJoCo per un robot alla volta. mjlab organizza ambienti paralleli con MuJoCo Warp e una struttura ispirata a Isaac Lab. Isaac Lab offre strumenti per costruire ambienti di robot learning nell’ecosistema Isaac Sim. Trasferire un compito richiede di verificare modello, attuatori, contatti, frequenze e reset anche quando le funzioni hanno nomi simili.'],
 ['Come organizzi un training?','Parti in piano con comandi semplici. Quando il robot resta in piedi e segue la velocità, amplia gradualmente l’intervallo dei comandi. Questo curriculum regola la difficoltà. Variare attrito e perturbazioni fra episodi serve invece a esporre la rete a condizioni diverse.',
 'Quanti dati raccogli?','Con 64 ambienti e 25 decisioni per ambiente raccogli 1.600 transizioni per lotto. A 50 Hz corrispondono a mezzo secondo simulato per ambiente. Se uno cade, conserva il segnale di fine episodio prima di reinizializzarlo. Una scadenza temporale artificiale può richiedere una stima del valore finale diversa da una caduta terminale. Salva configurazione, seed, pesi, normalizzazione e stato dell’ottimizzatore se vuoi riprendere il training.'],
 ['Come valuti una versione congelata?','Conserva una serie di prove escluse dal training. Confronta a parità di condizioni completamento, velocità, altezza minima e deviazione laterale. Ripeti con diversi semi casuali, direzioni e intensità. Riporta anche i fallimenti, perché una media può nasconderli.',
 'Che cosa puoi riprodurre qui?','La tappa 5 esegue il fit dello studente con physics/train.py. Il generatore physics/learning.py ripete i fit con una e tre dimostrazioni e valuta le reti. Il maestro ONNX è già addestrato. Per riaddestrare un actor con PPO occorre un ambiente di training esterno. Il prossimo modulo controlla che gli stessi numeri conservino il loro significato passando a un altro simulatore.']
 ],
 lab:{title:'La prova della spinta laterale',why:'Confronta le tre reti dal secondo 3. Applichiamo 65 N per cinque intervalli da 20 ms. Prima di guardare il grafico decidi come misurerai il recupero.',
 path:['Pesi fissi','Perturbazione','Risposta','Misura'],basis:replay+' Ogni rete ha una prova gemella senza spinta. Le due simulazioni partono dalla stessa posa al tempo zero e coincidono fino al secondo 3.',
 watch:'A 3,10 s la forza è appena cessata. Il corpo può continuare a spostarsi. La distanza verticale tra le due curve mostra quanto la spinta ha cambiato lo spostamento laterale. Lo scarto massimo conserva il valore più grande visto finora anche se R1 recupera.',
 table:[['Parametro','Valore','Significato'],['Forza','65 N','Asse Y del mondo'],['Durata','0,10 s','Cinque decisioni'],['Impulso','6,5 N·s','Forza × durata']],
 detail:[['Come leggi la curva','Sottrai la posizione laterale all’inizio della finestra da ogni y e moltiplica per 100 per ottenere centimetri. Lo scarto massimo usa il valore assoluto della differenza fra le due curve. Se disattivi la spinta, le linee coincidono.']],
 checks:[['64 ambienti significano 64 reti?','Una stessa rete può ricevere 64 osservazioni insieme.'],['Una sola spinta basta a certificare la robustezza?','Descrive un caso. Direzione, fase e condizioni iniziali influenzano il recupero.']]},
 cards:[13,5,2],sources:[['mjlab · Ambienti MuJoCo Warp','https://github.com/mujocolab/mjlab'],['Isaac Lab · Robot learning','https://github.com/isaac-sim/IsaacLab']],code:'batch',
 quiz:['Quante transizioni raccogli con 64 ambienti per 25 decisioni ciascuno?','89','1.600','25',1,'Ogni decisione produce una transizione per ambiente.']
}
}

export function renderLearning(id,ready){
 const m=learning[id],body=document.querySelector('#lessonTopics')
 body.innerHTML=`<p>${m.intro}</p><button class="primary labJump">Vai alla prova 3D ↓</button>`+
 m.topics.map(([title,text,ask,detail],k)=>`<h3>0${k+1} · ${title}</h3><p>${text}</p>
 <details class="topic"><summary>${ask}</summary><p>${detail}</p></details>`).join('')+
 reading(m.cards)+`<details class="topic" id="codeTopic"><summary>Apri il codice ed esegui l’esempio</summary>
 <small>JAVASCRIPT · ESEMPIO INDIPENDENTE</small><pre></pre><button class="outline" id="execute">Esegui esempio</button><pre id="result" hidden></pre></details>`
 const code=body.querySelector('#codeTopic')
 const snippet=source.split('// example').find(s=>s.includes('function '+m.code+'(')).trim().replace('export ','')
 code.querySelector('pre').textContent=snippet+'\nconsole.log('+m.code+'())'
 code.querySelector('button').onclick=()=>{
  const output=code.querySelector('#result')
  output.hidden=false
  output.textContent=JSON.stringify(examples[m.code](),null,2)
 }
 if(id===10){
  const example=document.createElement('section')
  example.className='controllerReading'
  body.querySelector('.reading').before(example)
  followNeuron(example)
 }
 if(id===22){
  code.insertAdjacentHTML('beforeend','<details><summary>PyTorch · physics/mini_ppo.py completo</summary><pre></pre></details>')
  code.querySelector('details pre').textContent=mini
 }
 if(id===12){
  code.insertAdjacentHTML('beforeend','<details><summary>Python · physics/train.py completo</summary><pre></pre></details>')
  code.querySelector('details pre').textContent=train
 }
 if(id===12||id===15)body.insertAdjacentHTML('beforeend','<button class="on" data-page="tappa-5">Tappa 5 · Addestra lo studente →</button>')
 body.querySelector('.labJump').onclick=()=>{
  const heading=body.querySelector('.labSeries > h3,.inlineLab > h3')
  heading.tabIndex=-1
  heading.scrollIntoView({block:'start'})
  heading.focus({preventScroll:true})
 }
 if(engineering[id])return labSeries(body,id,ready,m.lab,advancedModels[id])
 return attachLab(id,ready,{after:id===11?2:1,...m.lab},advancedModels[id]??models[id])
}
