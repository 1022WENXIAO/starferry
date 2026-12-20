import {fresh,worlds,stats,config,level,values,begin,check,choose,settle,buy,ledger,cleared,discovered,updatePreview,unlock,today} from './src/story.js?v=6'
import {icon as I} from './src/icons.js'
import {sound,muted} from './src/music.js'
import {project,note} from './src/projector.js'
const $=s=>document.querySelector(s), view=$('#view'),overlay=$('#overlay'),key='starferry-01'
let p=fresh(),panel='',timer,local=true,busy=false,draft=null,tab=0,live=false,useAI=false
try{p=JSON.parse(localStorage.getItem(key))||p}catch{local=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(p))}catch{local=false}}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const art=i=>'url("'+['./assets/world0.webp','./assets/world1.webp','./assets/world2.webp'][i]+'")'
const button=(a,t,c='',title='')=>`<button type="button" id="btn-${a}" data-a="${a}" class="${c}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${t}</button>`
const tool=(a,i,t)=>button(a,I(i),'tool',t)
function toast(msg){let el=$('#notice');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2300)}

if(p.name==='星旅人')p.name='放映员 01'
let mode='desk',focusDoor=-1
const artFiles=['./assets/desk.webp','./assets/hall.webp']
const root=$('#game'), screenArea=view, btn=button
const row=(label,value)=>`<div class="fact"><span>${label}</span><b>${value}</b></div>`
const fold=(title,body)=>`<details class="fold"><summary>${title}</summary><div>${body}</div></details>`
const meter=(n,total)=>`<div class="meter" aria-hidden="true"><i style="width:${Math.min(100,n/total*100)}%"></i></div>`
const daily=()=>row('今日经验',`${ledger(p).daily.xp} / ${config.cap}`)
const bonusText=()=>`经验 +${config.extraXp}　技巧值 +${config.extraCoins}`
const repeatRules=()=>row('同日同结局',config.rates.join('% → ')+'%')+row('首通后发现新结局',bonusText())+`<p>每天最多获得 ${config.cap} 经验，含探索加成。按领取时间结算，本地零点刷新。</p>`
const resources=[['xp','star','经验'],['coins','gem','技巧值'],['points','coin','奉献点']]
function amounts(z){
 return resources.filter(([key])=>z[key]>0).map(([key,icon,name])=>`<span class="gain ${key}">${I(icon)}${name}<strong>+${z[key]}</strong></span>`).join('')
}
function receipt(){
 const r=p.run,z=r.result
 const baseXp=z.raw-(z.discovery?config.extraXp:0),baseCoins=z.coins-(z.taskBonus||0)-(z.discovery?config.extraCoins:0)
 const next=config.rates[Math.min(z.hits+1,config.rates.length-1)]
 modal('receipt','奖励明细',`<div class="payout">${amounts(z)||'本次仅收录票根册'}</div>`+
 row(`基础奖励 · ${z.rate}%`,`经验 +${baseXp}　技巧值 +${baseCoins}`)+
 (z.taskBonus?row('任务奖励','技巧值 +'+z.taskBonus):'')+
 (z.discovery?row('新结局加成',bonusText()):'')+
 (z.raw>z.xp?row('超过每日上限',`少计 ${z.raw-z.xp} 经验`):'')+
 row('领取后今日经验',`${z.after} / ${config.cap}`)+
 row('今天再达成此结局',`基础奖励 ${next}%`)+
 (r.usage?row(`本次 ${r.usage} Token`,`奉献点 +${z.points}　结余 ${z.carry}`):'')+
 fold('奖励规则',repeatRules())+button('closeReceipt','返回结算','primary'))
}
function collection(){
 const b=ledger(p)
 return row('结局图鉴',Object.keys(b.seen).length+' / 12')+worlds.map((w,i)=>{
  const n=discovered(p,i),left=w.ends.length-n
  const earned=w.ends.map(([name],j)=>{
   const key=i+'-'+j
   if(!b.seen[key])return ''
   const rate=config.rates[Math.min(b.daily.hits[key]||0,config.rates.length-1)]
   return `<div class="logline"><span>${I('star')} ${name}</span><b>${rate?'下次 '+rate+'%':'明日恢复'}</b></div>`
  }).join('')
  const unknown=left?`<div class="logline locked"><span>${I('lock')} 未发现 ${left} 个</span><b>${n?'每个 '+bonusText():'首次通关获全额奖励'}</b></div>`:''
  return `<details class="chapter" style="--tint:${theme[i]}"><summary><span style='background-image:${art(i)}'></span><b>${w.title}</b><em>${n} / ${w.ends.length}</em></summary>${earned}${unknown}</details>`
 }).join('')
}
const eye=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="4"/></svg>`
const theme=['#486c8a','#99515c','#65538d']
const passage=i=>`<svg viewBox="0 0 48 48" class="seal" aria-hidden="true"><circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="19.5" stroke-dasharray="1 3"/><path d="${[
'M12 33q3-3 6 0t6 0 6 0 6 0M18 31l3-12h6l3 12M18 19h12l-6-7zM24 10v2m-4 11 8 2m-9 2 10 2M10 17l5 2m22-2-5 2',
'M11 33h26m-22-3h18M10 24q7 0 14-7 7 7 14 7H10Zm4-6q5 0 10-6 5 6 10 6h-5m-10 0h-5M17 25v5m14-5v5m-10-5v5m6-5v5',
'M29 24a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 31q-2-4 12-11t15-3q2 4-12 11t-15 3ZM13 15l4 1m-2-3v5m15 13 4 1m-2-3v5'
][i]}"/></svg>`
const icons={
 film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4M17 9h4m-4 6h4M7 12h10"/>',
 task:'<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m8 14 3 3 5-6"/>',
 next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',back:'<path d="m15 4-8 8 8 8"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6"/>',
 expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 vr:'<path d="M2 10c0-2 1-3 3-3h14q3 0 3 3v6q0 2-2 2h-4l-3-3h-2l-3 3H4q-2 0-2-2Z"/><path d="m3 8 2-4h14l2 4M6 11h2m8 0h2"/>',
 history:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="7" r="2"/><circle cx="12" cy="17" r="2"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/><path d="M12 21h10"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>'

function toolsBar(){
 let extra=''
 if(mode==='desk')extra=btn('shop',I('bag')+'行囊','back')+btn('work',I('pen')+'工坊','back')
 if(mode==='play')extra=btn('log',I('book')+'回顾','back')
 if(mode==='hall')extra=btn('watch',I('star')+'线索','back')
 return '<div class="tools row">'+extra+btn('gallery',eye,'circle','欣赏插画 · H')+btn('mute',I(muted?'mute':'sound'),'circle',muted?'开启声音':'关闭声音')+btn('full',I('full'),'circle','全屏')+btn('help',I('info'),'circle','放映指南')+'</div>'
}
function bg(i){return '<img class="paint" alt="" src="'+artFiles[i]+'"><div class="shade"></div>'}
root.style.setProperty('--space','url('+artFiles[0]+')')
root.style.setProperty('--posters','url('+artFiles[1]+')')
const tint=i=>'--ink:'+theme[i]+';--pos:'+i*50+'%;',side=i=>'<span class="slice" style="'+tint(i)+'"></span>'
const print=(i,label,live=false)=>'<span class="impact '+(live?'inked':'')+'" style="'+tint(i)+'">'+passage(i)+'<b>'+label+'</b></span>'
const tag=t=>!t.official?'工坊纪念':t.first?'首映纪念':t.discovery?'新结局':'重映纪念'
const orbit='<svg class="orbit" viewBox="0 0 400 88" aria-hidden="true"><path d="M6 86Q140 -7 395 44M30 77Q185 -20 388 46"/><g fill="#ffe6ad"><path d="M200 2l4 13 12 4-12 3-4 15-4-15-12-3 12-4Z"/><circle cx="200" cy="19" r="11" fill="none"/><circle cx="116" cy="33" r="2.7"/><circle cx="277" cy="23" r="2.8"/><path d="M45 46l2 9 8 3-8 2-2 9-2-9-9-2 9-3ZM360 27l2 9 9 2-9 2-2 9-2-9-9-2 9-2Z"/></g></svg>'
function home(){
 mode='desk';focusDoor=-1
 const tab=(i,id,title,key)=>btn(id,'<span class="pin"><i>'+icon(key)+'</i></span>'+title+'<span class="mini" style="'+tint(i)+'"></span>'+(i===0?'<span class="bookmark">'+icon('next')+'</span>':''),'ticket')
 screenArea.innerHTML='<section class="desk" style="--ink:'+theme[0]+'">'+bg(0)+'<div class="bar"><div class="row balances">'+btn('identity','<i></i>'+esc(p.name)+' <span class="sep"></span><b>Lv. '+level(p)+'</b>','row status','角色档案')+btn('wallet',I('gem')+p.coins,'back','技巧值')+btn('points',I('coin')+p.points,'back','奉献点')+'</div>'+toolsBar()+'</div>'+
 '<div class="logo">'+orbit+'<h1>星海渡口</h1><div class="eng">STARFERRY</div></div>'+
 '<div class="menu">'+tab(0,'hall','官方剧本','film')+tab(1,'tasks','任务中心','task')+'</div>'+
 btn('archive','<span class="link">'+icon('history')+'票根册　'+cleared(p)+'/3</span>','hotspot archive','票根册')+btn('portal','','hotspot portal','打开影院')+btn('headset','<span class="link">'+icon('vr')+'戴上头显</span>','hotspot headset','戴上头显')+btn('enter','','hotspot enter','进入影院')+'</section>'
}
function sky(){
 let sky='<svg class="sky" viewBox="0 0 1600 900" aria-hidden="true"><g opacity=".65" stroke="#f8d49a"><path d="M-80 435Q155 94 640 78M-50 430Q200 70 640 87M1680 435Q1445 94 960 78M1650 430Q1400 70 960 87"/><ellipse cx="800" cy="775" rx="850" ry="62"/><ellipse cx="800" cy="775" rx="880" ry="51" transform="rotate(-3 800 775)"/></g><g fill="#ffebc4" stroke="none">'
 for(let i=0;i<250;i++){let x=(i*751.39)%1600,y=(i*i*18.7283)%900;if((y<142||y>800)&&x>630&&x<970)continue
 sky+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%5*.33+.45)+'" opacity="'+(.23+.09*(i%8))+'"/>'}
 for(let [x,y,r] of [[144,205,13],[430,119,9],[612,84,12],[988,84,12],[1170,119,9],[1456,205,13],[64,551,14],[1536,551,14],[198,829,10],[1410,811,10],[575,856,7],[1025,856,7]]) sky+='<path transform="translate('+x+' '+y+') scale('+r/10+')" d="M0-14L2-2 10 0 2 2 0 14-2 2-10 0-2-2Z"/>'
 return sky+'</g></svg>'
}
function hall(){
 mode='hall';focusDoor=-1
 screenArea.innerHTML='<section class="theater">'+sky()+'<div class="bar">'+btn('home',icon('back')+'系统大厅','back')+toolsBar()+'</div><div class="heading"><h2>官方剧本</h2><div class="eng">星幕影院</div></div>'+
 worlds.map((w,i)=>'<button class="door" id="btn-film'+i+'" data-a="film'+i+'" style="'+tint(i)+'left:'+(10.15+28*i)+'%;--delay:'+i*.14+'s" aria-label="进入'+w.title+'"><span class="pass"><span class="arch"><span class="poster"></span>'+(discovered(p,i)?print(i,'已放映'):'')+'<span class="mark">'+w.role+'　·　进入剧本 →</span></span><span class="film"><span class="stub">'+passage(i)+'<em>Nº 0'+(i+1)+'</em></span><span><strong>'+w.title+'</strong><small>'+w.tag+'　|　3 分钟</small></span></span></span>'+(p.task===i?'<span class="bookmark">已接任务</span>':'')+'</button>').join('')+
 '<div class="whisper" role="status"></div><div class="row note">'+icon('vr')+'选择一扇门，进入剧本</div></section>'
}
function indexOfEntry(e){return e.official?worlds.findIndex(w=>w.title===e.world):-1}
function album(){
 let icons=worlds.map((w,i)=>discovered(p,i)?print(i,w.title):'<span class="impact blank">'+passage(i)+'<b>'+w.title+'</b></span>').join('')
 return '<div class="stats"><span>等级　Lv. '+level(p)+'</span><span>经验　'+p.xp+'</span><span>技巧值　'+p.coins+'</span><span>已集章　'+cleared(p)+' / 3</span></div><div class="album">'+icons+'</div>'+fold('结局图鉴与下次奖励',collection())+(p.archive.length?'<div class="jobs">'+p.archive.map((e,j)=>{let i=indexOfEntry(e),label=e.official?(e.kind||'放映纪念'):'工坊纪念';if(i<0)i=2;return '<button class="reel" id="btn-memory'+j+'" data-a="memory'+j+'" style="'+tint(i)+'">'+side(i)+'<b>'+esc(e.ending)+'</b><span>'+esc(e.world)+' · '+esc(label)+'</span><span class="next">回看　›</span></button>'}).join('')+'</div>':'<p>完成剧本，在这里收藏三枚世界印章。</p>'+btn('portalFromAlbum','前往影院　→','cta'))
}

