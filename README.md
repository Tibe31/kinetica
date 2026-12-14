# Kinetica · Unitree R1 EDU

## MuJoCo e percorso Physical AI

Su Windows apri **Avvia-Kinetica.cmd** per avviare [il laboratorio locale](http://127.0.0.1:8765/#mujoco). Il pulsante MuJoCo apre gli episodi fisici. Il percorso in sette tappe collega gli esperimenti, gli esercizi e la wiki locale. Consulta [installazione, training e prove](physics/README.md) per preparare un altro PC. La rete lungo1 e l’indice delle note sono privati e restano fuori dal repository.

## Guida statica

Dopo il primo clone esegui `npm ci` e `npm run offline` per generare il file autonomo. Apri Kinetica.html in Edge o Chrome recente con WebGL 2. Il file è autonomo per l’esploratore e gli otto moduli originali. MuJoCo e la wiki richiedono il server Python locale. Il browser conserva moduli salvati e quiz superati in localStorage. Il file locale e il server hanno archivi separati.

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
