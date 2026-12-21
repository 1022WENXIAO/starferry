const stampTool=`<svg viewBox="0 0 160 165" class="pressTool" aria-hidden="true"><defs>
<linearGradient id="woodT"><stop stop-color="#3c2032"/><stop offset=".25" stop-color="#944633"/><stop offset=".42" stop-color="#c9774a"/><stop offset=".61" stop-color="#914430"/><stop offset="1" stop-color="#351a27"/></linearGradient>
<linearGradient id="brassT"><stop stop-color="#8a4c38"/><stop offset=".18" stop-color="#f0bc6e"/><stop offset=".33" stop-color="#ffefac"/><stop offset=".66" stop-color="#bd7643"/><stop offset=".88" stop-color="#f5ba67"/><stop offset="1" stop-color="#643035"/></linearGradient>
</defs>
<g stroke="#472335" stroke-width="2">
<path fill="url(#woodT)" d="M57 106Q73 85 49 54C22 14 58 4 80 4S138 14 111 54Q87 85 103 106Z"/>
<path fill="none" stroke="#f5bd81" d="M47 26Q49 15 70 13M53 45Q65 62 67 76"/>
<rect fill="url(#brassT)" x="57" y="82" width="46" height="10" rx="4"/>
<rect fill="url(#brassT)" x="52" y="96" width="56" height="13" rx="4"/>
<rect fill="#7f2339" x="9" y="139" width="142" height="15" rx="4"/>
<rect fill="url(#woodT)" x="7" y="107" width="146" height="37" rx="7"/>
<path stroke="#f9bd78" d="M12 114h136M10 137h140"/>
<rect x="43" y="111" width="74" height="28" fill="url(#brassT)" rx="4"/>
<circle cx="25" cy="125" r="4" fill="#ecc586"/><circle cx="135" cy="125" r="4" fill="#ecc586"/>
</g><path fill="#653031" stroke="none" d="M80 113l3 9 11 3-11 3-3 9-3-9-11-3 11-3z"/></svg>`
// Surface effects live apart from the inventory and story state.
const fxQuiet=()=>state.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches
const rootScene=document.querySelector('main')
const repeats=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function makePaper(){
 const c=document.createElement('canvas');c.width=c.height=196
 const g=c.getContext('2d')
 for(let i=0;i<6800;i++){
  const x=Math.random()*196,y=Math.random()*196
  g.fillStyle=i%2?'#47251215':'#ffffff32';g.fillRect(x,y,1,1)
  if(i%14===0){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y+1,x+3+3*Math.random(),y-1+3*Math.random());g.lineWidth=.55;g.strokeStyle=i%4?'#5b30161c':'#ffffff52';g.stroke()}
 }
 document.documentElement.style.setProperty('--fleck','url('+c.toDataURL()+')')
}
makePaper()
const steam='<svg class="vapour" aria-hidden="true" viewBox="0 0 90 130">'+repeats(3,j=>'<path style="--i:'+j+'" d="M'+(38+j*11)+' 130 C'+(7+j*9)+' 92 '+(85-j*6)+' 77 '+(45+j*5)+' 43 Q'+(28+j*14)+' 19 '+(49+j*6)+' 2"/>')+'</svg>'
const windowArea={study:[22,14,60,49],living:[22,21,49,34],bed:[21,13,56,34],bath:[73,16,26,42]}

