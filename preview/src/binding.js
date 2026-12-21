import {foley} from './music.js?v=paper3'
const reduce=()=>document.body.classList.contains('lowMotion')||matchMedia('(prefers-reduced-motion:reduce)').matches
const wait=t=>new Promise(done=>setTimeout(done,t))
export const serial=n=>'SF '+String(n).padStart(6,'0')
export function install(root){
 // Window openings in normalized image coordinates; keep mullions and interior objects in front.
 root.insertAdjacentHTML('afterbegin','<svg style="position:absolute;width:0;height:0" aria-hidden="true"><defs><clipPath id="panes" clipPathUnits="objectBoundingBox"><path d="M.232 .085 L.355 .085 .358 .447 .269 .447 .258 .361 .244 .348 .243 .304 .222 .284 .215 .272 .196 .298 .193 .329 .182 .348 .172 .411 .16 .405 .155 .353 .15 .345 Q.169 .2 .232 .085Z M.365 .085H.514V.447H.365Z M.525 .084H.795Q.85 .168 .839 .186L.832 .224Q.823 .231 .856 .254L.86 .26 .862 .28 .858 .363 .867 .368 .866 .447H.525Z M.367 .469H.514V.635H.383L.365 .53Z M.526 .47H.694V.638H.526Z M.707 .47H.791L.791 .487 .784 .51 .79 .532 .781 .549 .782 .574 .737 .601 .723 .635 .707 .635Z"/></clipPath></defs></svg>')
 const edge=Array.from({length:40},(_,i)=>(i%2?99.1:100)+'% '+i*100/39+'%').join(',')
 root.style.setProperty('--edge','polygon(0 0,'+edge+',0 100%)')
 // Draw a small reusable tile of rag paper fibers.
 let c=document.createElement('canvas');c.width=c.height=300
 let ctx=c.getContext('2d')
 for(let i=0;i<28500;i++){
  let x=Math.random()*300,y=Math.random()*300
  ctx.fillStyle=i%2?'#71361433':'#fffbea88'
  ctx.fillRect(x,y,1.3,1)
  if(i%9===0){
   ctx.beginPath();ctx.strokeStyle=i%3?'#69332424':'#fffffd90';ctx.lineWidth=.6
   ctx.moveTo(x,y);ctx.quadraticCurveTo(x+2,y-1,x+2+Math.random()*6,y+Math.random()*5-2);ctx.stroke()
  }
 }
 root.style.setProperty('--rag','url('+c.toDataURL()+')')
 let last=0
 root.addEventListener('pointermove',e=>{
  if(reduce()||e.pointerType==='touch')return
  const el=e.target.closest('.cinTicket,.door,.sheet,.ticket,.airwaves,.firstStage,.desk,.stage')
  if(!el)return
  const b=el.getBoundingClientRect()
  let x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
  if(matchMedia('(orientation:portrait)').matches)[x,y]=[y,1-x]
  const s=el.style
  s.setProperty('--light',Math.round(x*125-10)+'%')
  s.setProperty('--tilt',(x-.5)*-7+'deg')
  s.setProperty('--depthX',(x-.5)*1.4+'rem')
  s.setProperty('--depthY',(y-.5)*.84+'rem')
 })
 root.addEventListener('pointerover',e=>{
  const b=e.target.closest('button')
  if(e.pointerType!=='mouse'||!b||b.contains(e.relatedTarget)||performance.now()-last<160)return
  last=performance.now()
  if(b.matches('.invitation,.ticket,.reel,.door'))foley('paper',!!root.querySelector('.stage'))
 })
 root.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||b.dataset.a==='mute')return
  const kind=b.matches('.knob,.pack,.boost,.fineBtn,.circle,.ringBell')?'brass':b.matches('.keys,.onkey,.enter,.headset')?'key':b.matches('.reel,.chart,.pager button,.archive')?'turn':'paper'
  foley(kind,!!root.querySelector('.stage,.firstStage'))
 })
}
const press=`<svg viewBox="0 0 160 165" class="pressTool" aria-hidden="true"><defs>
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
export function ticketFace(w,i,n,seal,stub=true){
 return '<div class="cinTicket c'+i+'" style="--pos:'+50*i+'%"><div class="foilMain"><div class="engraving"></div><div class="filigree"></div><div class="issue"><small>星 幕 影 院　✦　0'+(i+1)+'</small><strong>'+w.title+'</strong><span>'+w.role+'　/　'+serial(n)+'</span></div><div class="markInk">'+seal+'<b>已 检 票</b></div></div>'+(stub?'<div class="rip">'+seal+'<b>入 场</b><span>№ '+String(n).padStart(4,'0')+'</span></div>':'')+'</div>'
}
export async function punch(root,content,n){
 const layer=document.createElement('div')
 layer.className='punchStage'
 layer.innerHTML='<div class="jig">'+content+press+'</div><div class="binder"><span>票 根 册</span></div><span class="arrivalLabel">星 幕 影 院　/　检 票</span>'
 root.append(layer)
 const label=layer.querySelector('.arrivalLabel')
 const rest=reduce()
 try{
  await wait(rest?40:485);layer.classList.add('struck');foley('stamp')
  label.textContent='检 票 通 过　 ·　'+serial(n)
  await wait(rest?175:525)
  layer.classList.add('separating');foley('tear')
  await wait(rest?70:545)
  layer.classList.add('filing');foley('turn')
  await wait(rest?45:565)
  layer.classList.add('bound');foley('paper');label.textContent='票 根 已 收 好'
  await wait(rest?170:435)
 }finally{layer.remove()}
}
export function coast(){
 return '<div class="oceanSet"><div class="distant"></div><div class="beacon"></div><div class="waveFront"></div><div class="midFerry"><span class="liner"></span><i></i></div><div class="glitterWater"></div></div><div class="oakFrame"></div><div class="steamNear"></div>'
}
