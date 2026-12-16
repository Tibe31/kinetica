const chapters=[
 ['Fondamenti','Inizia qui',0,2],
 ['Controllo e comunicazione','Prima studia i sensori',3,5],
 ['Intelligenza e apprendimento','Prima studia il controllo',6,8],
 ['Apprendimento avanzato','Prima studia il reinforcement learning',9,12],
 ['Simulazione e validazione','Prima studia le policy',13,15],
 ['Robotica avanzata','Prima studia controllo e simulazione',16,23]
]
export function catalogue(container,ids,done){
 const cards=[...container.children]
 chapters.forEach(([title,requirement,first,last],i)=>{
  const members=cards.slice(first,last+1).filter(el=>!el.hidden)
  if(!members.length)return
  const count=ids.slice(first,last+1).filter(id=>done.includes(id)).length
  const heading=document.createElement('div')
  heading.className='chapterTitle'
  heading.innerHTML=`<div><small>CAPITOLO 0${i+1}</small><h3>${title}</h3><span>${requirement}</span></div>
  <div class="chapterScore">Quiz ${count} / ${last-first+1}<progress aria-label="Quiz completati nel capitolo" max="${last-first+1}" value="${count}"></progress></div>`
  members.forEach((card,j)=>{
   const count=members.length
   card.style.setProperty('--span',count===1?12:count===2?6:count%3===1&&j>=count-4?6:count%3===2&&j>=count-2?6:4)
  })
  members[0].before(heading)
 })
}
