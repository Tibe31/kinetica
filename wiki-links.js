// File names and section anchors of the consolidated Physical AI notebook.
const sections={
 '01':['Gravità, contatti ed equilibrio','Caduta e sostegno del terreno'],
 '02':['Movimento e controllo PD','Dal bersaglio alla coppia del ginocchio'],
 '03':['Gravità, contatti ed equilibrio','Recupero dopo una spinta'],
 '04':['Sensori e osservazioni della policy','Dal vettore di osservazione al prossimo passo'],
 '05':['Imitation Learning (Behavioral Cloning)','Imparare dal maestro in MuJoCo'],
 '06':['Valutazione delle policy e sim-to-real','La stessa osservazione o un episodio autonomo'],
 '07':['Comunicazione DDS e architettura di controllo','Il viaggio di un comando in ritardo'],
 M01:['Anatomia e cinematica del robot','Contare gli assi e leggere il modello'],
 M02:['Sensori e osservazioni della policy','Dalla percezione alla stima dello stato'],
 M03:['Movimento e controllo PD','Dal movimento del corpo al singolo motore'],
 M04:['Comunicazione DDS e architettura di controllo','Radiocomando, messaggi e indici'],
 M05:['Latenza, frequenze e diagnostica','Misurare il tempo di risposta'],
 M06:['Unitree R1 - Task Unitree-R1-Flat e PPO','Dal compito alla prova riproducibile'],
 M07:['Valutazione delle policy e sim-to-real','Confrontare simulazione e realtà'],
 M08:['Latenza, frequenze e diagnostica','Isolare gli errori nei log']
}
export function resolveNote(match=''){
 const old=match.match(/^Kinetica (M?0\d) - /)
 if(old&&sections[old[1]])return sections[old[1]]
 const [name,heading]=match.split('#')
 if(name.includes('Camminare con RL'))return ['Unitree R1 - Percorso completo in sintesi','Locomozione con RL']
 return [name,heading]
}
export function noteText(el,text,heading,current,titles,library){
 const body=text.replace(/\r/g,'').replace(/^---\n[\s\S]*?\n---\n/,'').trim()
 const lines=body.split('\n')
 const start=heading?lines.findIndex(line=>line.replace(/^#+ /,'')===heading):-1
 let shown=body
 if(start>=0){
  const level=lines[start].match(/^#+/)?.[0].length||2
  let end=start+1
  while(end<lines.length&&!new RegExp('^#{1,'+level+'} ').test(lines[end]))end++
  shown=lines.slice(start,end).join('\n')
  const all=document.createElement('button')
  all.id='wholeNote'
  all.textContent='Apri la pagina intera · '+current
  all.onclick=()=>library(current)
  el.before(all)
 }
 let last=0
 for(const found of shown.matchAll(/\[\[([^\]|#]*)(?:#([^\]|]*))?(?:\|([^\]]+))?\]\]/g)){
  const name=found[1]||current
  if(!titles.includes(name))continue
  const link=document.createElement('button')
  link.textContent=found[3]||found[2]||name
  link.onclick=()=>library(name+(found[2]?'#'+found[2]:''))
  el.append(shown.slice(last,found.index),link)
  last=found.index+found[0].length
 }
 el.append(shown.slice(last))
}
