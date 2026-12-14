# Laboratorio di locomozione R1

## Avvio locale

Su questo PC fai doppio clic su Avvia-Kinetica.cmd nella cartella del progetto. Il server ascolta su http://127.0.0.1:8765/#mujoco. Chiudi la finestra del server per fermarlo. Tutti i calcoli avvengono sulla CPU. L’accesso alla rete serve per installare le dipendenze, aprire gli esercizi GitHub e leggere eventuali file di Drive non disponibili offline.

Per un altro computer usa PowerShell dalla radice con Node 24, uv e accesso alla tua copia della policy.

```powershell
npm.cmd ci
npm.cmd run build
uv venv --python 3.12 .venv
uv pip install --python .venv/Scripts/python.exe -r physics/requirements.txt
New-Item -ItemType Directory -Force .local
Copy-Item -LiteralPath 'C:\percorso\unitree-r1-experiments\unitree_rl_mjlab\policies\r1_velocity_lungo1\policy.onnx' -Destination .local/policy.onnx
.venv\Scripts\python.exe -m physics.server --open
```

Sostituisci il percorso della copia locale. La policy provata ha SHA-256 0190B03DB428C4533AA16413A763334ED508B5C7C6781EC801E17B6F97D9F4B4. Usa solo il modello fidato. Il codice di training dipende dalla struttura del suo grafo ONNX.

La wiki è facoltativa. Per indicizzare di nuovo le note esegui il comando seguente nella cartella del progetto. Il server rilegge l’indice a ogni richiesta. Aggiorna la scheda per ricaricare la lista nella pagina.

```powershell
Get-ChildItem -LiteralPath 'G:\My Drive\second-brain\wiki\physical-ai' -Filter '*.md' -File -Recurse | Select-Object -ExpandProperty FullName | ConvertTo-Json -AsArray | Set-Content -Encoding utf8 .local/notes.json
```

La directory .local è esclusa da Git. Contiene l’indice dei percorsi, la policy e lo studente salvato. Il server serve i file della build, calcola gli episodi e legge le sole note indicizzate su richiesta dalla propria origine. Il testo Markdown è mostrato come testo semplice. Non esporre la porta a Internet. Per condividere la guida statica usa solo dist o Kinetica.html. Il laboratorio fisico e la wiki richiedono il processo locale. I collegamenti agli esercizi richiedono accesso alla repo privata.

## Esperimenti riproducibili

1. Motori spenti, gravità a zero. Il corpo resta nella posa iniziale. Ripeti a 9,81 m/s². Il corpo cade.
2. Solo PD. Le articolazioni resistono, ma il riferimento fisso non corregge la perdita di equilibrio nel test base.
3. lungo1 a 0,45 m/s. La velocità sale in due secondi. Aspettati circa 1,92 m lungo X in sei secondi nella configurazione di riferimento. Seleziona un ginocchio e osserva le azioni alternate. La coordinata X è nel mondo e la camera segue il bacino.
4. Applica 65 N lungo Y a velocità zero. La perturbazione inizia a 3 s e dura 100 ms. Confronta con la stessa prova a forza zero. La quota del bacino inferiore a 40 cm è un criterio didattico di caduta.
5. Confronta due tick di ritardo con zero. Il vettore conserva l’azione appena inferita per il ciclo seguente. Il target applicato usa la coda. Nel modello il motore riceve la coppia PD a ogni sottopasso. La coppia mostrata è quella di attuazione calcolata da MuJoCo con i limiti del modello.
6. Addestra lo studente. Le prime N velocità tra 0,25, 0,65, 0, 0,85 e 0,35 m/s generano dimostrazioni in condizioni standard, indipendenti dai cursori di valutazione. A 50 Hz per quattro secondi sono 200 esempi per velocità. Un altro episodio a 0,45 m/s misura l’errore sulle azioni. La regressione ridge impara da zero l’ultimo strato del modello congelato. I pesi in .local/student.npz vengono sostituiti a ogni training. Servono ancora i primi strati del maestro. Non è un ciclo PPO da zero.
7. La prova finale dello studente usa le condizioni dei cursori. Il nuovo attore vede le conseguenze delle proprie azioni. Confronta il risultato con il maestro a parità di condizioni e non dedurre robustezza generale da una sola traiettoria.

## Architettura

- engine.py carica il modello [R1_C++.xml](https://github.com/unitreerobotics/unitree_mujoco/blob/1eb6642e3f3fdfb7fb13a9794fd6a2dd93ea0e7d/unitree_robots/r1/R1_C%2B%2B.xml) di Unitree, salvato come r1.xml con licenza BSD. Usa le mesh già disponibili in public/assets. A runtime elimina i corpi fittizi di compatibilità IDL e i sensori dichiarati, aggiunge il piano, imposta 5 ms, attrito uniforme e gravità. I 24 giunti sono mappati per nome. La testa è rigida.
- Il motore ricava giroscopio e gravità dal riferimento del bacino simulato. Ogni 20 ms forma 83 valori, normalizzati dalla rete. Nessun rumore sensoriale o traffico DDS reale. Il ritardo è una coda deterministica. La policy di riferimento proviene dal percorso [Unitree RL mjlab](https://github.com/unitreerobotics/unitree_rl_mjlab).
- train.py separa il codificatore dall’uscita, raccoglie dimostrazioni e stima la nuova testa lineare. Il modulo da terminale effettua un esperimento in memoria. Il server salva i pesi quando premi il pulsante.
- server.py gestisce un episodio alla volta. Ogni richiesta avvia un nuovo episodio. I 300 campioni da 0 a 5,98 s precedono ognuno quattro passi di [MuJoCo](https://mujoco.readthedocs.io/en/stable/python.html). Il browser riproduce il risultato calcolato e consente di scorrere i campioni. Cambiando un parametro premi Simula 6 s.
- physics.js applica la posa del bacino e i 24 angoli allo scheletro Three.js. I cerchi azzurro e arancio rappresentano le posizioni medie dei contatti pesate con le forze normali per sinistro e destro. Il verde indica la proiezione del centro di massa. Le collisioni sono quelle del modello fisico, non le superfici della grafica.

## Verifica

```powershell
.venv\Scripts\python.exe -m unittest physics.test_lab
.venv\Scripts\python.exe -m physics.train
node math.test.mjs
node check.mjs --offline
```

Con server e indice locale attivi puoi eseguire anche node check-physics.mjs. Questo test effettua un nuovo training con i parametri predefiniti e aggiorna lo studente salvato.
