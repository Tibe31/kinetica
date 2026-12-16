import data from './engineering-traces.json'
import trace from './lesson-traces.json'
import script from './physics/engineering.py?raw'
import {attachLab} from './module-lab.js'

const fmt=(x,n=2)=>x.toFixed(n).replace('.',',')
const joints=q=>Object.fromEntries(trace.names.map((name,j)=>[name.replace(/_joint$/,''),q[j]]))
const walk=(k,joint='left_knee')=>{
 const {q,t,base}=trace.traces[0][k]
 return {joint,angles:joints(q),t,base,displacement:base[0]-trace.traces[0][0].base[0]}
}
const heading={
 label:'Azimut ed EKF',title:'Quando il robot sbaglia direzione',
 why:'La prima prova chiedeva quanta strada hai fatto. Ora immagina di sbagliare l’orientamento della base. Le due copie condividono la stessa posizione. Ruota la scena verso l’alto per vedere la direzione delle spalle.',
 path:['Velocità di rotazione','Previsione','Direzione esterna','Correzione'],
 basis:'Camminata MuJoCo con sensori sintetici. Il riferimento esterno misura due componenti di una direzione ogni 200 ms. La velocità di azimut deriva da differenze angolari con bias di +15°/s e rumore σ = 1°/s.',
 watch:'Ferma a 5 s. L’integrazione libera sbaglia di circa 30°. Confronta la correzione a guadagno fisso con l’EKF. Leggi anche il bias stimato. La copia azzurra mostra solo l’errore di rotazione attorno alla verticale.',
 table:[['Metodo','Azimut finale','Errore firmato'],['Integrazione','31,59°','+30,31°'],['Complementare','3,75°','+2,46°'],['EKF','1,18°','−0,10°']],
 detail:[
 ['1 · Che cosa correggiamo?','Lo stato contiene azimut ψ e bias b. In radianti la previsione è ψ⁻ = ψ + (ω − b) Δt. Manteniamo b costante. La direzione prevista è h = [cos ψ, sin ψ]. Un riferimento continua a puntare quasi nello stesso verso passando da +179° a −179°. L’uso di due componenti evita un falso salto di 358°.'],
 ['2 · Perché serve la E di EKF?','La misura curva con l’angolo. Per una piccola rotazione δ, cos(ψ + δ) ≈ cos ψ − δ sin ψ, sin(ψ + δ) ≈ sin ψ + δ cos ψ. Il Jacobiano H ha prima colonna [−sin ψ, cos ψ] e seconda colonna nulla, perché il sensore non legge direttamente il bias. È una linearizzazione locale.'],
 ['3 · Come si aggiorna il bias?','Propaga la covarianza con P⁻ = FPFᵀ + Q, dove F ha righe [1, −Δt] e [0, 1]. La matrice K = P⁻Hᵀ(HP⁻Hᵀ + R)⁻¹ trasforma lo scarto fra misura e direzione prevista in una correzione sia di ψ sia di b. Il filtro complementare applica invece metà dell’errore angolare e lascia invariato il bias.'],
 ['4 · Il limite della prova','La gravità da sola non informa sull’azimut. Qui forniamo una direzione esterna sintetica, come un riferimento noto nel mondo. Per un sistema inerziale a sei gradi di libertà occorrerebbe stimare anche l’assetto completo.']
 ],
 checks:[['Perché la stima libera sbaglia di circa 30°?','15°/s per 2 s, più il rumore.'],['L’EKF conosce già il bias imposto?','Parte da zero. La correlazione fra errori di angolo e bias lo aiuta a ricostruirlo.']],
 model:{start:100,guides:'Mostra la direzione stimata',controls:[['Osservatore',['Solo integrazione','Filtro complementare','EKF · azimut e bias'],0]],keys:['MuJoCo','Stima'],unit:'°',
 compute:([i])=>data.heading[i].map(([truth,estimate,b],k)=>({...walk(k),ghost:0,yawError:(estimate-truth)*Math.PI/180,plot:[truth,estimate],
 values:['Errore '+fmt(estimate-truth)+'°',i===2?'Bias stimato '+fmt(b)+'°/s':'Bias non stimato',i&&k&&k%10===0?'Correzione':'Integrazione']}))}
}
const jacobian={
 label:'Jacobiano in cammino',title:'Quanto del movimento del polso viene dalla base?',
 why:'Il polso avanza perché ruota il braccio oppure perché il bacino lo trasporta? Ferma il movimento e separa i due contributi. La freccia arancione è la componente della velocità del polso lungo X del mondo.',
 path:['Posa','Jacobiano','Velocità del polso','Verifica numerica'],
 basis:'MuJoCo, traiettoria lungo1. La freccia indica velocità, con lunghezza grafica equivalente a 0,4 s a velocità costante. Il disegno segue la base, i numeri usano il mondo.',
 watch:'Mantieni fisso l’istante scelto. Allarga la finestra della differenza finita. La velocità istantanea Jv rimane invariata mentre cambia la media stimata fra le due posizioni.',
 table:[['Esempio registrato','Operazione','m/s'],['Base libera','Prime sei colonne × velocità della base','0,38856'],['Giunti','Altre 24 colonne × velocità articolari','0,08483'],['Totale','Somma dei due termini','0,47339']],
 detail:[
 ['1 · Dal piccolo spostamento alla velocità','Dividi Δp ≈ J Δq per Δt. Nel limite ottieni ṗ = Jv. MuJoCo memorizza la posa libera con tre coordinate e quattro componenti di un quaternione, ma le velocità della base sono sei. Il Jacobiano traslazionale del polso ha 3 righe e 30 colonne. Il vettore delle posizioni ha 31 componenti.'],
 ['2 · Perché si sommano le due parti?','Una moltiplicazione matrice-vettore somma i contributi di tutte le colonne. Separare le prime sei lascia il contributo di traslazione e rotazione della base. La differenza comprende anche il busto. Chiamarla velocità del solo gomito sarebbe fuorviante.'],
 ['3 · Un controllo indipendente','Nel campione di esempio sottrai la posizione X di 20 ms prima da quella di 20 ms dopo e dividi per 0,04 s. Ottieni 0,46829 m/s. Con 100 ms per lato trovi 0,54057 m/s. Ai bordi usiamo la finestra disponibile, più corta e asimmetrica.']
 ],
 checks:[['Una mano ferma rispetto al busto può avere velocità nel mondo?','Sì, il movimento della base e del busto può trasportarla.'],['Perché 31 posizioni e 30 velocità?','Il quaternione unitario ha quattro componenti ma solo tre gradi di libertà.']],
 model:{start:35,guides:'Mostra velocità lungo X',controls:[['Semifinestra',['20 ms','60 ms','100 ms'],0]],keys:['Jv','Differenza finita'],unit:'m/s',
 compute:([i])=>data.walk.map((r,k)=>{
  const width=[1,3,5][i],lo=Math.max(0,k-width),hi=Math.min(100,k+width)
  const speed=(data.walk[hi][1]-data.walk[lo][1])/((hi-lo)*.02)
  return {...walk(k,'left_wrist_roll'),velocity:r[4],plot:[r[4],speed],values:['Base '+fmt(r[7],4)+' m/s','Giunti '+fmt(r[4]-r[7],4)+' m/s','Finestra '+(hi-lo)*20+' ms']}
 })}
}
const control={
 label:'LQR e MPC',title:'Quando conviene iniziare a frenare?',
 why:'Il gomito deve passare da 0,35 a 1,15 rad a 0,80 s. Confronta due controllori che scoprono il cambio al momento dello scatto. Poi concedi a MPC di conoscere in anticipo il riferimento futuro.',
 path:['Posizione e velocità','Modello','Costo','Coppia','MuJoCo'],
 basis:'Modello MuJoCo di R1 con solo il gomito sinistro libero. Contatti e attrito secco disattivati, smorzamento viscoso mantenuto e gravità compensata. Limite ±0,7 N·m sulla correzione oltre la compensazione.',
 watch:'A 0,80 s solo il controllore con anteprima ha già iniziato la salita. A 1 s confronta velocità e coppia. Una coppia negativa durante la salita può indicare che il controllore sta frenando.',
 table:[['Controllore','Angolo a 0,80 s','Picco nella prova'],['LQR saturato','0,350 rad','1,224 rad'],['MPC a riferimento attuale','0,350 rad','1,153 rad'],['MPC con anteprima','0,791 rad','1,153 rad']],
 detail:[
 ['1 · Costruisci il modello','Isolato il gomito, l’inerzia vale 0,02627 kg·m². Dopo la compensazione resta I q̈ = u − d q̇. Ogni 5 ms aggiorna la velocità con questa accelerazione e la posizione con la nuova velocità. Ripetendo quattro volte a u costante ottieni xₖ₊₁ = Axₖ + Buₖ con x = [q, q̇] e periodo 20 ms.'],
 ['2 · Quanto costa muoversi?','A ogni passo il costo è 20(q − q*)² + 0,05 q̇² + 0,1 u². LQR ricava una legge di feedback dalla ricorsione di Riccati sul modello senza limiti. Qui u ≈ −9,295(q − q*) − 0,815 q̇. Applichiamo la saturazione dopo il calcolo. Al salto iniziale servirebbero circa 7,44 N·m e ne concediamo 0,7.'],
 ['3 · Cosa prevede MPC?','Concatena 15 passi, cioè 300 ms, ottenendo X = Sx + TU. Cerca una sequenza U a costo ridotto con ciascun valore compreso fra −0,7 e +0,7. Il codice effettua 150 passi di gradiente proiettato. Applica solo il primo comando e riparte dallo stato aggiornato. È una soluzione numerica approssimata.'],
 ['4 · Un confronto equo','MPC senza anteprima mantiene la richiesta corrente per tutto l’orizzonte. La terza prova conosce la scaletta dei riferimenti. Il movimento anticipato è possibile grazie a quell’informazione. Il piccolo superamento osservato in questo caso non stabilisce un vincitore per altri compiti.']
 ],
 checks:[['Perché l’angolo LQR vale ancora 0,35 quando cambia il comando?','Il campione contiene la posa prima che la nuova coppia venga integrata.'],['Perché ricalcolare dopo una sola azione?','Misure e disturbi possono spostare il sistema rispetto alla previsione.']],
 model:{start:40,guides:'Mostra il gomito',controls:[['Regolatore',['LQR saturato','MPC · riferimento attuale','MPC · anteprima 300 ms'],0]],keys:['Richiesta','Gomito'],unit:'rad',
 compute:([i])=>data.control[i].rows.map(([goal,q,v,u],k)=>({t:k*.02,joint:'left_elbow',angles:{left_elbow:q,left_shoulder_roll:0,right_shoulder_roll:0,right_elbow:0},plot:[goal,q],
 values:['Velocità '+fmt(v)+' rad/s','Correzione '+fmt(u,3)+' N·m','Scarto '+fmt(goal-q,3)+' rad']}))}
}
const inertia={
 label:'Inerzia e momento',title:'Il ginocchio e il resto del corpo',
 why:'Puoi stimare la coppia inerziale del ginocchio moltiplicando la sola inerzia locale per la sua accelerazione? Confrontala con la somma dei contributi di tutto il corpo nello stesso istante.',
 path:['Posa','Matrice M','Accelerazioni','Bilancio'],
 basis:'Camminata MuJoCo con base libera. Dati calcolati prima dell’integrazione. Il punto verde indica il ginocchio sinistro. H è il momento angolare totale rispetto al centro di massa lungo X del mondo.',
 watch:'Nella tabella di esempio il termine locale è negativo e la somma positiva. Verifica se accade anche in altri istanti. Poi osserva H mentre cambia il passo. Il modello a pendolo della prima prova trascura la sua variazione.',
 table:[['Esempio registrato','Significato','N·m'],['Mⱼⱼ aⱼ','Solo ginocchio','−3,063'],['Altri termini','Base e altri giunti','+3,272'],['Riga completa','(M a)ⱼ','+0,210']],
 detail:[
 ['1 · Leggi una riga di M','La componente j di Ma è la somma dei prodotti Mⱼₖ aₖ. Nel campione Mⱼⱼ ≈ 0,12981 kg·m². Dividendo −3,06282 per questa inerzia trovi circa −23,6 rad/s². Il ginocchio accelera anche mentre il resto del corpo modifica il bilancio.'],
 ['2 · Dove entra la gravità?','MuJoCo separa Ma dal termine di bias dinamico, che contiene gravità e termini dipendenti dalla velocità. Aggiungendo +0,98776 N·m alla riga completa trovi circa +1,19728 N·m. La somma include gli effetti risultanti di attuazione, forze passive, carichi e vincoli. Non identifica da sola la coppia del motore.'],
 ['3 · Perché guardare anche H?','Ogni segmento contribuisce con il momento della sua quantità di moto rispetto al centro di massa e con la propria rotazione. La matrice A(q) mappa le velocità generalizzate nel momento angolare H = Av. Il codice controlla il risultato con mj_subtreeVel. La variazione di H dipende dal momento esterno risultante rispetto al centro di massa.']
 ],
 checks:[['Mⱼⱼ è la massa del ginocchio?','È un coefficiente di inerzia generalizzata per una coordinata rotazionale.'],['H e coppia si misurano nella stessa unità?','H si misura in kg·m²/s. Una coppia si misura in kg·m²/s².']],
 model:{start:35,controls:[['Componente',['Bilancio inerziale','Momento angolare X','Momento angolare Y','Momento angolare Z'],0]],keys:['Locale','Completo'],unit:'N·m',
 compute:([i])=>data.walk.map((r,k)=>({...walk(k),plot:i?[r[9+i]]:[r[13],r[14]],
 values:['Altri assi '+fmt(r[14]-r[13],3)+' N·m','Bias '+fmt(r[15],3)+' N·m','Hₓ '+fmt(r[10],3)+' kg·m²/s'],
 legend:i?{keys:['H'+'XYZ'[i-1]],unit:'kg·m²/s'}:null}))}
}
const whole={
 label:'Corpo intero',title:'Sposta la mano senza spostare i piedi',
 why:'Parti dalla stessa posa e chiedi +10 cm lungo X al polso sinistro. Il primo calcolo può traslare l’intera base. Il secondo cerca un movimento che mantenga fermi i piedi e il centro di massa sul piano.',
 path:['Compito del polso','Vincoli','Velocità articolari','Nuova posa'],
 basis:'Controllo cinematico del corpo intero con Jacobiani MuJoCo. Le linee arancioni sono riferimenti fissi del mondo. Nessuna integrazione delle forze o dei contatti. Lo spostamento della caviglia è la distanza dall’origine di partenza più grande fra le due caviglie.',
 watch:'A 2 s guarda la posizione dei piedi rispetto alle linee e cambia modalità. La mano raggiunge la stessa coordinata X. Quale delle due soluzioni sarebbe in conflitto con un appoggio fermo?',
 table:[['Soluzione','Polso ΔX','Spostamento massimo fra le due caviglie a 2 s'],['Libera','10 cm','88,48 mm'],['Con vincoli','10 cm','0,007 mm']],
 detail:[
 ['1 · Decidi cosa preservare','F raccoglie tre velocità lineari e tre angolari per ciascun piede e due componenti orizzontali della velocità del centro di massa. Vogliamo Fv = 0. I vincoli sono sulle velocità istantanee, perciò dopo l’integrazione può restare una piccola deriva.'],
 ['2 · Riduci le direzioni possibili','Con la pseudoinversa F⁺ costruiamo Z = I − F⁺F. La proiezione Zv conserva solo le direzioni compatibili con i vincoli. Applichiamo la cinematica inversa smorzata al Jacobiano del polso JZ. Con il selettore libero Z torna a essere l’identità.'],
 ['3 · Dal calcolo alla dinamica','mj_integratePos aggiorna anche il quaternione della base. Verifichiamo gli intervalli articolari. Un controllore dinamico richiederebbe inoltre equazioni del moto, limiti di coppia, forze normali e attrito. Il risultato cinematico da solo non prova l’equilibrio.']
 ],
 checks:[['Perché la base si sposta nella soluzione libera?','La traslazione della base è una delle variabili ammesse dal risolutore.'],['Perché lo scarto vincolato non è esattamente nullo?','I vincoli valgono localmente e il passo di integrazione è finito.']],
 model:{start:100,guides:'Mostra riferimenti al suolo',controls:[['Vincoli',['Polso libero di usare la base','Piedi e centro di massa'],0]],keys:['Polso ΔX','Deriva caviglie'],unit:'cm',
 compute:([i])=>data.whole[i].map(({base,q,metrics:[x,feet,com]},k)=>({t:k*.02,base,globalPose:true,joint:'left_wrist_roll',angles:joints(q),plot:[100*x,100*feet],
 values:['Polso '+fmt(100*x)+' cm','Caviglie '+fmt(1000*feet,3)+' mm','Centro XY '+fmt(1000*com,3)+' mm']}))}
}
export const engineering={
 16:['Posizione e orientamento','Posizione X',heading],
 17:['Dal bersaglio alla velocità','Polso e bersaglio',jacobian],
 18:['Controllori a confronto','PD, PID e carico',control],
 19:['Dall’appoggio al corpo intero','Equilibrio e ZMP',inertia,whole]
}

