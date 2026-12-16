import {moduleCode} from './mission.js'
const mit='https://underactuated.mit.edu/'
const control=['MIT · Regolatore quadratico lineare',mit+'lqr.html']
const ik=['Modern Robotics · Cinematica inversa','https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-1-of-2/']
export const advanced={
16:{
 title:'Stima dello stato e filtro di Kalman',ask:'Perché due R1 partiti insieme si separano?',color:'#65dcff',
 intro:'MuJoCo conosce la posizione del bacino. Immagina di nascondere questa coordinata al controller e di fornirgli un tachimetro leggermente impreciso. Dopo due secondi, dove crede di essere? Il robot bianco mostra la simulazione. La sua copia azzurra mostra la stima.',
 topics:[
 ['Da una velocità a una posizione','Ogni 20 ms moltiplica la velocità misurata per 0,02 s e aggiungi lo spostamento alla posizione precedente. Questo modo di ricostruire il percorso si chiama odometria. Se la velocità è sempre sovrastimata di 18 cm/s, ogni aggiornamento aggiunge 3,6 mm di troppo. Dopo 100 aggiornamenti hai accumulato 36 cm.',
 'Rumore, bias e deriva','Il rumore cambia da una lettura all’altra. Il bias sposta in media le misure nella stessa direzione. La deriva è l’errore che si accumula integrandole. Qui generiamo la velocità media dall’incremento di X del bacino in MuJoCo, poi aggiungiamo bias e rumore. È un sensore sintetico. Una IMU misura accelerazioni specifiche e velocità angolari, non direttamente questa velocità.'],
 ['Quando arriva una seconda misura','Immagina che una camera legga periodicamente un riferimento fisso. Prevedi di essere a 22 cm, la camera ti colloca a 18 cm. L’innovazione è la sorpresa firmata, 18 − 22 = −4 cm. Il guadagno K decide quale frazione applicare. Con K = 0,5 torni a 20 cm.',
 'Quanto fidarsi di ciascuna fonte?','Il filtro di Kalman scalare rappresenta l’incertezza con una varianza P in m². Dopo la previsione aggiungiamo Q. Con una misura indipendente di varianza R usiamo K = P/(P + R), x ← x + K(z − x), P ← (1 − K)P. Con σ della previsione di 3 cm e σ della camera di 2 cm ottieni K = 9/13 e x ≈ 19,23 cm. Esegui il codice a fondo pagina per ritrovare il risultato in metri.'],
 ['Che cosa resta da stimare su R1?','La copia usa orientamento, altezza e giunti del riferimento. Solo X è stimata. Un sistema completo combina assetto, velocità, posizione e bias. Se assumi che un piede in appoggio resti fermo, gli encoder aiutano a risalire al moto del bacino. Se il piede scivola quella misura diventa inaffidabile.',
 'Filtro complementare, EKF e odometria visiva','Un filtro complementare può integrare il giroscopio per seguire rotazioni rapide e correggere lentamente l’inclinazione mediante la gravità in condizioni quasi statiche. Un EKF linearizza modelli non lineari con Jacobiani attorno alla stima attuale. L’odometria visivo-inerziale combina immagini e IMU. Se costruisci anche una mappa mentre ti localizzi entri nel problema SLAM.']
 ],
 lab:{title:'MuJoCo e stima sovrapposti',why:'Azzera il rumore di velocità, scegli solo odometria e porta il tempo a 5 s. Poi attiva Kalman senza spostare il tempo. Ruota la scena per distinguere i due corpi.',
 path:['Velocità','Previsione','Misura di X','Correzione'],basis:'Traccia lungo1 tra 3 e 5 s. Coordinate relative alla partenza del segmento. La camera segue il bacino bianco. L’azzurro è traslato dell’errore in metri, senza amplificazione. Sensori simulati con rumore ripetibile.',
 watch:'Quando le due curve coincidono vedi solo quella arancione. Con Kalman avanza di un ciclo alla volta intorno a una misura. La stima cambia di colpo e poi torna a derivare. Kalman 1D corregge X. Passa a «Kalman con stima del bias» e osserva anche quanto errore di velocità ha ricostruito.',
 table:[['Quantità','Nella prova','Significato'],['Δt','0,02 s','Tempo fra previsioni'],['Q','(σᵥ Δt)² + (0,003 m)²','Incertezza aggiunta a ogni passo'],['R','(0,02 m)²','Varianza della misura esterna'],['P iniziale','0','Partenza esatta per ipotesi']],
 detail:[['Perché rimane uno scarto','Una velocità sistematicamente errata viola l’ipotesi di errore a media nulla del modello. Nella quarta modalità stimiamo anche il bias b, inizialmente zero con deviazione standard 20 cm/s. A ogni passo sottraiamo b dalla velocità prima di integrare. Una serie di misure sistematicamente dietro la previsione suggerisce che il tachimetro sovrastimi la velocità. La covarianza tra posizione e bias permette di correggerli insieme. Azzerare il rumore del tachimetro lascia attivo il rumore della misura esterna.']],
 checks:[['Bias e rumore nulli, solo odometria. Cosa accade?','I corpi coincidono fino alla precisione numerica.'],['Kalman migliora ogni singolo istante?','Una singola misura rumorosa può peggiorare la stima. Confronta gli errori su più istanti e più prove.']]},
 cards:[3],sources:[['MIT · State estimation',mit+'state_estimation.html']],code:'kalman',
 quiz:['Il tachimetro aggiunge 10 cm/s per due secondi. Senza rumore né correzioni quanto accumuli?','10 cm','20 cm','2 cm',1,'Ogni campione aggiunge 0,2 cm per cento intervalli.']
},
17:{
 title:'Coordinate, Jacobiano e cinematica inversa',ask:'Come sposti il polso di 5 cm senza scegliere prima gli angoli?',color:'#af94ff',
 intro:'Muovi il bersaglio arancione davanti al polso sinistro. Per raggiungerlo devi trasformare una richiesta in centimetri in tre rotazioni articolari. Prima di calcolare gli angoli stabilisci rispetto a chi stai misurando.',
 topics:[
 ['Avanti rispetto a quale asse?','Qui il bacino è fisso. X punta in avanti, Y a sinistra e Z in alto. Se R1 ruota di 90° attorno a Z, 20 cm lungo la sua X diventano 20 cm lungo la Y del mondo. La cinematica diretta ripete rotazioni e traslazioni dalla base al polso.',
 'Dalla matrice al quaternione','La rotazione R appartiene a SO(3) quando RᵀR = I e det R = 1. Trasformi un punto con p_mondo = R p_locale + t. Per una direzione ometti t. La matrice omogenea di SE(3) raccoglie R e t sopra la riga [0,0,0,1]. Le trasformazioni si compongono con prodotti ordinati. Un quaternione unitario rappresenta la rotazione con quattro numeri. MuJoCo qui usa w,x,y,z e Three.js riceve x,y,z,w.'],
 ['Quale giunto ti avvicina?','Muovi un asse di un piccolissimo angolo, misura lo spostamento del polso e dividi per l’angolo. Hai costruito una colonna del Jacobiano. Ripeti per ogni asse. La matrice J permette di prevedere lo spostamento locale Δp ≈ J Δq. Per andare nella direzione opposta cerchiamo Δq che riduca il residuo fra bersaglio e posizione.',
 'Calcolo effettivo','La prova usa differenze finite di 0,00001 rad sulla catena di R1.urdf. Risolve (JᵀJ + λ²I)Δq = Jᵀe, dove e è il vettore bersaglio meno polso. Il passo è il 17% della soluzione, limitato a 0,04 rad per asse. Ricalcoliamo J dopo ogni passo.'],
 ['Perché il polso può fermarsi prima?','Con il braccio disteso alcune rotazioni producono spostamenti quasi paralleli. La richiesta lungo una direzione difficile può generare angoli enormi. Lo smorzamento contiene gli aggiornamenti. Aumentarlo rallenta anche la convergenza.',
 'Singolarità o limite?','Una singolarità è perdita di rango del Jacobiano. Un fine corsa limita uno specifico giunto. Un punto irraggiungibile rimane fuori dalle pose possibili anche con più iterazioni. Un residuo grande da solo non distingue questi casi.']
 ],
 lab:{title:'Trascina il bersaglio del polso',why:'Trascina la sfera arancione sul piano XZ oppure usa i cursori. Ruota la vista trascinando lo sfondo. Riproduci la convergenza da zero e confronta +5 con +28 cm.',
 path:['Bersaglio','Residuo','Jacobiano','Nuovi angoli'],basis:'Cinematica del polso dalla geometria URDF. Ogni fotogramma rappresenta un’iterazione, il tempo è illustrativo. Nessuna dinamica o verifica di collisione.',
 watch:'Il grafico segue X. Controlla anche il residuo tridimensionale. Una coincidenza in proiezione può nascondere errori laterali o verticali.',
 table:[['Asse','Variabile','Ruolo'],['Spalla pitch','a','Rotazione attorno a Y locale'],['Gomito','b','Flessione'],['Spalla roll','c','Rotazione attorno a X locale']],
 detail:[['Perché tre assi','Cerchiamo la posizione di un punto nello spazio. Per imporre anche l’orientamento della mano servono ulteriori vincoli e sufficiente mobilità.']],
 checks:[['Quando conviene ricalcolare J?','Dopo ogni passo, perché gli assi si spostano con il braccio.'],['Dieci centimetri sono dieci gradi?','Il fattore di conversione locale dipende dalla posa e dalla geometria.']]},
 cards:[7],sources:[ik],code:'rotate',quiz:['Cosa rappresenta una colonna di J qui?','Spostamento locale del polso per radiante di un asse','Una coppia','La massa',0,'Le altre coordinate articolari restano ferme durante la variazione.']
},
18:{
 title:'Dinamica, PID e interazione',ask:'Perché un gomito carico rimane sotto il bersaglio?',color:'#ffad68',
 intro:'Conosci l’angolo richiesto. Ora appendi una massa idealizzata all’avambraccio. Per rimanere fermo il motore deve bilanciare la gravità anche quando la velocità è zero.',
 topics:[
 ['Dal bersaglio al movimento','La coppia netta divisa per l’inerzia produce accelerazione angolare. Integra l’accelerazione per aggiornare la velocità e poi la posizione. Spostare un carico lontano dall’asse aumenta sia il momento del peso sia l’inerzia. Un identico comando può produrre movimenti diversi.',
 'Dal singolo asse al corpo','In un modello articolato M(q)q̈ + C(q,q̇)q̇ + g(q) = τ + JᵀF. M accoppia le accelerazioni dei giunti. Il secondo termine raccoglie effetti della velocità, g la gravità. Jᵀ converte una forza esterna in coppie equivalenti. Qui isoliamo un asse e misuriamo q dalla verticale verso il basso.'],
 ['Da dove viene l’errore residuo?','Il PD produce coppia proporzionale all’errore e frena il moto. Se il carico richiede una coppia costante, serve uno scarto per generarla. Il PID accumula nel tempo lo scarto residuo. Anche con errore istantaneo quasi nullo l’integrale può sostenere il peso.',
 'Se l’attuatore satura','Se la coppia disponibile è già al limite, l’integrale può continuare a crescere e provocare una risposta eccessiva quando il limite cessa. Qui limitiamo l’accumulatore a ±0,3 rad·s. È una forma semplice di anti-windup.'],
 ['Che cosa fa un braccio cedevole?','Un controllo di impedenza specifica come reagire a una deviazione di posizione e velocità tramite una forza o coppia. Nell’ammettenza una forza misurata modifica invece il riferimento di movimento. Nel grafico verde vedi quel riferimento spostarsi durante il disturbo.',
 'Una seconda dinamica','In modalità ammettenza calcoliamo un riferimento virtuale con inerzia 0,12, smorzamento 1,6 e rigidezza 6 in unità rotazionali SI. Il PD segue questo riferimento. La coppia esterna agisce anche sull’asse fisico simulato.']
 ],
 lab:{title:'Un carico e una spinta',why:'A 2 s confronta PD e PID con carico 0,6 kg. Poi scegli ammettenza e torna a 0,94 s. Cosa cambia nella curva verde?',
 path:['Errore','Coppia','Accelerazione','Posa'],basis:'Modello numerico di un asse con parametri didattici. Sottopassi da 2 ms. Il carico non è una specifica del motore R1.',
 watch:'Il disturbo vale −1 N·m da 0,80 a 1,10 s. A carico nullo puoi isolare l’effetto dell’impulso. Confronta anche il massimo superamento della richiesta.',
 table:[['Termine','Calcolo','Unità'],['Inerzia','0,065 + m × 0,18²','kg·m²'],['Gravità','m × 9,81 × 0,18 × sin(q)','N·m'],['Coppia attiva','Limitata a ±6','N·m']],
 detail:[['Guadagni','Con errore di 0,1 rad e Kp = 12 il contributo proporzionale è 1,2 N·m. La parte derivativa sottrae 1,25 volte la velocità.']],
 checks:[['Velocità nulla significa coppia nulla?','Il peso può richiedere coppia statica.'],['Perché cambia la curva verde?','L’ammettenza trasforma il disturbo in movimento richiesto.']]},
 cards:[1],sources:[control],code:'pid',quiz:['Quale termine ricorda gli errori dei cicli precedenti?','P','D','I',2,'L’integrale accumula errore per tempo.']
},
19:{
 title:'Equilibrio e controllo del corpo intero',ask:'Basta tenere il centro di massa fra i piedi?',color:'#baff59',
 intro:'Immagina di frenare bruscamente senza spostare i piedi. Il peso si distribuisce diversamente ancora prima che il busto si sia mosso molto. Per capire l’equilibrio dinamico serve anche l’accelerazione.',
 topics:[
 ['Dove deve agire il terreno?','In appoggio piano la regione di sostegno è delimitata dai contatti. Nel nostro modello laterale riduciamo tutto a una fascia larga 20 cm. Il punto azzurro rappresenta la massa concentrata. Quello arancione indica lo ZMP richiesto, il punto del piano in cui si annulla il momento ribaltante orizzontale risultante.',
 'Da dove arriva la formula','Con altezza h costante e variazione del momento angolare trascurabile, y_ZMP = y − h aᵧ/g. Se y = 0, h = 0,75 m e aᵧ = 0,8 m/s², serve uno spostamento di circa −6,1 cm. Fuori dalla fascia la traiettoria richiede un appoggio incompatibile con queste ipotesi.'],
 ['Come si sceglie una correzione?','LQR parte da un modello lineare dello stato, per esempio posizione e velocità laterali. Bilancia errore e sforzo mediante un costo quadratico. MPC ripete una previsione su un orizzonte finito, può includere vincoli espliciti, applica il primo comando e ricalcola alla misura seguente.',
 'Aggiornare la previsione','Con 20 stati futuri distanti 20 ms guardi avanti di 0,4 s. Se l’appoggio cambierà fra 0,3 s il modello dovrebbe includerlo. Aumentare l’orizzonte aumenta il lavoro necessario per calcolare la prossima risposta.'],
 ['Come coordini braccia, bacino e piedi?','Se sposti un braccio cambia la distribuzione della massa. Un Whole-Body Controller può cercare insieme accelerazioni, coppie e forze di contatto, imponendo che un piede resti fermo e assegnando priorità diverse a busto e mano.',
 'Vincoli e obiettivi','La dinamica deve essere compatibile con le forze, il terreno può spingere e l’attrito limita lo scorrimento. Se raggiungere un punto richiedesse di perdere l’appoggio puoi accettare un errore della mano o pianificare un passo. La prova visualizza il requisito, senza risolvere un WBC.']
 ],
 lab:{title:'Quando il punto arancione esce dalla base',why:'A tempo zero aumenta l’accelerazione da 0,3 a 0,9 m/s². Poi abbassa il centro di massa teorico e confronta il margine.',
 path:['Traiettoria','Accelerazione','ZMP richiesto','Margine'],basis:'Pendolo inverso lineare laterale. Indicatori spostati in avanti per leggibilità. La posa del busto è illustrativa. Il centro di massa è quello del modello ridotto.',
 watch:'Con ampiezza 0,75 m/s² il centro resta entro 7,6 cm dal centro della base, mentre lo ZMP può superare il limite. Un margine negativo indica che devi rivedere il piano.',
 table:[['Variabile','Formula','Unità'],['Accelerazione','A cos(πt)','m/s²'],['Posizione','−a/π²','m'],['Margine','0,10 − |ZMP|','m']],
 detail:[['Perché il segno meno','La derivata seconda del coseno cambia il segno e moltiplica per π². La posizione scelta genera esattamente l’accelerazione disegnata.']],
 checks:[['A velocità costante?','Con accelerazione nulla i due punti si allineano lateralmente.'],['ZMP interno garantisce ogni vincolo?','Restano da verificare attrito, attuatori e dinamica completa.']]},
 cards:[2],sources:[['MIT · Locomozione',mit+'humanoids.html'],control,['MIT · Ottimizzazione',mit+'trajopt.html']],code:'support',quiz:['Con posizione invariata quale dato sposta lo ZMP nel modello?','Colore del terreno','Accelerazione laterale','Numero di neuroni',1,'Compare nel termine h aᵧ/g.']
},
20:{
 title:'Localizzazione, SLAM e navigazione',ask:'Come si raggiunge una meta se il corridoio è bloccato?',color:'#65dcff',
 intro:'Hai imparato a stimare uno spostamento. Adesso vuoi arrivare a una porta dietro un ostacolo. Ti servono una mappa, una posa nella mappa e una regola per scegliere dove passare.',
 topics:[
 ['Dove sono nella stanza?','L’odometria concatena spostamenti locali. Una mappa offre riferimenti per correggere la deriva. Nel problema SLAM stimi contemporaneamente la traiettoria e la mappa. Riconoscere un luogo già visitato può correggere anche le pose precedenti. Questo vincolo è una chiusura di anello.',
 'Tre riferimenti da tenere distinti','In ROS 2 una convenzione diffusa distingue map, odom e base_link. La posa locale in odom deve restare continua per il controllo. Una correzione globale può cambiare la trasformazione fra map e odom. Nella scena conosciamo già la cella di R1.'],
 ['Come sceglie A*?','Tratta le celle libere come nodi. Ogni spostamento orizzontale o verticale costa uno. A* espande prima un candidato con valore minimo g + h. g è il costo già percorso. h stima quanto manca. Per arrivare a (4,0) da (1,1) servono almeno quattro mosse.',
 'Perché la stima funziona','La distanza di Manhattan |4 − x| + |y| ignora gli ostacoli e non sovrastima il costo in questa griglia. Con movimenti diagonali economici dovresti cambiare euristica. RRT esplora invece uno spazio continuo estendendo un albero verso campioni casuali, utile anche con molti giunti.'],
 ['Come trasformi celle in comandi?','Un pianificatore globale propone una strada. Il controllore locale sceglie velocità compatibili con ostacoli, ingombro e capacità di frenata. La policy di locomozione riceve queste velocità. In Nav2 puoi riconoscere ruoli distinti per planner, controller e mappe dei costi.',
 'Se si chiude un passaggio','La prova ricalcola da capo la strada alla modifica del corridoio. In un sistema online useresti la posa corrente, misure aggiornate e una mappa degli ostacoli ampliati per l’ingombro del corpo.']
 ],
 lab:{title:'Aggira la barriera con A*',why:'Segui i punti verdi. Blocca il passaggio a sinistra e poi quello a destra. Osserva la seconda coordinata del percorso.',
 path:['Mappa','Celle libere','A*','Percorso'],basis:'A* eseguito nel browser su 5 × 3 celle. R1 è un indicatore di posa interpolato. Il tempo è illustrativo, senza SLAM, fisica o locomozione attivi.',
 watch:'Il tragitto diretto costerebbe quattro. La deviazione richiede sei mosse, anche quando cambi lato. Un costo uguale può corrispondere a percorsi diversi.',
 table:[['Simbolo','Esempio','Valore'],['g','Da (0,0) a (1,1)','2'],['h','Da (1,1) a (4,0)','4'],['f','g + h','6']],
 detail:[['Cosa viene escluso','Verifichiamo le celle occupate per un punto. Il robot può sporgere oltre la cella. Un percorso per il centro da solo non certifica la distanza delle mani dalla parete.']],
 checks:[['La policy vede la griglia?','Nel nostro schema riceve comandi locali.'],['Perché due mosse in più?','Bisogna lasciare la corsia centrale e poi rientrare.']]},
 cards:[8],sources:[['Nav2 · Concetti','https://docs.nav2.org/jazzy/getting_started/navigation_concepts/state_estimation/'],['MIT · Stima',mit+'state_estimation.html']],code:'priority',quiz:['Chi stabilisce quali celle attraversare nella prova?','A*','Il filtro di Kalman','Il PD',0,'La ricerca sceglie la strada sulla mappa nota.']
},
21:{
 title:'Manipolazione e presa',ask:'Arrivare vicino a un oggetto basta per sollevarlo?',color:'#ffa466',
 intro:'La camera rileva un oggetto. Per usare il braccio devi passare dai pixel a un punto metrico, scegliere da che lato avvicinarti e verificare se la presa riesce.',
 topics:[
 ['Dalla camera al robot','Per una camera calibrata, con profondità Z lungo l’asse ottico e coordinata orizzontale u, calcoli X = (u − cₓ)Z/fₓ. Con scarto 40 pixel, focale 400 pixel e Z = 0,6 m ottieni 6 cm. Un rettangolo YOLO da solo lascia indeterminata la profondità.',
 'Trasforma il punto','Calcola allo stesso modo Y e trasforma il punto dalla camera alla base con rotazione e traslazione calibrate. Se la camera è solidale alla testa usa la posa della testa al tempo dello scatto.'],
 ['Avvicinarsi, chiudere e sollevare','Scegli una posa di pre-presa libera, avvicinati mantenendo un orientamento compatibile con le superfici, poi chiudi la pinza. Qui riduciamo la chiusura a un test sulla distanza del polso a 1,30 s. Se sei abbastanza vicino la sfera segue il polso.',
 'Quanto vale il residuo?','Calcoliamo la radice della somma degli scarti al quadrato in X, Y e Z. Il criterio usa la distanza spaziale. Anche se ciascuna coordinata sbaglia meno di 15 mm, la norma può superare 15 mm.'],
 ['Che cosa manca per una presa reale?','Servono geometria della mano, superfici di contatto, attrito, peso e verifica dello scorrimento. Una presa deve bilanciare forze e momenti esterni. Sollevare un carico cambia anche le coppie articolari e l’equilibrio del corpo.',
 'Come separare gli errori','Registra separatamente errore di localizzazione, distanza alla chiusura e altezza raggiunta dopo il sollevamento. Se il polso raggiunge il punto sbagliato controlla la trasformazione camera-base prima di cambiare i guadagni.']
 ],
 lab:{title:'Prova una presa virtuale',why:'Riporta il tempo a zero e avvia. A 1,30 s verifica la distanza. Ripeti con l’oggetto 30 cm più avanti.',
 path:['Posizione nota','IK','Test di vicinanza','Sollevamento'],basis:'Stessa cinematica del modulo '+moduleCode(17)+'. Sfera agganciata per regola geometrica se il centro dista meno di 1,5 cm. Nessuna pinza, visione o forza di contatto simulata.',
 watch:'Se la sfera rimane ferma durante la salita, controlla il residuo a 1,30 s. La verifica avviene una sola volta.',
 table:[['Istante','Verifica','Conseguenza'],['0 s','Posa iniziale','Inizio avvicinamento'],['1,30 s','Distanza < 15 mm','Aggancio virtuale'],['2 s','Quota finale','Esito sollevamento']],
 detail:[['Aggancio ideale','Quando il criterio è soddisfatto il centro della sfera viene portato sul polso. Il piccolo salto possibile è dovuto a questa semplificazione.']],
 checks:[['Cosa accade a 15 mm esatti?','La soglia è stretta, quindi manca l’aggancio.'],['Una sfera che sale prova la tenuta?','La tenuta è imposta dalla regola. Sarebbe da verificare con contatti fisici.']]},
 cards:[8],sources:[ik,['MIT · Pick and place','https://manipulation.mit.edu/pick.html']],code:'grasp',quiz:['Cosa dimostra l’aggancio in questa prova?','Attrito sufficiente','Stabilità con il carico','Distanza sotto soglia alla verifica',2,'La forza di presa resta da modellare.']
},
22:{
 title:'PPO da zero con PyTorch',ask:'Come cambiano le scelte del gomito durante il training?',color:'#bdff50',
 intro:'Prima la risposta corretta era fornita da un maestro. Qui il gomito riceve un costo per ogni istante lontano dalla meta. Vediamo se impara in quale direzione muoversi e quando fermarsi.',
 topics:[
 ['Il più piccolo ambiente utile','L’osservazione è obiettivo meno angolo. Partiamo da 0,70 rad. A ogni decisione possiamo sottrarre 0,04 rad, restare fermi o aggiungere 0,04 rad. Dopo la scelta riceviamo il negativo dello scarto quadratico. Per un obiettivo di 1,10 rad, salire a 0,74 vale −0,1296 contro −0,16 restando fermi.',
 'Da valori a probabilità','L’actor calcola tre punteggi. Categorical li trasforma in probabilità da cui estrarre una scelta durante il training. Il critic produce un singolo valore atteso. Entrambe le reti hanno uno strato nascosto con 16 neuroni e attivazione tanh.'],
 ['Che cos’è un lotto di esperienza?','Immagina di far provare lo stesso esercizio a 128 copie virtuali del gomito. Ognuna parte da 0,70 rad e riceve un bersaglio estratto fra 0,30 e 1,10 rad. Una prova completa si chiama episodio e dura 20 decisioni. Per ogni decisione registriamo cosa vedeva la rete, quale azione ha scelto e quale premio ha ottenuto. Le 128 × 20 = 2.560 esperienze raccolte insieme formano un lotto.',
 'Perché servono tante prove?','Durante il training si estrae una delle tre azioni secondo le probabilità della rete. Due copie con lo stesso bersaglio possono quindi provare mosse diverse. Questo permette di confrontare le conseguenze di scelte diverse anche partendo dallo stesso errore.'],
 ['Come fa un lotto a cambiare il movimento?','Il critic è la rete che stima quanto premio ci aspettiamo da una posizione. Se una scelta porta a risultati migliori del previsto, PPO tende a renderla più probabile in situazioni simili. Se va peggio, tende a scoraggiarla. Il programma modifica quattro volte i pesi delle reti usando lo stesso lotto, poi raccoglie nuove prove con la rete aggiornata. Dopo 8 lotti ha osservato 20.480 decisioni e fatto 32 aggiornamenti. Il gomito di prova ha sempre e soltanto 20 mosse.',
 'Come si misura il vantaggio?','Per ogni scelta sommiamo il premio immediato e quelli successivi, dando a ciascuno il 98% del peso del precedente. Sottraiamo la previsione del critic e normalizziamo questi scarti sul lotto. Il risultato, detto vantaggio, rimane fisso per i quattro aggiornamenti.'],
 ['Perché conservare anche la probabilità della mossa?','Se la vecchia rete sceglieva di aumentare l’angolo con probabilità 30% e la nuova lo fa al 39%, il rapporto vale 1,30. Quando il vantaggio è positivo, qui PPO smette di premiare la crescita del rapporto oltre 1,20. È un limite all’incentivo, non una garanzia sulla probabilità finale.',
 'Apri update() nel codice','Il rapporto exp(log nuova − log vecchia) entra nel minimo di PPO-Clip. Il critic riduce l’errore quadratico rispetto ai ritorni. Sottrarre un piccolo termine di entropia dalla loss favorisce esplorazione. backward() calcola i gradienti e Adam aggiorna le due reti. Qui usiamo ritorni completi, senza GAE.'],
 ['Come controlli i progressi?','Confronta le cinque versioni salvate sullo stesso obiettivo. In valutazione scegliamo l’azione più probabile. Prima del training l’actor può andare nella direzione sbagliata. Dopo 20 lotti raggiunge entrambe le mete di prova in questa esecuzione.',
 'Ripeti il training in locale','Dalla radice di Kinetica esegui uv run --no-project --with torch python -m physics.mini_ppo. Lo script usa CPU e seme 7 e rigenera ppo-traces.json. Con npm run offline incorpori i risultati. Le due mete appartengono all’intervallo di training. Per verificare la generalizzazione cambia anche posa iniziale e distribuzione dei bersagli.']
 ],
 lab:{title:'Il gomito impara anche a fermarsi?',why:'Un lotto raccoglie 128 prove da 20 mosse ciascuna. Scegli una versione della rete salvata dopo quel numero di lotti. A ogni cambio rivedi lo stesso istante della prova con pesi diversi. Il cursore del tempo invece segue le 20 mosse di una sola versione.',
 path:['Errore','Rete','Mossa più probabile','Nuovo angolo'],basis:'Prove registrate da physics/mini_ppo.py. Il selettore carica i risultati già calcolati. Ogni mossa dura 100 ms nella visualizzazione e il modello interpola tra le pose. Il peso w₀ è uno dei parametri del primo strato.',
 watch:'Con obiettivo 1,10 rad guarda la prima mossa a 0 s. Senza training prevale la diminuzione (36,7%), dopo 2 lotti prevale lo stare fermi (36,0%), dopo 8 prevale l’aumento (47,3%). Basta superare le altre due probabilità per vincere. Ora confronta 20 e 40 lotti fra 1,00 e 1,10 s. Entrambe le versioni toccano la meta e poi la superano. L’ultima posizione da sola può trarre in inganno.',
 table:[['Unità','Calcolo','Totale'],['Lotto','128 × 20','2.560 transizioni'],['Training','40 lotti','102.400 transizioni'],['Adam','4 passi × 40','160 aggiornamenti']],
 detail:[['Perché osservare un solo peso non basta','Più combinazioni di pesi possono produrre comportamenti simili. Confronta la distribuzione di scelta a parità di osservazione, poi l’intero episodio.']],
 checks:[['Dove sono le etichette del maestro?','Il segnale proviene dal premio.'],['La rete viene riaddestrata muovendo il selettore?','Il selettore confronta valutazioni salvate. Lo script Python ripete il training.']]},
 cards:[12],sources:[['Spinning Up · PPO','https://spinningup.openai.com/en/latest/algorithms/ppo.html']],code:'reward',quiz:['Perché conservare la vecchia log-probabilità?','Misura i radianti','Serve per il rapporto di PPO','Definisce il premio',1,'Confrontiamo la stessa scelta sotto la policy proposta e quella che ha raccolto il lotto.']
},
23:{
 title:'Deployment e freschezza dei dati',ask:'Perché un controller veloce può inseguire dati vecchi?',color:'#bb9aff',
 intro:'Il processo riceve uno stato ogni 20 ms ma impiega 35 ms per una decisione. Dopo un secondo quanto è vecchio il campione dietro l’ultimo risultato disponibile?',
 topics:[
 ['Il primo ritardo','Al tempo zero parte il primo calcolo. A 20 ms arriva un secondo campione mentre il primo è ancora in lavorazione. A 35 ms inizia il secondo calcolo. In quel momento il suo ingresso ha già 15 ms di vita.',
 'Capacità e domanda','Con un solo esecutore seriale 35 ms consentono circa 28,6 inferenze al secondo. A 50 arrivi al secondo la coda cresce se conservi tutte le richieste.'],
 ['Quali dati conservi?','Una coda FIFO mantiene l’ordine. Una politica che conserva solo l’ultimo campione sostituisce le richieste ancora in attesa. Riduce l’età degli ingressi, sacrificando campioni. In entrambe le prove la durata del calcolo è identica.',
 'Cosa cambia con una rete ricorrente?','Una rete con memoria o una policy addestrata a intervalli regolari può dipendere dalla continuità temporale. Saltare stati richiede una verifica del comportamento. Misura l’intervallo fra azioni e l’età delle osservazioni separatamente.'],
 ['Dal PC alla Jetson','In entrambi i casi il controller prepara gli ingressi e chiama il modello. Sul PC esterno conta anche il trasporto. A bordo cambiano carico e disponibilità di calcolo. Per confrontarli registra tempi di acquisizione, ricezione, inizio e fine inferenza e applicazione del comando.',
 'Un piano di verifica','Usa un orologio monotono per intervalli sullo stesso sistema. Fra macchine diverse controlla la sincronizzazione prima di sottrarre timestamp. Su più episodi confronta mediana, p99, massimo e scadenze mancate. Ripeti anche sotto carico.']
 ],
 lab:{title:'Due code, lo stesso tempo di calcolo',why:'A 1 s mantieni 35 ms e passa da FIFO al campione più recente. Leggi il timestamp usato prima di osservare il gomito.',
 path:['Campione','Coda','Calcolo','Risultato'],basis:'Simulazione temporale deterministica. Il gomito indica il valore disponibile di un segnale periodico. Nessuna misura di prestazioni di Jetson, PC o DDS.',
 watch:'Con FIFO il segnale può coincidere per caso con quello attuale. Solo il timestamp ti permette di distinguere una risposta fresca da un dato di un altro periodo.',
 table:[['A 1 s','FIFO','Più recente'],['Ultimo risultato','980 ms','980 ms'],['Campione usato','540 ms','940 ms'],['Età','460 ms','60 ms']],
 detail:[['Ricostruisci l’ultimo risultato','28 calcoli completi × 35 ms = 980 ms. Il ventottesimo era partito a 945 ms. In FIFO ha letto il campione di indice 27. Con sostituzione ha letto l’ultimo arrivato prima di partire.']],
 checks:[['Se il calcolo scende a 10 ms?','Il calcolo termina prima dell’arrivo successivo e le due strategie coincidono ai tick.'],['Il test indica quanto è veloce la tua Jetson?','La durata è imposta da te. Per il dato reale occorre una misurazione.']]},
 cards:[6,14],sources:[['Fast DDS · QoS','https://fast-dds.docs.eprosima.com/en/latest/fastdds/dds_layer/core/policy/standardQosPolicies.html']],code:'age',quiz:['A 1 s usi il campione di 940 ms. Qual è la sua età?','60 ms','35 ms','940 ms',0,'Sottrai il tempo di acquisizione dall’istante di utilizzo.']
}
}
