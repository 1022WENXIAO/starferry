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
const tool=(a,i,t)=>button(a,I(i),'tool',t)
function toast(msg){let el=$('#notice');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2300)}
const motes=Array.from({length:32},(_,i)=>`<i style="left:${i*37%100}%;top:${i*59%100}%;animation-delay:-${i*.7}s"></i>`).join('')
function topbar(){
return `<header>${button('profile',`<span class="avatar"></span><span class="who"><span>${esc(p.name)} <b>Lv. ${level(p)}</b></span><em><i style="width:${p.xp%100}%"></i></em></span>`,'profile')}
<div class="tools">${button('wallet',I('gem')+'技巧值 <b>'+p.coins+'</b>','balance') }${button('points',I('coin')+'奉献点 <b>'+p.points+'</b>','balance gold')}
${tool('mute',muted?'mute':'sound',muted?'开启声音':'关闭声音') }${tool('full','full','切换全屏') }${tool('help','info','旅行指南')}</div></header>`
}
function badge(i){
 const n=discovered(p,i)
 return `<span class="explored">${n?'结局 '+n+'/4':'首通 100%'}</span>`
}
function summary(r,z){
 if(!z.official)return '自由创作不参与资源结算'
 let label=z.first?'航线首通 · 100%':z.discovery?'新结局 · 加成 '+config.extraXp+' 经验、'+config.extraCoins+' 技巧值':'今日第 '+(z.hits+1)+' 次达成 · 基础奖励 '+z.rate+'%'
 if(z.rate===0)label+='，明日恢复'
 const quota='今日经验 '+z.after+' / '+config.cap+(z.xp<z.raw?'（已达上限）':'')
 const tokens=r.usage?'本局实耗 '+r.usage+' Token · 结余 '+z.carry+' Token':'本局没有可返还的 Token 用量'
 return `<span class="awardNote">${label}　|　${quota}</span><span class="awardNote">${tokens}</span>`
}
function collection(){
 const b=ledger(p)
 return `<h4>结局图鉴　${Object.keys(b.seen).length} / 12</h4>`+worlds.map((w,i)=>`<details><summary>${w.title}　${discovered(p,i)} / 4</summary>${w.ends.map(([name],j)=>{
 const key=i+'-'+j,n=b.daily.hits[key]||0
 return `<div class="logline"><span>${b.seen[key]?name:'尚未探索'}</span><small>下次奖励 ${config.rates[Math.min(n,3)]}%</small></div>`
 }).join('')}</details>`).join('')+'<h4 class="recent">最近的旅程</h4>'
}
const quota=()=>`<div class="quota">今日经验　${ledger(p).daily.xp} / ${config.cap}　·　本地零点刷新</div>`
function lobby(){
 view.innerHTML=`<section class="home"><div class="motes">${motes}</div>${topbar()}
 <div class="brand"><div class="crest"><i></i>${I('star')}<i></i></div><h1>星海渡口</h1><div class="latin">S T A R F E R R Y</div></div>
 <nav>${[['profile','person','角色'],['shop','bag','行囊'],['archive','book','旅历'],['work','pen','工坊']].map(([a,i,t])=>button(a,`<span>${I(i)}</span>${t}`,'dock')).join('')}</nav>
 <div class="routes"><div class="heading">${I('compass')}<h2>选择世界</h2><i></i><small>WORLD &nbsp; SELECT</small></div>
 ${worlds.map((w,i)=>button('pick'+i,`<div class="land" style='background-image:${art(i)}'></div><div class="shade"></div><div class="cardcopy"><small>WORLD &nbsp; ${pad(i+1)}</small><h3>${w.title}</h3><div class="meta">${w.tag}<span></span>${I('clock')} 约 3 分钟</div></div>${badge(i)}<div class="mark">${I('tick')}</div>`,'world '+(p.selected===i?'chosen':''))).join('')}
 ${button('start',I('train')+'<strong>启程</strong>'+I('arrow'),'primary depart')}</div></section>`
}
function render(){
 ledger(p);if(p.run?.result)updatePreview(p)
 save()
 if(!p.run)return lobby()
 const r=p.run,w=r.w,z=r.result,i=r.id<0?w.bg:r.id,e=r.log.at(-1)
 let scene=w.scenes[r.step]
 const feedback=e?`<div class="feedback ${e.pass?'pass':''}">${I(e.pass?'tick':'close')} ${stats[e.stat]} ${e.base}${e.bonus?' + '+e.bonus:''} + 骰点 ${e.dice} ${e.pass?'≥':'＜'} ${e.target} <span>·</span> ${esc(e.feedback)}</div>`:''
 view.innerHTML=`<section class="run"><div class="pan" style='background-image:${art(i)}'></div><div class="motes">${motes}</div>
 <header>${button(z?'claim':'leave',I('back')+(z?'结算返航':'离开副本'),'plain')}<div class="tools">${button('log',I('book')+'回顾','plain')}${tool('mute',muted?'mute':'sound','切换声音')}${tool('full','full','全屏')}</div></header>
 <div class="sceneTitle"><small>${r.id<0?'自创副本':'第 '+pad(i+1)+' 航线'}　 /　${esc(w.role)}</small><h2>${esc(w.title)}</h2><p>${esc(w.goal)}</p></div>
 <article class="${z?'result':''}">${z?`<div class="sub">${I('star')} 旅程终章　 /　成功 ${r.score} 次</div><h2>${esc(z.name)}</h2>${feedback}<p>${esc(z.desc)}</p>
 <div class="payout">${r.id>=0?`<span>${I('star')} 经验 +${z.xp}</span><span>${I('gem')} 技巧值 +${z.coins}</span><span>${I('coin')} 奉献点 +${z.points}</span>`:'工坊故事 · 仅收录旅历'}</div>
 <small>${summary(r,z)}</small>${button('claim', (!z.xp&&!z.coins&&!z.points?'归档并返航 ':'领取并返航 ')+I('arrow'),'primary')}`:
 `<div class="line"><div class="sub">第 ${['一','二','三','四'][r.step]} 幕　<span class="dots">${w.scenes.map((s,j)=>j<=r.step?'◆':'◇').join(' ')}</span></div>
 ${button('boost',I('compass')+(r.spent?'本局已使用':r.boost?'罗盘已启用 · +3':'星轨罗盘 × '+p.items),'use '+(r.boost?'using':''))}</div>
 <h2>${esc(scene[0])}</h2>${feedback}
 <p>${esc((!r.step?r.omen:'')+scene[1])}</p>
 <div class="choices">${[0,1].map(k=>{let c=check(p,k),a=scene[2+k];return button('act'+k,`<b>${k+1}</b><span>${esc(a[0])}<small>${esc(a[1])}</small></span><em>${stats[c.stat]} · ${Math.round(c.chance/6*100)}%</em>${I('next')}`,'choice')}).join('')}</div>
 <div class="under"><span>${busy?'主持人正在续写…':useAI?'AI 主持':'离线主持'}　·　成功 ${r.score}/${w.scenes.length}</span><span>属性 + 六面骰 ≥ 目标值 ${check(p,0).target}　${button('help',I('info'),'tiny','检定规则')}</span></div>`}</article></section>`
}
function modal(a,title,body,wide=false){
 view.inert=true;
 panel=a;overlay.innerHTML=`<div class="veil"><section role="dialog" aria-modal="true" aria-label="${title}" class="modal ${wide?'wide':''}"><div class="line"><h2>${I('star')} ${title}</h2>${tool('close','close','关闭')}</div><div class="inside">${body}</div></section></div>`
}
const close=()=>{view.inert=false;overlay.innerHTML='';panel=''}
const historyList=log=>log.length?log.map((e,i)=>`<div class="record"><h4>${pad(i+1)}　${esc(e.title)}</h4><p>${esc(e.text)}</p><b>${esc(e.act)}　·　${e.pass?'成功':'未通过'}</b><p>${esc(e.feedback)}</p></div>`).join(''):'还没做出第一次选择。'
function show(a){
 if(a==='profile'){
 const left=level(p)-1-p.bonus.reduce((x,y)=>x+y,0)
 modal(a,'角色档案',`<div class="identity"><span class="avatar"></span><div><input id="nickname" maxlength="8" aria-label="旅人名" value="${esc(p.name)}">${button('rename','改名','thin')}<p>Lv. ${level(p)}　·　经验 ${p.xp%100} / 100</p></div></div>${quota()}<div class="line"><b>角色五维</b>可分配点数　${left}</div>
 ${values(p).map((v,j)=>`<div class="stat">${stats[j]}<em><i style="width:${Math.min(100,v*8)}%"></i></em>${v}${left?button('plus'+j,'＋','thin'):''}</div>`).join('')}<p>每升一级，获得 1 点自由属性。属性会带入每一个世界，提升行动的成功率。</p>`)
 }else if(a==='shop'||a==='wallet'||a==='points')modal(a,a==='shop'?'跨界行囊':'旅行资产',`<div class="line"><b>技巧值　${p.coins}</b><b>奉献点　${p.points}</b></div><div class="record"><h3>${I('compass')} 星轨罗盘　× ${p.items}</h3><p>进入任意世界后，可在行动前点亮罗盘，为本次检定增加 3 点。每局限用一次，行动时消耗。</p>${button('buy','兑换罗盘　·　35 技巧值','primary')}</div><p>官方航线每日按结局分别结算，经验与技巧值依次为 100%、50%、20%，之后为 0。新结局有探索奖励。</p>${quota()}<p>每 100 个已确认的 AI Token 返 1 奉献点，当前结余 ${ledger(p).carry}。离线游玩可通过完成两个不同世界免费解锁工坊。</p>`)
 else if(a==='archive')modal(a,'旅历手记',collection()+(p.archive.length?p.archive.map((h,i)=>`<details><summary>${pad(p.archive.length-i)}　${esc(h.world)}　·　${esc(h.ending)}</summary><p>${esc(h.desc)}</p>${h.payout?`<small>${h.payout.day}　经验 +${h.payout.xp}　技巧值 +${h.payout.coins}　奉献点 +${h.payout.points}</small>`:'' }${historyList(h.log)}</details>`).join(''):'还没有归档的旅程。完成一次航行后，你的选择与结局会留在这里。'))
 else if(a==='log')modal(a,'本局回顾',historyList(p.run.log))
 else if(a==='leave')modal(a,'提前返航',`<p>离开后，本次旅程不会结算奖励，已使用的罗盘不会返还。</p>${button('quit','确定离开','primary') }${button('cancel','继续探索','plain')}`)
 else if(a==='help')modal(a,'旅行指南',`<h4>选一个世界，成为故事里的人</h4><p>每次航行有四幕。选择行动时，角色属性加上六面骰点数，达到目标即通过。百分比是当前成功率，点亮罗盘可提高它。</p><h4>把故事带回渡口</h4><p>前两幕成功可开启线索选项。成功至少三次且最后一次通过，所选行动决定特殊结局。经验用于升级，技巧值可兑换道具，奉献点可解锁创作。自创副本只记录故事。</p><h4>重玩与奖励</h4><p>首次完成航线获得全额奖励。此后每解锁一个新结局，额外获得 20 经验和 10 技巧值。同一世界同一结局当天第 1 至 3 次分别获得 100%、50%、20% 的基础经验和技巧值，之后只记旅历。每日经验上限 300，含探索奖励。本地零点刷新，以领取时间为准。</p><p>官方旅程按模型报告的实际用量返还奉献点，每 100 Token 返 1 点，余数累计。完成两个不同世界也能免费解锁工坊。</p><h4>操作与存档</h4><p>数字 1–3 选择航线，回车启程。副本用 1、2 行动，空格切换罗盘，Esc 关闭面板。</p><p>${local?'已开启本机自动存档，保留最近 40 局。':'平台沙盒仅保留本次会话。请使用本地独立版自动存档。'}</p>${live?'<p>启用后，剧本内容和本局选择会发送到本机配置的模型，服务商可能按用量计费。只有服务商报告的用量才会计入返利。</p>'+button('ai',useAI?'切换为离线主持':'启用 AI 主持','primary'):'<p>当前使用离线主持，剧情由预设分支推进，不消耗 Token，不返奉献点。</p>'}`)
 else if(a==='work')work()
}

