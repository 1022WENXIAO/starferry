let ctx,bus,fx,next,step=0,playing=false
export let muted=false
export function setMuted(value){muted=!!value}
const tune=[[50,57,62,66,69,76],[45,52,61,64,69,73],[47,54,62,66,71,78],[43,50,59,62,69,74],[40,47,55,59,66,71],[42,49,57,61,66,73],[43,50,59,62,66,74],[45,52,59,64,69,76]]
function tone(m,t,v,d,b,type='sine'){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((m-69)/12)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.024);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(b);o.start(t);o.stop(t+d+.05)
}
function schedule(){
 if(ctx.state!=='running')return
 if(next<ctx.currentTime)next=ctx.currentTime+.04
 while(next<ctx.currentTime+.25){
 const bar=Math.floor(step/8)%8,c=tune[bar],i=step%8
 if(!i){tone(c[0]-12,next,.29,4,bus);c.slice(1,4).forEach(n=>tone(n,next,.081,4,bus))}
 tone(c[[1,2,3,4,2,3,5,4][i]],next,.15,1.45,bus)
 if(i===2||i===5)tone(c[i===2?4:3]+12,next,.055,2.6,bus)
 step++;next+=playing?.365:.425
 }}
export function sound(kind,active){
 playing=active
 if(kind==='mute')muted=!muted
 try{
 if(!ctx){ctx=new AudioContext();let mix=ctx.createDynamicsCompressor();mix.threshold.value=-10;mix.connect(ctx.destination);bus=ctx.createGain();bus.gain.value=.115;bus.connect(mix);fx=ctx.createGain();fx.gain.value=.22;fx.connect(mix);next=ctx.currentTime+.08;setInterval(schedule,80);document.addEventListener('visibilitychange',()=>{if(document.hidden)ctx.suspend();else if(!muted)ctx.resume()})}
 if(muted){ctx.suspend();return}
 ctx.resume()
 if(kind==='quiet')return
 if(['first','radio','ack','bypass','film0','film1','film2','admit','archive','close','claim','tasks','pack','mute','log','free','prev','next','boost','shop','skipFirst','hall'].includes(kind)||/^(memory|spot|read|accept)/.test(kind))return
 let notes=kind==='end'?[62,66,69,74,81]:kind==='good'?[74,81,86]:kind==='bad'?[66,61]:kind==='go'?[62,69,76,81]:[81,88]
 notes.forEach((m,i)=>tone(m,ctx.currentTime+.075*i,.17,.62,fx))
 }catch{}
}
let lastPreview=-2
export function ambience(i){
 if(!ctx||muted||ctx.currentTime-lastPreview<.36)return
 lastPreview=ctx.currentTime
 const t=lastPreview
 const notes=[[50,57,69],[74,81,83,88],[59,66,78,71]][i]
 notes.forEach((m,j)=>tone(m,t+j*[.19,.1,.075][i],.15,[1.6,1,.57][i],fx,i===2?'triangle':'sine'))
 if(i===1)return
 const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=noise.getChannelData(0)
 for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),vol=ctx.createGain()
 source.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(i?220:560,t)
 filter.frequency.exponentialRampToValueAtTime(i?1250:150,t+1.35)
 vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(.24,t+.36)
 vol.gain.exponentialRampToValueAtTime(.0001,t+1.82)
 source.connect(filter);filter.connect(vol);vol.connect(fx);source.start()
}

export function foley(material,active=false){
 if(muted||document.hidden)return
 sound('quiet',active)
 if(!ctx||!fx)return
 const t=ctx.currentTime
 function rustle(lag,duration,hz,level,fall=0.54){
  const len=Math.ceil(ctx.sampleRate*duration),a=ctx.createBuffer(1,len,ctx.sampleRate),d=a.getChannelData(0)
  for(let j=0;j<len;j++)d[j]=(Math.random()*2-1)*(.66+.3*Math.sin(j*.0013))
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain()
  src.buffer=a;filter.type='bandpass';filter.frequency.setValueAtTime(hz,t+lag);filter.frequency.exponentialRampToValueAtTime(hz*fall,t+lag+duration)
  v.gain.setValueAtTime(.0001,t+lag);v.gain.exponentialRampToValueAtTime(level,t+lag+.007);v.gain.exponentialRampToValueAtTime(.0001,t+lag+duration)
  src.connect(filter);filter.connect(v);v.connect(fx);src.start(t+lag)
 }
 switch(material){
 case 'tear':
   for(let i=0;i<16;i++)rustle(.017*i+.00048*i*i,.055,2050+Math.random()*2150,.34+Math.random()*.26,1.34)
   rustle(.035,.43,800,.23,2);break
 case 'stamp':
   rustle(0,.126,1160,.9,.22);tone(42,t,.88,.29,fx);tone(50,t+.013,.4,.21,fx)
   rustle(.07,.065,2100,.44);tone(83,t+.102,.14,.3,fx);break
 case 'paper':rustle(0,.16,3950,.26,.45);rustle(.056,.18,1560,.2,1.7);break
 case 'turn':rustle(0,.31,1760,.4,2.6);rustle(.14,.35,3200,.27,.25);break
 case 'key':rustle(0,.078,4200,.37);tone(56,t,.28,.08,fx);rustle(.077,.056,820,.46);break
 case 'brass':tone(88,t,.22,.54,fx);tone(100,t+.04,.12,.33,fx);rustle(0,.056,3160,.28);break
 case 'swell':rustle(0,2.6,510,.29,1.8);tone(46,t+.15,.11,1.8,fx);tone(53,t+.16,.09,1.7,fx);break
 case 'train':tone(78,t,.17,.94,fx);tone(74,t+.23,.14,.8,fx);break
 case 'silk':rustle(0,.77,2800,.18,.42);tone(76,t+.11,.12,1,fx);break
 }
}