function sheet(a,title,body){
 view.inert=true;panel=a
 overlay.innerHTML='<div class="veil"><div class="sheet" role="dialog" aria-modal="true" aria-label="'+title+'">'+button('close',icon('close'),'circle','关闭')+'<h2>'+title+'</h2>'+body+'</div></div>'
 $('.sheet button').focus({preventScroll:true})
}
function archive(){sheet('archive','票根册',album())}
function tasks(){
 const body='<p>接取任务后完成对应剧本，结算时领奖。每项限一次。</p><div class="jobs">'+worlds.map((w,i)=>'<div class="job" style="'+tint(i)+'">'+side(i)+'<div><h3>'+w.title+'</h3><p>'+w.goal+'</p><span class="bonus">任务奖励　技巧值 +15</span></div>'+(p.done.includes(i)?'<span class="done">'+print(i,'已领取')+'</span>':btn('accept'+i,p.task===i?'去放映':p.task<0?'接取任务':'改接此项',p.task<0||p.task===i?'cta':'ivory'))+'</div>').join('')+'</div>'

 sheet('tasks','任务中心',body)
}
let reminder,visit=0
const localVoice=()=>{try{return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang))}catch{return null}}
localVoice()
function whisper(){
 const hints=[
 ['雾里没有路标。要是听见钟声，记得回一声。','守灯人，想好给回家的船点哪一盏灯了吗？'],
 ['长安今夜灯火通明。猜猜谁先认出了你的脚步？','别急着入席。你看，那封信的封蜡还没干。'],
 ['末班车还在等你。上车前，替我找找那只机械猫。','这里的时钟偶尔会倒着走。留意那七秒钟。']
 ]
 const el=$('.whisper')
 el.textContent=hints[p.selected][visit++%2];el.classList.add('visible')
 const voice=localVoice()
 if(!muted&&voice){
  const line=new SpeechSynthesisUtterance(el.textContent)
  line.voice=voice;line.lang=voice.lang;line.rate=1.04;line.volume=.74
  window.speechSynthesis.cancel();window.speechSynthesis.speak(line)
 }
 clearTimeout(reminder);reminder=setTimeout(()=>el.classList.remove('visible'),4300)
}

