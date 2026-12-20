let ctx,bus,fx,next,step=0,playing=false
export let muted=false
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
