# Kinetica come corso di Physical AI

## Giudizio

Il materiale più efficace è quello in cui si può fermare il robot, fare una previsione e verificarla. Il limite principale era la distanza fra la domanda del lettore e la spiegazione tecnica. Per esempio, aprendo il primo modulo si incontrava il bacino libero prima ancora di capire cosa collega un giunto. La guida introduttiva di second-brain offre un punto di partenza più utile. Per andare da 30° a 90° bisogna prima conoscere l’angolo attuale.

Il criterio di questa revisione è che il lettore sappia spiegare che cosa osserva, quali dati servono per decidere e quale risultato potrebbe smentire la sua previsione. I valori appartengono alla configurazione indicata nella lezione. Le prestazioni in simulazione non consentono di dedurre i tempi o la stabilità del robot fisico.

## Gli otto moduli

| Modulo | Ostacolo riscontrato | Verifica proposta al lettore |
| --- | --- | --- |
| Anatomia | Si confondevano l’angolo del giunto e la posizione del corpo nella stanza. | Osserva il gomito passare da 30° a 90°. Spiega perché puoi alzare la mano anche tenendo fisso il gomito. Ricostruisci i conteggi 26 e 24. |
| Sensori | La domanda sull’IMU portava a un calcolo sulla camera. | Distingui la rotazione in corso dall’inclinazione a riposo. Spiega perché un giroscopio fermo può indicare zero anche a 15°. |
| Controllo | Comando, traiettoria ideale e movimento fisico sembravano equivalenti. | Confronta la distanza percorsa su un arco con l’avanzamento lungo X. Nel replay distingui l’angolo richiesto da quello misurato. |
| Comunicazione | Il gamepad riceveva più attenzione del programma che esegue la rete. | Segui una misura in LowState e un obiettivo in LowCmd. Indica dove gira il programma e come identifica il giunto. |
| Tempi | Frequenze di esperimenti diversi apparivano intercambiabili. | Ricava quattro aggiornamenti da 5 ms in 20 ms. Distingui il periodo nominale dalla latenza misurata. |
| Training | Era facile attribuire a PPO anche l’addestramento locale. | Distingui il peso singolo della demo, i premi del maestro e le coppie osservazione–azione dello studente. Spiega che cosa varia con λ in ciascun esercizio. |
| Trasferimento | Una differenza di movimento poteva essere attribuita subito alla fisica. | Con la stessa uscita della rete calcola due angoli cambiando la scala. Poi confronta ritardo e lentezza della risposta. |
| Diagnostica | Un grafico vuoto sembrava già una diagnosi. | Conta dati ricevuti e scartati. Calcola l’età dell’ultima misura e individua il primo punto di divergenza. |

## Le sette tappe

Le prime tre isolano gravità, correzione locale e recupero dopo una spinta. La quarta ricostruisce una decisione a 3,70 s. La quinta usa il maestro per addestrare lo studente. La sesta confronta imitazione su dati registrati e controllo in ciclo chiuso. L’ultima introduce 40 ms di ritardo. Per interpretare la prova occorre distinguere l’azione appena calcolata da quella effettivamente applicata.

## Limiti e priorità successive

1. **Verificare il ragionamento.** Un quiz a scelta multipla per modulo dà un segnale debole di padronanza. La prova finale più utile sarebbe consegnare un replay sconosciuto e chiedere di motivare una diagnosi con due misure, prima di mostrare la spiegazione.
2. **Separare le specializzazioni.** Le schede su ACT, Diffusion Policy e dataset LeRobot ampliano il corso, ma presuppongono familiarità con l’apprendimento da dimostrazioni. Meriterebbero un laboratorio distinto in cui confrontare una decisione singola con una sequenza di azioni.
3. **Esplicitare cosa resta fuori dalla prova.** Il puntamento stereo usa una calibrazione ipotetica. Il replay MuJoCo usa una coda locale. Per insegnare a misurare la latenza fra PC e robot servirebbe una registrazione con orologi allineati e istanti di acquisizione, ricezione e risposta.
4. **Validare con un principiante.** Un test automatico verifica che lezioni ed esempi si aprano. Per valutare la comprensione, chiedere a chi parte da zero di spiegare perché la rete può chiedere 13,87° e leggere ancora 22,39° al campione successivo.