function gallery(){
 const game=$('#game')
 if(game.classList.toggle('viewing')){
  view.inert=true
  const i=p.run?(p.run.id<0?p.run.w.bg:p.run.id):null
  overlay.innerHTML=button('unhide','<span>轻触画面返回</span>','returnArt','返回游戏')
  $('.returnArt').style.backgroundImage=i==null?'url("'+artFiles[mode==='hall'?1:0]+'")':art(i)
  $('.returnArt').focus({preventScroll:true})
 }else{view.inert=false;overlay.innerHTML=''}
}
function render(){
 ledger(p);if(p.run?.result)updatePreview(p)
 save()
 if(!p.run)return mode==='hall'?hall():home()
 play()
}
function play(){
 mode='play'
 const r=p.run,w=r.w,t=r.result,last=r.log.at(-1),s=w.scenes[r.step],i=r.id<0?w.bg:r.id
 let content=''
 if(!t){
 const choices=[0,1].map(k=>{let c=check(p,k);return btn('act'+k,esc(s[2+k][0])+'<em>'+stats[c.stat]+' · '+Math.round(100*c.chance/6)+'%</em>','ivory choice')}).join('')
 const hint=last?btn('roll',(last.pass?'成功':'未通过')+' ›','checkResult','上次检定')+' '+esc(last.feedback):'目标　'+esc(w.goal)
 content='<div class="row">'+passage(i)+'<h2 style="margin-right:auto">'+esc(s[0])+'</h2><span>第 '+(r.step+1)+' / 4 幕</span></div><p>'+esc((!r.step?r.omen:'')+s[1])+'</p><div class="foot">'+hint+'</div><div class="choices">'+choices+'</div>'+
 '<div class="line">'+btn('boost',I('compass')+(r.spent?'本局已使用':r.boost?'罗盘启用 · +3':'星轨罗盘 × '+p.items),'boost '+(r.boost?'active':''))+
 btn('rules','成功 '+r.score+' / 4 · 目标 '+check(p,0).target+I('info'),'rules','检定规则')+'</div>'
 }else{
 const pay=t.official?'<div class="payout"><span>经验 <b>+'+t.xp+'</b></span><span>技巧值 <b>+'+(t.coins-t.taskBonus)+'</b></span>'+(t.taskBonus?'<span>任务技巧值 <b>+15</b></span>':'')+(t.points?'<span>奉献点 <b>+'+t.points+'</b></span>':'')+'</div>':''
 const info=!t.official?'工坊故事仅收录票根':t.after===config.cap?'已达今日经验上限':!t.rate?'今日基础奖励已领满':t.rate<100?'同日同结局 · 基础奖励 '+t.rate+'%':level(p)<1+Math.floor((p.xp+t.xp)/config.level)?'升级 · 新增属性点':t.discovery?'已含新结局奖励':'今日经验 '+t.after+' / '+config.cap
 content='<div class="row">终幕　·　成功 '+r.score+' / 4</div><h2>'+esc(t.name)+'</h2>'+print(i,tag(t),true)+'<p>'+esc(t.desc)+'</p>'+pay+'<div class="line">'+info+(t.official?btn('receipt','奖励明细 ›','rules'):'')+'</div>'+btn('claim',(t.xp||t.coins||t.points?'领取奖励，':'')+'收好票根　'+icon('next'),'cta')
 note(160,.14,.14,.34,54);note(360,.075,.054,.38,150)
 }
 view.innerHTML='<section class="play">'+bg(0)+'<div class="bar">'+(t?'<span></span>':btn('leave',icon('back')+'退出放映','back'))+toolsBar()+'</div><div class="heading"><h2>'+esc(w.title)+'</h2></div><div class="book story" style="'+tint(i)+'"><div class="leaf">'+side(i)+'<div class="caption"><span>'+(r.id<0?'工坊':'Nº 0'+(i+1))+'　·　'+esc(w.role)+'</span></div></div><div class="page '+(t?'result':'')+'">'+content+'</div></div></section>'
}
function modal(a,title,body,wide=false){
 view.inert=true;$('#notice').classList.remove('show')
 panel=a;overlay.innerHTML=`<div class="veil"><section role="dialog" data-panel="${a}" aria-modal="true" aria-label="${title}" class="modal ${wide?'wide':''}"><div class="line"><h2>${I('star')} ${title}</h2>${tool('close','close','关闭')}</div><div class="inside">${body}</div></section></div>`
}
const close=()=>{view.inert=false;overlay.innerHTML='';panel=''}
const historyList=log=>log.length?log.map((e,i)=>`<div class="record"><h4>${pad(i+1)}　${esc(e.title)}</h4><p>${esc(e.text)}</p><b>${esc(e.act)}　·　${e.pass?'成功':'未通过'}</b><p>${esc(e.feedback)}</p><small>${stats[e.stat]} ${e.base}${e.bonus?' + 罗盘 '+e.bonus:''} + 骰点 ${e.dice} ${e.pass?'≥':'＜'} ${e.target}</small></div>`).join(''):'还没做出第一次选择。'
let leaf=0
function flipOnSwipe(){
 const surface=$('.print')
 let start,initialY
 surface.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||!e.isPrimary)return
  initialY=surface.scrollTop;start=e;surface.setPointerCapture(e.pointerId)
 })
 surface.addEventListener('pointermove',e=>{
  if(!start||start.pointerId!==e.pointerId)return
  const dy=matchMedia('(orientation:portrait)').matches?start.clientX-e.clientX:e.clientY-start.clientY
  surface.scrollTop=initialY-dy
 })
 surface.addEventListener('pointercancel',()=>{start=null})
 surface.addEventListener('pointerup',e=>{
  if(!start||start.pointerId!==e.pointerId)return
  const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
  const [along,across]=matchMedia('(orientation:portrait)').matches?[dy,-dx]:[dx,dy]
  start=null
  if(Math.abs(along)>42&&Math.abs(along)>Math.abs(across)*1.4){
   const a=along<0?'next':'prev'
   if(!$('#btn-'+a).disabled)action(a)
  }
 })
}
function memory(n){
 if(!p.archive[n])return
 leaf=n
 const h=p.archive[n],i=h.official?worlds.findIndex(w=>w.title===h.world):-1
 const artStyle=i<0?'':`style='--tint:${theme[i]};--print:${art(i)}'`
 const cover=`<div class="print" ${artStyle}><div class="memCaption"><small>${esc(h.world)} · ${h.official?'放映纪念':'工坊故事'}</small><h3>${esc(h.ending)}</h3><p>${esc(h.desc)}</p></div></div>`
 const pages=`<section class="pages"><div class="memList">${h.payout?`<small>${h.payout.day}</small><div class="payout miniPay">${amounts(h.payout)||'仅收录票根册'}</div>`:''}${historyList(h.log)}</div>
 <div class="pager">${button('prev',I('back'),'thin','上一页')}<span>${pad(n+1)}　/　${pad(p.archive.length)}</span>${button('next',I('arrow'),'thin','下一页')}</div></section>`
 modal('memory','放映记录',`<div class="spread">${cover}${pages}</div>`,true)
 $('.modal h2').innerHTML=button('archive',I('back')+'票根册','backbook')
 flipOnSwipe()
 $('#btn-prev').disabled=n===0;$('#btn-next').disabled=n===p.archive.length-1
}
function show(a){
 if(a==='profile'||a==='identity'){
 const left=level(p)-1-p.bonus.reduce((x,y)=>x+y,0),xp=p.xp%config.level
 modal(a,'角色档案',`<div class="identity"><span class="avatar"></span><div class="bio"><input id="nickname" maxlength="8" aria-label="放映员昵称" value="${esc(p.name)}">${button('rename','改名','thin')}${row('Lv. '+level(p),'升级还需 '+(config.level-xp)+' 经验')}${meter(xp,config.level)}</div></div>
 <div class="statTitle">角色五维 <strong>${left?'可分配 '+left+' 点':'每级 +1 点'}</strong></div>
 ${values(p).map((v,j)=>`<div class="stat">${stats[j]}<em><i style="width:${Math.min(100,v*8)}%"></i></em><b>${v}</b>${left?button('plus'+j,'＋','thin','增加'+stats[j]):''}</div>`).join('')}
 ${fold('成长规则',daily()+`<p>每 ${config.level} 经验升一级。加点能提高所有世界中对应行动的成功率。</p>`)}`)
 }else if(a==='shop'||a==='wallet'){
 const enough=p.coins>=config.price
 modal(a,a==='shop'?'跨界行囊':'技巧值',`<div class="feature">${I('compass')}<div><h3>星轨罗盘</h3>本次检定 <strong>+${config.focus}</strong>　每局限用一次</div><b>持有 ${p.items}</b></div>`+
 row(I('gem')+' 技巧值余额',p.coins)+
 (enough?button('buy',`兑换 1 个　·　${config.price} 技巧值`,'primary'):button('earn',`去选剧本　·　还差 ${config.price-p.coins} 技巧值`,'primary'))+
 fold('如何获得技巧值？',`<p>官方剧本基础奖励为 12 技巧值，每成功一次再加 8 点。</p>`+repeatRules()))
 }else if(a==='points'){
 const carry=ledger(p).carry
 modal(a,'奉献点',`<div class="feature">${I('coin')}<div>当前余额<h3>${p.points} 点</h3></div></div>`+
 row('工坊',p.open?'已解锁':cleared(p)>=2?'可免费解锁':p.points>=config.unlock?'可提前解锁':`还差 ${config.unlock-p.points} 点可提前解锁`)+
 button('work',p.open?'进入工坊':'查看解锁进度','primary')+
 fold('如何获得奉献点？',row('累计用量',`${carry} / ${config.rebate} Token`)+`<p>官方剧本每消耗 ${config.rebate} 个已确认的 AI Token，返 1 点，余数保留。离线游玩不返点，完成两个不同世界可免费解锁工坊。</p>`))
 }else if(a==='archive')archive()
 else if(a==='log')modal(a,'本局回顾',historyList(p.run.log))
 else if(a==='receipt')receipt()
 else if(a==='leave')modal(a,'提前返回大厅？',`<p>本局将放弃奖励${p.run.spent?'，已用罗盘不退还':''}。</p>${button('cancel','继续探索','primary')}${button('quit','放弃并返回大厅','plain')}`)
 else if(a==='roll'){
 const e=p.run.log.at(-1)
 modal(a,'上次检定',row('行动',esc(e.act))+row(stats[e.stat],e.base)+(e.bonus?row('罗盘','+'+e.bonus):'')+row('骰点','+'+e.dice)+row(e.pass?'成功':'未通过',`${e.base+e.dice+e.bonus} ${e.pass?'≥':'＜'} ${e.target}`))
 }
 else if(a==='help'){
 const rule=`<p>属性 + 骰点达到目标即成功。罗盘可额外加 ${config.focus} 点。</p>`
 const guide=fold('线索与结局',`<p>官方剧本前两幕中，成功的行动会在下一幕开启线索。至少成功三次且末幕成功，可按末幕选择进入不同特殊结局。</p>`)+fold('重玩与奖励',daily()+repeatRules()+`<p>经验用来升级，技巧值可兑换罗盘。每 ${config.rebate} 个已确认的官方剧本 AI Token 返 1 奉献点。离线游玩不消耗 Token。自创故事仅记入票根册。</p>`)+
 fold('操作与存档',`<p>在影院点星星看线索，点眼睛看插画。票根册中可左右滑动插画翻页。</p><p>方向键选票，回车进入。1–3 直接进入剧本。1、2 选择行动，空格切换罗盘，H 看图，Esc 关闭。</p><p>${local?'本机自动保存最近 40 局。':'当前仅保留本次会话。'}</p>`)
 const host=live?`<p>AI 主持会将本局剧情和选择发送至本机配置的模型，服务商可能收费。</p>`+button('ai',useAI?'切换为离线主持':'启用 AI 主持','primary'):''
 if(p.run&&!p.run.result){
  modal(a,'本幕检定',row('目标值',check(p,0).target)+[0,1].map(k=>{
   const c=check(p,k)
   return row(esc(p.run.w.scenes[p.run.step][2+k][0]),`${stats[c.stat]} ${c.base}${c.bonus?' + '+c.bonus:''}　成功率 ${Math.round(c.chance/6*100)}%`)
  }).join('')+rule+guide+host)
 }else modal(a,'放映指南',row('选择剧本','每局 4 幕 · 约 3 分钟')+row('选择行动','百分比表示成功率')+row('返回大厅','领取奖励，收录结局')+fold('行动检定',rule)+guide+host)
 }
 else if(a==='work')work()
}
function work(){
 const count=cleared(p),free=count>=2,paid=p.points>=config.unlock
 if(!p.open)return modal('work','创作工坊',`<div class="feature">${I(free?'pen':'lock')}<div><h3>${free?'可免费解锁':'再完成 '+(2-count)+' 个新世界'}</h3>${free?'可以开始改写故事了':'即可免费解锁写作台'}</div></div>`+
 row('免费解锁进度',Math.min(count,2)+' / 2')+meter(count,2)+
 button('unlock',free?'免费解锁工坊':paid?`提前解锁　·　${config.unlock} 奉献点`:'去探索新世界','primary')+
 (!free&&paid?button('explore','继续免费探索','plain'):'')+
 fold('工坊能做什么？',`<p>用现有剧本改写四幕剧情与结局。自创故事仅记入票根册。</p>${free?'':row('奉献点提前解锁',`${p.points} / ${config.unlock}`)}`))
 const list=worlds.map((w,i)=>button('new'+i,w.title+I('next'),'entry')).join('')
 modal('work','创作工坊',p.custom?`<h3>${esc(p.custom.title)}</h3><p>${esc(p.custom.goal)}</p>${button('custom','试玩我的故事','primary')}${button('edit','继续改写','plain')}`+fold('换一条剧本改写',`<p>保存新故事将替换当前作品。</p>`+list):`<h4>选择改写底稿</h4>${list}<small>自创故事只记票根册，不发奖励。</small>`)
}
function editor(){
 const field=(label,path,v,n=35)=>`<label>${label}<input maxlength="${n}" data-field="${path}" value="${esc(v)}"></label>`
 let s=draft.scenes[tab-1]
 modal('editor','改写故事',`<div class="tabs">${['设定','第一幕','第二幕','第三幕','第四幕','结局'].map((t,i)=>button('tab'+i,t,'thin '+(tab===i?'using':''))).join('')}</div>
 ${tab===0?field('标题','title',draft.title,10)+field('身份','role',draft.role,10)+field('目标','goal',draft.goal)+field('开场 A','variant.0',draft.variant[0])+field('开场 B','variant.1',draft.variant[1]):tab===5?draft.ends.map(([n,t],i)=>field(['成功 0–1 次','成功两次或成功三次但末次失败','成功 ≥ 3 次且末幕行动一通过','成功 ≥ 3 次且末幕行动二通过'][i],'ends.'+i+'.0',n,12)+field('尾声','ends.'+i+'.1',t,100)).join(''):field('幕名','scenes.'+(tab-1)+'.0',s[0],12)+field('正文','scenes.'+(tab-1)+'.1',s[1],105)+[2,3].map(j=>`<h4>行动 ${j-1}　·　${stats[s[j][2]]}</h4>`+[0,1,3,4].map(k=>field(['选项','意图','','成功反馈','失败反馈'][k],['scenes',tab-1,j,k].join('.'),s[j][k],k<2?18:42)).join('')).join('')}
 ${button('savework',p.custom?'保存并替换当前作品':'保存作品','primary')}` ,true)
}
function collect(){
 let inputs=[...document.querySelectorAll('[data-field]')]
 if(inputs.some(x=>!x.value.trim())){toast('请填完当前页的内容');return false}
 for(let x of inputs){let parts=x.dataset.field.split('.'),k=parts.pop();parts.reduce((v,i)=>v[i],draft)[k]=x.value.trim()}
 return true
}
async function act(k){
 const r=p.run
 if(!r||r.result||busy)return
 let e=choose(p,k);if(!e)return
 $('.choice[data-a="act'+k+'"]')?.classList.add('decided')
 busy=true;sound(r.result?'end':e.pass?'good':'bad',true)
 if(useAI&&live){
 const b=$('.choices');if(b)b.innerHTML='<p>主持人正在续写…</p>'
 try{
 const reply=await fetch('./narrate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({world:r.w.title,role:r.w.role,history:r.log.map(q=>[q.text,q.act,q.pass,q.feedback]),next:r.result?.desc||r.w.scenes[r.step][1]}),signal:AbortSignal.timeout(12000)})
 let data=await reply.json();if(!reply.ok||!data.text)throw Error()
 e.feedback=String(data.text).slice(0,55)
 if(Number.isSafeInteger(data.tokens)&&data.tokens>0)r.usage=(r.usage||0)+data.tokens
 }catch{useAI=false;toast('主持连接中断，已接续离线剧情')}
 }else await new Promise(ok=>setTimeout(ok,125))
 busy=false;render()
}

function focusOn(i){
 focusDoor=i
 document.querySelectorAll('.door').forEach((e,k)=>e.classList.toggle('focus',k===i))
}
async function travel(i){
 if(busy||p.run)return
 busy=true;close()
 if(i>=0){p.selected=i;focusOn(i);save()}
 const show=()=>{
  if(i<0)return hall()
  begin(p,worlds[i],i,crypto.getRandomValues(new Uint32Array(1))[0])
  render()
 }
 try{await project(i,worlds[i],show)}
 catch(err){
  console.warn(err);$('#flash').style.opacity=0;view.style.transform='';root.classList.remove('busy')
  $('#fx').width=1;if(!p.run)show()
 }finally{busy=false}
}
function action(a){
 if(!a||busy)return
 if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel()
 let j=Number(a.slice(-1))
 if(a==='full'){try{let q=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();q?.catch(()=>toast('浏览器限制全屏，请按 F11'))}catch{toast('请按 F11 进入全屏')}return}
 if(a.startsWith('act'))return act(j)
 sound(a==='start'?'go':a,!!p.run)
 if(a==='mute'){let b=$('[data-a=mute]');b.innerHTML=I(muted?'mute':'sound');b.title=b.ariaLabel=muted?'开启声音':'关闭声音';return}
 if(a==='closeReceipt'||a==='close'||a==='cancel')return close()
 if(a==='ai'){useAI=!useAI;close();toast(useAI?'已启用 AI 主持':'已切换为离线主持');return}

 if(a==='home')return home()
 if(a==='tasks')return tasks()
 if(['hall','portal','headset','enter','portalFromAlbum'].includes(a))return travel(-1)
 if(a.startsWith('accept')&&worlds[j]&&!p.done.includes(j)){
  p.task=j;p.selected=j;save();return travel(-1)
 }
 if(a.startsWith('film')&&worlds[j])return travel(j)
 if(a.startsWith('pick')&&!p.run&&worlds[j]){p.selected=j;save();if(mode!=='hall')hall();focusOn(j);return}
 if(a==='rules')return show('help')
 if(a==='watch'&&mode==='hall'){focusOn(p.selected);return whisper()}
 if(a.startsWith('memory'))return memory(Number(a.slice(6)))
 if(a==='prev'||a==='next')return memory(leaf+(a==='prev'?-1:1))
 if(a==='gallery'||a==='unhide')return gallery()

 if(a==='start')return travel(p.selected)
 if(a==='custom'&&p.custom){
 let id=a==='custom'?-1:p.selected;begin(p,id<0?p.custom:worlds[id],id,crypto.getRandomValues(new Uint32Array(1))[0]);close();render();return
 }
 if(a==='boost'){
 let r=p.run;if(!r||r.result)return
 if(r.spent||!p.items)return toast(r.spent?'每局只能使用一次罗盘':'请回大厅，在行囊中兑换罗盘')
 r.boost=!r.boost;render();return
 }
 if(a==='return')a='claim'
 if(a==='claim'||a==='quit'){
 if(a==='claim'&&p.run?.result?.day&&p.run.result.day<today()){render();toast('已过零点，奖励已刷新，请确认领取');return}
 if(a==='claim'&&!settle(p))return
 p.run=null;close();render();if(a==='claim')toast('已收进票根册');return
 }
 if(a==='rename'||a.startsWith('plus')){
 if(a==='rename')p.name=$('#nickname').value.trim()||p.name
 else if(level(p)>1+p.bonus.reduce((x,y)=>x+y,0))p.bonus[j]++
 render();show('profile');return
 }
 if(a==='earn')return travel(-1)
 if(a==='explore'){p.selected=Math.max(0,worlds.findIndex((_,i)=>!discovered(p,i)));save();close();hall();focusOn(p.selected);return}
 if(a==='buy'){if(!buy(p))return toast('技巧值不足，完成官方剧本可获得');render();show(panel);toast('星轨罗盘已放入行囊');return}
 if(a==='unlock'){
 if(!unlock(p)){p.selected=Math.max(0,worlds.findIndex((_,i)=>!discovered(p,i)));save();close();hall();focusOn(p.selected);return}
 render();work();toast('创作工坊已解锁');return
 }
 if(a==='edit'||a.startsWith('new')){
 draft=structuredClone(a==='edit'?p.custom:worlds[j]);if(a!=='edit'){draft.bg=j;draft.title='我的'+draft.title}tab=0;editor();return
 }
 if(a.startsWith('tab')){if(collect()){tab=j;editor()}return}
 if(a==='savework'){if(collect()){p.custom=draft;save();work();toast('已保存，可以开始试玩')}return}
 show(a)
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b)action(b.dataset.a);else if(e.target.classList.contains('veil'))close()})

