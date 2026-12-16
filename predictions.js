const fmt=(n,d=2)=>n.toFixed(d).replace('.',',')
const fall=frames=>frames.findIndex(f=>f.root[2]<.4)
const questions=[
 ['Con i motori spenti, il bacino scenderà sotto 40 cm entro mezzo secondo?',
  ({frames})=>{
   const i=fall(frames)
   return [i>=0&&frames[i].t<=.5,i<0?25:i,i<0?'Il bacino rimane sopra la soglia.':'Prima lettura sotto 40 cm a '+fmt(frames[i].t)+' s. Senza coppia i giunti possono cedere anche se i piedi toccano terra.']
  }],
 ['Il solo controllo PD manterrà il bacino sopra la soglia di 40 cm per tutti i 6 s?',
  ({frames})=>{
   const i=fall(frames)
   return [i<0,i<0?frames.length-1:i,i<0?'La quota è rimasta almeno a 40 cm durante la prova.':'A '+fmt(frames[i].t)+' s il bacino è a '+fmt(frames[i].root[2]*100,1)+' cm. Correggere gli angoli dei giunti non garantisce l’equilibrio del corpo.']
  }],
 ['Nei primi 200 ms dalla spinta la differenza di carico tra i piedi supererà 100 N?',
  ({frames})=>{
   const gap=f=>Math.abs(f.feet[0]-f.feet[1])
   const peak=frames.filter(f=>f.t>=3&&f.t<3.2).reduce((a,b)=>gap(a)>gap(b)?a:b)
   return [gap(peak)>100,frames.indexOf(peak),'A '+fmt(peak.t)+' s i piedi sostengono '+peak.feet.map(v=>fmt(v,1)).join(' e ')+' N. La differenza massima misurata è '+fmt(gap(peak),1)+' N.']
  }],
 ['Al tempo t = 3,70 s il ginocchio sinistro riceve un nuovo obiettivo. Dopo 20 ms sarà già entro 0,01 rad dal bersaglio?',
  ({frames,names})=>{
   const j=names.indexOf('left_knee_joint'),goal=frames[185].target[j],q=frames[186].q[j]
   return [Math.abs(q-goal)<=.01,186,'Bersaglio a 3,70 s di '+fmt(goal,3)+' rad. A t = 3,72 s misuriamo '+fmt(q,3)+' rad. Il giunto ha inerzia e risponde nel tempo.']
  }],
 ['Nel primo secondo il maestro varierà il bersaglio del ginocchio sinistro di oltre 0,10 rad?',
  ({frames,names})=>{
   const j=names.indexOf('left_knee_joint'),angles=frames.filter(f=>f.t<1).map(f=>f.target[j])
   const max=Math.max(...angles),min=Math.min(...angles)
   return [max-min>.1,angles.indexOf(max),'Il bersaglio varia da '+fmt(min,3)+' a '+fmt(max,3)+' rad. Lo studente imita le azioni che generano questi obiettivi.']
  }],
 ['Con attrito 0,25 e velocità richiesta di 0,65 m/s, il bacino avanzerà di almeno 3 metri lungo X?',
  ({frames})=>{
   const x=frames.at(-1).root[0]-frames[0].root[0]
   return [x>=3,frames.length-1,'Spostamento netto di '+fmt(x)+' m. Il comando cresce nei primi due secondi e la velocità effettiva può differire dalla richiesta.']
  }],
 ['Con due tick di ritardo, a 3,70 s il ginocchio usa già l’azione calcolata in quello stesso istante?',
  ({frames,names,home,scale},config)=>{
   const j=names.indexOf('left_knee_joint'),source=frames[185-config.delay]
   const goal=home[j]+scale[j]*source.action[j]
   return [config.delay===0,185,'La coda introduce '+config.delay*20+' ms. L’azione di '+fmt(source.t)+' s dà un bersaglio di '+fmt(goal,4)+' rad. A t = 3,70 s il replay registra '+fmt(frames[185].target[j],4)+' rad.']
  }]
]
const howToRead=[
 'Usa il pavimento come quota zero. A 50 misure al secondo passa un campione ogni 0,02 s. Cerca la prima altezza del bacino inferiore a 0,40 m. Se accade al campione 20, contando da zero, sono passati 20 × 0,02 = 0,40 s. I 40 cm sono una soglia didattica.',
 'Il PD chiede ai giunti di tornare verso una posa. Il bacino può comunque inclinarsi insieme a tutto il corpo. Scorri il replay e cerca la quota minima. Un singolo istante sotto 40 cm basta per rispondere no, anche se il robot dovesse rialzarsi.',
 'La spinta inizia a 3 s. Osserva i dieci campioni da 3,00 a 3,18 s. Per ciascuno sottrai il carico più piccolo dal più grande. Per esempio, con 180 N e 65 N la differenza vale 115 N. Il confronto riguarda i due piedi nello stesso istante.',
 'Annota il bersaglio del ginocchio a 3,70 s e tienilo fisso. Poi leggi la posizione a 3,72 s. Se il bersaglio fosse 0,50 rad e la misura 0,48 rad, mancherebbero 0,02 rad. Non usare il nuovo bersaglio delle 3,72 s per valutare la risposta precedente.',
 'Nel primo secondo raccogli 50 bersagli del maestro. Cerca il più alto e il più basso, poi sottrai. Per esempio, da 0,30 a 0,45 rad l’escursione è 0,15 rad. Qui interessa la varietà degli obiettivi che lo studente vedrà, prima ancora di misurare quanto bene li copierà.',
 'Per sei secondi a 0,65 m/s costanti percorreresti 3,90 m. Il robot però parte da fermo e può scivolare. Sottrai la coordinata X iniziale del bacino da quella finale. Uno spostamento laterale non contribuisce ai tre metri richiesti in avanti.',
 'Un tick è l’intervallo fra due decisioni. Con 50 decisioni al secondo dura 20 ms. Immagina tre comandi prodotti a 3,66 s, 3,68 s e 3,70 s. Segui ciascuno in una coda di due posizioni. Confronta il bersaglio applicato con quello ricostruito dall’azione di partenza.'
]
export function prediction(i){
 return '<fieldset class="prediction"><legend>Prima della prova · facoltativo</legend><p>'+questions[i][0]+'</p>'+
 ['Sì','No'].map((label,k)=>'<label><input type="radio" name="forecast" value="'+(k?'no':'si')+'">'+label+'</label>').join('')+'<details><summary>Come leggere la prova</summary><p>'+howToRead[i]+'</p></details></fieldset>'
}
export function outcome(node,data,config,seek){
 const match=location.hash.match(/^#prova-([1-7])-(si|no)$/)
 if(!match){node.hidden=true;return}
 const [question,evaluate]=questions[+match[1]-1]
 const [yes,index,explanation]=evaluate(data,config)
 const chosen=match[2]==='si'
 node.hidden=false
 node.innerHTML='<small>PREVISIONE · TAPPA '+match[1]+'</small><p>'+question+'</p><b>'+
 (chosen===yes?'Previsione confermata':'Esito diverso dalla previsione')+'</b><p>Hai risposto '+(chosen?'sì':'no')+'. '+explanation+
 '</p><button>Osserva a '+fmt(data.frames[index].t)+' s →</button>'
 node.querySelector('button').onclick=()=>seek(index)
}
