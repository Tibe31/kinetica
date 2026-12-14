// Misure di riferimento ottenute da physics/compare.py. Nessun peso viene salvato.
const trials=[
 ['1 dimostrazione',-.36977554,1.894274,'Il maestro ha ricevuto un solo comando finale, 0,25 m/s. Lo studente ha visto 200 esempi.'],
 ['3 dimostrazioni',-.38638445,1.924175,'Alle prove a 0,25 e 0,65 m/s si aggiunge una prova da fermo. Lo studente ha visto 600 esempi.'],
 ['3 con λ alto',-.37973412,1.867502,'Stessi 600 esempi. Cambia soltanto λ, da 0,001 a 10. Il calcolo ora dà più importanza a mantenere piccoli i pesi. In questa prova la copia è meno precisa.']
]
const fmt=(n,d=2)=>n.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d})
const degrees=a=>(.30+.15*a)*180/Math.PI
export function explainTraining(node){
 node.innerHTML=`
 <h4>1 · Che cosa deve imparare lo studente?</h4>
 <p>Immagina di fermare il robot a metà passo. Il ginocchio sinistro è piegato di 22,65°. Il corpo si sta inclinando? Quanto velocemente si muove la gamba? Per decidere cosa chiedere ai motori, il robot usa anche queste informazioni.</p>
 <p>Una <b>policy</b> è la regola che trasforma ciò che il robot osserva e il comando che riceve in una decisione. Qui è una rete neurale. Ogni 20 millisecondi riceve 83 numeri e restituisce 24 suggerimenti, uno per giunto. Guardiamone uno.</p>
 <h4>2 · Prova a imitare un singolo comando</h4>
 <p>Al secondo 3,70 di una prova a 0,45 m/s il maestro vuole distendere il ginocchio. Propone −0,386. Il controllore converte quel numero in un angolo desiderato, partendo da 0,30 radianti e aggiungendo 0,15 volte la proposta. Ottiene 13,87°. Dopo 20 ms il ginocchio è arrivato a 22,39°. Ci vuole tempo per muovere una massa.</p>
 <div id="trials">${trials.map(([l],i)=>'<button data-trial="'+i+'">'+l+'</button>').join('')}</div>
 <div id="outcome" aria-live="polite"></div>
 <p>Questi sono risultati già misurati. I pulsanti cambiano il confronto senza allenare o salvare nulla. L’angolo confronta le decisioni sullo stesso identico istante del maestro. La distanza viene da una prova separata in cui lo studente guida da solo.</p>
 <h4>3 · Cosa fa “Addestra studente”?</h4>
 <ol>
 <li><b>Registra.</b> Il maestro lungo1 controlla il robot in MuJoCo. Per quattro secondi salviamo 50 volte al secondo ciò che osserva e le 24 risposte che dà. Una dimostrazione contiene quindi 200 esempi.</li>
 <li><b>Conserva una parte della rete.</b> Lo studente usa gli stessi calcoli iniziali del maestro per riassumere 83 dati in 128 numeri. Quella parte ha già imparato molto sulla camminata e resta invariata.</li>
 <li><b>Impara a dare le risposte.</b> Per ogni giunto il computer cerca come pesare i 128 numeri e quale valore fisso aggiungere. Sceglie i coefficienti che fanno assomigliare le risposte a quelle del maestro, su tutti gli esempi insieme. Sono 129 × 24 = 3.096 numeri da stimare.</li>
 <li><b>Verifica.</b> Prima lo studente risponde a una serie di osservazioni registrate a parte. Poi prende il controllo del robot. Se sbaglia un passo deve affrontare le conseguenze nella decisione successiva.</li>
 </ol>
 <details><summary>Che cosa cambia quando aumento λ?</summary><p>Ci sono due obiettivi. Il primo è ridurre la differenza tra la risposta del maestro e quella dello studente. Il secondo è evitare di usare coefficienti troppo grandi. λ, che si legge “lambda”, stabilisce quanto conta il secondo obiettivo. Un valore elevato può rendere la copia meno fedele. Inizia da 0,001.</p><p>Il metodo si chiama regressione ridge. Somma i quadrati degli errori e aggiunge λ volte la somma dei quadrati dei coefficienti. Il programma risolve direttamente il sistema di equazioni che minimizza questa quantità. Non servono migliaia di tentativi di camminata dello studente.</p></details>
 <h4>4 · E il maestro come ha imparato?</h4>
 <p>Durante il suo addestramento con <b>PPO</b>, il maestro ha imparato dalle conseguenze delle proprie azioni. Immagina che il compito sia avanzare a 0,45 m/s senza cadere.</p>
 <ol>
 <li>La rete che decide, chiamata <b>actor</b>, prova piccole variazioni dei comandi. Per esempio, può chiedere di piegare un po’ di più il ginocchio.</li>
 <li>MuJoCo calcola che cosa succede. L’ambiente assegna un punteggio, la <b>reward</b>, in base ai criteri scelti da chi ha costruito il compito. Avvicinarsi alla velocità richiesta può dare punti. Perdere stabilità può costarne.</li>
 <li>Conta anche il seguito. Un passo può sembrare buono oggi e causare una caduta tre passi dopo. La somma dei punteggi futuri, dando in genere meno peso a quelli lontani, si chiama <b>ritorno</b>.</li>
 <li>Durante il training una seconda rete, il <b>critic</b>, stima il ritorno atteso dalla situazione di partenza. Esempio semplificato, se prevedeva 5 punti e il ritorno è 8, la sorpresa positiva è +3. Questa è l’idea del <b>vantaggio</b>.</li>
 <li>Dopo molte prove, PPO rende più probabili le scelte che hanno fatto meglio del previsto e meno probabili quelle peggiori. Riduce l’incentivo a cambiare troppo le probabilità in un solo aggiornamento. Per camminare con la rete già addestrata basta la parte che decide.</li>
 </ol>
 <p><b>La differenza è nella domanda.</b> PPO chiede “Come è andata dopo questa scelta?”. L’imitazione chiede “Nella stessa situazione, cosa avrebbe scelto il maestro?”. Il pulsante di Kinetica usa la seconda domanda.</p>
 <h4>5 · Ripeti la prova</h4>
 <p>Apri il laboratorio. In “Come impara lo studente” scegli una dimostrazione e lascia λ a 0,001. Premi “Addestra studente”. Annota la distanza e ripeti con tre dimostrazioni. Ogni prova riparte dalla stessa rete di partenza e sostituisce lo studente precedente. Il maestro resta invariato.</p>`
 function choose(i){
  const [,a,x,note]=trials[i]
  node.querySelectorAll('[data-trial]').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  node.querySelector('#outcome').innerHTML=`<p>${note}</p><table><thead><tr><th>Misura</th><th>Maestro</th><th>Studente</th></tr></thead><tbody><tr><td>Risposta del ginocchio</td><td>−0,3862</td><td>${fmt(a,4)}</td></tr><tr><td>Angolo richiesto</td><td>13,87°</td><td>${fmt(degrees(a))}°</td></tr><tr><td>Avanzamento in 6 s</td><td>1,924 m</td><td>${fmt(x,3)} m</td></tr></tbody></table><p>Lo studente ha chiesto un angolo diverso di ${fmt(Math.abs(degrees(a)-degrees(-.38615662)),3)}°. In sei secondi ha percorso ${fmt(1000*(1.924432-x),1)} mm in meno.</p>`
 }
 node.querySelectorAll('[data-trial]').forEach((b,i)=>b.onclick=()=>choose(i))
 choose(0)
}
