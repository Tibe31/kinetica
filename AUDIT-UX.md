# Kinetica · Audit dell’interfaccia
14 dicembre 2026

## Risultato principale

La difficoltà più evidente era capire dove ci si trovava. Una pagina conteneva il modello 3D, il percorso di studio, i moduli e, durante una simulazione, il replay e i grafici. La voce Home restava evidenziata. Ora la barra superiore indica la sezione aperta e una prova lanciata dal percorso conserva la tappa di provenienza.

## Interventi effettuati

| Problema osservato | Modifica | Come verificarla |
|---|---|---|
| Le sette tappe comparivano anche sotto il laboratorio | Pagina Percorso separata, con una sola tappa aperta | Aprire MuJoCo e scorrere fino al fondo dei grafici |
| Dopo una prova si perdeva il punto di lettura | Ritorno alla tappa con i pannelli espansi durante la stessa sessione | Aprire la scheda degli 83 ingressi nella tappa 4, lanciare la prova e tornare alla tappa |
| Confusione tra tappe, quiz ed esperimenti | Percorso per le prove guidate, Moduli per lo studio con quiz, MuJoCo per l’esperimento libero | Controllare il titolo della pagina e la voce attiva. La percentuale in alto misura gli otto quiz |
| Su telefono varie tappe erano fuori schermo | Selettore delle sette tappe sui display stretti e indice laterale su desktop | Passare dalla prima all’ultima tappa senza scorrere in orizzontale |
| Le letture richiedevano Drive e sostituivano la lezione | 19 schede in linea, espandibili e ricercabili nel file offline | Cercare “chunk_size”, aprire la scheda ACT e tornare ai risultati |
| I comandi 3D e la simulazione fisica sembravano equivalenti | La barra del modello contiene Comandi 3D e Scomponi. MuJoCo ha una voce dedicata nel menu | Confrontare l’anteprima cinematica con una prova fisica |

## Contenuti

Le schede riprendono sezioni tecniche della guida Physical AI. Sono stati esclusi i rimandi tra note e i percorsi personali. Gli esempi esterni al laboratorio sono contestualizzati, in particolare il modello originale a 29 attuatori, la policy a 24 uscite e le configurazioni generiche di mjlab. I valori riportati dalle note descrivono gli esempi di provenienza. Non tutte le misure sono state riprodotte durante questo audit.

Le schede sono una copia statica. Per aggiornarle si modifica knowledge.json e si rigenera la build. Le modifiche successive in second-brain rimangono indipendenti.

## Secondo intervento

- **Replay.** Una sola barra segue lo scorrimento. Quando i controlli escono dalla pagina verso l’alto, restano disponibili pausa, velocità, tempo e ritorno al robot.
- **Confronto.** A è la prova precedente o una prova fissata nella sessione. B è la prova attuale. Le curve hanno una scala condivisa. La lettura della prima caduta usa come criterio il primo campione sotto 40 cm di quota del bacino. Lo spostamento lungo X può includere lo spostamento causato da una caduta.
- **Previsioni.** Una domanda facoltativa per ciascuna delle sette tappe precede la prova. Il riscontro usa le misure ottenute, porta al campione pertinente e rimane separato dal punteggio dei quiz. La prova di imitazione riguarda il bersaglio generato dal maestro prima di addestrare lo studente.

## Verifiche

Ispezione dell’interfaccia e prove automatiche in Edge con profilo desktop e viewport mobili. Navigazione offline verificata a 320, 390, 768, 1024 e 1366 pixel di larghezza. Controllati anche la ricerca, il pulsante Indietro, il ritorno alle tappe, le 19 schede, gli esercizi e il replay con MuJoCo. La valutazione è euristica. Non sono state svolte sessioni con utenti esterni o prove su telefoni fisici.
