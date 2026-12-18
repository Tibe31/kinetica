# Kinetica e Physical AI · Memoria per una nuova chat

Andrea · Ultimo aggiornamento 18 dicembre 2026 · Sintesi di lavoro della conversazione, con riferimenti verificati alle repository. Non è una trascrizione integrale. Se il codice è cambiato, verifica lo stato corrente prima di intervenire.

## Messaggio da dare al nuovo modello

> Sono Andrea. Rispondi in italiano. Sto costruendo Kinetica per diventare esperto di Physical AI lavorando su Unitree R1-EDU. Uso anche una wiki personale in Obsidian e una repository di esperimenti. Leggi questa memoria come contesto, poi segui la mia nuova richiesta. Prima di fare modifiche controlla le repository interessate, le istruzioni locali e il lavoro già presente. Preserva i miei esperimenti, le prove MuJoCo, i riferimenti al codice e i progressi salvati. Spiegami le cose partendo da un problema concreto e portami gradualmente fino alla matematica e al codice. Se manca un dato, distinguimi quello che hai verificato da quello che stai ipotizzando.

**Dove eravamo rimasti.** Il caso di studio del saluto è integrato sia nell’app sia nella wiki. La memoria è entrata nella repository con il commit `951f0df`. Il nuovo [AGENTS.md](AGENTS.md) chiede di leggerla all’inizio di ogni nuova chat su Kinetica e di aggiornarla nello stesso commit delle modifiche richieste. Ho verificato il branch e le modifiche locali. Questo aggiornamento riguarda solo la documentazione. La policy 73 → 14 resta una proposta da valutare con Andrea.

## 1. Dove trovare il lavoro

