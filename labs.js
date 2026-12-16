import {timing} from './examples.js'
const experiments=[
 null,
 ['Profondità stereo',[['Focale (px)',200,900,500],['Base (mm)',30,150,60],['Disparità (px)',1,100,20]],(f,b,d)=>'Z = '+(f*b/1000/d).toFixed(2)+' m · con un pixel in più diventa '+(f*b/1000/(d+1)).toFixed(2)+' m'],
 ['Comando di velocità',[['Avanti (m/s)',-1,1,.4,.05],['Laterale (m/s)',-1,1,0,.05],['Rotazione (rad/s)',-2,2,.5,.1],['Durata (s)',1,6,3]],(x,y,w,t)=>{
 let a=0,b=0,path='M150 85'
 for(let i=0;i<120;i++){let r=w*t*(i+.5)/120;a+=(x*Math.cos(r)-y*Math.sin(r))*t/120;b+=(x*Math.sin(r)+y*Math.cos(r))*t/120;path+=' L'+(150-b*9)+' '+(85-a*9)}
 return 'SetVelocity('+[x,y,w,t].join(', ')+')<svg viewBox="0 0 300 170" style="width:100%;height:164px"><path d="M0 85H300M150 0V170" stroke="#39404a"/><circle cx="150" cy="85" r="3" fill="white"/><path d="'+path+'" stroke="#baff50" stroke-width="2" fill="none"/><circle cx="'+(150-b*9)+'" cy="'+(85-a*9)+'" r="4" fill="#baff50"/></svg>Vista dall’alto · x avanti '+a.toFixed(2)+' m · y sinistra '+b.toFixed(2)+' m'
 }],
 ['Dall’indice logico allo slot IDL',[['Indice logico',0,25,14]],n=>'motor_state()['+[0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,19,22,23,24,25,26,29,30][n]+'] · esempio R1 a 26 assi'],
 ['Dalla pressione alla ricezione',[['Letture al secondo (Hz)',10,200,50,5],['Transito in rete (ms)',0,65,20],['Calcolo (ms)',1,50,5],['Pressione del pulsante (ms)',0,100,7]],(hz,n,c,p)=>{
 const {sample,send,arrival}=timing(p,hz,n,c)
 const fmt=x=>Number(x.toFixed(2)).toLocaleString('it-IT')
 return 'Premi a '+p+' ms. Il programma legge a '+fmt(sample)+' ms, finisce il calcolo a '+fmt(sample+c)+' ms e invia a '+send+' ms.<br>Il robot riceve a '+arrival+' ms. Attesa dalla pressione = '+arrival+' − '+p+' = '+(arrival-p)+' ms.<br>Prova 19 e 21 ms a 50 Hz. La seconda pressione manca la lettura a 20 ms e aspetta quella a 40 ms.'
 }],
 ['Addestra una policy scalare',[['Peso del costo energetico λ',0,3,.2,.1],['Tasso di apprendimento',.01,.22,.1,.01]],null],
 ['Validazione su episodi inediti',[['Cadute su 100 episodi di training',0,100,2],['Cadute su 100 nuovi episodi',0,100,15]],(a,b)=>'Successo '+(100-a)+'% → '+(100-b)+'% · differenza '+(a-b)+' punti percentuali'],
 ['Controllo dei tempi di arrivo',[['Soglia di ritardo (ms)',2,12,4]],s=>'Arrivi in ms · 0, 2, 4, 12, 14, 19, 21<br>Intervalli oltre soglia · '+[2,2,8,2,5,2].filter(v=>v>s).length+' su 6']
]
export function lab(i,key,edit){
 const box=document.querySelector('#lab')
 if(i===0){
 box.innerHTML='<h3>Esplora i 26 giunti</h3><p>Modifica un angolo e osserva quali parti si spostano insieme.</p><button class="outline" id="try">Apri editor 3D</button>'
 box.querySelector('button').onclick=()=>edit(key||'right_shoulder_pitch_link')
 return
 }
 const [title,params,calc]=experiments[i]
 box.innerHTML='<small>LAB · '+(i===3?'MAPPA SDK2':'SIMULAZIONE DIDATTICA')+'</small><h3>'+title+'</h3>'+params.map(([l,min,max,value,step=1])=>'<label>'+l+'<b></b><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>').join('')+(i===5?'<p>La policy a = θ·v riceve un comando v pari a +1 o −1. Il mondo ideale restituisce la velocità a. Minimizza il costo medio (a − v)² + λa². A ogni passo sottrai al peso θ il gradiente 2[(1 + λ)θ − 1] moltiplicato per il tasso. Cambiando un parametro riparti da zero.</p><button class="outline">10 passi di training</button> <button class="outline">Reset</button>':'')+'<output></output>'
 let weight=0,count=0
 function update(steps=0){
 const args=[...box.querySelectorAll('input')].map(x=>{x.previousElementSibling.textContent=x.value;return +x.value})
 const [l,lr]=args
 if(!steps)weight=count=0
 for(let k=0;k<steps;k++){weight-=lr*2*((1+l)*weight-1);count++}
 box.dataset.count=count;
 box.querySelector('output').innerHTML=calc?calc(...args):'Passi '+count+' · θ = '+weight.toFixed(4)+' · costo '+((weight-1)**2+l*weight**2).toFixed(4)+'<br>Ottimo teorico '+(1/(1+l)).toFixed(4)+' · azione per v = −1 → '+(-weight).toFixed(4)
 }
 box.oninput=()=>update()
 box.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>update(k?0:10))
 update()
}

