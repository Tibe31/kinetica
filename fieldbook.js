// Misure di riferimento riproducibili con python -m physics.walkthrough.
export const topics=[
{
 title:'Gravità e contatto',short:'Partiamo da R1 con le ginocchia leggermente piegate. MuJoCo calcola come si muove il corpo sotto l’effetto della gravità. Lascia i motori spenti e osserva l’altezza del bacino e la forza che il pavimento esercita sui piedi.',
 intuition:'Immagina di lasciare andare un robot sospeso due millimetri sopra il pavimento. Le ginocchia sono già leggermente piegate. Prima del contatto il robot accelera verso il basso. Quando i piedi toccano terra la spinta del pavimento cambia il moto, ma le ginocchia possono ancora cedere.',
 detail:'Per descrivere il corpo devi sapere dove si trova e quanto velocemente si muove. In MuJoCo qpos raccoglie la posa, qvel le velocità. Il bacino è libero di traslare e ruotare. I primi sette numeri di qpos sono tre coordinate e quattro componenti di un quaternione, una rappresentazione dell’orientamento. Le sue velocità sono sei. Aggiungendo i 24 giunti si ottengono 31 valori di posa e 30 di velocità.',
 math:'Per i primi millimetri possiamo trascurare l’aria e partire da fermi. La caduta vale g × t² / 2. Per scendere di 0,002 m a 9,81 m/s² servono circa 0,020 s. Dopo il contatto intervengono le reazioni del terreno. Applicare la stessa formula fino alla fine farebbe attraversare il pavimento al robot.',
 measure:'Dopo un secondo a motori spenti la quota del bacino è 0,223 m. A gravità zero resta a circa 0,736 m. Le altre impostazioni sono uguali. La quota iniziale è quella del bacino, non l’altezza complessiva del robot.',
 experiment:'Prima di modificare la gravità, prevedi che cosa segneranno i due carichi a gravità zero. Prova con g = 0 e poi con 9,81. Scorri i primi 100 ms. I dati sono mostrati ogni 20 ms, quindi un impatto breve può cadere fra due campioni.',
 check:'Se entrambi i piedi indicano 0 N dopo una caduta, il robot sta volando?',
 solution:'Potrebbe essere appoggiato sul fianco. La lettura somma solo le forze normali dei contatti fra i piedi e il piano. I contatti di busto e braccia partecipano alla fisica, ma restano fuori dai due indicatori.',
 file:'engine',anchor:'mj.mj_contactForce',guide:'Cerca geom_bodyid per capire quali corpi si toccano. Per ogni contatto selezionato, force[0] è la componente normale. La somma alimenta il numero in newton. Il centro dei contatti è una media pesata dalle stesse forze.',
 link:'Unitree R1 - Guida Introduttiva',module:0
},
{
 title:'Posizione e controllo PD',short:'Ora accendi i motori. Un programma confronta l’angolo di ogni giunto con quello della posa iniziale e corregge lo scarto. Osserva il ginocchio e il bacino insieme. Tenere un angolo basta per restare in piedi?',
 intuition:'Pensa a una porta con una molla e un ammortizzatore. La molla la richiama verso la posizione di riposo. L’ammortizzatore frena il movimento. Un controllore PD combina elettronicamente due effetti simili.',
 detail:'Chiamiamo q l’angolo misurato e q* quello desiderato. Il termine proporzionale P reagisce alla differenza. Il termine derivativo D reagisce alla velocità dq. In questa implementazione si assume velocità desiderata nulla. Il motore riceve una richiesta di coppia, cioè una forza di rotazione. Il simulatore applica i limiti prima di calcolare il moto.',
 math:'Prendiamo il ginocchio sinistro in un fotogramma della camminata. q* = 0,24208 rad, q = 0,39523 rad e dq = −0,06626 rad/s. Con kp = 100 e kd = 2 la coppia richiesta è 100 × (0,24208 − 0,39523) − 2 × (−0,06626) ≈ −15,18 N·m. La frenata positiva riduce leggermente la richiesta negativa.',
 measure:'Passa ora a Solo PD. Dopo un secondo il bacino è a 0,545 m contro 0,223 m a motori spenti. Alla fine scende a circa 0,088 m. Il regolatore ha rallentato la caduta. Nessuno ha deciso di spostare un piede per recuperare.',
 experiment:'Seleziona Solo PD e segui left_knee. Annota l’obiettivo a 0,20 e 0,80 s. Ripeti con lungo1. Con la rete la posa di riferimento cambia durante il passo. In entrambi i casi il PD ricalcola la coppia ogni 5 ms.',
 check:'Quando l’errore di posizione è zero, la coppia richiesta deve essere zero?',
 solution:'Solo se è nulla anche la velocità. Se il ginocchio attraversa il bersaglio a 0,5 rad/s, con kd = 2 resta una frenata di −1 N·m.',
 file:'engine',anchor:'tau = self.kp',guide:'Leggi prima target, poi tau. Nel ciclo for sui quattro sottopassi la posizione e la velocità vengono lette di nuovo. La rete può decidere meno spesso del regolatore. Nel ramo free la coppia viene azzerata.',
 link:'Unitree R1 - Marcia sul posto',module:2
},
{
 title:'Equilibrio e perturbazioni',short:'Ora gli angoli desiderati possono cambiare. Li aggiorna una policy, una regola appresa che sceglie le correzioni in base al movimento del corpo. Al terzo secondo arriva una spinta. Guarda quale piede sostiene più peso prima e dopo.',
 intuition:'Quando perdi l’equilibrio su un autobus puoi irrigidire una caviglia, spostare il bacino o fare un passo. La scelta dipende sia da dove sei sia dalla velocità con cui ti stai inclinando.',
 detail:'Il centro di massa riassume come è distribuita la massa. Il cerchio verde ne mostra la proiezione a terra. I cerchi dei piedi indicano dove agiscono le forze normali risultanti. In quiete la proiezione aiuta a giudicare il sostegno. Durante il moto serve anche la velocità. Due corpi nella stessa posa possono essere uno in recupero e l’altro già in caduta.',
 math:'La spinta vale 65 N per 0,10 s. Il suo impulso è 6,5 N·s. Dividendo per la massa simulata di 28,93 kg otteniamo circa 0,225 m/s di variazione laterale se agisse da sola. I piedi scambiano a loro volta forze con il terreno, quindi questo è un termine di confronto.',
 measure:'Con velocità richiesta nulla e spinta positiva a 3 s, a 3,20 s il piede sinistro sostiene 263,2 N e il destro 21,8 N. Il totale di 285 N è vicino al peso statico di circa 284 N. Durante un’accelerazione verticale i due totali possono differire.',
 experiment:'Imposta la velocità a zero. Confronta 0, +65 e −65 N. Scrivi quale piede prevedi si caricherà. Osserva i valori prima della spinta, durante e dopo. Cerca anche la rotazione dell’IMU nei primi tre numeri delle osservazioni.',
 check:'La rete riceve direttamente i due valori in newton che vedi a schermo?',
 solution:'No. In lungo1 le forze sono disponibili al programma per spiegare il risultato. La policy reagisce alle conseguenze della spinta che emergono dalle sue misure, fra cui la velocità angolare e il movimento dei giunti.',
 file:'engine',anchor:'d.xfrc_applied',guide:'L’indice 1 dopo la virgola indica la direzione Y. I cicli da 150 a 154 durano complessivamente 100 ms. Segui poi d.contact e controlla che i carichi non entrino nel vettore obs.',
 link:'Unitree R1 - Camminare con RL (panoramica)',module:1
},
{
 title:'Dalle osservazioni alle azioni',short:'Chiedi a R1 di avanzare a 0,45 m/s. Metti in pausa durante un passo e segui il ginocchio sinistro. Tu scegli la velocità. La rete propone come muovere i giunti e il controllore converte la proposta in un angolo. Avanza di 20 ms per vedere quanto si è mosso davvero.',
 intuition:'Due robot possono avere lo stesso stato e ricevere richieste opposte. Senza un comando tra gli ingressi, la stessa rete deterministica produrrebbe la stessa risposta. Il controller aggiunge le velocità desiderate, la fase del passo e l’azione precedente. Una persona, un programma o un’altra rete possono scegliere la direzione. La policy lungo1 si occupa di come camminare.',
 detail:'Il controllore mette le misure in una lista ordinata, il vettore obs. La rete si aspetta ogni numero in una posizione precisa. Contando da zero, 0–2 contengono le velocità angolari, 3–5 la direzione della gravità nel corpo, 6–8 il comando, 9–10 la fase. Seguono 11–34 per q meno la posa nominale, 35–58 per dq e 59–82 per le azioni precedenti. Il ginocchio sinistro è il quarto asse della rete. Il quarto elemento di un gruppo ha indice relativo 3, perché il primo vale 0. Cerca lo scarto angolare a 11 + 3 = 14, la velocità a 35 + 3 = 38 e l’azione precedente a 59 + 3 = 62.',
 math:'La fase usa seno e coseno di 2πt/0,6. Due valori evitano un salto artificiale nel passaggio dalla fine di un ciclo all’inizio del successivo. Sotto 0,1 m/s il programma azzera entrambi. In un esempio con comando a regime e coda vuota, la rete propone −0,38616 per il ginocchio. Il riferimento è 0,30 + 0,15 × (−0,38616) = 0,24208 rad.',
 measure:'In questo esempio il ginocchio misura 22,65°. L’obiettivo è 13,87°. Al campione seguente il ginocchio è a 22,39°. La differenza fra bersaglio e misura mostra che il motore deve accelerare una massa e contrastare i carichi.',
 experiment:'Apri il vettore e cerca obs[14]. Somma 0,30 al valore relativo per ricostruire l’angolo in radianti. Avanza di un campione e confronta obs[62] con la precedente azione del ginocchio.',
 check:'Perché non basta inviare 83 numeri qualsiasi alla rete?',
 solution:'Ogni posizione ha un significato e una scala appresi. Invertire velocità e angoli lascia intatta la forma del vettore ma cambia il significato dei dati. La normalizzazione interna dell’ONNX presuppone lo stesso ordine usato in addestramento.',
 file:'engine',anchor:'obs = np.r_',guide:'Segui q e dq dalle tabelle dei nomi fino a obs. La rete restituisce last. La coda decide quale azione diventa applied. Solo dopo si applicano scala e posa nominale. I tre strati nascosti hanno 512, 256 e 128 uscite.',
 link:'Unitree R1 - Sim2sim con controller Python della policy',module:3
},
{
 title:'Imparare dal maestro',short:'La rete che hai visto camminare è il maestro. Lo studente ne conserva la prima parte, ma deve imparare a trasformare i suoi calcoli nelle 24 correzioni finali. Confronta una e tre dimostrazioni. Quanto si avvicina al maestro a 0,45 m/s?',
 intuition:'Nascondi l’ultimo passaggio del calcolo del maestro. Rimangono 128 numeri che descrivono la situazione appena osservata. Lo studente deve trovare come combinarli per dare le stesse 24 risposte. Questa forma di apprendimento per imitazione si chiama behavioral cloning.',
 detail:'Per ogni giunto la rete moltiplica ciascuno dei 128 numeri interni per un peso e somma i prodotti. Aggiunge poi una costante, il bias. Un peso decide quanto conta un certo numero interno nella risposta. Il contributo dipende sia dal peso sia dal valore che lo attraversa. Tutti i 24 giunti condividono la stessa rappresentazione, ma hanno colonne di pesi diverse.',
 math:'Tre prove di 4 s a 50 Hz producono 600 righe. In X ogni riga ha 128 valori e un 1 per il bias. Y contiene le 24 risposte del maestro. Si cerca W di dimensioni 129 × 24. XW è la matrice delle risposte previste. La regressione ridge minimizza la somma dei quadrati delle differenze fra XW e Y più λ volte la somma dei quadrati dei 3.096 coefficienti, bias compreso.',
 measure:'Prova di riferimento con λ = 0,001 e comandi finali di 0,25, 0,65 e 0 m/s. Sulla registrazione separata a 0,45 m/s il maestro produce −0,386157 per il ginocchio in una delle osservazioni di verifica. Lo studente produce −0,386384. Il valore della rete è un’azione da convertire in angolo, non una misura in gradi.',
 experiment:'Apri i pesi e cerca l’indice 35 del ginocchio sinistro. Azzera soltanto quel coefficiente nella prova virtuale. Quale direzione prende il riferimento? Ripristinalo e confronta il contributo del bias. Questa prova riguarda una decisione isolata, senza riaddestrare la rete.',
 check:'Se lo studente ha imparato solo 3.096 numeri, ha imparato a camminare partendo da zero?',
 solution:'No. I primi strati del maestro avevano già imparato una rappresentazione molto utile. Lo studente ricostruisce la parte finale. In un training PPO completo anche la rappresentazione può cambiare e le risposte vengono valutate dalle conseguenze delle azioni.',
 file:'train',anchor:'weights = np.linalg.solve',guide:'Qui encoder è il nome di una funzione Python. Indica la parte della rete che estrae informazioni dalle osservazioni. Gli encoder dei giunti sono invece sensori fisici. La funzione rimuove l’uscita originale e mantiene i 128 valori interni. train raccoglie gli esempi. X.T @ X misura come variano insieme gli ingressi. X.T @ Y collega gli ingressi alle risposte. λI aumenta la diagonale. solve trova W risolvendo il sistema. Le ultime righe valutano lo studente su una registrazione separata.',
 link:'Unitree R1 - RL vs Imitation Learning e task custom',module:5
},
{
 title:'Valutare senza confondere le prove',short:'Nella prova sui dati registrati lo studente ha risposto alle stesse domande del maestro. Ora controlla il robot e ogni errore cambia le misure successive. Riduci l’attrito del pavimento e confronta quanto avanzano i due robot e se restano in piedi.',
 intuition:'È come correggere un filmato e poi guidare davvero. Nel filmato il fotogramma successivo è già deciso. In simulazione quello che fai adesso cambia la situazione che dovrai affrontare.',
 detail:'Per valutare la copia si passano a entrambi le osservazioni del maestro. Ogni risposta è confrontabile a parità di ingresso. Nel secondo test lo studente controlla i motori. Le osservazioni dipendono anche dai suoi errori. Questo funzionamento si chiama ciclo chiuso.',
 math:'Quattro secondi a 50 Hz producono 200 istanti. Ogni istante contiene 24 azioni. L’errore quadratico medio somma i quadrati di 4.800 differenze e divide per 4.800. Nel test a tre dimostrazioni vale circa 0,0000006613. La sua radice è 0,000813 in unità di azione. Ogni giunto ha la propria scala per convertire l’errore in radianti.',
 measure:'A 0,45 m/s il maestro avanza di 1,9244 m e lo studente di 1,9242 m. Cambiamo una sola variabile in un’altra prova del maestro a 0,65 m/s. Con attrito 1 avanza di 2,963 m. Con attrito 0,25 avanza di 2,880 m. La differenza è circa 8,3 cm. La distanza da sola non identifica la causa.',
 experiment:'Esegui quattro prove combinando maestro e studente con i due attriti. Mantieni fissi velocità, spinta e ritardo. Salva i JSON e confronta quota minima, avanzamento lungo X, spostamento laterale e massima inclinazione. Il criterio di caduta del laboratorio è una quota del bacino inferiore a 0,40 m.',
 check:'Ripetere dieci volte uno scenario deterministico equivale a testare dieci terreni?',
 solution:'No. Per cercare punti deboli occorre variare le condizioni. Conserva alcuni scenari fuori dalla scelta dei parametri. Se li usi per scegliere λ diventano una prova di selezione e serve un altro test finale.',
 file:'compare',anchor:'trial = engine.rollout',guide:'predict(observation) usa sempre la stessa osservazione del maestro. In rollout la stessa funzione riceve invece lo stato prodotto dallo studente. La riga stampata riunisce due misure ottenute con questi procedimenti diversi.',
 link:'Domain Randomization',module:6
},
{
 title:'Latenza e architettura',short:'Finora il motore riceveva subito il nuovo obiettivo. Ora il programma lo trattiene per due cicli di 20 ms. Ferma la camminata e osserva il ginocchio. Quale delle decisioni precedenti sta usando?',
 intuition:'Una videocamera può individuare una persona e un programma può decidere di salutarla. La gamba deve continuare a sostenere il corpo mentre la percezione lavora. Separare le funzioni permette di aggiornare ciascuna al ritmo opportuno.',
 detail:'In un esempio separato, la demo del saluto, il simulatore produce immagini e stato. Un rilevatore cerca la persona, una logica decide quando salutare, il controllore coordina gesto ed equilibrio. DDS trasporta i messaggi. In questo laboratorio la coda è in memoria. Misuriamo l’effetto di un ritardo imposto, senza simulare la rete radio o il detector.',
 math:'Un passo fisico dura 5 ms. Quattro passi fanno 20 ms, una decisione della rete. Due decisioni di ritardo equivalgono a 40 ms. A una velocità ipotetica costante di 0,45 m/s il corpo percorrerebbe 18 mm durante questa attesa.',
 measure:'In un campione della prova con due cicli di ritardo, la nuova azione del ginocchio è −0,52956. Il motore usa ancora +0,32485, scelto 40 ms prima. Il riferimento risulta 0,30 + 0,15 × 0,32485 = 0,34873 rad. Nella stessa prova l’avanzamento finale è 1,822 m contro 1,924 m senza coda.',
 experiment:'Annota l’azione del ginocchio e avanza di due campioni. Verifica se il bersaglio è 0,30 + 0,15 × azione annotata. Poi cerca il valore precedente in obs[62]. Questo campo contiene la decisione precedente della policy anche se un altro comando sta raggiungendo il motore.',
 check:'Una rete che produce 50 risultati al secondo può consegnarli tutti in ritardo?',
 solution:'Sì. La frequenza indica quanti risultati arrivano, la latenza quanto sono vecchi. Per una misura reale registra i tempi di acquisizione, fine calcolo, invio e prima risposta fisica con orologi confrontabili.',
 file:'engine',anchor:'queue.append(last)',guide:'La coda parte con tanti vettori nulli quanti sono i tick di ritardo. append inserisce la nuova decisione e pop(0) estrae la più vecchia. Nei primi due tick il bersaglio è la posa nominale. La stessa rete può quindi generare traiettorie diverse.',
 link:'Unitree R1 - Demo saluta la persona (camera, YOLO e DDS in simulazione)',module:4
}]
