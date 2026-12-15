import cards from './knowledge.json'

// Keep the technical text local. Render just the notation used by these cards.
function inline(text){
 return text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\*([^*\n]+)\*/g,'<i>$1</i>')
}
function body(text){
 return text.split(/```[^\n]*\n/).map((part,k)=>{
  if(k%2)return '<pre>'+part.trimEnd().replaceAll('&','&amp;').replaceAll('<','&lt;')+'</pre>'
  return part.trim().split(/\n\s*\n/).filter(Boolean).map(block=>{
   const lines=block.split('\n')
   if(block.startsWith('|')&&lines[1]?.startsWith('|-')){
    const row=(line,tag)=>'<tr>'+line.slice(1,-1).split('|').map(v=>'<'+tag+'>'+inline(v.trim())+'</'+tag+'>').join('')+'</tr>'
    return '<div class="tableScroll" tabindex="0"><table><thead>'+row(lines[0],'th')+'</thead><tbody>'+lines.slice(2).map(l=>row(l,'td')).join('')+'</tbody></table></div>'
   }
   if(/^(- |1\. )/.test(block)){
    const tag=block.startsWith('-')?'ul':'ol'
    return '<'+tag+'>'+lines.map(l=>'<li>'+inline(l.replace(/^(- |\d+\. )/,''))+'</li>').join('')+'</'+tag+'>'
   }
   return '<p>'+inline(block).replaceAll('\n','<br>')+'</p>'
  }).join('')
 }).join('')
}
export function reading(ids){
 return '<section class="reading"><small>APPROFONDIMENTI TECNICI</small>'+ids.map(i=>'<details class="technical"><summary>'+cards[i].title+'</summary>'+body(cards[i].body+'\n')+'</details>').join('')+'</section>'
}
export function searchCards(query){
 const q=query.trim().toLowerCase()
 if(!q)return ''
 return cards.map(({title,body},i)=>(title+' '+body).toLowerCase().includes(q)?'<button class="item" data-card="'+i+'">Scheda · '+title+' →</button>':'').join('')
}
export function readCard(article,id){
 article.innerHTML='<h2>'+cards[id].title+'</h2><section class="reading">'+body(cards[id].body+'\n')+'</section>'
}
