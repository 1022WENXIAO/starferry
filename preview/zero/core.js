const art={"study":"zero/study.webp","bed":"zero/bed.webp","bath":"zero/bath.webp","living":"zero/living.webp","city":"zero/city.webp","hall":"zero/city.webp"};
const $=sel=>document.querySelector(sel),stage=$('#stage'),veil=$('#veil'),K='starferry-zero-v1';
const paths={
star:'M12 0L14.5 9.5 24 12 14.5 14.5 12 24 9.5 14.5 0 12 9.5 9.5Z',
back:'M20 12H4m7-7-7 7 7 7',go:'M3 12H21m-7-7 7 7-7 7',x:'M5 5L19 19M19 5L5 19',down:'M5 9L12 16 19 9',
door:'M3 21h18M5 21V3H17V21M5 3L14 6V21M11 13v1',home:'M2 11L12 3 22 11M5 9V21H19V9M10 21V14H14V21',
bed:'M3 20V7M3 17H21V19M3 12H18Q21 12 21 15V17M5 12V9H10V12',bath:'M2 12H22M4 12V15Q4 19 9 19H15Q20 19 20 15V12M6 12V5Q6 1 10 5M7 19L6 21M17 19L18 21',sofa:'M5 11V7Q5 5 8 5H16Q19 5 19 8V11M6 14H18V12Q18 9 22 11V18H2V11Q6 9 6 12V14M5 18V20M19 18V20',
book:'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21',library:'M2 9L12 3 22 9ZM5 12V18M10 12V18M14 12V18M19 12V18M2 21H22',film:'M2 5H22V20H2ZM2 9H22M6 5L9 9M14 5L17 9M10 12L15 15 10 17Z',
lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',ring:'M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9ZM4 16Q-1 24 14 16T20 7',
ticket:'M2 5H22V10Q18 12 22 14V19H2V14Q6 12 2 10ZM16 5V8M16 11V13M16 16V19',
watch:'M12 2A10 10 0 1 0 12.01 2M12 6V12L16 14',play:'M7 4V20L20 12Z',pause:'M9 5V19M15 5V19',
system:'M2 6H9M14 6H22M2 17H13M18 17H22M9 3H14V9H9ZM13 14H18V20H13Z',
phone:'M6 2H18Q20 2 20 4V20Q20 22 18 22H6Q4 22 4 20V4Q4 2 6 2ZM10 5H14M10 19H14',
map:'M2 6L9 3 15 6 22 3V18L15 21 9 18 2 21ZM9 3V18M15 6V21',core:'M12 2L21 10 12 22 3 10ZM3 10H21M12 2L9 10 12 22 15 10Z',
list:'M5 5H19V22H5ZM9 3H15V7H9ZM9 11H15M9 15H14',wifi:'M2 9Q12 1 22 9M6 13Q12 8 18 13M10 17Q12 15 14 17',sun:'M12 7A5 5 0 1 1 11.99 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M19 5L18 6M6 18L5 19'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const btn=(id,text,cls='',label='')=>'<button data-id="'+id+'" class="'+cls+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'
const init=()=>({gear:{},stamp:false,hall:false,books:[],donations:[],wins:[],minutes:550,move:1,route:0,seen:[]})
let state=init(),mem=true
try{Object.assign(state,JSON.parse(localStorage.getItem(K))||{})}catch{mem=false}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(state))}catch{mem=false}}
let here='study',phone=here==='city',timer,dialog='',flag='',active=null
const rooms={study:['私人书房','HOME   /   01'],bed:['卧室','HOME   /   02'],bath:['卫浴','HOME   /   03'],living:['客厅','HOME   /   04'],city:['星环街区','CITY   /   01'],hall:['整备大厅','BUREAU   /   01']}
const worlds=['雾海灯塔','长安夜宴','霓虹终站']
const clock=()=>String(Math.floor(state.minutes/60)%24).padStart(2,'0')+':'+String(state.minutes%60).padStart(2,'0')
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',2300)}
const review=true
Object.assign(paths,{
 inbox:'M3 5H21V19H3ZM3 6L12 13 21 6',compass:'M12 2A10 10 0 1 0 12.01 2M17 7L14 14 7 17 10 10Z',
 goal:'M20 12A8 8 0 1 1 12 4M12 8A4 4 0 1 0 16 12M12 12L21 3M16 7V3L19 2V5H22L21 7Z',
 chat:'M3 4H17V15H9L5 19V15H3ZM17 8H21V18H19V21L15 18H11M7 9H13',
 person:'M4 21C4 12 20 12 20 21ZM12 3A4 4 0 1 0 12.01 3Z',
 shop:'M3 11L5 4H19L21 11Q19 14 16 11Q12 14 8 11Q5 14 3 11ZM5 13V20H19V13M10 20V15H14V20',
 swap:'M2 8H21L16 3M22 16H3L8 21',plus:'M12 4V20M4 12H20',pin:'M12 22C6 15 4 12 4 9A8 8 0 0 1 20 9C20 12 17 16 12 22ZM12 6A3 3 0 1 0 12.01 6Z',
 square:'M2 20H22M5 17L12 3 19 17ZM12 3V17M2 11H22',edit:'M3 21L4 15 16 3Q18 0 21 4L21 6 9 18ZM14 5L19 10M12 21H22',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 check:'M4 12L10 18 21 5',flag:'M5 22V3Q9 1 13 4T21 4V14Q17 16 13 13T5 13',
 medal:'M7 3H17L15 10H9ZM12 9A6 6 0 1 0 12.01 9M12 13V17M10 15H14'
})
const systems=[['news','时空资讯','inbox'],['map','零界导航','compass'],['goals','零点目标','goal'],...(review?[['social','社交online','chat']]:[]),['record','旅客档案','person']]
const money=()=>state.coins??120
const credit=()=>'<span class="credit">'+icon('core')+' 奉献值　<b>'+money()+'</b></span>'
let block=0, focusLabel="", focusPlace='',historyUI=[],pageUI='',editSlots=false
function terminal(){
 const visibleApps=review?systems:[...systems.slice(0,3),['task','当前目标','flag'],systems[3]]
 const apps=visibleApps.map(([id,t,i])=>btn(id,(id==='map'?keyArt('nav'):icon(i))+'<span>'+t+'</span>',(id==='map'?'navApp ':'')+(id==='social'?'planned':''))).join('')
 const cells=Array.from({length:4},(_,i)=>{
  const q=shortcuts.find(s=>s[0]===state.quick?.[i])
  return btn((!q||editSlots)?'slot:'+i:q[0],icon(q?q[2]:'plus')+'<span>'+(q?q[1]:'添加')+'</span>',(!q?'empty ':'')+(editSlots?'picking':''),'快捷位 '+(i+1)+(q?' '+q[1]:''))
 }).join('')
 return '<aside class="phone '+(state.readMail?'':'unread')+'"><div class="phonebar"><span class="clock">'+clock()+'</span><i></i>'+icon('wifi')+'</div><h3 class="row spread">数据终端'+btn('editSlots',editSlots?'完成':icon('edit'),'','编辑快捷方式')+btn('toggle',icon('down'),'','收起终端')+'</h3><div class="apps">'+apps+cells+'</div><div class="grip"></div></aside>'
}
const uiBtn=(a,text,cls='')=>btn(a,text,cls)
const action=(a,t)=>uiBtn(a,t+' '+keyArt('arrow'),'ua')
const bar=(items,ix,a)=>'<div class="ubar">'+items.map((t,i)=>uiBtn('tab:'+a+':'+i,t,i===ix?'selected':'')).join('')+'</div>'
const titleOf=id=>[...systems,...spots].find(s=>s[0]===id)?.[1]
function shell(title,en,html,badge='',cls=''){
 if(!dialog)active=document.activeElement
 const inPanel=dialog==='console'
 dialog='console';stage.inert=true;veil.className='open'
 veil.innerHTML='<section class="console '+cls+'" aria-label="'+title+'"><div class="chead">'+(historyUI.length?btn('uiBack',keyArt('rewind'),'sq','上一级'):'')+'<h2>'+title+'</h2><small>'+en+'</small><div class="cend">'+badge+btn('uiExit',icon('x'),'sq','关闭')+'</div></div><div class="cbody">'+html+'</div></section>'

 veil.querySelector('.console').dataset.page=pageUI.split(':')[0]
 if(inPanel)veil.querySelector('.console').classList.add('within')
 const helper=['bureau','library','market'].indexOf(pageUI.split(':')[0])
 if(helper>=0){
  const n=['白芷','季弦','阿澄'][helper]
  veil.querySelector('.cend').insertAdjacentHTML('afterbegin',btn('talk:'+helper,'<i class="npc n'+helper+'"></i>'+n+icon('chat'),'talk','与'+n+'对话'))
 }
 veil.querySelector('button').focus({preventScroll:true})
}
function list(items){return '<div class="clist">'+items.map(([i,t,d,a,b])=>'<div class="cline"><span class="csign">'+icon(i)+'</span><div><strong>'+t+'</strong>'+(d?'<p>'+d+'</p>':'')+'</div>'+(a?action(a,b||'前往'):(b?'<em>'+b+'</em>':''))+'</div>').join('')+'</div>'}
const notice=(t)=>'<span class="unavailable">'+icon('lock')+t+'</span>'
function backUI(){if(historyUI.length)openUI(historyUI.pop(),true);else shut()}
function shut(){historyUI=[];close();draw()}
document.addEventListener('input',e=>{
 if(e.target.id==='finder'){
 let total=0
 veil.querySelectorAll('.cline').forEach(el=>{el.hidden=!el.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase());if(!el.hidden)total++})
 $('#nohit').hidden=!!total
 }
})
const titles=[
 ['云端来信','奇幻','inbox','云层上有个邮局，只在雷雨天营业。今晚，一封没有地址的信落在了你的窗台上。','信封里的纸条只有一句话。“如果你听见第三声雷，请替我打开窗。”'],
 ['深夜电台','悬疑','wifi','午夜零点，电台播出了一段没有录过的留言。','你认出那是十年后自己的声音。播音室的门外，有人正跟着你念出每一个字。'],
 ['雨巷失物招领','都市','pin','这条巷子里的失物招领处，收的全是找不回来的东西。','柜台上摆着一只玻璃瓶。标签写着，某年夏天的最后一场雨。认领人一栏是你的名字。'],
 ['第七站落雪','悬疑','compass','末班车的路线图上，今夜多出了一站。','你在玻璃上擦出一小片空白，发现站台上的人全都撑着同一把伞。','北城灯'],
 ['逆光花园','奇幻','sun','每次日落，花园里就会多出一朵透明的花。','园丁摊开手心。那粒种子发着微光，像一颗正在倒转的星。','白纸鸢'],
 ['昨日书签','日常','book','旧书店的老板说，书签可以夹住一天。','翻到最后一页，午后的蝉鸣和汽水的气泡同时回来了。你决定把这页再读一遍。','阿屿']]
