import {units} from './lessons.js'
import {drills,bridges} from './drills.js'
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
 body.innerHTML=drills[i].map(([ask,short,test,result],k)=>{
  const [name,p,script]=units[i][k]
  const [title,deep,task]=depth[i][k]
  return '<h3>0'+(k+1)+' · '+name+'</h3><p>'+short+'</p><details class="topic"><summary>'+ask+'</summary><p>'+p+'</p><h4>'+title+'</h4><p>'+deep+'</p>'+(script?'<pre>'+script+'</pre>':'')+'<p class="focus">'+(task||'')+' '+test+'</p><details><summary>Verifica la previsione</summary><p>'+result+'</p></details></details>'
 }).join('')
 body.querySelectorAll('.topic').forEach((el,k)=>{
  const example=sample(i,k,rawExamples)
  const part=document.createElement('details')
  part.innerHTML='<summary>Calcola con JavaScript</summary><p></p><pre></pre><button class="outline">Esegui</button><output hidden></output>'
  part.querySelector('p').textContent=example.label
  part.querySelector('pre').textContent=example.code
  part.querySelector('button').onclick=()=>{
   const out=part.querySelector('output')
   out.hidden=false;out.textContent=sample(i,k,rawExamples).value
  }
  el.append(part)
 })
 body.insertAdjacentHTML('beforeend','<button id="toChapter" class="on">Approfondisci nella tappa 0'+(bridges[i]+1)+' di MuJoCo ↗</button><button id="moduleNote" class="item">Apri la scheda nella wiki ↗</button>')
 article.querySelector('#moduleNote').onclick=()=>window.dispatchEvent(new CustomEvent('kinetica:note',{detail:'Kinetica M0'+(i+1)+' - '}))
 article.querySelector('#toChapter').onclick=()=>{
  document.querySelector('dialog').close()
  window.dispatchEvent(new CustomEvent('kinetica:chapter',{detail:bridges[i]}))
 }
 const [name,args,desc]=depth[i][3]
 const code=snippets[i].trim().replace('export ','')+'\n\nconsole.log('+name+'('+args.map(a=>JSON.stringify(a)).join(', ')+'))'
 const adjustable=i>=1&&i<=5
 article.querySelector('h2').insertAdjacentHTML('afterend','<button class="primary demoLink">'+(adjustable?'Simula con valori predefiniti':'Apri simulazione 3D')+' →</button>')
 const lab=document.querySelector('#lab')
 lab.insertAdjacentHTML('beforebegin','<details class="topic" id="codeTopic"><summary>Apri il codice ed esegui l’esempio</summary><div class="row"><small>JAVASCRIPT · ESEGUIBILE</small><button id="copyCode">Copia codice</button></div><pre id="snippet"></pre><p>'+desc+'</p><button class="outline" id="execute">Esegui esempio</button><pre id="result" hidden></pre></details>')
 if(adjustable)lab.insertAdjacentHTML('afterend','<button class="primary demoLink apply">Simula con questi valori →</button>')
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
