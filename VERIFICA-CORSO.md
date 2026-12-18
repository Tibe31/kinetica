# Verifica del corso di Physical AI

La verifica riguarda i requisiti del prompt allegato e la versione locale di Kinetica. Il criterio è operativo. Dopo la spiegazione, quale previsione può fare il lettore e quale misura può controllare? Il corso riguarda R1 EDU come caso di studio. Non certifica caratteristiche di un esemplare fisico.

## Struttura e prove

Il modulo 1.1 distingue destinazione, velocità richiesta, azioni della policy e obiettivi dei motori. I moduli da 1.2 a 6.4 seguono il ciclo dal giunto alla nuova misura. Ogni prova è raggiungibile con **Sperimenta**. Nella stessa pagina trovi il percorso dei dati, una scena orientabile, valori sincronizzati, una tabella tecnica e due domande con risposta apribile.

| Modulo | Prova da ripetere | Risultato atteso | Origine |
| --- | --- | --- | --- |
| [1.1 · Architettura](http://127.0.0.1:8765/#modulo-0) | Cambia il percorso e confronta avanti e indietro | A parità degli altri 80 ingressi cambia la correzione del ginocchio | Mappa illustrativa, quattro inferenze reali in simulazione |
| [1.2 · Anatomia](http://127.0.0.1:8765/#modulo-1) | Guarda la seconda metà con spalla a −40° e poi a 0° | Il polso può descrivere un arco a gomito fermo | Catena cinematica URDF, posa prescritta |
| [1.3 · Sensori](http://127.0.0.1:8765/#modulo-2) | Azzera il rumore, conserva 2° di errore di zero | Una media non elimina lo scostamento costante | Conteggi e perturbazioni sintetici |
| [2.1 · Controllo](http://127.0.0.1:8765/#modulo-3) | Confronta la prima richiesta con il limite | A 30° iniziali la richiesta di 11,17 N·m viene limitata a 6 N·m | Integrazione di un asse a gravità compensata |
| [2.2 · Comunicazione](http://127.0.0.1:8765/#modulo-4) | Cambia dal ginocchio al polso destro | Lo slot 26 alimenta l’azione 23. Misura e bersaglio hanno significati diversi | Stato MuJoCo, campi DDS ricostruiti |
| [2.3 · Tempi](http://127.0.0.1:8765/#modulo-5) | Blocca a 3,70 s con due cicli di ritardo | Viene applicata la decisione di 3,66 s | Due episodi MuJoCo indipendenti, coda locale |
| [3.1 · Cinematica](http://127.0.0.1:8765/#modulo-17) | Trascina il bersaglio | Cambiano tre angoli e il residuo in 3D | IK smorzata sulla geometria URDF |
| [3.2 · Stima](http://127.0.0.1:8765/#modulo-16) | +18 cm/s, rumore velocità zero, misura ogni 10 cicli | A 5 s scarto +36 cm con sola odometria e +1,6 cm con stima del bias | MuJoCo con sensori sintetici |
| [3.3 · PID](http://127.0.0.1:8765/#modulo-18) | Confronta PD e ammettenza a 0,94 s | Cambia il riferimento verde | Dinamica semplificata |
| [3.4 · ZMP](http://127.0.0.1:8765/#modulo-19) | Leggi il margine iniziale | −3,3 cm | Pendolo inverso lineare |
| [4.1 · Policy](http://127.0.0.1:8765/#modulo-6) | Confronta le cinque strategie a 1,20 s | A posa fissa il bacino è già sceso sotto 40 cm | MuJoCo |
| [4.2 · Reti](http://127.0.0.1:8765/#modulo-7) | Due aggiornamenti con η = 0,5 | Peso 0,75 e gomito finale a 50° | Esempio a un peso e analisi ONNX separata |
| [4.3 · Imitazione](http://127.0.0.1:8765/#modulo-10) | Confronta 200 e 600 esempi | Errore di test inferiore nel secondo caso | BC e MuJoCo |
| [4.4 · RL](http://127.0.0.1:8765/#modulo-8) | Imposta γ a 0, poi a 1 | Nel primo caso conta solo il primo premio. Nel secondo si sommano tutti | Traiettoria MuJoCo, ricompensa didattica |
| [4.5 · PPO](http://127.0.0.1:8765/#modulo-9) | A 75% cambia il segno del vantaggio | Il termine passa da 2,4 a −3 | Due scelte discrete |
| [4.6 · PPO](http://127.0.0.1:8765/#modulo-22) | 6.1 lotti, bersaglio 1,4.3 rad | Il gomito arriva a 1,10 rad | Valutazione di una policy PyTorch sul compito ridotto |
| [5.1 · Training](http://127.0.0.1:8765/#modulo-13) | Disattiva la spinta | Scarto massimo nullo | Coppie di prove MuJoCo |
| [5.2 · Diagnostica](http://127.0.0.1:8765/#modulo-15) | Ferma a 1 s e cambia la fonte del disegno | La lettura risale a 580 ms. Età 420 ms | Segnale sintetico con riferimento noto |
| [5.3 · Trasferimento](http://127.0.0.1:8765/#modulo-14) | Leggi la spalla a 750 ms con L = 300 ms e τ = 450 ms | Rimangono circa 25,8° su 70° | Risposta del primo ordine ipotetica |
| [5.4 · Deployment](http://127.0.0.1:8765/#modulo-23) | Confronta code a 1 s | Età 460 e 60 ms | Tempi ipotetici |
| [6.1 · Navigazione](http://127.0.0.1:8765/#modulo-20) | Chiudi una corsia | A* trova sei mosse | Griglia nota, posa interpolata |
| [6.2 · Presa](http://127.0.0.1:8765/#modulo-21) | Sposta la sfera da 6 a 30 cm | Il secondo tentativo manca | Aggancio cinematico |
| [6.3 · Sequenze](http://127.0.0.1:8765/#modulo-11) | Confronta N = 5 e 25 a 1,30 s | Il piano lungo punta ancora a 90° | Pianificatore sintetico |
| [6.4 · VLA](http://127.0.0.1:8765/#modulo-12) | Scambia gli oggetti | Cambia la spalla selezionata | Regola simbolica |
| [6.5 · Coordinare più comportamenti](http://127.0.0.1:8765/#saluto-1) | Confronta B e D a 0,80 s, poi attiva le tre perturbazioni insieme | Bersaglio identico alla spalla, azioni diverse al ginocchio. D cade solo nella variante combinata fra i quattro preset | Replay locali MuJoCo con lungo1. La rete 73 → 14 rimane un progetto. Premi, PPO e rilevatore sono esempi didattici |

## Matrice di copertura

| Richiesta | Dove si studia | Livello e limite |
| --- | --- | --- |
| DoF, link, giunti, attuatori, riduttore, alimentazione, cavi, inerzia e limiti | 1.2, 2.1 e scomposizione del modello nella home | Geometria 3D ed esempi numerici. Alimentazione e riduzione sono spiegazioni funzionali. Cablaggio e interno dei motori non sono un CAD costruttivo. |
| Encoder, IMU, magnetometro, corrente, temperatura, tatto, forza e visione | 1.3 e letture del replay 2.2 | Encoder simulato, IMU e visione spiegate. Nessuna ipotesi di disponibilità delle telemetrie opzionali. Il carico dei piedi è una risultante dei contatti simulati. |
| Dal segnale allo stato, calibrazione, rumore, filtraggio e riferimenti | 1.2–1.3 | Esercizi su conteggi, zero, filtro e trasformazioni. Non è implementato un filtro multisensore completo sul robot. |
| Livelli di controllo, stima, planner e policy | 1.1, 2.1–2.3, Dal sensore al passo | Percorso animato e prova su un giunto. La navigazione nella stanza è schematica. |
| DDS, topic, pub/sub, QoS, frequenza, sincronizzazione, perdita | 2.2, 2.3 e 5.2 | Esempi Python e prove temporali. Le QoS sono concetti DDS generali. Nessuna misura di rete né profilo firmware verificato. |
| LowState, LowCmd, unità, posizione, velocità, impedenza e coppia | 2.1–2.2 | Selettore per i 24 giunti della policy. Il controller didattico ricostruisce un profilo PD, non commuta modalità di un dispositivo. |
| Cinematica diretta e inversa, Jacobiana, dinamica, gravità e contatto | 1.2, 2.1 e tappe 1–3 | Prova dei riferimenti, equazioni e caso singolare planare. Il laboratorio non risolve l’inversa del corpo intero. |
| Periodicità, watchdog, saturazione, smorzamento e arresto | 2.1, 2.3 e 5.2 | Logica di scadenza simulata e confronto fra coppie. Nessuna garanzia di tempo reale o funzione di sicurezza hardware. |
| Policy, stato e osservazione, esplorazione, reward shaping, sconto e parallelismo | 1.1, 4.1, 4.2, 4.4, 4.5 e 5.1 | Modifica del ritorno a dati fissi, rete piccola addestrabile ed esecuzione del maestro. PPO parallelo viene spiegato, non lanciato dal browser. |
| Imitazione, dataset, errori cumulativi, DAgger, offline, ibridi e VLA | 1.1, 4.1, 4.3–6.4, laboratori sulle sequenze e tappe 5–6 | Behavioral cloning eseguibile localmente. DAgger, RL offline e VLA sono trattati a livello di metodo. Le prove su ACT e diffusione sono semplificate. |
| Sim-to-real, randomizzazione, latenza e dinamica diversa | 2.3, 5.3 e tappe 6–7 | Confronti ripetibili in simulazione. La validazione su hardware rimane fuori dal perimetro. |

## Prove di ingegneria nei moduli 3.1–3.4

| Selezione | Verifica | Cosa misura |
| --- | --- | --- |
| 3.2 · Azimut ed EKF | A 5 s passa da integrazione a EKF | L’errore angolare passa da +30,31° a −0,10° con direzione sintetica |
| 3.1 · Jacobiano in cammino | A 3,70 s cambia la semifinestra da 20 a 100 ms | Jv resta a 0,47339 m/s, la media temporale cambia |
| 3.3 · LQR e MPC | A 0,80 s confronta il controllo con e senza anteprima | Il gomito isolato raggiunge 0,791 rad con anteprima, 0,35 senza |
| 3.4 · Inerzia e momento | Seleziona il bilancio a 3,70 s | Il solo termine diagonale è negativo, la riga completa positiva |
| 3.4 · Corpo intero | A 2 s attiva i vincoli a parità di compito | Spostamento della caviglia da 88,483 a 0,007 mm. La verifica è cinematica |

## Riferimenti e riproducibilità

- Le dotazioni generali si confrontano con la [scheda R1 di Unitree](https://www.unitree.com/R1/). Per configurazioni e numeri locali fanno fede il modello URDF, il file MuJoCo e i metadati ONNX della prova.
- Per la relazione fra velocità articolari e direzioni perse si veda [Modern Robotics, singolarità](https://modernrobotics.northwestern.edu/nu-gm-book-resource/5-3-singularities/). I modelli ridotti sono esplicitati nelle lezioni.
- Per la compatibilità delle QoS si veda [Fast DDS, Standard QoS Policies](https://fast-dds.docs.eprosima.com/en/latest/fastdds/dds_layer/core/policy/standardQosPolicies.html). Questo riferimento descrive i concetti, senza attribuire a Unitree una particolare implementazione.
- Per la politica stocastica e il ritorno si veda [Spinning Up, concetti di RL](https://spinningup.openai.com/en/latest/spinningup/rl_intro.html). Per la raccolta iterativa delle etichette si veda [Ross, Gordon e Bagnell, DAgger](https://proceedings.mlr.press/v15/ross11a.html).

Dalla radice del progetto, con l’ambiente Python della simulazione e i pesi locali lungo1, `python -m physics.lesson_traces` e `python -m physics.learning` rigenerano i segmenti salvati. `python -m unittest physics.test_lab` confronta fra l’altro le tracce con nuove esecuzioni. `npm run offline` incorpora i dati nel file autonomo. Su Windows con Edge, `node check-module-labs.mjs`, `node check-learning.mjs` e `node check-advanced.mjs` controllano i moduli da 1.2 a 6.4, i cursori, il tempo, le scene e la larghezza mobile.

Queste verifiche controllano coerenza numerica e usabilità tecnica. La comprensione da parte di un principiante resta da valutare con una prova didattica, ad esempio facendogli spiegare perché una misura può essere vecchia anche quando il grafico continua ad aggiornarsi.