function work(){
 const count=cleared(p)
 if(!p.open)return modal('work','创作工坊',`<h3>${I('lock')} 解锁写作台</h3><p>从三条航线中选一条作为底稿，改写四幕剧情、每个选择和四个结局。作品只保存在本机，自创故事不发奖励。</p><p>完成两个不同世界可免费解锁，已完成 ${count} / 3。也可消耗 10 奉献点提前解锁，当前有 ${p.points} 点。</p>${button('unlock',count>=2?'免费解锁工坊':p.points>=10?'提前解锁　·　10 奉献点':'去探索新世界','primary')}`)
 modal('work','创作工坊',`${p.custom?`<h3>${esc(p.custom.title)}</h3><p>${esc(p.custom.goal)}</p>${button('custom','试玩我的故事','primary')}${button('edit','继续改写','plain')}`:'<h4>选择一条航线作为故事底稿</h4>'}
 <p>工坊保留一个作品位。保存新的底稿会替换旧作品。</p>${worlds.map((w,i)=>button('new'+i,'改写《'+w.title+'》','plain')).join('')}`)
}
function editor(){
 const field=(label,path,v,n=35)=>`<label>${label}<input maxlength="${n}" data-field="${path}" value="${esc(v)}"></label>`
 let s=draft.scenes[tab-1]
 modal('editor','改写故事',`<div class="tabs">${['设定','第一幕','第二幕','第三幕','第四幕','结局'].map((t,i)=>button('tab'+i,t,'thin '+(tab===i?'using':''))).join('')}</div>
 ${tab===0?field('标题','title',draft.title,10)+field('身份','role',draft.role,10)+field('目标','goal',draft.goal)+field('开场 A','variant.0',draft.variant[0])+field('开场 B','variant.1',draft.variant[1]):tab===5?draft.ends.map(([n,t],i)=>field(['成功 0–1 次','成功两次或成功三次但末次失败','成功 ≥ 3 次且末幕行动一通过','成功 ≥ 3 次且末幕行动二通过'][i],'ends.'+i+'.0',n,12)+field('尾声','ends.'+i+'.1',t,100)).join(''):field('幕名','scenes.'+(tab-1)+'.0',s[0],12)+field('正文','scenes.'+(tab-1)+'.1',s[1],105)+[2,3].map(j=>`<h4>行动 ${j-1}　·　${stats[s[j][2]]}</h4>`+[0,1,3,4].map(k=>field(['选项','意图','','成功反馈','失败反馈'][k],['scenes',tab-1,j,k].join('.'),s[j][k],k<2?18:42)).join('')).join('')}
 ${button('savework','保存作品','primary')}` ,true)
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
 busy=true;sound(r.result?'end':e.pass?'good':'bad',true)
 if(useAI&&live){
 const b=$('.choices');if(b)b.innerHTML='<p>主持人正在续写…</p>'
 try{
 const reply=await fetch('./narrate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({world:r.w.title,role:r.w.role,history:r.log.map(q=>[q.text,q.act,q.pass,q.feedback]),next:r.result?.desc||r.w.scenes[r.step][1]}),signal:AbortSignal.timeout(12000)})
 let data=await reply.json();if(!reply.ok||!data.text)throw Error()
 e.feedback=String(data.text).slice(0,55)
 if(Number.isSafeInteger(data.tokens)&&data.tokens>0)r.usage=(r.usage||0)+data.tokens
 }catch{useAI=false;toast('主持连接中断，已接续离线剧情')}
 }else await new Promise(ok=>setTimeout(ok,110))
 busy=false;render()
}
function action(a){
 if(!a||busy)return
 let j=Number(a.slice(-1))
 if(a==='full'){try{let q=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();q?.catch(()=>toast('浏览器限制全屏，请按 F11'))}catch{toast('请按 F11 进入全屏')}return}
 if(a.startsWith('act'))return act(j)
 sound(a==='start'?'go':a,!!p.run)
 if(a==='mute'){let b=$('[data-a=mute]');b.innerHTML=I(muted?'mute':'sound');b.title=b.ariaLabel=muted?'开启声音':'关闭声音';return}
 if(a==='close'||a==='cancel')return close()
 if(a==='ai'){useAI=!useAI;close();toast(useAI?'已启用 AI 主持':'已切换为离线主持');return}
 if(a.startsWith('pick')){p.selected=j;save();document.querySelectorAll('.world').forEach((b,i)=>b.classList.toggle('chosen',i===j));return}
 if(a==='start'||a==='custom'){
 let id=a==='custom'?-1:p.selected;begin(p,id<0?p.custom:worlds[id],id,crypto.getRandomValues(new Uint32Array(1))[0]);close();render();return
 }
 if(a==='boost'){
 let r=p.run;if(!r||r.result)return
 if(r.spent||!p.items)return toast(r.spent?'每次航行只能使用一次罗盘':'请回大厅，在行囊中兑换罗盘')
 r.boost=!r.boost;render();return
 }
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
 if(e.key==='Escape'){action(panel?'close':p.run&&!p.run.result?'leave':'');return}
 if(panel||e.target.tagName==='INPUT')return
 let k=e.key,r=p.run
 if(k==='Enter'&&e.target.matches('button:focus-visible'))return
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
