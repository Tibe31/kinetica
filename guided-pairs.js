// Frame, control, two settings, prediction and interpretation. Other controls use the lesson defaults.
const pairs={
 0:[100,0,0,-40,'Puoi spostare la mano lasciando il gomito a 90°?',
 'Guarda il polso alla fine dei due secondi. Nelle due pose il gomito forma lo stesso angolo. Ruotando la spalla sposti anche il punto da cui parte l’avambraccio. Per conoscere la posizione della mano devi quindi combinare tutte le rotazioni che la precedono.'],
 1:[25,1,1,.25,'Una lettura più stabile è sempre più fedele al gesto?',
 'A mezzo secondo il gomito è a 60°. Con α = 1 la stima segue ogni lettura, compreso il rumore. Con α = 0,25 incorpora solo un quarto della differenza rispetto alla stima precedente. La linea è più liscia ma in salita tende a restare indietro. A 2 s controlla anche lo scarto dovuto allo zero del sensore.'],
 2:[10,2,1,6,'Perché lo stesso comando fa piegare il gomito a velocità diverse?',
 'Partiamo da 30° e chiediamo 70°. A velocità zero il regolatore richiede 16 × 0,698 ≈ 11,17 N·m. Entrambi i limiti tagliano la richiesta iniziale. Confronta la posa dopo 0,20 s e torna a zero per distinguere la coppia richiesta da quella che il motore può applicare.'],
 3:[35,0,3,9,'Quale ginocchio descrive il numero che leggi?',
 'Confronta le due gambe nello stesso istante. Passando da sinistra a destra cambia il punto verde. Segui gli indici nel diagramma. LowState riporta l’angolo misurato e LowCmd contiene la meta del controllore. Confrontali sullo stesso lato. Le due gambe si trovano in fasi diverse del passo.'],
 4:[35,0,0,1,'Quale scelta sta usando il motore?',
 'La policy decide ogni 20 ms. Con due decisioni di ritardo applichi la scelta di 40 ms prima. Leggi “Ora” e “Usata” nella stessa prova. Fra le due prove può cambiare anche la decisione appena calcolata, perché i comandi precedenti hanno già modificato il corpo. Qui misuri il tempo in coda, mentre nel LAB 05 parti dalla pressione di un pulsante.'],
 5:[50,0,1,.95,'Quanto pesa oggi un premio ricevuto fra un secondo?',
 'Il conto parte a 3 s. A 4 s sono trascorse 50 decisioni. Con γ = 1 conservi tutto il premio. Con 0,95 resta 0,95 elevato alla cinquantesima, circa il 7,7%. Il robot cammina nello stesso modo perché stai rivalutando un episodio registrato. Cambia la somma usata per giudicarlo.'],
 6:[25,0,0,300,'Mezzo secondo sul cronometro equivale a mezzo secondo di movimento?',
 'La spalla destra mostra la meta. Con 300 ms di attesa la sinistra a 500 ms ha avuto solo 200 ms per muoversi. Senza ritardo ne ha avuti 500. La velocità di recupero è la stessa. Confronta lo scarto, poi avanza fino a 2 s.'],
 7:[50,2,0,1,'Se il grafico della misura si appiattisce, si è fermato anche il gomito?',
 'A 0,60 s iniziano a mancare i dati. A 1 s l’ultima misura risale a 0,58 s, quindi ha 420 ms. Le due viste mostrano ciò che sa il controller e ciò che è successo nel simulatore. A 1,20 s la comunicazione riprende. Il salto della lettura riassume i movimenti che non hai osservato.'],
 9:[60,0,0,3,'Che cosa tiene in piedi il bacino?',
 'Osserva l’altezza dopo 1,20 s. A motori spenti la gravità agisce senza coppie attive. Con la policy lungo1 il controllore aggiorna continuamente i riferimenti dei giunti. La linea a 40 cm è la soglia scelta per segnalare una caduta in questa prova. Superarla non basta per dimostrare una camminata stabile.'],
 10:[100,0,1,2,'Quanto recupera il gomito con un aggiornamento in più?',
 'Il maestro passa da 20° a 60°. Con passo 0,5 il peso iniziale zero recupera metà della distanza da 1 a ogni aggiornamento. Prima vale 0,5 e ottieni 40°. Poi vale 0,75 e ottieni 50°. L’errore scende da 20° a 10°. Il tempo del gesto resta di due secondi.'],
 11:[100,0,60,75,'Il punteggio PPO può restare uguale anche se cambia il gesto?',
 'Con estrazione 65%, una probabilità del 60% produce il gesto corto, una del 75% quello ampio. La probabilità iniziale era 50%. I rapporti sono 1,2 e 1,5. Con vantaggio +2 il punteggio limitato si ferma a 2,4 in entrambi i casi. Il limite agisce sul premio per la modifica, senza bloccare la scelta della rete.'],
 12:[100,0,1,2,'Imitare meglio il ginocchio garantisce la stessa posizione del bacino?',
 'Una dimostrazione di 4 s a 50 Hz contiene 200 esempi. Tre ne danno 600. Controlla prima lo scarto del ginocchio dal maestro, poi lo spostamento del bacino in millimetri. Piccole differenze ripetute cambiano gli appoggi e quindi le misure che lo studente riceve al passo successivo.'],
 13:[65,0,25,5,'Perché il braccio continua verso la vecchia meta?',
 'A 1,10 s la richiesta passa da 90° a 30°. Con 25 azioni da 20 ms il piano si rinnova ogni mezzo secondo, quindi aspetta fino a 1,50 s. Con cinque azioni osservi ogni 100 ms e vedi subito la modifica. A 1,30 s confronta il piano in uso con l’angolo già raggiunto.'],
 14:[80,1,0,1,'La frase “indica il rosso” identifica sempre lo stesso braccio?',
 'Lascia invariata l’istruzione e scambia i colori. La frase seleziona l’oggetto, la scena ne determina il lato. Ora abbassa la confidenza al 79%. Il gesto viene bloccato sotto l’80%. Qui è una regola programmata per illustrare il passaggio dalla percezione all’azione.'],
 15:[55,1,0,1,'Come misuri l’effetto di una spinta dopo che è finita?',
 'La forza laterale vale 65 N per cinque intervalli da 20 ms a partire da 3 s. A 4,10 s è già tornata a zero. Confronta lo spostamento laterale con la prova indisturbata. Lo scarto massimo conserva la deviazione peggiore anche quando il robot ha già recuperato.'],
 16:[100,0,0,3,'Come si accumula un errore di velocità?',
 'In due secondi una velocità sovrastimata di 18 cm/s aggiunge circa 36 cm. La copia azzurra mostra dove il robot crede di essere. Il filtro confronta la previsione con misure periodiche e stima anche l’errore sistematico del sensore. Leggi lo scarto residuo, poi prova a diradare le misure.'],
 17:[100,0,5,28,'Se chiedi alla mano di avanzare, quanto manca davvero al bersaglio?',
 'Conserva i 5 cm richiesti in altezza. Il programma cerca piccole rotazioni che riducano la distanza dal bersaglio. Guarda polso e punto di arrivo. Anche quando X sembra corretto controlla il residuo in tre dimensioni. Un errore dopo 100 passi descrive il risultato del calcolo entro quei limiti.'],
 18:[100,0,0,1,'Come può restare un errore se il motore sta già spingendo?',
 'Il carico da 600 g tende ad abbassare il braccio. Nel PD, quando la velocità è zero, serve uno scarto per generare una coppia che contrasti il peso. Il PID accumula anche gli errori passati. Confronta lo scarto a 2 s e poi guarda la risposta al disturbo fra 0,80 e 1,10 s.'],
 19:[50,0,.4,.75,'Il centro di massa è dentro la base. Basta per restare in equilibrio?',
 'A 1 s la base di appoggio va da −10 a +10 cm. Il punto ZMP indica dove dovrebbe agire la risultante al suolo nel modello semplificato. Aumentando l’accelerazione quel punto può uscire prima del centro di massa. Un margine negativo segnala che l’appoggio ipotizzato non basta per quel moto.'],
 20:[50,0,1,2,'Se chiudi un passaggio, il percorso diventa sempre più lungo?',
 'Guarda il robot dall’alto dopo tre tratti. Le due deviazioni passano su lati opposti dello stesso ostacolo. Conta i tratti fino alla meta. Entrambi i percorsi costano sei mosse perché la griglia assegna lo stesso costo a ogni spostamento. Il pianificatore sceglie le celle, senza decidere le coppie dei motori.'],
 21:[85,0,6,30,'Che cosa decide se l’oggetto segue la mano?',
 'A 1,30 s il simulatore controlla se il polso è a meno di 1,5 cm dall’oggetto. A 1,70 s osserva se le due quote salgono insieme. Spostando il bersaglio cambia la distanza al momento del controllo. La presa è un aggancio virtuale che non misura la forza delle dita.'],
 22:[50,0,1,3,'Quale mossa sceglie la rete quando è già sulla meta?',
 'Con due lotti il gomito resta a 0,70 rad. Dopo venti raggiunge 1,10 rad in dieci mosse. Ora leggi le probabilità della mossa 11. Aumentare prevale su restare fermi, quindi il gomito supera il bersaglio. Tornando a 2 s lo vedi di nuovo sulla meta. Il solo fotogramma finale nasconde l’oscillazione.'],
 23:[50,1,0,1,'Quale fotografia del corpo sta usando la rete a 1 s?',
 'Arriva un campione ogni 20 ms e il calcolo ne richiede 35. In ordine di arrivo il programma elabora anche i campioni rimasti in coda. Scegliendo il più recente ne salta alcuni. Sottrai “Dato” da “Tempo” e confronta l’età delle due risposte. Il calcolo dura sempre 35 ms.'],
 'Azimut ed EKF':[100,0,0,2,'Perché due robot nello stesso punto guardano in direzioni diverse?','Un errore di 15° al secondo diventa circa 30° in due secondi. Il filtro EKF confronta la direzione prevista con una misura esterna e corregge anche il bias, cioè la parte sistematica dell’errore. Osserva le spalle dall’alto.'],
 'Jacobiano in cammino':[35,0,0,2,'Perché cambia la velocità stimata se il passo resta identico?','Dividendo lo spostamento del polso per 200 ms ottieni una media su un tratto più lungo rispetto a 40 ms. Il prodotto Jv descrive invece la velocità in quell’istante. Osserva la differenza durante il cambio di direzione.'],
 'LQR e MPC':[40,0,1,2,'Il gomito può partire prima che cambi il riferimento?','Con l’anteprima il controllo predittivo conosce i prossimi 300 ms. A 0,80 s può già preparare il movimento. L’altro regolatore conosce solo l’obiettivo corrente. La differenza nasce dalle informazioni disponibili.'],
 'Inerzia e momento':[35,0,0,1,'Quanto conta il resto del corpo quando pieghi il ginocchio?','Prima confronta il contributo locale con quello completo. Le altre articolazioni possono perfino invertirne il segno. Poi guarda il momento angolare attorno a X. È un’altra grandezza fisica, quindi leggi la nuova unità prima di interpretare la curva.'],
 'Corpo intero':[100,0,0,1,'Lo stesso avanzamento del polso richiede di spostare i piedi?','Se la base è libera, il calcolo può traslare anche le caviglie. Vincolando piedi e centro di massa costringi il corpo a usare le altre articolazioni. Confronta lo spostamento delle caviglie in millimetri con le linee fisse sul terreno.']
}

export function guidedPair(id,study,model,box,apply){
 const [frame,index,a,b,question,answer]=pairs[study.label]??pairs[id]
 const [name,options]=model.controls[index]
 const label=v=>Array.isArray(options)?options[v]:String(v).replace('.',',')
 const node=document.createElement('details')
 node.className='pairGuide'
 node.innerHTML=`<summary>${question}</summary><p>Confronta due prove. Ogni pulsante ripristina gli altri parametri iniziali e ferma il modello allo stesso istante.</p>
 <strong>${name}</strong><div class="signalStops pairButtons"><button>A · ${label(a)}</button><button>B · ${label(b)}</button></div>
 <p>${answer}</p>`
 box.querySelector('.labBoard').before(node)
 const buttons=[...node.querySelectorAll('button')]
 buttons.forEach((button,j)=>button.onclick=()=>apply(frame,index,j?b:a))
 return (k,values)=>buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(k===frame&&model.controls.every((ctrl,n)=>values[n]===(n===index?(j?b:a):Array.isArray(ctrl[1])?ctrl[2]:ctrl[3])))))
}
