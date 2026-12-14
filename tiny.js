// Small, self-contained calculations. The source and result use the same function.
export const tiny=[
[
 function assi(){const gamba=3+1+2; return 2*gamba+2*5+2+2},
 function mano(){const angolo=Math.PI/2; return Math.hypot(20+22*Math.cos(angolo),22*Math.sin(angolo))},
 function velocita(){const radianti=90*Math.PI/180; return radianti/0.1}
],[
 function metri(){const base=0.06; return [20,10].map(scarto=>500*base/scarto)},
 function gravita(){return Math.sin(15*Math.PI/180)},
 function deriva(){const scorrimentoCm=2; return scorrimentoCm-0}
],[
 function avanzamento(){const v=0.4,w=0.5,t=4; return [v*t,v*Math.sin(w*t)/w]},
 function appoggio(){const carichi=[271.8,0]; return carichi.map(N=>N>1)},
 function coppia(){const q=0.39523,dq=-0.06626; return 100*(0.24208-q)-2*dq}
],[
 function pressioni(){const a=[0,1,1,1,0,1]; return a.filter((v,i)=>v===1&&a[i-1]===0).length},
 function lettori(){const stato={q:0.2}; return [stato.q*180/Math.PI,0.3-stato.q]},
 function slot(){const mappa={14:15,19:22}; return mappa[19]-mappa[14]}
],[
 function sottopassi(){const periodoHz=hz=>1000/hz; return periodoHz(50)/periodoHz(200)},
 function attesa(){return [19,21].map(ms=>Math.ceil(ms/20)*20-ms)},
 function coda(){const tempi=Array(99).fill(2).concat(102); return [tempi.reduce((a,b)=>a+b)/100,tempi[98],tempi[99]]}
],[
 function disponibili(){const sensori=['angolo','velocità']; return sensori.includes('prossima spinta')},
 function vantaggi(){return [8-5,10-12]},
 function campioni(){return [1,3].map(prove=>prove*4*50)}
],[
 function attrito(){return (2.962771-2.880236)*100},
 function riferimenti(){return [0.15,0.30].map(scala=>0.30+scala*0.5)},
 function primoScarto(){const A=[0,0.1,0.2],B=[0,0.1,0.24]; return A.findIndex((q,i)=>Math.abs(q-B[i])>0.01)}
],[
 function validi(){const ricevuti=200,scartati=200; return ricevuti-scartati},
 function recente(){return [1100,1101].map(t=>t-900<=200)},
 function ritardo(){const tick=2; return tick*1000/50}
]]
export const captions=[
 ['Assi indipendenti del modello anatomico','Distanza in cm per il braccio planare','Velocità media richiesta in rad/s'],
 ['Profondità in metri per due disparità','Modulo orizzontale con gravità normalizzata','Errore in cm assumendo il piede fermo'],
 ['Arco e proiezione X in metri','Contatto sinistro e destro sopra 1 N','Coppia PD richiesta in N·m'],
 ['Numero di nuove pressioni','Due lettori dello stesso dato simulato. Il primo mostra gradi, il secondo calcola lo scarto da 0,3 rad','Distanza tra gli slot IDL'],
 ['Aggiornamenti motore per azione','Attese di campionamento in ms','Media, p99 e massimo in ms, tempi già ordinati'],
 ['La futura spinta è osservabile?','Ritorno meno previsione in due casi semplificati','Coppie osservazione–azione per una e tre prove'],
 ['Differenza di avanzamento misurata in cm','Due bersagli in radianti','Indice del primo scarto oltre 0,01 rad fra due tracce sintetiche'],
 ['Messaggi utilizzabili','Validità a 1.100 e 1.101 ms','Età aggiuntiva in ms a 50 Hz']
]
export function sample(i,k,raw){
 const name=raw.split(' function ')[i*3+k+1].split('(')[0]
 const line=raw.split(' function ')[i*3+k+1].split('\n')[0].trim().replace(/,$/,'')
 return {label:captions[i][k],code:'function '+line.replaceAll('; ',';\n  ').replace('){','){\n  ').replace(/}$/,'\n}')+'\nconsole.log('+name+'())',value:JSON.stringify(tiny[i][k]())}
}
