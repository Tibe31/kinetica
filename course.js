import source from './examples.js?raw'
import * as examples from './examples.js'
export const depth=[
[
 ['Dalla spalla alla mano','Immagina due segmenti lunghi 20 e 22 cm. Con gomito disteso raggiungi 42 cm. Piegandolo di 90° la distanza diventa √(20² + 22²) ≈ 29,7 cm. La somma delle lunghezze è invariata. Sono misure di un esempio planare. Nel robot devi includere anche gli scostamenti tra gli assi.'],
 ['Come si accumulano le trasformazioni','Per ogni giunto componi T_mondo_figlio = T_mondo_genitore · T_origine · R(asse,q). La prima trasformazione porta il punto nel riferimento globale. T_origine usa xyz in metri e roll, pitch, yaw in radianti. L’ultima rotazione avviene attorno all’asse locale. Se scambi l’ordine, puoi far orbitare il gomito attorno al bacino.','Scomponi il modello. Segui le linee dai link agli assi arancioni. Ruota la spalla e osserva anche il sistema di riferimento del polso.'],
 ['Leggere i numeri del modello','Il ginocchio sinistro ha limiti URDF di 60 N·m per effort e 18,7 rad/s per velocity. Sono parametri del modello. Non dedurre che la coppia e la velocità massime siano disponibili simultaneamente. Il cursore vincola solo la posizione. Un salto di 1 rad in 20 ms richiederebbe in media 50 rad/s.','Seleziona left_knee e richiedi −60°. Il valore si ferma a circa −10°. Cerca la stessa riga nel file URDF collegato.'],
 ['joint', [160,-.17453,2.42600766],'Il risultato è in radianti. A 160° il riferimento supera il limite superiore.']
],
[
 ['Dal pixel al punto 3D','Usa una coppia rettificata con focale 500 px e base 0,06 m. Una disparità di 20 px dà 1,50 m, una di 19 px dà 1,58 m. A 5 px ottieni 6 m, a 4 px 7,5 m. Lo stesso errore di un pixel pesa molto di più in lontananza. Valuta l’incertezza prima di trattare una profondità come una misura esatta.'],
 ['Dall’immagine alla testa','Nel laboratorio le ascisse sono relative al centro ottico e positive verso destra. Nel riferimento del corpo, y è positivo verso sinistra. Per questo la rotazione usa il segno meno. Con uno scostamento di 250 px e focale 500 px il bersaglio si trova circa 26,6° a destra. Il modello trascura la traslazione fra camera e collo.','Mantieni fisso il centro e cambia soltanto la disparità. La profondità cambia mentre la direzione resta uguale.'],
 ['Allineamento temporale dei sensori','Durante una rotazione di 90°/s, un’immagine vecchia di 40 ms descrive una direzione spostata di 3,6°. Associa all’immagine la posa al tempo di esposizione. Conserva uno storico delle pose, trova i due campioni adiacenti e interpola l’orientamento con quaternion SLERP. Se manca un campione successivo, annota che stai estrapolando.'],
 ['stereo',[260,240,500,.06],'La funzione restituisce profondità in metri e imbardata in radianti. Prova anche due ascisse identiche per vedere il controllo della disparità.']
],
[
 ['Comando locale e traiettoria globale','Per un comando costante nel corpo, la velocità nel mondo vale ẋ = vx cos ψ − vy sin ψ e ẏ = vx sin ψ + vy cos ψ. L’orientamento ψ aumenta di ωt. Con vx = 0,4 m/s, vy = 0 e ω = 0,5 rad/s percorri un arco di raggio 0,8 m. In quattro secondi copri 1,6 m di arco. Lo spostamento in linea retta è inferiore.'],
 ['Dalla richiesta alla locomozione','Nel programma SDK2 la richiesta è client.SetVelocity(vx, vy, omega, duration). La funzione qui sotto integra la traiettoria ideale. Per visualizzare il passo, il browser alterna flessione delle ginocchia e oscillazione delle braccia. Un controllore fisico deve anche stimare il contatto, controllare il baricentro e adattare le forze.','Prova vx = 0 e vy = 0 con ω diverso da zero. Il corpo cambia orientamento nello stesso punto della griglia.'],
 ['Cosa fa lo smorzamento','Con q* = 0,4 rad, q = 0,3 rad, dq* = 0, dq = 0,5 rad/s, kp = 20 e kd = 2, il termine elastico vale +2 N·m e quello viscoso −1 N·m. La somma è +1 N·m con feedforward nullo. Se il giunto si allontana dal bersaglio il segno del termine viscoso cambia. Il calcolo illustra il modello PD e non prescrive guadagni.'],
 ['trajectory',[.4,0,.5,4],'La soluzione analitica gestisce anche la marcia rettilinea. Per ω = 0 il termine trasversale b si annulla.']
],
[
 ['Tre passaggi da distinguere','Il telecomando genera un input. Il robot incorpora i dati del radiocomando nello stato. Il programma legge lo stato e decide quale azione richiedere. Il tempo di arrivo di LowState non rivela quando il telecomando ha campionato lo stick. Per rilevare una pressione singola confronta stato attuale e precedente del pulsante, evitando di ripetere l’azione a ogni ciclo.'],
 ['Leggere un messaggio','Il ricevitore deve conoscere schema e tipo. In C++ l’esempio accede a low_state.motor_state()[slot].q(). Nella funzione JavaScript l’oggetto equivalente è una rappresentazione già decodificata. L’indice seleziona un elemento dell’array, non un offset in byte nel pacchetto DDS. Un valore mancante produce un errore invece di un angolo arbitrario.'],
 ['Verificare il cablaggio logico','La mappa R1 lascia alcuni slot inutilizzati. Nel file di esempio il gomito sinistro ha indice logico 17 e slot 18. Quello destro ha indice logico 22 e slot 25. Nella caviglia la stessa coppia di posizioni può rappresentare assi PR o attuatori AB. La demo assume PR.','Confronta 13, 14, 19 e 24. Annota a ogni passaggio il nome del giunto e lo slot mostrato.'],
 ['decode',[{motor_state:{15:{q:-.5}}},14],'Oggetto di prova sparso. Lo slot 15 contiene −0,5 rad per il primo asse della spalla sinistra.']
],
[
 ['Un evento tra due tick','A 50 Hz i tick ideali sono 0, 20, 40 ms. Un evento a 7 ms aspetta 13 ms. Con 5 ms di calcolo il risultato è pronto a 25 ms. Lo scrittore a intervalli di 2 ms lo invia a 26 ms. Con altri 20 ms di rete arriva a 46 ms, cioè 39 ms dopo l’evento. Questo esempio parte da un ingresso già disponibile al controllore.'],
 ['Scadenze mancate','Un’inferenza seriale che richiede 15 ms può produrre al massimo circa 66,7 risultati al secondo. Se chiedi 100 Hz e accodi tutti i campioni, ogni iterazione accumula altri 5 ms di ritardo. Il laboratorio segue un solo evento. Per studiare una coda registra l’età del dato usato, oltre alla durata del calcolo.','Cambia la policy da 50 a 100 Hz e lascia invariata la rete. Il primo tick utile passa da 20 a 10 ms.'],
 ['Misure ripetibili','Per il percentile empirico con rango superiore ordina N durate e scegli il campione alla posizione ceil(0,99N), contando da uno. Su 1000 misure il p99 è la 990ª. Riporta anche massimo e condizioni di carico. Un grafico degli intervalli nel tempo può rivelare picchi periodici nascosti dalla mediana.'],
 ['timing',[7,50,20,5],'I risultati sono timestamp in ms. Sottrai 7 dal tempo di arrivo per ottenere la latenza del comando.']
],
[
 ['Da un obiettivo a una funzione costo','Per una velocità normalizzata v ∈ {−1,+1} scegli a = θv. Con costo (a−v)² + λa² il minimo si trova imponendo la derivata nulla. Si ottiene θ = 1/(1+λ). A λ = 0 la policy imita il comando. A λ = 3 preferisce un quarto della velocità. Il costo quadratico dell’azione è una proxy dello sforzo, non una misura in joule.'],
 ['Dalla discesa del gradiente a PPO','Qui possiamo derivare direttamente il costo. In un rollout di locomozione campioniamo invece azioni da una distribuzione. PPO confronta la probabilità della stessa azione prima e dopo l’aggiornamento. Con vantaggio positivo 2, rapporto 1,4 e clipping a 0,2, il minimo tra 2,8 e 2,4 è 2,4. Questo limita l’incentivo a cambiare la distribuzione troppo rapidamente.'],
 ['Come leggere le curve di training','Registra reward per componente, durata media, cadute e scarto dal comando. Se la penalità di energia domina, restare fermo può dare un buon punteggio. Valuta la policy in condizioni fisse a checkpoint regolari. Usa comandi positivi, negativi e arresti. Una rete può funzionare bene in una direzione e fallire nella transizione.','Nel 3D confronta 0, 5 e 40 passi a λ = 0,2. A convergenza con comando 0,5 m/s percorri circa 1,67 m in 4 s.'],
 ['train',[40,.2,.1],'Ai valori predefiniti θ tende a 0,8333. Il ciclo calcola la media dei gradienti su due campioni.']
],
[
 ['Identificare una risposta','Per un gradino di ampiezza A, il modello del primo ordine risponde con A(1−exp(−t/τ)) dopo il ritardo. Dopo una costante di tempo raggiunge circa il 63,2% del riferimento e dopo tre circa il 95%. Un sistema che oscilla o supera il riferimento richiede un modello più complesso.'],
 ['Separare ritardo e lentezza','Nel confronto bilateralmente simmetrico il braccio destro cambia riferimento all’istante zero. Il sinistro inizia dopo il ritardo e si avvicina gradualmente. Con ritardo 300 ms e τ di 450 ms, a 750 ms l’errore è ancora circa 27,4°. I due lati sono un confronto visivo fra modelli.','Sposta il tempo a 750 ms. Aumenta il ritardo a 800 ms e verifica che il braccio sinistro non abbia ancora iniziato.'],
 ['Progettare una matrice di prove','Incrocia tre valori di ritardo con tre livelli di attrito e cinque seed. Ottieni 45 episodi per checkpoint. Mantieni identici i seed tra due checkpoint. Per ogni combinazione registra successo, errore RMS e percentuale di tempo in saturazione. Confronta la combinazione peggiore e la media, conservando un insieme di scenari separato per la verifica finale.'],
 ['transfer',[-1.3,750,300,450],'Gli angoli sono in radianti. Ritardo, tempo e costante devono avere la stessa unità.']
],
[
 ['Riprodurre senza nascondere il difetto','Il replay genera un campione ogni 100 ms ed elimina un intervallo a partire da 1 s. La funzione seleziona l’ultimo dato disponibile al tempo corrente. Interpolare attraverso il buco produrrebbe un movimento plausibile usando dati futuri che il controllore non aveva.'],
 ['Età del campione e soglia','Alle 1,6 s l’ultima misura può risalire a 0,9 s. L’età è 700 ms. Con soglia didattica di 200 ms è già scaduta. Arrivando un nuovo pacchetto puoi osservare un salto della posa. Il replay presume campioni ordinati e usa la stessa base temporale per acquisizione e riproduzione.','Imposta il buco a 900 ms. Scorri fra 900 e 1900 ms. Osserva il gomito e confronta la prima scadenza con la prima ripresa.'],
 ['Distinguere tre cause','Confronta timestamp di origine, arrivo e numero di sequenza. Se la sequenza è continua e gli arrivi sono raggruppati, indaga buffering e scheduling. Un salto di sequenza suggerisce un dato mancante o un riavvio. Se il tempo di origine non avanza, indaga la sorgente. Verifica prima che la sequenza sia definita dal produttore e che i contatori non siano andati in overflow.'],
 ['replay',[[{ms:900,q:.3},{ms:1900,q:.9}],1600,200],'Il campione a 1900 ms è nel futuro. Il risultato conserva q = 0,3 e segnala valid = false.']
]]
const snippets=source.split('// @example').slice(1)
export function enhance(i,launch){
 const article=document.querySelector('article')
 const headings=[...article.querySelectorAll('h3')].slice(0,3)
 for(const [k,h] of headings.entries()){
  const [title,p,task]=depth[i][k]
  h.nextElementSibling.insertAdjacentHTML('afterend','<details class="deep" open><summary>'+title+'</summary><p>'+p+'</p>'+(task?'<p class="focus">'+task+'</p>':'')+'</details>')
 }
 const [name,args,desc]=depth[i][3]
 const code=snippets[i].trim().replace('export ','')+'\n\nconsole.log('+name+'('+args.map(a=>JSON.stringify(a)).join(', ')+'))'
 article.querySelector('h2').insertAdjacentHTML('afterend','<button class="primary demoLink">Apri simulazione 3D →</button>')
 const lab=document.querySelector('#lab')
 lab.insertAdjacentHTML('beforebegin','<section><div class="row"><small>JAVASCRIPT · ESEGUIBILE</small><button id="copyCode">Copia codice</button></div><pre id="snippet"></pre><p>'+desc+'</p><button class="outline" id="execute">Esegui esempio</button><pre id="result" hidden></pre></section>')
 lab.insertAdjacentHTML('afterend','<button class="primary demoLink apply">'+([1,2,3,4,5].includes(i)?'Trasferisci parametri al 3D':'Apri esperimento 3D')+' →</button>')
 article.querySelectorAll('.demoLink').forEach(button=>button.onclick=()=>launch(button))
 article.querySelector('#snippet').textContent=code
 article.querySelector('#execute').onclick=()=>{
  const result=article.querySelector('#result')
  result.hidden=false;result.textContent=JSON.stringify(examples[name](...args),null,2)
 }
 article.querySelector('#copyCode').onclick=async e=>{
  const button=e.target
  try{await navigator.clipboard.writeText(code);button.textContent='Copiato ✓'}
  catch{window.getSelection().selectAllChildren(article.querySelector('#snippet'));button.textContent='Premi Ctrl+C'}
 }
}

