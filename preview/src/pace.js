// Optional script pacing. Never chooses an action, inspects a clue or rolls a die.
export function scenePace({getRun,blocked,save,notify}){
 let last=performance.now(),timer
 const current=()=>document.querySelector('.stage .pace')
 function markup(r){
  const active=r.realtime
  const button=(id,text,pressed)=>'<button data-a="'+id+'" id="btn-'+id+'"'+(pressed==null?'':' aria-pressed="'+pressed+'"')+'>'+text+'</button>'
  return '<div class="pace" role="group" aria-label="剧本节奏">'+
   button('turns','回合',!active)+button('realtime','即时',!!active)+
   (active?'<output aria-live="off"></output>'+button('hold',r.paused?'继续':'暂停')+button('paceRate',(r.speed||1)+'×'):'')+'</div>'
 }
 function update(r){
  const el=current()
  if(!el)return
  const ms=r.elapsed||0,sec=Math.floor(ms/1000)
  const clock=el.querySelector('output')
  if(clock){
   const value=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
   if(clock.textContent!==value)clock.textContent=value
   el.style.setProperty('--fill',((ms%8000)/80)+'%')
  }
  const spots=[...document.querySelectorAll('.stage .spot button:not(.read)')]
  const j=r.realtime&&spots.length&&ms>=8000?(Math.floor(ms/8000)-1)%spots.length:-1
  const active=spots[j]
  for(const b of document.querySelectorAll('.stage .spot button')){
   const on=b===active
   b.classList.toggle('signal',on)
   if(on&&!b.querySelector('small')){
    const tag=document.createElement('small')
    tag.textContent='调查提示'
    b.append(tag)
   }else if(!on)b.querySelector('small')?.remove()
  }
 }
 function tick(){
  const now=performance.now(),delta=now-last
  last=now
  const r=getRun()
  if(!r||r.result||!r.realtime||r.paused||blocked()||document.hidden||!current())return
  r.elapsed=(r.elapsed||0)+Math.min(delta,500)*(r.speed||1)
  update(r)
 }
 function attach(){
  clearInterval(timer)
  const r=getRun()
  if(!r||r.result||!current())return
  if(r.timedStep!==r.step){r.elapsed=0;r.timedStep=r.step}
  last=performance.now()
  update(r)
  if(r.realtime&&!r.paused)timer=setInterval(tick,120)
 }
 function handle(a){
  if(!['turns','realtime','hold','paceRate'].includes(a))return false
  const r=getRun()
  if(!r||!current()||blocked())return true
  tick()
  if(a==='turns'||a==='realtime'){
   r.realtime=a==='realtime';r.paused=false
   notify(r.realtime?'每 8 秒提示一处线索，由你决定何时行动':'回合制 · 选择行动后推进')
  }else if(a==='hold')r.paused=!r.paused
  else r.speed=r.speed===4?1:r.speed===2?4:2
  current().outerHTML=markup(r)
  attach()
  save()
  return true
 }
 document.addEventListener('visibilitychange',()=>{last=performance.now()})
 return {markup,handle,attach}
}
