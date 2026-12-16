import {dds} from './dds.js'
import {gains} from './controller-timing.js'
import {followClock,followMessage} from './controller-reading.js'
import {reading} from './knowledge.js'
import {go} from './path.js'
import {units} from './lessons.js'
import {drills,bridges,introductions,observations,lessonOrder} from './drills.js'
import source from './examples.js?raw'
import * as examples from './examples.js'
import {sample} from './tiny.js'
import rawExamples from './tiny.js?raw'
import {depth} from './depth.js'
export {depth}
const snippets=source.split('// @example').slice(1)
export function enhance(i,launch){
 const article=document.querySelector('article')

 const body=article.querySelector('#lessonTopics')
 body.innerHTML=lessonOrder[i].map((k,position)=>{
  const [ask,paragraphs,test,result]=drills[i][k]
  const [name,p,script]=units[i][k]
  const [title,deep,task]=depth[i][k]
  return '<h3>0'+(position+1)+' · '+name+'</h3><p>'+paragraphs.join('</p><p>')+'</p><details class="topic"><summary>'+ask+'</summary><p>'+p+'</p><h4>'+title+'</h4><p>'+deep+'</p>'+(script?'<pre>'+script+'</pre>':'')+'<p class="focus">'+(task||'')+' '+test+'</p><details><summary>Verifica la previsione</summary><p>'+result+'</p></details></details>'
 }).join('')
 body.querySelectorAll('.topic').forEach((el,k)=>{
  const example=sample(i,lessonOrder[i][k],rawExamples)
  const part=document.createElement('details')
  part.innerHTML='<summary>Calcola con JavaScript</summary><p></p><pre></pre><button class="outline">Esegui</button><output hidden></output>'
  part.querySelector('p').textContent=example.label
  part.querySelector('pre').textContent=example.code
  part.querySelector('button').onclick=()=>{
   const out=part.querySelector('output')
   out.hidden=false;out.textContent=sample(i,lessonOrder[i][k],rawExamples).value
  }
  el.append(part)
 })
 if(i===2){
  const example=document.createElement('section')
  example.className='controllerReading'
  body.append(example)
  gains(example)
 }
 if(i===3||i===4){
  const example=document.createElement('section')
  example.className='controllerReading'
  if(i===3){
   body.append(example)
   followMessage(example)
   const diagram=document.createElement("div")
   example.prepend(diagram)
   dds(diagram)
  }else if(i===4){
   body.querySelectorAll('.topic')[1].after(example)
   followClock(example)

  }
 }
 body.insertAdjacentHTML('beforeend',reading([[7],[8],[9],[10],[11],[15],[2],[14]][i])+
  '<p>'+observations[i]+'</p><button id="toChapter" class="on">Esperimenti guidati · Tappa '+(bridges[i]+1)+' →</button>')
 article.querySelector('#toChapter').onclick=()=>{
  document.querySelector('dialog').close()
  go('tappa-'+(bridges[i]+1))
 }
 const [name,args,desc]=depth[i][3]
 const code=snippets[i].trim().replace('export ','')+'\n\nconsole.log('+name+'('+args.map(a=>JSON.stringify(a)).join(', ')+'))'
 const adjustable=i>=1&&i<=5
 const demo=['Muovi il gomito da 30° a 90°','Prova la distanza con due camere','Traccia la traiettoria ideale','Segui la misura del giunto in 3D','Simula il ritardo di un comando','Addestra una regola a un solo peso','Confronta le risposte dei due bracci','Confronta il gomito e i dati ricevuti']
 article.querySelector('h2').insertAdjacentHTML('afterend','<p>'+introductions[i]+'</p><button class="primary labJump">Vai alla prova 3D ↓</button>')
 article.querySelector('.labJump').onclick=()=>{
  const heading=article.querySelector('.inlineLab > h3')
  heading.tabIndex=-1
  heading.scrollIntoView({block:'start'})
  heading.focus({preventScroll:true})
 }
 const lab=document.querySelector('#lab')
 lab.insertAdjacentHTML('beforebegin','<details class="topic" id="codeTopic"><summary>Apri il codice ed esegui l’esempio</summary><div class="row"><small>JAVASCRIPT · ESEGUIBILE</small><button id="copyCode">Copia codice</button></div><pre id="snippet"></pre><p>'+desc+'</p><button class="outline" id="execute">Esegui esempio</button><pre id="result" hidden></pre></details>')
 lab.insertAdjacentHTML('afterend','<button class="primary demoLink'+(adjustable?' apply':'')+'">'+demo[i]+(adjustable?' con questi valori':'')+' →</button>')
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
