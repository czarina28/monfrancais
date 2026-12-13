// Forms in the order je, tu, il/elle/on, nous, vous, ils/elles.
const verbs = [
 ['être','be','suis es est sommes êtes sont'],
 ['avoir','have','ai as a avons avez ont'],
 ['aller','go','vais vas va allons allez vont'],
 ['faire','do / make','fais fais fait faisons faites font'],
 ['vouloir','want','veux veux veut voulons voulez veulent'],
 ['pouvoir','can / be able to','peux peux peut pouvons pouvez peuvent'],
 ['devoir','must / have to','dois dois doit devons devez doivent'],
 ['savoir','know','sais sais sait savons savez savent'],
 ['venir','come','viens viens vient venons venez viennent'],
 ['prendre','take','prends prends prend prenons prenez prennent'],
 ['dire','say','dis dis dit disons dites disent'],
 ['voir','see','vois vois voit voyons voyez voient'],
 ['mettre','put','mets mets met mettons mettez mettent'],
 ['parler','speak','parle parles parle parlons parlez parlent'],
 ['comprendre','understand','comprends comprends comprend comprenons comprenez comprennent'],
 ['partir','leave','pars pars part partons partez partent'],
 ['attendre','wait','attends attends attend attendons attendez attendent'],
 ['boire','drink','bois bois boit buvons buvez boivent'],
 ['manger','eat','mange manges mange mangeons mangez mangent'],
 ['finir','finish','finis finis finit finissons finissez finissent']
]
const forms = verbs.flatMap(([verb,meaning,line])=>line.split(' ').map((word,j)=>({
 key:verb+j,verb,meaning,word,j
})))
const spoken = phrases.map(p=>({...p,key:'phrase'+p.id}))
let memory={}, selectedVerb=''
try {memory=JSON.parse(localStorage.monFrPractice)||{}} catch {}
const strength=c=>memory[c.key]?.level||0
const countReady=list=>list.filter(c=>strength(c)>=3).length
function practiceSummary(){
 return `Three quick recalls in a row · ${countReady(spoken)}/60 phrases · ${countReady(forms)}/120 verb forms`
}
function mountPractice(){
 $('#practice').innerHTML=`<button id="speak" class="mode">Say it in French ↗<em>Say the whole phrase from memory. Five phrases per set.</em></button>
 <label><small>Present tense</small><select id="verb"><option value="">All verbs · mixed</option>${verbs.map(([v,m])=>`<option value="${v}">${v} · ${m}</option>`).join('')}</select></label>
 <button id="conjugate" class="mode">Drill verbs ↗<em>Type the missing form. Six forms per set.</em></button>`
 $('#verb').value=selectedVerb
 $('#verb').onchange=e=>selectedVerb=e.target.value
 $('#speak').onclick=()=>practice(false)
 $('#conjugate').onclick=()=>practice(true)
}
function chooseSet(pool,size){
 // Bring overdue items back first. Include unseen cards before recent successes.
 const now=Date.now()
 const priority=c=>memory[c.key]?.due??now
 return shuffle([...pool]).sort((a,b)=>priority(a)-priority(b)).slice(0,size)
}
function recordRecall(c,quick){
 const level=quick?Math.min(3,strength(c)+1):0
 memory[c.key]={level,due:Date.now()+[0,600000,86400000,604800000][level]}
 try {localStorage.monFrPractice=JSON.stringify(memory)} catch {}
}
function practice(isVerb,repeat){
 const pool=isVerb?forms.filter(c=>!selectedVerb||c.verb===selectedVerb)
                  :spoken.filter(c=>!topic||Math.floor(c.id/10)===topic-1)
 const set=repeat||chooseSet(pool,isVerb?6:5)
 const hits=new Map(set.map(c=>[c,0]))
 let queue=shuffle([...set]), last, attempts=0, slow=false
 const title=isVerb?'Present tense':'Say it in French'
 function nextCard(){
  window.speechSynthesis?.cancel()
  const done=set.filter(c=>hits.get(c)===3).length
  if(done===set.length||attempts>=set.length*6){
   game.innerHTML=`<section><small>${title}</small><h1>${done} / ${set.length} fluent this round</h1>
   <p>${attempts} attempts · ${countReady(pool)} of ${pool.length} in this selection have three quick recalls in a row.</p>
   <button id="repeat">Repeat this set</button><button class="primary" id="more">Next set →</button><button id="back">Home</button></section>`
   $('#repeat').onclick=()=>practice(isVerb,set)
   $('#more').onclick=()=>practice(isVerb)
   $('#back').onclick=home
   return
  }
  if(!queue.length){
   queue=shuffle(set.filter(c=>hits.get(c)<3))
   if(queue.length>1&&queue[0]===last)queue.push(queue.shift())
  }
  const c=queue.shift()
  last=c
  let prompt=c.en, answer=c.fr
  if(isVerb){
   const person=['je','tu',['il','elle','on'][Math.floor(Math.random()*3)],'nous','vous',Math.random()<.5?'ils':'elles'][c.j]
   const prefix=person==='je'&&/^[aeioué]/.test(c.word)?'j’':person+' '
   prompt=prefix+'_____'
   answer=prefix+c.word
  }
  game.innerHTML=`<div class="row"><button id="back">← Home</button><small>${title}</small><b>${done}/${set.length}</b></div>
  <section><small>${isVerb?c.verb+' · '+c.meaning:'Say this aloud'}</small>
  <h2>${prompt}</h2><p>Quick recalls in a row · ${hits.get(c)} / 3</p>
  <div id="task">${isVerb?'<form><input lang="fr" aria-label="Verb form" placeholder="Verb form only" autocomplete="off" autocorrect="off" spellcheck="false"><button class="primary">Check</button></form>':''}
  <button id="reveal" class="${isVerb?'':'primary'}">${isVerb?'Show answer':'Check what I said'}</button></div>
  <div id="result" aria-live="polite"></div></section>`
  $('#back').onclick=home
  $('#reveal').onclick=()=>reveal()
  if(isVerb){
   $('form input').focus()
   $('form').onsubmit=e=>{
    e.preventDefault()
    const typed=$('form input').value.trim()
    if(typed)reveal(typed)
   }
  }else $('#reveal').focus()
  function reveal(typed){
   const correct=!isVerb||!!typed&&norm(typed)===norm(c.word)
   $('#task').hidden=true
   $('#result').innerHTML=`<div class="${correct?'good':'bad'}"><div id="typed"></div><h2 lang="fr">${answer}</h2></div>
   <div class="row"><button id="play">▶ Listen</button><label><input id="slow" type="checkbox" style="width:auto"> Slow</label></div><div id="audioMsg"></div>
   <p>Repeat aloud, then rate your first try.</p>
   ${correct?'<button id="quick" class="primary">Instant and correct</button>':''}
   <button id="again">${correct?'Hesitated or missed it':'Try again later'} ↻</button>`
   if(typed)$('#typed').textContent='You wrote “'+typed+'”'
   $('#slow').checked=slow
   $('#slow').onchange=e=>slow=e.target.checked
   $('#play').onclick=()=>sound({fr:answer})
   sound({fr:answer})
   if(correct)$('#quick').onclick=()=>rate(true)
   $('#again').onclick=()=>rate(false)
   $(correct?'#quick':'#again').focus()
  }
  function rate(quick){
   attempts++
   hits.set(c,quick?hits.get(c)+1:0)
   recordRecall(c,quick)
   nextCard()
  }
 }
 nextCard()
}
