const $=s=>document.querySelector(s), game=$('#game')
const topics=['All situations','At the café','Getting around','Asking for help','Making plans','Everyday life','Shopping']
const modes=['Missing word','Build a sentence','Dictation','Review']
const hints=['Fill the gap in French','Put the words in order','Listen and type in French','Practise missed phrases']
let stats={total:0,right:0,miss:[]},topic=0,mode,deck,i,score,missed
try{stats=JSON.parse(localStorage.monFrV1)||stats}catch{}
const shuffle=a=>{
 for(let j=a.length-1;j>0;j--){
  const k=Math.floor(Math.random()*(j+1))
  ;[a[j],a[k]]=[a[k],a[j]]
 }
 return a
}
const norm=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.,!?]/g,'').replace(/[’']/g,"'").trim().replace(/\s+/g,' ')
let muted=false
try{muted=localStorage.monFrMuted==='1'}catch{}
const toggle=document.createElement('button')
toggle.type='button'
$('header').style.flexWrap='wrap'
$('header strong').style.marginRight='auto'
$('#stats').before(toggle)
function syncSound(){
 toggle.textContent=muted?'Sound off':'Sound on'
 if($('#play')){
  $('#play').disabled=$('#slow').disabled=muted
  $('#audioMsg').textContent=muted&&$('#dictation')?'Turn sound on to listen, or reveal the answer.':''
 }
 const dictation=document.querySelectorAll('.grid .mode')[2]
 if(dictation){
  dictation.disabled=muted
  dictation.querySelector('em').textContent=muted?'Turn sound on for dictation':hints[2]
 }
}
toggle.onclick=()=>{
 muted=!muted
 if(muted)window.speechSynthesis?.cancel()
 try{localStorage.monFrMuted=muted?'1':'0'}catch{}
 syncSound()
}
function home(){
 window.speechSynthesis?.cancel()
 game.innerHTML=`<div class="hero"><small>French practice · A1–A2</small><h1 lang="fr">On y va ?</h1><p>Make everyday French automatic.</p></div>
 <label><small>Choose a situation</small><select>${topics.map((t,j)=>`<option value="${j}">${t}</option>`).join('')}</select></label>
 <div id="practice"></div><small>Quick games</small><div class="grid">${modes.map((m,j)=>`<button class="mode" ${j===3&&!stats.miss.length?'disabled':''}><small>0${j+1} ↗</small>${m}<em>${hints[j]}${j===3?' ('+stats.miss.length+' total)':''}</em></button>`).join('')}</div>`
 $('select').value=topic
 $('select').onchange=e=>topic=+e.target.value
 mountPractice()
 document.querySelectorAll('.grid .mode').forEach((b,j)=>b.onclick=()=>start(j))
 syncSound()
}
function start(j,pool){
 mode=j
 deck=shuffle(pool||phrases.filter(p=>mode===3?stats.miss.includes(p.id):!topic||Math.floor(p.id/10)===topic-1)).slice(0,10)
 i=score=0
 missed=[]
 draw()
}
function sound(p){
 if(muted){syncSound();return}
 const warn=()=>!muted&&$('#audioMsg')&&($('#audioMsg').textContent='French audio unavailable. Use Reveal to see the sentence.')
 if(!window.speechSynthesis)return warn()
 speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(p.fr)
 u.lang='fr-FR'
 u.rate=$('#slow').checked?.65:.92
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))warn()}
 speechSynthesis.speak(u)
}
function draw(){
 const p=deck[i],build=mode===1,listen=mode===2
 game.innerHTML=`<div class="row"><button id="back">← Home</button><small>${modes[mode]}</small><b>${i+1} / ${deck.length}</b></div>
 <progress max="${deck.length}" value="${i}"></progress>
 <section><small>${topics[1+Math.floor(p.id/10)]}</small>
 <h2 ${listen?'id="dictation"':''} lang="${build||listen?'en':'fr'}">${build?p.en:listen?'What do you hear?':p.gap}</h2>
 ${build||listen?'':'<p>'+p.en+'</p>'}
 <div class="row"><button id="play">▶ Listen</button><label><input style="width:auto" type="checkbox" id="slow"> Slow</label></div><div id="audioMsg" role="status"></div>
 <form><input aria-label="French answer" lang="fr" autocomplete="off" spellcheck="false" autocorrect="off" placeholder="${build?'Tap the words below':listen?'Type the sentence':'Type the missing word'}" ${build?'readonly':''}>
 <div id="tiles"></div><button class="primary">Check answer</button><div class="row">${build?'<button type="button" id="undo">↶ Undo</button>':''}<button type="button" id="show">Reveal answer</button></div></form><div id="feedback" aria-live="polite"></div></section>`
 $('#back').onclick=home
 $('#play').onclick=()=>sound(p)
 const input=$('form input'), chosen=[]
 if(build){
 $('#tiles').className='grid'
 for(const word of shuffle(p.fr.replace(/[.,!?]/g,'').trim().split(' '))){
 const b=document.createElement('button')
 b.type='button'
 b.textContent=word
 b.onclick=()=>{chosen.push(b);b.disabled=true;input.value=chosen.map(x=>x.textContent).join(' ');input.scrollLeft=input.scrollWidth}
 $('#tiles').append(b)
 }
 $('#undo').onclick=()=>{if(chosen.length)chosen.pop().disabled=false;input.value=chosen.map(x=>x.textContent).join(' ')}
 }else input.focus()
 $('form').onsubmit=e=>{e.preventDefault();if(input.value.trim())grade(norm(input.value)===norm(build||listen?p.fr:p.word))}
 $('#show').onclick=()=>grade(false)
 syncSound()
 if(listen)sound(p)
 function grade(ok){
 stats.total++
 stats.miss=stats.miss.filter(id=>id!==p.id)
 if(ok){score++;stats.right++}else{stats.miss.push(p.id);missed.push(p)}
 try{localStorage.monFrV1=JSON.stringify(stats)}catch{}
 $('form').hidden=true
 $('progress').value=i+1
 $('#feedback').innerHTML=`<div class="${ok?'good':'bad'}"><b>${ok?'Très bien !':'Saved for review'}</b><div id="answer"></div><h2 lang="fr">${p.fr}</h2>${p.en}</div><button class="primary" id="next">${i+1===deck.length?'See results':'Next →'}</button>`
 if(input.value)$('#answer').textContent='You wrote “'+input.value+'”'
 $('#next').onclick=()=>{window.speechSynthesis?.cancel();if(++i<deck.length)draw();else finish()}
 $('#next').focus()
 }
}
function finish(){
 game.innerHTML=`<section><small>Round complete</small><h1>${score} / ${deck.length}</h1><p>${missed.length?missed.length+' saved for review':'Bravo !'}</p><button class="primary" id="again">${missed.length?'Retry missed phrases':'Play again'}</button><button id="home">Choose a game</button></section>`
 $('#again').onclick=()=>missed.length?start(mode,missed):start(mode===3&&!stats.miss.length?0:mode)
 $('#home').onclick=home
}
$('#stats').onclick=()=>{
 $('#report').innerHTML=`<h2>My progress</h2><p>${stats.right} correct out of ${stats.total} attempts</p><p>${practiceSummary()}</p><small>For review · ${stats.miss.length}</small>${stats.miss.map(id=>`<p><b>${phrases[id].fr}</b><br>${phrases[id].en}</p>`).join('')}<p>Progress stays in this browser.</p>`
 $('dialog').showModal()
}
$('#close').onclick=()=>$('dialog').close()
home()