| Progetto | Posizione e riferimento | Funzione |
|---|---|---|
| [Kinetica](https://github.com/Tibe31/kinetica) | `C:\Users\Andrea\Documents\Develop\Mio\kinetica` · `main` · [b748f9f](https://github.com/Tibe31/kinetica/commit/b748f9f) | Corso interattivo, simulazioni, visualizzazioni e prove. La cartella è **kinetica** minuscolo. Il nome precedente era unitree-lab. |
| second-brain | `G:\My Drive\second-brain` · `develop` · `e99f7aa` | Wiki personale. La guida vive in `wiki\physical-ai`. Leggi prima `AGENTS.md`. |
| [unitree-r1-experiments](https://github.com/Tibe31/unitree-r1-experiments) | [Versione studiata 1961a1e](https://github.com/Tibe31/unitree-r1-experiments/tree/1961a1e/demos/stand_wave_mujoco) | Esperimenti originali di Andrea. Per nuove analisi confronta anche le modifiche successive. |

Il commit di Kinetica è stato pubblicato su `origin/main`. Nella chat è stato eseguito il commit della wiki senza push esplicito. Al controllo per questa esportazione, `develop` e il riferimento locale `origin/develop` risultavano allineati. Nessuna verifica remota in tempo reale. In passato Git ha segnalato un lock durante la manutenzione di second-brain, ma il commit è riuscito. Non rimuovere lock alla cieca.

Prima di intervenire, controlla `git status -sb`, `git log -1 --oneline` e il branch in ciascuna repository interessata. Andrea distingue spesso «committa entrambe» da «fai il push di Kinetica». Segui la richiesta corrente. Non dare per scontato che una richiesta relativa all’app riguardi anche la wiki. Questa memoria è versionata nella radice di Kinetica.

## 2. Che cosa vuole imparare Andrea

L’obiettivo è capire un robot dall’intenzione al movimento, riuscire a leggere un controller, diagnosticare una caduta e, col tempo, addestrare policy anche da terminale. Unitree R1-EDU è il caso concreto per imparare concetti trasferibili. L’app può illustrare tecniche complesse senza diventare un ambiente di sviluppo completo.

### Metodo didattico approvato

1. **Dai contesto.** Chi sta cercando di fare cosa? Qual è il problema fisico? Perché serve questo componente?
2. **Chiedi una previsione.** Fai variare un solo parametro. Spiega l’unità, cosa rimane fisso e quale segnale osservare.
3. **Mostra il risultato.** Preferisci due R1 sincronizzati, una sovrapposizione fra stato vero e stimato, un segnale che attraversa la rete o una timeline con pausa e avanzamento. Se indichi un istante preciso, chiarisci cosa accade lì e rispetto a quale evento misuri il tempo.
4. **Spiega il perché.** Distingui sensore, misura, osservazione, azione, bersaglio, coppia e movimento. Definisci i termini tecnici al primo uso. Non lasciare frasi come «l’actor campiona azioni» senza un esempio.
5. **Apri un livello tecnico facoltativo.** Formula con simboli e unità, sostituzione numerica, codice reale con percorso, ipotesi e limiti. Se il codice è pseudocodice, dichiaralo.
6. **Verifica la comprensione.** Chiedi di prevedere l’esito di una variante o di trovare il primo segnale che cambia. Spiega anche perché una risposta è sbagliata.

Esempi di ambiguità da evitare: «la rete sa dove andare» confonde pianificazione e locomozione. «Dopo otto lotti» non spiega quante esperienze contiene un lotto. «A 3,70 s» è poco utile se è soltanto il fotogramma scelto per l’esempio. Una callback che riceve dati e un ciclo periodico possono coincidere nel tempo senza che l’una avvii l’altro.

### Interfaccia e contenuto

- Stile futuristico scuro, verde lime, ciano e arancione. Mantieni leggibili testi, unità e legenda anche su schermi stretti.
- Guida introduttiva per il quadro generale, capitoli per lo studio, laboratori per sperimentare. Nei moduli usa **Comprendi → Sperimenta → Approfondisci → Verifica**.
- La prima schermata deve far capire cosa fare. Se un argomento richiede molte spiegazioni, crea una pagina dedicata e collegala con un rimando breve. Evita pulsanti equivalenti, doppie navigazioni, pannelli stretti e blocchi di testo permanenti.
- «Riprendi» deve dire cosa riprende. Riprodurre una traccia, ricalcolare una simulazione con parametri nuovi e addestrare lo studente sono operazioni diverse. Segnala se un replay rappresenta ancora i vecchi parametri.
- La home, l’indice per capitoli e la numerazione gerarchica sono stati semplificati più volte. Non reintrodurre il vecchio filtro per area, il banner della missione o il percorso guidato duplicato in MuJoCo.

## 3. Mappa del corso

Al commit indicato ci sono **25 moduli in 6 capitoli**, sei sfide e una diagnosi finale. Le sette prove guidate MuJoCo sono un percorso pratico distinto. Il numero mostrato all’utente è diverso dall’identificativo nell’URL e può differire dall’ID interno di salvataggio.

| Capitolo | Argomenti nell’ordine didattico | ID pubblici per `#modulo-N` |
|---|---|---|
| 1 · Come funziona un robot | Architettura, corpo e assi, percezione e stato | 0, 1, 2 |
| 2 · Dalle misure al movimento | PD, comunicazione e indici, tempo di risposta | 3, 4, 5 |
| 3 · La fisica del robot | Jacobiano, stima dello stato, dinamica e carico, contatti e frenata | 17, 16, 18, 19 |
| 4 · Come impara un robot | Policy, pesi e backpropagation, imitazione, RL, PPO, esempio PyTorch sul gomito | 6, 7, 10, 8, 9, 22 |
| 5 · Dalla simulazione al robot reale | Training, diagnosi dai log, sim-to-real, code e latenza | 13, 15, 14, 23 |
| 6 · Verso l’autonomia | Navigazione, presa, RL offline e modelli di imitazione, VLA, saluto | 20, 21, 11, 12, 24 |

Partenza rapida con il server locale: [guida introduttiva](http://127.0.0.1:8765/#introduzione), [corso](http://127.0.0.1:8765/#courses), [LAB 3D](http://127.0.0.1:8765/#lab3d), [MuJoCo](http://127.0.0.1:8765/#mujoco), [esercizi](http://127.0.0.1:8765/#esercizi), [diagnosi](http://127.0.0.1:8765/#sfida-7).

## 4. Modello mentale e numeri da preservare

Questi numeri descrivono il controller, il modello e le prove studiati. Evita di presentarli come specifiche universali del robot fisico.

### Chi decide cosa

Un operatore o un pianificatore può chiedere di avanzare a 0,45 m/s. La policy di locomozione sceglie come coordinare i giunti per seguire quella richiesta. Riconoscere la porta, scegliere un percorso o decidere di salutare richiede altri componenti. Il controller è il programma su PC o, in una possibile configurazione a bordo, su Jetson. È il controller che invoca il modello tramite ONNX Runtime. Il radiocomando è un’altra cosa.

```text
Sensori del robot oppure stato fisico di MuJoCo
  → bridge / interfaccia del robot
  → messaggio LowState pubblicato sul topic DDS rt/lowstate
  → OnLowState conserva l’ultimo messaggio
  → ReadState riordina le misure, BuildObs prepara gli ingressi
  → actor ONNX → azione → conversione in angoli bersaglio
  → eventuale composizione con un generatore di gesti
  → SetMotor e pubblicazione di LowCmd sul topic DDS rt/lowcmd
  → ricezione lato simulatore → PD → coppia → movimento → nuove misure
```

DDS è il middleware di comunicazione usato dai programmi partecipanti. Le librerie girano nei processi sui computer coinvolti. I topic sono canali logici con nomi come `rt/lowstate`. LowState e LowCmd indicano i messaggi, non i nomi completi dei topic. Un replay locale può usare lo stesso schema concettuale senza inviare pacchetti DDS.

### I due ritmi

Esempio ideale del controller DDS studiato, con una consegna puntuale ogni 5 ms e senza ritardo aggiunto. Le callback scattano all’arrivo dei messaggi. Non sono timer e non fanno partire automaticamente la policy ogni quattro ricezioni.

| Tempo | OnLowState se arriva un campione | ReadState | Nuova inferenza | LowCmd inviato | PD ricalcolato |
|---|---|---|---|---|---|
| 0 ms | sì | sì | A | A | sì |
| 5 ms | sì | sì | — | A | sì |
| 10 ms | sì | sì | — | A | sì |
| 15 ms | sì | sì | — | A | sì |
| 20 ms | sì | sì | B | B | sì |

Nel modello qui usato la policy lavora a 50 Hz e il passo fisico è 5 ms, cioè 200 Hz. Il PD può cambiare coppia quattro volte con il medesimo bersaglio perché cambiano posizione e velocità. La callback di ricezione del comando risponde all’arrivo di LowCmd. Nella simulazione diretta in memoria possono mancare del tutto le callback DDS.

**PD.** Per un giunto rotativo, `τ = kp(q* − q) + kd(dq* − dq) + τff`. L’uscita è una coppia richiesta in N·m, soggetta ai limiti del modello. Nell’esempio di Kinetica i guadagni vengono dalla configurazione della policy. Con `dq* = 0` e `τff = 0`, se q = 0,3 rad, q* = 0,4 rad, dq = 0,5 rad/s, kp = 20 e kd = 2, la coppia è 2 − 1 = **1 N·m**. La velocità desiderata nulla non blocca il giunto. L’errore di posizione lo spinge e il termine derivativo frena il moto.

**Ritardo.** Nel classico esempio di LAB 3D, pressione a 7 ms, lettura a 20, calcolo fino a 25, invio a 26, arrivo a 46. Dal pulsante all’arrivo trascorrono 46 − 7 = 39 ms. Solo 20 ms sono transito in rete. Il completamento del gesto è un evento ancora diverso.

### Policy e studente

- Il modello visuale R1 a 26 assi e la policy `lungo1` da 24 azioni hanno ordini e dimensioni diversi. Verifica nomi e mappa degli slot prima di collegare un indice a un giunto.
- `lungo1` usa 83 ingressi. I primi 11 sono velocità angolare del corpo, gravità proiettata, comandi e fase (3 + 3 + 3 + 2). Seguono 24 scarti angolari, 24 velocità e 24 azioni precedenti. L’uscita senza unità viene trasformata in `target = home + scale × action`.
- In `physics/train.py` lo studente imita il maestro. Si conserva l’estrattore di 128 caratteristiche di lungo1 e si aggiunge una costante per il bias. Si apprendono solo i pesi finali 129 × 24 mediante regressione ridge sulle azioni del maestro. Dimostrazioni di 4 s a velocità scelte in ordine fra 0,25, 0,65, 0, 0,85 e 0,35 m/s. Test a 0,45 m/s. Confronta errore sulle azioni e stabilità del cammino, che misurano cose diverse.
- PPO è un altro metodo. L’actor produce la politica, il critic stima il ritorno durante il training. Il laboratorio del gomito mostra pesi da training PyTorch. Gli esempi di lotti del gomito e di mjlab per l’umanoide usano configurazioni diverse.

## 5. Ultima estensione completata · Il saluto

Entra dal [modulo 6.5](http://127.0.0.1:8765/#modulo-24). Le sei pagine `#saluto-1` … `#saluto-6` coprono confronto A–E, assegnazione dei giunti, training mjlab, robustezza, orchestrazione e ricompense.

**Due progetti da distinguere.** Nella demo `greet_unitree_mujoco` il robot sospeso usa camera e YOLO per decidere quando salutare. In `stand_wave_mujoco` il robot è a terra e il gesto parte a tempo. La domanda è se riesce a reggersi. Nella pagina di orchestrazione di Kinetica i pulsanti simulano il rilevatore. Non è stato eseguito un VLA.

| Prova | Condizioni | Replay Kinetica senza DDS |
|---|---|---|
| A | Fermo, nessun gesto | In piedi |
| B | Saluto da fermo, misure visibili | Caduta a 1,60 s |
| C | Saluto a 0,30 m/s, misure visibili | Caduta a 2,16 s |
| D | Saluto da fermo, maschera | In piedi |
| E | Saluto a 0,30 m/s, maschera | In piedi |

Il tempo zero corrisponde all’avvio previsto del saluto, dopo 5 s di simulazione. La soglia di caduta è il bacino sotto 40 cm. La [guida DDS originale](https://github.com/Tibe31/unitree-r1-experiments/blob/1961a1e/demos/stand_wave_mujoco/docs/guida.md) riporta tempi e ripetizioni propri. Non usare le prove ripetute quasi identiche come stima del rischio reale.

**La prova più istruttiva.** In [Due R1 a confronto](http://127.0.0.1:8765/#saluto-1) scegli «Da fermo» e «Braccio su». A 0,80 s B e D ricevono −2,20 rad sulla spalla. L’azione ONNX del ginocchio sinistro vale circa 1,70 in B e 0,20 in D. La rete usa insieme le osservazioni del corpo. Le traiettorie si sono già evolute, quindi questo confronto non isola una singola inferenza.

- D ed E azzerano solo la copia degli scarti e delle velocità dei cinque giunti del braccio destro fornita alla rete. Restano 83 ingressi. Il PD continua a usare le misure fisiche.
- Il controller salva `last_action` prima di sostituire i cinque bersagli. In D l’azione della spalla a 0,80 s è 0,20411. A 0,82 s quel numero compare in `last_action`. Non confonderlo con l’angolo del generatore.
- D supera singolarmente 40 ms di ritardo sul comando, 1 kg aggiunto al polso e kp/kd ×0,85. Insieme provocano una caduta locale a 4,18 s. La precedente prova di cammino con ritardo sull’azione aveva condizioni diverse. 40 ms non sono una soglia generale.
- **Progetto ancora da addestrare.** 73 ingressi = 11 + 24 + 24 + 14. La memoria scende a 14 perché l’actor guiderebbe 12 giunti delle gambe e 2 del busto. Un generatore guiderebbe le due braccia, 10 bersagli. Le braccia rimangono osservabili. Il vecchio ONNX non può ricevere direttamente 73 valori.
- Lo schema mjlab illustra 2.048 ambienti × 24 decisioni = 49.152 transizioni per lotto. Il pannello dei premi ricalcola una classifica di replay a pesi della rete fissi. Se si premia soltanto il risparmio vince A, che non saluta.

## 6. Come intervenire sul codice

In Kinetica leggi `README.md`, `VERIFICA-CORSO.md` e `physics/README.md`. Stack JavaScript, Vite, Three.js, Python, MuJoCo e ONNX Runtime. Su questo PC `Avvia-Kinetica.cmd` avvia il laboratorio locale su `127.0.0.1:8765`. Il file autonomo `Kinetica.html` incorpora replay e contenuti. Le nuove simulazioni personalizzate richiedono il server Python e i pesi locali `.local/policy.onnx`, esclusi dal repository. Non presumere che un clone nuovo contenga la policy.

| Cambiamento | Dove iniziare |
|---|---|
| Capitoli, numerazione, navigazione e quiz | `mission.js`, `main.js`, `reader.js`, `trials.js`, `index.html` |
| Lezioni ed esempi 3D | `module-studies.js`, `module-lab.js`, `lesson-models.js`, `lesson-view.js`, `learning.js`, `advanced.js` |
| Simulazione, studente e API | `physics/engine.py`, `physics/train.py`, `physics/server.py` |
| Saluto | `wave-study.js`, `wave-view.js`, `wave-plot.js`, `wave-exercises.js`, `wave.css`, `physics/wave.py`, `wave-traces.json` |

Comandi utili in PowerShell dalla radice di Kinetica. Scegli i controlli pertinenti. La build offline deve precedere i test che aprono il file autonomo.

```powershell
npm.cmd run offline
node check-mission.mjs
node check-learning.mjs
node check-wave.mjs
npm.cmd test
.\.venv\Scripts\python.exe -m unittest physics.test_wave
git diff --check
```

I test browser usano Playwright con Edge. Per rigenerare intenzionalmente le tracce del saluto usa `.\.venv\Scripts\python.exe -m physics.wave` prima della build. Verifica eventuali differenze rispetto ai valori documentati. Nella sessione di sviluppo sono stati provati i sei pannelli, il quiz, la vista a 320 px, i replay, l’API locale e la navigazione dei moduli.

## 7. Come mantenere la guida personale

Parti da `wiki/physical-ai/unitree/Unitree R1 - Percorso completo in sintesi.md` e `unitree/fondamenti/Unitree R1 - Guida Introduttiva.md` sotto `wiki/physical-ai`. Le pagine fondamentali trasversali stanno anche in `wiki/physical-ai/fondamenti`.

- La spiegazione centrale del saluto è in `unitree/applicazioni/Unitree R1 - Salutare senza perdere l’equilibrio.md`. Mantieni separata la precedente demo camera/YOLO con robot sospeso.
- La proposta 73 → 14 è in `unitree/task/Architettura di un task RL con MuJoCo e mjlab.md`. L’esempio sul punteggio è in `unitree/task/Unitree R1 - Ricompense di Unitree-R1-Flat.md`.
- Proteggi i riferimenti agli esercizi personali, script, risultati e limiti. Quando due numeri sembrano contraddirsi, verifica velocità, simulatore, punto in cui si introduce il ritardo, unità e origine dei tempi.
- Aggiorna la pagina che già spiega il concetto. Se serve un nuovo caso di studio, crea una pagina centrale e usa rimandi contestuali. Andrea preferisce evitare copie di backup dentro il wiki perché usa Git.
- Segui `AGENTS.md` per frontmatter, wikilink Obsidian, aggiornamento di `wiki/index.md` e aggiunta in fondo a `wiki/log.md`. Controlla che pagine e intestazioni citate esistano. Quando porti una nozione nell’app, rendila leggibile senza accesso alla wiki privata.

## 8. Possibili passi successivi, solo se richiesti

- Isolare l’effetto della maschera eseguendo due inferenze sullo stesso identico stato, poi confrontarlo con la divergenza dei replay completi.
- Provare separatamente il ruolo di `last_action` con una variante controllata. Non attribuirle la causa della caduta senza misurarla.
- Valutare il task 73 → 14, definire criteri di successo e test su perturbazioni non viste prima di avviare un nuovo training.

Le prove descritte sono in simulazione. Nessuna di queste osservazioni certifica comportamento o sicurezza su un esemplare fisico.