const rent=id=>state.loans?.[id]
const remaining=id=>Math.max(0,Math.ceil(((rent(id)?.until||0)-state.minutes)/1440))
const owns=id=>id<3?state.books.includes(id):remaining(id)>0
const cost=(i,long)=>i<3?[20,25,30][i]:long?24:6
function cover(i){
 const [t,cat,ic]=titles[i]
 return '<div class="volume v'+i+'">'+(owns(i)?'<i class="ribbon">'+icon('check')+'</i>':'')+'<small>SF　/　0'+(i+1)+'　'+cat+'</small><div class="vorbit">'+icon(ic)+'</div><strong>'+t+'</strong><em>'+(titles[i][5]||'STARFERRY')+'</em></div>'
}
function reading(a,n,m){
 const i=+n||0,b=titles[i],back=a==='shelf'
 if(a==='upload')return shell('捐赠剧本','LIBRARY   /   LOCAL','<label>剧本名<input id="title" maxlength="32" placeholder="给故事起个名字"></label><label>故事正文<textarea id="story" rows="7" maxlength="3500" placeholder="写下开场、人物与关键选择…"></textarea></label><div class="rline"><p>本机草稿，不会上传或公开。</p>'+action('donate','存入我的捐赠')+'</div>','','compact')
 if(a==='draftpage'){const d=state.donations[i];return shell(esc(d.t),'MY SCRIPT','<article>'+esc(d.s)+'</article>','','compact')}
 if(a==='reader'||a==='volume'){
  if(a==='reader'&&!owns(i))return openUI('volume:'+i,true)
  const has=owns(i)
  const status=i<3?'已订购 · 永久收藏':('租阅中 · 剩余 '+remaining(i)+' 个游戏日')
  return shell(a==='reader'?'阅读剧本':i<3?'官方体验剧本':'玩家剧本',i<3?'OFFICIAL  /  0'+(i+1):'COMMUNITY  /  0'+(i-2),'<div class="bookdetail">'+cover(i)+'<div><small>'+b[1]+'　 /　'+(b[5]||'官方出品')+'</small><h3>'+b[0]+'</h3><p>'+b[3]+'</p>'+
  (a==='reader'?'<article>'+b[4]+'</article><p>—　样章完　—</p>'+action('shelf','查看书架'):has?'<p>'+status+'</p>'+'<div class="rline">'+action('reader:'+i,'开始阅读')+btn('shelf','我的书架','lightbtn')+'</div>':
  (i<3?'<p>一次订购，永久加入公寓书架。</p>'+action('pay:'+i+':0','订购　'+cost(i)+' 奉献值'):'<p>按游戏时间计时，到期自动归还。'+(rent(i)?'上次租阅已到期。':'')+'</p>'+['临时租阅　1 天','长期租阅　30 天'].map((t,k)=>btn('pay:'+i+':'+k,t+'<b>'+cost(i,k)+' 奉献值　'+icon('go')+'</b>','lease')).join('')))+
  '</div></div>',credit(),'mid')
 }
 const library=a==='library',ids=back?titles.map((b,k)=>k).filter(k=>owns(k)&&(!i||(i===1?k<3:k>=3))):library?[3,4,5]:[0,1,2]
 const intro=back?bar(['全部','已订购','租阅中'],i,a):library?bar(['玩家剧本','我的捐赠'],i,a):'<div class="booktag">官方体验剧本　<small>OFFICIAL　 /　VOL. 01</small></div>'
 const box=library&&i?list(state.donations.map((d,k)=>['book',esc(d.t),'本机保存 · 仅自己可见','draftpage:'+k,'查看']))+(state.donations.length?'':'<div class="emptybox">'+icon('edit')+'从一个故事开头开始捐赠。</div>'):
 '<div class="books">'+ids.map(k=>btn((owns(k)?'reader:':'volume:')+k,cover(k)+'<div>'+(owns(k)?(k<3?'已订购':'租阅剩余 '+remaining(k)+' 天'):k<3?cost(k)+' 奉献值':'6 奉献值起')+'　'+icon('go')+'</div>')).join('')+'</div>'+
 (ids.length||back&&!i?'':'<div class="emptybox">'+icon('book')+'这里还没有剧本。去书店或图书馆看看吧。</div>')
 return shell(back?'公寓书架':library?'图书馆':'书店',back?'MY SHELF':library?'COMMUNITY  /  五湖四海的捐赠者':'BOOKSHOP',intro+(back&&!i?list([['ring','雾海灯塔 · 练习剧本','免费　/　信号调频与第一次选择','training','练习']]):'')+box+
 '<div class="rline">'+(back?btn('visit:shop','前往书店','lightbtn')+btn('visit:library','前往图书馆','lightbtn'):library?btn('upload',icon('edit')+' 捐赠剧本','lightbtn'):'<p>订购后可在公寓书架阅读</p>')+(back?btn('archive','票根册','lightbtn'):action('shelf','我的书架'))+'</div>',credit())
}
function pay(i,long){
 if(!titles[i]||owns(i)||pageUI!=='volume:'+i)return
 const price=cost(i,long)
 if(money()<price)return toast('奉献值不足，暂时无法加入书架')
 state.coins=money()-price
 if(i<3)state.books.push(i)
 else{state.loans??={};state.loans[i]={until:state.minutes+(long?30:1)*1440}}
 save();openUI('volume:'+i,true);toast('已加入公寓书架　·　奉献值 −'+price)
}
const kit=[["pendant","头","颈饰","项链","495 195 139 140","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M522 221Q527 260 578 286Q603 262 596 234\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"5\"/><path d=\"M522 221Q527 260 578 286Q603 262 596 234\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/><path d=\"M523 220Q528 260 578 284Q604 261 596 233\" fill=\"none\" stroke=\"#8895bb\" stroke-width=\"3\" stroke-dasharray=\"2 5\"/><circle cx=\"578\" cy=\"284\" r=\"4\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M578 287L590 302L579 325L566 303Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M578 291L587 302L579 320L569 303Z\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"1\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(578 302) scale(0.7)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g>"],["mask","头","面饰","口罩","477 78 160 160","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M491 153Q488 132 504 143L545 154M504 165L545 178\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"4\"/><path d=\"M523 147Q567 154 600 127L612 141L607 178L590 196L555 188L522 169Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M525 150Q561 159 599 131L607 141L594 174L565 183 524 167Z\" fill=\"#303849\" stroke=\"#a2acc4\" stroke-width=\"1\"/><path d=\"M546 181L595 138 561 184Z\" fill=\"#fff\" stroke=\"#fff\" stroke-width=\"1\"/><path d=\"M599 149L571 186 580 188Z\" fill=\"#a2acc4\" stroke=\"#a2acc4\" stroke-width=\"1\"/><path fill=\"#88a4ff\" stroke=\"none\" transform=\"translate(539 161) scale(0.8)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path d=\"M598 169l6 -4m-7 9 6 -4m-8 9 5 -3\" fill=\"none\" stroke=\"#a2acc4\" stroke-width=\"1.8\"/></g>"],["veil","头","面饰","面纱","477 99 160 160","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M500 156L525 145Q567 150 603 129L624 213Q605 224 595 219Q579 241 552 228Q537 233 515 219L519 152Z\" fill=\"rgba(240,244,255,0.86)\" stroke=\"#596381\" stroke-width=\"1.3\"/><path d=\"M525 147Q571 192 609 157Q596 192 581 200Q548 196 525 147M523 150L522 213L538 225ZM604 140L615 210L610 217Z\" fill=\"#ccd2e5\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M526 147Q562 177 608 152M524 152Q561 229 607 210M525 146L540 213\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2\"/><circle cx=\"522\" cy=\"147\" r=\"6\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M522 151L517 195\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"1.5\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(517 196) scale(0.9)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(523 147) scale(0.5)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(607 218) scale(0.5)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g>"],["lens","头","官饰","单片眼镜","470 78 139 139","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M488 144L522 126\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"4\"/><path d=\"M488 144L522 126\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\"/><circle cx=\"545\" cy=\"124\" r=\"23\" fill=\"#92bdfa66\" stroke=\"#181b28\" stroke-width=\"2.6\"/><circle cx=\"545\" cy=\"124\" r=\"21\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M536 137L556 108M545 139L561 116\" fill=\"none\" stroke=\"#ffffffba\" stroke-width=\"2\"/><circle cx=\"519\" cy=\"127\" r=\"3.6\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M518 130Q508 183 540 151M519 132L510 185\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"1.7\"/><path d=\"M518 130Q508 183 540 151\" fill=\"none\" stroke=\"#fff\" stroke-width=\"0.8\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(510 184) scale(0.7)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g>"],["helmet","头","头部装备","头盔","368 -30 309 309","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M415 136Q400 65 461 23Q518 -15 578 9Q632 25 650 82L636 99Q619 55 568 65L498 101L493 168L455 183L422 158Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M414 119Q419 46 473 21Q535 -11 580 11Q538 12 511 41L467 97Z\" fill=\"#353946\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M529 5Q582 -9 635 56L598 52Q583 25 529 5Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M411 105L449 88L504 60L545 49Q622 30 650 81L646 93Q613 47 543 69L487 99L434 132Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M422 116Q601 12 646 85L636 92Q608 56 554 70L503 102L490 140 450 140Z\" fill=\"#a2acc4\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M465 155L491 128L520 170L509 201L482 190 460 171Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M483 159L504 184L502 192 478 174Z\" fill=\"#a2acc4\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"461\" cy=\"136\" r=\"42\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"461\" cy=\"136\" r=\"36\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"461\" cy=\"136\" r=\"28\" fill=\"#d9e1ef\" stroke=\"#65748b\" stroke-width=\"1.4\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(461 136) scale(2.4)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(589 30) scale(1.4)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path d=\"M494 78L514 66M428 113L411 120\" fill=\"none\" stroke=\"#3455e2\" stroke-width=\"5\"/></g>"],["cap","头","头部装备","帽子","368 -50 324 324","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M410 119Q388 108 399 74Q410 40 472 19Q542 -11 574 3Q600 18 625 23Q662 40 646 75L461 121L422 135Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M409 107Q392 62 472 26Q531 2 555 5Q509 17 487 59L441 92Z\" fill=\"#393c49\" stroke=\"none\" stroke-width=\"2\"/><path d=\"M540 6Q601 27 590 67M439 93Q475 73 515 80\" fill=\"none\" stroke=\"#a2acc4\" stroke-width=\"1.4\"/><path d=\"M428 113Q526 53 628 58L641 81Q546 67 430 136Z\" fill=\"#242834\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M440 128Q506 88 611 76\" fill=\"none\" stroke=\"#a2acc4\" stroke-width=\"1.4\"/><path d=\"M534 85Q568 56 632 67Q689 86 646 91Q586 78 570 94Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M538 85Q555 94 575 90T625 86L652 90\" fill=\"none\" stroke=\"#fff\" stroke-width=\"2.5\"/><path d=\"M490 88L513 78L520 96L496 106Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M496 90L511 84L514 94L499 100Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(577 42) scale(1.8)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path fill=\"#3455e2\" stroke=\"none\" transform=\"translate(577 42) scale(1.1)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g>"],["badge","躯干","胸饰","航标胸针","443 259 147 147","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M488 319L531 350L515 372 504 353Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"502\" cy=\"330\" r=\"17\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"502\" cy=\"330\" r=\"12\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(502 330) scale(1.1)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/><path d=\"M516 335Q547 382 555 350M516 332Q545 369 555 350\" fill=\"none\" stroke=\"#181b28\" stroke-width=\"1.6\"/><circle cx=\"555\" cy=\"350\" r=\"4\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/></g>"],["core","躯干","腰饰","核心匣","570 440 180 180","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><path d=\"M615 493L667 492L684 514 668 545 623 545 606 518Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"4\"/><path d=\"M621 500H665L676 516 664 538 626 539 615 517Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M644 499L661 516 645 538 628 517Z\" fill=\"#3455e2\" stroke=\"#a2acc4\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(644 517) scale(1.3)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g>"],["lband","左腕","腕饰","信标腕环","755 339 136 136","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(823 407) rotate(-5)\"><path d=\"M-24 -7Q1 1 24 -7L24 11Q0 20 -24 11Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-24 -2Q0 6 24 -2L24 5Q0 14 -24 5Z\" fill=\"#fff\" stroke=\"#a2acc4\" stroke-width=\"1\"/><circle cx=\"0\" cy=\"4\" r=\"14\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"0\" cy=\"4\" r=\"11\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(0 4) scale(0.9)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["lplate","左腕","护腕","星轨护腕","758 352 136 136","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(823 407) rotate(-5)\"><path d=\"M-24 -8L23 -9L27 31L11 49 -11 45 -27 28Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2.8\"/><path d=\"M-18 -2H18L17 29 8 40 -9 36 -19 23Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-17 13L16 7 17 19 -17 25Z\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(4 18) scale(1)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["rband","右腕","腕饰","信标腕环","234 268 136 136","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(302 336) rotate(-22)\"><path d=\"M-24 -7Q1 1 24 -7L24 11Q0 20 -24 11Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-24 -2Q0 6 24 -2L24 5Q0 14 -24 5Z\" fill=\"#fff\" stroke=\"#a2acc4\" stroke-width=\"1\"/><circle cx=\"0\" cy=\"4\" r=\"14\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"0\" cy=\"4\" r=\"11\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(0 4) scale(0.9)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["rplate","右腕","护腕","星轨护腕","237 281 136 136","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(302 336) rotate(-22)\"><path d=\"M-24 -8L23 -9L27 31L11 49 -11 45 -27 28Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2.8\"/><path d=\"M-18 -2H18L17 29 8 40 -9 36 -19 23Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-17 13L16 7 17 19 -17 25Z\" fill=\"#3455e2\" stroke=\"#181b28\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(4 18) scale(1)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["lk","左膝","护膝","巡行护膝","445 906 172 172","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(531 992) rotate(24) scale(0.64,1)\"><path d=\"M-43 -34L-20 -54H28L46 -38 38 28 10 56 -27 39 -46 14Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"3\"/><path d=\"M-36 -29L-15 -45H24L38 -32 32 24 8 46 -21 31 -38 13Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-33 -20L0 -36 33 -24 18 18 2 33 -26 11Z\" fill=\"#454e6d\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-31 -12L2 0 32 -14 27 -1 3 12 -32 0Z\" fill=\"#3455e2\" stroke=\"none\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(3 0) scale(1.7)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["rk","右膝","护膝","巡行护膝","514 909 172 172","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(600 995) rotate(4) scale(1,1)\"><path d=\"M-43 -34L-20 -54H28L46 -38 38 28 10 56 -27 39 -46 14Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"3\"/><path d=\"M-36 -29L-15 -45H24L38 -32 32 24 8 46 -21 31 -38 13Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-33 -20L0 -36 33 -24 18 18 2 33 -26 11Z\" fill=\"#454e6d\" stroke=\"#181b28\" stroke-width=\"2\"/><path d=\"M-31 -12L2 0 32 -14 27 -1 3 12 -32 0Z\" fill=\"#3455e2\" stroke=\"none\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(3 0) scale(1.7)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"],["shoe","足","足饰","跃迁靴扣","570 1275 130 130","<g stroke-linejoin=\"round\" stroke-linecap=\"round\"><g transform=\"translate(635 1350) rotate(-10)\"><path d=\"M-33 -10Q0 -18 33 -10V13Q0 3 -33 13Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2.7\"/><path d=\"M-33 -2Q0 -10 33 -2V5Q0 -2 -33 5Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"6\" cy=\"-2\" r=\"18\" fill=\"#3455e2\" stroke=\"#fff\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(6 -2) scale(1.3)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g><g transform=\"translate(435 1267) rotate(26)\"><path d=\"M-33 -10Q0 -18 33 -10V13Q0 3 -33 13Z\" fill=\"#fff\" stroke=\"#181b28\" stroke-width=\"2.7\"/><path d=\"M-33 -2Q0 -10 33 -2V5Q0 -2 -33 5Z\" fill=\"#181b28\" stroke=\"#181b28\" stroke-width=\"2\"/><circle cx=\"6\" cy=\"-2\" r=\"18\" fill=\"#3455e2\" stroke=\"#fff\" stroke-width=\"2\"/><path fill=\"#fff\" stroke=\"none\" transform=\"translate(6 -2) scale(1.3)\" d=\"M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z\"/></g></g>"]]
const areas=['头','躯干','左腕','右腕','左膝','右膝','足']
const views=['360 -18 345 345','284 200 482 482','673 252 305 305','149 170 320 320','395 850 285 285','453 848 296 296','308 1161 460 460']
const spot=[[565,128],[600,425],[825,410],[297,333],[527,994],[605,993],[641,1351]]
const glyphs=[
 'M6 14V9a6 6 0 0 1 12 0v5l-4 6h-4ZM6 11l6-2 6 2M4 10v4m16-4v4',
 'M8 3l-5 3 2 6 2-1v10h10V11l2 1 2-6-5-3-4 4Z M12 7v9',
 'M8 4h8l1 6v4l-1 6H8l-1-6v-4ZM6 9h12v6H6Z M11 12h2',
 'M8 4h8l1 6v4l-1 6H8l-1-6v-4ZM6 9h12v6H6Z M11 12h2',
 'M12 3l7 3-2 10-5 5-5-5L5 6ZM8 8l4 2 4-2M12 10v5',
 'M12 3l7 3-2 10-5 5-5-5L5 6ZM8 8l4 2 4-2M12 10v5',
 'M5 4h8v7l3 3 5 2v4H4ZM4 8h9M4 17h17']