root.onpointerover=e=>{let b=e.target.closest('.door');if(!busy&&b&&focusDoor!==+b.dataset.a.at(-1)){focusOn(+b.dataset.a.at(-1));p.selected=focusDoor;note([392,493.88,587.33][focusDoor],.32,.018)}}
root.onpointerout=e=>{if(!busy&&e.target.closest('.door')&&!e.target.closest('.door').contains(e.relatedTarget))focusOn(-1)}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if($('#game').classList.contains('viewing')){if(['Escape','h','H','Enter',' '].includes(e.key)){e.preventDefault();action('gallery')}return}
 if(panel==='memory'&&['ArrowLeft','ArrowRight','Escape'].includes(e.key)){e.preventDefault();action(e.key==='Escape'?'archive':e.key==='ArrowLeft'?'prev':'next');return}
 if(e.key==='Escape'){action(panel?'close':p.run&&!p.run.result?'leave':mode==='hall'?'home':'');return}
 if(panel||e.target.tagName==='INPUT')return
 let k=e.key,r=p.run
 if(k.toLowerCase()==='h')return action('gallery')

 if(!r&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){
  e.preventDefault();let i=focusDoor>=0?focusDoor:p.selected
  action('pick'+((i+(['ArrowDown','ArrowRight'].includes(k)?1:2))%3));document.querySelectorAll('.door')[p.selected]?.focus();return
 }
 if(['Enter',' '].includes(k)&&e.target.matches('button:focus-visible'))return
 let a=!r?({'1':'film0','2':'film1','3':'film2',Enter:mode==='hall'?'film'+(focusDoor<0?p.selected:focusDoor):'hall'})[k]:r.result?(k==='Enter'?'claim':''):({'1':'act0','2':'act1',' ':'boost'})[k]
 if(a){e.preventDefault();action(a)}
})
// Keep an idle tab from replacing a newer settlement with its old save.
window.addEventListener('storage',event=>{
 if(event.key===key&&event.newValue&&local)location.reload()
})
function tests(){
 let checks={reachable:true,once:true,isolated:true,custom:true,trade:true}
 for(let i=-1;i<3;i++){
 let t=fresh(),w=worlds[Math.max(0,i)]
 begin(t,w,i,841);t.run.boost=true
 for(let k=0;k<4;k++)choose(t,k%2)
 checks.reachable&&=!!t.run.result&&t.run.log.length===4&&t.items===0
 settle(t);checks.once&&=!settle(t)&&t.archive.length===1
 if(i<0)checks.custom&&=t.coins===60&&!t.xp&&!t.points
 begin(t,w,i,424);checks.isolated&&=!t.run.step&&!t.run.score&&!t.run.spent&&t.run.log.length===0
 t.coins=34;checks.trade&&=!buy(t)&&t.coins===34
 }
 const q=fresh(),rates=[]
 for(let n=0;n<4;n++){
 begin(q,worlds[0],0,841)
 for(let k=0;k<4;k++)choose(q,k%2)
 rates.push(q.run.result.rate);settle(q)
 }
 checks.replays=rates.join(',')==='100,50,20,0'&&q.points===0&&q.rewards.daily.xp<=config.cap
 return Object.fromEntries(Object.entries(checks).map(([k,pass])=>[k,{pass}]))
}
window.__omGame={getState:()=>({selfId:'traveler',players:{traveler:{connected:true,x:0,z:0}},phase:p.run?.result?'win':p.run?'playing':'explore',result:p.run?.result?.name||null,step:p.run?.step||0,records:p.archive.length}),getStats:()=>({turn:p.run?.step||0,entities:1}),sendAction:a=>action(a.type),runSelfTests:tests}
render()
if(location.pathname==='/'&&location.hostname==='127.0.0.1')fetch('./host-mode').then(r=>r.json()).then(x=>{live=x.live;if(live)toast('已检测到模型，可在放映指南中开启 AI 主持')}).catch(()=>{})
