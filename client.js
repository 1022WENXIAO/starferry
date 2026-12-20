import {fresh,worlds,stats,config,level,values,begin,check,choose,settle,buy,ledger,cleared,discovered,updatePreview,unlock,today} from './src/story.js?v=2'
import {icon as I} from './src/icons.js'
import {sound,muted} from './src/music.js'
const $=s=>document.querySelector(s), view=$('#view'),overlay=$('#overlay'),key='starferry-01'
let p=fresh(),panel='',timer,local=true,busy=false,draft=null,tab=0,live=false,useAI=false
try{p=JSON.parse(localStorage.getItem(key))||p;localStorage.setItem(key,JSON.stringify(p))}catch{local=false}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(p))}catch{local=false}}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad=n=>String(n).padStart(2,'0')
const art=i=>'url("'+['./assets/world0.webp','./assets/world1.webp','./assets/world2.webp'][i]+'")'
const button=(a,t,c='',title='')=>`<button type="button" id="btn-${a}" data-a="${a}" class="${c}" ${title?'aria-label="'+title+'" title="'+title+'"':''}>${t}</button>`
const see=()=>button('gallery',eye,'tool','欣赏插画 · H')
const tool=(a,i,t)=>button(a,I(i),'tool',t)
function toast(msg){let el=$('#notice');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2300)}
const motes=Array.from({length:32},(_,i)=>`<i style="left:${i*37%100}%;top:${i*59%100}%;animation-delay:-${i*.7}s"></i>`).join('')
function topbar(){
return `<header>${button('identity',`<span class="avatar"></span><span class="who"><span>${esc(p.name)} <b>Lv. ${level(p)}</b></span><em><i style="width:${p.xp%100}%"></i></em></span>`,'profile')}
<div class="tools">${button('wallet',I('gem')+'技巧值 <b>'+p.coins+'</b>','balance') }${button('points',I('coin')+'奉献点 <b>'+p.points+'</b>','balance gold')}
${see()}${tool('mute',muted?'mute':'sound',muted?'开启声音':'关闭声音') }${tool('full','full','切换全屏') }${tool('help','info','旅行指南')}</div></header>`
}
function badge(i){
 const n=discovered(p,i)
 return `<span class="explored">${n?'结局 '+n+'/4':'首通 100%'}</span>`
}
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
function payoff(z){
 if(!z.official)return `<div class="noGain">${I('book')} 自创故事 · 仅收录旅历</div>`
 const totals=amounts(z),up=1+Math.floor((p.xp+z.xp)/config.level)
 let status=[]
 if(up>level(p))status.push(`升至 Lv. ${up}，新增 ${up-level(p)} 点属性`)
 if(!z.rate)status.push('本结局今日基础奖励已领满，明日恢复')
 else if(z.rate<100)status.push(`今日第 ${z.hits+1} 次 · 基础奖励 ${z.rate}%`)
 if(z.after===config.cap&&z.rate)status.push('今日经验已达上限')
 if(z.discovery&&!status.length)status.push('已含新结局奖励')
 if(z.first&&cleared(p)===1&&!p.open)status.push('返航后可免费解锁工坊')
 if(!status.length)status.push('今日经验 '+z.after+' / '+config.cap)
 return `<div class="payout">${totals}</div><div class="why ${!z.rate||z.rate<100||z.after===config.cap?'limited':''}">${status.slice(0,2).join('　·　')}${button('receipt','奖励明细'+I('next'),'more')}</div>`
}
function receipt(){
 const r=p.run,z=r.result
 const baseXp=z.raw-(z.discovery?config.extraXp:0),baseCoins=z.coins-(z.discovery?config.extraCoins:0)
 const next=config.rates[Math.min(z.hits+1,config.rates.length-1)]
 modal('receipt','奖励明细',`<div class="payout">${amounts(z)||'本次仅收录旅历'}</div>`+
 row(`基础奖励 · ${z.rate}%`,`经验 +${baseXp}　技巧值 +${baseCoins}`)+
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
 }).join('')+'<h4 class="recent">最近旅程</h4>'
}
// Miniatures on the travel desk. All four share the same enamel and brass.
const miniature=i=>`<svg viewBox="0 0 72 66" aria-hidden="true" class="mini">
<defs><linearGradient id="porcelain${i}" x2=".4" y2="1"><stop stop-color="#fffefa"/><stop offset=".62" stop-color="#ffedc5"/><stop offset="1" stop-color="#d49965"/></linearGradient></defs>
<g stroke="#603d39" stroke-width="1.45" fill="url(#porcelain${i})">${[
`<g transform="rotate(9 36 32)"><path d="M36 1l7 6 12 3 5 9 5 7-4 13 1 8-11 7-5 6-10 4-12-5-6-6-9-5 1-12-3-10 5-9 6-8 10-2Z"/><ellipse cx="36" cy="32" rx="23" ry="26" stroke="#ab6e48" stroke-width="2"/><ellipse cx="36" cy="32" rx="19" ry="22" fill="#4f6686"/><path d="M20 44q5-7 11-8l-1-6-3 1q0-6-3-8 5-13 18-7 8 4 5 12l4 5-4 1-1 6-8-1q0 6 7 10-14 8-25-5Z"/><path d="M27 28q9 4 13-8M32 37l6 2" fill="none" stroke="#cd975c"/><path d="M31 55l5-6 6 6-6 6z" fill="#cd7380" stroke="#ffedbe"/></g>`,
`<g transform="rotate(-10 36 36)"><path d="M24 24V12q0-4 4-4h14q4 0 4 4v11h-5V13H29v11z"/><rect x="6" y="19" width="60" height="38" rx="6" fill="#3c5374"/><rect x="9" y="22" width="54" height="32" rx="4" fill="none" stroke="#e6b679"/><path d="M6 33l30 6 30-6M6 36l30 6 30-6" stroke="#f6d49b"/><path d="M15 19h7v38h-7zm35 0h7v38h-7zM7 29v-7l4-3h4Zm59 16v9l-4 3h-7z"/><rect x="30" y="34" width="12" height="10" rx="2"/><circle cx="36" cy="39" r="2" fill="#80533c"/><path d="M48 16l10 16-5 6-9-2-6-15Z" fill="#e28d8e" stroke="#ffefd0"/><circle cx="45" cy="22" r="1.6"/></g>`,
`<g transform="rotate(9 36 36)"><path d="M4 16q17-5 32 4 16-10 32-4v40q-18-3-32 3Q18 53 4 56Z" fill="#50688a"/><path d="M7 13q14-6 29 3 17-9 29-3v39q-15-5-29 3-14-8-29-3Z"/><path d="M11 10q15-3 25 6 14-9 25-6v37q-14-2-25 8-11-10-25-8Z" fill="#fff6df"/><path d="M36 16v38M15 21l15 4m-15 2 15 4m-15 2 13 3m14 1 13-3m-13 8 9-3" stroke="#bc925f"/><path d="M49 14l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" fill="#dc9c5c" stroke="none"/><path d="M25 43l6 3v17l-4-5-3 3Z" fill="#c46466"/></g>`,
`<path d="M11 44l6-5h19l7 7-2 12q-14 5-28 0Z" fill="#354a73"/><path d="M16 36h22v6H16Zm-3 17h28v5H13Z"/><path d="M25 50Q26 11 65 3l-4 15-8 4 6 0-7 11-11 3 6 2-19 10Z"/><path d="M23 56Q38 28 58 11M38 33l-1-8m8 0 8-1M28 45l13-7" stroke="#b17a4e" fill="none"/>`
][i]}</g><path fill="#fffbe0" stroke="none" d="M10 5l1.8 6 6 2-6 2L10 21l-2-6-6-2 6-2Zm52 35 1.5 5 5 1-5 1.5-1.5 5-1.5-5-5-1.5 5-1Z"/></svg>`
const orbit=`<svg aria-hidden="true" class="orbit" viewBox="0 0 440 152">
<g stroke="#ffdd9b" stroke-width="1"><path d="M5 118Q83 53 222 21Q359-6 423 39M23 126Q76 75 157 46M278 16q100-28 149 22"/><path stroke-dasharray="1 5" d="M3 105Q133 4 390 9"/>
<path d="M180 23h80m-40-21v44m-10-34 20 22m0-22-20 22"/>
<path fill="#fff5cd" d="M220 3l4 16 17 4-17 4-4 16-4-16-17-4 17-4ZM51 71l3 10 11 3-11 3-3 10-3-10-10-3 10-3ZM399 16l2 7 8 2-8 2-2 7-2-7-8-2 8-2Z"/>
<circle cx="220" cy="23" r="12"/><circle cx="290" cy="11" r="3" fill="#fff6d4"/></g></svg>`
const eye=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1 12Q12-4 23 12 12 28 1 12Z"/><circle cx="12" cy="12" r="4"/></svg>`
const theme=['#486c8a','#99515c','#65538d']
const passage=i=>`<svg viewBox="0 0 48 48" class="seal" aria-hidden="true"><circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="19.5" stroke-dasharray="1 3"/><path d="${[
'M12 33q3-3 6 0t6 0 6 0 6 0M18 31l3-12h6l3 12M18 19h12l-6-7zM24 10v2m-4 11 8 2m-9 2 10 2M10 17l5 2m22-2-5 2',
'M11 33h26m-22-3h18M10 24q7 0 14-7 7 7 14 7H10Zm4-6q5 0 10-6 5 6 10 6h-5m-10 0h-5M17 25v5m14-5v5m-10-5v5m6-5v5',
'M29 24a5 5 0 1 1-10 0 5 5 0 1 1 10 0M10 31q-2-4 12-11t15-3q2 4-12 11t-15 3ZM13 15l4 1m-2-3v5m15 13 4 1m-2-3v5'
][i]}"/></svg>`
function lobby(){
 view.innerHTML=`<section class="home"><div class="motes">${motes}</div>${topbar()}
 ${button('watch',I('star'),'watch','轻触怀表，听取旅行提示')}<div class="whisper" role="status"></div>
 <div class="brand">${orbit}<h1>星海渡口</h1><div class="latin">STARFERRY</div></div>
 <nav>${[['profile','角色'],['shop','行囊'],['archive','旅历'],['work','工坊']].map(([a,t],i)=>button(a,miniature(i)+`<span>${t}</span>`,'dock')).join('')}</nav>
 <div class="routes"><div class="heading">${I('compass')}<h2>选择航线</h2><i></i><small>DESTINATIONS</small></div>
 ${worlds.map((w,i)=>button('pick'+i,`<span class="paper" style="--tint:${theme[i]}"><span class="land" style='background-image:${art(i)}'></span><span class="stub">${passage(i)}<em>Nº ${pad(i+1)}</em></span><span class="cardcopy"><strong>${w.title}</strong><span class="meta">${w.tag}<i></i>${I('clock')}3 分钟</span>${badge(i)}</span><span class="mark">${I('tick')}</span></span>`,'world')).join('')}
 ${button('start',I('train')+'<strong></strong>'+I('arrow'),'primary depart')}</div></section>`
 selectTicket(p.selected)
}
function selectTicket(j){
 document.querySelectorAll('.world').forEach((b,i)=>{
 b.classList.toggle('chosen',i===j)
 b.setAttribute('aria-pressed',i===j)
 })
 $('#btn-start strong').textContent='启程 · '+worlds[j].title
 $('.whisper').classList.remove('visible')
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
 if(!p.run&&!$('.home'))return
 const game=$('#game')
 if(game.classList.toggle('viewing')){
 view.inert=true
 const pic=getComputedStyle($('.pan')||$('.home')).backgroundImage
 overlay.innerHTML=button('unhide','<span>轻触画面返回</span>','returnArt','返回游戏')
 $('.returnArt').style.backgroundImage=pic
 $('.returnArt').focus({preventScroll:true})
 }else{view.inert=false;overlay.innerHTML=''}
}
function render(){
 ledger(p);if(p.run?.result)updatePreview(p)
 save()
 if(!p.run)return lobby()
 const r=p.run,w=r.w,z=r.result,i=r.id<0?w.bg:r.id,e=r.log.at(-1)
 let scene=w.scenes[r.step]
 const feedback=e?`<div class="feedback ${e.pass?'pass':''}">${button('roll',I(e.pass?'tick':'close')+stats[e.stat]+(e.pass?'成功':'未通过')+I('next'),'checkResult','查看上次检定')} ${esc(e.feedback)}</div>`:''
view.innerHTML=`<section class="run" style="--tint:${theme[i]}"><div class="pan" style='background-image:${art(i)}'></div><div class="motes">${motes}</div>
 <header>${button(z?'return':'leave',I('back')+(z?'结算返航':'离开副本'),'plain')}<div class="tools">${button('log',I('book')+'回顾','plain')}${see()}${tool('mute',muted?'mute':'sound','切换声音')}${tool('full','full','全屏')}</div></header>
 <div class="sceneTitle"><small>${r.id<0?'自创副本':'第 '+pad(i+1)+' 航线'}　 /　${esc(w.role)}</small><h2>${esc(w.title)}</h2><p>${esc(w.goal)}</p></div>
 <article class="${z?'result':''}">${z?`<div class="imprint">${passage(i)}<b>${z.first?'初航纪念':z.discovery?'新结局':'旅程纪念'}</b></div><div class="sub">${I('star')} 旅程终章　·　成功 ${r.score} / 4</div><h2>${esc(z.name)}</h2>${r.usage?feedback:''}<p>${esc(z.desc)}</p>${payoff(z)}${button('claim', (!z.xp&&!z.coins&&!z.points?'归档并返航 ':'领取并返航 ')+I('arrow'),'primary')}`:
 `<div class="line"><div class="sub">第 ${['一','二','三','四'][r.step]} 幕　<span class="dots">${w.scenes.map((s,j)=>'<i class="'+(j<=r.step?'lit':'')+'"></i>').join('')}</span></div>
 ${button('boost',I('compass')+(r.spent?'本局已使用':r.boost?'罗盘已启用 · +3':'星轨罗盘 × '+p.items),'use '+(r.boost?'using':''))}</div>
 <h2>${esc(scene[0])}</h2>${feedback}
 <p>${esc((!r.step?r.omen:'')+scene[1])}</p>
 <div class="choices">${[0,1].map(k=>{let c=check(p,k),a=scene[2+k];return button('act'+k,`<b>${k+1}</b><span>${esc(a[0])}<small>${esc(a[1])}</small></span><em>${stats[c.stat]} · ${Math.round(c.chance/6*100)}%</em>${I('next')}`,'choice')}).join('')}</div>
 <div class="under"><span>已成功 ${r.score} / ${w.scenes.length}${useAI?'　·　AI 主持':''}</span>${button('help','检定目标 '+check(p,0).target+I('info'),'tiny','检定规则')}</div>`}</article></section>`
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
 const cover=`<div class="print" ${artStyle}><div class="caption"><small>${esc(h.world)} · ${h.official?'航行纪念':'工坊故事'}</small><h3>${esc(h.ending)}</h3><p>${esc(h.desc)}</p></div></div>`
 const pages=`<section class="pages"><div class="leaf">${h.payout?`<small>${h.payout.day}</small><div class="payout miniPay">${amounts(h.payout)||'仅收录旅历'}</div>`:''}${historyList(h.log)}</div>
 <div class="pager">${button('prev',I('back'),'thin','上一页')}<span>${pad(n+1)}　/　${pad(p.archive.length)}</span>${button('next',I('arrow'),'thin','下一页')}</div></section>`
 modal('memory','航行剪影',`<div class="spread">${cover}${pages}</div>`,true)
 $('.modal h2').innerHTML=button('archive',I('back')+'旅历手记','backbook')
 flipOnSwipe()
 $('#btn-prev').disabled=n===0;$('#btn-next').disabled=n===p.archive.length-1
}
function archive(){
 modal('archive','旅历手记',collection()+(p.archive.length?p.archive.map((h,i)=>button('memory'+i,`<small>${pad(i+1)}</small><span>${esc(h.world)}　·　${esc(h.ending)}</span>${I('next')}`,'entry')).join(''):'完成航行后可在这里回看。'))
}
function show(a){
 if(a==='profile'||a==='identity'){
 const left=level(p)-1-p.bonus.reduce((x,y)=>x+y,0),xp=p.xp%config.level
 modal(a,'角色档案',`<div class="identity"><span class="avatar"></span><div class="bio"><input id="nickname" maxlength="8" aria-label="旅人名" value="${esc(p.name)}">${button('rename','改名','thin')}${row('Lv. '+level(p),'升级还需 '+(config.level-xp)+' 经验')}${meter(xp,config.level)}</div></div>
 <div class="statTitle">角色五维 <strong>${left?'可分配 '+left+' 点':'每级 +1 点'}</strong></div>
 ${values(p).map((v,j)=>`<div class="stat">${stats[j]}<em><i style="width:${Math.min(100,v*8)}%"></i></em><b>${v}</b>${left?button('plus'+j,'＋','thin','增加'+stats[j]):''}</div>`).join('')}
 ${fold('成长规则',daily()+`<p>每 ${config.level} 经验升一级。加点能提高所有世界中对应行动的成功率。</p>`)}`)
 }else if(a==='shop'||a==='wallet'){
 const enough=p.coins>=config.price
 modal(a,a==='shop'?'跨界行囊':'技巧值',`<div class="feature">${I('compass')}<div><h3>星轨罗盘</h3>本次检定 <strong>+${config.focus}</strong>　每局限用一次</div><b>持有 ${p.items}</b></div>`+
 row(I('gem')+' 技巧值余额',p.coins)+
 (enough?button('buy',`兑换 1 个　·　${config.price} 技巧值`,'primary'):button('earn',`去选航线　·　还差 ${config.price-p.coins} 技巧值`,'primary'))+
 fold('如何获得技巧值？',`<p>官方航线基础奖励为 12 技巧值，每成功一次再加 8 点。</p>`+repeatRules()))
 }else if(a==='points'){
 const carry=ledger(p).carry
 modal(a,'奉献点',`<div class="feature">${I('coin')}<div>当前余额<h3>${p.points} 点</h3></div></div>`+
 row('工坊',p.open?'已解锁':cleared(p)>=2?'可免费解锁':p.points>=config.unlock?'可提前解锁':`还差 ${config.unlock-p.points} 点可提前解锁`)+
 button('work',p.open?'进入工坊':'查看解锁进度','primary')+
 fold('如何获得奉献点？',row('累计用量',`${carry} / ${config.rebate} Token`)+`<p>官方航线每消耗 ${config.rebate} 个已确认的 AI Token，返 1 点，余数保留。离线游玩不返点，完成两个不同世界可免费解锁工坊。</p>`))
 }else if(a==='archive')archive()
 else if(a==='log')modal(a,'本局回顾',historyList(p.run.log))
 else if(a==='receipt')receipt()
 else if(a==='leave')modal(a,'提前返航？',`<p>本局将放弃奖励${p.run.spent?'，已用罗盘不退还':''}。</p>${button('cancel','继续探索','primary')}${button('quit','放弃并返航','plain')}`)
 else if(a==='roll'){
 const e=p.run.log.at(-1)
 modal(a,'上次检定',row('行动',esc(e.act))+row(stats[e.stat],e.base)+(e.bonus?row('罗盘','+'+e.bonus):'')+row('骰点','+'+e.dice)+row(e.pass?'成功':'未通过',`${e.base+e.dice+e.bonus} ${e.pass?'≥':'＜'} ${e.target}`))
 }
 else if(a==='help'){
 const rule=`<p>属性 + 骰点达到目标即成功。罗盘可额外加 ${config.focus} 点。</p>`
 const guide=fold('线索与结局',`<p>官方航线前两幕中，成功的行动会在下一幕开启线索。至少成功三次且末幕成功，可按末幕选择进入不同特殊结局。</p>`)+fold('重玩与奖励',daily()+repeatRules()+`<p>经验用来升级，技巧值可兑换罗盘。每 ${config.rebate} 个已确认的官方航线 AI Token 返 1 奉献点。离线游玩不消耗 Token。自创故事仅记入旅历。</p>`)+
 fold('操作与存档',`<p>点怀表看线索，点眼睛看插画。旅历中可左右滑动插画翻页。</p><p>方向键或 1–3 选票，回车启程。1、2 选择行动，空格切换罗盘，H 看图，Esc 关闭。</p><p>${local?'本机自动保存最近 40 局。':'当前仅保留本次会话。'}</p>`)
 const host=live?`<p>AI 主持会将本局剧情和选择发送至本机配置的模型，服务商可能收费。</p>`+button('ai',useAI?'切换为离线主持':'启用 AI 主持','primary'):''
 if(p.run&&!p.run.result){
  modal(a,'本幕检定',row('目标值',check(p,0).target)+[0,1].map(k=>{
   const c=check(p,k)
   return row(esc(p.run.w.scenes[p.run.step][2+k][0]),`${stats[c.stat]} ${c.base}${c.bonus?' + '+c.bonus:''}　成功率 ${Math.round(c.chance/6*100)}%`)
  }).join('')+rule+guide+host)
 }else modal(a,'旅行指南',row('选择航线','每局 4 幕 · 约 3 分钟')+row('选择行动','百分比表示成功率')+row('返航','领取奖励，收录结局')+fold('行动检定',rule)+guide+host)
 }
 else if(a==='work')work()
}
function work(){
 const count=cleared(p),free=count>=2,paid=p.points>=config.unlock
 if(!p.open)return modal('work','创作工坊',`<div class="feature">${I(free?'pen':'lock')}<div><h3>${free?'可免费解锁':'再完成 '+(2-count)+' 个新世界'}</h3>${free?'可以开始改写故事了':'即可免费解锁写作台'}</div></div>`+
 row('免费解锁进度',Math.min(count,2)+' / 2')+meter(count,2)+
 button('unlock',free?'免费解锁工坊':paid?`提前解锁　·　${config.unlock} 奉献点`:'去探索新世界','primary')+
 (!free&&paid?button('explore','继续免费探索','plain'):'')+
 fold('工坊能做什么？',`<p>用现有航线改写四幕剧情与结局。自创故事仅记入旅历。</p>${free?'':row('奉献点提前解锁',`${p.points} / ${config.unlock}`)}`))
 const list=worlds.map((w,i)=>button('new'+i,w.title+I('next'),'entry')).join('')
 modal('work','创作工坊',p.custom?`<h3>${esc(p.custom.title)}</h3><p>${esc(p.custom.goal)}</p>${button('custom','试玩我的故事','primary')}${button('edit','继续改写','plain')}`+fold('换一条航线改写',`<p>保存新故事将替换当前作品。</p>`+list):`<h4>选择改写底稿</h4>${list}<small>自创故事只记旅历，不发奖励。</small>`)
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
 if(a.startsWith('pick')){if(!p.run&&worlds[j]){p.selected=j;save();selectTicket(j)}return}
 if(a==='watch')return whisper()
 if(a.startsWith('memory'))return memory(Number(a.slice(6)))
 if(a==='prev'||a==='next')return memory(leaf+(a==='prev'?-1:1))
 if(a==='gallery'||a==='unhide')return gallery()
 if(a==='start'||a==='custom'){
 let id=a==='custom'?-1:p.selected;begin(p,id<0?p.custom:worlds[id],id,crypto.getRandomValues(new Uint32Array(1))[0]);close();render();return
 }
 if(a==='boost'){
 let r=p.run;if(!r||r.result)return
 if(r.spent||!p.items)return toast(r.spent?'每次航行只能使用一次罗盘':'请回大厅，在行囊中兑换罗盘')
 r.boost=!r.boost;render();return
 }
 if(a==='return')a='claim'
 if(a==='claim'||a==='quit'){
 if(a==='claim'&&p.run?.result?.day&&p.run.result.day<today()){render();toast('已过零点，奖励已刷新，请确认领取');return}
 if(a==='claim'&&!settle(p))return
 p.run=null;close();render();if(a==='claim')toast('旅程已记入旅历');return
 }
 if(a==='rename'||a.startsWith('plus')){
 if(a==='rename')p.name=$('#nickname').value.trim()||p.name
 else if(level(p)>1+p.bonus.reduce((x,y)=>x+y,0))p.bonus[j]++
 render();show('profile');return
 }
 if(a==='earn')return close()
 if(a==='explore'){p.selected=worlds.findIndex((_,i)=>!discovered(p,i));close();render();return}
 if(a==='buy'){if(!buy(p))return toast('技巧值不足，完成官方航线可获得');render();show(panel);toast('星轨罗盘已放入行囊');return}
 if(a==='unlock'){
 if(!unlock(p)){p.selected=worlds.findIndex((_,i)=>!discovered(p,i));close();render();return}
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
document.addEventListener('keydown',e=>{
 if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if($('#game').classList.contains('viewing')){if(['Escape','h','H','Enter',' '].includes(e.key)){e.preventDefault();action('gallery')}return}
 if(panel==='memory'&&['ArrowLeft','ArrowRight','Escape'].includes(e.key)){e.preventDefault();action(e.key==='Escape'?'archive':e.key==='ArrowLeft'?'prev':'next');return}
 if(e.key==='Escape'){action(panel?'close':p.run&&!p.run.result?'leave':'');return}
 if(panel||e.target.tagName==='INPUT')return
 let k=e.key,r=p.run
 if(k.toLowerCase()==='h')return action('gallery')
 if(!r&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();action('pick'+((p.selected+(['ArrowDown','ArrowRight'].includes(k)?1:2))%3));$('#btn-start').focus({preventScroll:true});return}
 if(k==='Enter'&&e.target.matches('button:focus-visible')&&!e.target.classList.contains('world'))return
 if(k===' '&&e.target.matches('button:focus-visible'))return
 let a=!r?({'1':'pick0','2':'pick1','3':'pick2',Enter:'start'})[k]:r.result?(k==='Enter'?'claim':''):({'1':'act0','2':'act1',' ':'boost'})[k]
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
if(location.pathname==='/'&&location.hostname==='127.0.0.1')fetch('./host-mode').then(r=>r.json()).then(x=>{live=x.live;if(live)toast('已检测到模型，可在旅行指南中开启 AI 主持')}).catch(()=>{})