function doorEdges(place){
 const door={
  study:[['bed','M64 726 V162 Q64 68 137 90 L200 111 Q253 129 253 206 V725'],['living','M1497 727 V154 L1672 46']],
  living:[['study','M27 747 V112 L263 225 V701'],['city','M1321 700 V203 H1558 V700 H1321']],
  bed:[['study','M60 731 V177 Q60 66 131 88 L169 103 Q221 117 221 204 V690 L60 731'],['shelf','M1415 568 V176 Q1414 132 1437 126 L1614 56 Q1647 44 1647 90 V558 Q1647 586 1622 585 Z']],
  bath:[['study','M42 783 V204 Q40 100 124 128 L167 143 Q219 154 219 225 V735 L42 783']]
 }
 return '<svg class="edgeLight" preserveAspectRatio="none" viewBox="0 0 1672 941" aria-hidden="true">'+door[place].map(([id,d])=>'<path data-light="'+id+'" d="'+d+'" pathLength="1"/>').join('')+'</svg>'
}
function ambienceFor(place){
 if(venues.has(place))return venueLight(place)
 if(place==='city')return '<div class="air city-air" aria-hidden="true">'+sparkles(16,7,71,86,27)+'</div>'
 const [x,y,w,h]=windowArea[place]
 const water=place==='bath'?[68,64,26,3]:place==='bed'?[63,51,12,6]:place==='living'?[26,52,39,4]:[24,58,21,6]
 return doorEdges(place)+'<div class="air" aria-hidden="true"><div class="glass" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></div>'+sparkles(12,...water)+
 repeats(13,j=>'<i class="dust" style="left:'+(6+(j*39.63)%87)+'%;top:'+(25+j*23%64)+'%;--i:'+j+'"></i>')+'</div>'+
 (place==='study'?'<button class="teacup" data-id="tea" aria-label="轻碰茶杯">'+steam+'<i></i></button>':'')
}
function sparkles(n,x,y,w,h){
 return repeats(n,j=>'<i class="glint" style="--i:'+j+';left:'+(x+(j*13.047%1)*w)+'%;top:'+(y+(j*.534%1)*h)+'%"></i>')
}
const screen='<div class="monitor" aria-hidden="true"><i></i><b></b></div><div class="keyLight"></div><span>个人电脑</span>'
function mountRoom(controls){
 const last=stage.dataset.room,change=last!==here
 if(change){
  const scene=document.createElement('div')
  scene.className='seaview '+(here==='city'?'cityview':venues.has(here)?'venueView':'')
  scene.innerHTML='<div class="bg" style="background-image:url('+art[here]+')"></div><div class="shade"></div>'+ambienceFor(here)+'<div class="controls"></div>'
  const old=stage.querySelector('.seaview')
  stage.dataset.room=here
  stage.replaceChildren(scene)
  if(old&& !fxQuiet()){
   const from=document.createElement('div')
   from.className='depart';from.dataset.room=last;from.style.backgroundImage='url('+art[last]+')';stage.append(from)
   const mask=document.createElement('div');mask.className='doorlight';stage.append(mask)
   const side=here==='bed'||last==='living'&&here==='study'||here==='study'&&last==='city'?'left':'right'
   from.style.transformOrigin=side+' center'
   mask.style.background='linear-gradient(to '+side+',transparent 5%,#ffedc942 40%,#fffdf2ad 76%,transparent)'
   const image=new Image();image.src=art[here]
   Promise.race([image.decode().catch(()=>{}),new Promise(done=>setTimeout(done,700))]).then(()=>{
    if(!from.isConnected)return
    const door=old.querySelector('[data-light="'+here+'"]')
    if(door){
     const edge=old.querySelector('.edgeLight')
     door.classList.add('departing')
     from.append(edge)
    }
    const move=from.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.14)'}],{duration:410,easing:'ease-out'})
    mask.animate([{opacity:0,translate:side==='right'?'-70%':'70%'},{opacity:.75,offset:.38},{opacity:0,translate:side==='right'?'60%':'-60%'}],410)
    move.finished.then(()=>{from.remove();mask.remove()})
   })
  }
 }
 const view=stage.querySelector('.seaview')
 const layer=view.querySelector('.controls')
 const prior=layer.querySelector('.phone')
 if(prior&&!phone&&!fxQuiet()){
  prior.inert=true;prior.classList.add('stowing')
  view.append(prior);setTimeout(()=>prior.remove(),240)
 }
 layer.innerHTML=controls
 if(prior&&phone)layer.querySelector('.phone')?.classList.add('steady')
 if(!change)layer.classList.add('steady')
 if(here==='study'){
  layer.querySelector('.mark.gold i').insertAdjacentHTML('beforeend','<b aria-hidden="true" class="orbitLine"></b>')
 }
}
function portalMenu(){
 const roles=['守灯人','掌灯女官','记忆检修师']
 const cards=worlds.map((w,j)=>btn('launch:'+j,
 '<span class="archPhoto"><i></i><b>0'+(j+1)+'</b><em>'+icon(['ring','star','core'][j])+'</em></span>'+
 '<span class="archTicket"><span><strong>'+w+'</strong><small>'+roles[j]+'　/　约 3 分钟</small></span><i>'+icon('go')+'</i></span>'+
 (state.wins.includes(j)?'<span class="seenMark">已归档</span>':''),'worldArch scene'+j)).join('')
 const run=films().run
 const intro=run?btn('resume',icon('play')+' 继续 · '+esc(run.w.title),'ua'):btn('training',icon('ticket')+' 免费练习 · 雾海灯塔','ua')
 shell('传送门','STARFERRY　 /　01','<div class="skyIndex">'+cards+'</div><div class="portalFoot">'+intro+btn('classic',icon('film')+' 星幕放映厅','lightbtn')+'</div>','','starGate')
}
const citySeal='<div class="citySeal"><b>✦</b><i>已登记</i><small>ZERO CITY</small></div>'
function credential(){
 const face='<div class="paperPass"><div class="permitArt"></div><div class="permitName"><small>零 界 市　✦　旅 客 通 行 证</small><h3>时空管理中心</h3><p>'+user()+'　 /　 SF '+state.uid+'</p></div>'+(state.hall?citySeal:'<div class="inkTarget">'+icon('ring')+'</div>')+'<div class="permitEnd">'+icon('ring')+'<b>通行</b><small>№ 01</small></div></div>'
 shell('见习登记','BUREAU　/　01',face+'<div class="permitFoot"><span>'+icon(state.hall?'check':'edit')+(state.hall?'通行证已存入票根册':'请在通行证上盖章')+'</span>'+(state.hall&&!fxQuiet()?btn('restamp',icon('edit')+' 重看盖章','lightbtn'):'')+action(state.hall?'bureau:2':'stamp',state.hall?'领取委托':'盖章报到')+'</div>','','passport')
}
function showSeal(){
 const ticket=veil.querySelector('.paperPass')
 if(!ticket||fxQuiet())return
 ticket.classList.add('inking')
 ticket.insertAdjacentHTML('beforeend',stampTool)
 setTimeout(()=>{if(ticket.isConnected){material('stamp');burst(ticket.querySelector('.citySeal'),'#bc4637',10)}},327)
}
function relative(node,x=.5,y=.5){
 const r=node.getBoundingClientRect(),p=rootScene.getBoundingClientRect()
 const X=(r.left+r.width*x-p.left)/p.width,Y=(r.top+r.height*y-p.top)/p.height
 return p.width<p.height?[100*Y,100*(1-X)]:[100*X,100*Y]
}
function particle(x,y,cls){
 const el=document.createElement('i')
 el.className='spark '+cls;el.style.left=x+'%';el.style.top=y+'%'
 rootScene.append(el);return el
}
function playFx(el,frames,opts){
 if(fxQuiet()){el.remove();return}
 const motion=el.animate(frames,opts)
 motion.onfinish=motion.oncancel=()=>el.remove()
}
function burst(el,color='#ffde9b',n=7){
 if(!el||fxQuiet())return
 const [x,y]=relative(el)
 for(let i=0;i<n;i++){
  const star=particle(x,y,'shard'),a=Math.PI*2*i/n,d=2.3+Math.random()*3
  star.style.background=color
  playFx(star,[{transform:'scale(.4)',opacity:0},{opacity:1,offset:.14},{transform:'translate('+d*Math.cos(a)+'rem,'+d*Math.sin(a)+'rem) rotate(125deg) scale(.2)',opacity:0}],{duration:480+i*13,easing:'ease-out'})
 }
}
function flySymbol(from,to,glyph){
 if(!to||fxQuiet())return
 const [x,y]=from,[u,v]=relative(to),el=particle(x,y,'coinWing')
 el.innerHTML=icon(glyph)
 playFx(el,[{opacity:0,scale:'.6'},{opacity:1,scale:'1.12',offset:.18},{left:(x+u)/2+'%',top:(y+v)/2-8+'%',offset:.53},{left:u+'%',top:v+'%',scale:'.55'}],{duration:540,easing:'cubic-bezier(.28,.66,.54,1)'})
 setTimeout(()=>{if(to.isConnected){to.animate([{scale:1},{scale:1.16},{scale:1}],300);burst(to)}},500)
}
// Short material sounds, generated locally after the first gesture.
let audio
function material(type){
 if(!state.volume||document.hidden||state.reduce&&type==='hover')return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  const t=audio.currentTime
  function tone(hz,delay,dur,gain,end){
   const o=audio.createOscillator(),v=audio.createGain(),start=t+delay
   o.frequency.value=hz
   if(end)o.frequency.exponentialRampToValueAtTime(end,start+dur)
   v.gain.value=.0001;v.gain.linearRampToValueAtTime(gain,start+.005);v.gain.exponentialRampToValueAtTime(.0001,start+dur)
   o.connect(v);v.connect(audio.destination);o.start(start);o.stop(start+dur+.01)
  }
  function scrape(hz,dur,gain,delay=0){
   const b=audio.createBuffer(1,Math.floor(audio.sampleRate*dur),audio.sampleRate),data=b.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)
   const o=audio.createBufferSource(),v=audio.createGain(),f=audio.createBiquadFilter()
   o.buffer=b;v.gain.value=gain;f.type='bandpass';f.frequency.setValueAtTime(hz,t+delay);f.frequency.exponentialRampToValueAtTime(hz*.45,t+delay+dur)
   o.connect(f);f.connect(v);v.connect(audio.destination);o.start(t+delay)
  }
  switch(type){
   case 'cup':tone(1430,0,.44,.039);tone(2332,.014,.22,.017);tone(1397,.065,.23,.019);break
   case 'key':scrape(3200,.05,.095);tone(330,0,.08,.033,150);scrape(1800,.04,.08,.066);break
   case 'lock':tone(1060,0,.18,.04);tone(1550,.055,.22,.024);scrape(2100,.07,.09);break
   case 'stamp':tone(176,0,.18,.105,57);scrape(670,.08,.39);scrape(3200,.04,.055,.085);break
   case 'door':scrape(1250,.24,.086);tone(398,0,.1,.036,145);tone(722,.105,.35,.015);break
   case 'paper':scrape(3600,.19,.107);scrape(1900,.16,.099,.065);break
   case 'portal':tone(392,0,.63,.042);tone(587,.087,.66,.032);tone(880,.156,.7,.025);break
   case 'phone':tone(620,0,.12,.027,860);tone(1090,.067,.12,.016);break
   case 'hover':scrape(1800,.085,.042);break
   default:tone(756,0,.085,.021,510)
  }
 }catch{}
}
function launchLight(url){
 if(fxQuiet()||!document.startViewTransition && !Element.prototype.animate){gameDisplay.launch(url);return}
 const cover=document.createElement('div')
 cover.className='threshold'
 cover.innerHTML='<i></i><i></i><b>✦</b>'
 rootScene.append(cover)
 let left=false
 const leave=()=>{if(left)return;left=true;gameDisplay.launch(url)}
 setTimeout(leave,310)
 setTimeout(()=>cover.remove(),4200)
}
function playTouch(b,id){
 if(document.querySelector('.threshold'))return
 const k=id.split(':')[0]
 const type=venues.has(k)||k==='visit'?'door':({tea:'cup',desk:'key',toggle:'phone',portal:'portal',bed:'door',study:'door',city:'door',living:'door',bath:'door',stamp:'paper',shelf:'paper',volume:'paper',reader:'paper',pay:'paper',archive:'paper',library:'paper',shop:'paper',letter:'paper',reward:'lock',buy:'lock',equip:'lock',training:'paper',launch:'paper'})[k]||(/^(wear-|where-|gear)/.test(k)?'lock':'tap')
 if(k!=='audio')material(type)
 const source=relative(b),before=[state.coins,state.tech,state.cash]
 const volume=b.querySelector('.volume')
 const starting=volume?relative(volume):null
 const previousPage=pageUI,scroll=veil.querySelector('.cbody')?.scrollTop
 if(k==='tea'){
  if(!fxQuiet()){
   b.classList.remove('stir');void b.offsetWidth;b.classList.add('stir')
   burst(b,'#fff5c5',5)
  }
  return
 }
 if(k==='restamp'&&state.hall){credential();showSeal();return}
 dispatch(id)
 if(k==='audio')material('phone')
 if(fxQuiet())return
 if(k==='stamp'&&state.hall)showSeal()
 if(k==='portal'){
  const gate=veil.querySelector('.starGate')
  if(gate){
   gate.style.transformOrigin=Math.max(5,Math.min(95,source[0]))+'% '+source[1]+'%'
   gate.animate([{opacity:.15,transform:'scale(.63)'},{opacity:1,transform:'scale(1)'}],{duration:345,easing:'cubic-bezier(.19,.84,.38,1)'})
  }
 }

 const box=veil.querySelector('.console')
 if(box&&dialog==='console'){
  if(previousPage===pageUI&&scroll)box.querySelector('.cbody').scrollTop=scroll
  if(starting){
   const next=box.querySelector('.volume')
   if(next){
    const [x,y]=relative(next)
    next.animate([{transform:'translate('+ (starting[0]-x)*rootScene.offsetWidth/100+'px,'+(starting[1]-y)*rootScene.offsetHeight/100+'px) rotate(-7deg) scale(.88)'},{transform:'none'}],{duration:355,easing:'cubic-bezier(.2,.8,.22,1)'})
   }
  }
  if(k==='pay'&&state.coins<before[0]){
   box.querySelector('.volume')?.classList.add('booked')
   setTimeout(()=>{if(box.isConnected)material('stamp')},260)
  }
  if(['add','train','setskill','equip','take','store','buy','sell','craft','reward','gift','resolve'].includes(k)){
   const match=box.querySelector('[data-id="'+id+'"]')||box.querySelector('.hands,.slots,.clist')
   if(match)match.animate([{filter:'brightness(1.17)',scale:'.98'},{filter:'none',scale:'1'}],340)
  }
  if(k==='ask')box.querySelector('.chatNPC p')?.animate([{opacity:0,translate:'0 .42rem'},{opacity:1,translate:'0 0'}],260)
 }
 if(k.startsWith('wear-')){
  const worn=veil.querySelector('.gcard.isOn[data-id="'+id+'"]')
  if(worn)burst(worn,'#b6874b')
 }
 if(rooms[id])return
 const funds=stage.querySelectorAll('.fund')
 ;[state.coins,state.tech,state.cash].forEach((v,i)=>{
  const delta=v-before[i]
  if(!delta||!funds[i])return
  const target=funds[i]
  if(delta>0)flySymbol(source,target,['core','star','medal'][i])
  const [x,y]=relative(target)
  const change=particle(x,y,'fundDelta '+(delta>0?'gain':'spend'))
  change.textContent=(delta>0?'+':'')+delta+' '+['奉献值','技巧值','奇点币'][i]
  playFx(change,[{opacity:0,translate:'0 0'},{opacity:1,translate:'0 2.65rem',offset:.17},{opacity:1,translate:'0 2.65rem',offset:.78},{opacity:0,translate:'0 2rem'}],1250)
 })
}
let previousBrush=0
document.addEventListener('pointerover',e=>{
 const node=e.target.closest('button')
 if(!node||node.contains(e.relatedTarget)||e.pointerType!=='mouse')return
 if(node.matches('.books button,.worldArch')&&performance.now()-previousBrush>300){material('hover');previousBrush=performance.now()}
})
function shine(e){
 const el=e.target.closest('.books button,.worldArch,.paperPass,.scmd,.identity,.gcard,.tiles button,.ua,.mark,.dockmain')
 if(!el||fxQuiet())return
 const b=el.getBoundingClientRect()
 let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 if(rootScene.getBoundingClientRect().width<rootScene.getBoundingClientRect().height)[x,y]=[y,1-x]
 el.style.setProperty('--beam',Math.round(100*x)+'%')
 el.style.setProperty('--tip',((x-.5)*10).toFixed(1)+'deg')
 el.style.setProperty('--vert',Math.round(100*y)+'%')
}
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')shine(e)},{passive:true})
document.addEventListener('pointerdown',e=>{
 shine(e)
 const b=e.target.closest('button')
 if(!b||b.disabled||fxQuiet())return
 const [x,y]=relative(b)
 if(b.matches('.mark,.zone,.scmd,.teacup,.dockmain,.apps button,.part,.tiles button,.minibar button,.tools button')){
  const dot=particle(x,y,'wave')
  playFx(dot,[{opacity:1,scale:'.15'},{opacity:0,scale:'1.9'}],360)
 }
},{passive:true})
