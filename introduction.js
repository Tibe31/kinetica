import {moduleCode} from './mission.js'
import {openJourney} from './journey.js'
import {mountElbow} from './elbow.js'
import {dds} from './dds.js'
import {timing,gains} from './controller-timing.js'
import html from './introduction.html?raw'
import trace from './lesson-traces.json'
import './introduction.css'

export function overview(root,openModule){
 root.innerHTML=html
 const find=s=>root.querySelector(s)
 const all=s=>[...root.querySelectorAll(s)]
 dds(find('.ddsIntro'))
 gains(find('.ctlParams div'))
 const toc=all('[data-scroll]')
 const headings=all('.r1Part h2')
 function jump(el){
  el.focus({preventScroll:true})
  el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 toc.forEach((b,i)=>b.onclick=()=>jump(headings[i]))
 find('.r1Top').onclick=()=>jump(find('h1'))
 const menu=document.createElement('select')
 menu.className='sectionMenu'
 menu.setAttribute('aria-label','Sezione della guida')
 menu.add(new Option('Indice · 7 sezioni',''))
 toc.forEach((b,i)=>menu.add(new Option(b.textContent,i)))
 menu.onchange=()=>jump(headings[menu.value]||find('h1'))
 find('.r1Index').append(menu)
 function highlight(){
  const current=headings.findLastIndex(h=>h.getBoundingClientRect().top<innerHeight*.35)
  menu.selectedIndex=current+1
  toc.forEach((b,i)=>i===current?b.setAttribute('aria-current','location'):b.removeAttribute('aria-current'))
 }

 // Recorded left knee, 3.70 s and 3.72 s, lungo1.
 const [f,next]=trace.traces[0].slice(35,37)
 const angle=q=>q.toFixed(5).replace('.',',')+' rad'
 const values=[angle(f.q[3]),'+'+angle(f.q[3]-.30),f.action[3].toFixed(5).replace('.',','),angle(f.target[3]),f.torque[3].toFixed(2).replace('.',',')+' N·m',angle(next.q[3])]
 const play=find('#r1Play'),steps=all('[data-knee]'),notes=all('.r1Step')
 let current=0,timer
 function select(i){
  current=i
  steps.forEach((b,k)=>{
   b.setAttribute('aria-pressed',String(i===k))
   notes[k].hidden=i!==k
  })
  if(i===steps.length-1)stop()
 }
 function stop(){
  clearInterval(timer)
  timer=null
  play.textContent=current===steps.length-1?'↻ Ripeti il ciclo':current?'▶ Riprendi':'▶ Segui il ciclo'
 }
 steps.forEach((b,i)=>{
  b.querySelector('b').textContent=values[i]
  b.onclick=()=>{pauseElbow();pauseClock();select(i);stop()}
 })
 select(0)
 const pauseElbow=mountElbow(find('.elbowDemo'),()=>{stop();pauseClock()})
 const pauseClock=timing(find('.ctlDemo'),()=>{pauseElbow();stop()})
 find('.jrLaunch').onclick=()=>{pauseElbow();pauseClock();stop();openJourney()}
 play.onclick=()=>{
  pauseElbow()
  pauseClock()
  if(timer)return stop()
  if(current===steps.length-1)select(0)
  play.textContent='Ⅱ Pausa'
  timer=setInterval(()=>{
   if(document.hidden||document.querySelector('dialog[open]'))return stop()
   select(current+1)
  },6500)
 }
 all('[data-module]').forEach(b=>{
  const n=Number(b.dataset.module)
  b.prepend(moduleCode(n)+' · ')
  b.onclick=()=>{pauseElbow();pauseClock();stop();openModule(n)}
 })
 return active=>{
  pauseElbow()
  pauseClock()
  root.hidden=!active
  stop()
  if(active){
   find('h1').focus({preventScroll:true})
   highlight()
   window.addEventListener('scroll',highlight,{passive:true})
  }else window.removeEventListener('scroll',highlight)
 }
}