const gearIcon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const slot=g=>g[1]+'/'+g[2]
const equipList=()=>kit.filter(g=>state.gear?.[slot(g)]===g[0])
let area=0, enlarged=false, undoGear=[]
function gearEntry(){return btn('gear',gearIcon('M3 6l5-3 4 4 4-4 5 3-2 6-2-1v10H7V11l-2 1Z M12 7v8M10 11l2 2 2-2')+'<b>装备<br>配饰</b>'+(equipList().length?'<i>'+equipList().length+'</i>':''),'gearEntry','装备与配饰')}
function wardrobe(message='',target=''){
 if(dialog!=='equipment'){active=document.activeElement;undoGear=[];area=0;enlarged=false}
 dialog='equipment';stage.inert=true;veil.className='open'
 const z=areas[area],on=equipList(),all=kit.filter(g=>g[1]===z),num=on.filter(g=>g[1]===z).length
 const itemCount=ar=>new Set(kit.filter(g=>g[1]===ar&&g[0]!=='full').map(slot)).size
 const drawKit=on.map(g=>g[5]).join('')
 const fig=(view,small=false)=>'<svg class="fitFigure" viewBox="'+view+'" aria-hidden="true"><use href="#dollBase"/>'+drawKit+'</svg>'
 const cards=all.slice().sort((a,b)=>['helmet','cap','mask','veil','pendant','lens','lplate','rplate','lband','rband'].indexOf(a[0])-['helmet','cap','mask','veil','pendant','lens','lplate','rplate','lband','rband'].indexOf(b[0])).map(g=>{
 const worn=on.includes(g),old=on.find(t=>slot(t)===slot(g)),index=['helmet','cap','mask','veil','pendant','lens'].indexOf(g[0])
 let pic=index<0?'<svg class="fitFigure" viewBox="'+g[4]+'">'+g[5]+'</svg>':'<i class="artItem" style="background-position:'+index%3*50+'% '+Math.floor(index/3)*100+'%"></i>'
 let op=worn?'卸下':old?'替换':'装备'
 return '<button class="gcard '+(worn?'isOn':'')+'" data-id="wear-'+g[0]+'" aria-pressed="'+worn+'" aria-label="'+op+g[3]+'"><span>'+g[2]+'</span>'+pic+'<b>'+g[3]+'</b><em>'+(worn?'✓':old?'⇄':'+')+'</em></button>'
 }).join('')
 const tabs=areas.map((a,i)=>'<button class="gtab '+(i===area?'sel':'')+'" data-id="where-'+i+'" aria-pressed="'+(area===i)+'">'+gearIcon(glyphs[i])+'<b>'+(i?a:'头部')+'</b><span>'+on.filter(g=>g[1]===a).length+' / '+itemCount(a)+'</span></button>').join('')
 const dots=spot.map(([x,y],i)=>{
 const left=[1,3,4].includes(i),u=left?-46:1070,v=y+(i===1?-14:i===3?-76:i===5?68:0),endX=[667,530,859,270,480,665,705][i]
 const line='<svg viewBox="0 0 1024 1536" class="gpath '+(i===area?'sel':'')+'"><path d="M'+u+' '+v+'H'+((endX+u)/2)+'L'+endX+' '+y+'"/><circle cx="'+endX+'" cy="'+y+'" r="6"/></svg>'
 return line+'<button class="joint '+(area===i?'sel':'')+'" style="left:'+u/10.24+'%;top:'+v/15.36+'%" data-id="where-'+i+'" title="'+areas[i]+'" aria-label="查看'+areas[i]+'"></button>'}).join('')
 veil.innerHTML='<div class="atelier">'+
 '<div class="ghead"><div class="row">'+btn('gear-exit',icon('back'),'gback','返回场景')+'<strong>装备 · 配饰</strong><small>STARFERRY　 /　EQUIPMENT</small></div><div class="row">'+icon('star')+' 异界旅客　<i></i><small>SF — 01</small></div></div>'+
 '<div class="gleft"><div class="glabel">穿戴部位 <small> /　07</small></div>'+tabs+'<div class="gcount"><b>'+on.length+'</b> / 13　已穿戴</div></div>'+
 '<div class="gf"><div class="orbit"></div><div class="mannequin '+(enlarged?'closer':'')+'">'+fig(enlarged?views[area]:'0 0 1024 1536')+(enlarged?'':dots)+'</div>'+btn('gear-zoom',icon(enlarged?'back':'ring')+(enlarged?'查看全身':'放大部位'),'gzoom')+'</div>'+
 '<div class="gright"><div class="gdetail"><div class="detailpic">'+fig(views[area])+'</div><div class="gdetailtext"><small>SECTOR　 /　0'+(area+1)+'</small><h2>'+(area?z:'头部')+'<span>'+num+' / '+itemCount(z)+'</span></h2><div>'+(num?on.filter(g=>g[1]===z).map(g=>g[3]).join(' · '):'暂未穿戴配饰')+'</div></div></div>'+
 '<div class="ginfo"><b>可用配饰</b><span>同类替换 · 全覆面具独占头部</span></div><div class="gcatalog">'+cards+'</div>'+
 '<div class="gmsg" role="status">'+(message||(mem?'点选穿戴，再点卸下　·　自动保存':'当前仅本次有效'))+'</div><div class="gfoot">'+
 '<button data-id="gear-undo" '+(undoGear.length?'':'disabled')+'>'+icon('back')+' 撤销</button><button data-id="gear-remove" '+(num?'':'disabled')+'>卸下本区</button>'+btn('gear-exit','完成　'+icon('go'),'gdone')+'</div></div></div>'
 const next=veil.querySelector('[data-id="'+target+'"]:not(:disabled)')||veil.querySelector('.gtab.sel')
 next.focus({preventScroll:true})
}
function dress(a){
 if(a==='gear-exit'){close();draw();return openUI('status')}
 if(a==='gear-zoom'){enlarged=!enlarged;return wardrobe('',a)}
 if(a.startsWith('where-')){area=+a.slice(6);return wardrobe('',a)}
 if(a==='gear-undo'){if(!undoGear.length)return;const entry=undoGear.pop();state.gear=entry.gear;area=entry.area;save();return wardrobe('已撤销上次穿戴操作',a)}
 const before={gear:{...state.gear},area}
 let msg=''
 if(a==='gear-remove'){
  const current=equipList().filter(g=>g[1]===areas[area])
  if(!current.length)return
  current.forEach(g=>delete state.gear[slot(g)]);msg='本区配饰已卸下'
 }else if(a.startsWith('wear-')){
  const g=kit.find(t=>t[0]===a.slice(5)&&t[1]===areas[area]);if(!g)return
  if(g[0]!=='full'&&state.gear['头/全整']&&g[1]==='头')return wardrobe('请先卸下全覆面具');if(g[0]==='full'&&!equipList().includes(g))for(const item of equipList().filter(v=>v[1]==='头'))delete state.gear[slot(item)];const key=slot(g),old=equipList().find(t=>slot(t)===key)
  state.gear={...state.gear}
  if(g===old){delete state.gear[key];msg='已卸下　'+g[3]}
  else{state.gear[key]=g[0];msg=old?old[3]+'　→　'+g[3]+'　·　同类替换':'已穿戴　'+g[3]}
 }else return
 undoGear.push(before);if(undoGear.length>50)undoGear.shift()
 save();wardrobe(msg+(mem?'':'　·　仅本次有效'),a)
}
function close(){dialog='';veil.className='';veil.innerHTML='';stage.inert=false;if(active&&active.isConnected)active.focus({preventScroll:true})}
const stub=(title,n,mark)=>'<div class="stub"><small>STARFERRY　 /　入场券</small><b>'+title+'</b><small>SF — 00'+n+'</small>'+(mark?'<div class="seal">'+mark+'</div>':'')+'</div>'
const story=[
 ['白鸥号在浓雾里绕了三圈。无线电里传来一阵杂音，随后有人小声问：“灯塔里有人吗？”','敲响雾钟','把灯光转向海面','船头跟着钟声转向港口。','光束穿过薄雾，照亮船头的白色羽毛。','潮汐'],
 ['宫门落锁前，一个小乐师在灯架下捡到一页残谱。墨迹还没干，纸面已浮出金光。','将残谱交给乐师','举起宫灯映照残谱','乐师奏出最后一个音符，满殿的灯同时亮起。','纸上浮现了早已失传的曲名，丝竹声从廊下传来。','余音'],
 ['终点站的报站屏一片空白。最后一位乘客把一张无名车票放在你的手心。','扫描票根的旧印','播放最后一段广播','熟悉的名字一点点显影，乘客终于想起自己的归处。','广播念出了那个名字，最后一扇车门缓缓打开。','回声']
]
