import './elbow.css'

// Exact solution of J q'' = kp (goal − q) − kd q' for critical damping.
const kp=20,kd=2,inertia=.05,omega=kd/(2*inertia)
const cases=[{start:0,goal:Math.PI/2,speed:0},{start:.3,goal:.4,speed:.5}]
const fmt=(n,d=2)=>Number(n.toFixed(d)).toFixed(d).replace('.',',')
function state({start,goal,speed},t){
 const a=goal-start,b=omega*a-speed,decay=Math.exp(-omega*t)
 const q=goal-(a+b*t)*decay,dq=(speed+omega*b*t)*decay
 const p=kp*(goal-q),d=-kd*dq
 return {q,dq,p,d,tau:p+d}
}
export function mountElbow(root,onStart){
 root.innerHTML=`<div class="elCases"><button>Gomito · 0° → 90°</button><button>Giunto · 0,3 → 0,4 rad</button></div>
 <div class="elGrid">
 <svg viewBox="0 0 300 236" role="img" aria-label="Giunto visto di lato. Il segmento azzurro si avvicina al bersaglio verde.">
 <path d="M124 204 A122 122 0 0 0 246 82" stroke="#304753" fill="none" stroke-dasharray="2 5" stroke-width="5"/>
 <path d="M124 82V213" stroke="#bdff50" stroke-dasharray="6 5" stroke-width="3"/>
 <text x="114" y="221" text-anchor="end" fill="#bdff50">Meta</text>
 <path d="M24 82H124" stroke="#435663" stroke-width="30" stroke-linecap="round"/>
 <path d="M25 82H124" stroke="#172832" stroke-width="18" stroke-linecap="round"/>
 <g class="elLink"><path d="M124 82H240" stroke="#65dfff" stroke-width="22" stroke-linecap="round"/>
 <path d="M147 82H220" stroke="#19516a" stroke-width="9" stroke-linecap="round"/>
 <circle cx="240" cy="82" r="6" fill="#10212a"/></g>
 <circle cx="124" cy="82" r="24" fill="#111a24" stroke="#7696a9" stroke-width="3"/>
 <circle cx="124" cy="82" r="10" fill="#65dfff"/>
 <text class="elAngle" x="124" y="36" text-anchor="middle" fill="#65dfff" font-size="21"/>
 </svg>
 <div class="elValues"><div>Velocità desiderata dq*<b>0 rad/s</b></div>
 <div>Velocità misurata dq<b></b></div><div>Posizione · P<b></b></div><div>Freno · D<b></b></div><div>Coppia · P + D<b></b></div></div>
 </div>
 <div class="elControls"><button class="primary">Avvia</button><input aria-label="Tempo del giunto in millisecondi" type="range" min="0" max="600" step="any" value="0"><output></output></div>
 <div class="elMarks"><button>Partenza</button><button>Coppia zero</button><button>Frenata</button><button>Arrivo</button></div>
 <p class="elExplain"></p>
 <small>MODELLO DIDATTICO · TEMPO RALLENTATO 20×</small>
 <details><summary>Come viene simulato il movimento?</summary>
 <p>Il disegno rappresenta un singolo giunto ideale con kp = 20, kd = 2 e inerzia J = 0,05 kg·m². Calcoliamo il moto dalla relazione accelerazione angolare = coppia / J. Il regolatore agisce in continuo, senza gravità, attrito, carichi esterni o limiti del motore. Con questi valori il giunto si avvicina alla meta senza superarla.</p>
 <p>Il quadrante mostra l’intera corsa su un arco di 90°. Nel secondo esempio ingrandiamo lo spostamento di 0,1 rad per renderlo visibile. I valori riportati sono quelli del modello, arrotondati.</p></details>`
 const find=s=>root.querySelector(s)
 const choices=root.querySelectorAll('.elCases button')
 const fields=root.querySelectorAll('.elValues b')
 const play=find('.elControls button'),slider=find('input')
 let mode=0,frame=0
 function pause(){
  cancelAnimationFrame(frame)
  frame=0
  play.textContent=slider.value===slider.max?'Ripeti':+slider.value?'Riprendi':'Avvia'
 }
 function draw(ms){
  slider.value=ms
  const model=cases[mode],{q,dq,p,d,tau}=state(model,ms/1000)
  const angle=90*(q-model.start)/(model.goal-model.start)
  find('.elLink').setAttribute('transform','rotate('+angle+' 124 82)')
  find('.elAngle').textContent=mode?fmt(q,4)+' rad · zoom':fmt(angle,1)+'°'
  find('output').textContent=fmt(ms,Number.isInteger(ms)?0:1)+' ms'
  fields[1].textContent=fmt(dq,3)+' rad/s'
  const torques=[p,d,tau]
  torques.forEach((value,i)=>fields[i+2].textContent=fmt(value,3)+' N·m')
  const note=ms===0?(mode?'Il giunto si muove già. P chiede +2 N·m e D sottrae 1 N·m. La coppia resta positiva e il giunto accelera.':'Il gomito è fermo. D vale zero. La distanza dai 90° fa sì che P generi una coppia positiva. Ecco perché il gomito parte anche con dq* = 0.'):
   ms===600?'Il giunto è praticamente fermo sulla meta. I due contributi sono quasi nulli. Per mantenere la posa sotto un carico reale potrebbe servire ancora coppia.':
   Math.abs(tau)<1e-10?'P e D si compensano. La coppia è zero e anche l’accelerazione è zero. Osserva dq. Il giunto si muove ancora, alla massima velocità di questa prova.':
   tau>0?'Il giunto accelera. Il termine D frena già il movimento, ma P è ancora più forte.':
   'Il giunto continua ad avvicinarsi alla meta. La velocità è positiva, ma la coppia è negativa perché D supera P. Il motore sta frenando.'
  find('.elExplain').textContent=note
 }
 function seek(ms){onStart();draw(ms);pause()}
 choices.forEach((b,i)=>b.onclick=()=>{
  mode=i
  choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
  seek(0)
 })
 root.querySelectorAll('.elMarks button').forEach((b,i)=>b.onclick=()=>seek([0,mode?100/3:50,mode?50:100,600][i]))
 slider.oninput=()=>seek(+slider.value)
 play.onclick=()=>{
  if(frame)return pause()
  onStart()
  if(slider.value===slider.max)draw(0)
  const start=performance.now()-Number(slider.value)*20
  play.textContent='Pausa'
  function tick(now){
   if(document.hidden||!root.getClientRects().length||document.querySelector('dialog[open]'))return pause()
   const ms=Math.min(600,Math.max(0,Math.floor((now-start)/20)))
   if(ms!==+slider.value)draw(ms)
   if(ms===600)return pause()
   frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 choices[0].setAttribute('aria-pressed','true')
 draw(0)
 return pause
}
