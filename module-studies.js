// Presentation order follows the lesson, independent of the legacy demo IDs.
export const studies=[
{
 after:2,title:'Perché la mano si muove a gomito fermo?',
 why:'Pensa a una gru con due bracci. Durante il primo secondo cambia il gomito, poi si muove solo la spalla. Prima di avviare, prevedi se il polso si fermerà quando il gomito raggiunge 90°.',
 path:['Energia','Motore','Riduttore','Giunto','Polso'],
 watch:'Ruota la vista trascinando il robot. La linea azzurra segue il centro del polso, usato come estremità della catena. Le terne rosso, verde e blu indicano X, Y e Z alla base e al polso. Prova con la spalla a 0°.',
 basis:'Cinematica dal file URDF. Una posa ogni 20 ms per disegnare la traiettoria. La prova non calcola pesi, collisioni o sforzi.',
 table:[['Elemento','Che cosa attraversa','Che cosa può limitare il moto'],['Batteria e cablaggio','Energia ai circuiti di potenza, segnali alla logica','Corrente disponibile, calore, piegatura dei cavi'],['Azionamento e motore','L’elettronica regola la corrente che produce coppia','Saturazione e riscaldamento'],['Riduttore','Scambia velocità con coppia','Attrito, gioco e inerzia'],['Link e giunto','Un corpo rigido ruota rispetto al precedente','Finecorsa, carico e collisioni']],
 detail:[
 ['Dal motore all’asse','In un riduttore ideale 10:1, dieci giri del motore producono un giro in uscita. A 100 rad/s e 1 N·m in ingresso avresti 10 rad/s e 10 N·m. La potenza meccanica τω resta 100 W. Con rendimento 0,9 l’uscita scende a 9 N·m a quella velocità. Il rapporto è ipotetico. Il file geometrico non documenta il cablaggio interno o il rapporto di ciascun attuatore R1.'],
 ['Due sistemi di riferimento','Le coordinate di un punto hanno senso solo se dici rispetto a quali assi le misuri. Il riferimento della base è solidale al bacino, quello del polso ruota con il polso. Per trasformare un punto locale usa p_base = R · p_locale + t. R cambia orientamento, t sposta l’origine. Componendo queste operazioni dal bacino all’estremità ottieni la cinematica diretta.'],
 ['Perché un bersaglio può essere impossibile','Per due segmenti piani da 20 e 22 cm, la distanza raggiungibile è compresa fra 2 e 42 cm se i giunti sono liberi. Per una distanza r la cinematica inversa ricava cos(q₂) = (r² − 20² − 22²)/(2 × 20 × 22). A 50 cm il risultato supera 1. Nessun angolo reale soddisfa la richiesta. Per valori interni spesso esistono due configurazioni, da verificare rispetto ai limiti meccanici.']
 ],
 checks:[['Perché una linea continua anche dopo 1 s?','A gomito costante la spalla ruota l’intera catena a valle. Con spalla a 0° la seconda parte della traccia resta ferma.'],['Aumentando la riduzione ottieni potenza gratuita?','No. La coppia disponibile cresce a scapito della velocità e una parte dell’energia si disperde.']]
},
{
 after:1,title:'Dal conteggio dell’encoder all’angolo stimato',
 why:'Come una bilancia che segna due grammi a vuoto, un sensore può sbagliare anche da fermo. Il gomito esegue sempre lo stesso gesto. Aggiungi rumore e sposta lo zero. Quale dei due errori puoi ridurre facendo una media?',
 path:['Conteggio','Calibrazione','Filtro','Stima'],
 watch:'Il 3D mostra il gesto ideale. Metti il peso α a 1, poi a 0,05. Ferma il grafico mentre il braccio sale e confronta la stima con l’angolo reale. Infine elimina il rumore lasciando lo zero spostato.',
 basis:'Encoder sintetico da 4.096 conteggi per giro a 50 Hz. Il rumore è una perturbazione ripetibile. Risoluzione, frequenza e filtro sono ipotesi per l’esercizio.',
 table:[['Segnale','Grandezza fisica','Limite della lettura'],['Encoder','Angolo q in rad, velocità dq in rad/s se stimata','Quantizzazione e zero meccanico'],['Giroscopio e accelerometro','Rotazione in rad/s e forza specifica in m/s²','Deriva e accelerazioni del corpo'],['Corrente e temperatura','A e °C, se esposte dal dispositivo','Una corrente elevata può dipendere anche da attrito o accelerazione'],['Camera e profondità','Pixel e distanza stimata in m','Occlusioni e superfici uniformi'],['Tatto e forza/coppia','Contatto locale, forza in N o momento in N·m','Dipendono da posizione e dotazione']],
 detail:[
 ['Calibrazione e passaggio per lo zero','Se il sensore è sull’asse di uscita, q = segno × (conteggio − zero) × 2π / N. N è il numero di conteggi per giro. Nel nostro esempio 4.096/4 = 1.024 conteggi danno 90°. Se il sensore è a monte di un riduttore bisogna tener conto della trasmissione. Passare da 4.095 a 0 può essere un solo incremento. Prima di calcolare la velocità risolvi il salto di giro.'],
 ['Quanto ritardo introduce la pulizia del segnale?','Il filtro aggiorna la stima con q̂ ← q̂ + α(q_misurata − q̂). Se la stima è 30°, arriva 40° e α = 0,25, il risultato è 32,5°. Una lettura isolata pesa meno, ma dopo un movimento vero servono più campioni per raggiungere il nuovo valore. Un errore fisso di zero richiede calibrazione.'],
 ['Quali sensori ha davvero questo esemplare?','La scheda R1 EDU indica encoder articolari e visione binoculare. Nel controller usiamo anche giroscopio e orientamento dell’IMU. Un eventuale magnetometro misurerebbe il campo magnetico e potrebbe aiutare a stimare la direzione, con errori vicino ai motori. Non assumiamo che sia disponibile. Anche telemetria di corrente e temperatura, tatto alle mani e celle di carico ai piedi vanno verificati sulla variante e nell’interfaccia. Le forze mostrate in MuJoCo derivano dai contatti simulati.']
 ],
 checks:[['Con rumore nullo e zero spostato di 2°, dove si stabilizza la stima?','Vicino a 92° per un bersaglio di 90°, se lasci al filtro il tempo di convergere.'],['Un filtro più lento migliora sempre il controllo?','Può nascondere una variazione rapida. Un regolatore che legge il passato rischia di correggere troppo tardi.']]
},
{
 after:1,title:'Quanto spingere e quando frenare?',
 why:'Quando chiudi una porta, spingi inizialmente e poi rallenti per non urtare il telaio. Nel gomito il regolatore può usare la distanza dal bersaglio e la velocità per ottenere un effetto simile.',
 path:['70° richiesti','Errore','PD','Coppia','Nuova posa'],
 watch:'Riduci kd al minimo e osserva se il gomito supera il bersaglio. Aumentalo, poi riduci il limite di coppia. La freccia verde segue l’asse di rotazione e cambia verso con il segno della coppia. La lunghezza è limitata per leggibilità.',
 basis:'Modello a un asse con inerzia 0,16 kg·m², gravità compensata e velocità richiesta nulla. Integrazione ogni 5 ms, grafico ogni 20 ms. I parametri sono didattici.',
 table:[['Livello','Legge','Produce'],['Stimatore','Sensori e tempo','Stato stimato'],['Pianificatore','Obiettivo e ostacoli','Percorso o velocità richiesta'],['Policy a 50 Hz nel replay','83 osservazioni','24 correzioni'],['Regolatore a 200 Hz nel replay','Posizione, velocità e bersaglio','Coppia limitata']],
 detail:[
 ['Un giro del regolatore','Passare da 30° a 70° richiede 0,698 rad. Con kp = 16 e velocità iniziale nulla, P vale circa 11,17 N·m. Il limite di 6 N·m lascia passare solo 6. Dividendo per l’inerzia ottieni 37,5 rad/s². Dopo 5 ms la velocità è circa 0,1875 rad/s. Il passo successivo usa la nuova velocità per calcolare D = −kd × dq.'],
 ['Dal singolo motore al corpo intero','Muovere la stessa massa più lontano dall’asse aumenta l’inerzia. Per una massa puntiforme vale I = m r². In un robot articolato la relazione diventa M(q) q̈ + C(q,q̇) q̇ + g(q) = Sᵀτ + JᵀF. M descrive le inerzie accoppiate, C gli effetti delle velocità, g la gravità. Sᵀ porta le coppie sugli assi attuati. Il terreno contribuisce attraverso le forze di contatto F. Un piede in aria non può sostenere il corpo.'],
 ['La Jacobiana collega giunti ed estremità','Una piccola rotazione di 0,01 rad sposta di circa 3 mm un punto a 30 cm dall’asse, lungo la tangente. La matrice J raccoglie questi effetti per ogni giunto. Per piccole variazioni Δp ≈ J(q)Δq. Per due link piani il determinante della Jacobiana di posizione vale L₁L₂ sin(q₂). A braccio disteso è zero. In quell’istante non puoi produrre una velocità della mano in ogni direzione. La trasposta Jᵀ converte invece una forza esterna in contributi di coppia ai giunti.']
 ],
 checks:[['Perché alzare kp può lasciare invariata la spinta iniziale?','Se la richiesta supera già il limite, il regolatore continua ad applicare la stessa coppia massima.'],['A errore nullo il motore è sempre inattivo?','Con velocità diversa da zero il termine D può ancora frenare il moto.']]
},
{
 after:3,title:'Apri un messaggio mentre il robot cammina',
 why:'Come in una conversazione, bisogna distinguere ciò che il robot riferisce da ciò che gli viene chiesto. Scegli un giunto, poi confronta i due campi q nello stesso istante.',
 path:['LowState','Osservazione','Azione','LowCmd'],
 watch:'Ferma il ginocchio a 3,70 s e poi scegli il polso destro. Segui gli indici e avanza di un campione. Il punto verde identifica il giunto. Le frecce azzurra e arancio indicano il carico normale sul piede sinistro e destro.',
 basis:'Misure MuJoCo a 50 Hz. Il percorso DDS ricostruisce i campi dell’esercizio Python. I passaggi della linea animata sono logici e non misurano il tempo di trasporto.',
 table:[['Messaggio','Campo e unità','Interpretazione'],['LowState','motor_state[i].q · rad','Angolo misurato'],['LowState','motor_state[i].dq · rad/s','Velocità misurata'],['LowState','imu_state · quaternione e rad/s','Orientamento e giroscopio'],['LowCmd','motor_cmd[i].q e dq · rad e rad/s','Riferimenti di posizione e velocità'],['LowCmd','kp e kd · N·m/rad e N·m·s/rad','Rigidezza e smorzamento'],['LowCmd','tau · N·m','Coppia aggiuntiva anticipata'],['LowCmd','mode e CRC','Modalità specifica dell’interfaccia e controllo di integrità']],
 detail:[
 ['Come trovano lo stesso canale due programmi?','DDS distribuisce dati tra partecipanti di un dominio. Il bridge pubblica lo stato su rt/lowstate. Il lettore dichiara il topic, il tipo e le qualità di servizio che richiede. I partecipanti devono scoprirsi e avere configurazioni compatibili. Il controller può consumare la stessa pubblicazione di un registratore. Sul ritorno il controller pubblica rt/lowcmd e il bridge si comporta da lettore.'],
 ['Controllo di posizione, velocità e coppia','Il modello di impedenza usa τ = kp(q* − q) + kd(dq* − dq) + τff. Posizione e velocità possono avere entrambe un riferimento. τff può anticipare un carico previsto. Una coppia aggiuntiva nulla è compatibile con una coppia totale elevata. La selezione delle modalità effettivamente supportate dipende dall’attuatore e dal firmware. Qui ricostruiamo il profilo della simulazione. Un numero in gradi interpretato come radianti amplifica la richiesta di circa 57 volte.'],
 ['Il rischio di un messaggio formalmente valido','Un CRC valido non dimostra che il bersaglio appartenga al motore giusto o sia recente. Il controller deve rispettare l’ordine dei giunti e le unità. Leggere sempre la stessa casella solo perché coincide col ginocchio rompe il caso del polso, dove la policy usa l’indice 23 e il messaggio la posizione 26.']
 ],
 checks:[['Quale q confronti con il sensore al prossimo giro?','Il bersaglio di LowCmd del giro precedente e la nuova misura di LowState.'],['Il programma riceve la coppia applicata nel campo tau di LowCmd?','Quel campo è una richiesta aggiuntiva. La freccia del replay deriva dalla coppia del simulatore.']]
},
{
 after:2,title:'Quale decisione sta raggiungendo il motore?',
 why:'È come guidare vedendo la strada in ritardo. Se il corpo cambia mentre un comando è in coda, anche una scelta sensata può arrivare quando il piede ha cambiato appoggio.',
 path:['Misura','Decisione','Attesa','Applicazione'],
 watch:'A 3,70 s passa da zero a due cicli di ritardo. Nella stessa prova confronta la curva delle decisioni con quella delle azioni applicate. Avanza due campioni. Ritrovi il valore calcolato prima?',
 basis:'Due episodi separati a 0,45 m/s con coda in memoria. I corpi possono trovarsi in pose diverse allo stesso istante. Il ritardo aggiunto è controllato, la latenza DDS reale resta ignota.',
 table:[['Politica DDS','Domanda','Compromesso'],['Reliability','Cosa fare se manca un dato?','Best effort ammette perdite. Reliable può ritrasmettere e aumentare l’attesa.'],['History','Quanti campioni conservare?','Keep last limita la storia per istanza. Una coda profonda può conservare dati vecchi.'],['Deadline','Quanto spesso attendiamo un aggiornamento?','Il superamento può essere segnalato. Non produce il dato mancante.'],['Lifespan','Quanto dura la validità?','Può impedire la consegna di dati scaduti. La copia già salvata dal controller va controllata a parte.']],
 detail:[
 ['Una richiesta incompatibile','Se un lettore richiede consegna affidabile e lo scrittore offre solo best effort, le due estremità DDS possono restare scollegate. La tabella descrive scelte generali. Non attribuisce un profilo QoS predefinito al tuo R1. Un buffer lato applicazione, la coda del middleware e il riferimento self.low_state sono tre cose diverse.'],
 ['Come costruire un ciclo periodico','Usa un orologio monotono. Fissa la scadenza k al tempo iniziale più k volte il periodo. Se il calcolo richiede 2 ms e aspetti sempre altri 5 ms, la distanza tra due giri diventa 7 ms. Con scadenze assolute restano circa 3 ms di attesa. Se il lavoro supera il periodo, registra lo sforamento e usa una strategia esplicita per i dati obsoleti. Frequenza elevata e garanzia di tempo reale sono proprietà diverse.'],
 ['Come distinguere rete e calcolo','Segna l’ora di acquisizione, ricezione, scelta e invio. L’età al consumo è tempo di lettura meno tempo di acquisizione. Con orologi di macchine diverse serve stimare offset e deriva. Un numero di sequenza aiuta a trovare buchi ma non misura l’età. Per stimare il moto considera anche la prima risposta fisica distinguibile dal rumore.']
 ],
 checks:[['Due cicli di policy valgono 10 ms o 40 ms?','40 ms a 50 Hz. Due aggiornamenti PD durano invece 10 ms nel replay.'],['Una consegna affidabile garantisce una misura recente?','No. Una ritrasmissione può completare la serie dopo la scadenza utile.']]
},
{
 after:2,title:'Quanto vale il prossimo passo?',
 why:'Un passo veloce può precedere una caduta. Se premi soltanto l’istante presente, che incentivo ha la rete a preparare un buon appoggio? Segui le ricompense della stessa camminata e cambia quanto contano gli istanti futuri.',
 path:['Osservazione','Azione','Fisica','Reward','Ritorno'],
 watch:'Prova γ = 1 e poi 0,95. La curva del premio grezzo resta uguale. Cambia il contributo di ciascun campione alla somma iniziata a 3 s. Aumenta λ per penalizzare la coppia del ginocchio e osserva le fasi di appoggio.',
 basis:'Movimento del maestro registrato in MuJoCo. La ricompensa semplificata viene ricalcolata nel browser. Modificare la valutazione di una traiettoria già eseguita non riaddestra la policy.',
 table:[['Approccio','Che cosa insegna','Quando è utile'],['PD o modello fisico','Equazioni, stime e guadagni scelti dal progettista','Regolare grandezze note con cicli rapidi'],['RL in simulazione','Conseguenze delle azioni e ricompense','Esplorare recuperi difficili da dimostrare'],['Behavioral cloning','Azioni del dimostratore a parità di osservazione','Disponi di esempi ben allineati e competenti'],['DAgger','Il maestro etichetta anche situazioni visitate dallo studente','Puoi interrogare il maestro durante le prove'],['RL offline','Transizioni e premi di un archivio fisso','Nuove prove sono costose. Attenzione alle azioni poco rappresentate.'],['Ibrido e VLA','Preaddestramento da dimostrazioni, poi eventuale RL. Un VLA condiziona le azioni anche su visione e linguaggio.','Compiti diversi con istruzioni e oggetti. VLA descrive le modalità del modello, non un algoritmo di training.']],
 detail:[
 ['Che cosa significa π(a | s)?','s è lo stato dell’ambiente. Una policy stocastica specifica con quale probabilità, o densità per azioni continue, scegliere a dato s. Il robot vede solo una parte di s, l’osservazione o. In quel caso si scrive π(a | o). In addestramento estrarre azioni diverse aiuta a esplorare. Sfruttare ciò che si è imparato significa privilegiare le azioni più promettenti. Nel replay usiamo l’uscita deterministica a = πθ(o), con θ insieme dei pesi.'],
 ['Dal premio al ritorno','Per ogni campione usiamo r = exp(−(vx − 0,45)² / 0,25) − λ(τ / 30)². vx è la velocità del bacino lungo X del mondo in m/s e τ la coppia del ginocchio sinistro in N·m. La scala di 30 N·m è convenzionale. Il secondo termine è una penalità di sforzo, non energia. Sommiamo G = r₀ + γr₁ + γ²r₂ + … . Con γ = 0 conta solo il primo premio. A 50 Hz dopo un secondo il coefficiente con γ = 0,95 è circa 0,077.'],
 ['Come si produce esperienza','In un training parallelo, copie del simulatore partono da condizioni diverse. Ogni ambiente raccoglie osservazione, azione, premio, nuova osservazione e fine episodio. La rete elabora più righe insieme. PPO stima il vantaggio rispetto alla previsione del critic e aggiorna l’actor su lotti di esempi. Un reset dopo una caduta non è il movimento naturale successivo del robot. Conserva i confini degli episodi quando costruisci i dati.'],
 ['Perché lo studente sbaglia quando resta solo','Una dimostrazione utile allinea misura e azione, copre partenze, arresti e recuperi e conserva unità, ordine e tempi. Se il primo errore fa inclinare il busto, lo studente vede osservazioni meno frequenti nel dataset. Questo cambio di distribuzione si chiama covariate shift. Gli errori possono accumularsi. Con DAgger fai visitare queste situazioni allo studente in simulazione, chiedi al maestro quale azione avrebbe scelto, aggiungi le coppie al dataset e riaddestri. Lo studente di Kinetica usa behavioral cloning su dimostrazioni del maestro.']
 ],
 checks:[['Cosa cambia nel robot se muovi γ durante il replay?','Il movimento resta identico. Stai rivalutando decisioni già registrate.'],['Come controlli se il comportamento si generalizza?','Valuta episodi autonomi su comandi e perturbazioni esclusi dal training, oltre all’errore di imitazione.']]
},
{
 after:3,title:'Stesso bersaglio, due risposte',
 why:'Immagina due porte automatiche. Una aspetta prima di partire, l’altra parte subito ma si apre lentamente. Una sola foto a metà corsa può farle sembrare uguali.',
 path:['Bersaglio','Ritardo','Risposta','Confronto'],
 watch:'Il braccio destro indica il riferimento ideale e il sinistro segue una risposta graduale. Imposta 300 ms e 450 ms. A 750 ms quanto cammino manca? Ora aumenta solo il ritardo.',
 basis:'Due modelli illustrativi sulle spalle. La costante di tempo e il ritardo non sono misure di un R1 fisico. La posa ideale cambia istantaneamente per facilitare il confronto.',
 table:[['Differenza','Come isolarla','Segnale da osservare'],['Conversione ONNX','Congela gli 83 dati e confronta ingressi, azioni e scale','Angoli diversi a parità di azione'],['Ritardo','Allinea le tracce allo stesso comando','Istante di inizio del moto'],['Dinamica','Confronta il tratto dopo la partenza','Tempo per raggiungere il 63% e oscillazioni'],['Contatto','Ripeti con lo stesso stato e attrito variabile','Scivolamento, carico e cadute']],
 detail:[
 ['Stimare il tempo caratteristico','Dopo il ritardo L la risposta vale q(t) = A[1 − exp(−(t−L)/τ)]. Quando t = L + τ si raggiunge circa il 63,2% di A. Con A = −70° restano circa 25,8°. Nel confronto 3D esterno al modulo A vale invece −1,3 rad, circa −74,5°. Il rapporto rimane lo stesso. Se il braccio oscilla, questo modello a un solo tempo caratteristico è insufficiente.'],
 ['Costruire una verifica sim-to-real','Misura separatamente masse, attriti, ritardi e rumore disponibili. Usa queste misure per scegliere intervalli plausibili. Durante il training puoi sorteggiare alcuni parametri a ogni episodio, pratica chiamata domain randomization. Conserva scenari e semi separati per la valutazione. Se il terreno varia solo durante il test, stai misurando robustezza. Includi casi sfavorevoli e controlla i risultati peggiori oltre alla media.']
 ],
 checks:[['Come riconosci un ritardo puro?','Dopo aver traslato nel tempo la traccia, la forma della risposta coincide.'],['Una prova sim2sim riuscita autorizza una prova hardware?','No. Restano da verificare variante, dinamica, limiti, tempi reali e procedure di sicurezza.']]
},
{
 after:2,title:'Il braccio si è fermato davvero?',
 why:'Una videochiamata può congelare un fotogramma mentre la persona continua a parlare. Anche un programma può mostrare per molti cicli l’ultimo dato disponibile. Ricostruisci quale parte del movimento è osservabile.',
 path:['Sensore','Consegna','Età','Supervisore'],
 watch:'Ferma a 1 s e alterna il movimento simulato con l’ultima lettura. Il braccio che vedi cambia perché hai cambiato la fonte del disegno. Modifica poi la soglia senza cambiare l’interruzione.',
 basis:'Serie sintetica ogni 20 ms con interruzione da 600 ms. La soglia segnala un dato vecchio nel laboratorio. Non attiva un dispositivo di arresto.',
 table:[['Controllo','Domanda','Cosa non dimostra'],['Validità','I numeri sono finiti e nelle unità previste?','Che il sensore sia calibrato'],['Watchdog','Le misure valide arrivano entro la scadenza?','Che il movimento sia sicuro'],['Limiti','Coppia, velocità e posizione restano ammesse?','Che il corpo mantenga l’equilibrio'],['Damping','La coppia contrasta la velocità?','Che il robot resti in piedi'],['Arresto di emergenza','È disponibile la funzione prevista per la macchina?','Un pulsante software o la pausa del replay non ne certificano il funzionamento']],
 detail:[
 ['Una scadenza controlla una misura precisa','Il supervisore aggiorna l’istante dell’ultimo dato valido soltanto quando accetta un nuovo campione. Se ora − ultimo supera la soglia, segnala la scadenza. Nel nostro esempio, a 1 s l’ultima misura precede il buco ed è a 580 ms. La sua età è 420 ms. Aggiornare l’orologio ogni volta che il programma rilegge la stessa copia nasconderebbe il problema.'],
 ['Da un sintomo a una diagnosi','Registra sequenza, acquisizione, ricezione e consumo. Sequenza continua e arrivi ravvicinati dopo una pausa suggeriscono accodamento. Un salto può dipendere da perdita, scarto, riavvio o ritorno a zero del contatore. Un tempo di origine invariato suggerisce una misura replicata. Una sola traccia della posizione non basta.'],
 ['Una risposta prudente dipende dal sistema','In simulazione puoi interrompere la prova e conservare le ultime misure. Una coppia di smorzamento ideale −kd × dq si oppone al moto, ma a velocità nulla non sostiene un carico statico. Per un umanoide togliere coppia può causare una caduta. Su hardware valgono la valutazione dei rischi e le procedure del costruttore per la variante specifica.']
 ],
 checks:[['Perché una soglia più grande fa sparire l’avviso?','Cambia la regola di validità. Non recupera le misure mancanti.'],['Come dimostri che il braccio si è mosso durante il buco?','Con una seconda sorgente allineata nel tempo. Qui la verità simulata è disponibile solo perché abbiamo generato il segnale.']]
}
]
