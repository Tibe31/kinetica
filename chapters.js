import {chapters} from './mission.js'
export function catalogue(container,ids,done,passed,selected){
 const cards=[...container.children]
 container.replaceChildren()
 chapters.forEach(([title,numbers,requirement],i)=>{
  if(selected!=='all'&&Number(selected)!==i+1)return
  const members=numbers.map(n=>cards[n])
  const count=numbers.map(n=>ids[n]).filter(id=>done.includes(id)).length
  const heading=document.createElement('div')
  heading.className='chapterTitle'
  heading.innerHTML=`<div><small>CAPITOLO 0${i+1}</small><h3>${title}</h3><span>${requirement}</span></div>
  <div class="chapterScore">Quiz ${count} / ${numbers.length}<progress aria-label="Quiz completati nel capitolo" max="${numbers.length}" value="${count}"></progress></div>`
  members.forEach((card,j)=>{
   const count=members.length
   card.style.setProperty('--span',count===1?12:count===2?6:count%3===1&&j>=count-4?6:count%3===2&&j>=count-2?6:4)
  })
  container.append(heading,...members)
  const link=document.createElement("a")
  link.className="trialLink";link.href="#sfida-"+(i+1)
  link.textContent=(passed.includes(i)?"✓ ":"")+"Sfida "+(i+1)+" · "+["Ricostruisci la posa","Regola il gomito","Correggi la stima","Scegli lo studente","Trova il dato vecchio","Riprogramma il percorso"][i]+" →"
  container.append(link)
 })
}
