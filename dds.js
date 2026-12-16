import './dds.css'

const setups=[
 ['Simulazione','PC · processo 1','MuJoCo + bridge','PC · processo 2','Controller Python','Nel tuo esercizio entrambi i programmi girano sullo stesso PC. Immagina di aprirli in due terminali. Il bridge pubblica le misure e il controller le riceve. I dati restano sul PC.'],
 ['PC esterno','Robot · a bordo','Servizio di controllo','PC esterno','Controller Python','In questa configurazione il robot pubblica le misure dalla propria elettronica di bordo. I messaggi attraversano la rete locale, per esempio via Ethernet. Il PC esegue la policy e invia i comandi al robot.'],
 ['Jetson a bordo','Robot · a bordo','Servizio di controllo','Robot · Jetson','Controller Python','Se la Jetson è installata e configurata per comunicare con il robot, può eseguire il controller e la policy a bordo. I due programmi possono comunicare sulla rete interna del robot. Per questo scambio il PC esterno non serve.']
]

export function dds(root){
 root.classList.add('ddsMap')
 root.innerHTML=`<h3>Che cos’è DDS e dove gira?</h3>
 <p>Il controller deve conoscere l’angolo del ginocchio, ma la misura si trova in un altro programma. Come la ottiene?</p>
 <p><b>DDS</b> significa <b>Data Distribution Service</b>. È uno standard per scambiare dati tra programmi. Chi ha la misura la pubblica su un canale con un nome, detto <i>topic</i>. Chi vuole riceverla si iscrive a quel canale.</p>
 <p>Nel nostro esempio il nome del topic indica <b>dove</b> pubblicare. Il tipo di messaggio stabilisce <b>quali campi</b> il destinatario può leggere.</p>
 <ul><li><code>rt/lowstate</code> è il topic delle misure. Un messaggio <b>LowState</b> può dire «il ginocchio è a 30°».</li>
 <li><code>rt/lowcmd</code> è il topic dei comandi. Un messaggio <b>LowCmd</b> può chiedere «porta il ginocchio a 25°».</li></ul>
 <p><b>Il software gira su entrambi i lati.</b> Nel tuo esercizio l’SDK Python di Unitree usa la libreria Cyclone DDS. Ciascun processo carica la propria copia della libreria. I due programmi si trovano e si scambiano i dati direttamente, senza un server centrale.</p>
 <div class="ddsChoices" role="group" aria-label="Configurazione del controller">${setups.map(([name])=>'<button>'+name+'</button>').join('')}</div>
 <div aria-live="polite"></div>
 <details><summary>Dove lo vedo nel mio codice Python?</summary>
 <pre>ChannelFactoryInitialize(1, "lo")</pre>
 <p>Nell’SDK i tipi si chiamano <code>LowState_</code> e <code>LowCmd_</code>. Il programma si iscrive al primo topic con un lettore e scrive sul secondo con un pubblicatore. Il numero <code>1</code> identifica il dominio DDS, il gruppo di partecipanti che possono trovarsi. <code>lo</code> è l’interfaccia di loopback di Linux. Il traffico su questa interfaccia resta sul computer. Per comunicare tra PC e robot occorre invece un’interfaccia collegata alla rete del robot e una configurazione compatibile su entrambi i lati.</p>
 <p>Quando arriva LowState, l’SDK richiama <code>OnLowState</code> nel processo del controller. Il timer che avvia <code>Step</code> e il codice che esegue la policy appartengono al controller.</p>
 <a href="https://github.com/unitreerobotics/unitree_sdk2_python/blob/master/unitree_sdk2py/core/channel.py" target="_blank" rel="noopener">Vedi come l’SDK Unitree usa Cyclone DDS ↗</a></details>`
 const buttons=root.querySelectorAll('button')
 function show(index){
  const [,left,source,right,dest,info]=setups[index]
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  root.querySelector('[aria-live]').innerHTML=`<div class="ddsDiagram">
   <div><small>${left}</small><b>${source}</b> DDS</div>
   <div><span>LowState →</span><span>← LowCmd</span></div>
   <div><small>${right}</small><b>${dest}</b> DDS</div>
  </div><p>${info}</p>`
 }
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 show(0)
}