export function labSeries(body,id,ready,study,model){
 const [title,label,...extra]=engineering[id]
 const entries=[{...study,label,model},...extra]
 const section=document.createElement('section')
 section.className='labSeries'
 section.innerHTML=`<h3>${title}</h3><div class="labOptions" role="group" aria-label="Esperimenti 3D">${entries.map((e,i)=>'<button aria-pressed="false">'+(i+1)+' · '+e.label+'</button>').join('')}</div><div class="labHost"></div>`
 body.querySelector('.topic').after(section)
 const buttons=[...section.querySelectorAll('button')]
 let close
 function show(i){
  if(buttons[i].getAttribute('aria-pressed')==='true')return
  close?.()
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  close=attachLab(id,ready,entries[i],entries[i].model,section.querySelector('.labHost'))
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 show(0)
 const source=document.createElement('details')
 source.className='technical'
 source.innerHTML='<summary>MuJoCo · Ripeti gli esperimenti in Python</summary><p>Dalla radice di Kinetica attiva l’ambiente Python della simulazione con il modello lungo1 in .local/policy.onnx. Esegui <code>python -m physics.engineering</code> per rigenerare engineering-traces.json e <code>npm run offline</code> per incorporare i dati. Nel browser confronti registrazioni a 50 Hz.</p><p>Apri il sorgente e cerca <code>'+({16:'heading',17:'jacobian e observe',18:'elbow_model e controller',19:'coordinate e observe'})[id]+'</code>.</p><pre></pre><a href="https://mujoco.readthedocs.io/en/stable/APIreference/APIfunctions.html" target="_blank" rel="noopener">MuJoCo · Funzioni di calcolo ↗</a>'
 source.querySelector('pre').textContent=script
 body.querySelector('.reading').prepend(source)
 return ()=>close?.()
}
