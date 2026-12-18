# Kinetica · Unitree R1 EDU

## MuJoCo e percorso Physical AI

Su Windows apri **Avvia-Kinetica.cmd** per avviare [il laboratorio locale](http://127.0.0.1:8765/#mujoco). Il pulsante MuJoCo apre gli episodi fisici. Il menu **Laboratori** raccoglie LAB 3D, MuJoCo, gli esperimenti guidati e gli esercizi interattivi. La pagina **Esperimenti guidati** raccoglie sette tappe con prove in MuJoCo. La pagina **Corso** contiene il modulo introduttivo **1.1 · Architettura di un robot intelligente** e ventiquattro moduli di approfondimento in sei capitoli. Il confronto animato del modulo 1.1 usa quattro decisioni del maestro a parità di stato. Per rigenerarlo con la policy locale esegui `python -m physics.architecture` prima della build offline. Le 19 schede tecniche sono incluse in knowledge.json e ricercabili anche offline. Consulta [installazione, training e prove](physics/README.md) per preparare un altro PC. La rete lungo1 resta fuori dal repository.

## Percorso di studio

Inizia dalla [guida introduttiva](http://127.0.0.1:8765/#introduzione). I sei capitoli seguono il compito di raggiungere una porta e prendere un oggetto. Il numero visibile indica capitolo e posizione. Per esempio, 2.2 è Comunicazione. I collegamenti conservano gli identificatori originali, come `#modulo-4`. Usa il menu **Vai al capitolo** per isolare un capitolo oppure cerca direttamente il numero di un modulo. La sequenza e gli esempi guidati sono in `mission.js`. Apri **Mappa** nel modulo per passare da un componente agli altri. La home permette di riprendere la sezione letta nello stesso browser e sulla stessa origine.

Ogni capitolo termina con una sfida. La [diagnosi finale](http://127.0.0.1:8765/#sfida-7) confronta il ginocchio sinistro nei primi 400 ms di quattro episodi indipendenti, uno di riferimento e tre con ritardi diversi. Per rigenerare `diagnosis.json` con la policy locale esegui `python physics/diagnosis.py` nell’ambiente MuJoCo. La versione offline usa i dati registrati. I risultati delle sfide sono separati dai quiz.

Dopo `npm run offline` esegui `node check-mission.mjs` per verificare ordine, ripresa, prove e diagnosi.

## Laboratori interattivi

Nel [modulo 6.5](http://127.0.0.1:8765/#modulo-24) apri **Sperimenta** e scegli [Due R1 a confronto](http://127.0.0.1:8765/#saluto-1). Le sei pagine del saluto sono disponibili anche da Laboratori → Esercizi interattivi. La versione offline include cinque prove A–E e quattro varianti di D. Per le combinazioni personalizzate usa il server locale e la quarta pagina.

Con lungo1 disponibile, `python -m physics.wave` rigenera `wave-traces.json`. Il controller locale riproduce il gesto di [stand_wave_mujoco](https://github.com/Tibe31/unitree-r1-experiments/tree/1961a1e/demos/stand_wave_mujoco) senza trasporto DDS. Le due code lavorano a 50 Hz, il PD a 200 Hz. Le prove non includono il watchdog o i filtri di sicurezza del controller DDS. Esegui `python -m unittest physics.test_wave` per verificare le tracce e il server. Dopo `npm run offline` esegui `node check-wave.mjs`.

I moduli da 1.2 a 6.4 hanno una prova 3D integrata nella pagina, con avanzamento di 20 ms, grafico e domande di verifica. La [matrice del corso](VERIFICA-CORSO.md) indica per ogni prova quali dati sono reali della simulazione e quali sono esempi semplificati.

Per aggiungere una prova, abbina la voce didattica in `module-studies.js` alla funzione di calcolo in `lesson-models.js` con lo stesso indice. `module-lab.js` coordina tempo, cursori e grafico. `lesson-view.js` usa uno scheletro separato, con le geometrie condivise del modello R1, senza modificare la posa della home. Le tracce dei moduli 2.2, 2.3 e 4.4 si rigenerano con `python -m physics.lesson_traces` prima della build offline.

Per i moduli 4.1–4.3, 4.5, 5.1, 6.3 e 6.4 consulta `learning.js`, `learning-models.js` e `learning-examples.js`. Rigenera i confronti con `python -m physics.learning` prima di `npm run offline`. Il generatore usa lungo1, addestra due teste lineari in memoria e registra dodici episodi. I pesi dello studente nel laboratorio locale restano invariati. I segnalibri e i quiz interni conservano gli identificativi precedenti.

Per i moduli 3.1–3.4, 4.6, 5.4, 6.1 e 6.2 vedi `advanced.js` (lezioni), `advanced-models.js` (calcoli) e `lesson-overlays.js` (secondo robot, oggetti e mappa). Il [modulo 3.2](http://127.0.0.1:8765/#modulo-16) confronta quattro stime sullo stesso replay di lungo1 con misure sintetiche. Il clone azzurro differisce solo nella coordinata X. Il [modulo 3.1](http://127.0.0.1:8765/#modulo-17) permette di trascinare il bersaglio sul piano XZ.

I moduli 3.1–3.4 offrono cinque prove aggiuntive tramite i pulsanti sopra la scena. Per riallineare le registrazioni con il modello ONNX locale esegui, nell’ambiente Python della simulazione, `python -m physics.lesson_traces` e `python -m physics.engineering`. Il secondo script genera `engineering-traces.json`. Verifica i dati con `python -m unittest physics.test_lab physics.test_engineering` e incorpora le tracce con `npm run offline`. La stima di azimut e i calcoli multicorpo usano la camminata del maestro. Il gomito isolato e il coordinamento cinematico sono esperimenti separati.

Per rigenerare il training indipendente del gomito del modulo 4.6 esegui `uv run --no-project --with torch --index-url https://download.pytorch.org/whl/cpu python -m physics.mini_ppo` dalla radice del progetto. Il file `ppo-traces.json` contiene valutazioni, senza i pesi completi. Per riprodurre la versione di riferimento usa PyTorch CPU 2.15.0. Con `npm run offline` incorpori i dati aggiornati. Su Windows `node check-advanced.mjs` controlla calcoli, interazioni e layout nel browser.

In **Laboratori → Esercizi interattivi** trovi tre prove che funzionano anche senza il server Python.

- **Dentro un neurone** nel modulo 4.2 addestra una rete con due ingressi, due neuroni nascosti e un’uscita. Dopo cinque clic su **20 passi** confronta la correzione con i 30° del maestro. I pesi restano nella prova e non modificano lo studente MuJoCo.
- **Dai dati alla sequenza** nel modulo 6.3 usa due episodi sintetici. Al fotogramma 2 confronta le previsioni sovrapposte, poi al 5 verifica cosa accade alla fine di un episodio. Gli esempi di ACT e diffusione illustrano i calcoli senza caricare modelli preaddestrati.
- **Trova il guasto** nel modulo 5.2 richiede una diagnosi sostenuta da due letture dello stesso replay. Le tre tracce sintetiche usano un intervallo di 20 ms.

Su Windows con Edge, dopo la build offline esegui `node check-practice.mjs` per controllare i gradienti, le finestre temporali e i percorsi interattivi.

## Guida statica

Dopo il primo clone esegui `npm ci` e `npm run offline` per generare il file autonomo. Apri Kinetica.html in Edge o Chrome recente con WebGL 2. Il file comprende esploratore, percorso e moduli. Le simulazioni MuJoCo e l’ispezione dei pesi richiedono il server Python locale. Il browser conserva moduli salvati e quiz superati in localStorage. Il file locale e il server hanno archivi separati.

## Sviluppo

Con Node 24, esegui npm ci e poi npm run dev. Per rigenerare dist e il file autonomo esegui npm run offline. Per i test usa npm test oppure node check.mjs --offline su Windows con Edge. Le schermate di controllo sono screen.jpg e mobile.jpg.

- main.js gestisce navigazione, progressi, ricerca e quiz.
- lessons.js contiene testi, glossario e riferimenti.
- labs.js contiene gli esercizi numerici.
- robot.js legge il file URDF e le mesh STL da public/assets. I colori sono illustrativi. Il modello visualizza la cinematica senza simulare la dinamica o risolvere i vincoli delle aste di caviglia.
- pack.mjs incorpora le risorse nella pagina offline.

## Provenienza e limiti

Modello da unitreerobotics/unitree_ros, revisione 42af0795621533717003885bdcbe1c88266a1ce4, robots/r1_description. Licenza BSD in public/assets/LICENSE.txt. Esempi di riferimento da unitreerobotics/unitree_sdk2, revisione b7fec6020eb93d4c059a6edf19905e12a75a8d3d. La configurazione illustrata ha 26 giunti mobili. Verifica variante e firmware della tua macchina.

L’app non invia comandi. Gli otto laboratori originali sono modelli semplificati per lo studio. Il laboratorio MuJoCo esegue episodi fisici con una policy reale e training per imitazione. Il training numerico non produce una policy di locomozione per hardware. I tempi inseriti nel calcolatore non sono misure fisiche.

## Laboratorio 3D e vista esplosa

Usa Laboratorio 3D per scegliere fra otto esperimenti, modificare i parametri e scorrere il tempo. In Anatomia, usa anche Apri editor 3D per modificare più giunti insieme. In Movimento, il comando è integrato in coordinate mondo con la camera che segue la posizione del bacino. Lo schema di passo non impone contatti o equilibrio. Il calcolo della latenza riguarda un singolo evento e usa una rete ipotetica in uscita. La risposta fisica inserita nel calcolatore separato non viene riprodotta dal gesto illustrativo.

Scomponi o trascina il cursore. Le mesh provengono dal file URDF. Gli assi, i collegamenti, la batteria e la scheda sono schemi didattici con posizioni di esplosione illustrative. Seleziona un elemento per leggerne nome, massa del link e limiti disponibili.

- examples.js contiene le funzioni eseguibili mostrate da course.js. Esegui node math.test.mjs per verificarne i risultati.
- deck.js e simulator.js gestiscono il tempo e il controllo della posa.
- inside.js e inspect.js gestiscono la scomposizione e la selezione.
- studio.css definisce lo stile dei nuovi controlli.
- node check.mjs --offline verifica il file autonomo generato con npm run offline.
