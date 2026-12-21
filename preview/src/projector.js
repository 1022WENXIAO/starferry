import {muted} from './music.js?v=paper3'
let audio
export function note(freq,len=.26,gain=.045,delay=0,end=freq){
 if(muted)return
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()
 const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+len+.01)}catch{}
}
const ease=u=>u*u*(3-2*u),clamp=x=>Math.min(1,Math.max(0,x)),wait=ms=>new Promise(r=>setTimeout(r,ms))
export async function project(i,world,show,headset){
 const root=document.querySelector('#game'),screenArea=document.querySelector('#view'),fx=document.querySelector('#fx'),flash=document.querySelector('#flash')
 const ctx=fx.getContext('2d'),reduce=document.body.classList.contains('lowMotion')?{matches:true}:matchMedia('(prefers-reduced-motion: reduce)'),voices=[392,493.88,587.33]
 if(!ctx||!flash.animate){show();return}
 root.classList.add('busy')
 const entering=i>=0,x0=screenArea.querySelector('.welcome')?.69:entering?.22+.28*i:.694,y0=screenArea.querySelector('.welcome')?.32:entering?.48:.32,colors=['#8ee2ff','#ffad66','#d590ff']

 if(!reduce.matches)screenArea.querySelectorAll('.mark,.film,.heading,.bar,.menu,.logo,.hotspot,.note,.tokens').forEach(el=>el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:245,fill:'forwards'}))
 const f=entering?voices[i]:329.63
 note(f,.84,.073);note(f*1.5,1.05,.044,.12);note(f*2,1.15,.036,.3);note(90,1.4,.08,.05,410)
 flash.innerHTML=entering?'<strong>'+world.title+'</strong><span>你的身份　·　'+world.role+'</span>':'<strong>'+headset+'</strong><span>星幕影院　·　准备选片</span>'
 const W=fx.width=Math.min(1800,Math.round(root.offsetWidth*devicePixelRatio)),H=fx.height=Math.round(W*root.offsetHeight/root.offsetWidth),t0=performance.now()
 const parts=Array.from({length:420},(_,k)=>[Math.random()*6.283,Math.random(),.1+Math.random()*.88,k%5])
 const line=(x,y,a,b,color,weight)=>{ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 const duration=reduce.matches?120:entering?1340:960
 await new Promise(res=>{function tick(t){
 let u=clamp((t-t0)/duration),move=ease(clamp((u-.12)/.88)),cx=(x0+(.5-x0)*move)*W,cy=(y0+(.5-y0)*move)*H
 if(!reduce.matches){
 screenArea.style.transformOrigin=x0*100+'% '+y0*100+'%';screenArea.style.transform='translate('+((.5-x0)*move*100)+'%,'+((.5-y0)*move*100)+'%) scale('+(1+(entering?4.4:5.8)*move**2)+')'
 ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='source-over'
 if(!entering){
 ctx.fillStyle='rgba(4,9,25,'+(.98*clamp(u*2))+')';ctx.beginPath();ctx.rect(0,0,W,H);ctx.ellipse(.5*W,.5*H,W*(.8-.51*move),H*(.78-.62*move),0,0,7);ctx.fill('evenodd')
 }
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=clamp(u*4)*.78
 const radius=W*(.086+.74*move**2)
 for(let j=0;j<parts.length;j++){
 let [a,b,z,c]=parts[j],distance=(b+u*u*.9)%1,rr=(.12+.88*distance**1.45)*radius*z,theta=a+u*3.3+distance*2.6+z*2.1
 const len=(.02+.2*move)*rr,turn=.045+.14*(1-move)
 line(cx+rr*Math.cos(theta),cy+rr*Math.sin(theta),cx+(rr+len)*Math.cos(theta+turn),cy+(rr+len)*Math.sin(theta+turn),c<2?colors[i]||'#badfff':c===2?'#ffcf7c':'#fff3d8',(.22+z*1.6)*W/1600)
 }
 ctx.lineCap='round'
 for(let l=0;l<15;l++){
 let theta=u*6+l*2.4
 ctx.beginPath()
 for(let q=0;q<=66;q++){
 let j=q/66,r=radius*(.042+(l%4*.032)+j*j*.64),phi=theta+j*4.1
 ctx.lineTo(cx+Math.cos(phi)*r,cy+Math.sin(phi)*r)
 }
 ctx.strokeStyle=l%2?'#ffda9390':(colors[i]||'#ffe5c6')+'7f'
 ctx.lineWidth=W*(.00045+.00065*(l%4));ctx.stroke()
 ctx.strokeStyle='#ffe4ba20';ctx.lineWidth=W*.009;ctx.stroke()
 }
 for(let n=0;n<5;n++){
 let r=radius*(.2+((n/7+u*u)%1)*.72),ang=u*8+n*2.4
 ctx.lineWidth=W*.0012;ctx.strokeStyle=n%2?'#ffe2aa':'#fff5eb';ctx.beginPath();ctx.arc(cx,cy,r,ang,ang+1.8);ctx.stroke()
 }
 if(entering){
 ctx.save()
 ctx.globalCompositeOperation='source-over'
 if(i===0){
  for(let j=0;j<15;j++){
   const x=((j*.37+u*.64)%1)*1.6*W-.3*W,y=cy+Math.sin(j*3.1+u*4)*H*.46
   const fog=ctx.createRadialGradient(x,y,0,x,y,.33*W)
   fog.addColorStop(0,'#e9f8fff2');fog.addColorStop(1,'#d4ebff00')
   ctx.globalAlpha=.65*u;ctx.fillStyle=fog;ctx.fillRect(0,0,W,H)
  }
 }else if(i===1){
  for(let j=0;j<85;j++){
   const [a,b,z]=parts[j],phi=a+u*4,r=(b+.6*u)%1
   ctx.save();ctx.translate(cx+Math.cos(phi)*W*r*.67,cy+Math.sin(phi)*H*r)
   ctx.rotate(a+u*10);ctx.scale(W*.018*z*(.6+move),W*.013*z)
   ctx.fillStyle=j%2?'#ffafad':'#ffe2cf';ctx.beginPath();ctx.moveTo(-1,0)
   ctx.bezierCurveTo(-.2,-.9,1,-.85,.86,0);ctx.bezierCurveTo(1,.9,-.32,.7,-1,0);ctx.fill();ctx.restore()
  }
 }else{
  for(let j=0;j<56;j++){
   const [a,b,z]=parts[j],r=(b+2*u)%1
   const x=W*Math.cos(a)*.8,y=H*Math.sin(a)*.72
   line(cx+x*r,cy+y*r,cx+x*(r+z*.34),cy+y*(r+z*.34),j%3?'#ccadff':'#fff7a8',W*.003*z)
  }
  ctx.fillStyle='#baa5ff55';for(let j=0;j<6;j++)ctx.fillRect(0,((u*3+.17*j)%1)*H,W,H*.003)
 }
 ctx.restore()
 }
 ctx.globalAlpha=1;let halo=ctx.createRadialGradient(cx,cy,0,cx,cy,radius)
 halo.addColorStop(0,'rgba(255,251,225,'+u+')');halo.addColorStop(.27,(colors[i]||'#94cbff')+'4f');halo.addColorStop(1,'transparent');ctx.fillStyle=halo;ctx.fillRect(0,0,W,H)
 }
 flash.style.opacity=ease(clamp((u-.69)/.31))
 if(u<1)requestAnimationFrame(tick);else res()
 }requestAnimationFrame(tick)})
 ctx.clearRect(0,0,W,H);screenArea.style.transform='';screenArea.style.transformOrigin=''
 await wait(reduce.matches?70:entering?580:315)
 show()
 note(f*.75,1.4,.04)
 await flash.animate([{opacity:1},{opacity:0}],{duration:reduce.matches?100:360}).finished
 flash.style.opacity=0;root.classList.remove('busy')
}
